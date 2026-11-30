"""OpenAI-compatible LLM client supporting Bearer and x-api-key auth schemes."""

from __future__ import annotations

import os
from typing import Any, Literal

from openai import OpenAI

AuthScheme = Literal["bearer", "x-api-key"]


def resolve_api_key(
    primary_env: str = "GATEWAY_API_KEY",
    fallback_env: str = "GROK_API_KEY",
) -> str:
    """Resolve API key from configured environment variables."""
    for env_name in (primary_env, fallback_env, "GROQ_API_KEY", "OPENAI_API_KEY"):
        val = os.getenv(env_name, "").strip()
        if val and val != "your_api_key_here":
            return val
    raise RuntimeError(
        f"Missing API key. Set {primary_env} (or {fallback_env} / OPENAI_API_KEY) in .env."
    )


class LLMClient:
    """Thin wrapper over OpenAI-compatible chat completions."""

    def __init__(
        self,
        model: str | None = None,
        base_url: str | None = None,
        api_key: str | None = None,
        auth_scheme: AuthScheme = "bearer",
    ) -> None:
        self.model = model or os.getenv("MODEL_NAME", "claude-sonnet-4-5")
        self.base_url = base_url or os.getenv("GATEWAY_BASE_URL", "http://127.0.0.1:31415/v1")
        self.auth_scheme = auth_scheme
        key = api_key or resolve_api_key()

        default_headers: dict[str, str] = {}
        if auth_scheme == "x-api-key":
            default_headers["x-api-key"] = key

        self.client = OpenAI(
            api_key=key,
            base_url=self.base_url,
            default_headers=default_headers or None,
        )

    def chat(
        self,
        messages: list[dict[str, Any]],
        tools: list[dict[str, Any]] | None = None,
        temperature: float = 0.2,
        max_tokens: int = 4096,
    ) -> Any:
        """Send a chat completion request, optionally with tool schemas."""
        kwargs: dict[str, Any] = {
            "model": self.model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens,
        }
        if tools:
            kwargs["tools"] = tools
            kwargs["tool_choice"] = "auto"
        return self.client.chat.completions.create(**kwargs)
