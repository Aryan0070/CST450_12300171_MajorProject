import React, { useState, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { LandingPage } from './components/LandingPage';
import { OverviewDashboard } from './components/OverviewDashboard';
import { WasteAnalyzer } from './components/WasteAnalyzer';
import { WasteDNAView } from './components/WasteDNAView';
import { PathwayDiscovery } from './components/PathwayDiscovery';
import { WhatIfSimulator } from './components/WhatIfSimulator';
import { ValuePrediction } from './components/ValuePrediction';
import { FacilityFinder } from './components/FacilityFinder';
import { AIAssistant } from './components/AIAssistant';
import { GeminiChatBot } from './components/GeminiChatBot';
import { WasteStreamsList } from './components/WasteStreamsList';
import { AdminManagement } from './components/AdminManagement';
import { UserProfile, UserRole, WasteAnalysisResult, PathwayId } from './types';
import {
  CURRENT_USER,
  DEMO_PRESET_RICE_STRAW,
  OTHER_PRESETS,
} from './data/mockData';
import { analyzeWasteStream } from './services/recommendationEngine';
import {
  ShieldCheck,
  Leaf,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export default function App() {
  // Initialize with the flagship Rice Straw analysis + Food Waste + Cow dung
  const initialRiceStrawAnalysis = useMemo(() => {
    return analyzeWasteStream(DEMO_PRESET_RICE_STRAW);
  }, []);

  const initialFoodWasteAnalysis = useMemo(() => {
    return analyzeWasteStream(OTHER_PRESETS['food_waste']);
  }, []);

  const initialCowDungAnalysis = useMemo(() => {
    return analyzeWasteStream(OTHER_PRESETS['cow_dung']);
  }, []);

  const [analysesList, setAnalysesList] = useState<WasteAnalysisResult[]>([
    initialRiceStrawAnalysis,
    initialFoodWasteAnalysis,
    initialCowDungAnalysis,
  ]);

  const [activeAnalysis, setActiveAnalysis] = useState<WasteAnalysisResult>(initialRiceStrawAnalysis);
  const [activeView, setActiveView] = useState<string>('landing');
  const [currentUser, setCurrentUser] = useState<UserProfile>(CURRENT_USER);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [preferredPathwayFilter, setPreferredPathwayFilter] = useState<PathwayId | null>(null);
  const [isGeminiBotOpen, setIsGeminiBotOpen] = useState<boolean>(false);

  // User Role Switcher
  const handleRoleChange = (role: UserRole) => {
    setCurrentUser((prev) => ({ ...prev, role }));
  };

  // Quick Preset Loader from Navbar
  const handleLoadPreset = (presetKey: string) => {
    let preset = DEMO_PRESET_RICE_STRAW;
    if (presetKey === 'rice_straw') {
      preset = DEMO_PRESET_RICE_STRAW;
    } else if (OTHER_PRESETS[presetKey]) {
      preset = OTHER_PRESETS[presetKey];
    }
    const result = analyzeWasteStream(preset);
    setActiveAnalysis(result);
    setAnalysesList((prev) => {
      const exists = prev.some((p) => p.wasteStream.wasteType === result.wasteStream.wasteType);
      return exists ? prev : [result, ...prev];
    });
    setActiveView('dna');
  };

  // When waste analysis completes from WasteAnalyzer
  const handleAnalysisComplete = (result: WasteAnalysisResult) => {
    setAnalysesList((prev) => [result, ...prev]);
    setActiveAnalysis(result);
    setActiveView('dna');
  };

  // Delete stream
  const handleDeleteStream = (id: string) => {
    setAnalysesList((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 flex flex-col font-sans antialiased selection:bg-emerald-100 selection:text-emerald-900">
      {/* Sticky Header Navigation */}
      <Navbar
        currentUser={currentUser}
        onRoleChange={handleRoleChange}
        onOpenAssistant={() => setIsGeminiBotOpen((prev) => !prev)}
        onLoadPreset={handleLoadPreset}
        onToggleSidebar={() => setSidebarMobileOpen(true)}
        activeView={activeView}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Responsive Collapsible Sidebar */}
        <Sidebar
          activeView={activeView}
          onSelectView={(view) => setActiveView(view)}
          userRole={currentUser.role}
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          isOpenMobile={sidebarMobileOpen}
          onCloseMobile={() => setSidebarMobileOpen(false)}
          hasActiveAnalysis={!!activeAnalysis}
        />

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          {activeView === 'landing' && (
            <LandingPage
              onStartAnalyzing={() => setActiveView('analyzer')}
              onLoadDemo={() => handleLoadPreset('rice_straw')}
              onExploreDashboard={() => setActiveView('overview')}
            />
          )}

          {activeView === 'overview' && (
            <OverviewDashboard
              recentAnalyses={analysesList}
              onSelectAnalysis={(a) => {
                setActiveAnalysis(a);
                setActiveView('dna');
              }}
              onNewAnalysis={() => setActiveView('analyzer')}
              onOpenSimulator={() => setActiveView('simulator')}
            />
          )}

          {activeView === 'analyzer' && (
            <WasteAnalyzer
              onAnalysisComplete={handleAnalysisComplete}
              isLoading={isAnalyzing}
              activeAnalysis={activeAnalysis}
            />
          )}

          {activeView === 'dna' && activeAnalysis && (
            <WasteDNAView
              analysis={activeAnalysis}
              onExplorePathways={() => setActiveView('pathways')}
              onOpenSimulator={() => setActiveView('simulator')}
              onFindFacilities={() => setActiveView('facilities')}
            />
          )}

          {activeView === 'pathways' && activeAnalysis && (
            <PathwayDiscovery
              analysis={activeAnalysis}
              onOpenSimulator={() => setActiveView('simulator')}
              onFindFacilitiesForPathway={(pathwayId) => {
                setPreferredPathwayFilter(pathwayId);
                setActiveView('facilities');
              }}
            />
          )}

          {activeView === 'simulator' && activeAnalysis && (
            <WhatIfSimulator analysis={activeAnalysis} />
          )}

          {activeView === 'value' && activeAnalysis && (
            <ValuePrediction analysis={activeAnalysis} />
          )}

          {activeView === 'facilities' && (
            <FacilityFinder
              analysis={activeAnalysis}
              preferredPathwayFilter={preferredPathwayFilter}
            />
          )}

          {activeView === 'assistant' && (
            <AIAssistant analysis={activeAnalysis} />
          )}

          {activeView === 'streams' && (
            <WasteStreamsList
              analyses={analysesList}
              onSelectAnalysis={(a) => {
                setActiveAnalysis(a);
                setActiveView('dna');
              }}
              onNewStream={() => setActiveView('analyzer')}
              onDeleteStream={handleDeleteStream}
            />
          )}

          {activeView === 'admin' && <AdminManagement />}
        </main>
      </div>

      {/* Persistent Global Clean Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-black text-xs">
              U
            </div>
            <span className="font-bold text-slate-900">UDBHAV</span>
            <span>— AI-Powered Resource Discovery Platform</span>
          </div>
          <div className="text-[11px] text-slate-400 text-center sm:text-right">
            <span>Built for renewable energy, waste valorization, and circular bio-economy.</span>
          </div>
        </div>
      </footer>

      {/* Floating Gemini AI Chat Bot */}
      <GeminiChatBot
        analysis={activeAnalysis}
        isOpen={isGeminiBotOpen}
        onToggle={() => setIsGeminiBotOpen(!isGeminiBotOpen)}
        onNavigateToView={(view) => setActiveView(view)}
      />
    </div>
  );
}
