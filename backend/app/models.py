from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field


class GenerateSprintRequest(BaseModel):
    idea: str = Field(..., min_length=3, max_length=2000)


class Persona(BaseModel):
    name: str
    segment: str
    needs: list[str]


class MvpFeature(BaseModel):
    name: str
    description: str
    priority: Literal["must-have", "should-have", "could-have"]


class Architecture(BaseModel):
    frontend: list[str]
    backend: list[str]
    database: list[str]
    ai_layer: list[str]
    infra: list[str]


class ApiEndpoint(BaseModel):
    method: str
    path: str
    purpose: str


class BacklogTask(BaseModel):
    id: str
    title: str
    owner: str
    estimate_hours: int


class Story(BaseModel):
    id: str
    title: str
    tasks: list[BacklogTask]


class Epic(BaseModel):
    id: str
    title: str
    stories: list[Story]


class RepoNode(BaseModel):
    path: str
    purpose: str


class TimelineItem(BaseModel):
    day: str
    agent: str
    focus: str
    deliverable: str


class SprintResponse(BaseModel):
    product_summary: str
    personas: list[Persona]
    mvp_features: list[MvpFeature]
    architecture: Architecture
    apis: list[ApiEndpoint]
    sprint_backlog: list[Epic]
    repo_structure: list[RepoNode]
    execution_timeline: list[TimelineItem]
    source: Literal["openai", "azure", "demo"] = "demo"


class HealthResponse(BaseModel):
    status: Literal["ok"] = "ok"
    service: str = "ai-sprint-builder"
    provider: Literal["openai", "azure", "demo"]
    mode: Literal["live", "fallback"]
    key_configured: bool
    model_or_deployment: str
