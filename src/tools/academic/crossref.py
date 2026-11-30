"""Crossref REST API client."""

from __future__ import annotations

import os
from typing import Any

import httpx

BASE_URL = "https://api.crossref.org/works"


def search_crossref(query: str, rows: int = 10, timeout: float = 15.0) -> list[dict[str, Any]]:
    """Search works on Crossref and return normalized metadata."""
    params: dict[str, Any] = {"query": query, "rows": min(rows, 50)}
    mailto = os.getenv("CROSSREF_MAILTO", "").strip()
    if mailto:
        params["mailto"] = mailto

    with httpx.Client(timeout=timeout) as client:
        resp = client.get(BASE_URL, params=params)
        resp.raise_for_status()
        items = resp.json().get("message", {}).get("items", [])

    results: list[dict[str, Any]] = []
    for item in items:
        issued = (item.get("issued") or {}).get("date-parts", [[None]])
        year = issued[0][0] if issued and issued[0] else None
        authors = [
            f"{a.get('given', '')} {a.get('family', '')}".strip()
            for a in item.get("author", [])[:6]
        ]
        results.append(
            {
                "source": "crossref",
                "title": (item.get("title") or [""])[0],
                "authors": authors,
                "year": year,
                "venue": (item.get("container-title") or [""])[0],
                "citations": item.get("is-referenced-by-count", 0),
                "doi": item.get("DOI", ""),
                "url": item.get("URL", ""),
            }
        )
    return results
