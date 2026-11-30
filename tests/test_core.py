"""Unit tests for ResearchAgent config, skills, memory, and tools."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from src.agent.core.config import load_prompt, load_yaml
from src.agent.core.router import ModelRouter
from src.agent.core.skills import SkillRegistry
from src.agent.memory.vector import LocalVectorStore
from src.agent.memory.working import WorkingMemory
from src.tools.file_io import _resolve_safe
from src.tools.registry import ToolRegistry


def test_configs_load_with_defaults() -> None:
    agents = load_yaml("config/agents.yaml")
    assert agents["default_provider"]["model"] == "claude-sonnet-4-5"
    assert "research-agent" in agents["agents"]
    tools = load_yaml("config/tools.yaml")
    assert tools["tools"]["semantic_scholar"]["enabled"] is True


def test_system_prompt_present() -> None:
    prompt = load_prompt("prompts/system/research-agent.md")
    assert "ResearchAgent" in prompt
    assert "SELF-REVIEW" in prompt


def test_skill_registry_reads_external_directory(tmp_path: Path) -> None:
    skill_dir = tmp_path / "sample-skill"
    skill_dir.mkdir()
    (skill_dir / "SKILL.md").write_text(
        "---\nname: sample-skill\ndescription: A test skill\n---\n# Instructions\nDo X.\n",
        encoding="utf-8",
    )
    reg = SkillRegistry(tmp_path)
    discovered = reg.discover()
    assert len(discovered) == 1
    assert discovered[0].name == "sample-skill"
    assert "Do X." in reg.load("sample-skill")


def test_working_memory_dedupes_sources() -> None:
    mem = WorkingMemory(question="Test question")
    assert mem.add_source("10.1000/xyz", "Paper A", "https://doi.org/10.1000/xyz", "primary")
    assert not mem.add_source("10.1000/xyz", "Paper A", "https://doi.org/10.1000/xyz", "primary")
    assert "Paper A" in mem.to_markdown()


def test_local_vector_store_search(tmp_path: Path) -> None:
    store = LocalVectorStore(tmp_path / "index.json")
    store.add_document("doc1", "Meta-analysis of intelligent tutoring systems in algebra.")
    store.add_document("doc2", "Oceanography and deep sea thermal vents.")
    hits = store.search("tutoring algebra", top_k=1)
    assert len(hits) == 1
    assert hits[0]["id"].startswith("doc1#")


def test_file_io_blocks_escape() -> None:
    with pytest.raises(ValueError):
        _resolve_safe("../outside.txt")


def test_tool_registry_wraps_untrusted_output(tmp_path: Path) -> None:
    reg = ToolRegistry(SkillRegistry(tmp_path))
    out = reg.execute("unknown_tool", "{}")
    data = json.loads(out)
    assert "Unknown tool" in data["error"]

    schemas = reg.schemas(["web_search", "semantic_scholar"])
    names = {s["function"]["name"] for s in schemas}
    assert {"web_search", "semantic_scholar", "load_skill", "read_file", "write_file"} == names


def test_model_router_gateway_and_grok_switch(monkeypatch) -> None:
    monkeypatch.setenv("GATEWAY_API_KEY", "gw-test-key")
    monkeypatch.setenv("GROK_API_KEY", "grok-test-key")
    monkeypatch.setenv("LLM_PROVIDER", "gateway")

    agents_cfg = load_yaml("config/agents.yaml")
    router = ModelRouter(agents_cfg)

    client_gw, route_gw = router.get_client()
    assert route_gw.name == "gateway"
    assert route_gw.base_url == "http://127.0.0.1:31415/v1"
    assert route_gw.auth_scheme == "x-api-key"
    assert client_gw.client.default_headers.get("x-api-key") == "gw-test-key"

    client_grok, route_grok = router.get_client(provider_name="grok")
    assert route_grok.name == "grok"
    assert route_grok.auth_scheme == "bearer"
    assert "x-api-key" not in client_grok.client.default_headers
