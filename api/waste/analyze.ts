export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let input = req.body;
  if (typeof input === 'string') {
    try {
      input = JSON.parse(input);
    } catch {
      input = {};
    }
  }

  const qty = Number(input?.quantity) || 0;
  if (!input || !input.wasteType || qty <= 0) {
    return res.status(400).json({ error: 'Valid waste type and quantity > 0 are required.' });
  }

  const m = Math.max(0, Math.min(100, Number(input.moisture) || 20));
  const org = Math.max(0, Math.min(100, Number(input.organicContent) || 75));
  const ph = Math.max(2, Math.min(12, Number(input.ph) || 6.8));

  const biogas = m >= 50 ? Math.min(98, Math.round(0.45 * org + 45)) : Math.max(20, Math.round(m + 15));
  const biomass = m <= 30 ? Math.min(98, Math.round(60 + (1 - m / 30) * 35)) : Math.max(15, Math.round(100 - m));
  const pellet = m <= 22 ? Math.min(98, Math.round(88 + (1 - Math.abs(m - 14) / 15) * 8)) : Math.max(12, Math.round(80 - m));
  const compost = m >= 35 && m <= 70 ? Math.min(95, Math.round(0.5 * org + 45)) : 45;
  const mfc = m >= 65 ? Math.min(90, Math.round(org * 0.85)) : 25;

  const dna = {
    energySuitability: Math.max(biogas, biomass, pellet),
    biogasSuitability: biogas,
    biomassSuitability: biomass,
    pelletizationSuitability: pellet,
    compostSuitability: compost,
    mfcSuitability: mfc,
    carbonNitrogenRatio: m < 25 ? 62 : 20,
    dryMatterPercent: Number((100 - m).toFixed(1)),
    energyDensityMjk: Number((12.5 + (org / 100) * 5).toFixed(1)),
  };

  const pathways = [
    {
      pathwayId: 'pelletization',
      name: 'Biomass Fuel Pelletization',
      tagline: 'High-density standardized solid biofuel for power plant co-firing & industrial boilers',
      suitabilityScore: pellet,
      rank: 1,
      expectedOutputs: [
        { name: 'Standard Biomass Pellets', amount: (qty * 0.85).toFixed(1), unit: 'tonnes' },
        { name: 'Thermal Value', amount: (qty * 0.85 * 4200).toLocaleString(), unit: 'Mcal' },
      ],
      technicalRequirements: ['Feedstock moisture < 18%', 'Hammer mill pulverization (3-5mm)', 'Rotary die pelletizer'],
      estimatedEnergyKwh: Math.round(qty * 0.85 * 4400),
      estimatedNetValueInr: Math.round(qty * 0.85 * 7200 - qty * 1400),
      co2AvoidanceKg: Math.round(qty * 1650),
      advantages: ['High thermal power plant co-firing demand', 'Easy transport & storage', 'Replaces coal'],
      limitations: ['High rotary press power', 'Silica die wear'],
      scoreBreakdown: { feedstock: 90, moisture: pellet, organic: org, scale: 85, economics: 88, environmental: 92 },
    },
    {
      pathwayId: 'anaerobic_digestion',
      name: 'Anaerobic Digestion & Compressed Biogas (CBG)',
      tagline: 'Biochemical fermentation producing methane fuel & enriched biofertilizer',
      suitabilityScore: biogas,
      rank: 2,
      expectedOutputs: [
        { name: 'Purified Biogas (CH₄)', amount: Math.round(qty * (org / 100) * 110).toLocaleString(), unit: 'm³' },
        { name: 'Organic Digestate Fertilizer', amount: (qty * 0.72).toFixed(1), unit: 'tonnes' },
      ],
      technicalRequirements: ['Sealed CSTR reactor (37°C)', 'Total Solids 8-12%', 'H2S scrubber & PSA unit'],
      estimatedEnergyKwh: Math.round(qty * (org / 100) * 110 * 2.1),
      estimatedNetValueInr: Math.round(qty * (org / 100) * 110 * 48),
      co2AvoidanceKg: Math.round(qty * 1850),
      advantages: ['Eligible for SATAT CBG incentives', 'Rich organic digestate fertilizer', 'Eliminates methane'],
      limitations: ['25-40 days retention time', 'Needs pretreatment for dry fiber'],
      scoreBreakdown: { feedstock: 85, moisture: biogas, organic: org, scale: 84, economics: 86, environmental: 94 },
    },
    {
      pathwayId: 'biomass_conversion',
      name: 'Biomass Thermal Gasification / Bio-Energy',
      tagline: 'Thermo-chemical gasification into clean Syngas, heat, and biochar',
      suitabilityScore: biomass,
      rank: 3,
      expectedOutputs: [
        { name: 'Syngas Energy', amount: Math.round(qty * (1 - m / 100) * 3200).toLocaleString(), unit: 'kWh' },
        { name: 'Biochar Amendment', amount: (qty * 0.18).toFixed(1), unit: 'tonnes' },
      ],
      technicalRequirements: ['Moisture < 25%', 'Downdraft gasifier', 'Tar scrubber array'],
      estimatedEnergyKwh: Math.round(qty * (1 - m / 100) * 3100),
      estimatedNetValueInr: Math.round(qty * 4800),
      co2AvoidanceKg: Math.round(qty * 1420),
      advantages: ['Produces carbon-sequestering Biochar', '>75% thermal efficiency'],
      limitations: ['Requires tar cleanup', 'Sensitive to >25% moisture'],
      scoreBreakdown: { feedstock: 84, moisture: biomass, organic: org, scale: 82, economics: 80, environmental: 89 },
    },
    {
      pathwayId: 'composting',
      name: 'Aerobic Vermi-Composting & Soil Regeneration',
      tagline: 'Controlled aerobic degradation into nutrient-dense humus',
      suitabilityScore: compost,
      rank: 4,
      expectedOutputs: [{ name: 'Finished Organic Compost', amount: (qty * 0.42).toFixed(1), unit: 'tonnes' }],
      technicalRequirements: ['Windrow aeration', 'C:N ratio 25:1-30:1', '55-65°C pathogen control'],
      estimatedEnergyKwh: 0,
      estimatedNetValueInr: Math.max(500, Math.round(qty * 0.42 * 5500 - qty * 850)),
      co2AvoidanceKg: Math.round(qty * 920),
      advantages: ['Lowest CAPEX', 'Restores soil carbon'],
      limitations: ['4-8 weeks processing', 'No direct electricity'],
      scoreBreakdown: { feedstock: 80, moisture: compost, organic: org, scale: 75, economics: 72, environmental: 82 },
    },
    {
      pathwayId: 'microbial_fuel_cell',
      name: 'Microbial Fuel Cell (MFC) Bioelectricity',
      tagline: 'Direct bio-electrochemical electron extraction via bacteria',
      suitabilityScore: mfc,
      rank: 5,
      expectedOutputs: [{ name: 'Direct DC Bio-Power', amount: (qty * 28).toFixed(0), unit: 'kWh' }],
      technicalRequirements: ['Electrogenic biofilm anodes', 'Proton Exchange Membrane', 'Liquid substrate'],
      estimatedEnergyKwh: Math.round(qty * 32),
      estimatedNetValueInr: Math.round(qty * 950),
      co2AvoidanceKg: Math.round(qty * 480),
      advantages: ['Direct electricity at ambient temp', 'Simultaneous wastewater treatment'],
      limitations: ['Pilot-scale technology', 'High catalyst cost'],
      scoreBreakdown: { feedstock: 65, moisture: mfc, organic: org, scale: 45, economics: 40, environmental: 78 },
    },
  ].sort((a, b) => b.suitabilityScore - a.suitabilityScore);

  pathways.forEach((p, idx) => (p.rank = idx + 1));
  const best = pathways[0];
  const dailyKwh = best.estimatedEnergyKwh;
  const grossValue = best.estimatedNetValueInr + Math.round(qty * 1400);
  const netValue = Math.max(0, best.estimatedNetValueInr);

  return res.status(200).json({
    id: `WS-${Date.now().toString().slice(-6)}`,
    wasteStream: { ...input, quantity: qty, moisture: m, ph, organicContent: org },
    classification: m <= 25 ? 'Dry Lignocellulosic Biomass / High Energy Solid Fuel Candidate' : 'High-Moisture Biodegradable / Methanogenic Biogas Candidate',
    classificationDescription: 'Physicochemical Waste DNA analyzed for optimal circular bio-economy recovery and energy yield.',
    wasteDna: dna,
    primaryPathway: best.pathwayId,
    pathways,
    energyPrediction: {
      dailyKwh,
      monthlyKwh: dailyKwh * 30,
      annualKwh: dailyKwh * 365,
      thermalEquivalentGj: Number((dailyKwh * 0.0036).toFixed(1)),
    },
    economicModel: {
      grossValueInr: grossValue,
      processingCostInr: Math.round(grossValue * 0.25),
      transportationCostInr: Math.round(qty * 24 * 18),
      netValueInr: netValue,
      monthlyNetInr: netValue * 30,
      annualNetInr: netValue * 365,
      potentialSavingsInr: Math.round(qty * 1800),
      assumptions: { electricityTariffPerKwh: 6.5, pelletMarketPricePerTonne: 7200, compostPricePerKg: 5.5, transportCostPerTonneKm: 18 },
    },
    environmentalImpact: {
      wasteDivertedTonnes: qty,
      co2AvoidedKg: best.co2AvoidanceKg,
      methaneAvoidedKg: Math.round(qty * 38),
      carKilometersEquivalent: Math.round(best.co2AvoidanceKg / 0.192),
      treesPlantedEquivalent: Math.round(best.co2AvoidanceKg / 22),
    },
    insights: {
      keyInsight: `${input.wasteType} (${m}% moisture, ${org}% organic) matches ${best.name} with ${best.suitabilityScore}% suitability.`,
      opportunity: 'Eligible for national bio-energy co-firing and SATAT compressed biogas incentives.',
      primaryRecommendation: `Deploy ${best.name} as primary valorization pathway.`,
      logisticsAdvice: 'Optimize baling/dewatering before transit to minimize freight overhead.',
      cautionaryNotes: 'Indicative model-derived decision-support estimates.',
    },
    createdAt: new Date().toISOString(),
  });
}
