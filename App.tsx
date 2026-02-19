
import React, { useState, useEffect, useCallback } from 'react';
import { generateMockData, calculateIndicators, detectFVGs } from './services/dataService';
import { getMarketAnalysis } from './services/geminiService';
import { Candle, Indicators, Signal, FVG, AnalysisState } from './types';
import TradingChart from './components/TradingChart';
import Dashboard from './components/Dashboard';
import { COLORS } from './constants';
import { AlertCircle, BrainCircuit, RefreshCw, Send, Terminal } from 'lucide-react';

const App: React.FC = () => {
  const [data, setData] = useState<Candle[]>([]);
  const [indicators, setIndicators] = useState<Indicators | null>(null);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [fvgs, setFvgs] = useState<FVG[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisState>({ isAnalyzing: false, result: null, error: null });

  const initialize = useCallback(() => {
    const rawData = generateMockData(120);
    const calculatedIndicators = calculateIndicators(rawData);
    const detectedFvgs = detectFVGs(rawData);
    
    // Simple Strategy logic: HTF Trend + Cross + Volume
    const strategySignals: Signal[] = [];
    for (let i = 20; i < rawData.length; i++) {
      const isHTFUp = calculatedIndicators.ema9[i] > calculatedIndicators.ema21[i];
      const isHTFDown = calculatedIndicators.ema9[i] < calculatedIndicators.ema21[i];
      
      const bullSignal = isHTFUp && rawData[i].close > rawData[i].open && rawData[i].volume > 1500;
      const bearSignal = isHTFDown && rawData[i].close < rawData[i].open && rawData[i].volume > 1500;

      if (bullSignal && strategySignals.length < 5) {
        strategySignals.push({
          index: i,
          type: 'BUY',
          price: rawData[i].close,
          sl: rawData[i].low - (calculatedIndicators.atr[i] * 1.5),
          tp: rawData[i].high + (calculatedIndicators.atr[i] * 2),
          time: rawData[i].time
        });
      } else if (bearSignal && strategySignals.length < 5) {
        strategySignals.push({
          index: i,
          type: 'SELL',
          price: rawData[i].close,
          sl: rawData[i].high + (calculatedIndicators.atr[i] * 1.5),
          tp: rawData[i].low - (calculatedIndicators.atr[i] * 2),
          time: rawData[i].time
        });
      }
    }

    setData(rawData);
    setIndicators(calculatedIndicators);
    setFvgs(detectedFvgs);
    setSignals(strategySignals);
  }, []);

  useEffect(() => {
    initialize();
  }, [initialize]);

  const handleGeminiAnalysis = async () => {
    if (!indicators || data.length === 0) return;
    setAnalysis({ ...analysis, isAnalyzing: true, error: null });
    try {
      const result = await getMarketAnalysis(data.slice(-50), indicators);
      setAnalysis({ isAnalyzing: false, result, error: null });
    } catch (err: any) {
      setAnalysis({ isAnalyzing: false, result: null, error: err.message });
    }
  };

  const currentBias = indicators ? (indicators.ema9[indicators.ema9.length - 1] > indicators.ema21[indicators.ema21.length - 1] ? 'BUY' : 'SELL') : 'WAITING';

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-200">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-800 rounded-lg">
            <Terminal size={24} className="text-blue-500" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">P3KY3LISTIC <span className="text-slate-500">BIAS</span></h1>
            <div className="text-[10px] text-slate-500 font-mono">v6.0 ALPHA - STRATEGY SUITE</div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={initialize}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm transition-all"
          >
            <RefreshCw size={16} /> Refresh
          </button>
          <div className="h-6 w-[1px] bg-slate-700" />
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            LIVE MARKET FEED
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Chart Area */}
        <section className="flex-1 overflow-y-auto">
          {indicators && (
            <Dashboard 
              data={data} 
              indicators={indicators} 
              isBuy={currentBias === 'BUY'} 
              isSell={currentBias === 'SELL'} 
            />
          )}
          
          <div className="p-6 space-y-6">
            <TradingChart data={data} indicators={indicators!} signals={signals} fvgs={fvgs} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Signal Log */}
              <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Execution Log</h3>
                  <span className="text-[10px] bg-slate-800 px-2 py-1 rounded">Last 5 Trades</span>
                </div>
                <div className="space-y-3">
                  {signals.map((sig, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-slate-800/40 rounded-lg border-l-4" style={{ borderColor: sig.type === 'BUY' ? COLORS.BUY : COLORS.SELL }}>
                      <div className="flex items-center gap-3">
                        <div className="font-bold text-xs" style={{ color: sig.type === 'BUY' ? COLORS.BUY : COLORS.SELL }}>{sig.type}</div>
                        <div className="text-xs font-mono text-slate-400">@{sig.price.toFixed(2)}</div>
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        TP: {sig.tp.toFixed(0)} | SL: {sig.sl.toFixed(0)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gemini Reasoning */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">AI Logic Reasoning</h3>
                  <BrainCircuit size={18} className="text-purple-400" />
                </div>
                
                <div className="flex-1 min-h-[150px] bg-slate-950/50 rounded-lg p-4 font-mono text-xs leading-relaxed text-slate-400 overflow-y-auto">
                  {analysis.isAnalyzing ? (
                    <div className="flex items-center gap-2 text-slate-500 animate-pulse">
                      <RefreshCw size={14} className="animate-spin" /> Deep scanning P3ky3listic indicators...
                    </div>
                  ) : analysis.error ? (
                    <div className="flex items-center gap-2 text-red-500">
                      <AlertCircle size={14} /> {analysis.error}
                    </div>
                  ) : analysis.result ? (
                    <div className="whitespace-pre-wrap">{analysis.result}</div>
                  ) : (
                    <div className="text-slate-600 italic">No analysis generated yet. Click the button below to process market context via Gemini 3 Flash.</div>
                  )}
                </div>

                <button 
                  onClick={handleGeminiAnalysis}
                  disabled={analysis.isAnalyzing}
                  className="mt-4 flex items-center justify-center gap-2 w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 rounded-lg text-sm font-bold transition-all shadow-lg shadow-indigo-500/10"
                >
                  <Send size={16} /> GET AI BIAS ANALYSIS
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Sidebar Info */}
        <aside className="w-full lg:w-80 bg-slate-900/80 border-l border-slate-800 p-6 space-y-8">
          <div>
            <h4 className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-4">Market Stats</h4>
            <div className="space-y-4">
              <StatRow label="24h Change" value="+4.2%" color="text-green-400" />
              <StatRow label="Volume" value="2.4B" />
              <StatRow label="RSI (14)" value={indicators ? indicators.rsi[indicators.rsi.length-1].toFixed(1) : '-'} />
              <StatRow label="ATR Volatiltiy" value={indicators ? indicators.atr[indicators.atr.length-1].toFixed(2) : '-'} />
            </div>
          </div>

          <div className="p-4 bg-indigo-950/30 border border-indigo-500/20 rounded-xl">
            <h4 className="text-xs font-bold text-indigo-300 mb-2 flex items-center gap-2">
              <AlertCircle size={14} /> P3ky3 Logic Guide
            </h4>
            <ul className="text-[10px] text-slate-400 space-y-2 list-disc pl-3">
              <li>Always align with HTF EMA Trend (9/21)</li>
              <li>Wait for FVG retests for high-RR entries</li>
              <li>Volume must confirm the bias breakout</li>
              <li>ATR-based SL ensures room for noise</li>
            </ul>
          </div>

          <div className="absolute bottom-4 left-4 right-4 text-center">
             <div className="text-[10px] text-slate-600 uppercase font-bold tracking-widest">Powered by Gemini AI Engine</div>
          </div>
        </aside>
      </main>
    </div>
  );
};

const StatRow: React.FC<{ label: string; value: string; color?: string }> = ({ label, value, color = "text-slate-200" }) => (
  <div className="flex justify-between items-center text-xs">
    <span className="text-slate-500">{label}</span>
    <span className={`font-mono font-bold ${color}`}>{value}</span>
  </div>
);

export default App;
