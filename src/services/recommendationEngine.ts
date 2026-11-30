import {
  WasteStreamInput,
  WasteAnalysisResult,
  WasteDNAMetrics,
  PathwayRecommendation,
  PathwayId,
  EnergyPrediction,
  EconomicModel,
  EnvironmentalImpact,
  SmartInsights,
  Facility,
  WhatIfScenario,
} from '../types';

// Default parameter baselines for waste types
export interface WasteTypeBaseline {
  type: string;
  category: string;
  typicalMoisture: number;
  typicalOrganic: number;
  typicalPh: number;
  typicalAsh: number;
  carbonNitrogenRatio: number;
  calorificValueMjKg: number; // dry basis
  bestPathway: PathwayId;
  description: string;
}

export const WASTE_BASELINES: Record<string, WasteTypeBaseline> = {
  'Rice Straw': {
    type: 'Rice Straw',
    category: 'agricultural',
    typicalMoisture: 18,
    typicalOrganic: 74,
    typicalPh: 6.8,
    typicalAsh: 14,
    carbonNitrogenRatio: 65,
    calorificValueMjKg: 15.2,
    bestPathway: 'pelletization',
    description: 'High silica lignocellulosic crop residue; highly suited for biomass co-firing pellets and thermal gasification.',
  },
  'Wheat Straw': {
    type: 'Wheat Straw',
    category: 'agricultural',
    typicalMoisture: 14,
    typicalOrganic: 78,
    typicalPh: 7.0,
    typicalAsh: 9,
    carbonNitrogenRatio: 75,
    calorificValueMjKg: 16.8,
    bestPathway: 'pelletization',
    description: 'Dry lignocellulose with high calorific value and low moisture; ideal for fuel pellets and thermal conversion.',
  },
  'Sugarcane Bagasse': {
    type: 'Sugarcane Bagasse',
    category: 'agricultural',
    typicalMoisture: 48,
    typicalOrganic: 82,
    typicalPh: 5.5,
    typicalAsh: 4,
    carbonNitrogenRatio: 110,
    calorificValueMjKg: 17.5,
    bestPathway: 'biomass_conversion',
    description: 'Fibrous sugar mill residue; exceptional thermal co-generation efficiency once dried, or for cellulosic fuel.',
  },
  'Food Waste': {
    type: 'Food Waste',
    category: 'food',
    typicalMoisture: 76,
    typicalOrganic: 88,
    typicalPh: 5.8,
    typicalAsh: 5,
    carbonNitrogenRatio: 15,
    calorificValueMjKg: 18.0,
    bestPathway: 'anaerobic_digestion',
    description: 'Readily biodegradable organic slurry; high methane generation in wet anaerobic digestion systems.',
  },
  'Cow Dung': {
    type: 'Cow Dung',
    category: 'animal',
    typicalMoisture: 80,
    typicalOrganic: 80,
    typicalPh: 7.4,
    typicalAsh: 16,
    carbonNitrogenRatio: 22,
    calorificValueMjKg: 13.5,
    bestPathway: 'anaerobic_digestion',
    description: 'Naturally enriched with methanogenic bacteria; golden standard feedstock for rural and industrial CBG biogas plants.',
  },
  'Vegetable Waste': {
    type: 'Vegetable Waste',
    category: 'food',
    typicalMoisture: 85,
    typicalOrganic: 84,
    typicalPh: 6.2,
    typicalAsh: 8,
    carbonNitrogenRatio: 18,
    calorificValueMjKg: 16.0,
    bestPathway: 'anaerobic_digestion',
    description: 'High water content vegetable market residue; rapid acidogenesis, great for co-digestion and aerobic composting.',
  },
  'Organic Municipal Waste': {
    type: 'Organic Municipal Waste',
    category: 'municipal',
    typicalMoisture: 65,
    typicalOrganic: 70,
    typicalPh: 6.5,
    typicalAsh: 15,
    carbonNitrogenRatio: 28,
    calorificValueMjKg: 14.0,
    bestPathway: 'composting',
    description: 'Segregated wet municipal fraction; suitable for decentralized biomethanation or city-scale compost recovery.',
  },
  'Fruit Waste': {
    type: 'Fruit Waste',
    category: 'food',
    typicalMoisture: 82,
    typicalOrganic: 89,
    typicalPh: 4.5,
    typicalAsh: 4,
    carbonNitrogenRatio: 25,
    calorificValueMjKg: 17.2,
    bestPathway: 'anaerobic_digestion',
    description: 'Sugar and pectin-rich organic waste; suitable for microbial fuel cells, fermentation, or buffered biogas digestion.',
  },
  'Biomass Residue': {
    type: 'Biomass Residue',
    category: 'biomass',
    typicalMoisture: 22,
    typicalOrganic: 76,
    typicalPh: 6.7,
    typicalAsh: 10,
    carbonNitrogenRatio: 50,
    calorificValueMjKg: 15.8,
    bestPathway: 'pelletization',
    description: 'Mixed forestry cuttings, agro-prunings, and plant stalks; premium feedstock for industrial bio-coal and pellets.',
  },
};

/**
 * Calculates Waste DNA Metrics based on physicochemical attributes
 */
export function calculateWasteDNA(input: WasteStreamInput): WasteDNAMetrics {
  const m = Math.max(0, Math.min(100, input.moisture));
  const org = Math.max(0, Math.min(100, input.organicContent));
  const ph = Math.max(2, Math.min(12, input.ph));
  const dryMatter = 100 - m;

  // Biogas Suitability: High moisture (60-85%), high organic (>70%), neutral pH (6.5-8.0)
  let biogas = 0;
  if (m >= 50 && m <= 92) {
    const moistureFit = 100 - Math.abs(m - 75) * 2.2;
    const organicFit = (org / 100) * 100;
    const phFit = ph >= 6.2 && ph <= 8.2 ? 100 - Math.abs(ph - 7.2) * 35 : Math.max(20, 100 - Math.abs(ph - 7.0) * 45);
    biogas = Math.round(0.4 * moistureFit + 0.45 * organicFit + 0.15 * phFit);
  } else if (m < 50) {
    // Too dry for wet anaerobic digestion without significant slurry dilution
    biogas = Math.round(Math.max(15, (m / 50) * 55 + (org / 100) * 20));
  } else {
    biogas = Math.round(Math.max(20, (org / 100) * 50));
  }

  // Biomass Thermal Suitability: Low moisture (<25%), high dry matter, high organic
  let biomass = 0;
  if (m <= 30) {
    const moistureBonus = (1 - m / 30) * 40 + 60;
    biomass = Math.round(0.6 * moistureBonus + 0.4 * org);
  } else {
    biomass = Math.round(Math.max(10, 100 - (m - 30) * 2.1));
  }

  // Pelletization Suitability: Ideal moisture is 10-18%, high fiber/lignin
  let pellet = 0;
  if (m >= 8 && m <= 22) {
    pellet = Math.round(85 + (1 - Math.abs(m - 14) / 10) * 12);
  } else if (m < 8) {
    pellet = 80;
  } else if (m <= 40) {
    pellet = Math.round(Math.max(25, 85 - (m - 22) * 3.2));
  } else {
    pellet = Math.round(Math.max(8, 25 - (m - 40) * 0.4));
  }

  // Composting Suitability: Moisture 45-65%, high organic, balanced C:N
  let compost = 0;
  if (m >= 35 && m <= 70) {
    const mScore = 100 - Math.abs(m - 55) * 2.2;
    compost = Math.round(0.5 * mScore + 0.5 * org);
  } else {
    compost = Math.round(Math.max(20, 80 - Math.abs(m - 55) * 1.8));
  }

  // Microbial Fuel Cell (MFC): High soluble organics, moisture >75%, neutral pH
  let mfc = 0;
  if (m >= 65) {
    const solOrg = (org / 100) * 75;
    const phBonus = ph >= 6.5 && ph <= 7.8 ? 25 : 10;
    mfc = Math.round(Math.min(95, solOrg + phBonus));
  } else {
    mfc = Math.round(Math.max(10, (m / 65) * 45));
  }

  // Overall Energy Suitability
  const energySuitability = Math.round(Math.max(biogas, Math.max(biomass, pellet)) * 0.95);

  // Carbon-to-nitrogen approximation
  let cnRatio = 30;
  if (input.wasteType.toLowerCase().includes('straw') || input.wasteType.toLowerCase().includes('bagasse')) {
    cnRatio = 65;
  } else if (input.wasteType.toLowerCase().includes('food') || input.wasteType.toLowerCase().includes('dung')) {
    cnRatio = 18;
  } else if (m < 25) {
    cnRatio = 55;
  }

  // Energy density in MJ/kg (dry basis estimate)
  const energyDensity = Number((12.5 + (org / 100) * 5.2 - (input.ashContent ? (input.ashContent / 100) * 3 : 1)).toFixed(1));

  return {
    energySuitability: Math.min(100, Math.max(10, energySuitability)),
    biogasSuitability: Math.min(100, Math.max(5, biogas)),
    biomassSuitability: Math.min(100, Math.max(5, biomass)),
    pelletizationSuitability: Math.min(100, Math.max(5, pellet)),
    compostSuitability: Math.min(100, Math.max(5, compost)),
    mfcSuitability: Math.min(100, Math.max(5, mfc)),
    carbonNitrogenRatio: cnRatio,
    dryMatterPercent: Number(dryMatter.toFixed(1)),
    energyDensityMjk: energyDensity,
  };
}

/**
 * Classifies the waste stream into a scientific yet understandable title
 */
export function getWasteClassification(input: WasteStreamInput, dna: WasteDNAMetrics): { title: string; description: string } {
  if (input.moisture <= 25 && input.organicContent >= 65) {
    return {
      title: 'Dry Lignocellulosic Biomass / High Energy Solid Fuel Candidate',
      description: 'Low moisture and high organic fiber provide superior calorific density. Highly optimal for fuel pelletization, industrial briquetting, and direct thermal co-firing without energy-intensive thermal drying.',
    };
  }
  if (input.moisture >= 65 && input.organicContent >= 70) {
    return {
      title: 'High-Moisture Biodegradable / Methanogenic Biogas Candidate',
      description: 'Abundant wet organic fraction makes this waste ideal for anaerobic biomethanation. Generates high methane yield for Compressed Biogas (CBG) and nutrient-rich organic digestate fertilizer.',
    };
  }
  if (input.moisture > 30 && input.moisture < 65) {
    return {
      title: 'Moderate-Moisture Organic / Aerobic Composting & Pretreatment Candidate',
      description: 'Optimal moisture balance for aerobic microbial decomposition or thermophilic composting. Can also be mechanically dewatered to unlock higher-tier thermal valorization.',
    };
  }
  return {
    title: 'Mixed Organic Stream / Multi-Pathway Valorization Candidate',
    description: 'Versatile organic characteristics suitable for hybrid resource recovery, decentralized sorting, or secondary bio-energy conversion.',
  };
}

/**
 * Builds pathway recommendations with explainability scores and outputs
 */
export function generatePathwayRecommendations(
  input: WasteStreamInput,
  dna: WasteDNAMetrics
): PathwayRecommendation[] {
  const qty = input.quantity; // in tonnes
  const m = input.moisture;
  const org = input.organicContent;

  const pathways: PathwayRecommendation[] = [
    {
      pathwayId: 'pelletization',
      name: 'Biomass Fuel Pelletization',
      tagline: 'High-density standardized solid biofuel for power plant co-firing & industrial boilers',
      suitabilityScore: dna.pelletizationSuitability,
      rank: 0,
      expectedOutputs: [
        { name: 'Standard Biomass Pellets', amount: (qty * 0.85).toFixed(1), unit: 'tonnes' },
        { name: 'Thermal Value', amount: (qty * 0.85 * 4200).toLocaleString(), unit: 'Mcal' },
      ],
      technicalRequirements: [
        'Feedstock moisture ideally < 18% (pre-drying required if > 20%)',
        'Hammer mill pulverization to 3-5mm grain size',
        'High-pressure rotary die pelletizer (350-450 kg/cm²)',
        'Cooling and moisture-barrier bagging',
      ],
      estimatedEnergyKwh: Math.round(qty * 0.85 * 4400),
      estimatedNetValueInr: Math.round(qty * 0.85 * 7200 - qty * 1400),
      co2AvoidanceKg: Math.round(qty * 1650),
      advantages: [
        'High market demand due to thermal power plant 5% co-firing mandates',
        'Easy transportation, long shelf-life, and dust-free storage',
        'Replaces polluting coal with carbon-neutral biological energy',
      ],
      limitations: [
        'High initial electrical power required for rotary press',
        'High silica content (e.g. in rice straw) causes die wear',
      ],
      scoreBreakdown: {
        feedstock: Math.min(100, Math.round(m < 22 ? 95 : 70)),
        moisture: Math.min(100, Math.round(100 - Math.abs(m - 14) * 2.5)),
        organic: Math.min(100, Math.round(org * 1.1)),
        scale: Math.min(100, Math.round(qty >= 5 ? 90 : 65)),
        economics: 88,
        environmental: 92,
      },
    },
    {
      pathwayId: 'biomass_conversion',
      name: 'Biomass Thermal Gasification / Bio-Energy',
      tagline: 'Direct thermo-chemical gasification into clean Syngas, heat, and biochar',
      suitabilityScore: dna.biomassSuitability,
      rank: 0,
      expectedOutputs: [
        { name: 'Syngas Energy Equivalent', amount: Math.round(qty * (1 - m / 100) * 3200).toLocaleString(), unit: 'kWh thermal' },
        { name: 'Biochar Soil Amendment', amount: (qty * 0.18).toFixed(1), unit: 'tonnes' },
      ],
      technicalRequirements: [
        'Moisture strictly < 25% for stable gasification equilibrium',
        'Controlled oxygen/steam downdraft gasifier',
        'Syngas cooling and tar scrubber array',
      ],
      estimatedEnergyKwh: Math.round(qty * (1 - m / 100) * 3100),
      estimatedNetValueInr: Math.round(qty * 4800),
      co2AvoidanceKg: Math.round(qty * 1420),
      advantages: [
        'Produces high-value Biochar that sequesters carbon for 100+ years',
        'High overall thermodynamic conversion efficiency (>75%)',
        'Flexible generation of process steam, turbine electricity, or heat',
      ],
      limitations: [
        'Requires continuous tar removal and syngas cleanup',
        'Sensitive to feedstock moisture variations above 25%',
      ],
      scoreBreakdown: {
        feedstock: 85,
        moisture: Math.min(100, Math.max(10, Math.round(100 - m * 2.2))),
        organic: Math.min(100, Math.round(org)),
        scale: 82,
        economics: 80,
        environmental: 89,
      },
    },
    {
      pathwayId: 'anaerobic_digestion',
      name: 'Anaerobic Digestion & Compressed Biogas (CBG)',
      tagline: 'Biochemical fermentation producing methane fuel & enriched liquid/solid biofertilizer',
      suitabilityScore: dna.biogasSuitability,
      rank: 0,
      expectedOutputs: [
        { name: 'Purified Biogas (CH₄)', amount: Math.round(qty * (org / 100) * 110).toLocaleString(), unit: 'm³' },
        { name: 'Organic Digestate Fertilizer', amount: (qty * 0.72).toFixed(1), unit: 'tonnes' },
      ],
      technicalRequirements: [
        'Mesophilic (37°C) or thermophilic (55°C) sealed CSTR reactor',
        'Total Solids adjusted to 8-12% through slurry equalization',
        'H2S bio-scrubber and PSA gas purification unit',
      ],
      estimatedEnergyKwh: Math.round(qty * (org / 100) * 110 * 2.1),
      estimatedNetValueInr: Math.round(qty * (org / 100) * 110 * 48),
      co2AvoidanceKg: Math.round(qty * 1850),
      advantages: [
        'Directly produces CNG-grade vehicle fuel (CBG) under SATAT incentives',
        'Digestate serves as rich chemical-free NPK bio-fertilizer',
        'Eliminates fugitive methane emissions from open dumps',
      ],
      limitations: [
        'Recalcitrant dry lignocellulose requires chemical/steam pre-treatment',
        'Hydraulic Retention Time (HRT) of 25-40 days requires large tankage',
      ],
      scoreBreakdown: {
        feedstock: Math.min(100, Math.round(m >= 50 ? 92 : 45)),
        moisture: Math.min(100, Math.round(m >= 50 ? 95 : m * 1.5)),
        organic: Math.min(100, Math.round(org)),
        scale: 84,
        economics: 86,
        environmental: 94,
      },
    },
    {
      pathwayId: 'composting',
      name: 'Aerobic Vermi-Composting & Soil Regeneration',
      tagline: 'Controlled aerobic degradation transforming organics into nutrient-dense humus',
      suitabilityScore: dna.compostSuitability,
      rank: 0,
      expectedOutputs: [
        { name: 'Finished Organic Compost', amount: (qty * 0.42).toFixed(1), unit: 'tonnes' },
        { name: 'Soil Humic Concentrate', amount: (qty * 0.08).toFixed(1), unit: 'tonnes' },
      ],
      technicalRequirements: [
        'Windrow turning or forced-aeration bunker system',
        'Optimum C:N balancing (25:1 to 30:1)',
        'Temperature monitoring (55-65°C) for pathogen destruction',
      ],
      estimatedEnergyKwh: 0, // Material recovery rather than direct electrical energy
      estimatedNetValueInr: Math.round(qty * 0.42 * 1000 * 5.5 - qty * 850),
      co2AvoidanceKg: Math.round(qty * 920),
      advantages: [
        'Lowest capital expenditure and simple rural operational footprint',
        'Restores soil organic carbon and micro-biome health for farmers',
        'Low sensitivity to mild plastic or physical impurities',
      ],
      limitations: [
        'No direct renewable electricity or gaseous energy generation',
        'Requires 4-8 weeks processing time and sizable open land area',
      ],
      scoreBreakdown: {
        feedstock: 80,
        moisture: Math.min(100, Math.round(100 - Math.abs(m - 55) * 1.5)),
        organic: Math.min(100, Math.round(org)),
        scale: 75,
        economics: 72,
        environmental: 82,
      },
    },
    {
      pathwayId: 'microbial_fuel_cell',
      name: 'Microbial Fuel Cell (MFC) Bioelectricity',
      tagline: 'Emerging electrochemical recovery directly extracting electrons via bacterial respiration',
      suitabilityScore: dna.mfcSuitability,
      rank: 0,
      expectedOutputs: [
        { name: 'Direct DC Bio-Power', amount: (qty * 28).toFixed(0), unit: 'kWh' },
        { name: 'Treated Water Effluent', amount: (qty * 0.65).toFixed(1), unit: 'kL' },
      ],
      technicalRequirements: [
        'Electrogenic biofilm anodes (Geobacter / Shewanella)',
        'Proton Exchange Membrane (PEM) or salt-bridge separator',
        'Low-solids liquid/slurry substrate feeding',
      ],
      estimatedEnergyKwh: Math.round(qty * 32),
      estimatedNetValueInr: Math.round(qty * 950),
      co2AvoidanceKg: Math.round(qty * 480),
      advantages: [
        'Direct electricity generation without high-temperature mechanical turbines',
        'Simultaneous wastewater COD/BOD purification',
        'Operates at ambient temperature and pressure',
      ],
      limitations: [
        'Currently high capital cost for platinum-group cathode catalysts',
        'Emerging pilot-scale technology; power densities currently low for massive bulk solids',
      ],
      scoreBreakdown: {
        feedstock: Math.min(100, Math.round(m >= 70 ? 75 : 30)),
        moisture: Math.min(100, Math.round(m >= 70 ? 80 : 25)),
        organic: 70,
        scale: 45,
        economics: 40,
        environmental: 78,
      },
    },
  ];

  // Sort by suitability score descending and assign ranks
  pathways.sort((a, b) => b.suitabilityScore - a.suitabilityScore);
  pathways.forEach((p, idx) => {
    p.rank = idx + 1;
  });

  return pathways;
}

/**
 * Calculates complete energy, economic and environmental impacts
 */
export function calculateImpacts(
  input: WasteStreamInput,
  bestPathway: PathwayRecommendation,
  dna: WasteDNAMetrics
): {
  energy: EnergyPrediction;
  economic: EconomicModel;
  environmental: EnvironmentalImpact;
  insights: SmartInsights;
} {
  const qty = input.quantity; // tonnes
  const m = input.moisture;
  const isRiceStraw = input.wasteType.toLowerCase().includes('rice straw');

  // Energy prediction
  const dailyKwh = Math.round(bestPathway.estimatedEnergyKwh);
  const monthlyKwh = Math.round(dailyKwh * (input.availability === 'daily' ? 30 : input.availability === 'weekly' ? 4.3 : 1));
  const annualKwh = Math.round(monthlyKwh * 12);
  const thermalGj = Number((dailyKwh * 0.0036).toFixed(1));

  const energy: EnergyPrediction = {
    dailyKwh,
    monthlyKwh,
    annualKwh,
    biogasVolumeM3: bestPathway.pathwayId === 'anaerobic_digestion' ? Math.round(qty * 110) : undefined,
    pelletOutputTonnes: bestPathway.pathwayId === 'pelletization' ? Number((qty * 0.85).toFixed(1)) : undefined,
    compostOutputTonnes: bestPathway.pathwayId === 'composting' ? Number((qty * 0.42).toFixed(1)) : undefined,
    thermalEquivalentGj: thermalGj,
  };

  // Economic Model in INR
  const electricityTariff = 6.5; // ₹6.5 per kWh
  const pelletPrice = 7200; // ₹7,200 per tonne of pellets
  const compostPrice = 5.5; // ₹5.5 per kg
  const transportPerTonneKm = 18; // ₹18 per tonne per km
  const estimatedDistanceKm = 24; // 24 km average facility distance

  let grossValue = 0;
  if (bestPathway.pathwayId === 'pelletization') {
    grossValue = qty * 0.85 * pelletPrice;
  } else if (bestPathway.pathwayId === 'anaerobic_digestion') {
    grossValue = qty * 110 * 52; // Purified CBG equivalent
  } else if (bestPathway.pathwayId === 'biomass_conversion') {
    grossValue = dailyKwh * electricityTariff;
  } else if (bestPathway.pathwayId === 'composting') {
    grossValue = qty * 0.42 * 1000 * compostPrice;
  } else {
    grossValue = dailyKwh * electricityTariff;
  }

  const processingCost = Math.round(grossValue * 0.28);
  const transportationCost = Math.round(qty * estimatedDistanceKm * transportPerTonneKm);
  const netValue = Math.max(0, Math.round(grossValue - processingCost - transportationCost));
  const potentialSavings = Math.round(qty * 1800); // Disposal tipping fee & penalty savings

  const economic: EconomicModel = {
    grossValueInr: Math.round(grossValue),
    processingCostInr: processingCost,
    transportationCostInr: transportationCost,
    netValueInr: netValue,
    monthlyNetInr: Math.round(netValue * (input.availability === 'daily' ? 30 : input.availability === 'weekly' ? 4.3 : 1)),
    annualNetInr: Math.round(netValue * (input.availability === 'daily' ? 365 : input.availability === 'weekly' ? 52 : 3)),
    potentialSavingsInr: potentialSavings,
    assumptions: {
      electricityTariffPerKwh: electricityTariff,
      pelletMarketPricePerTonne: pelletPrice,
      compostPricePerKg: compostPrice,
      transportCostPerTonneKm: transportPerTonneKm,
    },
  };

  // Environmental Impact
  const co2AvoidedKg = Math.round(bestPathway.co2AvoidanceKg);
  const methaneAvoidedKg = Math.round(qty * 38);
  const treesEquivalent = Math.round(co2AvoidedKg / 22); // 1 mature tree absorbs ~22kg CO2/year
  const carKmEquivalent = Math.round(co2AvoidedKg / 0.192); // ~192g CO2 per car km

  const environmental: EnvironmentalImpact = {
    wasteDivertedTonnes: qty,
    co2AvoidedKg,
    stubbleBurningAvoidedTonnes: isRiceStraw ? qty : undefined,
    methaneAvoidedKg,
    carKilometersEquivalent: carKmEquivalent,
    treesPlantedEquivalent: treesEquivalent,
  };

  // Smart Context-Aware Insights
  let keyInsight = '';
  let opportunity = '';
  let logisticsAdvice = '';

  if (bestPathway.pathwayId === 'pelletization') {
    keyInsight = `Your ${input.wasteType} displays low moisture (${m}%) and solid organic matter (${input.organicContent}%), making it an exemplary feedstock for standardized biomass fuel pellets.`;
    opportunity = `National thermal power stations have statutory mandates to blend 5-7% biomass pellets with coal, ensuring strong purchase agreements at ~₹6,500-8,000/tonne.`;
    logisticsAdvice = `Because moisture is already low (<20%), feedstock does not require active drying before transport, minimizing logistical tare weight and preserving energy density.`;
  } else if (bestPathway.pathwayId === 'anaerobic_digestion') {
    keyInsight = `With ${m}% moisture and ${input.organicContent}% volatile organics, this feedstock facilitates rapid microbial hydrolysis in anaerobic digesters.`;
    opportunity = `Eligible for the SATAT scheme for Compressed Biogas (CBG), producing clean vehicle fuel and organic digestate fertilizer.`;
    logisticsAdvice = `Due to high water content, transporting beyond 35 km reduces net ROI; prioritize decentralized biogas digesters or slurry pipeline feeds.`;
  } else if (bestPathway.pathwayId === 'composting') {
    keyInsight = `Optimal balance for microbial humus production without hazardous leachate runoff.`;
    opportunity = `Local agricultural demand for fortified vermicompost provides steady recurring revenue of ₹5-8 per kilogram.`;
    logisticsAdvice = `On-site windrow formation saves transportation overhead and allows direct farm application.`;
  } else {
    keyInsight = `High dry-matter calorific content can yield direct thermal syngas with biochar residue.`;
    opportunity = `Biochar byproduct qualifies for international carbon-removal credits (CORCs).`;
    logisticsAdvice = `Baling before transit increases bulk density from 80 kg/m³ to 220 kg/m³, reducing trucking costs by up to 50%.`;
  }

  const insights: SmartInsights = {
    keyInsight,
    opportunity,
    primaryRecommendation: `Deploy ${bestPathway.name} as primary valorization strategy (${bestPathway.suitabilityScore}% suitability match).`,
    logisticsAdvice,
    cautionaryNotes: `Calculations represent indicative model-derived estimates. Laboratory testing (bomb calorimetry, proximate/ultimate analysis) is advised prior to major capital commitments.`,
  };

  return { energy, economic, environmental, insights };
}

/**
 * Performs full end-to-end waste stream analysis
 */
export function analyzeWasteStream(input: WasteStreamInput): WasteAnalysisResult {
  const wasteDna = calculateWasteDNA(input);
  const classificationObj = getWasteClassification(input, wasteDna);
  const pathways = generatePathwayRecommendations(input, wasteDna);
  const primaryPathway = pathways[0];
  const { energy, economic, environmental, insights } = calculateImpacts(input, primaryPathway, wasteDna);

  return {
    id: `WS-${Date.now().toString().slice(-6)}`,
    wasteStream: input,
    classification: classificationObj.title,
    classificationDescription: classificationObj.description,
    wasteDna,
    primaryPathway: primaryPathway.pathwayId,
    pathways,
    energyPrediction: energy,
    economicModel: economic,
    environmentalImpact: environmental,
    insights,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Haversine formula to calculate accurate distance between two geographic coordinates
 */
export function calculateHaversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

/**
 * Matches facilities with a waste stream and scores compatibility
 */
export function matchFacilitiesWithWaste(
  facilities: Facility[],
  waste: WasteStreamInput,
  preferredPathway: PathwayId
): Facility[] {
  return facilities
    .map((fac) => {
      const distance = calculateHaversineDistanceKm(
        waste.latitude,
        waste.longitude,
        fac.latitude,
        fac.longitude
      );

      // 1. Waste Type Compatibility (0-35 pts)
      const wasteMatches = fac.acceptedWasteTypes.some(
        (t) =>
          t.toLowerCase().includes(waste.wasteType.toLowerCase()) ||
          waste.wasteType.toLowerCase().includes(t.toLowerCase()) ||
          t.toLowerCase().includes('all') ||
          t.toLowerCase().includes(waste.category.toLowerCase())
      );
      const wasteScore = wasteMatches ? 35 : 12;

      // 2. Pathway Compatibility (0-30 pts)
      const pathwayMatches = fac.supportedPathways.includes(preferredPathway);
      const pathwayScore = pathwayMatches ? 30 : 10;

      // 3. Distance / Logistics score (0-20 pts)
      let distanceScore = 0;
      if (distance <= 15) distanceScore = 20;
      else if (distance <= 30) distanceScore = 16;
      else if (distance <= 60) distanceScore = 12;
      else if (distance <= 100) distanceScore = 8;
      else distanceScore = 3;

      // 4. Capacity suitability (0-15 pts)
      let capacityScore = 0;
      if (fac.availableCapacityTonnesDay >= waste.quantity) {
        capacityScore = 15;
      } else if (fac.availableCapacityTonnesDay > 0) {
        capacityScore = 8;
      } else {
        capacityScore = 2;
      }

      const totalScore = Math.min(100, wasteScore + pathwayScore + distanceScore + capacityScore);
      const travelTimeMin = Math.round(distance * 1.8 + 10); // average rural/industrial freight speed

      return {
        ...fac,
        distanceKm: distance,
        matchingScore: totalScore,
        travelTimeMin,
      };
    })
    .sort((a, b) => (b.matchingScore || 0) - (a.matchingScore || 0));
}

/**
 * Runs What-If simulation comparing custom parameter scenarios
 */
export function simulateWhatIf(
  baseInput: WasteStreamInput,
  overrides: {
    quantity: number;
    moisture: number;
    organicContent: number;
    processingEfficiency: number; // 50-100%
    distanceKm: number;
  }
): WhatIfScenario['outputs'] {
  const simulatedInput: WasteStreamInput = {
    ...baseInput,
    quantity: overrides.quantity,
    moisture: overrides.moisture,
    organicContent: overrides.organicContent,
  };

  const dna = calculateWasteDNA(simulatedInput);
  const pathways = generatePathwayRecommendations(simulatedInput, dna);
  const best = pathways[0];
  const efficiencyFactor = overrides.processingEfficiency / 100;

  const energyKwh = Math.round(best.estimatedEnergyKwh * efficiencyFactor);
  const logisticsCost = Math.round(overrides.quantity * overrides.distanceKm * 18);
  const baseGross = best.estimatedNetValueInr + 1400 * overrides.quantity;
  const netValue = Math.max(0, Math.round(baseGross * efficiencyFactor - logisticsCost));
  const diversionRate = Math.min(98, Math.round(80 + (overrides.organicContent / 100) * 16));
  const co2Reduction = Math.round(best.co2AvoidanceKg * (overrides.quantity / (baseInput.quantity || 1)) * efficiencyFactor);

  return {
    energyKwh,
    netValueInr: netValue,
    diversionRate,
    co2ReductionKg: co2Reduction,
    logisticsCostInr: logisticsCost,
    overallSuitability: Math.round(best.suitabilityScore * (overrides.processingEfficiency / 100)),
  };
}
