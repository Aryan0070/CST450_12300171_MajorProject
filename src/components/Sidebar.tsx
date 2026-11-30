import React from 'react';
import {
  LayoutDashboard,
  FlaskConical,
  Dna,
  GitFork,
  SlidersHorizontal,
  TrendingUp,
  MapPin,
  Bot,
  FolderArchive,
  Settings,
  Globe,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  activeView: string;
  onSelectView: (view: string) => void;
  userRole: UserRole;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  hasActiveAnalysis: boolean;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: string;
  requiresAnalysis?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  userRole,
  isCollapsed,
  onToggleCollapse,
  isOpenMobile,
  onCloseMobile,
  hasActiveAnalysis,
}) => {
  const navItems: NavItem[] = [
    { id: 'landing', label: 'Explore UDBHAV', icon: Globe },
    { id: 'overview', label: 'Overview Dashboard', icon: LayoutDashboard },
    { id: 'analyzer', label: 'Waste Analyzer', icon: FlaskConical, badge: 'Step 1' },
    { id: 'dna', label: 'Waste DNA', icon: Dna, requiresAnalysis: true, badge: hasActiveAnalysis ? 'Active' : undefined },
    { id: 'pathways', label: 'Pathway Discovery', icon: GitFork, requiresAnalysis: true },
    { id: 'simulator', label: 'What-If Simulator', icon: SlidersHorizontal },
    { id: 'value', label: 'Value Prediction', icon: TrendingUp },
    { id: 'facilities', label: 'Facility Finder & Map', icon: MapPin },
    { id: 'assistant', label: 'Gemini Chat Bot', icon: Sparkles, badge: 'AI' },
    { id: 'streams', label: 'My Waste Streams', icon: FolderArchive },
  ];

  // Admin section available to admin persona or accessible directly
  if (userRole === 'admin') {
    navItems.push({ id: 'admin', label: 'Admin Management', icon: Settings, badge: 'Master' });
  }

  const handleItemClick = (id: string) => {
    onSelectView(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-slate-900/60 z-40 md:hidden backdrop-blur-xs transition-opacity"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 flex flex-col bg-slate-900 text-slate-200 border-r border-slate-800 transition-all duration-300 ${
          isOpenMobile ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'
        } ${isCollapsed ? 'md:w-20' : 'md:w-64'}`}
      >
        {/* Top Header inside sidebar */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
          {!isCollapsed && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold tracking-wider uppercase text-emerald-400">
                Navigation
              </span>
            </div>
          )}
          <button
            id="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            className="hidden md:flex p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 mx-auto transition-colors"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => handleItemClick(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
                title={item.label}
              >
                <Icon
                  className={`w-5 h-5 shrink-0 ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-emerald-400'
                  }`}
                />
                {!isCollapsed && (
                  <span className="flex-1 text-left truncate">{item.label}</span>
                )}
                {!isCollapsed && item.badge && (
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-emerald-700 text-emerald-100'
                        : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Helper / Status */}
        <div className="p-3 border-t border-slate-800">
          {!isCollapsed ? (
            <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700/60 text-xs">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>UDBHAV Engine</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Transforming waste streams into actionable resource intelligence.
              </p>
            </div>
          ) : (
            <div className="flex justify-center text-emerald-400 py-1">
              <Sparkles className="w-5 h-5" />
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
