export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return res.status(200).json({
    knowledgeVersion: '1.0.0',
    modelVersion: 'fp16-v1',
    lastReviewed: '2026-12-05',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
}
