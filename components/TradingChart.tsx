
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Candle, Indicators, Signal, FVG } from '../types';
import { COLORS } from '../constants';

interface Props {
  data: Candle[];
  indicators: Indicators;
  signals: Signal[];
  fvgs: FVG[];
}

const TradingChart: React.FC<Props> = ({ data, indicators, signals, fvgs }) => {
  const chartRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartRef.current || !containerRef.current || data.length === 0) return;

    const margin = { top: 20, right: 80, bottom: 40, left: 20 };
    const width = containerRef.current.clientWidth - margin.left - margin.right;
    const height = 500 - margin.top - margin.bottom;

    const svg = d3.select(chartRef.current);
    svg.selectAll("*").remove();

    const g = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleBand()
      .domain(data.map((_, i) => i.toString()))
      .range([0, width])
      .padding(0.2);

    const y = d3.scaleLinear()
      .domain([
        d3.min(data, d => d.low) ?? 0,
        d3.max(data, d => d.high) ?? 100
      ])
      .nice()
      .range([height, 0]);

    // X-Axis
    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x).tickFormat((d, i) => {
        const date = new Date(data[parseInt(d)].time);
        return i % 10 === 0 ? `${date.getHours()}:00` : '';
      }))
      .attr("color", "#475569")
      .attr("class", "text-[10px] font-mono");

    // Y-Axis
    g.append("g")
      .attr("transform", `translate(${width}, 0)`)
      .call(d3.axisRight(y).ticks(8))
      .attr("color", "#475569")
      .attr("class", "text-[10px] font-mono");

    // Grid lines
    g.append("g")
      .attr("class", "grid")
      .attr("opacity", 0.1)
      .call(d3.axisLeft(y).tickSize(-width).tickFormat(() => ""));

    // Fair Value Gaps (FVGs)
    g.selectAll(".fvg")
      .data(fvgs)
      .enter()
      .append("rect")
      .attr("x", d => x(d.startIndex.toString()) ?? 0)
      .attr("y", d => y(d.top))
      .attr("width", d => (x.bandwidth() * 3 + x.step() * 2)) // Width covering 3 candles
      .attr("height", d => Math.abs(y(d.top) - y(d.bottom)))
      .attr("fill", d => d.type === 'BULLISH' ? COLORS.BUY : COLORS.SELL)
      .attr("opacity", 0.15)
      .attr("class", "fvg");

    // Candlesticks
    const candles = g.selectAll(".candle")
      .data(data)
      .enter()
      .append("g")
      .attr("class", "candle");

    // Wick
    candles.append("line")
      .attr("x1", (_, i) => (x(i.toString()) ?? 0) + x.bandwidth() / 2)
      .attr("x2", (_, i) => (x(i.toString()) ?? 0) + x.bandwidth() / 2)
      .attr("y1", d => y(d.high))
      .attr("y2", d => y(d.low))
      .attr("stroke", d => d.close >= d.open ? COLORS.UP_CANDLE : COLORS.DOWN_CANDLE);

    // Body
    candles.append("rect")
      .attr("x", (_, i) => x(i.toString()) ?? 0)
      .attr("y", d => y(Math.max(d.open, d.close)))
      .attr("width", x.bandwidth())
      .attr("height", d => Math.abs(y(d.open) - y(d.close)) || 1)
      .attr("fill", d => d.close >= d.open ? COLORS.UP_CANDLE : COLORS.DOWN_CANDLE);

    // Indicators Lines
    const lineGenerator = d3.line<number>()
      .x((_, i) => (x(i.toString()) ?? 0) + x.bandwidth() / 2)
      .y(d => y(d));

    g.append("path")
      .datum(indicators.ema9)
      .attr("fill", "none")
      .attr("stroke", COLORS.BUY)
      .attr("stroke-width", 1.5)
      .attr("opacity", 0.8)
      .attr("d", lineGenerator);

    g.append("path")
      .datum(indicators.ema21)
      .attr("fill", "none")
      .attr("stroke", COLORS.SELL)
      .attr("stroke-width", 1.5)
      .attr("opacity", 0.8)
      .attr("d", lineGenerator);

    // Signal Arrows
    g.selectAll(".signal")
      .data(signals)
      .enter()
      .append("path")
      .attr("d", d => d.type === 'BUY' ? d3.symbol().type(d3.symbolTriangle).size(60)() : d3.symbol().type(d3.symbolTriangle).size(60)())
      .attr("transform", d => {
        const tx = (x(d.index.toString()) ?? 0) + x.bandwidth() / 2;
        const ty = d.type === 'BUY' ? y(data[d.index].low) + 20 : y(data[d.index].high) - 20;
        const rot = d.type === 'BUY' ? 0 : 180;
        return `translate(${tx},${ty}) rotate(${rot})`;
      })
      .attr("fill", d => d.type === 'BUY' ? COLORS.BUY : COLORS.SELL);

  }, [data, indicators, signals, fvgs]);

  return (
    <div ref={containerRef} className="w-full h-[500px] overflow-hidden bg-slate-950 rounded-xl border border-slate-800 shadow-2xl relative">
      <div className="absolute top-4 left-4 flex gap-4 text-[10px] font-mono z-10 bg-slate-900/80 p-2 rounded backdrop-blur">
        <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS.BUY}}/> EMA 9</div>
        <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS.SELL}}/> EMA 21</div>
        <div className="flex items-center gap-1 text-slate-400">FVG = Institutional Gap</div>
      </div>
      <svg ref={chartRef} width="100%" height="100%"></svg>
    </div>
  );
};

export default TradingChart;
