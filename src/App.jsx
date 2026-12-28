import { useEffect, useMemo, useRef, useState } from 'react';
import { TOPICS, SUBJECTS } from './data/topics.js';
import { QUIZZES } from './data/quiz.js';

// ---------------------------------------------------------------
// ConceptAI — Hinglish Learning Assistant
// Hinglish me B.Tech subjects samjhane wala AI learning assistant.
// Doubt matching ek transparent keyword/NLP-style engine se hoti
// hai (koi fake "cloud AI" claim nahi) — topic mile to teen level
// me jawab, na mile to imaandaar fallback + related topic chips.
// ---------------------------------------------------------------

const LEVELS = [
  { id: 'simple', label: 'Bacche jaisa samjhao', hint: 'Real-life example ke saath, bilkul simple' },
  { id: 'exam', label: 'Exam answer', hint: 'Definition, key points, conclusion' },
  { id: 'interview', label: 'Interview level', hint: 'Trade-offs aur follow-up questions' },
];

// localStorage helpers (bookmarks + history persist karne ke liye)
function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function loadMigrated(newKey, oldKey, fallback) {
  const current = load(newKey, null);
  if (current !== null) return current;
  return load(oldKey, fallback);
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full/blocked ho to app rukna nahi chahiye
  }
}

// Sawal ko topics se match karo: title/keyword jitna zyada match,
// utna zyada score. Sabse best topic return hota hai.
function findTopic(question) {
  const q = question.toLowerCase();
  let best = null;
  let bestScore = 0;
  for (const topic of TOPICS) {
    let score = 0;
    if (q.includes(topic.title.toLowerCase())) score += 5;
    for (const kw of topic.keywords) {
      if (q.includes(kw.toLowerCase())) score += kw.includes(' ') ? 4 : 2;
    }
    if (score > bestScore) {
      bestScore = score;
      best = topic;
    }
  }
  return bestScore > 0 ? best : null;
}

// Level ke hisaab se jawab ka text banao
function answerFor(topic, level) {
  if (level === 'exam') return topic.exam;
  if (level === 'interview') return topic.interview;
  return `${topic.analogy}\n\n${topic.simple}`;
}

// AI jawab ko sundar format me dikhao: **bold**, bullet points,
// headings aur code blocks samjho, baaki plain text.
function renderInline(text, keyPrefix) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={`${keyPrefix}-${i}`}>{part.slice(2, -2)}</strong>
    ) : (
      <span key={`${keyPrefix}-${i}`}>{part}</span>
    ),
  );
}

function RichText({ text }) {
  const blocks = String(text).split(/```/);
  return (
    <div className="rich">
      {blocks.map((block, bi) => {
        if (bi % 2 === 1) {
          return <pre key={bi}>{block.replace(/^[a-z]+\n/, '')}</pre>;
        }
        const lines = block.split('\n');
        const out = [];
        let bullets = [];
        const flush = (key) => {
          if (bullets.length) {
            out.push(
              <ul key={key}>
                {bullets.map((b, j) => (
                  <li key={j}>{renderInline(b, `${key}-${j}`)}</li>
                ))}
              </ul>,
            );
            bullets = [];
          }
        };
        lines.forEach((line, li) => {
          const t = line.trim();
          if (!t) return;
          if (/^[-•*]\s+/.test(t)) {
            bullets.push(t.replace(/^[-•*]\s+/, ''));
          } else if (/^#{1,3}\s+/.test(t)) {
            flush(`f${bi}-${li}`);
            out.push(<h4 key={li}>{renderInline(t.replace(/^#{1,3}\s+/, ''), li)}</h4>);
          } else {
            flush(`f${bi}-${li}`);
            out.push(<p key={li}>{renderInline(t, li)}</p>);
          }
        });
        flush(`end${bi}`);
        return <div key={bi}>{out}</div>;
      })}
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState('ask'); // ask | quiz | revision
  const [level, setLevel] = useState('simple');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      from: 'assistant',
      text: 'Namaste! Main **ConceptAI** hoon — aapka Hinglish learning assistant. B.Tech doubt, maths, science, history ya career, kuch bhi puchho; main real-life example ke saath samjhaunga. Neeche example topics bhi hain, ek tap karke try karo.',
    },
  ]);
  const [thinking, setThinking] = useState(false);
  const [bookmarks, setBookmarks] = useState(() => loadMigrated('conceptai-bookmarks', 'gt-bookmarks', []));
  const [history, setHistory] = useState(() => loadMigrated('conceptai-history', 'gt-history', []));
  const chatEndRef = useRef(null);
  const heroRef = useRef(null);

  // Hero par subtle 3D tilt + parallax (sirf pointer devices par;
  // reduced-motion users ke liye band).
  function handleHeroMove(e) {
    const el = heroRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--tilt-x', `${(-y * 7).toFixed(2)}deg`);
    el.style.setProperty('--tilt-y', `${(x * 9).toFixed(2)}deg`);
    el.style.setProperty('--par-x', `${(x * 26).toFixed(1)}px`);
    el.style.setProperty('--par-y', `${(y * 26).toFixed(1)}px`);
  }
  function resetHeroTilt() {
    const el = heroRef.current;
    if (!el) return;
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
    el.style.setProperty('--par-x', '0px');
    el.style.setProperty('--par-y', '0px');
  }

  const totalQuizQuestions = QUIZZES.reduce((n, q) => n + q.questions.length, 0);

  useEffect(() => save('conceptai-bookmarks', bookmarks), [bookmarks]);
  useEffect(() => save('conceptai-history', history), [history]);
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, tab]);

  // Voice output: jawab bol kar sunao (browser ki SpeechSynthesis API)
  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    // Markdown aur symbols hatao, warna voice ajeeb padhta hai
    const clean = (Array.isArray(text) ? text.join('. ') : String(text))
      .replace(/```[\s\S]*?```/g, ' code screen par dekho. ')
      .replace(/\*\*/g, '')
      .replace(/[#>*_`]/g, '')
      .replace(/^[-•]\s+/gm, '')
      .replace(/\n+/g, '. ')
      .replace(/\.\s*\./g, '.')
      .trim();
    // Hindi voice chuno agar mile, warna Indian English
    const voices = window.speechSynthesis.getVoices();
    const voice =
      voices.find((v) => v.lang === 'hi-IN') ||
      voices.find((v) => v.lang && v.lang.startsWith('hi')) ||
      voices.find((v) => v.lang === 'en-IN') ||
      null;
    // Lambe jawab ko chhote tukdon me bolo — beech me rukta nahi hai
    const chunks = clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [clean];
    for (const chunk of chunks) {
      const utter = new SpeechSynthesisUtterance(chunk.trim());
      utter.lang = voice ? voice.lang : 'hi-IN';
      if (voice) utter.voice = voice;
      utter.rate = 0.92;
      utter.pitch = 1.0;
      window.speechSynthesis.speak(utter);
    }
  }

  async function ask(question) {
    const q = question.trim();
    if (!q) return;
    const userMsg = { from: 'user', text: q };
    setInput('');
    setMessages((m) => [...m, userMsg]);
    setThinking(true);

    // Pehle backend AI se puchho (Vercel serverless /api/chat).
    // Agar backend na ho (local dev / static hosting), to neeche
    // built-in topic engine fallback chalega.
    // Free-tier AI kabhi-kabhi ek pal ke liye busy hota hai, isliye
    // fallback se pehle ek auto-retry 3 second baad karte hain.
    for (let attempt = 0; attempt < 2; attempt += 1) {
      if (attempt > 0) {
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
      try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 35000);
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          question: q,
          level,
          stream: true,
          history: messages.slice(-4).map((m) => ({
            from: m.from,
            text: String(m.text || m.body || '').slice(0, 800),
          })),
        }),
      });

      if (res.ok && res.body) {
        // Streaming reply: jawab shabd-shabd karke screen par aata hai,
        // poora jawab banne ka wait nahi karna padta.
        const streamId = `stream-${Date.now()}`;
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let answer = '';
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          if (!chunk) continue;
          if (!answer) {
            setThinking(false);
            setMessages((m) => [...m, { from: 'assistant', id: streamId, text: chunk }]);
          } else {
            setMessages((m) =>
              m.map((msg) =>
                msg.id === streamId ? { ...msg, text: msg.text + chunk } : msg,
              ),
            );
          }
          answer += chunk;
        }
        clearTimeout(timer);
        if (answer.trim()) {
          setThinking(false);
          return;
        }
        // Khali stream aaya to placeholder hata kar fallback chalao.
        setMessages((m) => m.filter((msg) => msg.id !== streamId));
      } else {
        clearTimeout(timer);
      }
      } catch {
        // backend unavailable / timeout — retry, phir fallback below
      }
    }

    const topic = findTopic(q);
    if (!topic) {
      // Imaandaar fallback: jo nahi jaante, wo saaf bolo
      setMessages((m) => [
        ...m,
        {
          from: 'assistant',
          text: 'AI abhi busy hai aur ye topic meri built-in library me bhi nahi hai — aur main guess karke galat jawab nahi dunga. Neeche diye topics me se koi chun lo, ya sawal dusre shabdon me puchho — jaise "deadlock", "normalization", "tcp udp".',
          suggestions: TOPICS.slice(0, 6),
        },
      ]);
      setThinking(false);
      return;
    }

    setMessages((m) => [
      ...m,
      {
        from: 'assistant',
        topicId: topic.id,
        title: `${topic.title} (${topic.subject})`,
        body: answerFor(topic, level),
        code: level === 'simple' ? null : topic.code,
      },
    ]);
    setHistory((h) =>
      [{ topicId: topic.id, title: topic.title, at: Date.now() }, ...h].slice(0, 30),
    );
    setThinking(false);
  }

  function toggleBookmark(topicId) {
    setBookmarks((b) =>
      b.includes(topicId) ? b.filter((id) => id !== topicId) : [...b, topicId],
    );
  }

  const bookmarkedTopics = useMemo(
    () => TOPICS.filter((t) => bookmarks.includes(t.id)),
    [bookmarks],
  );

  return (
    <div className="app">
      <div className="bg" aria-hidden="true">
        <div className="orb orb-a" />
        <div className="orb orb-b" />
        <div className="orb orb-c" />
        <div className="grid-overlay" />
      </div>

      <header className="topbar">
        <div className="brand">
          <span className="logo" aria-hidden="true">C</span>
          <span className="brand-text">
            <strong>ConceptAI</strong>
            <small>Hinglish Learning Assistant</small>
          </span>
        </div>
        <a
          className="topbar-link"
          href="https://github.com/sunnyy2006-prog/ghostteacher-ai"
          target="_blank"
          rel="noreferrer"
        >
          GitHub
        </a>
      </header>

      <section
        className="hero"
        ref={heroRef}
        onMouseMove={handleHeroMove}
        onMouseLeave={resetHeroTilt}
      >
        <div className="hero-copy">
          <p className="eyebrow">Hinglish me samjho, bina dare</p>
          <h1>
            ConceptAI
            <span className="hero-sub">Hinglish Learning Assistant</span>
          </h1>
          <p className="hero-lede">
            Jo concept class me clear nahi hua, wo yahan real-life example ke
            saath Hinglish me samjho — simple, exam-ready, ya interview level par.
          </p>
          <div className="levels" role="tablist" aria-label="Explanation level">
            {LEVELS.map((l) => (
              <button
                key={l.id}
                role="tab"
                aria-selected={level === l.id}
                className={level === l.id ? 'level active' : 'level'}
                onClick={() => setLevel(l.id)}
              >
                <span className="level-label">{l.label}</span>
                <span className="level-hint">{l.hint}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="hero-card" aria-label="ConceptAI me kya-kya hai">
          <div className="hero-card-head">
            <span className="logo small" aria-hidden="true">C</span>
            <div>
              <strong>Ek doubt, teen depth</strong>
              <small>Level upar se chuno, jawab usi style me milega</small>
            </div>
          </div>
          <ul className="hero-features">
            <li><span>AI doubt chat</span><small>Hindi / Hinglish / English — jaise bolo, waise puchho</small></li>
            <li><span>Built-in topic library</span><small>{TOPICS.length} curated topics — AI busy ho to bhi jawab milega</small></li>
            <li><span>Quiz mode</span><small>{QUIZZES.length} subjects, {totalQuizQuestions} MCQs, turant feedback</small></li>
            <li><span>Voice + revision</span><small>Jawab suno, bookmark karo, history se revise karo</small></li>
          </ul>
          <div className="hero-stats">
            <div><strong>{TOPICS.length}</strong><small>Topics</small></div>
            <div><strong>{SUBJECTS.length}</strong><small>Subjects</small></div>
            <div><strong>{totalQuizQuestions}</strong><small>Quiz MCQs</small></div>
            <div><strong>{bookmarks.length}</strong><small>Bookmarked</small></div>
          </div>
        </div>
      </section>

      <nav className="tabs">
        <button className={tab === 'ask' ? 'active' : ''} onClick={() => setTab('ask')}>
          Doubt Puchho
        </button>
        <button className={tab === 'quiz' ? 'active' : ''} onClick={() => setTab('quiz')}>
          Quiz
        </button>
        <button
          className={tab === 'revision' ? 'active' : ''}
          onClick={() => setTab('revision')}
        >
          Revision ({bookmarks.length})
        </button>
      </nav>

      {tab === 'ask' && (
        <main>
          <section className="subjects">
            {SUBJECTS.map((s) => (
              <span key={s} className="chip-static">{s}</span>
            ))}
          </section>

          <section className="chat">
            {messages.map((msg, i) => (
              <div key={i} className={`bubble ${msg.from}`}>
                {msg.title && <h3>{msg.title}</h3>}
                {msg.text && (msg.from === 'assistant' ? <RichText text={msg.text} /> : <p>{msg.text}</p>)}
                {Array.isArray(msg.body) ? (
                  <ul>
                    {msg.body.map((point, j) => (
                      <li key={j}>{point}</li>
                    ))}
                  </ul>
                ) : (
                  msg.body &&
                  msg.body.split('\n\n').map((para, j) => <p key={j}>{para}</p>)
                )}
                {msg.code && <pre>{msg.code}</pre>}
                {msg.suggestions && (
                  <div className="chips">
                    {msg.suggestions.map((t) => (
                      <button key={t.id} onClick={() => ask(t.title)}>
                        {t.title}
                      </button>
                    ))}
                  </div>
                )}
                {msg.from === 'assistant' && msg.text && (
                  <div className="actions">
                    <button onClick={() => speak(msg.text.replace(/\*\*/g, ''))}>Suno</button>
                    <button onClick={() => navigator.clipboard?.writeText(msg.text)}>Copy</button>
                  </div>
                )}
                {msg.topicId && (
                  <div className="actions">
                    <button onClick={() => speak(msg.body)}>Suno</button>
                    <button onClick={() => toggleBookmark(msg.topicId)}>
                      {bookmarks.includes(msg.topicId) ? '★ Saved' : '☆ Bookmark'}
                    </button>
                  </div>
                )}
              </div>
            ))}
            {thinking && (
              <div className="bubble assistant thinking" aria-live="polite">
                <span className="dot" /><span className="dot" /><span className="dot" />
                <span className="thinking-text">ConceptAI soch raha hai…</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </section>

          <form
            className="askbar"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Apna doubt likho — jaise: deadlock samjhao"
              aria-label="Apna doubt likho"
            />
            <button type="submit" disabled={thinking || !input.trim()}>
              {thinking ? '…' : 'Puchho'}
            </button>
          </form>

          <div className="chips">
            {TOPICS.slice(0, 8).map((t) => (
              <button key={t.id} onClick={() => ask(t.title)}>
                {t.title}
              </button>
            ))}
          </div>
        </main>
      )}

      {tab === 'quiz' && <Quiz />}
      {tab === 'revision' && (
        <Revision
          bookmarkedTopics={bookmarkedTopics}
          history={history}
          onAsk={(title) => {
            setTab('ask');
            ask(title);
          }}
          onRemove={toggleBookmark}
        />
      )}

      <footer>
        <p>
          Built by <strong>Sudhanshu Tomar</strong> ·{' '}
          <a href="https://github.com/sunnyy2006-prog/ghostteacher-ai" target="_blank" rel="noreferrer">GitHub</a>
          {' · '}
          <a href="https://www.sudhanshu.engineer" target="_blank" rel="noreferrer">Portfolio</a>
        </p>
        <p>Exam se pehle jawab apne notes se zaroor verify kar lena.</p>
      </footer>
    </div>
  );
}

// ---------------------------------------------------------------
// Quiz mode: subject chuno, MCQ jawab do, turant feedback pao
// ---------------------------------------------------------------
function Quiz() {
  const [subject, setSubject] = useState(QUIZZES[0].subject);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const quiz = QUIZZES.find((q) => q.subject === subject);
  const question = quiz.questions[index];

  function reset(nextSubject) {
    setSubject(nextSubject);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  }

  function pick(optionIndex) {
    if (picked !== null) return; // ek baar jawab diya to badal nahi sakte
    setPicked(optionIndex);
    if (optionIndex === question.answer) setScore((s) => s + 1);
  }

  function next() {
    if (index + 1 >= quiz.questions.length) {
      setFinished(true);
    } else {
      setIndex(index + 1);
      setPicked(null);
    }
  }

  return (
    <main className="quiz">
      <div className="chips">
        {QUIZZES.map((q) => (
          <button
            key={q.subject}
            className={subject === q.subject ? 'active-chip' : ''}
            onClick={() => reset(q.subject)}
          >
            {q.subject}
          </button>
        ))}
      </div>

      {finished ? (
        <div className="card center">
          <h2>
            Score: {score} / {quiz.questions.length}
          </h2>
          <p>
            {score === quiz.questions.length
              ? 'Full marks! Concept bilkul clear hai.'
              : score >= quiz.questions.length / 2
                ? 'Badhiaya hai, thodi aur practice kar lo.'
                : 'Koi baat nahi, topics dobara padh kar phir try karo.'}
          </p>
          <button className="primary" onClick={() => reset(subject)}>
            Dobara khelo
          </button>
        </div>
      ) : (
        <div className="card">
          <p className="muted">
            {subject} • Sawal {index + 1} / {quiz.questions.length} • Score {score}
          </p>
          <h2>{question.question}</h2>
          <div className="options">
            {question.options.map((opt, i) => {
              let cls = 'option';
              if (picked !== null && i === question.answer) cls += ' correct';
              else if (picked === i) cls += ' wrong';
              return (
                <button key={i} className={cls} onClick={() => pick(i)}>
                  {opt}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <>
              <p className="explanation">
                {picked === question.answer ? 'Sahi jawab! ' : 'Galat. '}
                {question.explanation}
              </p>
              <button className="primary" onClick={next}>
                {index + 1 >= quiz.questions.length ? 'Result dekho' : 'Agla sawal'}
              </button>
            </>
          )}
        </div>
      )}
    </main>
  );
}

// ---------------------------------------------------------------
// Revision: bookmarked topics + doubt history
// ---------------------------------------------------------------
function Revision({ bookmarkedTopics, history, onAsk, onRemove }) {
  return (
    <main>
      <h2>Bookmarked Topics</h2>
      {bookmarkedTopics.length === 0 ? (
        <p className="muted">
          Abhi kuch bookmark nahi hai. Doubt ke jawab par ☆ Bookmark dabao, topic yahan
          revision ke liye save ho jayega.
        </p>
      ) : (
        bookmarkedTopics.map((t) => (
          <div key={t.id} className="card row">
            <div>
              <strong>{t.title}</strong>
              <p className="muted">{t.subject}</p>
            </div>
            <div className="actions">
              <button onClick={() => onAsk(t.title)}>Padho</button>
              <button onClick={() => onRemove(t.id)}>Hatao</button>
            </div>
          </div>
        ))
      )}

      <h2>Doubt History</h2>
      {history.length === 0 ? (
        <p className="muted">Abhi koi doubt nahi puchha hai.</p>
      ) : (
        <ul className="history">
          {history.map((h, i) => (
            <li key={i}>
              <button className="linklike" onClick={() => onAsk(h.title)}>
                {h.title}
              </button>
              <span className="muted">
                {' '}
                — {new Date(h.at).toLocaleString('en-IN')}
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
