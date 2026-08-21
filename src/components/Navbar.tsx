import React from 'react';
import { Menu, Sparkles, PlusCircle, Shield } from 'lucide-react';
import { ActiveNavTab } from '../types';

interface NavbarProps {
  activeTab: ActiveNavTab;
  onOpenMobileSidebar: () => void;
  onNewValidation: () => void;
  hasActiveReport: boolean;
  activeStartupName?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onOpenMobileSidebar,
  onNewValidation,
  hasActiveReport,
  activeStartupName,
}) => {
  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard': return hasActiveReport ? `Report: ${activeStartupName || 'Validation'}` : 'Startup Idea Engine';
      case 'saved-reports': return 'Saved Validation Reports';
      case 'my-ideas': return 'Idea Workspace & History';
      case 'market-trends': return 'High-Growth Market Trends';
      case 'settings': return 'Platform Settings & Export';
      default: return 'IdeaForge AI';
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[#090D16]/80 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Left: Mobile Hamburger & Breadcrumb */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileSidebar}
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 hidden sm:inline">IdeaForge AI</span>
            <span className="text-slate-600 hidden sm:inline">/</span>
            <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
              {getTabTitle()}
            </h2>
          </div>
        </div>

        {/* Right: Quick Actions & Status */}
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-[11px] text-slate-300 font-medium">
            <Shield className="w-3 h-3 text-emerald-400" />
            <span>AI Verified</span>
          </div>

          <button
            onClick={onNewValidation}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-300 hover:text-white bg-indigo-950/60 hover:bg-indigo-900/60 border border-indigo-500/30 px-3 py-1.5 rounded-lg transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Idea</span>
          </button>
        </div>
      </div>
    </header>
  );
};
