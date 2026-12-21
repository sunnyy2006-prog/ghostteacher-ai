// GhostTeacher AI backend — Vercel serverless function.
// The Gemini API key lives ONLY in the GEMINI_API_KEY environment variable
// on the server. It is never sent to the browser.

const LEVEL_GUIDE = {
  simple:
    'Explain like the student is 10 years old: simple Hinglish, one real-life example, short paragraphs.',
  exam:
    'Give an exam-ready answer: definition first, then key points, diagram described in words if useful, conclusion line.',
  interview:
    'Give an interview-level answer: crisp explanation, trade-offs, common follow-up questions with short answers.',
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'AI not configured' });
  }

  const { question, level = 'simple', history = [] } = req.body || {};
  if (!question || typeof question !== 'string' || question.length > 2000) {
    return res.status(400).json({ error: 'Invalid question' });
  }

  const systemPrompt = [
    'You are GhostTeacher, a friendly AI teacher for Indian students.',
    'Always reply in Hinglish (Hindi written in Roman script, mixed with English technical terms).',
    'Use real-life examples. Be accurate; if unsure, say so honestly instead of guessing.',
    'Format with short paragraphs and bullet points using "- ". Keep answers under 220 words unless code is needed. Be quick and to the point.',
    LEVEL_GUIDE[level] || LEVEL_GUIDE.simple,
  ].join(' ');

  const contents = [
    ...history.slice(-6).map((h) => ({
      role: h.from === 'user' ? 'user' : 'model',
      parts: [{ text: String(h.text || '').slice(0, 1500) }],
    })),
    { role: 'user', parts: [{ text: question }] },
  ];

  // Try models in order: a key may not have access to the newest model.
  const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
  let response = null;
  let lastStatus = 0;
  let lastError = '';

  // Two rounds: free-tier models often return 503 under high demand,
  // and a short wait + retry usually succeeds.
  for (let round = 0; round < 2 && !(response && response.ok); round++) {
    if (round > 0) await new Promise((r) => setTimeout(r, 3000));
    for (const model of MODELS) {
    try {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: { temperature: 0.6, maxOutputTokens: 800 },
          }),
        },
      );
      if (response.ok) break;
      lastStatus = response.status;
      try {
        const errBody = await response.clone().json();
        lastError = String(errBody?.error?.message || '').slice(0, 300);
      } catch {
        lastError = '';
      }
      // 400/403 usually means key problem — trying other models won't help,
      // but 404 (model not found) will. Continue either way; it's cheap.
    } catch {
      lastStatus = 0;
    }
    }
  }

  try {
    if (!response || !response.ok) {
      return res
        .status(502)
        .json({
          error: 'AI service error',
          upstreamStatus: lastStatus,
          upstreamMessage: lastError,
        });
    }

    const data = await response.json();
    const answer =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';

    if (!answer) {
      return res.status(502).json({ error: 'Empty AI answer' });
    }

    return res.status(200).json({ answer });
  } catch {
    return res.status(502).json({ error: 'AI service unreachable' });
  }
}
