"""Workspace-scoped file I/O tool restricted to memory/ and data/."""

from __future__ import annotations

from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[2]
ALLOWED_ROOTS = ("memory", "data")


def _resolve_safe(relative_path: str) -> Path:
    target = (ROOT_DIR / relative_path).resolve()
    for root_name in ALLOWED_ROOTS:
        allowed = (ROOT_DIR / root_name).resolve()
        if target == allowed or allowed in target.parents:
            return target
    raise ValueError(f"Path '{relative_path}' is outside allowed roots {ALLOWED_ROOTS}.")


def read_workspace_file(relative_path: str) -> str:
    """Read a text file from memory/ or data/."""
    path = _resolve_safe(relative_path)
    return path.read_text(encoding="utf-8")


def write_workspace_file(relative_path: str, content: str, append: bool = False) -> str:
    """Write or append a text file inside memory/ or data/."""
    path = _resolve_safe(relative_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    mode = "a" if append else "w"
    with path.open(mode, encoding="utf-8") as fh:
        fh.write(content)
    return str(path.relative_to(ROOT_DIR))
