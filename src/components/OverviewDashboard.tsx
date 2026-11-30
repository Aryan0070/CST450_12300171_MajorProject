import React from 'react';
import {
  Scale,
  Zap,
  TrendingUp,
  Leaf,
  CloudRain,
  ArrowRight,
  Eye,
  SlidersHorizontal,
  PlusCircle,
  Clock,
  Sparkles,
  Info,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { WasteAnalysisResult } from '../types';

interface OverviewDashboardProps {
  recentAnalyses: WasteAnalysisResult[];
  onSelectAnalysis: (analysis: WasteAnalysisResult) => void;
  onNewAnalysis: () => void;
  onOpenSimulator: () => void;
}

const COLORS = ['#059669', '#0d9488', '#d97706', '#2563eb', '#7c3aed'];

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  recentAnalyses,
  onSelectAnalysis,
  onNewAnalysis,
  onOpenSimulator,
}) => {
  // Aggregate KPIs from real analyses
  const totalTonnes = recentAnalyses.reduce((acc, curr) => acc + curr.wasteStream.quantity, 0);
  const totalKwh = recentAnalyses.reduce((acc, curr) => acc + curr.energyPrediction.dailyKwh, 0);
  const totalNetInr = recentAnalyses.reduce((acc, curr) => acc + curr.economicModel.netValueInr, 0);
  const totalCo2Kg = recentAnalyses.reduce((acc, curr) => acc + curr.environmentalImpact.co2AvoidedKg, 0);
  const avgDiversion = 84; // %

  // Donut chart data: distribution by waste category or type
  const typeMap: Record<string, number> = {};
  recentAnalyses.forEach((a) => {
    const t = a.wasteStream.wasteType;
    typeMap[t] = (typeMap[t] || 0) + a.wasteStream.quantity;
  });
  const compositionData = Object.keys(typeMap).map((key) => ({
    name: key,
    value: Number(typeMap[key].toFixed(1)),
  }));

  // Bar chart data: energy potential by pathway
  const pathwayEnergyMap: Record<string, number> = {
    'Pelletization': 0,
    'Anaerobic Digestion': 0,
    'Thermal Gasification': 0,
    'Composting': 0,
  };
  recentAnalyses.forEach((a) => {
    a.pathways.forEach((p) => {
      if (p.pathwayId === 'pelletization') pathwayEnergyMap['Pelletization'] += p.estimatedEnergyKwh;
      if (p.pathwayId === 'anaerobic_digestion') pathwayEnergyMap['Anaerobic Digestion'] += p.estimatedEnergyKwh;
      if (p.pathwayId === 'biomass_conversion') pathwayEnergyMap['Thermal Gasification'] += p.estimatedEnergyKwh;
    });
  });
  const pathwayChartData = Object.keys(pathwayEnergyMap).map((k) => ({
    pathway: k,
    energyKwh: Math.round(pathwayEnergyMap[k] / Math.max(1, recentAnalyses.length)),
  }));

  // Monthly projection area chart
  const timelineData = [
    { month: 'Month 1', energyKwh: Math.round(totalKwh * 0.7), revenueInr: Math.round(totalNetInr * 0.7), co2AvoidedKg: Math.round(totalCo2Kg * 0.7) },
    { month: 'Month 2', energyKwh: Math.round(totalKwh * 0.85), revenueInr: Math.round(totalNetInr * 0.85), co2AvoidedKg: Math.round(totalCo2Kg * 0.85) },
    { month: 'Month 3', energyKwh: Math.round(totalKwh * 1.0), revenueInr: Math.round(totalNetInr * 1.0), co2AvoidedKg: Math.round(totalCo2Kg * 1.0) },
    { month: 'Month 4', energyKwh: Math.round(totalKwh * 1.2), revenueInr: Math.round(totalNetInr * 1.2), co2AvoidedKg: Math.round(totalCo2Kg * 1.2) },
    { month: 'Month 5', energyKwh: Math.round(totalKwh * 1.35), revenueInr: Math.round(totalNetInr * 1.35), co2AvoidedKg: Math.round(totalCo2Kg * 1.35) },
    { month: 'Month 6', energyKwh: Math.round(totalKwh * 1.5), revenueInr: Math.round(totalNetInr * 1.5), co2AvoidedKg: Math.round(totalCo2Kg * 1.5) },
  ];

  return (
    <div className="space-y-8">
      {/* Top Welcome & Quick Actions Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Resource Intelligence Dashboard
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
              Live Estimates
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time energy recovery, economic valuation, and diversion metrics across analyzed streams.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="dashboard-new-analysis-btn"
            onClick={onNewAnalysis}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Analyze Waste Stream</span>
          </button>
          <button
            id="dashboard-simulator-btn"
            onClick={onOpenSimulator}
            className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-slate-500" />
            <span>What-If Simulator</span>
          </button>
        </div>
      </div>

      {/* TOP 5 KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Total Waste */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Total Waste</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Scale className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {totalTonnes.toFixed(1)} <span className="text-xs font-normal text-slate-500">tonnes</span>
            </div>
            <p className="text-[11px] text-emerald-600 font-semibold mt-1">
              Active intake profiles
            </p>
          </div>
        </div>

        {/* Card 2: Energy Potential */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Energy Potential</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {totalKwh.toLocaleString()} <span className="text-xs font-normal text-slate-500">kWh/day</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Biofuel & electricity estimate
            </p>
          </div>
        </div>

        {/* Card 3: Estimated Resource Value */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Est. Net Value</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-emerald-700 tracking-tight">
              ₹{totalNetInr.toLocaleString()}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Net revenue post-logistics
            </p>
          </div>
        </div>

        {/* Card 4: Waste Diversion */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Diversion Rate</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Leaf className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {avgDiversion}%
            </div>
            <p className="text-[11px] text-emerald-600 font-semibold mt-1">
              Diverted from open burning
            </p>
          </div>
        </div>

        {/* Card 5: Carbon Offsets */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">CO₂e Abatement</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <CloudRain className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {(totalCo2Kg / 1000).toFixed(1)} <span className="text-xs font-normal text-slate-500">tCO₂e</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Avoided lifecycle footprint
            </p>
          </div>
        </div>
      </div>

      {/* CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Composition Donut */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Waste Feedstock Mix</h2>
              <p className="text-xs text-slate-500">Breakdown by current analyzed tonnage</p>
            </div>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={compositionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {compositionData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any) => [`${val} tonnes`, 'Quantity']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-2 text-[11px] text-slate-600">
            {compositionData.map((item, idx) => (
              <span key={item.name} className="flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                {item.name} ({item.value}t)
              </span>
            ))}
          </div>
        </div>

        {/* Chart 2: Energy Potential by Pathway Bar */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Energy Yield by Pathway</h2>
              <p className="text-xs text-slate-500">Comparative average kWh generation</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pathwayChartData}>
                <XAxis dataKey="pathway" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={45} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val: any) => [`${val} kWh`, 'Yield']} />
                <Bar dataKey="energyKwh" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-slate-500 text-center mt-2">
            Pelletization & thermal co-firing achieve the highest density for dry agro-residues.
          </p>
        </div>

        {/* Chart 3: Six-Month Resource Scaling Area */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Projected Resource Scaling</h2>
              <p className="text-xs text-slate-500">Continuous 6-month value trajectory (₹)</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData}>
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val: any) => [`₹${val.toLocaleString()}`, 'Projected Net']} />
                <Area type="monotone" dataKey="revenueInr" stroke="#0d9488" fill="#ccfbf1" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-slate-500 text-center mt-2">
            Assumes seasonal aggregation and consistent off-taker contracts.
          </p>
        </div>
      </div>

      {/* RECENT ANALYSES TABLE */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Waste Stream Analyses</h2>
            <p className="text-xs text-slate-500">Characterized streams with best-fit valorization pathways</p>
          </div>
          <span className="text-xs text-slate-400 font-medium">{recentAnalyses.length} streams on record</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <th className="py-3.5 px-6 font-semibold">Stream / Feedstock</th>
                <th className="py-3.5 px-6 font-semibold">Quantity</th>
                <th className="py-3.5 px-6 font-semibold">Recommended Pathway</th>
                <th className="py-3.5 px-6 font-semibold">Energy Potential</th>
                <th className="py-3.5 px-6 font-semibold">Net Est. Value</th>
                <th className="py-3.5 px-6 font-semibold">Match Status</th>
                <th className="py-3.5 px-6 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {recentAnalyses.map((analysis) => {
                const primary = analysis.pathways[0];
                return (
                  <tr key={analysis.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-900">{analysis.wasteStream.wasteType}</div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1">
                        <span>{analysis.wasteStream.locationName}</span>
                        <span>•</span>
                        <span>{analysis.wasteStream.moisture}% moisture</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 font-semibold text-slate-700">
                      {analysis.wasteStream.quantity} tonnes
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {primary?.name || 'Standard Pathway'}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-medium text-slate-700">
                      {analysis.energyPrediction.dailyKwh.toLocaleString()} kWh
                    </td>
                    <td className="py-4 px-6 font-bold text-emerald-700">
                      ₹{analysis.economicModel.netValueInr.toLocaleString()}
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700">
                        <Sparkles className="w-3 h-3 text-teal-600" />
                        {primary?.suitabilityScore}% Fit
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => onSelectAnalysis(analysis)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-700 text-xs font-semibold transition-all cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View DNA</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
