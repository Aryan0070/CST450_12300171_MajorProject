import React, { useState, useMemo } from 'react';
import {
  MapPin,
  Factory,
  Phone,
  Mail,
  Navigation,
  Sparkles,
  SlidersHorizontal,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { Facility, WasteAnalysisResult, PathwayId } from '../types';
import { matchFacilitiesWithWaste } from '../services/recommendationEngine';
import { MOCK_FACILITIES } from '../data/mockData';

interface FacilityFinderProps {
  analysis?: WasteAnalysisResult | null;
  preferredPathwayFilter?: PathwayId | null;
}

export const FacilityFinder: React.FC<FacilityFinderProps> = ({
  analysis,
  preferredPathwayFilter,
}) => {
  // Filters
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(80);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [showDirectionsModal, setShowDirectionsModal] = useState<boolean>(false);

  // User waste coordinates (defaults to Karnal agri belt if no active analysis)
  const userLat = analysis?.wasteStream.latitude || 29.6857;
  const userLng = analysis?.wasteStream.longitude || 76.9907;
  const userWasteName = analysis?.wasteStream.wasteType || 'Rice Straw';

  // Compute matched facilities
  const matchedFacilities = useMemo(() => {
    const rawMatches = matchFacilitiesWithWaste(
      MOCK_FACILITIES,
      analysis?.wasteStream || {
        name: 'Demo Stream',
        wasteType: 'Rice Straw',
        category: 'agricultural',
        quantity: 10,
        unit: 'tonnes',
        availability: 'seasonal',
        moisture: 18,
        ph: 6.8,
        organicContent: 72,
        storagePossibility: true,
        collectionFrequency: 'Seasonal',
        locationName: 'Karnal Agri Belt',
        latitude: userLat,
        longitude: userLng,
      },
      preferredPathwayFilter || analysis?.primaryPathway || 'pelletization'
    );

    return rawMatches.filter((fac) => {
      const withinDist = (fac.distanceKm || 0) <= maxDistanceKm;
      const typeMatch = selectedType === 'all' || fac.type.toLowerCase().includes(selectedType.toLowerCase());
      return withinDist && typeMatch;
    });
  }, [analysis, preferredPathwayFilter, maxDistanceKm, selectedType, userLat, userLng]);

  const topMatch = matchedFacilities[0];

  // Map Bounds Projection calculation for SVG Canvas
  // Centers on user coordinates (userLat, userLng)
  const mapWidth = 600;
  const mapHeight = 400;
  const latSpan = 2.5; // degrees
  const lngSpan = 2.8;

  const projectCoords = (lat: number, lng: number) => {
    const x = ((lng - (userLng - lngSpan / 2)) / lngSpan) * mapWidth;
    const y = ((userLat + latSpan / 2 - lat) / latSpan) * mapHeight;
    return { x: Math.max(30, Math.min(mapWidth - 30, x)), y: Math.max(30, Math.min(mapHeight - 30, y)) };
  };

  const userPoint = projectCoords(userLat, userLng);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              GIS Facility Finder & Off-Taker Matching
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Discover regional bio-refineries, pelletization mills, and CBG biogas plants with certified intake capacity.
          </p>
        </div>

        {topMatch && (
          <button
            onClick={() => setSelectedFacility(topMatch)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Select Best Match ({topMatch.matchingScore}% Fit)</span>
          </button>
        )}
      </div>

      {/* FILTER CONTROLS BAR */}
      <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div>
          <label htmlFor="radius-slider" className="font-bold text-slate-800 flex justify-between mb-1">
            <span>Search Radius:</span>
            <span className="text-emerald-700">{maxDistanceKm} km</span>
          </label>
          <input
            id="radius-slider"
            type="range"
            min="15"
            max="150"
            step="5"
            value={maxDistanceKm}
            onChange={(e) => setMaxDistanceKm(parseInt(e.target.value))}
            className="w-full accent-emerald-600"
          />
          <div className="flex justify-between text-[10px] text-slate-400 mt-1">
            <span>15 km</span>
            <span>80 km</span>
            <span>150 km</span>
          </div>
        </div>

        <div>
          <label htmlFor="facility-type-filter" className="font-bold text-slate-800 block mb-1">
            Facility Technology
          </label>
          <select
            id="facility-type-filter"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">All Technology Types</option>
            <option value="Pelletization">Pelletization Facilities</option>
            <option value="Anaerobic">Anaerobic Biogas (CBG) Plants</option>
            <option value="Biomass">Biomass Thermal Gasifiers</option>
            <option value="Composting">Composting Hubs</option>
            <option value="Resource recovery">Resource Recovery & MFC</option>
          </select>
        </div>

        <div className="flex flex-col justify-end">
          <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 text-[11px] flex items-center justify-between">
            <span>Active Matches:</span>
            <strong className="text-slate-900 font-bold">{matchedFacilities.length} facilities within {maxDistanceKm}km</strong>
          </div>
        </div>
      </div>

      {/* MAP & LIST SPLIT VIEW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* INTERACTIVE VECTOR GIS MAP CANVAS (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Regional GIS Facilities Map</h2>
                <p className="text-xs text-slate-500">Origin: {analysis?.wasteStream.locationName || 'Karnal Agri Belt'}</p>
              </div>
              <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                Haryana / Punjab / NCR Cluster
              </span>
            </div>

            {/* SVG Visual GIS Map */}
            <div className="relative w-full aspect-3/2 bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-inner">
              <svg viewBox={`0 0 ${mapWidth} ${mapHeight}`} className="w-full h-full">
                {/* Background gridlines */}
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.8" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />

                {/* Radius Circle from User Location */}
                <circle
                  cx={userPoint.x}
                  cy={userPoint.y}
                  r={(maxDistanceKm / 150) * (mapWidth / 2.2)}
                  fill="#059669"
                  fillOpacity="0.08"
                  stroke="#10b981"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />

                {/* Connection lines to matched facilities */}
                {matchedFacilities.map((fac) => {
                  const pt = projectCoords(fac.latitude, fac.longitude);
                  const isHighlighted = selectedFacility?.id === fac.id;
                  return (
                    <line
                      key={`line-${fac.id}`}
                      x1={userPoint.x}
                      y1={userPoint.y}
                      x2={pt.x}
                      y2={pt.y}
                      stroke={isHighlighted ? '#10b981' : '#334155'}
                      strokeWidth={isHighlighted ? 2.5 : 1}
                      strokeDasharray={isHighlighted ? 'none' : '3 3'}
                    />
                  );
                })}

                {/* Facility Markers */}
                {matchedFacilities.map((fac) => {
                  const pt = projectCoords(fac.latitude, fac.longitude);
                  const isSelected = selectedFacility?.id === fac.id;
                  return (
                    <g
                      key={`fac-${fac.id}`}
                      className="cursor-pointer transition-transform hover:scale-110"
                      onClick={() => setSelectedFacility(fac)}
                    >
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isSelected ? 10 : 7}
                        fill={isSelected ? '#059669' : '#0284c7'}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <text
                        x={pt.x}
                        y={pt.y - 12}
                        textAnchor="middle"
                        fill="#f8fafc"
                        fontSize="9"
                        fontWeight="bold"
                        className="pointer-events-none select-none drop-shadow-md"
                      >
                        {fac.name.split('[')[0].slice(0, 14)}... ({fac.distanceKm}km)
                      </text>
                    </g>
                  );
                })}

                {/* User Waste Origin Marker */}
                <g>
                  <circle cx={userPoint.x} cy={userPoint.y} r="10" fill="#f59e0b" stroke="#ffffff" strokeWidth="2.5" />
                  <circle cx={userPoint.x} cy={userPoint.y} r="18" fill="#f59e0b" fillOpacity="0.25" />
                  <text
                    x={userPoint.x}
                    y={userPoint.y + 22}
                    textAnchor="middle"
                    fill="#fef08a"
                    fontSize="10"
                    fontWeight="bold"
                  >
                    Waste Origin ({userWasteName})
                  </text>
                </g>
              </svg>

              {/* Map overlay legend */}
              <div className="absolute bottom-3 left-3 bg-slate-900/90 text-white text-[10px] p-2.5 rounded-xl border border-slate-700 flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Waste Origin
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Processing Plant
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Selected Match
                </span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 mt-4 text-center">
            Click any marker on the map to inspect facility throughput, accepted feedstocks, and logistics cost.
          </p>
        </div>

        {/* FACILITY LIST & DETAILS (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Ranked Compatible Facilities ({matchedFacilities.length})
          </h2>

          <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
            {matchedFacilities.map((fac) => {
              const isSelected = selectedFacility?.id === fac.id;

              return (
                <div
                  key={fac.id}
                  onClick={() => setSelectedFacility(fac)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-900 text-white border-emerald-700 shadow-md ring-2 ring-emerald-500'
                      : 'bg-white text-slate-900 border-slate-200 hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isSelected
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            : 'bg-emerald-50 text-emerald-800'
                        }`}
                      >
                        {fac.matchingScore}% Compatibility
                      </span>
                      <h3 className="text-xs sm:text-sm font-bold mt-1 line-clamp-1">{fac.name}</h3>
                    </div>
                    <div className="text-right shrink-0">
                      <span className={`text-xs font-bold block ${isSelected ? 'text-emerald-300' : 'text-slate-700'}`}>
                        {fac.distanceKm} km
                      </span>
                      <span className="text-[10px] text-slate-400">~{fac.travelTimeMin} min transit</span>
                    </div>
                  </div>

                  <p className={`text-xs line-clamp-1 ${isSelected ? 'text-emerald-100' : 'text-slate-500'}`}>
                    {fac.address}
                  </p>

                  <div className="mt-3 pt-3 border-t border-slate-200/40 flex items-center justify-between text-[11px]">
                    <span className={isSelected ? 'text-emerald-200' : 'text-slate-600'}>
                      Intake Capacity: <strong className="font-bold">{fac.availableCapacityTonnesDay} t/day avail</strong>
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFacility(fac);
                        setShowDirectionsModal(true);
                      }}
                      className={`font-semibold underline ${isSelected ? 'text-white' : 'text-emerald-700'}`}
                    >
                      Get Dispatch Route
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* DIRECTIONS / DISPATCH DETAILS MODAL */}
      {showDirectionsModal && selectedFacility && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Navigation className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-900">Feedstock Dispatch Route</h3>
              </div>
              <button
                onClick={() => setShowDirectionsModal(false)}
                className="text-xs text-slate-400 hover:text-slate-700 font-bold p-1"
              >
                Close ✕
              </button>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Destination Hub</span>
              <h4 className="text-sm font-bold text-slate-900">{selectedFacility.name}</h4>
              <p className="text-xs text-slate-600 mt-0.5">{selectedFacility.address}</p>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block text-[10px]">Total Transit Distance</span>
                <strong className="text-slate-900 text-sm">{selectedFacility.distanceKm} km</strong>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Estimated Freight Time</span>
                <strong className="text-slate-900 text-sm">~{selectedFacility.travelTimeMin} minutes</strong>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Freight Haulage Cost</span>
                <strong className="text-emerald-700 text-sm">
                  ₹{Math.round((selectedFacility.distanceKm || 20) * 18 * (analysis?.wasteStream.quantity || 10)).toLocaleString()}
                </strong>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Plant Operator</span>
                <strong className="text-slate-800 text-xs truncate block">{selectedFacility.operator}</strong>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <Phone className="w-4 h-4 text-emerald-600" />
                <span>Dispatch Desk: {selectedFacility.contactPhone}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Mail className="w-4 h-4 text-emerald-600" />
                <span>Gate Pass Email: {selectedFacility.contactEmail}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setShowDirectionsModal(false)}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Confirm Dispatch Information
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
