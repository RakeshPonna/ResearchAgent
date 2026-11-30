"""Project file persistence (notes, outlines, sources, session snapshots)."""

from __future__ import annotations

import csv
import json
from pathlib import Path
from typing import Any


class ProjectFileStore:
    """Manages per-project files under memory/projects/<project_id>/."""

    def __init__(self, base_dir: str | Path = "memory") -> None:
        self.base_dir = Path(base_dir)
        self.projects_dir = self.base_dir / "projects"
        self.sessions_dir = self.base_dir / "sessions"

    def project_path(self, project_id: str) -> Path:
        path = self.projects_dir / project_id
        path.mkdir(parents=True, exist_ok=True)
        return path

    def write_note(self, project_id: str, filename: str, content: str, append: bool = False) -> Path:
        path = self.project_path(project_id) / filename
        mode = "a" if append else "w"
        with path.open(mode, encoding="utf-8") as fh:
            fh.write(content)
        return path

    def read_note(self, project_id: str, filename: str) -> str:
        path = self.project_path(project_id) / filename
        return path.read_text(encoding="utf-8") if path.exists() else ""

    def append_source(self, project_id: str, row: dict[str, str]) -> Path:
        path = self.project_path(project_id) / "sources.csv"
        fieldnames = ["identifier", "title", "year", "url", "authority"]
        exists = path.exists()
        with path.open("a", encoding="utf-8", newline="") as fh:
            writer = csv.DictWriter(fh, fieldnames=fieldnames)
            if not exists:
                writer.writeheader()
            writer.writerow({k: row.get(k, "") for k in fieldnames})
        return path

    def save_session(self, session_id: str, state: dict[str, Any]) -> Path:
        self.sessions_dir.mkdir(parents=True, exist_ok=True)
        path = self.sessions_dir / f"{session_id}.json"
        path.write_text(json.dumps(state, indent=2), encoding="utf-8")
        return path

    def load_session(self, session_id: str) -> dict[str, Any]:
        path = self.sessions_dir / f"{session_id}.json"
        if not path.exists():
            return {}
        return json.loads(path.read_text(encoding="utf-8"))
