
import React from 'react';
import { Indicators, Candle } from '../types';
import { COLORS } from '../constants';
import { Activity, TrendingUp, Zap, BarChart3 } from 'lucide-react';

interface Props {
  data: Candle[];
  indicators: Indicators;
  isBuy: boolean;
  isSell: boolean;
}

const Dashboard: React.FC<Props> = ({ data, indicators, isBuy, isSell }) => {
  const lastAtr = indicators.atr[indicators.atr.length - 1];
  const avgAtr = indicators.atr.slice(-20).reduce((a, b) => a + b, 0) / 20;
  const volHigh = data[data.length - 1].volume > (data.slice(-20).reduce((a, b) => a + b.volume, 0) / 20);

  const getStatusColor = (active: boolean, color: string) => 
    active ? color : COLORS.NEUTRAL;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-slate-900/50 border-b border-slate-800">
      <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50">
        <div className="p-2 rounded bg-slate-700/50">
          <TrendingUp size={18} className={indicators.htfTrend === 'BULLISH' ? 'text-blue-400' : 'text-magenta-400'} style={{ color: indicators.htfTrend === 'BULLISH' ? COLORS.BUY : COLORS.SELL }} />
        </div>
        <div>
          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">HTF Trend</div>
          <div className="font-mono text-sm font-bold" style={{ color: indicators.htfTrend === 'BULLISH' ? COLORS.BUY : COLORS.SELL }}>
            {indicators.htfTrend}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50">
        <div className="p-2 rounded bg-slate-700/50">
          <Zap size={18} className="text-yellow-400" />
        </div>
        <div>
          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Momentum</div>
          <div className="font-mono text-sm font-bold">
            {indicators.macd.hist[indicators.macd.hist.length - 1] > 0 ? 'BULLISH' : 'BEARISH'}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50">
        <div className="p-2 rounded bg-slate-700/50">
          <Activity size={18} className="text-slate-300" />
        </div>
        <div>
          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Volatility</div>
          <div className="font-mono text-sm font-bold">
            {lastAtr > avgAtr ? 'HIGH' : 'LOW'}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50">
        <div className="p-2 rounded bg-slate-700/50">
          <BarChart3 size={18} className={isBuy ? 'text-blue-400' : isSell ? 'text-pink-400' : 'text-slate-400'} />
        </div>
        <div>
          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Bias Signal</div>
          <div className="font-mono text-sm font-bold" style={{ color: isBuy ? COLORS.BUY : isSell ? COLORS.SELL : COLORS.NEUTRAL }}>
            {isBuy ? 'STRONG BUY' : isSell ? 'STRONG SELL' : 'WAITING...'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
