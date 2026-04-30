# EvalSnap — Full Product Documentation

Generated: 2026-04-30

---

## Product Idea

**NAME:** EvalSnap  
**TAGLINE:** Paste your AI app's prompt, get runnable evals in 60 seconds.  
**TARGET_USER:** Indie developers and non-technical vibe-coders who have shipped a small AI-powered web app (using Cursor, Lovable, or Claude) and now need to know if their prompts still work after each change — but have no testing background.  
**CORE_PROBLEM:** Vibe-coders ship AI features rapidly but have zero regression safety net. When they tweak a system prompt, they have no way to know if it broke something until a user complains. Enterprise eval tools (Langfuse, Braintrust, Galileo) require LangChain knowledge or a data-science team. There is no 60-second path from "here is my prompt" to "here are 10 runnable test cases with pass/fail."

**FEATURES:**
1. Prompt ingestion + auto-case generator — paste your system prompt and 2-3 example input/output pairs; the app uses an LLM to generate 10 diverse test cases with expected outputs and a simple pass/fail assertion per case.
2. One-click eval runner — stored cases run against any OpenAI-compatible endpoint on demand; results show a simple green/red dashboard per case with a diff view when an output changes.
3. Regression diff alerts — when you update your prompt, EvalSnap auto-reruns your suite and emails you a before/after comparison showing which cases regressed or improved.

**TECH_STACK:** Next.js (App Router) + Tailwind + shadcn/ui (frontend) — FastAPI + SQLite via SQLAlchemy (backend) — OpenAI API — Resend for email alerts

**WHY_NOW:** Vibe-coding crossed the mainstream threshold this month: Lovable shipped iOS/Android, Cursor Camp hit 790 HN points, and Google/Kaggle announced a June 2026 AI-agents intensive. The cohort of non-technical builders who shipped AI apps in a weekend is now large enough to be a real market — and they are hitting the "my prompt broke silently" pain point for the first time. Meanwhile, Product Hunt's #1 product today (Plurai) and HN's trending Show HN both validate that eval tooling is the hot unsolved layer in the AI stack.

**MARKET_SIGNAL:** LangChain's 2026 State of AI Agents report shows 57% of orgs have agents in production with quality as the #1 barrier (32%). The agent-evals market is growing from $7.8B to $52B by 2030.

---

## Final Backend Plan

**TECH:** Python 3.11, FastAPI, SQLite (SQLAlchemy), OpenAI SDK  
**DEPLOYMENT:** Railway (Procfile + requirements.txt)  
**AUTH:** API key via X-API-Key header, SHA-256 hash stored in DB

### Data Model

**projects** — id (PK), name, created_at  
**api_keys** — id (PK), project_id (FK), key_hash (SHA-256), label, created_at  
**evals** — id (PK), project_id (FK), name, description, created_at  
**test_cases** — id (PK), eval_id (FK), input, expected, created_at  
**eval_runs** — id (PK), eval_id (FK), model, status ("pending"|"running"|"completed"|"failed"), triggered_by ("manual"|"api"), pass_rate, started_at, completed_at, created_at  
**run_results** — id (PK), run_id (FK), test_case_id (FK), actual, passed, score, diff, created_at  
**alert_subscriptions** — id (PK), project_id (FK), email, threshold (default 0.05), created_at

### API Endpoints

```
POST   /projects
GET    /projects
GET    /projects/{id}
POST   /projects/{id}/api-keys
DELETE /projects/{id}/api-keys/{key_id}
POST   /projects/{id}/evals
GET    /projects/{id}/evals
GET    /evals/{eval_id}
POST   /evals/{eval_id}/test-cases
GET    /evals/{eval_id}/test-cases
PUT    /test-cases/{id}
DELETE /test-cases/{id}
POST   /evals/{eval_id}/runs
GET    /evals/{eval_id}/runs
GET    /runs/{run_id}
GET    /runs/{run_id}/results
POST   /projects/{id}/alert-subscriptions
DELETE /alert-subscriptions/{id}
```

### File Tree

```
backend/
  main.py              # FastAPI app, CORS middleware, router registration
  database.py          # SQLAlchemy engine, WAL mode, get_db() dependency
  models.py            # ORM table definitions
  schemas.py           # Pydantic v2 request/response schemas
  auth.py              # API key extraction and SHA-256 verification
  routers/
    projects.py        # /projects and /api-keys endpoints
    evals.py           # /evals and /test-cases endpoints
    runs.py            # /runs endpoints, trigger eval execution
    alerts.py          # /alert-subscriptions endpoints
  services/
    eval_runner.py     # Orchestrates run: calls LLM, scores, writes results, sends alerts
    llm_service.py     # openai.AsyncOpenAI wrapper
    scoring_service.py # passed bool + similarity score
    diff_service.py    # difflib.unified_diff (stdlib, no pip dep)
    email_service.py   # Resend REST API for regression alert emails
  requirements.txt
  Procfile
  .env.example
```

### Requirements

```
fastapi>=0.111.0,<0.112.0
uvicorn[standard]>=0.29.0,<0.31.0
sqlalchemy>=2.0.0,<3.0.0
pydantic>=2.0.0,<3.0.0
pydantic-settings>=2.0.0,<3.0.0
openai>=1.30.0,<2.0.0
httpx>=0.27.0,<1.0.0
resend>=1.0.0,<3.0.0
python-dotenv>=1.0.0,<2.0.0
```

### Key Implementation Notes

1. SHA-256 hashing via `hashlib.sha256(raw_key.encode()).hexdigest()` — no passlib
2. `difflib` from Python stdlib — no pip install needed
3. CORS middleware added in `main.py` with `CORS_ORIGINS` from env
4. Regression detection: after run completes, compare `pass_rate` to previous run; email if delta >= `threshold`
5. SQLite WAL mode enabled via pragma on engine connect
6. Per-project `asyncio.Lock` to serialize concurrent runs
7. Eval runs use `asyncio.gather()` with `Semaphore(5)` for LLM call concurrency

---

## Final Frontend Plan

**TECH:** Next.js 14 App Router, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query v5, Zustand

### Pages

- `/` → redirect to `/projects`
- `/projects` → ProjectListPage: grid of project cards
- `/projects/[id]` → ProjectDetailPage: tabbed (Cases | Runs | Settings)
- `/projects/[id]/runs/[run_id]` → RunDetailPage: diff viewer + stats

### Component Tree

```
app/
  layout.tsx
  page.tsx (redirect)
  projects/
    page.tsx
    [id]/
      page.tsx
      runs/[run_id]/page.tsx

components/
  projects/    ProjectCard, NewSuitePanel
  cases/       CaseTable, GenerateCasesButton
  runs/        RunHistory, RunStats, RunDetailView, DiffViewer
  ui/          (shadcn CLI managed)

hooks/         useProjects, useProject, useCases, useGenerateCases,
               useRuns, useRunDetail, useRunEvals
lib/           constants.ts, queryClient.ts, utils.ts
store/         uiStore.ts (Zustand)
```

### API Path Constants (lib/constants.ts)

```typescript
export const API = {
  projects:      '/api/projects',
  project:       (id: string) => `/api/projects/${id}`,
  cases:         (id: string) => `/api/projects/${id}/cases`,
  generateCases: (id: string) => `/api/projects/${id}/cases/generate`,
  runs:          (id: string) => `/api/projects/${id}/runs`,
  runDetail:     (id: string, runId: string) => `/api/projects/${id}/runs/${runId}`,
} as const;
```

### Dependencies

```json
{
  "next": "14.2.x",
  "react": "^18.3.0",
  "react-dom": "^18.3.0",
  "typescript": "^5.4.0",
  "@tanstack/react-query": "^5.40.0",
  "@tanstack/react-query-devtools": "^5.40.0",
  "zustand": "^4.5.0",
  "tailwindcss": "^3.4.0",
  "class-variance-authority": "^0.7.0",
  "clsx": "^2.1.0",
  "tailwind-merge": "^2.3.0",
  "lucide-react": "^0.400.0",
  "react-diff-viewer-continued": "^3.4.0"
}
```

### Key Implementation Notes

1. All interactive components must have `'use client'` directive
2. API paths come from `lib/constants.ts` — never hardcoded strings in hooks
3. `useGenerateCases` → `POST /api/projects/{id}/cases/generate` (TanStack `useMutation`)
4. `useRunEvals` → `POST /api/projects/{id}/runs` (TanStack `useMutation`)
5. `DiffViewer` data comes inline from run detail endpoint (no separate /diff endpoint)
6. `RunHistory` merges RunSummaryCard + RunHistoryTimeline into one component
7. `RunStats` merges ResultBadge + PassRateBar into one component
8. `NewSuitePanel` includes `owner_email` field for regression alert subscriptions
9. shadcn components installed via CLI (manage @radix-ui/* deps automatically)
10. QueryClient with `staleTime: 30_000`, wrapped in `'use client'` Providers component

---

## Validator Corrections Applied

- Removed `passlib` from BE deps (not needed for SHA-256 API key hashing)
- Fixed `resend` version to `>=1.0.0,<3.0.0` (2.3.0 doesn't exist)
- Documented `difflib` as Python stdlib (no pip install)
- Clarified `httpx` usage
- Added CORS middleware explicitly to `main.py`
- Added regression detection logic in `eval_runner.py`
- Removed individual `@radix-ui/*` packages from FE deps (shadcn CLI manages them)
- Added `'use client'` directive notes for all interactive components
- Fixed FE hook URLs to match exact BE paths
- Added `lib/constants.ts` with all API path constants
- Merged `RunSummaryCard` + `RunHistoryTimeline` → `RunHistory`
- Merged `ResultBadge` + `PassRateBar` → `RunStats`
- Added `owner_email` field to `NewSuitePanel`
- Resolved DiffViewer: data comes inline from run detail endpoint
