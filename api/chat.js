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
    'Format with short paragraphs and bullet points using "- ". Keep answers under 350 words unless code is needed.',
    LEVEL_GUIDE[level] || LEVEL_GUIDE.simple,
  ].join(' ');

  const contents = [
    ...history.slice(-6).map((h) => ({
      role: h.from === 'user' ? 'user' : 'model',
      parts: [{ text: String(h.text || '').slice(0, 1500) }],
    })),
    { role: 'user', parts: [{ text: question }] },
  ];

  try {
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.6, maxOutputTokens: 1200 },
        }),
      },
    );

    if (!response.ok) {
      return res.status(502).json({ error: 'AI service error' });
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
