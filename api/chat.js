// ConceptAI backend — Vercel serverless function.
// The Gemini API key lives ONLY in the GEMINI_API_KEY environment variable
// on the server. It is never sent to the browser.
//
// Speed notes:
// - Streaming: the answer is sent to the browser word-by-word as Gemini
//   generates it, so the student sees the reply start almost immediately
//   instead of waiting for the full answer.
// - thinkingLevel "low": Gemini 3.x models think before answering by
//   default; low thinking makes simple teaching answers much faster.
// - Staggered model race: the fast lite model starts first; if it has not
//   answered in 4 seconds (free-tier models often stall under high
//   demand), the backup model starts too and whichever answers first wins.
// - Short history + a hard timeout, so a busy model can never hang the
//   reply for minutes.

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
const UPSTREAM_TIMEOUT_MS = 25000;
const STAGGER_MS = 4000;

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

function buildBody({ question, level, history }, withThinking) {
  const systemPrompt = [
    'You are ConceptAI, a friendly Hinglish learning assistant for Indian students.',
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
    generationConfig.thinkingConfig = { thinkingLevel: 'low' };
  }

  return {
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents,
    generationConfig,
  };
}

// One upstream attempt. Resolves with { response, controller, timer } on
// HTTP success; rejects with { status, message } otherwise.
async function attempt({ apiKey, model, stream, body, controllers }) {
  const action = stream ? 'streamGenerateContent?alt=sse' : 'generateContent';
  const controller = new AbortController();
  controllers.push(controller);
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let response;
  try {
    response = await fetch(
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
  } catch {
    clearTimeout(timer);
    throw { status: 0, message: '' };
  }
  if (!response.ok || (stream && !response.body)) {
    clearTimeout(timer);
    let message = '';
    try {
      const errBody = await response.clone().json();
      message = String(errBody?.error?.message || '').slice(0, 300);
    } catch {
      message = '';
    }
    throw { status: response.status, message };
  }
  return { response, controller, timer };
}

// Race the models with a stagger so a stalled/busy lite model does not
// block the reply. Retries once after a short wait on high-demand (503),
// and once without the thinking option if a model rejects it (400).
async function acquire({ apiKey, stream, question, level, history }) {
  let withThinking = true;
  let busyRetries = 0;
  let lastError = { status: 0, message: '' };

  for (;;) {
    const body = buildBody({ question, level, history }, withThinking);
    const controllers = [];
    const errors = [];

    const launch = (model) =>
      attempt({ apiKey, model, stream, body, controllers }).catch((e) => {
        errors.push(e);
        throw e;
      });

    const first = launch(MODELS[0]);
    let winner = null;
    const firstOutcome = await Promise.race([
      first.then(
        (r) => ({ ok: true, result: r }),
        () => ({ ok: false }),
      ),
      delay(STAGGER_MS).then(() => ({ ok: false, pending: true })),
    ]);

    if (firstOutcome.ok) {
      winner = firstOutcome.result;
    } else {
      const second = launch(MODELS[1]);
      try {
        winner = await Promise.any([first, second]);
      } catch {
        winner = null;
      }
    }

    if (winner) {
      for (const c of controllers) {
        if (c !== winner.controller) c.abort();
      }
      return winner;
    }

    lastError = errors[errors.length - 1] || lastError;
    if (withThinking && errors.some((e) => e.status === 400)) {
      withThinking = false;
      continue;
    }
    if (busyRetries < 2 && errors.some((e) => e.status === 503 || e.status === 429)) {
      busyRetries += 1;
      await delay(busyRetries === 1 ? 2000 : 5000);
      continue;
    }
    throw lastError;
  }
}

function textFromChunk(data) {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  return parts
    .filter((p) => p && !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('');
}

async function streamAnswer(res, opts) {
  let acquired;
  try {
    acquired = await acquire({ ...opts, stream: true });
  } catch (e) {
    return res.status(502).json({
      error: 'AI service error',
      upstreamStatus: e?.status || 0,
      upstreamMessage: e?.message || '',
    });
  }

  const { response, timer } = acquired;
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

  const handleEvent = (event) => {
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
  };

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split('\n\n');
      buffer = events.pop() || '';
      for (const event of events) handleEvent(event);
    }
    if (buffer.trim()) handleEvent(buffer.trim());
  } catch {
    // Stream cut midway: if some answer already reached the student,
    // end cleanly with what they have instead of erroring.
  } finally {
    clearTimeout(timer);
  }

  if (sentAnything) {
    res.end();
    return;
  }
  return res.status(502).json({ error: 'Empty AI answer' });
}

async function jsonAnswer(res, opts) {
  let acquired;
  try {
    acquired = await acquire({ ...opts, stream: false });
  } catch (e) {
    return res.status(502).json({
      error: 'AI service error',
      upstreamStatus: e?.status || 0,
      upstreamMessage: e?.message || '',
    });
  }
  try {
    const data = await acquired.response.json();
    const answer = textFromChunk(data);
    if (answer) return res.status(200).json({ answer });
    return res.status(502).json({ error: 'Empty AI answer' });
  } catch {
    return res.status(502).json({ error: 'AI service unreachable' });
  } finally {
    clearTimeout(acquired.timer);
  }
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
  const opts = { apiKey, question, level, history: safeHistory };

  if (stream) return streamAnswer(res, opts);
  return jsonAnswer(res, opts);
}
