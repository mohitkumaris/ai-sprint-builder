# AI Sprint Builder Architecture

## Overview
AI Sprint Builder is a small monorepo with a Next.js frontend and FastAPI backend.

```text
frontend/  Next.js + TypeScript + Tailwind dashboard
backend/   FastAPI API, Pydantic schemas, OpenAI integration, mock fallback
docs/      Product and architecture notes
```

## Frontend
- Next.js App Router
- TypeScript models matching backend response shape
- Tailwind CSS for a polished hackathon-ready interface
- Single dashboard page with tabs: Brief, Architecture, Sprint, Repo, Execution
- Calls `POST /api/generate-sprint`
- Uses local fallback data if the backend is unavailable during demo rehearsal

## Backend
- FastAPI application in `backend/app/main.py`
- Pydantic request and response contracts in `backend/app/models.py`
- CORS configured for local frontend development
- Health route at `GET /api/health`
- Generation route at `POST /api/generate-sprint`

## AI Layer
The OpenAI service attempts strict JSON generation when `OPENAI_API_KEY` is present.

Safety behavior:
- Requests JSON object output
- Parses and validates the model response with Pydantic
- Falls back to deterministic mock data when no key is present
- Falls back to deterministic mock data if parsing, validation, or API calls fail

## Data
The MVP is intentionally stateless. A future version can add Postgres tables for saved sprint plans, user workspaces, and prompt history.

## Deployment Direction
MVP-friendly options:
- Frontend: Vercel
- Backend: Render, Railway, Fly.io, or any ASGI-compatible host
- Environment: `NEXT_PUBLIC_API_BASE_URL`, `OPENAI_API_KEY`, `OPENAI_MODEL`, `ALLOWED_ORIGINS`
