from __future__ import annotations

import logging
import os
import time

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi import Request
from fastapi.middleware.cors import CORSMiddleware
from starlette.responses import Response

from app.models import GenerateSprintRequest, HealthResponse, SprintResponse
from app.services.openai_service import generate_sprint_plan, get_provider_runtime

load_dotenv()
logger = logging.getLogger("ai_sprint_builder.api")
logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))

app = FastAPI(title="AI Sprint Builder API", version="0.2.0")

def _allowed_origins() -> list[str]:
    cors_origins = os.getenv("CORS_ORIGINS")
    allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000")
    configured_raw = cors_origins if cors_origins else allowed_origins
    configured = [origin.strip() for origin in configured_raw.split(",") if origin.strip()]
    local_defaults = ["http://localhost:3000", "http://127.0.0.1:3000"]
    merged = list(dict.fromkeys([*configured, *local_defaults]))
    return merged


app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins(),
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


@app.on_event("startup")
def log_registered_routes() -> None:
    for route in app.routes:
        path = getattr(route, "path", "")
        methods = sorted(getattr(route, "methods", []))
        if path:
            logger.info("registered_route path=%s methods=%s", path, ",".join(methods))


@app.middleware("http")
async def request_logging_middleware(request: Request, call_next) -> Response:
    start = time.perf_counter()
    logger.info("incoming_request method=%s path=%s", request.method, request.url.path)
    response = await call_next(request)
    duration_ms = (time.perf_counter() - start) * 1000
    logger.info(
        "completed_request method=%s path=%s status=%s duration_ms=%.2f",
        request.method,
        request.url.path,
        response.status_code,
        duration_ms,
    )
    return response


def _health_payload() -> HealthResponse:
    runtime = get_provider_runtime()
    logger.info(
        "health_check provider=%s mode=%s key_configured=%s model_or_deployment=%s",
        runtime.provider,
        runtime.mode,
        runtime.key_configured,
        runtime.model_or_deployment,
    )
    return HealthResponse(
        provider=runtime.provider,
        mode=runtime.mode,
        key_configured=runtime.key_configured,
        model_or_deployment=runtime.model_or_deployment,
    )


@app.get("/api/health", response_model=HealthResponse)
def health_api() -> HealthResponse:
    return _health_payload()


@app.get("/health", response_model=HealthResponse)
def health_compat() -> HealthResponse:
    return _health_payload()


def _generate_sprint(payload: GenerateSprintRequest) -> SprintResponse:
    runtime = get_provider_runtime()
    logger.info(
        "generate_sprint_request idea_len=%s provider=%s mode=%s",
        len(payload.idea),
        runtime.provider,
        runtime.mode,
    )
    return generate_sprint_plan(payload.idea)


@app.post("/api/generate-sprint", response_model=SprintResponse)
def generate_sprint_api(payload: GenerateSprintRequest) -> SprintResponse:
    return _generate_sprint(payload)


@app.post("/generate-sprint", response_model=SprintResponse)
def generate_sprint_compat(payload: GenerateSprintRequest) -> SprintResponse:
    return _generate_sprint(payload)
