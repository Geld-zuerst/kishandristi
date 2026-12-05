import {
  GEMINI_SECOND_OPINION_PROMPT,
  extractBase64Parts,
  parseGeminiJson,
} from './_geminiConfig.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      code: 'GEMINI_NOT_CONFIGURED',
      error: 'Online Gemini second opinion is not configured on this server. Offline assessment remains available.',
    });
  }

  try {
    const {
      imageDataUrl,
      cropName,
      districtName,
      growthStageName,
      farmerSymptoms,
      localPredictionSummary,
      language = 'hi',
    } = req.body ?? {};

    const imageParts = extractBase64Parts(imageDataUrl);
    if (!imageParts) {
      return res.status(400).json({ error: 'Valid base64 imageDataUrl (jpeg/png/webp) is required.' });
    }

    const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const userContext = [
      `Preferred language: ${language === 'en' ? 'English (also fill explanation_hindi and explanation_english)' : 'Simple Hindi (also fill explanation_hindi and explanation_english)'}`,
      `District (Bihar): ${districtName || 'Not specified'}`,
      `Farmer-selected crop: ${cropName || 'Not specified'}`,
      `Growth stage: ${growthStageName || 'Not specified'}`,
      `Farmer-reported symptoms: ${farmerSymptoms || 'None entered'}`,
      `Local on-device model output (estimate only): ${localPredictionSummary || 'Not assessed / out of local scope'}`,
    ].join('\n');

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      modelName
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: GEMINI_SECOND_OPINION_PROMPT }],
        },
        contents: [
          {
            role: 'user',
            parts: [
              { text: userContext },
              {
                inlineData: {
                  mimeType: imageParts.mimeType,
                  data: imageParts.data,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!upstream.ok) {
      const errText = await upstream.text().catch(() => '');
      return res.status(502).json({
        code: 'GEMINI_UPSTREAM_ERROR',
        error: `Gemini service unavailable (${upstream.status})`,
        detail: errText.slice(0, 300),
      });
    }

    const payload = await upstream.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    const structured = parseGeminiJson(rawText);

    return res.status(200).json({
      modelUsed: modelName,
      requestedAt: new Date().toISOString(),
      ...structured,
    });
  } catch (error) {
    return res.status(500).json({
      code: 'GEMINI_PARSE_OR_NETWORK_ERROR',
      error: error instanceof Error ? error.message : 'Unexpected server error',
    });
  }
}
