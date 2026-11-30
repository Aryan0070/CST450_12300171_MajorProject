import React from 'react';
import {
  ArrowRight,
  Sparkles,
  Zap,
  TrendingUp,
  MapPin,
  Flame,
  ShieldCheck,
  Dna,
  Layers,
  Leaf,
  Factory,
  CheckCircle2,
  Cpu,
  RotateCw,
} from 'lucide-react';

interface LandingPageProps {
  onStartAnalyzing: () => void;
  onLoadDemo: () => void;
  onExploreDashboard: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartAnalyzing,
  onLoadDemo,
  onExploreDashboard,
}) => {
  return (
    <div className="space-y-16 pb-16">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 border border-emerald-900/60 p-8 sm:p-12 lg:p-16 text-white shadow-xl">
        <div className="relative z-10 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-800/60 border border-emerald-600/50 text-emerald-300 text-xs font-semibold mb-6">
            <Sparkles className="w-4 h-4 text-amber-400" />
            AI-Powered Circular Resource Discovery
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            Turn Waste <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300">
              Into Value.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-emerald-100/90 leading-relaxed max-w-2xl font-normal">
            UDBHAV doesn&apos;t just tell you where to dispose of waste. It uncovers what your waste can become, calculates its renewable energy potential, projects net financial value, simulates what-if scenarios, and matches you with compatible processing facilities.
          </p>

          {/* Action buttons */}
          <div className="mt-8 flex flex-wrap gap-4 items-center">
            <button
              id="hero-analyze-cta"
              onClick={onStartAnalyzing}
              className="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-sm sm:text-base flex items-center gap-2.5 shadow-lg shadow-emerald-500/25 transition-all cursor-pointer"
            >
              <span>Analyze My Waste</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              id="hero-load-demo-cta"
              onClick={onLoadDemo}
              className="px-6 py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 text-white font-semibold text-sm sm:text-base border border-slate-700 flex items-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Load Demo: Rice Straw (10t)</span>
            </button>

            <button
              id="hero-dashboard-cta"
              onClick={onExploreDashboard}
              className="px-5 py-3.5 rounded-xl text-emerald-300 hover:text-white hover:bg-emerald-900/40 text-sm font-medium transition-colors cursor-pointer"
            >
              View Analytics Dashboard &rarr;
            </button>
          </div>
        </div>

        {/* CONCEPTUAL FLOW VISUAL */}
        <div className="mt-14 pt-10 border-t border-emerald-800/60">
          <p className="text-xs font-semibold tracking-wider text-emerald-300 uppercase mb-4">
            Continuous Intelligence Flow
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { step: '01', title: 'Raw Waste Stream', desc: 'Moisture, pH, Organics', icon: Leaf },
              { step: '02', title: 'AI Characterization', desc: 'Waste DNA Profile', icon: Dna },
              { step: '03', title: 'Resource Potential', desc: 'Energy & Chemical Yield', icon: Zap },
              { step: '04', title: 'Best Pathway', desc: 'Pellets, CBG, Thermal', icon: Layers },
              { step: '05', title: 'Facility Matching', desc: 'GIS Distance & Capacity', icon: Factory },
              { step: '06', title: 'High-Value Recovery', desc: 'Net INR & Zero Stubble', icon: TrendingUp },
            ].map((node, index) => {
              const NodeIcon = node.icon;
              return (
                <div
                  key={index}
                  className="bg-emerald-900/40 border border-emerald-800/80 rounded-2xl p-4 flex flex-col justify-between hover:bg-emerald-900/60 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-800">
                      {node.step}
                    </span>
                    <NodeIcon className="w-4 h-4 text-teal-300" />
                  </div>
                  <div>
                    <h2 className="text-xs font-bold text-white mb-0.5">{node.title}</h2>
                    <p className="text-[11px] text-emerald-200/70">{node.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PROBLEM & SOLUTION SECTION */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 mb-5">
            <Flame className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            The Problem: Unutilized Waste & Environmental Burn
          </h2>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            Every year, millions of tonnes of agricultural crop stubble, food residues, and organic refuse are dumped in landfills or burnt openly in fields. Users lack accessible scientific tools to measure calorific density, determine technical feasibility, or identify commercial off-takers.
          </p>
          <ul className="mt-5 space-y-2 text-xs text-slate-600 font-medium">
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              Heavy seasonal air pollution from stubble burning
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              Lost economic revenue from unmonetized biomass
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
              Severe mismatch between waste generators and regional processing plants
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-emerald-200/80 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 mb-5">
            <Cpu className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            The Solution: UDBHAV Resource Intelligence
          </h2>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            UDBHAV decodes the biological and physicochemical identity of feedstocks into a standardized &ldquo;Waste DNA&rdquo;. It benchmarks pathways, models financial returns in Indian Rupees, simulates moisture scenarios, and connects generators with nearby facilities.
          </p>
          <ul className="mt-5 space-y-2 text-xs text-slate-600 font-medium">
            <li className="flex items-center gap-2 text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              Instant suitability ranking for 5 key conversion technologies
            </li>
            <li className="flex items-center gap-2 text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              Accurate calculation of energy (kWh) and net revenue (₹)
            </li>
            <li className="flex items-center gap-2 text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              GIS facility matching considering intake capacity and distance
            </li>
          </ul>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-slate-50 rounded-3xl p-8 sm:p-12 border border-slate-200/80">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            How UDBHAV Works
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            A simple 6-step intelligent workflow from raw feedstock to monetized clean resource.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '1',
              title: 'Enter Waste Data',
              desc: 'Provide basic properties like moisture, quantity, and pH, or use smart auto-estimates for unknowns.',
            },
            {
              step: '2',
              title: 'Generate Waste DNA',
              desc: 'Receive a multi-axis digital fingerprint detailing dry matter, volatile organics, and calorific density.',
            },
            {
              step: '3',
              title: 'Discover Pathways',
              desc: 'Compare Pelletization, CBG Biogas, Gasification, Composting, and Microbial Fuel Cells.',
            },
            {
              step: '4',
              title: 'Simulate Scenarios',
              desc: 'Use the What-If tool to see how drying, blending, or reducing transport distance boosts your margin.',
            },
            {
              step: '5',
              title: 'Predict Value & ROI',
              desc: 'Audit gross energy revenue, processing cost, transportation, and net profits in Indian Rupees.',
            },
            {
              step: '6',
              title: 'Find Facilities & Off-takers',
              desc: 'Locate certified bio-refineries, pellet mills, and biogas units with available daily capacity.',
            },
          ].map((item, idx) => (
            <div key={idx} className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-sm flex items-center justify-center mb-4">
                {item.step}
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1">{item.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SUPPORTED WASTE STREAMS */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Supported Waste Feedstocks
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Tailored conversion pathways engineered for distinct moisture and lignocellulosic profiles.
            </p>
          </div>
          <button
            onClick={onStartAnalyzing}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
          >
            Start custom analysis &rarr;
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              name: 'Rice & Paddy Straw',
              cat: 'Agricultural',
              moist: '15-20%',
              primary: 'Biomass Pellets / Gasification',
              highlight: 'Solves stubble burning; ₹7,200/t co-firing value',
            },
            {
              name: 'Food & Kitchen Residue',
              cat: 'Food / Canteen',
              moist: '70-85%',
              primary: 'Anaerobic Digestion / CBG Biogas',
              highlight: 'High methane output for vehicle fuel & fertilizer',
            },
            {
              name: 'Dairy Cow Dung',
              cat: 'Animal / Rural',
              moist: '75-85%',
              primary: 'Biogas & Enriched Biofertilizer',
              highlight: 'SATAT-incentivized clean renewable fuel',
            },
            {
              name: 'Sugarcane Bagasse',
              cat: 'Agricultural / Mill',
              moist: '45-52%',
              primary: 'Co-generation Steam & Bio-power',
              highlight: 'Ideal high-fiber thermal fuel when dried',
            },
            {
              name: 'Segregated Wet Municipal',
              cat: 'Urban Local Body',
              moist: '60-70%',
              primary: 'Decentralized Composting / Biomethanation',
              highlight: 'Reduces landfill tipping costs and methane leaks',
            },
            {
              name: 'Mixed Agro-Biomass & Prunings',
              cat: 'Biomass Residue',
              moist: '18-25%',
              primary: 'High-Density Industrial Briquettes',
              highlight: 'Replacement for industrial grade fossil coal',
            },
          ].map((stream, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-emerald-500/50 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {stream.cat}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">Moisture: {stream.moist}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900">{stream.name}</h3>
                <p className="text-xs text-emerald-700 font-semibold mt-1">
                  Optimal Pathway: {stream.primary}
                </p>
                <p className="text-xs text-slate-600 mt-2 bg-slate-50 p-2 rounded-lg">
                  {stream.highlight}
                </p>
              </div>
              <button
                onClick={onStartAnalyzing}
                className="mt-4 w-full py-2 text-xs font-semibold text-center rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 transition-colors cursor-pointer"
              >
                Analyze this Stream
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* SCIENTIFIC DISCLAIMER FOOTER */}
      <section className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-5 text-xs text-amber-900 leading-relaxed flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Scientific & Feasibility Advisory:</span> Predictions, energy outputs, and economic values provided by UDBHAV are model-derived indicative estimates. Actual energy recovery, emissions abatement, and commercial feasibility depend on certified laboratory proximate analysis, seasonal variation, technology configuration, regulatory norms, and detailed site engineering.
        </div>
      </section>
    </div>
  );
};
