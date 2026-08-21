import React from 'react';
import {
  LayoutDashboard,
  Lightbulb,
  Bookmark,
  TrendingUp,
  Settings,
  Sparkles,
  PlusCircle,
  X,
} from 'lucide-react';
import { ActiveNavTab } from '../types';

interface SidebarProps {
  activeTab: ActiveNavTab;
  onSelectTab: (tab: ActiveNavTab) => void;
  savedCount: number;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onNewIdeaClick: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  savedCount,
  isOpenMobile,
  onCloseMobile,
  onNewIdeaClick,
}) => {
  const navItems = [
    { id: 'dashboard' as ActiveNavTab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'saved-reports' as ActiveNavTab, label: 'Saved Reports', icon: Bookmark, badge: savedCount > 0 ? savedCount : undefined },
    { id: 'my-ideas' as ActiveNavTab, label: 'My Ideas', icon: Lightbulb },
    { id: 'market-trends' as ActiveNavTab, label: 'Market Trends', icon: TrendingUp },
    { id: 'settings' as ActiveNavTab, label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0B0F19] border-r border-slate-800/80 flex flex-col justify-between p-4.5 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Branding */}
        <div>
          <div className="flex items-center justify-between mb-6 px-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 flex items-center justify-center shadow-md shadow-indigo-500/25">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-extrabold text-base tracking-tight text-white flex items-center gap-1">
                  IdeaForge <span className="text-indigo-400 font-mono text-xs">AI</span>
                </div>
                <div className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">
                  Venture Validator
                </div>
              </div>
            </div>

            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* New Validation Button */}
          <div className="mb-6 px-1">
            <button
              id="sidebar-new-idea-btn"
              onClick={() => {
                onNewIdeaClick();
                onCloseMobile();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-100"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Validate New Idea</span>
            </button>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">
              Platform Menu
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Platform Status Card */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3 text-xs">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-slate-300 text-[11px]">Gemini 3.7 Pro Engine</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-normal">
            Real-time market TAM models & venture benchmarks active.
          </p>
        </div>
      </aside>
    </>
  );
};
