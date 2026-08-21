import React, { useState } from 'react';
import { Lightbulb, Plus, Trash2, ArrowRight, Sparkles, Clock, CheckCircle } from 'lucide-react';
import { ValidationReport } from '../types';

interface MyIdeasViewProps {
  ideasHistory: Array<{ id: string; text: string; date: string; focus?: string }>;
  onSelectIdea: (text: string, focus?: string) => void;
  onClearHistory: () => void;
  onNewValidation: () => void;
}

export const MyIdeasView: React.FC<MyIdeasViewProps> = ({
  ideasHistory,
  onSelectIdea,
  onClearHistory,
  onNewValidation,
}) => {
  const [quickInput, setQuickInput] = useState('');

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;
    onSelectIdea(quickInput.trim());
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Lightbulb className="w-6 h-6 text-amber-400" />
            My Startup Ideas & Scratchpad
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Quickly test ideas, view prompt history, and iterate on business concepts.
          </p>
        </div>

        {ideasHistory.length > 0 && (
          <button
            onClick={onClearHistory}
            className="text-xs text-slate-400 hover:text-rose-400 transition-colors self-start sm:self-auto"
          >
            Clear Idea History
          </button>
        )}
      </div>

      {/* Quick Idea Launcher */}
      <div className="glass-panel-glow rounded-2xl p-5 border border-slate-800">
        <form onSubmit={handleQuickAdd} className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-indigo-400 block">
            Rapid Idea Tester
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder="Type a new startup idea to validate immediately..."
              className="flex-1 bg-slate-950/80 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={!quickInput.trim()}
              className="px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Validate Now</span>
            </button>
          </div>
        </form>
      </div>

      {/* History List */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
          Recent Startup Validation Queries ({ideasHistory.length})
        </h3>

        {ideasHistory.length === 0 ? (
          <div className="glass-panel rounded-xl p-8 text-center border border-slate-800">
            <p className="text-xs text-slate-400 mb-4">
              Your recent idea queries will appear here automatically when you run validations.
            </p>
            <button
              onClick={onNewValidation}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Validate Your First Startup</span>
            </button>
          </div>
        ) : (
          ideasHistory.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectIdea(item.text, item.focus)}
              className="glass-card glass-card-hover rounded-xl p-4 border border-slate-800 flex items-center justify-between cursor-pointer group"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2">
                  {item.focus && (
                    <span className="text-[10px] font-bold text-indigo-400 px-2 py-0.5 rounded bg-indigo-950/60 border border-indigo-900/40">
                      {item.focus}
                    </span>
                  )}
                  <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(item.date).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-200 font-medium line-clamp-2 group-hover:text-indigo-300 transition-colors">
                  "{item.text}"
                </p>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-indigo-400 font-semibold group-hover:translate-x-1 transition-transform shrink-0 pl-3">
                <span className="hidden sm:inline">Re-validate</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
