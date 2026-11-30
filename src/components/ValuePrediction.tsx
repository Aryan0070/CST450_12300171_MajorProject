import React, { useState } from 'react';
import {
  TrendingUp,
  Zap,
  Leaf,
  DollarSign,
  Truck,
  Factory,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Flame,
  CloudRain,
  Car,
  TreeDeciduous,
  Info,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { WasteAnalysisResult } from '../types';

interface ValuePredictionProps {
  analysis: WasteAnalysisResult;
}

export const ValuePrediction: React.FC<ValuePredictionProps> = ({ analysis }) => {
  const { wasteStream, pathways, energyPrediction, economicModel, environmentalImpact } = analysis;
  const primaryPathway = pathways[0];

  const [showAssumptions, setShowAssumptions] = useState<boolean>(false);

  // Financial Ledger Data
  const ledgerData = [
    { name: 'Gross Revenue', amount: economicModel.grossValueInr, color: '#059669' },
    { name: 'Processing Overhead', amount: -economicModel.processingCostInr, color: '#ef4444' },
    { name: 'Logistics / Transit', amount: -economicModel.transportationCostInr, color: '#f59e0b' },
    { name: 'Net Profit (Daily)', amount: economicModel.netValueInr, color: '#0d9488' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Value & Yield Prediction Engine
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Triple-bottom-line valuation: Renewable Energy, Financial Returns in Indian Rupees (₹), and Carbon Offsets.
          </p>
        </div>

        <button
          onClick={() => setShowAssumptions(!showAssumptions)}
          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Info className="w-3.5 h-3.5 text-slate-500" />
          <span>{showAssumptions ? 'Hide Model Assumptions' : 'View Model Assumptions'}</span>
          {showAssumptions ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Assumptions Drawer */}
      {showAssumptions && (
        <div className="bg-slate-50 rounded-3xl p-6 border border-slate-200 text-xs space-y-3">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Configurable Economic & Thermodynamic Parameters
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
            <div className="bg-white p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Electricity Tariff</span>
              <strong className="text-slate-800 text-sm">₹{economicModel.assumptions.electricityTariffPerKwh} / kWh</strong>
              <p className="text-[10px] text-slate-400 mt-0.5">Commercial solar/biomass feed-in</p>
            </div>
            <div className="bg-white p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Pellet Off-take Price</span>
              <strong className="text-slate-800 text-sm">₹{economicModel.assumptions.pelletMarketPricePerTonne} / tonne</strong>
              <p className="text-[10px] text-slate-400 mt-0.5">NTPC thermal co-firing mandate price</p>
            </div>
            <div className="bg-white p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Compost Value</span>
              <strong className="text-slate-800 text-sm">₹{economicModel.assumptions.compostPricePerKg} / kg</strong>
              <p className="text-[10px] text-slate-400 mt-0.5">Organic certified soil conditioner</p>
            </div>
            <div className="bg-white p-3 rounded-xl border border-slate-200">
              <span className="text-slate-500 block text-[10px] uppercase font-bold">Logistics Benchmark</span>
              <strong className="text-slate-800 text-sm">₹{economicModel.assumptions.transportCostPerTonneKm} / t-km</strong>
              <p className="text-[10px] text-slate-400 mt-0.5">Standard diesel tipper truck freight</p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 1: ENERGY POTENTIAL (DAILY, MONTHLY, ANNUAL) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              Renewable Energy Generation Projections
            </h2>
            <p className="text-xs text-slate-500">Calculated for primary pathway: {primaryPathway.name}</p>
          </div>
          <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
            {energyPrediction.thermalEquivalentGj} GJ Thermal Equivalent
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-center">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Daily Output
            </span>
            <span className="text-3xl font-black text-slate-900">
              {energyPrediction.dailyKwh.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500 block mt-1">kWh / day</span>
          </div>

          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-center">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Monthly Cumulative
            </span>
            <span className="text-3xl font-black text-emerald-700">
              {energyPrediction.monthlyKwh.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500 block mt-1">kWh / month</span>
          </div>

          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-center">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Annual Potential
            </span>
            <span className="text-3xl font-black text-teal-700">
              {energyPrediction.annualKwh.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500 block mt-1">kWh / year</span>
          </div>
        </div>

        {/* Specific output stream banner */}
        <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200/80 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900">
          <div>
            <span className="font-bold">Specific High-Value Output:</span>{' '}
            {energyPrediction.pelletOutputTonnes && `${energyPrediction.pelletOutputTonnes} tonnes of Standard Co-firing Pellets (4,200 kcal/kg)`}
            {energyPrediction.biogasVolumeM3 && `${energyPrediction.biogasVolumeM3} m³ of Purified Compressed Biogas (CBG)`}
            {energyPrediction.compostOutputTonnes && `${energyPrediction.compostOutputTonnes} tonnes of High-Humus Biofertilizer`}
          </div>
          <span className="font-semibold text-emerald-700 bg-white px-2 py-1 rounded-md border border-amber-200">
            Certified Off-take Viable
          </span>
        </div>
      </div>

      {/* SECTION 2: ECONOMIC MODEL (BALANCE SHEET IN INR) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              Economic Balance Sheet & Financial Ledger (₹ INR)
            </h2>
            <p className="text-xs text-slate-500">Gross revenue minus processing overhead and transit haulage</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Chart (6 cols) */}
          <div className="lg:col-span-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ledgerData} layout="vertical">
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 11, fontWeight: 600 }} />
                <Tooltip formatter={(val: any) => [`₹${Math.abs(Number(val)).toLocaleString()}`, 'Amount']} />
                <Bar dataKey="amount" radius={[0, 4, 4, 0]}>
                  {ledgerData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Cards (6 cols) */}
          <div className="lg:col-span-6 space-y-3">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex justify-between items-center">
              <div>
                <span className="text-xs text-slate-500 font-medium">Gross Energy & Product Revenue</span>
                <p className="text-[11px] text-slate-400">Total valorized yield value</p>
              </div>
              <span className="text-lg font-bold text-slate-900">
                ₹{economicModel.grossValueInr.toLocaleString()}
              </span>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex justify-between items-center">
              <div>
                <span className="text-xs text-slate-500 font-medium">Pre-treatment & Processing Cost</span>
                <p className="text-[11px] text-slate-400">Grinding, drying, reactor operations</p>
              </div>
              <span className="text-lg font-bold text-rose-600">
                -₹{economicModel.processingCostInr.toLocaleString()}
              </span>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex justify-between items-center">
              <div>
                <span className="text-xs text-slate-500 font-medium">Transportation Logistics (24 km)</span>
                <p className="text-[11px] text-slate-400">Haulage to nearest off-taker</p>
              </div>
              <span className="text-lg font-bold text-amber-600">
                -₹{economicModel.transportationCostInr.toLocaleString()}
              </span>
            </div>

            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 flex justify-between items-center">
              <div>
                <span className="text-xs text-emerald-900 font-bold">Estimated Net Profit (Daily)</span>
                <p className="text-[11px] text-emerald-700">Annualized: ₹{economicModel.annualNetInr.toLocaleString()}</p>
              </div>
              <span className="text-2xl font-black text-emerald-800">
                ₹{economicModel.netValueInr.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: ENVIRONMENTAL IMPACT AUDIT */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Leaf className="w-4 h-4 text-emerald-600" />
            Environmental Impact & Decarbonization Audit
          </h2>
          <p className="text-xs text-slate-500">Measurable carbon sequestration and stubble burn avoidance</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-center">
            <div className="w-10 h-10 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
              <Leaf className="w-5 h-5" />
            </div>
            <span className="text-2xl font-black text-slate-900">{environmentalImpact.wasteDivertedTonnes} t</span>
            <span className="text-xs font-semibold text-slate-600 block mt-1">Diverted from Dumps</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">100% circular valorization</span>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-center">
            <div className="w-10 h-10 mx-auto rounded-full bg-purple-100 text-purple-700 flex items-center justify-center mb-3">
              <CloudRain className="w-5 h-5" />
            </div>
            <span className="text-2xl font-black text-purple-700">
              {(environmentalImpact.co2AvoidedKg / 1000).toFixed(1)} t
            </span>
            <span className="text-xs font-semibold text-slate-600 block mt-1">CO₂e Abatement</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Avoids coal emissions</span>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-center">
            <div className="w-10 h-10 mx-auto rounded-full bg-blue-100 text-blue-700 flex items-center justify-center mb-3">
              <Car className="w-5 h-5" />
            </div>
            <span className="text-2xl font-black text-slate-900">
              {environmentalImpact.carKilometersEquivalent.toLocaleString()} km
            </span>
            <span className="text-xs font-semibold text-slate-600 block mt-1">Passenger Car Offset</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Equivalent driving emissions</span>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-center">
            <div className="w-10 h-10 mx-auto rounded-full bg-teal-100 text-teal-700 flex items-center justify-center mb-3">
              <TreeDeciduous className="w-5 h-5" />
            </div>
            <span className="text-2xl font-black text-teal-700">
              {environmentalImpact.treesPlantedEquivalent} trees
            </span>
            <span className="text-xs font-semibold text-slate-600 block mt-1">Tree Offset Equivalent</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Yearly carbon absorption</span>
          </div>
        </div>

        {environmentalImpact.stubbleBurningAvoidedTonnes && (
          <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200 text-xs text-rose-900 flex items-start gap-2.5">
            <Flame className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Zero Stubble Burning Impact:</span> Valorizing these {environmentalImpact.stubbleBurningAvoidedTonnes} tonnes of paddy residue completely prevents open-field combustion, avoiding hazardous PM2.5, carbon monoxide, and toxic winter haze across Northern India.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
