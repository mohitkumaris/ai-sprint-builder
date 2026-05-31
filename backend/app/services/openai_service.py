from __future__ import annotations

import json
import logging
import os
from dataclasses import dataclass
from typing import Any, Callable, Literal

from openai import AzureOpenAI, OpenAI

from app.models import SprintResponse
from app.services.mock_data import build_mock_sprint

Provider = Literal["azure", "openai", "demo"]
logger = logging.getLogger("ai_sprint_builder.service")

SYSTEM_PROMPT = """You are AI Sprint Builder, an expert hackathon product, architecture, and sprint planning agent.
You MUST return ONLY strict JSON with this exact object schema:
{
  "product_summary": string,
  "personas": [{"name": string, "segment": string, "needs": string[]}],
  "mvp_features": [{"name": string, "description": string, "priority": "must-have" | "should-have" | "could-have"}],
  "architecture": {
    "frontend": string[],
    "backend": string[],
    "database": string[],
    "ai_layer": string[],
    "infra": string[]
  },
  "apis": [{"method": string, "path": string, "purpose": string}],
  "sprint_backlog": [{
    "id": string,
    "title": string,
    "stories": [{
      "id": string,
      "title": string,
      "tasks": [{"id": string, "title": string, "owner": string, "estimate_hours": number}]
    }]
  }],
  "repo_structure": [{"path": string, "purpose": string}],
  "execution_timeline": [{"day": string, "agent": string, "focus": string, "deliverable": string}]
}
Constraints:
- Keep this MVP-sized, production-minded, and hackathon-demo-ready.
- Include exactly these AI agents in execution_timeline across the plan: Product Agent, Architect Agent, Backend Agent, Frontend Agent, QA Agent.
- No auth, payments, team collaboration, or complex deployment automation.
- Do not output markdown, comments, prose wrappers, or code fences.
"""


@dataclass
class ProviderRuntime:
    provider: Provider
    mode: Literal["live", "fallback"]
    key_configured: bool
    model_or_deployment: str


def _normalize_provider(raw: str | None) -> Provider:
    value = (raw or "demo").strip().lower()
    if value in {"azure", "openai", "demo"}:
        return value
    return "demo"


def _extract_json(content: str) -> dict[str, Any]:
    try:
        return json.loads(content)
    except json.JSONDecodeError:
        start = content.find("{")
        end = content.rfind("}")
        if start == -1 or end == -1 or end <= start:
            raise
        return json.loads(content[start : end + 1])


def _validate_output(payload: dict[str, Any], source: Provider) -> SprintResponse:
    return SprintResponse.model_validate({**payload, "source": source})


def _provider_runtime() -> ProviderRuntime:
    provider = _normalize_provider(os.getenv("AI_PROVIDER", "demo"))

    if provider == "openai":
        model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        key_ok = bool(os.getenv("OPENAI_API_KEY"))
        return ProviderRuntime(
            provider="openai",
            mode="live" if key_ok else "fallback",
            key_configured=key_ok,
            model_or_deployment=model,
        )

    if provider == "azure":
        deployment = os.getenv("AZURE_OPENAI_DEPLOYMENT", "unset")
        endpoint = os.getenv("AZURE_OPENAI_ENDPOINT")
        key = os.getenv("AZURE_OPENAI_API_KEY")
        version = os.getenv("AZURE_OPENAI_API_VERSION")
        live_ready = all([endpoint, key, deployment and deployment != "unset", version])
        return ProviderRuntime(
            provider="azure",
            mode="live" if live_ready else "fallback",
            key_configured=bool(key),
            model_or_deployment=deployment,
        )

    return ProviderRuntime(
        provider="demo",
        mode="fallback",
        key_configured=False,
        model_or_deployment="deterministic-demo",
    )


def get_provider_runtime() -> ProviderRuntime:
    return _provider_runtime()


def _call_openai(idea: str, model: str) -> dict[str, Any]:
    logger.info("provider_execution_start provider=openai model=%s", model)
    client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    response = client.chat.completions.create(
        model=model,
        temperature=0.2,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Product idea: {idea}"},
        ],
    )
    content = response.choices[0].message.content or "{}"
    return _extract_json(content)


def _call_azure(idea: str, deployment: str) -> dict[str, Any]:
    logger.info("provider_execution_start provider=azure deployment=%s", deployment)
    client = AzureOpenAI(
        api_key=os.getenv("AZURE_OPENAI_API_KEY"),
        api_version=os.getenv("AZURE_OPENAI_API_VERSION"),
        azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT"),
    )
    response = client.chat.completions.create(
        model=deployment,
        temperature=0.2,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Product idea: {idea}"},
        ],
    )
    content = response.choices[0].message.content or "{}"
    return _extract_json(content)


def _retry_validate(generator: Callable[[], dict[str, Any]], source: Provider) -> SprintResponse | None:
    for attempt in range(1, 3):
        try:
            payload = generator()
            return _validate_output(payload, source)
        except Exception:
            logger.exception("provider_generation_attempt_failed provider=%s attempt=%s", source, attempt)
            continue
    return None


def generate_sprint_plan(idea: str) -> SprintResponse:
    runtime = _provider_runtime()
    logger.info(
        "generate_sprint_plan provider=%s mode=%s key_configured=%s model_or_deployment=%s",
        runtime.provider,
        runtime.mode,
        runtime.key_configured,
        runtime.model_or_deployment,
    )

    if runtime.mode == "fallback":
        logger.info("using_demo_fallback reason=provider_not_live")
        return build_mock_sprint(idea)

    if runtime.provider == "openai":
        model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        validated = _retry_validate(lambda: _call_openai(idea, model), "openai")
        if validated:
            return validated
        logger.warning("falling_back_to_demo provider=openai reason=validation_or_provider_error")
        return build_mock_sprint(idea)

    if runtime.provider == "azure":
        deployment = os.getenv("AZURE_OPENAI_DEPLOYMENT", "gpt-4o-mini")
        validated = _retry_validate(lambda: _call_azure(idea, deployment), "azure")
        if validated:
            return validated
        logger.warning("falling_back_to_demo provider=azure reason=validation_or_provider_error")
        return build_mock_sprint(idea)

    return build_mock_sprint(idea)
