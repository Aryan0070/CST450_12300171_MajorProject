export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  const message = body?.message || body?.query || body?.prompt;
  const contextAnalysis = body?.contextAnalysis || body?.wasteContext || body?.context;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message string is required' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(200).json({
      reply: '⚠️ `GEMINI_API_KEY` Vercel mein nahi mili.',
      source: 'system',
    });
  }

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

  const models = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-2.5-flash-lite'];
  let lastError = 'Unknown error';

  for (const model of models) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: {
              parts: [{ text: systemInstruction }],
            },
            contents: [
              {
                role: 'user',
                parts: [{ text: message }],
              },
            ],
          }),
        }
      );

      const data = await response.json();

      if (response.ok && data?.candidates?.[0]?.content?.parts?.[0]?.text) {
        return res.status(200).json({
          reply: data.candidates[0].content.parts[0].text,
          source: model,
        });
      }

      lastError = data?.error?.message || response.statusText;
    } catch (err: any) {
      lastError = err?.message || 'Network error';
    }
  }

  return res.status(200).json({
    reply: `⚠️ **Gemini API Busy:** ${lastError}`,
    source: 'api-error',
  });
}
