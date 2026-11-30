"""Semantic Scholar Graph API client."""

from __future__ import annotations

import os
from typing import Any

import httpx

BASE_URL = "https://api.semanticscholar.org/graph/v1/paper/search"


def search_semantic_scholar(query: str, limit: int = 10, timeout: float = 15.0) -> list[dict[str, Any]]:
    """Search papers on Semantic Scholar and return normalized metadata."""
    headers = {}
    api_key = os.getenv("SEMANTIC_SCHOLAR_API_KEY", "").strip()
    if api_key:
        headers["x-api-key"] = api_key

    params = {
        "query": query,
        "limit": min(limit, 50),
        "fields": "title,authors,year,venue,citationCount,externalIds,url,abstract",
    }
    with httpx.Client(timeout=timeout) as client:
        resp = client.get(BASE_URL, params=params, headers=headers)
        resp.raise_for_status()
        data = resp.json().get("data", [])

    return [
        {
            "source": "semantic_scholar",
            "title": p.get("title", ""),
            "authors": [a.get("name", "") for a in p.get("authors", [])[:6]],
            "year": p.get("year"),
            "venue": p.get("venue", ""),
            "citations": p.get("citationCount", 0),
            "doi": (p.get("externalIds") or {}).get("DOI", ""),
            "url": p.get("url", ""),
            "abstract": (p.get("abstract") or "")[:1000],
        }
        for p in data
    ]
