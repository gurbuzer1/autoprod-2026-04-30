# EvalSnap

**Paste your AI app's prompt, get runnable evals in 60 seconds.**

EvalSnap is a lightweight, no-code eval builder for indie developers and vibe-coders who have shipped an AI-powered app and need prompt regression testing — without the complexity of enterprise tools like Langfuse or Braintrust.

---

## Target User

Indie developers and non-technical vibe-coders who built an AI app using Cursor, Lovable, or Claude Code and now need to know if their prompts still work after each change.

## Core Problem

When you tweak a system prompt, you have no way to know if it broke something until a user complains. Enterprise eval tools require LangChain knowledge or a data-science team. There is no 60-second path from "here is my prompt" to "here are 10 runnable test cases with pass/fail."

---

## MVP Features

1. **Prompt ingestion + auto-case generator** — Paste your system prompt and optional example pairs; EvalSnap uses an LLM to generate 10 diverse test cases (edge cases, adversarial inputs, happy paths) with expected outputs and pass/fail assertions.

2. **One-click eval runner** — Stored cases run against any OpenAI-compatible endpoint. Results display as a green/red dashboard per case with a diff view when output changes.

3. **Regression diff alerts** — When you update your prompt, EvalSnap auto-reruns your suite and emails you a before/after comparison showing which cases regressed or improved.

---

## Tech Stack

| Layer     | Technology                                          |
|-----------|-----------------------------------------------------|
| Frontend  | Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Zustand |
| Backend   | FastAPI, SQLAlchemy, SQLite, Python 3.11            |
| LLM       | OpenAI API (GPT-4o for case generation, GPT-4o-mini for judging) |
| Email     | Resend API                                          |
| Deploy    | Railway (backend), Vercel (frontend)               |

---

## How to Run

### Prerequisites
- Python 3.11+
- Node.js 18+
- OpenAI API key
- Resend API key (for email alerts)

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # fill in OPENAI_API_KEY, RESEND_API_KEY
uvicorn main:app --reload --port 8000
```

API docs available at `http://localhost:8000/docs`

### Frontend

```bash
cd frontend
npm install
npx shadcn@latest init    # follow prompts (use defaults)
npx shadcn@latest add button card sheet tabs table badge progress input textarea select
npm run dev
```

App available at `http://localhost:3000`

### Environment Variables

**Backend (`.env`)**
```
OPENAI_API_KEY=sk-...
RESEND_API_KEY=re_...
DATABASE_URL=sqlite:///./evalsnap.db
CORS_ORIGINS=http://localhost:3000
SECRET_SALT=change-me-in-production
```

**Frontend (`.env.local`)**
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## Project Structure

```
autoprod-2026-04-30/
├── backend/          # FastAPI + SQLite API server
├── frontend/         # Next.js 14 web app
├── PRODUCT.md        # Full idea + plans documentation
├── .autoprod         # Auto-generation marker
└── README.md
```

---

*Auto-generated on 2026-04-30 by the autoprod pipeline.*
