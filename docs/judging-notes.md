# Judging Notes

## Why this matters
- Solves a real bottleneck: idea-to-execution translation.
- Produces artifacts judges can inspect immediately.

## Technical Strength
- Clean split: Next.js frontend + FastAPI backend.
- Structured JSON generation with schema validation and retry.
- Multi-provider AI path: Azure OpenAI and OpenAI, plus deterministic demo fallback.

## Demo Reliability
- Agent-sequenced loading for clear storytelling.
- Backend health and provider visibility in UI.
- Graceful error handling when backend is down.
- Dockerized full-stack run for reproducibility.

## Scope Discipline
- Strict MVP with no auth, payments, or overengineering.
