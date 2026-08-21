import React, { useState } from 'react';
import {
  Bookmark,
  Search,
  Trash2,
  ExternalLink,
  Calendar,
  Layers,
  Sparkles,
  ArrowRight,
  TrendingUp,
  FileText,
} from 'lucide-react';
import { ValidationReport } from '../types';
import { exportReportAsJSON } from '../utils/pdfExport';

interface SavedReportsViewProps {
  reports: ValidationReport[];
  onSelectReport: (report: ValidationReport) => void;
  onDeleteReport: (id: string) => void;
  onNewValidation: () => void;
}

export const SavedReportsView: React.FC<SavedReportsViewProps> = ({
  reports,
  onSelectReport,
  onDeleteReport,
  onNewValidation,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [industryFilter, setIndustryFilter] = useState('All');

  const industries = ['All', ...Array.from(new Set(reports.map((r) => r.industry)))];

  const filteredReports = reports.filter((r) => {
    const matchesSearch =
      r.startupName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.tagline.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.originalIdea.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesIndustry = industryFilter === 'All' || r.industry === industryFilter;
    return matchesSearch && matchesIndustry;
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
    if (score >= 65) return 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10';
    if (score >= 50) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
    return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Bookmark className="w-6 h-6 text-indigo-400" />
            Saved Validation Reports ({reports.length})
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Access your previously validated startup concepts, roadmaps, and venture scores.
          </p>
        </div>

        <button
          onClick={onNewValidation}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all self-start sm:self-auto"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Validate Another Idea</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      {reports.length > 0 && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search reports by startup name, idea, or industry..."
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {industries.map((ind) => (
              <button
                key={ind}
                onClick={() => setIndustryFilter(ind)}
                className={`text-xs px-3 py-2 rounded-xl border whitespace-nowrap font-medium transition-all ${
                  industryFilter === ind
                    ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200 font-bold'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {ind}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {reports.length === 0 && (
        <div className="glass-panel rounded-2xl p-12 text-center border border-slate-800 max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto mb-4">
            <Bookmark className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white mb-1">No Saved Reports Yet</h3>
          <p className="text-xs text-slate-400 mb-6 leading-relaxed">
            Validate an idea from the dashboard and click "Save Report" to keep track of your startup research and metrics.
          </p>
          <button
            onClick={onNewValidation}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/25"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Validate Your First Idea</span>
          </button>
        </div>
      )}

      {/* Reports Grid */}
      {filteredReports.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredReports.map((report) => (
            <div
              key={report.id}
              className="glass-card glass-card-hover rounded-xl p-5 border border-slate-800 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 px-2 py-0.5 rounded bg-indigo-950/40 border border-indigo-900/40">
                      {report.industry}
                    </span>
                    <h3 className="font-extrabold text-white text-base group-hover:text-indigo-300 transition-colors">
                      {report.startupName}
                    </h3>
                  </div>

                  <div className={`px-2.5 py-1 rounded-xl border text-xs font-bold font-mono ${getScoreColor(report.viability.overallScore)}`}>
                    {report.viability.overallScore} / 100
                  </div>
                </div>

                <p className="text-xs text-indigo-200/90 font-medium italic mb-2 line-clamp-1">
                  "{report.tagline}"
                </p>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                  {report.summary?.overview || report.originalIdea}
                </p>

                <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80 mb-4">
                  <div>
                    <span className="text-slate-500 block">TAM Market:</span>
                    <span className="font-bold text-slate-200">{report.marketPotential?.tam || 'Large'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Model:</span>
                    <span className="font-bold text-emerald-400 truncate block">
                      {report.monetization?.recommendedModel?.split('+')[0] || 'SaaS'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-[10px] text-slate-500 flex items-center gap-1 font-mono">
                  <Calendar className="w-3 h-3" />
                  {new Date(report.createdAt).toLocaleDateString()}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onDeleteReport(report.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-900 transition-colors"
                    title="Delete report"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onSelectReport(report)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-indigo-400 hover:text-white bg-indigo-950/60 hover:bg-indigo-900 border border-indigo-500/30 px-3 py-1.5 rounded-lg transition-all"
                  >
                    <span>View Report</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
