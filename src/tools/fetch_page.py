"""Fetch and extract readable text from a web page."""

from __future__ import annotations

from typing import Any

import httpx
from bs4 import BeautifulSoup


def fetch_page(url: str, max_chars: int = 25000, timeout: float = 20.0) -> dict[str, Any]:
    """Fetch a URL and return its title and extracted plain text."""
    headers = {"User-Agent": "Mozilla/5.0 (compatible; ResearchAgent/1.0)"}
    with httpx.Client(timeout=timeout, follow_redirects=True) as client:
        resp = client.get(url, headers=headers)
        resp.raise_for_status()

    content_type = resp.headers.get("content-type", "")
    if "html" not in content_type and "xml" not in content_type:
        return {"url": str(resp.url), "title": "", "text": resp.text[:max_chars]}

    soup = BeautifulSoup(resp.text, "html.parser")
    for tag in soup(["script", "style", "noscript", "svg"]):
        tag.decompose()
    title = soup.title.get_text(" ", strip=True) if soup.title else ""
    text = "\n".join(line.strip() for line in soup.get_text("\n").splitlines() if line.strip())
    return {
        "url": str(resp.url),
        "title": title,
        "text": text[:max_chars],
        "truncated": len(text) > max_chars,
    }
