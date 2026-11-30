"""Tests for the FastAPI backend endpoints."""

from __future__ import annotations

from unittest.mock import patch

from fastapi.testclient import TestClient

from src.agent.memory.files import ProjectFileStore
from src.agent.memory.vector import LocalVectorStore
from src.api.server import app

client = TestClient(app)


def test_health_endpoint() -> None:
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_send_message_tracks_memory_usage_and_analytics(tmp_path) -> None:
    fake_result = {
        "content": (
            "# Test Report\n\n## Standfirst\nSummary [1].\n\n"
            "## Sources\n1. Example https://doi.org/10.1000/test"
        ),
        "model": "claude-sonnet-4-5",
        "tokensIn": 120,
        "tokensOut": 60,
        "latencyMs": 450,
        "toolTrace": [
            {
                "id": "tc-1",
                "tool": "web_search",
                "query": "test query",
                "durationMs": 120,
                "resultCount": 1,
                "status": "success",
            }
        ],
    }

    temp_store = ProjectFileStore(tmp_path / "memory")
    temp_vec = LocalVectorStore(tmp_path / "memory" / "vector" / "index.json")

    with (
        patch("src.api.server.file_store", temp_store),
        patch("src.api.server.vector_store", temp_vec),
        patch("src.api.server.ResearchAgent.run_with_trace", return_value=fake_result),
    ):
        res = client.post("/api/projects/test-proj/messages", json={"content": "hello"})
        assert res.status_code == 200
        body = res.json()
        assert body["model"] == "claude-sonnet-4-5"

        mem = client.get("/api/projects/test-proj/memory").json()
        assert mem["working"]["tokensUsed"] == 180
        assert len(mem["working"]["checkedSources"]) == 1
        assert len(mem["files"]) >= 1
        assert mem["vector"]["chunkCount"] >= 1
        assert len(mem["sessions"]) == 1

        usage = client.get("/api/usage").json()
        assert usage["modelBreakdown"][0]["calls"] == 1
        assert usage["modelBreakdown"][0]["tokensIn"] == 120

        analytics = client.get("/api/analytics?range=7d").json()
        assert analytics["tools"][0]["tool"] == "web_search"
        assert analytics["topProjects"][0]["project"] == "test-proj"


def test_projects_list_and_create(tmp_path) -> None:
    temp_store = ProjectFileStore(tmp_path / "memory")
    with patch("src.api.server.file_store", temp_store):
        initial = client.get("/api/projects").json()
        assert initial == []

        created = client.post(
            "/api/projects",
            json={"name": "EdTech Policy", "domain": "Education"},
        ).json()
        assert created["id"] == "edtech-policy"

        after = client.get("/api/projects").json()
        assert len(after) == 1
