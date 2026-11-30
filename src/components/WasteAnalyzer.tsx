import React, { useState } from 'react';
import {
  FlaskConical,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Info,
  CheckCircle2,
  HelpCircle,
  MapPin,
  Calendar,
  Layers,
  Database,
} from 'lucide-react';
import { WasteStreamInput, WasteCategory, WasteAnalysisResult } from '../types';
import { WASTE_BASELINES } from '../services/recommendationEngine';
import {
  DEMO_PRESET_RICE_STRAW,
  OTHER_PRESETS,
} from '../data/mockData';

interface WasteAnalyzerProps {
  onAnalysisComplete: (result: WasteAnalysisResult) => void;
  isLoading: boolean;
  activeAnalysis?: WasteAnalysisResult | null;
}

export const WasteAnalyzer: React.FC<WasteAnalyzerProps> = ({
  onAnalysisComplete,
  isLoading,
}) => {
  const [step, setStep] = useState<number>(1);
  const [formData, setFormData] = useState<WasteStreamInput>({ ...DEMO_PRESET_RICE_STRAW });
  const [unknownToggles, setUnknownToggles] = useState<Record<string, boolean>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Quick preset loader
  const handleLoadPreset = (key: string) => {
    if (key === 'rice_straw') {
      setFormData({ ...DEMO_PRESET_RICE_STRAW });
    } else if (OTHER_PRESETS[key]) {
      setFormData({ ...OTHER_PRESETS[key] });
    }
    setUnknownToggles({});
  };

  // When waste type changes, update category & standard defaults
  const handleWasteTypeChange = (type: string) => {
    const baseline = WASTE_BASELINES[type];
    if (baseline) {
      setFormData((prev) => ({
        ...prev,
        wasteType: type,
        category: baseline.category as WasteCategory,
        moisture: baseline.typicalMoisture,
        organicContent: baseline.typicalOrganic,
        ph: baseline.typicalPh,
        ashContent: baseline.typicalAsh,
        volatileSolids: baseline.typicalOrganic,
      }));
    } else {
      setFormData((prev) => ({ ...prev, wasteType: type }));
    }
  };

  // "I don't know this value" toggle for specific parameters
  const handleToggleUnknown = (field: string, defaultValue: number) => {
    const isNowUnknown = !unknownToggles[field];
    setUnknownToggles((prev) => ({ ...prev, [field]: isNowUnknown }));
    if (isNowUnknown) {
      setFormData((prev) => ({ ...prev, [field]: defaultValue }));
    }
  };

  const handleNext = () => {
    if (step === 1 && (!formData.wasteType || formData.quantity <= 0)) {
      setErrorMsg('Please specify a valid waste type and quantity greater than 0.');
      return;
    }
    setErrorMsg(null);
    setStep((prev) => Math.min(4, prev + 1));
  };

  const handlePrev = () => {
    setErrorMsg(null);
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.quantity <= 0) {
      setErrorMsg('Quantity must be greater than 0 tonnes.');
      return;
    }

    try {
      const response = await fetch('/api/waste/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Analysis request failed');
      }

      const result: WasteAnalysisResult = await response.json();
      onAnalysisComplete(result);
    } catch (err) {
      console.error('Failed to submit waste analysis:', err);
      setErrorMsg('Could not process characterization. Please check parameters and try again.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header with Presets */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <FlaskConical className="w-4 h-4" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Waste Characterization & Analysis
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Provide input characteristics to generate your Waste DNA, rank pathways, and calculate renewable value.
            </p>
          </div>

          {/* Quick Preset Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-50 p-1.5 rounded-xl border border-slate-200">
            <span className="text-[11px] font-semibold text-slate-500 px-2 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-500" /> Presets:
            </span>
            <button
              type="button"
              onClick={() => handleLoadPreset('rice_straw')}
              className="text-xs px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 text-emerald-800 font-medium border border-slate-200 transition-colors cursor-pointer"
            >
              Rice Straw (10t)
            </button>
            <button
              type="button"
              onClick={() => handleLoadPreset('food_waste')}
              className="text-xs px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 text-emerald-800 font-medium border border-slate-200 transition-colors cursor-pointer"
            >
              Food Waste (2.5t)
            </button>
            <button
              type="button"
              onClick={() => handleLoadPreset('cow_dung')}
              className="text-xs px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 text-emerald-800 font-medium border border-slate-200 transition-colors cursor-pointer"
            >
              Cow Dung (6t)
            </button>
            <button
              type="button"
              onClick={() => handleLoadPreset('sugarcane_bagasse')}
              className="text-xs px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 text-emerald-800 font-medium border border-slate-200 transition-colors cursor-pointer"
            >
              Bagasse (15t)
            </button>
          </div>
        </div>

        {/* Multi-step progress bar */}
        <div className="grid grid-cols-4 gap-2 pt-6">
          {[
            { s: 1, title: 'Waste Info' },
            { s: 2, title: 'Characteristics' },
            { s: 3, title: 'Availability' },
            { s: 4, title: 'Location' },
          ].map((item) => (
            <div
              key={item.s}
              className={`cursor-pointer transition-all ${
                step === item.s
                  ? 'border-b-4 border-emerald-600 pb-2 text-emerald-800 font-bold'
                  : step > item.s
                  ? 'border-b-4 border-emerald-300 pb-2 text-slate-700 font-medium'
                  : 'border-b-4 border-slate-200 pb-2 text-slate-400'
              }`}
              onClick={() => setStep(item.s)}
            >
              <span className="text-[10px] uppercase tracking-wider block">Step {item.s}</span>
              <span className="text-xs sm:text-sm">{item.title}</span>
            </div>
          ))}
        </div>

        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {/* STEP 1: WASTE INFORMATION */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
                Step 1: Basic Waste Stream Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="waste-type-select" className="block text-xs font-semibold text-slate-700 mb-1">
                    Waste Feedstock Type *
                  </label>
                  <select
                    id="waste-type-select"
                    value={formData.wasteType}
                    onChange={(e) => handleWasteTypeChange(e.target.value)}
                    className="w-full text-sm rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    required
                  >
                    {Object.keys(WASTE_BASELINES).map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                    <option value="Other">Other Custom Organic Waste</option>
                  </select>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {WASTE_BASELINES[formData.wasteType]?.description || 'Custom organic residue stream'}
                  </p>
                </div>

                <div>
                  <label htmlFor="stream-name-input" className="block text-xs font-semibold text-slate-700 mb-1">
                    Stream Name / Batch Label
                  </label>
                  <input
                    id="stream-name-input"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full text-sm rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="e.g. North Acre Paddy Residue"
                  />
                </div>

                <div>
                  <label htmlFor="quantity-input" className="block text-xs font-semibold text-slate-700 mb-1">
                    Quantity (in Tonnes) *
                  </label>
                  <div className="relative">
                    <input
                      id="quantity-input"
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: parseFloat(e.target.value) || 0 })}
                      className="w-full text-sm rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      required
                    />
                    <span className="absolute right-3.5 top-2.5 text-xs text-slate-400 font-semibold">
                      tonnes
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="category-select" className="block text-xs font-semibold text-slate-700 mb-1">
                    Feedstock Category
                  </label>
                  <select
                    id="category-select"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as WasteCategory })}
                    className="w-full text-sm rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="agricultural">Agricultural Residues & Stalks</option>
                    <option value="food">Food & Kitchen Waste</option>
                    <option value="animal">Animal Waste & Manure</option>
                    <option value="municipal">Municipal Organic Waste</option>
                    <option value="industrial">Industrial Agro/Food Processing</option>
                    <option value="biomass">Forestry & Biomass Residues</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: WASTE CHARACTERISTICS */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h2 className="text-base font-bold text-slate-900">
                  Step 2: Physicochemical Characteristics
                </h2>
                <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  Defaults auto-filled from agronomic benchmarks
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Moisture */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="moisture-slider" className="text-xs font-bold text-slate-800">
                      Moisture Content: {formData.moisture}%
                    </label>
                    <button
                      type="button"
                      onClick={() => handleToggleUnknown('moisture', WASTE_BASELINES[formData.wasteType]?.typicalMoisture || 20)}
                      className="text-[11px] text-emerald-700 hover:underline cursor-pointer"
                    >
                      {unknownToggles['moisture'] ? 'Use custom' : "I don't know this"}
                    </button>
                  </div>
                  <input
                    id="moisture-slider"
                    type="range"
                    min="5"
                    max="95"
                    step="1"
                    disabled={unknownToggles['moisture']}
                    value={formData.moisture}
                    onChange={(e) => setFormData({ ...formData, moisture: parseInt(e.target.value) })}
                    className="w-full accent-emerald-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>5% (Bone dry)</span>
                    <span>50% (Wet)</span>
                    <span>95% (Slurry)</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Critical indicator: &lt;20% favors Pelletization; &gt;65% favors Biogas.
                  </p>
                </div>

                {/* Organic Content */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="organic-slider" className="text-xs font-bold text-slate-800">
                      Organic Fraction: {formData.organicContent}%
                    </label>
                    <button
                      type="button"
                      onClick={() => handleToggleUnknown('organicContent', WASTE_BASELINES[formData.wasteType]?.typicalOrganic || 75)}
                      className="text-[11px] text-emerald-700 hover:underline cursor-pointer"
                    >
                      {unknownToggles['organicContent'] ? 'Use custom' : "I don't know this"}
                    </button>
                  </div>
                  <input
                    id="organic-slider"
                    type="range"
                    min="30"
                    max="98"
                    step="1"
                    disabled={unknownToggles['organicContent']}
                    value={formData.organicContent}
                    onChange={(e) => setFormData({ ...formData, organicContent: parseInt(e.target.value) })}
                    className="w-full accent-emerald-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>30% (Inert mixed)</span>
                    <span>70% (Standard)</span>
                    <span>98% (Pure organic)</span>
                  </div>
                </div>

                {/* pH */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="ph-slider" className="text-xs font-bold text-slate-800">
                      pH Level: {formData.ph}
                    </label>
                    <button
                      type="button"
                      onClick={() => handleToggleUnknown('ph', WASTE_BASELINES[formData.wasteType]?.typicalPh || 6.8)}
                      className="text-[11px] text-emerald-700 hover:underline cursor-pointer"
                    >
                      {unknownToggles['ph'] ? 'Use custom' : "I don't know this"}
                    </button>
                  </div>
                  <input
                    id="ph-slider"
                    type="range"
                    min="3.0"
                    max="11.0"
                    step="0.1"
                    disabled={unknownToggles['ph']}
                    value={formData.ph}
                    onChange={(e) => setFormData({ ...formData, ph: parseFloat(e.target.value) })}
                    className="w-full accent-emerald-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>3.0 (Acidic fruit)</span>
                    <span>7.0 (Neutral)</span>
                    <span>11.0 (Alkaline)</span>
                  </div>
                </div>

                {/* Contamination Level */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="contamination-slider" className="text-xs font-bold text-slate-800">
                      Physical Contamination (Soil, plastic, stones): {formData.contamination || 0}%
                    </label>
                  </div>
                  <input
                    id="contamination-slider"
                    type="range"
                    min="0"
                    max="25"
                    step="1"
                    value={formData.contamination || 0}
                    onChange={(e) => setFormData({ ...formData, contamination: parseInt(e.target.value) })}
                    className="w-full accent-amber-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>0% (Clean residue)</span>
                    <span>10% (Moderate)</span>
                    <span>25% (High dirt/soil)</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: AVAILABILITY & STORAGE */}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
                Step 3: Availability Logistics & Supply Rhythm
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="availability-select" className="block text-xs font-semibold text-slate-700 mb-1">
                    Supply Frequency Rhythm
                  </label>
                  <select
                    id="availability-select"
                    value={formData.availability}
                    onChange={(e) => setFormData({ ...formData, availability: e.target.value as any })}
                    className="w-full text-sm rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="seasonal">Seasonal Harvest Window (e.g. Paddy Oct-Nov)</option>
                    <option value="daily">Daily Continuous Feedstock (e.g. Mandi, Dairy)</option>
                    <option value="weekly">Weekly Consolidated Lots</option>
                    <option value="one-time">One-Time Stockpile Disposal</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="collection-input" className="block text-xs font-semibold text-slate-700 mb-1">
                    Collection / Baling Timing Note
                  </label>
                  <input
                    id="collection-input"
                    type="text"
                    value={formData.collectionFrequency}
                    onChange={(e) => setFormData({ ...formData, collectionFrequency: e.target.value })}
                    className="w-full text-sm rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="e.g. 21 days post harvest window"
                  />
                </div>

                <div className="sm:col-span-2 bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">
                      Local Storage / Covered Shed Possibility
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Can the feedstock be safely stored dry on-site for 15-45 days without rainfall degradation?
                    </span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.storagePossibility}
                      onChange={(e) => setFormData({ ...formData, storagePossibility: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: GEOGRAPHIC LOCATION */}
          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">
                Step 4: Geographic Origin & Facility Matching Radius
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="location-name-input" className="block text-xs font-semibold text-slate-700 mb-1">
                    Location Description / District Name
                  </label>
                  <input
                    id="location-name-input"
                    type="text"
                    value={formData.locationName}
                    onChange={(e) => setFormData({ ...formData, locationName: e.target.value })}
                    className="w-full text-sm rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="e.g. Karnal Agri Belt, Haryana"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="latitude-input" className="block text-xs font-semibold text-slate-700 mb-1">
                    Latitude (° N)
                  </label>
                  <input
                    id="latitude-input"
                    type="number"
                    step="0.0001"
                    value={formData.latitude}
                    onChange={(e) => setFormData({ ...formData, latitude: parseFloat(e.target.value) || 0 })}
                    className="w-full text-sm rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="longitude-input" className="block text-xs font-semibold text-slate-700 mb-1">
                    Longitude (° E)
                  </label>
                  <input
                    id="longitude-input"
                    type="number"
                    step="0.0001"
                    value={formData.longitude}
                    onChange={(e) => setFormData({ ...formData, longitude: parseFloat(e.target.value) || 0 })}
                    className="w-full text-sm rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    required
                  />
                </div>

                <div className="sm:col-span-2 bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200/80 text-xs text-emerald-900 flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">GIS Coordinate Grounding:</span> These coordinates are used to calculate real Haversine transit distances to certified bio-energy plants, pelletization mills, and CBG units in Haryana, Punjab, and NCR.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Form Actions Footer */}
          <div className="flex items-center justify-between pt-6 border-t border-slate-100">
            {step > 1 ? (
              <button
                type="button"
                onClick={handlePrev}
                className="px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous Step</span>
              </button>
            ) : <div />}

            {step < 4 ? (
              <button
                type="button"
                id="analyzer-next-btn"
                onClick={handleNext}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-xs transition-all cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                id="analyzer-submit-btn"
                disabled={isLoading}
                className="px-8 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm sm:text-base flex items-center gap-2 shadow-md shadow-emerald-600/25 transition-all cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>{isLoading ? 'Characterizing...' : 'Analyze Waste Stream'}</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
