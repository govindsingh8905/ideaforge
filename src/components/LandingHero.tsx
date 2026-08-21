import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  ArrowRight,
  Zap,
  Target,
  BarChart3,
  ShieldCheck,
  Compass,
  Lightbulb,
  FileCheck,
  Code,
  Utensils,
  TrendingUp,
  Mic,
} from 'lucide-react';
import { EXAMPLE_IDEAS, ExampleIdea } from '../data/exampleIdeas';

interface LandingHeroProps {
  onValidate: (idea: string, focusArea?: string, targetMarket?: string) => void;
  isLoading: boolean;
}

const FOCUS_TAGS = [
  'B2B SaaS',
  'AI & Autonomous Agents',
  'DevTools & Infrastructure',
  'FinTech & Payments',
  'Marketplace & Networks',
  'HealthTech & Bio',
  'CleanTech & Energy',
  'Consumer Mobile',
];

export const LandingHero: React.FC<LandingHeroProps> = ({ onValidate, isLoading }) => {
  const [ideaText, setIdeaText] = useState('');
  const [selectedFocus, setSelectedFocus] = useState('');
  const [targetMarket, setTargetMarket] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'FileCheck': return FileCheck;
      case 'Zap': return Zap;
      case 'Utensils': return Utensils;
      case 'Mic': return Mic;
      case 'Code': return Code;
      case 'TrendingUp': return TrendingUp;
      default: return Lightbulb;
    }
  };

  const handleSelectExample = (ex: ExampleIdea) => {
    setIdeaText(ex.description);
    setSelectedFocus(ex.category.split('/')[0].trim());
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!ideaText.trim() || isLoading || ideaText.trim().length < 5) return;
    onValidate(ideaText.trim(), selectedFocus, targetMarket);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-14">
      {/* Top Badge & Headings */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-5 shadow-inner"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Venture-Grade AI Validation Engine</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-[1.1] mb-5"
        >
          Turn Your Idea Into a <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-300 bg-clip-text text-transparent">
            Validated Startup
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-base sm:text-lg text-slate-300 leading-relaxed"
        >
          Stop guessing in the dark. Deeply stress-test your business concept against real market sizing (TAM/SAM/SOM), competitor matrices, defensible UVP angles, monetization models, and a complete 4-phase MVP roadmap.
        </motion.p>
      </div>

      {/* Main Validation Input Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-panel-glow rounded-2xl p-5 sm:p-8 mb-12 relative overflow-hidden"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between">
            <label htmlFor="startup-idea-input" className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-400" />
              Describe Your Startup Idea
            </label>
            <span className="text-xs text-slate-400 font-mono">
              {ideaText.length} characters (min 5)
            </span>
          </div>

          <div className="relative">
            <textarea
              id="startup-idea-input"
              rows={4}
              value={ideaText}
              onChange={(e) => setIdeaText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g., An automated AI contract analyzer for freelance software engineers that highlights ambiguous liability and generates lawyer-grade counter proposals..."
              className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl p-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-base resize-none transition-all"
            />
          </div>

          {/* Quick Focus Selector Tags */}
          <div>
            <div className="text-xs text-slate-400 mb-2 font-medium">Select Industry / Vertical (Optional):</div>
            <div className="flex flex-wrap gap-2">
              {FOCUS_TAGS.map((tag) => {
                const isSelected = selectedFocus === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedFocus(isSelected ? '' : tag)}
                    className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                      isSelected
                        ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200 font-semibold shadow-sm'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Advanced toggle */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-xs text-slate-400 hover:text-indigo-300 font-medium flex items-center gap-1.5 transition-colors"
            >
              <span>{showAdvanced ? '− Hide' : '+ Optional:'} Target Geography / Audience Focus</span>
            </button>

            {showAdvanced && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-3"
              >
                <input
                  type="text"
                  value={targetMarket}
                  onChange={(e) => setTargetMarket(e.target.value)}
                  placeholder="e.g. North American SMBs, Global Remote Creators, European Logistics..."
                  className="w-full bg-slate-950/80 border border-slate-700/80 rounded-lg px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </motion.div>
            )}
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
            <div className="text-xs text-slate-400 hidden sm:flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-[10px] font-mono text-slate-300">
                Cmd
              </kbd>
              <span>+</span>
              <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-[10px] font-mono text-slate-300">
                Enter
              </kbd>
              <span>to validate instantly</span>
            </div>

            <button
              id="validate-idea-button"
              type="submit"
              disabled={isLoading || ideaText.trim().length < 5}
              className={`inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl font-bold text-white shadow-lg transition-all duration-200 ${
                isLoading || ideaText.trim().length < 5
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  : 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5 active:translate-y-0'
              }`}
            >
              <Sparkles className="w-4 h-4 text-indigo-200" />
              <span>Validate My Idea</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </motion.div>

      {/* Example Startup Ideas */}
      <div className="mb-12">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Try an Example Startup Idea
          </h3>
          <span className="text-xs text-slate-400">Click any card to prefill</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {EXAMPLE_IDEAS.map((ex, idx) => {
            const IconComp = getIcon(ex.iconName);
            return (
              <motion.div
                key={ex.title}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * idx }}
                onClick={() => handleSelectExample(ex)}
                className="glass-card glass-card-hover rounded-xl p-4.5 cursor-pointer flex flex-col justify-between group border border-slate-800/80 hover:border-indigo-500/50"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 group-hover:bg-indigo-500/20 group-hover:text-indigo-300 transition-colors">
                      <IconComp className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800/80 border border-slate-700 text-slate-300">
                      {ex.badge}
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-100 text-sm mb-1 group-hover:text-indigo-300 transition-colors">
                    {ex.title}
                  </h4>
                  <div className="text-[11px] font-medium text-indigo-400/90 mb-2">
                    {ex.category}
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {ex.description}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-500 group-hover:text-indigo-300 transition-colors">
                  <span>Use this idea</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Feature Highlights Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-4.5 rounded-xl border border-slate-800/80">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3">
            <Target className="w-4 h-4" />
          </div>
          <h4 className="font-bold text-white text-sm mb-1">Problem Scoring</h4>
          <p className="text-xs text-slate-400">
            Measures market pain severity, user urgency, and willingness to pay.
          </p>
        </div>

        <div className="glass-panel p-4.5 rounded-xl border border-slate-800/80">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-3">
            <BarChart3 className="w-4 h-4" />
          </div>
          <h4 className="font-bold text-white text-sm mb-1">TAM / SAM / SOM</h4>
          <p className="text-xs text-slate-400">
            Estimates market opportunity, growth CAGR, and category sizing.
          </p>
        </div>

        <div className="glass-panel p-4.5 rounded-xl border border-slate-800/80">
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-3">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <h4 className="font-bold text-white text-sm mb-1">Competitor Moats</h4>
          <p className="text-xs text-slate-400">
            Compares strengths, vulnerabilities, and defensibility angles.
          </p>
        </div>

        <div className="glass-panel p-4.5 rounded-xl border border-slate-800/80">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-3">
            <Compass className="w-4 h-4" />
          </div>
          <h4 className="font-bold text-white text-sm mb-1">4-Phase MVP Plan</h4>
          <p className="text-xs text-slate-400">
            Deliverables, KPIs, and go-to-market channels from Day 1 to Scale.
          </p>
        </div>
      </div>
    </div>
  );
};
