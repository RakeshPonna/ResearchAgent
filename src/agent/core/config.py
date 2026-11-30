"""Configuration loader with environment variable expansion."""

from __future__ import annotations

import os
import re
from pathlib import Path
from typing import Any

import yaml
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parents[3]
_ENV_PATTERN = re.compile(r"\$\{([A-Za-z0-9_]+)(?::-([^}]*))?\}")


def _expand_env(value: Any) -> Any:
    """Recursively expand ${VAR:-default} placeholders in loaded YAML."""
    if isinstance(value, str):
        def _replace(match: re.Match[str]) -> str:
            var, default = match.group(1), match.group(2) or ""
            return os.getenv(var, default)
        return _ENV_PATTERN.sub(_replace, value)
    if isinstance(value, dict):
        return {k: _expand_env(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_expand_env(item) for item in value]
    return value


def load_yaml(relative_path: str) -> dict[str, Any]:
    """Load a YAML file relative to the repository root."""
    load_dotenv(ROOT_DIR / ".env")
    path = ROOT_DIR / relative_path
    if not path.exists():
        return {}
    with path.open("r", encoding="utf-8") as fh:
        raw = yaml.safe_load(fh) or {}
    return _expand_env(raw)


def load_prompt(relative_path: str) -> str:
    """Read a prompt markdown file relative to the repository root."""
    path = ROOT_DIR / relative_path
    return path.read_text(encoding="utf-8")
