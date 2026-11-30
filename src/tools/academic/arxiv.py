"""arXiv Atom API client."""

from __future__ import annotations

import xml.etree.ElementTree as ET
from typing import Any

import httpx

BASE_URL = "http://export.arxiv.org/api/query"
_NS = {"atom": "http://www.w3.org/2005/Atom"}


def search_arxiv(query: str, max_results: int = 10, timeout: float = 20.0) -> list[dict[str, Any]]:
    """Search preprints on arXiv and return normalized metadata."""
    params = {"search_query": f"all:{query}", "start": 0, "max_results": min(max_results, 30)}
    with httpx.Client(timeout=timeout) as client:
        resp = client.get(BASE_URL, params=params)
        resp.raise_for_status()

    root = ET.fromstring(resp.text)
    results: list[dict[str, Any]] = []
    for entry in root.findall("atom:entry", _NS):
        title = (entry.findtext("atom:title", default="", namespaces=_NS) or "").strip()
        summary = (entry.findtext("atom:summary", default="", namespaces=_NS) or "").strip()
        published = entry.findtext("atom:published", default="", namespaces=_NS) or ""
        url = (entry.findtext("atom:id", default="", namespaces=_NS) or "").strip()
        authors = [
            a.findtext("atom:name", default="", namespaces=_NS) or ""
            for a in entry.findall("atom:author", _NS)[:6]
        ]
        results.append(
            {
                "source": "arxiv",
                "preprint": True,
                "title": " ".join(title.split()),
                "authors": authors,
                "year": int(published[:4]) if len(published) >= 4 and published[:4].isdigit() else None,
                "url": url,
                "abstract": " ".join(summary.split())[:1000],
            }
        )
    return results
