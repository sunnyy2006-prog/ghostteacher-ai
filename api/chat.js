// GhostTeacher AI backend — Vercel serverless function.
// The Gemini API key lives ONLY in the GEMINI_API_KEY environment variable
// on the server. It is never sent to the browser.
//
// Speed notes:
// - Streaming: the answer is sent to the browser word-by-word as Gemini
//   generates it, so the student sees the reply start almost immediately
//   instead of waiting for the full answer.
// - thinkingLevel "minimal": Gemini 3.x models think before answering by
//   default; minimal thinking makes simple teaching answers much faster.
// - Short history + a hard timeout per model, so a busy free-tier model
//   can never hang the reply for minutes.

const LEVEL_GUIDE = {
  simple:
    'Explain like the student is 10 years old: simple Hinglish, one real-life example, short paragraphs.',
  exam:
    'Give an exam-ready answer: definition first, then key points, diagram described in words if useful, conclusion line.',
  interview:
    'Give an interview-level answer: crisp explanation, trade-offs, common follow-up questions with short answers.',
};

const MAX_TOKENS = { simple: 600, exam: 800, interview: 700 };
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
const UPSTREAM_TIMEOUT_MS = 30000;

function buildBody({ question, level, history }, withThinking) {
  const systemPrompt = [
    'You are GhostTeacher, a friendly AI teacher for Indian students.',
    'Always reply in Hinglish (Hindi written in Roman script, mixed with English technical terms).',
    'Use real-life examples. Be accurate; if unsure, say so honestly instead of guessing.',
    'Format with short paragraphs and bullet points using "- ". Keep answers under 170 words unless code is needed. Start answering immediately, be quick and to the point.',
    LEVEL_GUIDE[level] || LEVEL_GUIDE.simple,
  ].join(' ');

  const contents = [
    ...history.slice(-4).map((h) => ({
      role: h.from === 'user' ? 'user' : 'model',
      parts: [{ text: String(h.text || '').slice(0, 800) }],
    })),
    { role: 'user', parts: [{ text: question }] },
  ];

  const generationConfig = {
    temperature: 0.6,
    maxOutputTokens: MAX_TOKENS[level] || MAX_TOKENS.simple,
  };
  if (withThinking) {
    generationConfig.thinkingConfig = { thinkingLevel: 'minimal' };
  }

  return {
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents,
    generationConfig,
  };
}

async function callGemini({ apiKey, model, stream, body }) {
  const action = stream ? 'streamGenerateContent?alt=sse' : 'generateContent';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    return await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:${action}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      },
    );
  } finally {
    // For streaming the body is still being read after fetch resolves;
    // keep the abort timer alive until the caller finishes reading.
    if (!stream) clearTimeout(timer);
    else setTimeout(() => clearTimeout(timer), UPSTREAM_TIMEOUT_MS);
  }
}

function textFromChunk(data) {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  return parts
    .filter((p) => p && !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('');
}

async function streamAnswer(req, res, { apiKey, question, level, history }) {
  let lastStatus = 0;
  let lastError = '';

  for (const model of MODELS) {
    // First try with minimal thinking; if a model rejects that option
    // (HTTP 400), retry the same model without it before giving up.
    for (const withThinking of [true, false]) {
      let response;
      try {
        response = await callGemini({
          apiKey,
          model,
          stream: true,
          body: buildBody({ question, level, history }, withThinking),
        });
      } catch {
        lastStatus = 0;
        break; // timeout/network: try the next model
      }

      if (!response.ok || !response.body) {
        lastStatus = response.status;
        try {
          const errBody = await response.clone().json();
          lastError = String(errBody?.error?.message || '').slice(0, 300);
        } catch {
          lastError = '';
        }
        if (response.status === 400 && withThinking) continue;
        break; // busy/quota/model issue: try the next model immediately
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let sentAnything = false;

      const sendChunk = (text) => {
        if (!text) return;
        if (!sentAnything) {
          res.writeHead(200, {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-cache, no-transform',
            'X-Accel-Buffering': 'no',
          });
          sentAnything = true;
        }
        res.write(text);
      };

      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() || '';
          for (const event of events) {
            for (const line of event.split('\n')) {
              if (!line.startsWith('data:')) continue;
              const payload = line.slice(5).trim();
              if (!payload || payload === '[DONE]') continue;
              try {
                sendChunk(textFromChunk(JSON.parse(payload)));
              } catch {
                // ignore a malformed keep-alive chunk
              }
            }
          }
        }
        if (buffer.trim().startsWith('data:')) {
          try {
            sendChunk(textFromChunk(JSON.parse(buffer.trim().slice(5).trim())));
          } catch {
            // ignore trailing partial chunk
          }
        }
      } catch {
        // Stream cut midway: if some answer already reached the student,
        // end cleanly with what they have instead of erroring.
        if (sentAnything) {
          res.end();
          return true;
        }
        lastStatus = 0;
        break;
      }

      if (sentAnything) {
        res.end();
        return true;
      }
      // Empty stream: fall through to the next model.
      break;
    }
  }

  if (!res.headersSent) {
    res.status(502).json({
      error: 'AI service error',
      upstreamStatus: lastStatus,
      upstreamMessage: lastError,
    });
  }
  return false;
}

async function jsonAnswer(res, { apiKey, question, level, history }) {
  let lastStatus = 0;
  let lastError = '';

  for (const model of MODELS) {
    for (const withThinking of [true, false]) {
      let response;
      try {
        response = await callGemini({
          apiKey,
          model,
          stream: false,
          body: buildBody({ question, level, history }, withThinking),
        });
      } catch {
        lastStatus = 0;
        break;
      }
      if (response.ok) {
        const data = await response.json();
        const answer = textFromChunk(data);
        if (answer) return res.status(200).json({ answer });
        break;
      }
      lastStatus = response.status;
      try {
        const errBody = await response.clone().json();
        lastError = String(errBody?.error?.message || '').slice(0, 300);
      } catch {
        lastError = '';
      }
      if (response.status === 400 && withThinking) continue;
      break;
    }
  }

  return res.status(502).json({
    error: 'AI service error',
    upstreamStatus: lastStatus,
    upstreamMessage: lastError,
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'AI not configured' });
  }

  const { question, level = 'simple', history = [], stream = false } = req.body || {};
  if (!question || typeof question !== 'string' || question.length > 2000) {
    return res.status(400).json({ error: 'Invalid question' });
  }
  const safeHistory = Array.isArray(history) ? history : [];

  if (stream) {
    await streamAnswer(req, res, { apiKey, question, level, history: safeHistory });
    return;
  }
  return jsonAnswer(res, { apiKey, question, level, history: safeHistory });
}
