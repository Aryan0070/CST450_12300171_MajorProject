import { analyzeWasteStream } from '../../src/services/recommendationEngine';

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

  if (!input || !input.wasteType || Number(input.quantity) <= 0) {
    return res.status(400).json({ error: 'Valid waste type and quantity > 0 are required.' });
  }

  try {
    const result = analyzeWasteStream({
      ...input,
      quantity: Number(input.quantity),
      moisture: Number(input.moisture),
      ph: Number(input.ph),
      organicContent: Number(input.organicContent),
      latitude: Number(input.latitude),
      longitude: Number(input.longitude),
    });
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Analysis failed' });
  }
}
