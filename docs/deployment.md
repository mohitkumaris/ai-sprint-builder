# Deployment Guide

## Goal
Deploy AI Sprint Builder with:
- Frontend on Vercel
- Backend on Azure Container Apps
- AI provider set to Azure OpenAI

## Required Environment Variables

Backend:
- `AI_PROVIDER=azure`
- `AZURE_OPENAI_ENDPOINT`
- `AZURE_OPENAI_API_KEY`
- `AZURE_OPENAI_DEPLOYMENT`
- `AZURE_OPENAI_API_VERSION`
- `CORS_ORIGINS=https://<vercel-frontend-domain>`

Frontend:
- `NEXT_PUBLIC_API_BASE_URL=https://<backend-container-app-domain>`

## Azure Container Apps (Backend)

1. Build backend image from `backend/Dockerfile`.
2. Push image to Azure Container Registry.
3. Create/update Container App for backend with ingress enabled (HTTPS).
4. Set backend environment variables listed above.
5. Deploy and capture backend URL.

Health checks:

```bash
curl https://<backend-container-app-domain>/api/health
curl -X POST https://<backend-container-app-domain>/api/generate-sprint \
  -H "Content-Type: application/json" \
  -d '{"idea":"Build a YouTube analytics SaaS"}'
```

Expected health shape:
- `provider: "azure"`
- `mode: "live"` (when Azure config is valid)
- `key_configured: true`

## Vercel (Frontend)

1. Import the `frontend/` project into Vercel.
2. Set `NEXT_PUBLIC_API_BASE_URL` to the backend HTTPS URL.
3. Deploy.
4. Open the app and verify provider badge and generation flow.

## Local Docker Path (Optional)

```bash
docker compose up --build
```

Local checks:
- Frontend: `http://localhost:3000`
- Backend health: `http://localhost:8000/api/health`

## Production Checklist

1. Backend `/api/health` returns `200` and reports Azure live mode.
2. Frontend badge shows `Live · Azure OpenAI`.
3. `Generate Sprint` succeeds end-to-end from frontend UI.
4. Individual markdown downloads work: `Brief.md`, `Architecture.md`, `Sprint.md`, `Repo.md`.
5. Combined export works: `All .md files` zip contains all four files.

## Notes
- Backend supports `CORS_ORIGINS` (preferred) and `ALLOWED_ORIGINS` (backward-compatible).
- If Azure config is missing/invalid, backend safely falls back to deterministic demo mode.
