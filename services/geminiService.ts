
import { GoogleGenAI } from "@google/genai";
import { Candle, Indicators } from "../types";

export const getMarketAnalysis = async (data: Candle[], indicators: Indicators) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const lastCandle = data[data.length - 1];
  const trend = indicators.htfTrend;
  
  const prompt = `
    Act as a professional algorithmic trader specializing in the 'P3ky3listic Bias' strategy.
    Analyze the following market data snapshot:
    - Last Close: ${lastCandle.close.toFixed(2)}
    - HTF Trend: ${trend}
    - EMA 9/21: ${indicators.ema9[indicators.ema9.length-1].toFixed(2)} / ${indicators.ema21[indicators.ema21.length-1].toFixed(2)}
    - RSI: ${indicators.rsi[indicators.rsi.length-1]}
    
    Using the 'P3ky3listic' logic:
    1. BUY Signal: HTF Bullish + EMA9 > EMA21 + Bullish Candle + Strong Volume.
    2. SELL Signal: HTF Bearish + EMA9 < EMA21 + Bearish Candle + Strong Volume.
    
    Provide a concise (max 3 paragraphs) breakdown of the bias, potential entry zones, and risk outlook.
    Use professional, high-signal language. Mention 'Fair Value Gaps' if applicable.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 0.9,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};
