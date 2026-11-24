from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_api_health() -> None:
    result = client.get("/api/v1/health")
    assert result.status_code == 200
    body = result.json()
    assert body["status"] == "ok"
    assert body["service"] == "nodica-api"
    assert body["version"] == "0.3.0"


def test_legacy_health() -> None:
    assert client.get("/health").json() == {"status": "ok"}


def test_agents_are_not_falsely_exposed() -> None:
    assert client.post("/api/v1/assistant/messages", json={"message": "hi"}).status_code == 404
