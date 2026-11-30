import React from 'react';
import { Leaf, Sparkles, User, Menu, RefreshCw, Bot, ShieldCheck } from 'lucide-react';
import { UserProfile, UserRole } from '../types';

interface NavbarProps {
  currentUser: UserProfile;
  onRoleChange: (role: UserRole) => void;
  onOpenAssistant: () => void;
  onLoadPreset: (presetKey: string) => void;
  onToggleSidebar: () => void;
  activeView: string;
}

const ROLES: { role: UserRole; label: string }[] = [
  { role: 'farmer', label: 'Farmer / Agri Producer' },
  { role: 'institution', label: 'University / Institution' },
  { role: 'municipality', label: 'Municipality / Urban Body' },
  { role: 'industry', label: 'Industrial Generator' },
  { role: 'waste_manager', label: 'Waste Logistics Org' },
  { role: 'facility_operator', label: 'Facility Operator' },
  { role: 'admin', label: 'System Admin' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onRoleChange,
  onOpenAssistant,
  onLoadPreset,
  onToggleSidebar,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-emerald-950 text-white border-b border-emerald-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left branding */}
        <div className="flex items-center gap-3">
          <button
            id="mobile-sidebar-toggle"
            onClick={onToggleSidebar}
            className="md:hidden p-2 text-emerald-300 hover:text-white rounded-lg hover:bg-emerald-900 focus:outline-none"
            aria-label="Toggle navigation"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-inner">
              <Leaf className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight text-white">UDBHAV</span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] uppercase font-semibold tracking-wider bg-emerald-800/80 text-emerald-200 rounded-full border border-emerald-700">
                  Resource Discovery
                </span>
              </div>
              <p className="text-[11px] text-emerald-300/80 font-medium hidden sm:block">
                Turning Waste Into Value
              </p>
            </div>
          </div>
        </div>

        {/* Center / Right controls */}
        <div className="flex items-center gap-3">
          {/* Quick Demo Preset Trigger */}
          <div className="hidden lg:flex items-center gap-1.5 bg-emerald-900/60 px-2.5 py-1.5 rounded-lg border border-emerald-800">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs text-emerald-200 font-medium mr-1">Demo Feedstocks:</span>
            <button
              id="preset-rice-straw-btn"
              onClick={() => onLoadPreset('rice_straw')}
              className="text-xs px-2 py-0.5 rounded bg-emerald-800 hover:bg-emerald-700 text-emerald-100 transition-colors"
            >
              Rice Straw (10t)
            </button>
            <button
              id="preset-food-waste-btn"
              onClick={() => onLoadPreset('food_waste')}
              className="text-xs px-2 py-0.5 rounded bg-emerald-800 hover:bg-emerald-700 text-emerald-100 transition-colors"
            >
              Food Waste (2.5t)
            </button>
            <button
              id="preset-cow-dung-btn"
              onClick={() => onLoadPreset('cow_dung')}
              className="text-xs px-2 py-0.5 rounded bg-emerald-800 hover:bg-emerald-700 text-emerald-100 transition-colors"
            >
              Cow Dung (6t)
            </button>
          </div>

          {/* User Persona Switcher */}
          <div className="relative flex items-center">
            <label htmlFor="user-role-select" className="sr-only">
              Switch User Persona
            </label>
            <div className="flex items-center gap-1.5 bg-emerald-900/80 border border-emerald-700/80 rounded-lg px-2.5 py-1.5">
              <User className="w-4 h-4 text-emerald-300" />
              <select
                id="user-role-select"
                value={currentUser.role}
                onChange={(e) => onRoleChange(e.target.value as UserRole)}
                className="bg-transparent text-xs font-medium text-emerald-100 focus:outline-none cursor-pointer"
              >
                {ROLES.map((r) => (
                  <option key={r.role} value={r.role} className="bg-emerald-950 text-white">
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Gemini Chat Bot Quick Trigger */}
          <button
            id="navbar-gemini-bot-btn"
            onClick={onOpenAssistant}
            className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all cursor-pointer border border-emerald-400/20"
            title="Chat with Gemini AI"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span className="hidden sm:inline">Gemini AI</span>
          </button>
        </div>
      </div>
    </header>
  );
};
