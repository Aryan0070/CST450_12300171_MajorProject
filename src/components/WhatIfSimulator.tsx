import React, { useState, useMemo } from 'react';
import {
  SlidersHorizontal,
  Zap,
  TrendingUp,
  Leaf,
  Truck,
  RotateCcw,
  Sparkles,
  Award,
  CheckCircle2,
  Info,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { WasteAnalysisResult, WhatIfScenario } from '../types';
import { simulateWhatIf } from '../services/recommendationEngine';

interface WhatIfSimulatorProps {
  analysis: WasteAnalysisResult;
}

export const WhatIfSimulator: React.FC<WhatIfSimulatorProps> = ({ analysis }) => {
  const baseInput = analysis.wasteStream;

  // Active scenario overrides
  const [quantity, setQuantity] = useState<number>(baseInput.quantity);
  const [moisture, setMoisture] = useState<number>(baseInput.moisture);
  const [organicContent, setOrganicContent] = useState<number>(baseInput.organicContent);
  const [processingEfficiency, setProcessingEfficiency] = useState<number>(85);
  const [distanceKm, setDistanceKm] = useState<number>(24);

  // User objective for best scenario ranking
  const [objective, setObjective] = useState<'max_value' | 'max_energy' | 'max_co2' | 'min_logistics'>('max_value');

  // Compute Baseline outputs
  const baselineOutputs = useMemo(() => {
    return simulateWhatIf(baseInput, {
      quantity: baseInput.quantity,
      moisture: baseInput.moisture,
      organicContent: baseInput.organicContent,
      processingEfficiency: 85,
      distanceKm: 24,
    });
  }, [baseInput]);

  // Compute Active Simulation (Scenario A)
  const currentOutputs = useMemo(() => {
    return simulateWhatIf(baseInput, {
      quantity,
      moisture,
      organicContent,
      processingEfficiency,
      distanceKm,
    });
  }, [baseInput, quantity, moisture, organicContent, processingEfficiency, distanceKm]);

  // Pre-calculated Scenario B: Optimized Solar Pre-drying & Local Hub (12% moisture, 15 km distance, 92% efficiency)
  const scenarioBOutputs = useMemo(() => {
    return simulateWhatIf(baseInput, {
      quantity,
      moisture: Math.min(14, moisture),
      organicContent,
      processingEfficiency: 92,
      distanceKm: Math.max(8, Math.round(distanceKm * 0.5)),
    });
  }, [baseInput, quantity, moisture, organicContent, distanceKm]);

  // Reset to initial baseline
  const handleReset = () => {
    setQuantity(baseInput.quantity);
    setMoisture(baseInput.moisture);
    setOrganicContent(baseInput.organicContent);
    setProcessingEfficiency(85);
    setDistanceKm(24);
  };

  // Comparative chart data
  const chartData = [
    {
      metric: 'Energy (kWh/10)',
      Baseline: Math.round(baselineOutputs.energyKwh / 10),
      'Your Simulation': Math.round(currentOutputs.energyKwh / 10),
      'Pre-Dried Hub': Math.round(scenarioBOutputs.energyKwh / 10),
    },
    {
      metric: 'Net Value (₹)',
      Baseline: baselineOutputs.netValueInr,
      'Your Simulation': currentOutputs.netValueInr,
      'Pre-Dried Hub': scenarioBOutputs.netValueInr,
    },
    {
      metric: 'CO₂ Avoided (kg)',
      Baseline: baselineOutputs.co2ReductionKg,
      'Your Simulation': currentOutputs.co2ReductionKg,
      'Pre-Dried Hub': scenarioBOutputs.co2ReductionKg,
    },
  ];

  // Determine Best Scenario based on selected objective
  const bestScenarioName = useMemo(() => {
    if (objective === 'max_energy') {
      const max = Math.max(baselineOutputs.energyKwh, currentOutputs.energyKwh, scenarioBOutputs.energyKwh);
      if (max === scenarioBOutputs.energyKwh) return 'Optimized Pre-Dried Hub';
      if (max === currentOutputs.energyKwh) return 'Your Custom Simulation';
      return 'Baseline Stream';
    }
    if (objective === 'max_co2') {
      const max = Math.max(baselineOutputs.co2ReductionKg, currentOutputs.co2ReductionKg, scenarioBOutputs.co2ReductionKg);
      if (max === scenarioBOutputs.co2ReductionKg) return 'Optimized Pre-Dried Hub';
      if (max === currentOutputs.co2ReductionKg) return 'Your Custom Simulation';
      return 'Baseline Stream';
    }
    if (objective === 'min_logistics') {
      const min = Math.min(baselineOutputs.logisticsCostInr, currentOutputs.logisticsCostInr, scenarioBOutputs.logisticsCostInr);
      if (min === currentOutputs.logisticsCostInr) return 'Your Custom Simulation';
      if (min === scenarioBOutputs.logisticsCostInr) return 'Optimized Pre-Dried Hub';
      return 'Baseline Stream';
    }
    // Default max_value
    const max = Math.max(baselineOutputs.netValueInr, currentOutputs.netValueInr, scenarioBOutputs.netValueInr);
    if (max === scenarioBOutputs.netValueInr) return 'Optimized Pre-Dried Hub (Highest Net Profit)';
    if (max === currentOutputs.netValueInr) return 'Your Custom Simulation';
    return 'Baseline Stream';
  }, [objective, baselineOutputs, currentOutputs, scenarioBOutputs]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              What-If Scenario Simulation
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Change your feedstock conditions and discover how moisture reduction, scale, and transit distance impact economics.
          </p>
        </div>

        <button
          onClick={handleReset}
          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset to Baseline</span>
        </button>
      </div>

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Controls Column (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Simulation Sliders
            </h2>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              Real-time reactive
            </span>
          </div>

          {/* Slider 1: Quantity */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="sim-quantity" className="font-bold text-slate-800">
                Waste Quantity
              </label>
              <span className="font-extrabold text-emerald-700">{quantity} tonnes</span>
            </div>
            <input
              id="sim-quantity"
              type="range"
              min="1"
              max="60"
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value))}
              className="w-full accent-emerald-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>1 tonne</span>
              <span>30 tonnes</span>
              <span>60 tonnes</span>
            </div>
          </div>

          {/* Slider 2: Moisture */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="sim-moisture" className="font-bold text-slate-800">
                Moisture Content
              </label>
              <span className="font-extrabold text-emerald-700">{moisture}%</span>
            </div>
            <input
              id="sim-moisture"
              type="range"
              min="8"
              max="85"
              step="1"
              value={moisture}
              onChange={(e) => setMoisture(parseInt(e.target.value))}
              className="w-full accent-emerald-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>8% (Pre-dried)</span>
              <span>45% (Semi-wet)</span>
              <span>85% (High water)</span>
            </div>
          </div>

          {/* Slider 3: Organic Content */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="sim-organic" className="font-bold text-slate-800">
                Organic Content
              </label>
              <span className="font-extrabold text-emerald-700">{organicContent}%</span>
            </div>
            <input
              id="sim-organic"
              type="range"
              min="40"
              max="95"
              step="1"
              value={organicContent}
              onChange={(e) => setOrganicContent(parseInt(e.target.value))}
              className="w-full accent-emerald-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>40% (Mixed)</span>
              <span>70% (Standard)</span>
              <span>95% (High volatile)</span>
            </div>
          </div>

          {/* Slider 4: Processing Efficiency */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="sim-efficiency" className="font-bold text-slate-800">
                Facility Tech Efficiency
              </label>
              <span className="font-extrabold text-emerald-700">{processingEfficiency}%</span>
            </div>
            <input
              id="sim-efficiency"
              type="range"
              min="50"
              max="98"
              step="1"
              value={processingEfficiency}
              onChange={(e) => setProcessingEfficiency(parseInt(e.target.value))}
              className="w-full accent-emerald-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>50% (Basic rural)</span>
              <span>85% (Modern)</span>
              <span>98% (State-of-art)</span>
            </div>
          </div>

          {/* Slider 5: Transit Distance */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="sim-distance" className="font-bold text-slate-800">
                Distance to Processing Plant
              </label>
              <span className="font-extrabold text-emerald-700">{distanceKm} km</span>
            </div>
            <input
              id="sim-distance"
              type="range"
              min="5"
              max="120"
              step="1"
              value={distanceKm}
              onChange={(e) => setDistanceKm(parseInt(e.target.value))}
              className="w-full accent-amber-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>5 km (Local farm gate)</span>
              <span>50 km (District hub)</span>
              <span>120 km (Regional refinery)</span>
            </div>
          </div>

          {/* Objective Switcher */}
          <div className="pt-4 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-800 mb-2">
              Optimize Best Scenario For:
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { id: 'max_value', label: 'Max Net Value (₹)' },
                { id: 'max_energy', label: 'Max Energy (kWh)' },
                { id: 'max_co2', label: 'Max CO₂ Abatement' },
                { id: 'min_logistics', label: 'Min Transport Cost' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setObjective(opt.id as any)}
                  className={`p-2 rounded-xl text-left border text-[11px] font-semibold transition-colors cursor-pointer ${
                    objective === opt.id
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic Outcomes & Comparison Column (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Best Scenario Highlight Banner */}
          <div className="bg-gradient-to-r from-emerald-900 to-teal-900 text-white p-5 rounded-3xl border border-emerald-700 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-800 flex items-center justify-center text-amber-400 shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-300 tracking-wider block">
                  Optimal Recommendation Target
                </span>
                <h2 className="text-base font-bold text-white">{bestScenarioName}</h2>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xl font-extrabold text-amber-300">
                ₹{currentOutputs.netValueInr.toLocaleString()}
              </span>
              <span className="text-[10px] text-emerald-200 block">Projected Net Value</span>
            </div>
          </div>

          {/* Comparison Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-sm font-bold text-slate-900">Scenario Comparison Matrix</h2>
              <span className="text-xs text-slate-400 font-medium">3 Scenarios Evaluated</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                    <th className="py-3 px-5 font-semibold">Metric</th>
                    <th className="py-3 px-5 font-semibold text-slate-700">Baseline</th>
                    <th className="py-3 px-5 font-semibold text-emerald-700">Your Simulation</th>
                    <th className="py-3 px-5 font-semibold text-teal-700">Optimized Hub (B)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-3 px-5 font-bold text-slate-800 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-500" /> Daily Energy
                    </td>
                    <td className="py-3 px-5 font-medium text-slate-600">
                      {baselineOutputs.energyKwh.toLocaleString()} kWh
                    </td>
                    <td className="py-3 px-5 font-bold text-emerald-700">
                      {currentOutputs.energyKwh.toLocaleString()} kWh
                    </td>
                    <td className="py-3 px-5 font-bold text-teal-700">
                      {scenarioBOutputs.energyKwh.toLocaleString()} kWh
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-5 font-bold text-slate-800 flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> Net Economic Value
                    </td>
                    <td className="py-3 px-5 font-medium text-slate-600">
                      ₹{baselineOutputs.netValueInr.toLocaleString()}
                    </td>
                    <td className="py-3 px-5 font-bold text-emerald-700">
                      ₹{currentOutputs.netValueInr.toLocaleString()}
                    </td>
                    <td className="py-3 px-5 font-bold text-teal-700">
                      ₹{scenarioBOutputs.netValueInr.toLocaleString()}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-5 font-bold text-slate-800 flex items-center gap-1.5">
                      <Leaf className="w-3.5 h-3.5 text-blue-500" /> Diversion Rate
                    </td>
                    <td className="py-3 px-5 font-medium text-slate-600">{baselineOutputs.diversionRate}%</td>
                    <td className="py-3 px-5 font-bold text-emerald-700">{currentOutputs.diversionRate}%</td>
                    <td className="py-3 px-5 font-bold text-teal-700">{scenarioBOutputs.diversionRate}%</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-5 font-bold text-slate-800 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-purple-500" /> CO₂e Reduction
                    </td>
                    <td className="py-3 px-5 font-medium text-slate-600">
                      {baselineOutputs.co2ReductionKg.toLocaleString()} kg
                    </td>
                    <td className="py-3 px-5 font-bold text-emerald-700">
                      {currentOutputs.co2ReductionKg.toLocaleString()} kg
                    </td>
                    <td className="py-3 px-5 font-bold text-teal-700">
                      {scenarioBOutputs.co2ReductionKg.toLocaleString()} kg
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-5 font-bold text-slate-800 flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-slate-400" /> Logistics Cost
                    </td>
                    <td className="py-3 px-5 font-medium text-slate-600">
                      ₹{baselineOutputs.logisticsCostInr.toLocaleString()}
                    </td>
                    <td className="py-3 px-5 font-bold text-emerald-700">
                      ₹{currentOutputs.logisticsCostInr.toLocaleString()}
                    </td>
                    <td className="py-3 px-5 font-bold text-teal-700">
                      ₹{scenarioBOutputs.logisticsCostInr.toLocaleString()}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Comparison Bar Chart */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 mb-1">Comparative Visual Projections</h2>
            <p className="text-xs text-slate-500 mb-4">Relative scaling across scenarios</p>

            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="metric" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(val: any) => [val.toLocaleString(), 'Value']} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="Baseline" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Your Simulation" fill="#059669" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Pre-Dried Hub" fill="#0d9488" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
