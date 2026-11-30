"""Lightweight local vector/TF-IDF retrieval over collected research documents."""

from __future__ import annotations

import json
import math
import re
from collections import Counter
from pathlib import Path
from typing import Any

_TOKEN_RE = re.compile(r"[a-z0-9]+")


def _tokenize(text: str) -> list[str]:
    return _TOKEN_RE.findall(text.lower())


def chunk_text(text: str, chunk_size: int = 800, overlap: int = 120) -> list[str]:
    """Split text into overlapping character chunks."""
    if not text:
        return []
    chunks: list[str] = []
    start = 0
    step = max(1, chunk_size - overlap)
    while start < len(text):
        chunks.append(text[start : start + chunk_size])
        start += step
    return chunks


class LocalVectorStore:
    """JSON-backed TF-IDF cosine similarity store for collected papers and notes."""

    def __init__(self, index_path: str | Path = "memory/vector/index.json") -> None:
        self.index_path = Path(index_path)
        self.docs: list[dict[str, Any]] = []
        if self.index_path.exists():
            self.docs = json.loads(self.index_path.read_text(encoding="utf-8"))

    def add_document(self, doc_id: str, text: str, metadata: dict[str, Any] | None = None) -> int:
        chunks = chunk_text(text)
        for idx, chunk in enumerate(chunks):
            self.docs.append(
                {"id": f"{doc_id}#{idx}", "text": chunk, "metadata": metadata or {}}
            )
        self.save()
        return len(chunks)

    def save(self) -> None:
        self.index_path.parent.mkdir(parents=True, exist_ok=True)
        self.index_path.write_text(json.dumps(self.docs, indent=2), encoding="utf-8")

    def search(self, query: str, top_k: int = 5) -> list[dict[str, Any]]:
        """Return top_k chunks ranked by TF-IDF cosine similarity."""
        if not self.docs:
            return []
        q_tokens = _tokenize(query)
        if not q_tokens:
            return []

        doc_tokens = [_tokenize(d["text"]) for d in self.docs]
        n_docs = len(doc_tokens)
        df: Counter[str] = Counter()
        for tokens in doc_tokens:
            df.update(set(tokens))

        def tfidf(tokens: list[str]) -> dict[str, float]:
            tf = Counter(tokens)
            total = max(1, len(tokens))
            return {
                t: (c / total) * (math.log((n_docs + 1) / (df[t] + 1)) + 1.0)
                for t, c in tf.items()
            }

        q_vec = tfidf(q_tokens)
        q_norm = math.sqrt(sum(v * v for v in q_vec.values())) or 1.0

        scored: list[tuple[float, dict[str, Any]]] = []
        for doc, tokens in zip(self.docs, doc_tokens):
            d_vec = tfidf(tokens)
            d_norm = math.sqrt(sum(v * v for v in d_vec.values())) or 1.0
            dot = sum(q_vec[t] * d_vec.get(t, 0.0) for t in q_vec)
            score = dot / (q_norm * d_norm)
            if score > 0:
                scored.append((score, doc))

        scored.sort(key=lambda pair: pair[0], reverse=True)
        return [{**doc, "score": round(score, 4)} for score, doc in scored[:top_k]]
