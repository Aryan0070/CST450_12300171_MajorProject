import React, { useState } from 'react';
import {
  FolderArchive,
  PlusCircle,
  Eye,
  Trash2,
  Calendar,
  MapPin,
  Sparkles,
  Zap,
  TrendingUp,
} from 'lucide-react';
import { WasteAnalysisResult } from '../types';

interface WasteStreamsListProps {
  analyses: WasteAnalysisResult[];
  onSelectAnalysis: (analysis: WasteAnalysisResult) => void;
  onNewStream: () => void;
  onDeleteStream: (id: string) => void;
}

export const WasteStreamsList: React.FC<WasteStreamsListProps> = ({
  analyses,
  onSelectAnalysis,
  onNewStream,
  onDeleteStream,
}) => {
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const filtered = analyses.filter((a) => {
    if (filterCategory === 'all') return true;
    return a.wasteStream.category === filterCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
              <FolderArchive className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              My Characterized Waste Streams
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Archived biological fingerprints and valorization dossiers for your ongoing operations.
          </p>
        </div>

        <button
          onClick={onNewStream}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Waste Stream</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 text-xs">
        {['all', 'agricultural', 'food', 'animal', 'municipal', 'industrial'].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full capitalize font-semibold transition-colors cursor-pointer ${
              filterCategory === cat
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat === 'all' ? 'All Categories' : cat}
          </button>
        ))}
      </div>

      {/* Stream Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item) => {
          const primary = item.pathways[0];
          return (
            <div
              key={item.id}
              className="bg-white rounded-3xl p-6 border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {item.wasteStream.category}
                  </span>
                  <span className="text-xs font-bold text-emerald-700">
                    {item.wasteStream.quantity} tonnes
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 mb-1">{item.wasteStream.wasteType}</h3>
                <p className="text-xs text-slate-500 flex items-center gap-1 mb-4">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{item.wasteStream.locationName}</span>
                </p>

                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Top Pathway:</span>
                    <strong className="text-slate-900">{primary?.name || 'Valorization'}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Energy Yield:</span>
                    <strong className="text-amber-600">{item.energyPrediction.dailyKwh.toLocaleString()} kWh/day</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Est. Daily Net:</span>
                    <strong className="text-emerald-700 font-bold">₹{item.economicModel.netValueInr.toLocaleString()}</strong>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => onSelectAnalysis(item)}
                  className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Open DNA View</span>
                </button>
                <button
                  onClick={() => onDeleteStream(item.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Delete stream"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
