"""On-demand skill discovery from the user's external skills directory."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

import yaml


@dataclass(frozen=True)
class SkillMeta:
    """Metadata for an external SKILL.md package."""

    name: str
    description: str
    path: Path


def _parse_frontmatter(text: str) -> dict[str, str]:
    """Extract YAML frontmatter from a SKILL.md file if present."""
    if not text.startswith("---"):
        return {}
    parts = text.split("---", 2)
    if len(parts) < 3:
        return {}
    try:
        data = yaml.safe_load(parts[1]) or {}
        return {str(k): str(v) for k, v in data.items()} if isinstance(data, dict) else {}
    except yaml.YAMLError:
        return {}


class SkillRegistry:
    """Discovers and loads SKILL.md files from an external directory."""

    def __init__(self, skills_dir: str | Path) -> None:
        self.skills_dir = Path(skills_dir)
        self._index: dict[str, SkillMeta] = {}

    def discover(self) -> list[SkillMeta]:
        """Scan skills_dir for SKILL.md files and index their metadata."""
        self._index.clear()
        if not self.skills_dir.exists():
            return []
        for skill_file in sorted(self.skills_dir.rglob("SKILL.md")):
            try:
                head = skill_file.read_text(encoding="utf-8", errors="ignore")[:4000]
            except OSError:
                continue
            meta = _parse_frontmatter(head)
            name = meta.get("name") or skill_file.parent.name
            description = meta.get("description", "").strip()
            self._index[name] = SkillMeta(name=name, description=description, path=skill_file)
        return list(self._index.values())

    def load(self, name: str) -> str:
        """Load the full SKILL.md instructions for a named skill."""
        if not self._index:
            self.discover()
        meta = self._index.get(name)
        if not meta:
            raise KeyError(f"Skill not found: {name}")
        return meta.path.read_text(encoding="utf-8")

    def summary_prompt(self, limit: int = 40) -> str:
        """Format a compact skill index for the system prompt."""
        if not self._index:
            self.discover()
        if not self._index:
            return f"(No skills discovered under {self.skills_dir})"
        lines = [f"Available external skills (from `{self.skills_dir}`):"]
        for meta in list(self._index.values())[:limit]:
            desc = f": {meta.description}" if meta.description else ""
            lines.append(f"- `{meta.name}`{desc}")
        return "\n".join(lines)
