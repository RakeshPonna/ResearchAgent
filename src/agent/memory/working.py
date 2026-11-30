"""In-session working memory for tracking investigation state."""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class SourceRecord:
    """A single checked source in the current investigation."""

    identifier: str
    title: str
    url: str = ""
    authority: str = "secondary"


@dataclass
class WorkingMemory:
    """Tracks the research question, sub-questions, checked sources, findings, and gaps."""

    question: str = ""
    sub_questions: list[str] = field(default_factory=list)
    checked_sources: dict[str, SourceRecord] = field(default_factory=dict)
    findings: list[str] = field(default_factory=list)
    gaps: list[str] = field(default_factory=list)

    def add_source(self, identifier: str, title: str, url: str = "", authority: str = "secondary") -> bool:
        """Record a source if not already checked. Returns True if newly added."""
        key = identifier.strip().lower()
        if key in self.checked_sources:
            return False
        self.checked_sources[key] = SourceRecord(
            identifier=identifier, title=title, url=url, authority=authority
        )
        return True

    def add_finding(self, finding: str) -> None:
        if finding.strip():
            self.findings.append(finding.strip())

    def add_gap(self, gap: str) -> None:
        if gap.strip():
            self.gaps.append(gap.strip())

    def to_markdown(self) -> str:
        """Render working memory as a compact Markdown snapshot."""
        lines = [f"# Working Memory\n\n**Question:** {self.question or '(none)'}"]
        if self.sub_questions:
            lines.append("\n## Sub-questions\n" + "\n".join(f"- {q}" for q in self.sub_questions))
        if self.checked_sources:
            lines.append(
                "\n## Checked Sources\n"
                + "\n".join(
                    f"- [{s.authority}] {s.title} ({s.url or s.identifier})"
                    for s in self.checked_sources.values()
                )
            )
        if self.findings:
            lines.append("\n## Key Findings\n" + "\n".join(f"- {f}" for f in self.findings))
        if self.gaps:
            lines.append("\n## Open Gaps\n" + "\n".join(f"- {g}" for g in self.gaps))
        return "\n".join(lines)
