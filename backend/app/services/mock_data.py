from __future__ import annotations

from app.models import SprintResponse


def build_mock_sprint(idea: str) -> SprintResponse:
    normalized_idea = idea.strip().rstrip(".")
    return SprintResponse(
        product_summary=(
            f"{normalized_idea} is a focused MVP that helps creators turn fragmented channel data "
            "into weekly growth decisions, clear content experiments, and sponsor-ready insights."
        ),
        personas=[
            {
                "name": "Growth Creator",
                "segment": "YouTubers with 10k-250k subscribers",
                "needs": ["spot winning topics", "understand retention drops", "plan next uploads"],
            },
            {
                "name": "Creator Operator",
                "segment": "Editors, managers, and small creator teams",
                "needs": ["quick reporting", "repeatable sprint planning", "shareable recommendations"],
            },
        ],
        mvp_features=[
            {
                "name": "Idea-to-brief generator",
                "description": "Converts a product idea into personas, scope, and success metrics.",
                "priority": "must-have",
            },
            {
                "name": "Architecture planner",
                "description": "Produces a pragmatic technical plan with API and data boundaries.",
                "priority": "must-have",
            },
            {
                "name": "Sprint backlog builder",
                "description": "Breaks the MVP into epics, stories, tasks, owners, and estimates.",
                "priority": "must-have",
            },
            {
                "name": "Repo scaffold preview",
                "description": "Shows the expected project folders and responsibilities before coding starts.",
                "priority": "should-have",
            },
        ],
        architecture={
            "frontend": ["Next.js app router", "TypeScript UI components", "Tailwind responsive dashboard"],
            "backend": ["FastAPI JSON API", "Pydantic validation", "Provider-aware OpenAI/Azure service"],
            "database": ["MVP can start stateless", "Postgres-ready schema boundary for saved sprint plans"],
            "ai_layer": ["Strict JSON prompt", "Schema validation and retry", "Demo fallback when provider config fails"],
            "infra": ["Local-first demo", "Frontend on Vercel-ready config", "Backend on Render/Fly/Railway-ready ASGI app"],
        },
        apis=[
            {"method": "POST", "path": "/api/generate-sprint", "purpose": "Generate the complete sprint plan JSON."},
            {"method": "GET", "path": "/api/health", "purpose": "Return provider mode and backend health for demos."},
        ],
        sprint_backlog=[
            {
                "id": "EPIC-1",
                "title": "Polished idea generation flow",
                "stories": [
                    {
                        "id": "STORY-1.1",
                        "title": "Submit product idea and render structured plan",
                        "tasks": [
                            {"id": "TASK-1", "title": "Build prompt input and generate CTA", "owner": "Frontend Agent", "estimate_hours": 3},
                            {"id": "TASK-2", "title": "Implement FastAPI generation endpoint", "owner": "Backend Agent", "estimate_hours": 3},
                        ],
                    }
                ],
            },
            {
                "id": "EPIC-2",
                "title": "Demo-ready planning artifacts",
                "stories": [
                    {
                        "id": "STORY-2.1",
                        "title": "Show brief, architecture, sprint, repo, and execution tabs",
                        "tasks": [
                            {"id": "TASK-3", "title": "Create tabbed result dashboard", "owner": "Frontend Agent", "estimate_hours": 4},
                            {"id": "TASK-4", "title": "Validate model JSON and fallback safely", "owner": "QA Agent", "estimate_hours": 2},
                        ],
                    }
                ],
            },
        ],
        repo_structure=[
            {"path": "frontend/src/app/page.tsx", "purpose": "Landing dashboard and result tabs."},
            {"path": "frontend/src/components/SprintDashboard.tsx", "purpose": "Interactive client-side generation experience."},
            {"path": "backend/app/main.py", "purpose": "FastAPI app and route registration."},
            {"path": "backend/app/services/openai_service.py", "purpose": "OpenAI/Azure JSON generation with demo fallback."},
            {"path": "docs/", "purpose": "Hackathon brief and architecture notes."},
        ],
        execution_timeline=[
            {"day": "Step 1", "agent": "Product Agent", "focus": "Product scope", "deliverable": "MVP features and target users"},
            {"day": "Step 2", "agent": "Architect Agent", "focus": "Architecture planning", "deliverable": "Frontend/backend architecture, API planning, infrastructure plan"},
            {"day": "Step 3", "agent": "Backend Agent", "focus": "Backend implementation", "deliverable": "API scaffolding, service structure, data contracts"},
            {"day": "Step 4", "agent": "Frontend Agent", "focus": "Frontend implementation", "deliverable": "UI scaffolds, dashboard flows, user workflows"},
            {"day": "Step 5", "agent": "QA Agent", "focus": "MVP readiness", "deliverable": "Validation checks and go-live checklist"},
        ],
        source="demo",
    )
