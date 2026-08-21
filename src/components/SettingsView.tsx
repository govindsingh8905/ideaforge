import React, { useState } from 'react';
import { Settings, Trash2, Database, Sparkles, Check, Download, ShieldCheck } from 'lucide-react';

interface SettingsViewProps {
  reportsCount: number;
  onClearAllData: () => void;
  onExportAllData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  reportsCount,
  onClearAllData,
  onExportAllData,
}) => {
  const [modelQuality, setModelQuality] = useState<'deep' | 'balanced' | 'speed'>('deep');
  const [currency, setCurrency] = useState<'USD' | 'EUR' | 'GBP'>('USD');
  const [clearedNotice, setClearedNotice] = useState(false);

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear all locally saved reports and idea history?')) {
      onClearAllData();
      setClearedNotice(true);
      setTimeout(() => setClearedNotice(false), 3000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
          <Settings className="w-6 h-6 text-indigo-400" />
          Platform Settings & Storage
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Manage your validation preferences, local persistence, and data export.
        </p>
      </div>

      {/* Engine Preferences */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-6">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          AI Validation Engine Settings
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { id: 'deep', title: 'Deep Venture Model', desc: 'Full 11-module report with in-depth TAM & Moat analysis' },
            { id: 'balanced', title: 'Standard MVP Focus', desc: 'Balanced speed and actionable GTM execution steps' },
            { id: 'speed', title: 'Rapid Ideation', desc: 'Streamlined scores for fast concept brainstorming' },
          ].map((mode) => (
            <div
              key={mode.id}
              onClick={() => setModelQuality(mode.id as any)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                modelQuality === mode.id
                  ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-sm'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-sm text-white">{mode.title}</span>
                {modelQuality === mode.id && <Check className="w-4 h-4 text-indigo-400" />}
              </div>
              <p className="text-xs text-slate-400">{mode.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Data & Privacy Storage */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-6">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Database className="w-4 h-4 text-emerald-400" />
          Local Storage & Privacy
        </h3>

        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-2">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Private & Confidential</span>
          </div>
          <p className="text-slate-400 leading-relaxed">
            All your startup validation reports and prompt queries are stored strictly in your local browser storage. No proprietary idea is sold or shared with external third parties.
          </p>
          <div className="text-[11px] text-slate-500 font-mono">
            Currently holding {reportsCount} saved validation reports.
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={onExportAllData}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 transition-all"
          >
            <Download className="w-4 h-4 text-indigo-400" />
            <span>Backup All Saved Reports (JSON)</span>
          </button>

          <button
            onClick={handleClear}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-rose-300 hover:text-white bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/50 transition-all"
          >
            <Trash2 className="w-4 h-4 text-rose-400" />
            <span>Clear All Local Reports</span>
          </button>
        </div>

        {clearedNotice && (
          <div className="text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-800 p-2.5 rounded-lg">
            Local reports and query history have been reset.
          </div>
        )}
      </div>
    </div>
  );
};
