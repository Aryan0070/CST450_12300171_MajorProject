import React from 'react';
import {
  Dna,
  Zap,
  TrendingUp,
  Droplets,
  Flame,
  Layers,
  ArrowRight,
  SlidersHorizontal,
  MapPin,
  Sparkles,
  Info,
  CheckCircle2,
} from 'lucide-react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { WasteAnalysisResult } from '../types';

interface WasteDNAViewProps {
  analysis: WasteAnalysisResult;
  onExplorePathways: () => void;
  onOpenSimulator: () => void;
  onFindFacilities: () => void;
}

export const WasteDNAView: React.FC<WasteDNAViewProps> = ({
  analysis,
  onExplorePathways,
  onOpenSimulator,
  onFindFacilities,
}) => {
  const { wasteStream, wasteDna, classification, classificationDescription, pathways, energyPrediction, economicModel } = analysis;

  // Radar chart data mapping 6 vectors
  const radarData = [
    { subject: 'Net Energy', score: wasteDna.energySuitability, fullMark: 100 },
    { subject: 'Biogas (CBG)', score: wasteDna.biogasSuitability, fullMark: 100 },
    { subject: 'Thermal Biomass', score: wasteDna.biomassSuitability, fullMark: 100 },
    { subject: 'Pelletization', score: wasteDna.pelletizationSuitability, fullMark: 100 },
    { subject: 'Composting', score: wasteDna.compostSuitability, fullMark: 100 },
    { subject: 'MFC Bio-Power', score: wasteDna.mfcSuitability, fullMark: 100 },
  ];

  const primaryPathway = pathways[0];

  return (
    <div className="space-y-8">
      {/* Top Banner: Digital Fingerprint Identity */}
      <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 text-white rounded-3xl p-6 sm:p-10 border border-emerald-900/80 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-800/70 border border-emerald-600/60 text-emerald-300 text-xs font-semibold mb-3">
              <Dna className="w-3.5 h-3.5 text-teal-300" />
              Verified Waste DNA Profile #{analysis.id}
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              {wasteStream.wasteType}
            </h1>

            <p className="mt-2 text-xs sm:text-sm font-semibold text-emerald-300">
              {classification}
            </p>

            <p className="mt-2 text-xs sm:text-sm text-emerald-100/80 leading-relaxed font-normal">
              {classificationDescription}
            </p>

            {/* Quick Metrics Bar */}
            <div className="mt-6 flex flex-wrap gap-4 pt-4 border-t border-emerald-800/60 text-xs">
              <div className="bg-emerald-900/60 px-3 py-2 rounded-xl border border-emerald-800">
                <span className="text-emerald-300 block text-[10px] uppercase font-semibold">Quantity</span>
                <span className="text-white font-bold">{wasteStream.quantity} tonnes</span>
              </div>
              <div className="bg-emerald-900/60 px-3 py-2 rounded-xl border border-emerald-800">
                <span className="text-emerald-300 block text-[10px] uppercase font-semibold">Moisture</span>
                <span className="text-white font-bold">{wasteStream.moisture}%</span>
              </div>
              <div className="bg-emerald-900/60 px-3 py-2 rounded-xl border border-emerald-800">
                <span className="text-emerald-300 block text-[10px] uppercase font-semibold">Dry Matter</span>
                <span className="text-white font-bold">{wasteDna.dryMatterPercent}%</span>
              </div>
              <div className="bg-emerald-900/60 px-3 py-2 rounded-xl border border-emerald-800">
                <span className="text-emerald-300 block text-[10px] uppercase font-semibold">pH Level</span>
                <span className="text-white font-bold">{wasteStream.ph}</span>
              </div>
              <div className="bg-emerald-900/60 px-3 py-2 rounded-xl border border-emerald-800">
                <span className="text-emerald-300 block text-[10px] uppercase font-semibold">C:N Ratio</span>
                <span className="text-white font-bold">{wasteDna.carbonNitrogenRatio}:1</span>
              </div>
              <div className="bg-emerald-900/60 px-3 py-2 rounded-xl border border-emerald-800">
                <span className="text-emerald-300 block text-[10px] uppercase font-semibold">Calorific Density</span>
                <span className="text-white font-bold">{wasteDna.energyDensityMjk} MJ/kg</span>
              </div>
            </div>
          </div>

          {/* Primary Recommendation Highlight Box */}
          <div className="bg-emerald-900/80 border border-emerald-700/80 rounded-2xl p-6 md:w-80 shrink-0 text-center flex flex-col justify-between shadow-lg">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-300 block mb-1">
                Top AI-Ranked Pathway
              </span>
              <h2 className="text-lg font-bold text-white mb-2">{primaryPathway?.name}</h2>
              <div className="w-20 h-20 mx-auto rounded-full bg-emerald-950 border-4 border-emerald-500 flex flex-col items-center justify-center my-3 shadow-inner">
                <span className="text-xl font-extrabold text-emerald-400">
                  {primaryPathway?.suitabilityScore}%
                </span>
                <span className="text-[9px] uppercase font-semibold text-emerald-300">Match</span>
              </div>
              <p className="text-xs text-emerald-200/80">
                Est. Net Value: <strong className="text-white">₹{economicModel.netValueInr.toLocaleString()}</strong>
              </p>
            </div>

            <button
              onClick={onExplorePathways}
              className="mt-4 w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Explore All Pathways</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* RADAR CHART & DIMENSIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Radar Chart (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Multivariate Waste DNA Spider Chart</h2>
              <p className="text-xs text-slate-500">Comparative suitability vector across 6 processing paradigms</p>
            </div>
          </div>

          <div className="h-80 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#334155', fontSize: 11, fontWeight: 600 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar
                  name="Suitability Score"
                  dataKey="score"
                  stroke="#059669"
                  fill="#10b981"
                  fillOpacity={0.45}
                  strokeWidth={2}
                />
                <Tooltip formatter={(val: any) => [`${val}%`, 'Suitability Score']} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 p-3 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs text-slate-600 flex items-start gap-2">
            <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p>
              The DNA chart visually identifies the conversion bottleneck. For instance, low moisture expands the Pelletization and Thermal axes, while high water content shifts viability into Anaerobic Digestion.
            </p>
          </div>
        </div>

        {/* Breakdown of 6 Vectors (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-1">Vector Breakdown Analysis</h2>
            <p className="text-xs text-slate-500 mb-5">Individual pathway suitability metrics</p>

            <div className="space-y-4">
              {[
                { name: 'Biomass Fuel Pelletization', score: wasteDna.pelletizationSuitability, desc: 'Co-firing pellets for thermal power generation' },
                { name: 'Thermal Gasification', score: wasteDna.biomassSuitability, desc: 'High-temperature Syngas and stable Biochar' },
                { name: 'Anaerobic Digestion / CBG', score: wasteDna.biogasSuitability, desc: 'Biomethane fuel & liquid digestate fertilizer' },
                { name: 'Aerobic Vermi-Composting', score: wasteDna.compostSuitability, desc: 'Soil organic carbon humus amendment' },
                { name: 'Microbial Fuel Cell (MFC)', score: wasteDna.mfcSuitability, desc: 'Bio-electrochemical micro-power recovery' },
              ].map((vec) => (
                <div key={vec.name}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-bold text-slate-800">{vec.name}</span>
                    <span className="font-extrabold text-emerald-700">{vec.score}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
                      style={{ width: `${vec.score}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-0.5">{vec.desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 mt-6 flex flex-col sm:flex-row gap-3">
            <button
              onClick={onOpenSimulator}
              className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Simulate What-If</span>
            </button>
            <button
              onClick={onFindFacilities}
              className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Find Nearby Plants</span>
            </button>
          </div>
        </div>
      </div>

      {/* ACTION BAR FOOTER */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 p-6 rounded-3xl border border-slate-200">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Ready to proceed to full execution?</h2>
          <p className="text-xs text-slate-500">
            Explore detailed valorization pathways or query Gemini AI about fine-tuning your moisture and feedstock conditions.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onExplorePathways}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <span>View Pathway Breakdown</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
