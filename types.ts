export type UserRole = 
  | 'farmer'
  | 'institution'
  | 'municipality'
  | 'industry'
  | 'waste_manager'
  | 'facility_operator'
  | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization: string;
  location: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export type WasteCategory =
  | 'agricultural'
  | 'food'
  | 'municipal'
  | 'industrial'
  | 'biomass'
  | 'animal'
  | 'other';

export interface WasteStreamInput {
  name: string;
  wasteType: string;
  category: WasteCategory;
  quantity: number; // in tonnes
  unit: string;
  availability: 'daily' | 'weekly' | 'seasonal' | 'one-time';
  moisture: number; // % (0-100)
  ph: number; // 0-14
  organicContent: number; // % (0-100)
  carbonContent?: number; // % dry weight
  contamination?: number; // % (0-100)
  ashContent?: number; // % (0-100)
  volatileSolids?: number; // % (0-100)
  storagePossibility: boolean;
  collectionFrequency: string;
  locationName: string;
  latitude: number;
  longitude: number;
}

export interface WasteDNAMetrics {
  energySuitability: number; // 0-100
  biogasSuitability: number; // 0-100
  biomassSuitability: number; // 0-100
  pelletizationSuitability: number; // 0-100
  compostSuitability: number; // 0-100
  mfcSuitability: number; // 0-100
  carbonNitrogenRatio: number;
  dryMatterPercent: number;
  energyDensityMjk: number;
}

export type PathwayId =
  | 'anaerobic_digestion'
  | 'biomass_conversion'
  | 'pelletization'
  | 'microbial_fuel_cell'
  | 'composting';

export interface PathwayRecommendation {
  pathwayId: PathwayId;
  name: string;
  tagline: string;
  suitabilityScore: number; // 0-100
  rank: number;
  expectedOutputs: {
    name: string;
    amount: string;
    unit: string;
  }[];
  technicalRequirements: string[];
  estimatedEnergyKwh: number;
  estimatedNetValueInr: number;
  co2AvoidanceKg: number;
  advantages: string[];
  limitations: string[];
  scoreBreakdown: {
    feedstock: number;
    moisture: number;
    organic: number;
    scale: number;
    economics: number;
    environmental: number;
  };
}

export interface EnergyPrediction {
  dailyKwh: number;
  monthlyKwh: number;
  annualKwh: number;
  biogasVolumeM3?: number;
  pelletOutputTonnes?: number;
  compostOutputTonnes?: number;
  thermalEquivalentGj: number;
}

export interface EconomicModel {
  grossValueInr: number;
  processingCostInr: number;
  transportationCostInr: number;
  netValueInr: number;
  monthlyNetInr: number;
  annualNetInr: number;
  potentialSavingsInr: number;
  assumptions: {
    electricityTariffPerKwh: number;
    pelletMarketPricePerTonne: number;
    compostPricePerKg: number;
    transportCostPerTonneKm: number;
  };
}

export interface EnvironmentalImpact {
  wasteDivertedTonnes: number;
  co2AvoidedKg: number;
  stubbleBurningAvoidedTonnes?: number;
  methaneAvoidedKg: number;
  carKilometersEquivalent: number;
  treesPlantedEquivalent: number;
}

export interface SmartInsights {
  keyInsight: string;
  opportunity: string;
  primaryRecommendation: string;
  logisticsAdvice: string;
  cautionaryNotes: string;
}

export interface WasteAnalysisResult {
  id: string;
  userId?: string;
  wasteStream: WasteStreamInput;
  classification: string;
  classificationDescription: string;
  wasteDna: WasteDNAMetrics;
  primaryPathway: PathwayId;
  pathways: PathwayRecommendation[];
  energyPrediction: EnergyPrediction;
  economicModel: EconomicModel;
  environmentalImpact: EnvironmentalImpact;
  insights: SmartInsights;
  createdAt: string;
}

export interface Facility {
  id: string;
  name: string;
  type: string;
  address: string;
  latitude: number;
  longitude: number;
  capacityTonnesDay: number;
  availableCapacityTonnesDay: number;
  acceptedWasteTypes: string[];
  supportedPathways: PathwayId[];
  contactPhone: string;
  contactEmail: string;
  operator: string;
  status: 'active' | 'scheduled_maintenance' | 'at_capacity';
  distanceKm?: number;
  matchingScore?: number;
  travelTimeMin?: number;
}

export interface WhatIfScenario {
  id: string;
  name: string;
  quantity: number;
  moisture: number;
  organicContent: number;
  processingEfficiency: number;
  distanceKm: number;
  outputs: {
    energyKwh: number;
    netValueInr: number;
    diversionRate: number;
    co2ReductionKg: number;
    logisticsCostInr: number;
    overallSuitability: number;
  };
}

export interface ChatMessage {
  id?: string;
  sender?: 'user' | 'assistant' | 'system';
  role?: 'user' | 'assistant' | 'system';
  text?: string;
  content?: string;
  timestamp: string;
  contextBadge?: string;
}
