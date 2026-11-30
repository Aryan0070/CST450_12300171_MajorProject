import React, { useState } from 'react';
import {
  GitFork,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Zap,
  Leaf,
  SlidersHorizontal,
  MapPin,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { WasteAnalysisResult, PathwayRecommendation, PathwayId } from '../types';

interface PathwayDiscoveryProps {
  analysis: WasteAnalysisResult;
  onOpenSimulator: () => void;
  onFindFacilitiesForPathway: (pathwayId: PathwayId) => void;
}

export const PathwayDiscovery: React.FC<PathwayDiscoveryProps> = ({
  analysis,
  onOpenSimulator,
  onFindFacilitiesForPathway,
}) => {
  const [selectedPathwayId, setSelectedPathwayId] = useState<PathwayId>(analysis.primaryPathway);
  const [expandedWhy, setExpandedWhy] = useState<string | null>(analysis.primaryPathway);

  const selectedPathway =
    analysis.pathways.find((p) => p.pathwayId === selectedPathwayId) || analysis.pathways[0];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
              <GitFork className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Waste-to-Value Pathway Discovery & Ranking
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Comparing 5 conversion technologies scored on feedstock compatibility, moisture profile, and net ROI.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenSimulator}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Simulate Variations</span>
          </button>
        </div>
      </div>

      {/* Pathway Cards Grid (Overview of all 5 pathways) */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {analysis.pathways.map((p) => {
          const isSelected = p.pathwayId === selectedPathwayId;
          const isRank1 = p.rank === 1;

          return (
            <button
              key={p.pathwayId}
              onClick={() => setSelectedPathwayId(p.pathwayId)}
              className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-emerald-900 text-white border-emerald-700 shadow-md ring-2 ring-emerald-500'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-emerald-300 hover:bg-slate-50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isSelected
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : isRank1
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Rank #{p.rank}
                  </span>
                  <span
                    className={`text-xs font-extrabold ${
                      isSelected ? 'text-emerald-400' : 'text-emerald-700'
                    }`}
                  >
                    {p.suitabilityScore}%
                  </span>
                </div>
                <h2 className="text-xs font-bold line-clamp-2 mb-1">{p.name}</h2>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/40 text-[11px]">
                <div className="flex justify-between text-slate-400">
                  <span>Est. Value:</span>
                  <strong className={isSelected ? 'text-emerald-300' : 'text-slate-700'}>
                    ₹{p.estimatedNetValueInr.toLocaleString()}
                  </strong>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Detailed Selected Pathway View */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-8">
        {/* Top summary row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                Rank #{selectedPathway.rank} Recommendation
              </span>
              <span className="text-xs text-slate-400 font-medium">
                Evaluated for {analysis.wasteStream.wasteType} ({analysis.wasteStream.quantity} tonnes)
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {selectedPathway.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {selectedPathway.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-200 text-center">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Suitability Score</span>
              <span className="text-2xl font-black text-emerald-600">{selectedPathway.suitabilityScore}%</span>
            </div>
            <div className="bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-200 text-center">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Estimated Net Value</span>
              <span className="text-2xl font-black text-slate-900">₹{selectedPathway.estimatedNetValueInr.toLocaleString()}</span>
            </div>
            <div className="bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-200 text-center">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Energy Yield</span>
              <span className="text-2xl font-black text-amber-600">{selectedPathway.estimatedEnergyKwh.toLocaleString()} <span className="text-xs font-normal">kWh</span></span>
            </div>
          </div>
        </div>

        {/* Expected Outputs & Technical Parameters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Outputs */}
          <div className="bg-emerald-50/50 rounded-2xl p-5 border border-emerald-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900 mb-3 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              Predicted Output Streams
            </h3>
            <div className="space-y-2.5">
              {selectedPathway.expectedOutputs.map((out, idx) => (
                <div key={idx} className="bg-white p-3 rounded-xl border border-emerald-200/70 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800">{out.name}</span>
                  <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                    {out.amount} {out.unit}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Technical Specs */}
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-500" />
              Technical Prerequisites
            </h3>
            <ul className="space-y-2 text-xs text-slate-600">
              {selectedPathway.technicalRequirements.map((req, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Advantages & Limitations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Key Operational Advantages
            </h3>
            <ul className="space-y-2 text-xs text-slate-700">
              {selectedPathway.advantages.map((adv, idx) => (
                <li key={idx} className="bg-emerald-50/40 p-3 rounded-xl border border-emerald-100 flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <span>{adv}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Technical Limitations & Considerations
            </h3>
            <ul className="space-y-2 text-xs text-slate-700">
              {selectedPathway.limitations.map((lim, idx) => (
                <li key={idx} className="bg-amber-50/40 p-3 rounded-xl border border-amber-100 flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                  <span>{lim}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* EXPLAINABILITY BREAKDOWN: "Why was this recommended?" */}
        <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50/60">
          <button
            onClick={() => setExpandedWhy(expandedWhy === selectedPathway.pathwayId ? null : selectedPathway.pathwayId)}
            className="w-full flex items-center justify-between text-left cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Explainability Engine: Why did this pathway receive {selectedPathway.suitabilityScore}%?
              </h3>
            </div>
            {expandedWhy === selectedPathway.pathwayId ? (
              <ChevronUp className="w-4 h-4 text-slate-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            )}
          </button>

          {expandedWhy === selectedPathway.pathwayId && (
            <div className="mt-4 pt-4 border-t border-slate-200 space-y-4">
              <p className="text-xs text-slate-600">
                UDBHAV calculates suitability mathematically across 6 weighted dimensions without black-box opacity:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { label: 'Feedstock Compatibility', val: selectedPathway.scoreBreakdown.feedstock, desc: 'Lignin, cellulose, and silica match' },
                  { label: 'Moisture Suitability', val: selectedPathway.scoreBreakdown.moisture, desc: 'Thermal drying or microbial water balance' },
                  { label: 'Organic Content Fit', val: selectedPathway.scoreBreakdown.organic, desc: 'Volatile solids conversion availability' },
                  { label: 'Tonnage Scale Fit', val: selectedPathway.scoreBreakdown.scale, desc: 'Batch viability for continuous facility intake' },
                  { label: 'Economic Margin', val: selectedPathway.scoreBreakdown.economics, desc: 'Projected sale price vs transport cost' },
                  { label: 'Environmental Abatement', val: selectedPathway.scoreBreakdown.environmental, desc: 'Avoided open burning and fugitive gases' },
                ].map((crit, idx) => (
                  <div key={idx} className="bg-white p-3 rounded-xl border border-slate-200 text-xs">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-slate-800">{crit.label}</span>
                      <span className="font-extrabold text-emerald-700">{crit.val}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden mb-1">
                      <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${crit.val}%` }} />
                    </div>
                    <span className="text-[10px] text-slate-500">{crit.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action button: Match Facilities */}
        <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            Certified off-takers and processing hubs are actively accepting feedstocks for this technology.
          </p>
          <button
            onClick={() => onFindFacilitiesForPathway(selectedPathway.pathwayId)}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <MapPin className="w-4 h-4" />
            <span>Find Facilities for {selectedPathway.name}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
