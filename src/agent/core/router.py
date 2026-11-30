"""Model router layer sitting above LLM providers (Gateway, Grok, future models)."""

from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Any

from src.agent.core.client import AuthScheme, LLMClient, resolve_api_key


@dataclass(frozen=True)
class ProviderRoute:
    """Resolved connection parameters for a named provider."""

    name: str
    base_url: str
    model: str
    auth_scheme: AuthScheme
    api_key: str


class ModelRouter:
    """Resolves the active LLM provider/model from config/agents.yaml and env."""

    def __init__(self, agents_cfg: dict[str, Any]) -> None:
        self.router_cfg = agents_cfg.get("model_router", {})
        self.providers = self.router_cfg.get("providers", {})
        self.default_provider = agents_cfg.get("default_provider", {})

    def resolve_route(
        self,
        provider_name: str | None = None,
        model_override: str | None = None,
    ) -> ProviderRoute:
        name = (
            provider_name
            or os.getenv("LLM_PROVIDER", "").strip()
            or self.router_cfg.get("active_provider")
            or "gateway"
        )
        cfg = self.providers.get(name) or self.default_provider
        base_url = str(cfg.get("base_url") or "http://127.0.0.1:31415/v1")
        model = str(model_override or cfg.get("model") or os.getenv("MODEL_NAME", "claude-sonnet-4-5"))
        scheme_raw = str(cfg.get("auth_scheme") or "bearer").lower()
        auth_scheme: AuthScheme = "x-api-key" if scheme_raw == "x-api-key" else "bearer"
        api_key = resolve_api_key(
            primary_env=str(cfg.get("api_key_env") or "GATEWAY_API_KEY"),
            fallback_env=str(cfg.get("fallback_api_key_env") or "GROK_API_KEY"),
        )
        return ProviderRoute(
            name=name,
            base_url=base_url,
            model=model,
            auth_scheme=auth_scheme,
            api_key=api_key,
        )

    def get_client(
        self,
        provider_name: str | None = None,
        model_override: str | None = None,
    ) -> tuple[LLMClient, ProviderRoute]:
        route = self.resolve_route(provider_name=provider_name, model_override=model_override)
        client = LLMClient(
            model=route.model,
            base_url=route.base_url,
            api_key=route.api_key,
            auth_scheme=route.auth_scheme,
        )
        return client, route
