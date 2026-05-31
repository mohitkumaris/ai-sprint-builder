# AI Sprint Builder

AI Sprint Builder converts a raw product idea into a hackathon-ready execution package: product brief, architecture, MVP scope, sprint backlog, repo scaffold preview, and execution workflow.

Built for the OpenAI x Outskill AI Builders Hackathon.

## Hackathon Problem Statement
Hackathon teams lose critical build time translating raw ideas into execution artifacts they can actually ship against.

## Solution
AI Sprint Builder takes one product idea and generates:
- Product brief
- Technical architecture
- MVP scope
- Sprint backlog
- Repo scaffold preview
- Execution workflow

The app stays demo-first and resilient through deterministic fallback mode.

## Architecture
- `frontend/`: Next.js + TypeScript + Tailwind
- `backend/`: FastAPI + OpenAI/Azure OpenAI provider routing + fallback generation
- `docs/`: product, architecture, deployment, and presentation assets

Runtime modes:
- `AI_PROVIDER=azure`: Azure OpenAI when fully configured
- `AI_PROVIDER=openai`: OpenAI when key is configured
- `AI_PROVIDER=demo`: deterministic fallback mode

Frontend API base URL:
- `NEXT_PUBLIC_API_BASE_URL` is used by the frontend for:
- `GET ${NEXT_PUBLIC_API_BASE_URL}/api/health`
- `POST ${NEXT_PUBLIC_API_BASE_URL}/api/generate-sprint`

## Backend Smoke Test

```bash
curl http://localhost:8000/api/health
```

```bash
curl -X POST http://localhost:8000/api/generate-sprint \
  -H "Content-Type: application/json" \
  -d '{"idea":"Build a YouTube analytics SaaS"}'
```

Run the full local smoke script:

```bash
cd backend
./scripts/smoke_test.sh
```

## How To Run

### Local Dev (without Docker)

Backend:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Frontend:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

### Local Full Stack (Docker)

```bash
docker compose up --build
```

- Frontend: `http://localhost:3000`
- Backend health: `http://localhost:8000/api/health`

## Demo Flow
1. Click `Try Demo Idea` and preload a seed idea.
2. Click `Generate` to show sequential AI agent execution.
3. Walk through tabs: Brief, Architecture, Sprint, Repo, Execution.
4. Show provider status chip:
- `Live Azure OpenAI` when Azure mode is live
- `Demo Mode` when fallback is active
5. Export markdown artifacts for handoff.

## Local Azure OpenAI Test
1. Copy `backend/.env.example` to `backend/.env`.
2. Set `AI_PROVIDER=azure`.
3. Set these values:
- `AZURE_OPENAI_ENDPOINT`
- `AZURE_OPENAI_API_KEY`
- `AZURE_OPENAI_DEPLOYMENT`
- `AZURE_OPENAI_API_VERSION`
4. Run backend:

```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

5. Call health:

```bash
curl http://localhost:8000/api/health
```

6. Run frontend and generate one sprint from the UI.

## Troubleshooting Local 404 on Port 8000
If `/api/health` or `/api/generate-sprint` returns `404 Not Found`, you may be hitting a different process on port `8000`.

Check what is running:

```bash
lsof -i :8000
```

Kill stale process:

```bash
kill -9 <PID>
```

Start the expected backend app from the `backend` folder:

```bash
uvicorn app.main:app --reload --port 8000
```

On backend startup, logs print all registered routes. Confirm these entries exist:
- `/api/health`
- `/health`
- `/api/generate-sprint`
- `/generate-sprint`

## Production Env Templates
- Backend: [backend/.env.production.example](/Users/mohitkumar/Documents/AILearning/CodexHackathon/ai-sprint-builder/backend/.env.production.example)
- Frontend: [frontend/.env.production.example](/Users/mohitkumar/Documents/AILearning/CodexHackathon/ai-sprint-builder/frontend/.env.production.example)

## Deployment Guide
See [docs/deployment.md](/Users/mohitkumar/Documents/AILearning/CodexHackathon/ai-sprint-builder/docs/deployment.md) for:
- Local Docker path
- Azure Container Apps backend path
- Vercel frontend path

## MVP Constraints
- No auth
- No database persistence
- No payments
- No team collaboration
- No overengineering

## Verification Commands

Backend tests:

```bash
cd backend
pytest
```

Frontend checks:

```bash
cd frontend
npm run typecheck
npm run build
```

## Production Readiness Checklist
1. Backend health responds at `/api/health` with Azure live mode:
```bash
curl https://<backend-domain>/api/health
```
2. Frontend badge shows `Live · Azure OpenAI`.
3. `Generate Sprint` succeeds from deployed frontend.
4. Markdown exports work:
- `Brief.md`
- `Architecture.md`
- `Sprint.md`
- `Repo.md`
- `All .md files` zip
