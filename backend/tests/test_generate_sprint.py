from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_generate_sprint_demo_fallback_when_provider_demo(monkeypatch):
    monkeypatch.setenv("AI_PROVIDER", "demo")
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    monkeypatch.delenv("AZURE_OPENAI_API_KEY", raising=False)

    response = client.post("/api/generate-sprint", json={"idea": "Build a YouTube analytics SaaS for creators"})

    assert response.status_code == 200
    data = response.json()
    assert data["source"] == "demo"
    assert "YouTube analytics" in data["product_summary"]


def test_generate_sprint_demo_fallback_when_openai_key_missing(monkeypatch):
    monkeypatch.setenv("AI_PROVIDER", "openai")
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)

    response = client.post("/api/generate-sprint", json={"idea": "Build a YouTube analytics SaaS for creators"})

    assert response.status_code == 200
    assert response.json()["source"] == "demo"


def test_health_reports_azure_fallback_without_full_config(monkeypatch):
    monkeypatch.setenv("AI_PROVIDER", "azure")
    monkeypatch.setenv("AZURE_OPENAI_DEPLOYMENT", "gpt-4o-mini")
    monkeypatch.delenv("AZURE_OPENAI_ENDPOINT", raising=False)
    monkeypatch.setenv("AZURE_OPENAI_API_KEY", "fake-key")
    monkeypatch.delenv("AZURE_OPENAI_API_VERSION", raising=False)

    response = client.get("/api/health")

    assert response.status_code == 200
    data = response.json()
    assert data["provider"] == "azure"
    assert data["mode"] == "fallback"
    assert data["key_configured"] is True
    assert data["model_or_deployment"] == "gpt-4o-mini"


def test_health_reports_openai_live_when_key_present(monkeypatch):
    monkeypatch.setenv("AI_PROVIDER", "openai")
    monkeypatch.setenv("OPENAI_API_KEY", "fake-key")
    monkeypatch.setenv("OPENAI_MODEL", "gpt-4o-mini")

    response = client.get("/api/health")

    assert response.status_code == 200
    data = response.json()
    assert data["provider"] == "openai"
    assert data["mode"] == "live"
    assert data["key_configured"] is True
    assert data["model_or_deployment"] == "gpt-4o-mini"


def test_health_compat_route(monkeypatch):
    monkeypatch.setenv("AI_PROVIDER", "demo")
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["provider"] == "demo"


def test_health_reports_azure_live_when_full_config_present(monkeypatch):
    monkeypatch.setenv("AI_PROVIDER", "azure")
    monkeypatch.setenv("AZURE_OPENAI_ENDPOINT", "https://example-resource.openai.azure.com")
    monkeypatch.setenv("AZURE_OPENAI_API_KEY", "fake-azure-key")
    monkeypatch.setenv("AZURE_OPENAI_DEPLOYMENT", "gpt-4o-mini-prod")
    monkeypatch.setenv("AZURE_OPENAI_API_VERSION", "2024-02-01")

    response = client.get("/api/health")

    assert response.status_code == 200
    data = response.json()
    assert data["provider"] == "azure"
    assert data["mode"] == "live"
    assert data["key_configured"] is True
    assert data["model_or_deployment"] == "gpt-4o-mini-prod"


def test_generate_sprint_validates_idea():
    response = client.post("/api/generate-sprint", json={"idea": ""})

    assert response.status_code == 422


def test_generate_sprint_compat_route(monkeypatch):
    monkeypatch.setenv("AI_PROVIDER", "demo")
    response = client.post("/generate-sprint", json={"idea": "Build a YouTube analytics SaaS for creators"})
    assert response.status_code == 200
    assert response.json()["source"] == "demo"


def test_all_required_routes_return_200(monkeypatch):
    monkeypatch.setenv("AI_PROVIDER", "demo")
    payload = {"idea": "Build a YouTube analytics SaaS for creators"}

    assert client.get("/api/health").status_code == 200
    assert client.get("/health").status_code == 200
    assert client.post("/api/generate-sprint", json=payload).status_code == 200
    assert client.post("/generate-sprint", json=payload).status_code == 200
