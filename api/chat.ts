import { GoogleGenAI } from '@google/genai';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const message = req.body?.message || req.body?.query || req.body?.prompt;
  const contextAnalysis = req.body?.contextAnalysis || req.body?.wasteContext || req.body?.context;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message string is required' });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is missing in Vercel Environment Variables' });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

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

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: message,
      config: {
        systemInstruction,
      },
    });

    if (response && response.text) {
      return res.status(200).json({ reply: response.text, source: 'gemini-2.5-flash' });
    }

    return res.status(500).json({ error: 'Empty response from Gemini' });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    return res.status(500).json({ error: error?.message || 'Failed to generate AI response' });
  }
}
