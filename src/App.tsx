import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { LandingHero } from './components/LandingHero';
import { LoadingAnalysis } from './components/LoadingAnalysis';
import { ReportView } from './components/ReportView';
import { SavedReportsView } from './components/SavedReportsView';
import { MarketTrendsView } from './components/MarketTrendsView';
import { MyIdeasView } from './components/MyIdeasView';
import { SettingsView } from './components/SettingsView';
import { ValidationReport, ActiveNavTab, MarketTrend } from './types';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

const SAVED_REPORTS_KEY = 'ideaforge_saved_reports_v1';
const IDEAS_HISTORY_KEY = 'ideaforge_ideas_history_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveNavTab>('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentIdeaText, setCurrentIdeaText] = useState('');
  const [currentReport, setCurrentReport] = useState<ValidationReport | null>(null);
  const [savedReports, setSavedReports] = useState<ValidationReport[]>([]);
  const [ideasHistory, setIdeasHistory] = useState<Array<{ id: string; text: string; date: string; focus?: string }>>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(SAVED_REPORTS_KEY);
      if (saved) {
        setSavedReports(JSON.parse(saved));
      }
      const history = localStorage.getItem(IDEAS_HISTORY_KEY);
      if (history) {
        setIdeasHistory(JSON.parse(history));
      }
    } catch (e) {
      console.warn('Failed to load local data:', e);
    }
  }, []);

  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleValidateIdea = async (idea: string, focusArea?: string, targetMarket?: string) => {
    setIsLoading(true);
    setCurrentIdeaText(idea);
    setErrorMessage(null);
    setActiveTab('dashboard');

    // Add to idea history
    const historyEntry = {
      id: 'idea_' + Date.now(),
      text: idea,
      focus: focusArea,
      date: new Date().toISOString(),
    };
    const updatedHistory = [historyEntry, ...ideasHistory.filter((h) => h.text !== idea)].slice(0, 25);
    setIdeasHistory(updatedHistory);
    try {
      localStorage.setItem(IDEAS_HISTORY_KEY, JSON.stringify(updatedHistory));
    } catch (e) {
      console.warn('Could not save idea history:', e);
    }

    try {
      const response = await fetch('/api/validate-idea', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idea,
          focusArea,
          targetMarket,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with status ${response.status}`);
      }

      const report: ValidationReport = await response.json();
      setCurrentReport(report);
      showToast(`Successfully validated "${report.startupName}"!`, 'success');
    } catch (error: any) {
      console.error('Validation failed:', error);
      setErrorMessage(error.message || 'Failed to validate startup idea. Please try again.');
      showToast('Validation failed. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveReport = (report: ValidationReport) => {
    const exists = savedReports.some((r) => r.id === report.id);
    let updated: ValidationReport[];
    if (exists) {
      updated = savedReports.filter((r) => r.id !== report.id);
      showToast('Removed report from saved collection', 'info');
    } else {
      updated = [report, ...savedReports];
      showToast('Saved report to My Reports!', 'success');
    }
    setSavedReports(updated);
    try {
      localStorage.setItem(SAVED_REPORTS_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not save to localStorage:', e);
    }
  };

  const handleDeleteReport = (id: string) => {
    const updated = savedReports.filter((r) => r.id !== id);
    setSavedReports(updated);
    try {
      localStorage.setItem(SAVED_REPORTS_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not save to localStorage:', e);
    }
    showToast('Report deleted', 'info');
  };

  const handleClearHistory = () => {
    setIdeasHistory([]);
    try {
      localStorage.removeItem(IDEAS_HISTORY_KEY);
    } catch (e) {
      console.warn(e);
    }
    showToast('Idea history cleared', 'info');
  };

  const handleClearAllData = () => {
    setSavedReports([]);
    setIdeasHistory([]);
    try {
      localStorage.removeItem(SAVED_REPORTS_KEY);
      localStorage.removeItem(IDEAS_HISTORY_KEY);
    } catch (e) {
      console.warn(e);
    }
  };

  const handleExportAllData = () => {
    const backup = {
      savedReports,
      ideasHistory,
      exportedAt: new Date().toISOString(),
      platform: 'IdeaForge AI',
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ideaforge-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Backup downloaded successfully', 'success');
  };

  const handleValidateIdeaFromTrend = (trend: MarketTrend) => {
    const promptText = `A startup building ${trend.title.toLowerCase()}: ${trend.keyOpportunity}`;
    handleValidateIdea(promptText, trend.category);
  };

  const handleNewValidationClick = () => {
    setCurrentReport(null);
    setErrorMessage(null);
    setActiveTab('dashboard');
  };

  const isCurrentReportSaved = currentReport ? savedReports.some((r) => r.id === currentReport.id) : false;

  return (
    <div className="min-h-screen bg-[#090D16] text-[#E2E8F0] flex flex-col selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Sidebar navigation */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setErrorMessage(null);
        }}
        savedCount={savedReports.length}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onNewIdeaClick={handleNewValidationClick}
      />

      {/* Main Content Area */}
      <div className="lg:pl-64 flex-1 flex flex-col min-w-0">
        <Navbar
          activeTab={activeTab}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onNewValidation={handleNewValidationClick}
          hasActiveReport={!!currentReport && activeTab === 'dashboard'}
          activeStartupName={currentReport?.startupName}
        />

        {/* Global Toast Notification */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="fixed top-16 right-4 z-50 max-w-sm"
            >
              <div
                className={`p-3.5 rounded-xl border shadow-2xl flex items-center gap-2.5 backdrop-blur-md text-xs font-semibold ${
                  toastMessage.type === 'error'
                    ? 'bg-rose-950/90 border-rose-600/60 text-rose-200'
                    : toastMessage.type === 'info'
                    ? 'bg-slate-900/90 border-slate-700 text-slate-200'
                    : 'bg-emerald-950/90 border-emerald-600/60 text-emerald-200'
                }`}
              >
                {toastMessage.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                )}
                <span>{toastMessage.text}</span>
                <button
                  onClick={() => setToastMessage(null)}
                  className="ml-auto text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Error Banner if validation failed */}
        {errorMessage && (
          <div className="max-w-4xl mx-auto px-4 mt-6 w-full">
            <div className="bg-rose-950/60 border border-rose-500/40 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1 flex-1">
                <h4 className="text-sm font-bold text-rose-200">Validation Error</h4>
                <p className="text-xs text-rose-300/90 leading-relaxed">{errorMessage}</p>
              </div>
              <button
                onClick={() => setErrorMessage(null)}
                className="text-xs text-rose-400 hover:text-rose-200 font-bold px-2 py-1"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Views Router */}
        <main className="flex-1 pb-16">
          {isLoading ? (
            <LoadingAnalysis idea={currentIdeaText} />
          ) : activeTab === 'dashboard' ? (
            currentReport ? (
              <ReportView
                report={currentReport}
                onNewValidation={handleNewValidationClick}
                onSaveReport={handleSaveReport}
                isSaved={isCurrentReportSaved}
              />
            ) : (
              <LandingHero onValidate={handleValidateIdea} isLoading={isLoading} />
            )
          ) : activeTab === 'saved-reports' ? (
            <SavedReportsView
              reports={savedReports}
              onSelectReport={(rep) => {
                setCurrentReport(rep);
                setActiveTab('dashboard');
              }}
              onDeleteReport={handleDeleteReport}
              onNewValidation={handleNewValidationClick}
            />
          ) : activeTab === 'my-ideas' ? (
            <MyIdeasView
              ideasHistory={ideasHistory}
              onSelectIdea={(idea, focus) => handleValidateIdea(idea, focus)}
              onClearHistory={handleClearHistory}
              onNewValidation={handleNewValidationClick}
            />
          ) : activeTab === 'market-trends' ? (
            <MarketTrendsView onValidateIdeaFromTrend={handleValidateIdeaFromTrend} />
          ) : activeTab === 'settings' ? (
            <SettingsView
              reportsCount={savedReports.length}
              onClearAllData={handleClearAllData}
              onExportAllData={handleExportAllData}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}
