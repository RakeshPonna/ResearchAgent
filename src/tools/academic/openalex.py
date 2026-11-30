"""OpenAlex Works API client."""

from __future__ import annotations

import os
from typing import Any

import httpx

BASE_URL = "https://api.openalex.org/works"


def search_openalex(query: str, per_page: int = 10, timeout: float = 15.0) -> list[dict[str, Any]]:
    """Search works on OpenAlex and return normalized metadata."""
    params: dict[str, Any] = {"search": query, "per-page": min(per_page, 50)}
    mailto = os.getenv("OPENALEX_MAILTO", "").strip()
    if mailto:
        params["mailto"] = mailto

    with httpx.Client(timeout=timeout) as client:
        resp = client.get(BASE_URL, params=params)
        resp.raise_for_status()
        works = resp.json().get("results", [])

    return [
        {
            "source": "openalex",
            "title": w.get("title", ""),
            "authors": [
                (a.get("author") or {}).get("display_name", "")
                for a in w.get("authorships", [])[:6]
            ],
            "year": w.get("publication_year"),
            "venue": ((w.get("primary_location") or {}).get("source") or {}).get("display_name", ""),
            "citations": w.get("cited_by_count", 0),
            "doi": (w.get("doi") or "").replace("https://doi.org/", ""),
            "url": w.get("id", ""),
        }
        for w in works
    ]
