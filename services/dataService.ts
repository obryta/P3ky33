
import { Candle, Indicators, FVG } from '../types';

export const generateMockData = (count: number = 100): Candle[] => {
  let prevClose = 50000;
  const data: Candle[] = [];
  const now = Date.now();
  const step = 60 * 60 * 1000; // 1 hour steps

  for (let i = 0; i < count; i++) {
    const volatility = 200 + Math.random() * 300;
    const open = prevClose + (Math.random() - 0.5) * volatility;
    const high = open + Math.random() * volatility;
    const low = open - Math.random() * volatility;
    const close = low + Math.random() * (high - low);
    const volume = 500 + Math.random() * 2000;

    data.push({
      time: now - (count - i) * step,
      open,
      high,
      low,
      close,
      volume
    });
    prevClose = close;
  }
  return data;
};

// Simplified technical indicators for visualization
export const calculateIndicators = (data: Candle[]): Indicators => {
  const closes = data.map(d => d.close);
  
  const ema = (period: number) => {
    const k = 2 / (period + 1);
    let emaArr = [closes[0]];
    for (let i = 1; i < closes.length; i++) {
      emaArr.push(closes[i] * k + emaArr[i - 1] * (1 - k));
    }
    return emaArr;
  };

  const ema9 = ema(9);
  const ema21 = ema(21);
  const ema50 = ema(50);
  const ema100 = ema(100);

  // Simple ATR
  const atr: number[] = data.map((d, i) => {
    if (i === 0) return d.high - d.low;
    const tr = Math.max(d.high - d.low, Math.abs(d.high - data[i-1].close), Math.abs(d.low - data[i-1].close));
    return tr;
  });

  // Simple RSI
  const rsi: number[] = Array(data.length).fill(50); // Mocked for simplicity

  return {
    ema9,
    ema21,
    ema50,
    ema100,
    atr,
    rsi,
    macd: {
      line: ema9.map((v, i) => v - ema21[i]),
      signal: ema(9).map(v => v * 0.98), // Mocked signal
      hist: ema9.map((v, i) => (v - ema21[i]) * 0.5),
    },
    vwma: ema(20), // Placeholder for VWMA
    htfTrend: ema9[ema9.length - 1] > ema21[ema21.length - 1] ? 'BULLISH' : 'BEARISH'
  };
};

export const detectFVGs = (data: Candle[]): FVG[] => {
  const fvgs: FVG[] = [];
  for (let i = 0; i < data.length - 2; i++) {
    // Bullish FVG: Low of candle 3 is higher than High of candle 1
    if (data[i + 2].low > data[i].high) {
      fvgs.push({
        startIndex: i,
        top: data[i + 2].low,
        bottom: data[i].high,
        type: 'BULLISH'
      });
    }
    // Bearish FVG: High of candle 3 is lower than Low of candle 1
    else if (data[i + 2].high < data[i].low) {
      fvgs.push({
        startIndex: i,
        top: data[i].low,
        bottom: data[i + 2].high,
        type: 'BEARISH'
      });
    }
  }
  return fvgs;
};
