"""Tool schemas and dispatch registry for ResearchAgent."""

from __future__ import annotations

import json
from typing import Any, Callable

from src.agent.core.skills import SkillRegistry
from src.tools.academic.arxiv import search_arxiv
from src.tools.academic.crossref import search_crossref
from src.tools.academic.openalex import search_openalex
from src.tools.academic.pubmed import search_pubmed
from src.tools.academic.semantic_scholar import search_semantic_scholar
from src.tools.code_runner import run_python
from src.tools.fetch_page import fetch_page
from src.tools.file_io import read_workspace_file, write_workspace_file
from src.tools.web_search import web_search


class ToolRegistry:
    """Maps tool names to OpenAI function schemas and Python callables."""

    def __init__(self, skill_registry: SkillRegistry | None = None) -> None:
        self.skill_registry = skill_registry
        self._handlers: dict[str, Callable[..., Any]] = {
            "web_search": web_search,
            "fetch_page": fetch_page,
            "semantic_scholar": search_semantic_scholar,
            "crossref": search_crossref,
            "openalex": search_openalex,
            "arxiv": search_arxiv,
            "pubmed": search_pubmed,
            "code_runner": run_python,
            "read_file": read_workspace_file,
            "write_file": write_workspace_file,
        }
        if skill_registry is not None:
            self._handlers["load_skill"] = skill_registry.load

    def schemas(self, allowed: list[str] | None = None) -> list[dict[str, Any]]:
        """Return OpenAI-compatible tool definitions."""
        all_defs = [
            _schema("web_search", "Search the web for news, reports, and general sources.", {
                "query": {"type": "string"},
                "max_results": {"type": "integer", "default": 8},
            }, ["query"]),
            _schema("fetch_page", "Fetch and extract plain text from a URL.", {
                "url": {"type": "string"},
            }, ["url"]),
            _schema("semantic_scholar", "Search academic papers via Semantic Scholar.", {
                "query": {"type": "string"},
                "limit": {"type": "integer", "default": 10},
            }, ["query"]),
            _schema("crossref", "Search DOI metadata via Crossref.", {
                "query": {"type": "string"},
                "rows": {"type": "integer", "default": 10},
            }, ["query"]),
            _schema("openalex", "Search scholarly works via OpenAlex.", {
                "query": {"type": "string"},
                "per_page": {"type": "integer", "default": 10},
            }, ["query"]),
            _schema("arxiv", "Search preprints via arXiv.", {
                "query": {"type": "string"},
                "max_results": {"type": "integer", "default": 10},
            }, ["query"]),
            _schema("pubmed", "Search biomedical literature via PubMed.", {
                "query": {"type": "string"},
                "retmax": {"type": "integer", "default": 10},
            }, ["query"]),
            _schema("code_runner", "Execute Python code for data analysis or plotting.", {
                "code": {"type": "string"},
            }, ["code"]),
            _schema("read_file", "Read a file under memory/ or data/.", {
                "relative_path": {"type": "string"},
            }, ["relative_path"]),
            _schema("write_file", "Write or append a file under memory/ or data/.", {
                "relative_path": {"type": "string"},
                "content": {"type": "string"},
                "append": {"type": "boolean", "default": False},
            }, ["relative_path", "content"]),
        ]
        if self.skill_registry is not None:
            all_defs.append(
                _schema("load_skill", "Load full instructions for an external skill by name.", {
                    "name": {"type": "string"},
                }, ["name"])
            )
        if allowed is None:
            return all_defs
        allowed_set = set(allowed) | {"load_skill", "read_file", "write_file"}
        return [d for d in all_defs if d["function"]["name"] in allowed_set]

    def execute(self, name: str, raw_arguments: str) -> str:
        """Execute a named tool with JSON arguments and wrap output as untrusted data."""
        handler = self._handlers.get(name)
        if handler is None:
            return json.dumps({"error": f"Unknown tool: {name}"})
        try:
            args = json.loads(raw_arguments) if raw_arguments else {}
            result = handler(**args)
            payload = json.dumps(result, ensure_ascii=False, default=str)
        except Exception as exc:
            payload = json.dumps({"error": f"{type(exc).__name__}: {exc}"})
        return f'<tool_output tool="{name}" untrusted="true">\n{payload}\n</tool_output>'


def _schema(
    name: str,
    description: str,
    properties: dict[str, Any],
    required: list[str],
) -> dict[str, Any]:
    return {
        "type": "function",
        "function": {
            "name": name,
            "description": description,
            "parameters": {
                "type": "object",
                "properties": properties,
                "required": required,
            },
        },
    }
