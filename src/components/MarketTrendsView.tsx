import React, { useState } from 'react';
import { TrendingUp, Sparkles, ArrowRight, Flame, Layers, Tag, ExternalLink } from 'lucide-react';
import { MARKET_TRENDS } from '../data/mockTrends';
import { MarketTrend } from '../types';

interface MarketTrendsViewProps {
  onValidateIdeaFromTrend: (trend: MarketTrend) => void;
}

export const MarketTrendsView: React.FC<MarketTrendsViewProps> = ({ onValidateIdeaFromTrend }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(MARKET_TRENDS.map((t) => t.category)))];

  const filteredTrends = selectedCategory === 'All'
    ? MARKET_TRENDS
    : MARKET_TRENDS.filter((t) => t.category === selectedCategory);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-2">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>Venture Radar 2025–2026</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            High-Growth Market Trends
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Explore underserved niches with massive venture velocity, tailwinds, and high willingness to pay.
          </p>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`text-xs px-3.5 py-2 rounded-xl border whitespace-nowrap font-medium transition-all ${
              selectedCategory === cat
                ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200 font-bold'
                : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Trends Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTrends.map((trend) => (
          <div
            key={trend.id}
            className="glass-card glass-card-hover rounded-xl p-5.5 border border-slate-800 flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-950/40 border border-indigo-900/40">
                  {trend.category}
                </span>
                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/30 border border-emerald-900/40 px-2 py-0.5 rounded-lg flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {trend.growth}
                </span>
              </div>

              <h3 className="text-base font-bold text-white mb-2 group-hover:text-indigo-300 transition-colors">
                {trend.title}
              </h3>

              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                {trend.description}
              </p>

              <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800/80 mb-4">
                <div className="text-[11px] font-semibold text-slate-300 mb-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  Key Alpha Opportunity:
                </div>
                <p className="text-xs text-slate-300 italic">
                  {trend.keyOpportunity}
                </p>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {trend.tags.map((t, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-400"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            </div>

            <button
              onClick={() => onValidateIdeaFromTrend(trend)}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600/80 hover:bg-indigo-600 border border-indigo-500/40 transition-all group-hover:shadow-md group-hover:shadow-indigo-500/20"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
              <span>Validate Idea in this Niche</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
