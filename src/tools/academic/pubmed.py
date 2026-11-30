"""PubMed E-utilities API client."""

from __future__ import annotations

import os
from typing import Any

import httpx

ESEARCH_URL = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi"
ESUMMARY_URL = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi"


def search_pubmed(query: str, retmax: int = 10, timeout: float = 15.0) -> list[dict[str, Any]]:
    """Search PubMed articles and return normalized summary metadata."""
    params: dict[str, Any] = {
        "db": "pubmed",
        "term": query,
        "retmax": min(retmax, 30),
        "retmode": "json",
    }
    api_key = os.getenv("NCBI_API_KEY", "").strip()
    if api_key:
        params["api_key"] = api_key

    with httpx.Client(timeout=timeout) as client:
        search_resp = client.get(ESEARCH_URL, params=params)
        search_resp.raise_for_status()
        ids = search_resp.json().get("esearchresult", {}).get("idlist", [])
        if not ids:
            return []

        sum_params = {"db": "pubmed", "id": ",".join(ids), "retmode": "json"}
        if api_key:
            sum_params["api_key"] = api_key
        sum_resp = client.get(ESUMMARY_URL, params=sum_params)
        sum_resp.raise_for_status()
        summary = sum_resp.json().get("result", {})

    results: list[dict[str, Any]] = []
    for pmid in ids:
        item = summary.get(pmid)
        if not isinstance(item, dict):
            continue
        results.append(
            {
                "source": "pubmed",
                "pmid": pmid,
                "title": item.get("title", ""),
                "authors": [a.get("name", "") for a in item.get("authors", [])[:6]],
                "year": item.get("pubdate", "")[:4],
                "venue": item.get("fulljournalname", ""),
                "url": f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/",
            }
        )
    return results
