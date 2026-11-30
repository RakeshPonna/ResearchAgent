"""Generic MCP client configuration reader."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from src.agent.core.config import load_yaml


@dataclass(frozen=True)
class MCPServerConfig:
    """Configuration for a single MCP server declared in config/mcp.yaml."""

    name: str
    enabled: bool
    command: str
    args: list[str]
    env: dict[str, str]
    tool_allowlist: list[str]


def load_mcp_servers(config_path: str = "config/mcp.yaml") -> list[MCPServerConfig]:
    """Load configured MCP servers from YAML."""
    raw: dict[str, Any] = load_yaml(config_path)
    servers: list[MCPServerConfig] = []
    for name, cfg in (raw.get("mcp_servers") or {}).items():
        servers.append(
            MCPServerConfig(
                name=name,
                enabled=bool(cfg.get("enabled", False)),
                command=str(cfg.get("command", "")),
                args=list(cfg.get("args") or []),
                env=dict(cfg.get("env") or {}),
                tool_allowlist=list(cfg.get("tool_allowlist") or []),
            )
        )
    return servers
