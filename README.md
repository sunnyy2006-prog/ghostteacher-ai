# 👻 GhostTeacher AI

**Jo teacher class me nahi samjhata, wo yahan Hinglish me samjhayega.**

GhostTeacher AI is an AI-powered Hinglish learning assistant built for B.Tech
students. Ask a doubt in Hindi, Hinglish or English — like
*"bhai deadlock samjhao"* — and GhostTeacher explains it with a real-life
analogy, at the depth you choose: **Bacche jaisa samjhao** (super simple),
**Exam answer** (structured points), or **Interview level** (deep explanation
with follow-up thinking).

Built by **Sudhanshu Tomar**, B.Tech CSE (AI & ML) student, as a major project.

## ✨ Features

- **Hinglish doubt chat** — ask in Hindi / Hinglish / English; answers come
  with real-life analogies, not textbook copy-paste.
- **3 explanation levels** — *Bacche jaisa samjhao*, *Exam answer*, and
  *Interview level* for the same topic.
- **14 core B.Tech topics** — DSA (recursion, linked list, stack & queue,
  sorting), DBMS (normalization, SQL joins), OS (deadlock, paging),
  Computer Networks (TCP vs UDP, OSI model), ML (overfitting, gradient
  descent), JavaScript (closures & promises) and OOP pillars — each with
  analogy, exam points, interview notes and code where relevant.
- **Honest fallback** — if a topic is not in the library yet, GhostTeacher
  says so clearly and suggests related topics instead of making up an answer.
- **Quiz mode** — subject-wise MCQs (DSA, DBMS, OS, ML) with instant
  feedback and Hinglish explanations for every answer.
- **Bookmarks & doubt history** — save topics for revision; everything
  persists in `localStorage`, no login needed.
- **Voice output** — listen to any explanation using the browser's
  SpeechSynthesis API.

## 🛠 Tech Stack

| Layer    | Technology                                  |
| -------- | ------------------------------------------- |
| Frontend | React 18 + Vite                             |
| Styling  | Plain CSS (dark magical-classroom theme)    |
| Engine   | Keyword / NLP-style topic-matching engine   |
| Storage  | Browser `localStorage` (bookmarks, history) |
| Voice    | Web Speech API (`speechSynthesis`)          |

> **Honest note:** the doubt engine is a transparent, on-device
> topic-matching system over a curated knowledge base — it does not call a
> cloud LLM. That keeps it free, fast, offline-friendly and predictable,
> and it never hallucinates an answer it does not know.

## 🚀 How to Run

```bash
# 1. Clone the repo
git clone https://github.com/sunnyy2006-prog/ghostteacher-ai.git
cd ghostteacher-ai

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

To build for production:

```bash
npm run build     # output in dist/
npm run preview   # preview the production build
```

## 🏗 Architecture

```
ghostteacher-ai/
├── index.html              # Vite entry page
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx            # React entry point
    ├── App.jsx             # Chat UI, quiz, revision, matching engine
    ├── styles.css          # Dark magical-classroom theme
    └── data/
        ├── topics.js       # Knowledge base: 14 topics x 3 levels
        └── quiz.js         # MCQ bank: 4 subjects x 5 questions
```

**How a doubt is answered**

1. The student's question is lower-cased and scored against every topic's
   title and keyword list (`findTopic` in `src/App.jsx`).
2. The best-scoring topic wins; if nothing matches, an honest fallback
   message with topic suggestions is shown.
3. The answer is rendered at the selected level — analogy + simple
   explanation, exam points, or interview-depth notes — with a code snippet
   where relevant.
4. The doubt is saved to history, and the topic can be bookmarked for
   revision. Both persist in `localStorage`.

**Adding a new topic** is as simple as adding one object to
`src/data/topics.js` with `title`, `subject`, `keywords`, `analogy`,
`simple`, `exam`, `interview` and optional `code`.

## 📸 Screenshots

<!-- Add real screenshots here after running the app, e.g.:
![GhostTeacher chat](docs/screenshot-chat.png)
![Quiz mode](docs/screenshot-quiz.png)
-->

_Screenshots coming soon — run the app locally to see the dark
magical-classroom UI, floating ghost mascot, chat, quiz and revision tabs._

## 🔮 Future Scope

- Connect a real LLM API for open-ended questions beyond the library,
  keeping the curated engine as an offline fallback.
- Photo doubt solving: upload a question photo, extract text with OCR,
  then explain it.
- More subjects and topics (compiler design, TOC, engineering maths) and a
  bigger quiz bank with difficulty levels.
- Study streaks, daily revision reminders and spaced repetition for
  bookmarked topics.
- Hindi voice input (speech-to-text) so students can simply speak a doubt.
- User accounts with cloud sync of bookmarks, history and quiz scores.

## 👨‍💻 Author

**Sudhanshu Tomar** — B.Tech CSE (AI & ML), Lloyd Institute of Engineering
and Technology (expected 2028)

- GitHub: [github.com/sunnyy2006-prog](https://github.com/sunnyy2006-prog)
- Portfolio: [sudhanshu.engineer](https://www.sudhanshu.engineer)
- LinkedIn: [linkedin.com/in/sudhanshu-tomar-3b922b312](https://www.linkedin.com/in/sudhanshu-tomar-3b922b312)

## 📄 License

MIT — see [LICENSE](LICENSE).

## Deploy with AI backend (Vercel)

The chat calls a serverless function at `/api/chat` that talks to Google Gemini.
The API key stays on the server — it is never exposed to visitors.

1. Get a free Gemini API key: https://aistudio.google.com/apikey
2. Go to https://vercel.com/new and import this GitHub repository.
3. In **Environment Variables**, add `GEMINI_API_KEY` with your key.
4. Click **Deploy**. Vercel builds the Vite app and the `/api/chat` function together.

Without the key (or on static-only hosting), the app automatically falls back
to its built-in topic engine, so it never breaks.
