import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Download,
  Printer,
  Bookmark,
  Check,
  Copy,
  Share2,
  ChevronRight,
  TrendingUp,
  Target,
  ShieldAlert,
  ShieldCheck,
  Layers,
  DollarSign,
  Users,
  Compass,
  FileText,
  MessageSquare,
  Send,
  Loader2,
  HelpCircle,
  ExternalLink,
  Award,
  AlertTriangle,
  Lightbulb,
  ArrowUpRight,
  RotateCcw,
} from 'lucide-react';
import { ValidationReport, UserPersona, Competitor, MonetizationModel, RiskItem } from '../types';
import { ScoreGauge } from './ScoreGauge';
import { ViabilityRadarChart } from './ViabilityRadarChart';
import { exportReportToPDF, exportReportAsMarkdown, exportReportAsJSON } from '../utils/pdfExport';
import confetti from 'canvas-confetti';

interface ReportViewProps {
  report: ValidationReport;
  onNewValidation: () => void;
  onSaveReport: (report: ValidationReport) => void;
  isSaved?: boolean;
}

export const ReportView: React.FC<ReportViewProps> = ({
  report,
  onNewValidation,
  onSaveReport,
  isSaved = false,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'market' | 'competitors' | 'monetization' | 'roadmap' | 'risks' | 'advisor'>('overview');
  const [chartMode, setChartMode] = useState<'radar' | 'bars'>('radar');
  const [copiedUVP, setCopiedUVP] = useState(false);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState<number>(0);

  // AI Advisor Chat State
  const [advisorQuestion, setAdvisorQuestion] = useState('');
  const [advisorLoading, setAdvisorLoading] = useState(false);
  const [advisorMessages, setAdvisorMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    {
      role: 'assistant',
      content: `Hello founder! I'm your IdeaForge AI Venture Strategist. Your startup **${report.startupName}** scored **${report.viability.overallScore}/100** (${report.viability.verdict}). Ask me anything about go-to-market execution, investor pitch hooks, customer acquisition, or technical architecture!`,
    },
  ]);

  // Trigger celebratory confetti if score is exceptional
  React.useEffect(() => {
    if (report.viability.overallScore >= 75) {
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#6366F1', '#10B981', '#06B6D4', '#8B5CF6'],
        });
      } catch (e) {
        // Safe fail
      }
    }
  }, [report.id]);

  const handleCopyUVP = () => {
    navigator.clipboard.writeText(report.uvp.oneLineUVP);
    setCopiedUVP(true);
    setTimeout(() => setCopiedUVP(false), 2000);
  };

  const handleCopyMarkdown = () => {
    const md = exportReportAsMarkdown(report);
    navigator.clipboard.writeText(md);
    setCopiedMarkdown(true);
    setTimeout(() => setCopiedMarkdown(false), 2000);
  };

  const handleExportPDF = async () => {
    setIsExportingPDF(true);
    await exportReportToPDF('full-validation-report-container', `${report.startupName}-Validation-Report.pdf`);
    setIsExportingPDF(false);
  };

  const handleSendAdvisorQuestion = async (preset?: string) => {
    const q = preset || advisorQuestion.trim();
    if (!q || advisorLoading) return;

    setAdvisorQuestion('');
    const newHistory = [...advisorMessages, { role: 'user' as const, content: q }];
    setAdvisorMessages(newHistory);
    setAdvisorLoading(true);

    try {
      const res = await fetch('/api/ask-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          report,
          question: q,
          chatHistory: newHistory.slice(1), // omit welcome
        }),
      });

      const data = await res.json();
      if (data.answer) {
        setAdvisorMessages((prev) => [...prev, { role: 'assistant', content: data.answer }]);
      } else {
        setAdvisorMessages((prev) => [
          ...prev,
          { role: 'assistant', content: 'Could not generate advice right now. Please try again.' },
        ]);
      }
    } catch (err) {
      setAdvisorMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Connection error while consulting AI advisor.' },
      ]);
    } finally {
      setAdvisorLoading(false);
    }
  };

  const getMarketCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Massive': return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      case 'Large': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'Medium': return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
      default: return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    }
  };

  const getRiskSeverityBadge = (sev: string) => {
    switch (sev) {
      case 'High': return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      case 'Medium': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      default: return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 md:py-10 space-y-8">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <button
          onClick={onNewValidation}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white bg-slate-900/80 hover:bg-slate-800 border border-slate-800 px-3.5 py-2 rounded-xl transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Validate Another Idea</span>
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => onSaveReport(report)}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl border transition-all ${
              isSaved
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                : 'bg-slate-900/80 hover:bg-slate-800 border-slate-800 text-slate-300'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-emerald-400 text-emerald-400' : ''}`} />
            <span>{isSaved ? 'Saved in My Reports' : 'Save Report'}</span>
          </button>

          <button
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 bg-slate-900/80 hover:bg-slate-800 border border-slate-800 px-3.5 py-2 rounded-xl transition-all"
          >
            {copiedMarkdown ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedMarkdown ? 'Copied MD' : 'Copy MD'}</span>
          </button>

          <button
            onClick={() => exportReportAsJSON(report)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 bg-slate-900/80 hover:bg-slate-800 border border-slate-800 px-3.5 py-2 rounded-xl transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>

          <button
            id="export-pdf-button"
            onClick={handleExportPDF}
            disabled={isExportingPDF}
            className="inline-flex items-center gap-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 px-4 py-2 rounded-xl shadow-md shadow-indigo-500/20 transition-all"
          >
            {isExportingPDF ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
            <span>{isExportingPDF ? 'Generating PDF...' : 'Export PDF Report'}</span>
          </button>
        </div>
      </div>

      {/* Main Validation Report Container for View & Export */}
      <div id="full-validation-report-container" className="space-y-8 print-clean">
        {/* Startup Header Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel-glow rounded-2xl p-6 sm:p-8 relative overflow-hidden"
        >
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-3 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-500/15 border border-indigo-500/30 text-indigo-300">
                  {report.industry}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getMarketCategoryColor(report.marketPotential.category)}`}>
                  {report.marketPotential.category} Market
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Analyzed {new Date(report.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
                {report.startupName}
              </h1>

              <p className="text-lg sm:text-xl text-indigo-200/90 font-medium">
                "{report.tagline}"
              </p>

              <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3.5 max-w-3xl">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Original Founder Input:
                </div>
                <p className="text-sm text-slate-300 italic">
                  "{report.originalIdea}"
                </p>
              </div>
            </div>

            {/* Overall Viability Gauge Header Widget */}
            <div className="shrink-0 flex flex-col items-center bg-slate-950/70 border border-slate-800 p-4 rounded-2xl">
              <ScoreGauge
                score={report.viability.overallScore}
                verdict={report.viability.verdict}
                size={170}
                label="Viability Index"
              />
            </div>
          </div>
        </motion.div>

        {/* View Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 no-print border-b border-slate-800">
          {[
            { id: 'overview', label: '1. Executive Summary & Scores', icon: Target },
            { id: 'market', label: '2. Target Audience & Market', icon: Users },
            { id: 'competitors', label: '3. Competitors & UVP', icon: ShieldCheck },
            { id: 'monetization', label: '4. Monetization & Business Model', icon: DollarSign },
            { id: 'roadmap', label: '5. Phased MVP Roadmap', icon: Layers },
            { id: 'risks', label: '6. Risks & AI Next Steps', icon: ShieldAlert },
            { id: 'advisor', label: '7. AI Venture Advisor Copilot', icon: MessageSquare },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: EXECUTIVE SUMMARY & VIABILITY SCORES */}
        {(activeTab === 'overview' || isExportingPDF) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Section 1: Startup Idea Summary */}
            <div className="glass-panel rounded-2xl p-6 sm:p-7 border border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-mono font-bold">
                    01
                  </div>
                  Startup Idea Summary & Core Problem
                </h3>
                <span className="text-xs font-semibold text-slate-400">Deep Extraction</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4.5">
                  <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5" />
                    The Core Problem
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {report.summary.coreProblem}
                  </p>
                </div>

                <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4.5">
                  <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    The Target Solution
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {report.summary.targetSolution}
                  </p>
                </div>
              </div>

              <div className="mb-4">
                <div className="text-xs font-semibold text-slate-400 mb-2">Key Innovation Pillars:</div>
                <div className="flex flex-wrap gap-2">
                  {report.summary.keyInnovations.map((inn, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-medium text-slate-300 flex items-center gap-1.5"
                    >
                      <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                      {inn}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Section 2: Problem Score & Section 8: Viability Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Problem Score Card */}
              <div className="lg:col-span-5 glass-panel rounded-2xl p-6 border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center text-xs font-mono font-bold">
                        02
                      </div>
                      Problem Score & Severity
                    </h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getRiskSeverityBadge(report.problemAnalysis.severity)}`}>
                      {report.problemAnalysis.severity} Severity
                    </span>
                  </div>

                  <div className="flex items-center gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800 mb-4">
                    <div className="text-4xl font-black font-mono text-rose-400">
                      {report.problemAnalysis.score}
                      <span className="text-base text-slate-500 font-normal">/10</span>
                    </div>
                    <div className="text-xs text-slate-300">
                      <span className="font-semibold text-white block">Problem Urgency: {report.problemAnalysis.urgencyLevel}</span>
                      Higher scores indicate severe hair-on-fire pain.
                    </div>
                  </div>

                  <div className="text-xs text-slate-300 leading-relaxed bg-slate-900/40 p-3.5 rounded-xl border border-slate-800">
                    <span className="font-semibold text-slate-200 block mb-1">Why this problem matters:</span>
                    {report.problemAnalysis.importanceReasoning}
                  </div>
                </div>
              </div>

              {/* Viability Breakdown & Radar */}
              <div className="lg:col-span-7 glass-panel rounded-2xl p-6 border border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-mono font-bold">
                      08
                    </div>
                    Startup Viability Breakdown
                  </h3>
                  <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                    <button
                      onClick={() => setChartMode('radar')}
                      className={`px-2.5 py-1 text-xs rounded-md font-semibold transition-all ${
                        chartMode === 'radar' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Radar
                    </button>
                    <button
                      onClick={() => setChartMode('bars')}
                      className={`px-2.5 py-1 text-xs rounded-md font-semibold transition-all ${
                        chartMode === 'bars' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Bars
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-400 mb-2">
                  {report.viability.executiveSummary}
                </p>

                <ViabilityRadarChart breakdown={report.viability.breakdown} mode={chartMode} />
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 2: TARGET AUDIENCE & MARKET POTENTIAL */}
        {(activeTab === 'market' || isExportingPDF) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Section 4: Market Potential Bento */}
            <div className="glass-panel rounded-2xl p-6 sm:p-7 border border-slate-800">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-xs font-mono font-bold">
                    04
                  </div>
                  Market Opportunity & Sizing (TAM / SAM / SOM)
                </h3>
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getMarketCategoryColor(report.marketPotential.category)}`}>
                  {report.marketPotential.category} Market
                </span>
              </div>

              {/* Sizing Bento Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-slate-950/80 border border-slate-800 p-4.5 rounded-xl">
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    TAM (Total Addressable)
                  </div>
                  <div className="text-2xl font-extrabold text-white font-mono">
                    {report.marketPotential.tam}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">Total global demand</div>
                </div>

                <div className="bg-slate-950/80 border border-slate-800 p-4.5 rounded-xl">
                  <div className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider mb-1">
                    SAM (Serviceable)
                  </div>
                  <div className="text-2xl font-extrabold text-indigo-300 font-mono">
                    {report.marketPotential.sam}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">Target segment volume</div>
                </div>

                <div className="bg-slate-950/80 border border-slate-800 p-4.5 rounded-xl">
                  <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider mb-1">
                    SOM (Obtainable Year 1-3)
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-300 font-mono">
                    {report.marketPotential.som}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">Realistic initial capture</div>
                </div>

                <div className="bg-slate-950/80 border border-slate-800 p-4.5 rounded-xl">
                  <div className="text-[11px] font-bold text-purple-400 uppercase tracking-wider mb-1">
                    Projected CAGR
                  </div>
                  <div className="text-2xl font-extrabold text-purple-300 font-mono">
                    {report.marketPotential.cagr}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">Annual sector growth</div>
                </div>
              </div>

              {/* Market Reasoning & Tailwinds */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Market Dynamics & Sizing Logic
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {report.marketPotential.reasoning}
                  </p>
                </div>

                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Growth Tailwinds & Catalysts
                  </div>
                  <div className="space-y-1.5">
                    {report.marketPotential.tailwinds.map((tw, i) => (
                      <div key={i} className="text-xs text-slate-300 flex items-start gap-2">
                        <TrendingUp className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{tw}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Section 3: Target Audience & Personas */}
            <div className="glass-panel rounded-2xl p-6 sm:p-7 border border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-mono font-bold">
                    03
                  </div>
                  Target Audience & User Personas
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                  <div className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider mb-1">
                    Primary Target Audience
                  </div>
                  <p className="text-sm text-slate-200 font-medium">
                    {report.targetAudience.primaryAudience}
                  </p>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                  <div className="text-[11px] font-bold text-purple-400 uppercase tracking-wider mb-1">
                    Secondary Target Audience
                  </div>
                  <p className="text-sm text-slate-200 font-medium">
                    {report.targetAudience.secondaryAudience}
                  </p>
                </div>
              </div>

              {/* Persona Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {report.targetAudience.personas.map((persona, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-950/80 border border-slate-800 hover:border-indigo-500/40 rounded-xl p-4.5 flex flex-col justify-between transition-all"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div>
                          <h4 className="font-bold text-white text-base">{persona.name}</h4>
                          <div className="text-xs text-indigo-400 font-medium">{persona.role}</div>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-slate-300 font-mono">
                          {persona.willingnessToPay} WTP
                        </span>
                      </div>

                      <div className="text-xs text-slate-400 mb-3 bg-slate-900/60 px-2.5 py-1.5 rounded-lg border border-slate-800">
                        {persona.demographics}
                      </div>

                      <div className="space-y-1.5 mb-3">
                        <div className="text-[11px] font-semibold text-slate-400">Key Pain Points:</div>
                        {persona.painPoints.map((pain, pIdx) => (
                          <div key={pIdx} className="text-xs text-slate-300 flex items-start gap-1.5">
                            <span className="text-rose-400 font-bold">•</span>
                            <span>{pain}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-800/80 text-xs italic text-indigo-200/80 bg-indigo-950/20 p-2 rounded-lg border border-indigo-900/30">
                      "{persona.quote}"
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 3: COMPETITORS & UNIQUE VALUE PROPOSITION */}
        {(activeTab === 'competitors' || isExportingPDF) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Section 6: Unique Value Proposition Hero */}
            <div className="glass-panel-glow rounded-2xl p-6 sm:p-7 border border-indigo-500/30 relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-mono font-bold">
                    06
                  </div>
                  Unique Value Proposition (UVP) & Moats
                </h3>
                <button
                  onClick={handleCopyUVP}
                  className="inline-flex items-center gap-1.5 text-xs text-indigo-300 hover:text-white bg-indigo-900/40 hover:bg-indigo-900/70 border border-indigo-500/30 px-3 py-1.5 rounded-lg transition-all"
                >
                  {copiedUVP ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedUVP ? 'Copied' : 'Copy UVP'}</span>
                </button>
              </div>

              <div className="bg-slate-950/80 border border-indigo-500/30 p-5 rounded-xl mb-5 shadow-inner">
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 mb-1">
                  High-Converting Core One-Liner
                </div>
                <div className="text-lg sm:text-xl font-bold text-white">
                  "{report.uvp.oneLineUVP}"
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-1.5">
                    Strategic Differentiation Angle
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {report.uvp.differentiationAngle}
                  </p>
                </div>

                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-1.5">
                    Defensibility & Long-term Moats
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {report.uvp.defensibilityMoat}
                  </p>
                </div>
              </div>
            </div>

            {/* Section 5: Competitor Comparison Matrix Table */}
            <div className="glass-panel rounded-2xl p-6 sm:p-7 border border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center text-xs font-mono font-bold">
                    05
                  </div>
                  Competitor Matrix & Market Alternatives
                </h3>
              </div>

              <p className="text-xs text-slate-400 mb-4">
                {report.competitorAnalysis.summary}
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-semibold bg-slate-950/80">
                      <th className="py-3 px-3.5 rounded-l-lg">Competitor / Solution</th>
                      <th className="py-3 px-3.5">Type</th>
                      <th className="py-3 px-3.5">Key Strengths</th>
                      <th className="py-3 px-3.5">Vulnerabilities & Weaknesses</th>
                      <th className="py-3 px-3.5 rounded-r-lg text-indigo-400 font-bold">Our Advantage Opportunity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {report.competitorAnalysis.competitors.map((comp, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/50 transition-colors">
                        <td className="py-3.5 px-3.5 font-bold text-slate-100 whitespace-nowrap">
                          {comp.name}
                          <div className="text-[10px] text-slate-500 font-normal font-mono">{comp.marketShareEstimate}</div>
                        </td>
                        <td className="py-3.5 px-3.5">
                          <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-[10px] font-medium text-slate-300">
                            {comp.type}
                          </span>
                        </td>
                        <td className="py-3.5 px-3.5 text-slate-300">
                          <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                            {comp.strengths.map((s, i) => (
                              <li key={i}>{s}</li>
                            ))}
                          </ul>
                        </td>
                        <td className="py-3.5 px-3.5 text-rose-300/90">
                          <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                            {comp.weaknesses.map((w, i) => (
                              <li key={i}>{w}</li>
                            ))}
                          </ul>
                        </td>
                        <td className="py-3.5 px-3.5 font-medium text-indigo-300 bg-indigo-950/20">
                          {comp.ourOpportunity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 4: MONETIZATION STRATEGY */}
        {(activeTab === 'monetization' || isExportingPDF) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="glass-panel rounded-2xl p-6 sm:p-7 border border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-mono font-bold">
                    07
                  </div>
                  Monetization Strategy & Revenue Architecture
                </h3>
              </div>

              {/* Recommended Model Highlight Card */}
              <div className="bg-gradient-to-r from-emerald-950/40 to-slate-950/80 border border-emerald-500/30 p-5 rounded-xl mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                    Recommended Model
                  </span>
                  <h4 className="text-base font-bold text-white">{report.monetization.recommendedModel}</h4>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {report.monetization.recommendedModelReasoning}
                </p>
              </div>

              {/* Monetization Models Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {report.monetization.models.map((model, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-950/80 border border-slate-800 hover:border-slate-700 rounded-xl p-4.5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h5 className="font-bold text-white text-sm">{model.name}</h5>
                        <div className="text-xs font-mono font-bold text-emerald-400">
                          {model.fitScore}% Fit
                        </div>
                      </div>

                      {/* Pricing example badge */}
                      <div className="text-xs text-indigo-300 bg-indigo-950/40 px-2.5 py-1.5 rounded-lg border border-indigo-900/50 mb-3 font-mono">
                        {model.pricingTierExample}
                      </div>

                      <div className="space-y-2 mb-3 text-xs">
                        <div>
                          <span className="font-semibold text-emerald-400 block mb-1">Pros:</span>
                          {model.pros.map((p, pIdx) => (
                            <div key={pIdx} className="text-slate-300 flex items-start gap-1">
                              <span className="text-emerald-400">+</span>
                              <span>{p}</span>
                            </div>
                          ))}
                        </div>

                        <div>
                          <span className="font-semibold text-rose-400 block mb-1">Cons / Friction:</span>
                          {model.cons.map((c, cIdx) => (
                            <div key={cIdx} className="text-slate-400 flex items-start gap-1">
                              <span className="text-rose-400">−</span>
                              <span>{c}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Progress bar of fit score */}
                    <div className="mt-3 pt-2 border-t border-slate-800/80">
                      <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full rounded-full"
                          style={{ width: `${model.fitScore}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 5: PHASED MVP ROADMAP */}
        {(activeTab === 'roadmap' || isExportingPDF) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <div className="glass-panel rounded-2xl p-6 sm:p-7 border border-slate-800">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-mono font-bold">
                    10
                  </div>
                  Practical Phased MVP Execution Roadmap
                </h3>
              </div>

              {/* 4-Phase Timeline Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {[
                  { phase: report.roadmap.phase1, color: 'indigo', num: '1' },
                  { phase: report.roadmap.phase2, color: 'cyan', num: '2' },
                  { phase: report.roadmap.phase3, color: 'purple', num: '3' },
                  { phase: report.roadmap.phase4, color: 'emerald', num: '4' },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 relative overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-900 border border-slate-700 text-slate-300 font-mono">
                          {item.phase.duration}
                        </span>
                        <span className="text-xs text-indigo-400 font-semibold uppercase tracking-wider">
                          Phase {item.num}
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-white mb-2">{item.phase.title}</h4>
                      <p className="text-xs text-slate-300 mb-4 bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/80">
                        <span className="font-semibold text-slate-200">Core Focus: </span>
                        {item.phase.focus}
                      </p>

                      <div className="space-y-1.5 mb-4">
                        <div className="text-xs font-semibold text-slate-400">Key Deliverables:</div>
                        {item.phase.keyDeliverables.map((del, dIdx) => (
                          <div key={dIdx} className="text-xs text-slate-300 flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                            <span>{del}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 text-xs text-emerald-300 bg-emerald-950/20 p-2.5 rounded-lg border border-emerald-900/30 flex items-center justify-between">
                      <span className="font-semibold">Target KPI:</span>
                      <span className="font-mono">{item.phase.successMetric}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 6: RISKS & AI RECOMMENDATIONS */}
        {(activeTab === 'risks' || isExportingPDF) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Section 9: Risk Analysis */}
            <div className="glass-panel rounded-2xl p-6 sm:p-7 border border-slate-800">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center text-xs font-mono font-bold">
                    09
                  </div>
                  Critical Risk Assessment & Mitigation Strategies
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {report.risks.map((risk, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-950/80 border border-slate-800 rounded-xl p-4.5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                          {risk.category} Risk
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getRiskSeverityBadge(risk.severity)}`}>
                          {risk.severity} Severity
                        </span>
                      </div>

                      <p className="text-xs text-slate-200 mb-3 leading-relaxed">
                        {risk.description}
                      </p>
                    </div>

                    <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 text-xs">
                      <div className="text-emerald-400 font-semibold mb-1 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Mitigation Playbook:
                      </div>
                      <p className="text-slate-300 text-[11px] leading-relaxed">
                        {risk.mitigationStrategy}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 11: AI Recommendations & Action Plan */}
            <div className="glass-panel rounded-2xl p-6 sm:p-7 border border-slate-800">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-mono font-bold">
                    11
                  </div>
                  Actionable AI Venture Recommendations
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-slate-950/60 p-4.5 rounded-xl border border-slate-800">
                  <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Day 1-7 Quick Wins
                  </div>
                  <div className="space-y-2">
                    {report.recommendations.quickWins.map((win, i) => (
                      <div key={i} className="text-xs text-slate-300 flex items-start gap-2">
                        <span className="text-emerald-400 font-bold">✓</span>
                        <span>{win}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-950/60 p-4.5 rounded-xl border border-slate-800">
                  <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5" />
                    High-Converting Go-To-Market Channels
                  </div>
                  <div className="space-y-2">
                    {report.recommendations.goToManyChannels.map((chan, i) => (
                      <div key={i} className="text-xs text-slate-300 flex items-start gap-2">
                        <ArrowUpRight className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                        <span>{chan}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-950/60 p-4.5 rounded-xl border border-slate-800">
                  <div className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5" />
                    Strategic Pivot Angles to Test
                  </div>
                  <div className="space-y-2">
                    {report.recommendations.strategicPivots.map((piv, i) => (
                      <div key={i} className="text-xs text-slate-300 flex items-start gap-2">
                        <span className="text-purple-400 font-bold">→</span>
                        <span>{piv}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-950/60 p-4.5 rounded-xl border border-slate-800">
                  <div className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Crucial Assumptions to Validate First
                  </div>
                  <div className="space-y-2">
                    {report.recommendations.keyRisksToValidateFirst.map((assump, i) => (
                      <div key={i} className="text-xs text-slate-300 flex items-start gap-2">
                        <span className="text-rose-400 font-bold">!</span>
                        <span>{assump}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 7: AI VENTURE ADVISOR COPILOT */}
        {activeTab === 'advisor' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-panel rounded-2xl p-6 sm:p-7 border border-slate-800 space-y-4 no-print"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  AI Venture Advisor Copilot
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Real-time strategic consulting grounded in your validation metrics.
                </p>
              </div>
            </div>

            {/* Prompt presets */}
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                'Write a 30-second investor pitch hook',
                'How do I acquire my first 10 paying customers?',
                'What pricing tiers should I launch on Product Hunt?',
                'Draft a cold email template for prospective design partners',
              ].map((preset) => (
                <button
                  key={preset}
                  onClick={() => handleSendAdvisorQuestion(preset)}
                  className="text-xs bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg transition-all"
                >
                  {preset}
                </button>
              ))}
            </div>

            {/* Chat conversation box */}
            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 h-80 overflow-y-auto space-y-3.5">
              {advisorMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-1">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                  )}
                  <div
                    className={`max-w-xl text-xs sm:text-sm p-3 rounded-xl whitespace-pre-wrap leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-indigo-600 text-white font-medium'
                        : 'bg-slate-900 border border-slate-800 text-slate-200'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {advisorLoading && (
                <div className="flex items-center gap-2 text-xs text-indigo-400 bg-slate-900 p-3 rounded-xl w-fit">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Thinking strategically...</span>
                </div>
              )}
            </div>

            {/* Input bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendAdvisorQuestion();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={advisorQuestion}
                onChange={(e) => setAdvisorQuestion(e.target.value)}
                placeholder="Ask your venture advisor anything about this startup..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={!advisorQuestion.trim() || advisorLoading}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white p-2.5 rounded-xl font-bold transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </div>
    </div>
  );
};
