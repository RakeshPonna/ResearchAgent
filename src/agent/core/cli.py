"""Command-line interface for ResearchAgent."""

from __future__ import annotations

import argparse
import sys

from rich.console import Console
from rich.markdown import Markdown

from src.agent.core.loop import ResearchAgent


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Run ResearchAgent on a research question.")
    parser.add_argument("query", nargs="*", help="Research question or prompt")
    parser.add_argument("--agent", default="research-agent", help="Agent key from config/agents.yaml")
    parser.add_argument("--max-turns", type=int, default=15, help="Maximum tool-calling turns")
    args = parser.parse_args(argv)

    console = Console()
    query = " ".join(args.query).strip()
    if not query:
        console.print("[bold]ResearchAgent CLI[/bold] — enter your research question:")
        query = sys.stdin.readline().strip()
        if not query:
            return 1

    agent = ResearchAgent(agent_name=args.agent, max_turns=args.max_turns)
    with console.status("[cyan]Investigating...[/cyan]"):
        report = agent.run(query)
    console.print(Markdown(report))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
