import React, { useState } from 'react';
import {
  Settings,
  ShieldCheck,
  PlusCircle,
  Factory,
  Database,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { MOCK_FACILITIES } from '../data/mockData';
import { Facility } from '../types';

export const AdminManagement: React.FC = () => {
  const [facilities, setFacilities] = useState<Facility[]>(MOCK_FACILITIES);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newFacName, setNewFacName] = useState<string>('');
  const [newFacType, setNewFacType] = useState<string>('Pelletization Facility');
  const [newFacCap, setNewFacCap] = useState<number>(60);
  const [newFacAddress, setNewFacAddress] = useState<string>('Haryana Industrial Area');

  const handleAddFacility = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFacName.trim()) return;

    const newFacility: Facility = {
      id: `fac-${Date.now()}`,
      name: `${newFacName} [Demo Facility]`,
      type: newFacType as any,
      address: newFacAddress,
      latitude: 29.7,
      longitude: 77.0,
      acceptedWasteTypes: ['Rice Straw', 'Wheat Straw', 'Bagasse'],
      supportedPathways: ['pelletization'],
      capacityTonnesDay: newFacCap,
      availableCapacityTonnesDay: Math.round(newFacCap * 0.7),
      contactPhone: '+91 98123 45678',
      contactEmail: 'desk@facilitydemo.in',
      operator: 'Certified Regional Bio-energy Corp',
      status: 'active',
    };

    setFacilities([newFacility, ...facilities]);
    setShowAddModal(false);
    setNewFacName('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <Settings className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Platform Registry & Admin Console
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage certified processing plants, baseline physicochemical tables, and regional intake capacity.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Register New Processing Hub</span>
        </button>
      </div>

      {/* Facility Registry Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Registered Off-Taker Facilities</h2>
          <span className="text-xs text-slate-400 font-medium">{facilities.length} active hubs</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-[10px] uppercase text-slate-500 border-b border-slate-200">
                <th className="py-3 px-6 font-semibold">Facility Name</th>
                <th className="py-3 px-6 font-semibold">Technology Type</th>
                <th className="py-3 px-6 font-semibold">Location</th>
                <th className="py-3 px-6 font-semibold">Daily Intake</th>
                <th className="py-3 px-6 font-semibold">Available Capacity</th>
                <th className="py-3 px-6 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {facilities.map((fac) => (
                <tr key={fac.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-6 font-bold text-slate-900">{fac.name}</td>
                  <td className="py-3.5 px-6 text-slate-600">{fac.type}</td>
                  <td className="py-3.5 px-6 text-slate-500">{fac.address}</td>
                  <td className="py-3.5 px-6 font-medium text-slate-700">{fac.capacityTonnesDay} t/day</td>
                  <td className="py-3.5 px-6 font-bold text-emerald-700">{fac.availableCapacityTonnesDay} t/day</td>
                  <td className="py-3.5 px-6">
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full text-[10px]">
                      <CheckCircle2 className="w-3 h-3" /> Verified Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal to register facility */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">Add Processing Plant</h3>
            <form onSubmit={handleAddFacility} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Facility Name *</label>
                <input
                  type="text"
                  required
                  value={newFacName}
                  onChange={(e) => setNewFacName(e.target.value)}
                  placeholder="e.g. Panipat Bio-Pellet Cluster"
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Plant Technology</label>
                <select
                  value={newFacType}
                  onChange={(e) => setNewFacType(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="Pelletization Facility">Pelletization Facility</option>
                  <option value="Anaerobic Digestion Plant">Anaerobic Biogas (CBG) Plant</option>
                  <option value="Biomass Processing Plant">Biomass Thermal Gasifier</option>
                  <option value="Composting Facility">Composting Facility</option>
                  <option value="Waste-to-Energy Facility">Waste-to-Energy Facility</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Daily Capacity (tonnes)</label>
                <input
                  type="number"
                  min="5"
                  value={newFacCap}
                  onChange={(e) => setNewFacCap(parseInt(e.target.value) || 20)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Address / District</label>
                <input
                  type="text"
                  value={newFacAddress}
                  onChange={(e) => setNewFacAddress(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold cursor-pointer"
                >
                  Register Hub
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
