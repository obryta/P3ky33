
export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Indicators {
  ema9: number[];
  ema21: number[];
  ema50: number[];
  ema100: number[];
  atr: number[];
  rsi: number[];
  macd: {
    line: number[];
    signal: number[];
    hist: number[];
  };
  vwma: number[];
  htfTrend: 'BULLISH' | 'BEARISH';
}

export interface Signal {
  index: number;
  type: 'BUY' | 'SELL';
  price: number;
  sl: number;
  tp: number;
  time: number;
}

export interface FVG {
  startIndex: number;
  top: number;
  bottom: number;
  type: 'BULLISH' | 'BEARISH';
}

export interface AnalysisState {
  isAnalyzing: boolean;
  result: string | null;
  error: string | null;
}
