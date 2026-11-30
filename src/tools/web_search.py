"""Web search tool using DuckDuckGo HTML endpoint."""

from __future__ import annotations

from typing import Any
from urllib.parse import parse_qs, unquote, urlparse

import httpx
from bs4 import BeautifulSoup

DDG_HTML_URL = "https://html.duckduckgo.com/html/"


def _clean_ddg_url(href: str) -> str:
    if "uddg=" in href:
        qs = parse_qs(urlparse(href).query)
        if "uddg" in qs:
            return unquote(qs["uddg"][0])
    return href


def web_search(query: str, max_results: int = 8, timeout: float = 15.0) -> list[dict[str, Any]]:
    """Search the web via DuckDuckGo and return title, url, and snippet."""
    headers = {"User-Agent": "Mozilla/5.0 (compatible; ResearchAgent/1.0)"}
    with httpx.Client(timeout=timeout, follow_redirects=True) as client:
        resp = client.post(DDG_HTML_URL, data={"q": query}, headers=headers)
        resp.raise_for_status()

    soup = BeautifulSoup(resp.text, "html.parser")
    results: list[dict[str, Any]] = []
    for item in soup.select(".result")[:max_results]:
        link = item.select_one("a.result__a")
        snippet = item.select_one(".result__snippet")
        if not link:
            continue
        results.append(
            {
                "title": link.get_text(" ", strip=True),
                "url": _clean_ddg_url(str(link.get("href", ""))),
                "snippet": snippet.get_text(" ", strip=True) if snippet else "",
            }
        )
    return results
