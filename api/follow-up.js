export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      code: 'GEMINI_NOT_CONFIGURED',
      error: 'Online Gemini follow-up is not configured on this server.',
    });
  }

  try {
    const {
      question,
      cropName,
      districtName,
      growthStageName,
      assessmentSummary,
      language = 'hi',
    } = req.body ?? {};

    if (!question || typeof question !== 'string' || question.trim().length < 2) {
      return res.status(400).json({ error: 'Question is required.' });
    }

    const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const systemPrompt = [
      'You are KisanDrishti, an agricultural crop-health assistant for farmers in Bihar, India.',
      'Answer concisely in simple ' + (language === 'en' ? 'English.' : 'Hindi (Devanagari).'),
      'Safety rules: Never invent a confirmed diagnosis. Never recommend specific chemical pesticide names, dosages, or spraying schedules.',
      'Focus on safe field observations, non-chemical preventive care, and what to ask a local Krishi Vigyan Kendra (KVK) expert or Kisan Call Centre (1800-180-1551).',
    ].join('\n');

    const prompt = [
      `District: ${districtName || 'Bihar'}`,
      `Crop: ${cropName || 'Unknown'}`,
      `Growth Stage: ${growthStageName || 'Unknown'}`,
      `Current Assessment Context: ${assessmentSummary || 'None'}`,
      `Farmer Question: ${question.trim()}`,
    ].join('\n');

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      modelName
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 450 },
      }),
    });

    if (!upstream.ok) {
      return res.status(502).json({ error: `Gemini follow-up failed (${upstream.status})` });
    }

    const data = await upstream.json();
    const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!answer) {
      return res.status(502).json({ error: 'Empty response from Gemini' });
    }

    return res.status(200).json({
      answer,
      modelUsed: modelName,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Unexpected follow-up error',
    });
  }
}
