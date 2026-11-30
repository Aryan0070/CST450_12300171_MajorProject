import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';
import {
  analyzeWasteStream,
  matchFacilitiesWithWaste,
  simulateWhatIf,
  WASTE_BASELINES,
} from './src/services/recommendationEngine';
import {
  MOCK_FACILITIES,
  DEMO_PRESET_RICE_STRAW,
} from './src/data/mockData';
import { WasteAnalysisResult, WasteStreamInput, Facility } from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory data store for the session
let facilities: Facility[] = [...MOCK_FACILITIES];
const recentAnalyses: WasteAnalysisResult[] = [
  analyzeWasteStream(DEMO_PRESET_RICE_STRAW),
  analyzeWasteStream({
    name: 'Mandi Vegetable Surplus',
    wasteType: 'Vegetable Waste',
    category: 'food',
    quantity: 4.5,
    unit: 'tonnes',
    availability: 'daily',
    moisture: 84,
    ph: 6.2,
    organicContent: 82,
    carbonContent: 40,
    contamination: 3,
    ashContent: 7,
    volatileSolids: 84,
    storagePossibility: false,
    collectionFrequency: 'Daily evening',
    locationName: 'Azadpur Mandi, Delhi',
    latitude: 28.7186,
    longitude: 77.1755,
  }),
  analyzeWasteStream({
    name: 'Sugar Mill Crushing Bagasse',
    wasteType: 'Sugarcane Bagasse',
    category: 'agricultural',
    quantity: 20,
    unit: 'tonnes',
    availability: 'seasonal',
    moisture: 48,
    ph: 5.5,
    organicContent: 85,
    carbonContent: 46,
    contamination: 1,
    ashContent: 4,
    volatileSolids: 85,
    storagePossibility: true,
    collectionFrequency: 'Weekly batches',
    locationName: 'Muzaffarnagar Sugar Belt, UP',
    latitude: 29.4727,
    longitude: 77.7085,
  }),
];

// Lazy-initialized Gemini Client
let geminiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  if (!geminiClient && process.env.GEMINI_API_KEY) {
    geminiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'UDBHAV AI Resource Discovery Engine',
    timestamp: new Date().toISOString(),
  });
});

// Dashboard aggregates
app.get('/api/dashboard', (req: Request, res: Response) => {
  const totalTonnes = recentAnalyses.reduce((acc, curr) => acc + curr.wasteStream.quantity, 0);
  const totalKwh = recentAnalyses.reduce((acc, curr) => acc + curr.energyPrediction.dailyKwh, 0);
  const totalValueInr = recentAnalyses.reduce((acc, curr) => acc + curr.economicModel.netValueInr, 0);
  const totalCo2Kg = recentAnalyses.reduce((acc, curr) => acc + curr.environmentalImpact.co2AvoidedKg, 0);

  res.json({
    kpis: {
      totalWasteAnalyzedTonnes: Number(totalTonnes.toFixed(1)),
      renewableEnergyPotentialKwh: totalKwh,
      estimatedResourceValueInr: totalValueInr,
      wasteDiversionRatePercent: 86,
      estimatedEnvironmentalBenefitTco2e: Number((totalCo2Kg / 1000).toFixed(1)),
    },
    recentAnalyses,
    supportedWasteTypes: Object.keys(WASTE_BASELINES),
  });
});

// Analyze Waste Stream
app.post('/api/waste/analyze', (req: Request, res: Response) => {
  try {
    const input: WasteStreamInput = req.body;
    if (!input || !input.wasteType || input.quantity <= 0) {
      return res.status(400).json({ error: 'Valid waste type and quantity > 0 are required.' });
    }

    const result = analyzeWasteStream(input);
    recentAnalyses.unshift(result);
    // Keep max 25 recent items in memory
    if (recentAnalyses.length > 25) {
      recentAnalyses.pop();
    }

    res.json(result);
  } catch (err: any) {
    console.error('Error analyzing waste stream:', err);
    res.status(500).json({ error: 'Failed to characterize waste stream' });
  }
});

// What-If Simulation
app.post('/api/simulation/run', (req: Request, res: Response) => {
  try {
    const { baseInput, overrides } = req.body;
    if (!baseInput || !overrides) {
      return res.status(400).json({ error: 'baseInput and overrides parameters required' });
    }

    const simulated = simulateWhatIf(baseInput, overrides);
    res.json(simulated);
  } catch (err: any) {
    console.error('Error running simulation:', err);
    res.status(500).json({ error: 'Simulation failed' });
  }
});

// Facility Finder & Matching
app.get('/api/facilities', (req: Request, res: Response) => {
  res.json(facilities);
});

app.post('/api/facilities/match', (req: Request, res: Response) => {
  try {
    const { wasteStream, preferredPathway } = req.body;
    if (!wasteStream) {
      return res.status(400).json({ error: 'wasteStream is required for facility matching' });
    }

    const matched = matchFacilitiesWithWaste(facilities, wasteStream, preferredPathway || 'pelletization');
    res.json(matched);
  } catch (err: any) {
    console.error('Error matching facilities:', err);
    res.status(500).json({ error: 'Facility matching failed' });
  }
});

// AI Assistant Chat (Server-side Gemini with rich domain fallback)
const handleChatRequest = async (req: Request, res: Response) => {
  const message = req.body.message || req.body.query || req.body.prompt;
  const contextAnalysis = req.body.contextAnalysis || req.body.wasteContext || req.body.context;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message string is required' });
  }

  const ai = getGemini();

  // If Gemini API is available, call gemini-3.8-flash
  if (ai) {
    try {
      const systemInstruction = `You are "UDBHAV AI", the resident waste-to-value resource intelligence specialist on the UDBHAV platform.
UDBHAV transforms agricultural, municipal, and industrial waste streams into renewable bio-energy, standardized fuel pellets, Compressed Biogas (CBG), biochar, and nutrient-rich organic fertilizers.

Current Analyzed Waste Context (if any):
${
  contextAnalysis
    ? `Waste Type: ${contextAnalysis.wasteStream?.wasteType}
Quantity: ${contextAnalysis.wasteStream?.quantity} tonnes
Moisture: ${contextAnalysis.wasteStream?.moisture}%
Organic Content: ${contextAnalysis.wasteStream?.organicContent}%
Classification: ${contextAnalysis.classification}
Primary Recommended Pathway: ${contextAnalysis.primaryPathway}
Estimated Energy: ${contextAnalysis.energyPrediction?.dailyKwh} kWh
Estimated Net Value: ₹${contextAnalysis.economicModel?.netValueInr}`
    : 'No specific waste stream currently selected by user.'
}

Guidelines:
1. Explain recommendations clearly to non-technical users (farmers, institutional managers, municipal officers).
2. Answer questions accurately regarding moisture impacts, conversion technologies (Pelletization vs Biogas vs Thermal Gasification vs Microbial Fuel Cells vs Composting), economics in INR (₹), and emissions.
3. Always maintain a courteous, supportive, and scientific tone.
4. Include the disclaimer at the end of guidance: "UDBHAV AI provides decision-support estimates. Consult accredited laboratories and technical feasibility consultants before major capital investments."`;

      // Try gemini-3.8-flash first, fallback to gemini-flash-latest on 503/high demand
      const modelsToTry = ['gemini-3.8-flash', 'gemini-flash-latest'];
      let replyText: string | null = null;
      let usedModel: string | null = null;

      for (const modelName of modelsToTry) {
        try {
          const timeoutPromise = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('Model timeout')), 5000)
          );

          const response = await Promise.race([
            ai.models.generateContent({
              model: modelName,
              contents: message,
              config: {
                systemInstruction,
              },
            }),
            timeoutPromise,
          ]);

          if (response && response.text) {
            replyText = response.text;
            usedModel = modelName;
            break;
          }
        } catch (_) {
          // If a model is temporarily unavailable (503) or times out, try the next model silently
          continue;
        }
      }

      if (replyText && usedModel) {
        return res.json({ reply: replyText, source: usedModel });
      }
    } catch (_) {
      // Silently fall through to the comprehensive expert scientific rule engine
    }
  }

  // Intelligent fallback expert answers when GEMINI_API_KEY is not configured or during upstream 503 spikes
  const lower = message.toLowerCase();
  let fallbackReply = '';

  if (lower.includes('rice straw') || lower.includes('paddy') || lower.includes('stubble')) {
    fallbackReply = `Rice straw typically possesses 15-20% moisture and 70-75% organic lignocellulose with high silica content. On UDBHAV, its primary valorization pathway is **Biomass Fuel Pelletization** (yielding ~₹7,200/tonne with power plant co-firing purchase agreements) or **Thermal Gasification**. Direct wet anaerobic digestion is less efficient unless pretreated, because silica and crystalline cellulose resist rapid bacterial digestion. Converting 10 tonnes of rice straw prevents over 16,000 kg of CO₂ and severe smog from open stubble burning!`;
  } else if (lower.includes('cow dung') || lower.includes('dairy') || lower.includes('gobar') || lower.includes('manure')) {
    fallbackReply = `Cattle manure / cow dung has high moisture (80-86%) and rich microbial volatile solids (~80%). Its premier valorization route is **Continuous Stirred Tank Reactor (CSTR) Anaerobic Digestion into Compressed Biogas (CBG)**. Under India's SATAT scheme, purified CBG (≥90% methane) fetches ₹46–54/kg. The remaining slurry yields premium fermented organic manure (FOM) selling at ₹1.5–3/kg, transforming waste into high-margin clean energy.`;
  } else if (lower.includes('food') || lower.includes('kitchen') || lower.includes('canteen') || lower.includes('hotel')) {
    fallbackReply = `Food waste is highly biodegradable with 75-85% moisture and fast acidification potential. The optimal pathway is **High-Rate Two-Stage Anaerobic Biomethanation** (producing ~85-110 m³ biogas per tonne) or **Black Soldier Fly Larvae (BSFL) Bioconversion** for protein feed and frass fertilizer. Moisture is too high for direct combustion without extensive drying.`;
  } else if (lower.includes('bagasse') || lower.includes('sugar mill') || lower.includes('cane')) {
    fallbackReply = `Sugarcane bagasse has ~45-50% moisture as it leaves mills and a high calorific value (~2,100 kcal/kg as-received, ~4,200 kcal/kg oven-dry). It is ideal for **Cogeneration Boilers** and **Densified Briquettes/Pellets** for thermal industries. Combined with press mud in bio-CNG plants, it can also produce CBG and enriched bio-compost.`;
  } else if (lower.includes('dna') || lower.includes('waste dna')) {
    fallbackReply = `Your **Waste DNA** is a multi-dimensional biological and physicochemical fingerprint. It synthesizes moisture, organic fraction, volatile solids, and pH into 6 suitability vectors: Biogas, Biomass Thermal, Pelletization, Composting, Microbial Fuel Cells (MFC), and Net Energy. It translates lab parameters into plain-language classifications so you immediately know whether drying, digestion, or pelletizing unlocks maximum ROI.`;
  } else if (lower.includes('pathway') || lower.includes('best') || lower.includes('which')) {
    fallbackReply = `The most suitable pathway depends directly on moisture and composition:
- **Low Moisture (<20%) & High Fiber**: Fuel Pelletization & Thermal Gasification (e.g., Rice/Wheat Straw, Bagasse).
- **High Moisture (>65%) & High Organic**: Anaerobic Digestion / CBG Biogas (e.g., Cow Dung, Food Waste).
- **Moderate Moisture (40-60%)**: Aerobic Vermi-composting.
- **Liquid Organic Slurries**: Microbial Fuel Cells (MFC) for micro-power and COD reduction.`;
  } else if (lower.includes('moisture') || lower.includes('water')) {
    fallbackReply = `Moisture is the single most pivotal variable! High moisture (>35%) drastically reduces thermal efficiency because energy is wasted evaporating water, heavily penalizing pelletization. Conversely, if moisture drops below 50%, wet anaerobic digestion stalls unless water or slurry is added. You can test this live in our **What-If Simulator**!`;
  } else if (lower.includes('facility') || lower.includes('closest') || lower.includes('nearby') || lower.includes('plant')) {
    fallbackReply = `UDBHAV's **Facility Finder** uses GIS coordinate routing to match your waste with regional bio-refineries, CBG plants, and pellet clusters. Each facility is scored on waste compatibility, accepted technology, distance, and daily intake capacity. Check the interactive map to view driving distance and direct contact details.`;
  } else if (lower.includes('economic') || lower.includes('money') || lower.includes('value') || lower.includes('₹') || lower.includes('rupee') || lower.includes('roi')) {
    fallbackReply = `UDBHAV estimates economic potential by balancing gross energy/product yields (e.g. ₹6.5/kWh electricity, ₹7,200/t biomass pellets, ₹5.5/kg compost) against operating overhead and logistics transport (benchmarked at ₹18/tonne-km). For example, 10 tonnes of rice straw processed into pellets generates an estimated net value of ~₹48,000 - ₹58,000.`;
  } else if (lower.includes('subsidy') || lower.includes('satat') || lower.includes('scheme') || lower.includes('policy')) {
    fallbackReply = `Key valorization incentives in India include:
1. **SATAT Scheme (CBG)**: Long-term Commercial Offtake Agreements with Oil Marketing Companies at ₹46+/kg.
2. **MNRE Bioenergy Capital Subsidy**: Up to ₹4.0 Crore per project for CBG plants and ₹9.0 Lakh per MTPD for pellet plants.
3. **Thermal Power Plant Mandate**: 5-7% co-firing of agricultural biomass pellets required by the Ministry of Power.
4. **Carbon Credit Trading**: Article 6 voluntary carbon offsets for methane abatement.`;
  } else {
    fallbackReply = contextAnalysis
      ? `Based on your analyzed **${contextAnalysis.wasteStream?.wasteType}** (${contextAnalysis.wasteStream?.quantity} tonnes, ${contextAnalysis.wasteStream?.moisture}% moisture): The primary optimal pathway is **${contextAnalysis.primaryPathway}**, with an estimated energy potential of **${contextAnalysis.energyPrediction?.dailyKwh} kWh** and estimated net market value of **₹${contextAnalysis.economicModel?.netValueInr}**. Would you like to explore facility matching, moisture reduction impacts, or off-take economics?`
      : `UDBHAV AI is monitoring your waste stream. Based on your inputs, we evaluate energy conversion efficiency, transport logistics, and carbon abatement across 5 distinct valorization pathways. What specific characteristic, economic question, or facility match would you like to explore?`;
  }

  fallbackReply += `\n\n*Note: UDBHAV AI provides decision-support estimates. Consult accredited laboratories and technical feasibility consultants before major capital investments.*`;

  return res.json({ reply: fallbackReply, source: 'udbhav-expert-knowledge-engine' });
};

app.post('/api/chat', handleChatRequest);
app.post('/api/assistant/chat', handleChatRequest);

// Admin endpoints
app.get('/api/admin/analytics', (req: Request, res: Response) => {
  res.json({
    totalUsers: 142,
    totalAnalyses: 388,
    totalWasteTonnes: 1240.5,
    topWasteType: 'Rice Straw (42%)',
    topPathway: 'Biomass Fuel Pelletization (51%)',
    activeFacilities: facilities.filter((f) => f.status === 'active').length,
  });
});

app.post('/api/admin/facilities', (req: Request, res: Response) => {
  const newFacility: Facility = {
    ...req.body,
    id: `fac_${Date.now()}`,
    status: 'active',
  };
  facilities.push(newFacility);
  res.status(201).json(newFacility);
});

app.put('/api/admin/facilities/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = facilities.findIndex((f) => f.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Facility not found' });
  }
  facilities[index] = { ...facilities[index], ...req.body };
  res.json(facilities[index]);
});

app.delete('/api/admin/facilities/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  facilities = facilities.filter((f) => f.id !== id);
  res.json({ success: true, id });
});

// ----------------------------------------------------
// VITE MIDDLEWARE / STATIC ASSETS
// ----------------------------------------------------

async function startServer() {
  const distPath =
    typeof __dirname !== 'undefined' && __dirname.includes('dist')
      ? __dirname
      : path.resolve(process.cwd(), 'dist');
  const distIndexPath = path.join(distPath, 'index.html');
  const hasDist = fs.existsSync(distIndexPath);

  // Use production static serving ONLY if dist/index.html exists and NODE_ENV is production
  const isProduction = process.env.NODE_ENV === 'production' && hasDist;

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(distIndexPath);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`UDBHAV Full-Stack Server running at http://0.0.0.0:${PORT} [mode: ${isProduction ? 'production' : 'development'}]`);
  });
}

startServer();
