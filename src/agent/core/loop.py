"""Main ResearchAgent execution loop."""

from __future__ import annotations

import json
import time
from typing import Any

from src.agent.core.config import load_prompt, load_yaml
from src.agent.core.router import ModelRouter
from src.agent.core.skills import SkillRegistry
from src.agent.memory.working import WorkingMemory
from src.tools.registry import ToolRegistry


class ResearchAgent:
    """Top-level orchestrator running the ResearchAgent tool loop."""

    def __init__(self, agent_name: str = "research-agent", max_turns: int = 15) -> None:
        self.agents_cfg = load_yaml("config/agents.yaml")
        self.agent_cfg = self.agents_cfg.get("agents", {}).get(agent_name, {})
        self.max_turns = max_turns

        self.router = ModelRouter(self.agents_cfg)
        self.client, self.route = self.router.get_client(
            provider_name=self.agent_cfg.get("provider"),
            model_override=self.agent_cfg.get("model"),
        )
        self.model = self.route.model

        skills_dir = self.agents_cfg.get("skills", {}).get(
            "external_dir", "/Users/rakeshponna/Documents/Skill agents"
        )
        self.skills = SkillRegistry(skills_dir)
        self.tools = ToolRegistry(self.skills)
        self.memory = WorkingMemory()

    def build_system_prompt(self) -> str:
        prompt_path = self.agent_cfg.get("prompt_path", "prompts/system/research-agent.md")
        base_prompt = load_prompt(prompt_path)
        skill_index = self.skills.summary_prompt()
        return f"{base_prompt}\n\n# EXTERNAL SKILLS\n\n{skill_index}"

    def run(self, query: str) -> str:
        """Run the investigation loop for a user query and return the final report."""
        return self.run_with_trace(query)["content"]

    def run_with_trace(self, query: str) -> dict[str, Any]:
        """Run the investigation loop and return content, tool traces, and token usage."""
        started_at = time.perf_counter()
        self.memory.question = query
        messages: list[dict[str, Any]] = [
            {"role": "system", "content": self.build_system_prompt()},
            {"role": "user", "content": query},
        ]
        tool_schemas = self.tools.schemas(self.agent_cfg.get("tools"))
        temperature = float(self.agent_cfg.get("temperature", 0.2))
        max_tokens = int(self.agent_cfg.get("max_tokens", 4096))

        tool_trace: list[dict[str, Any]] = []
        tokens_in = 0
        tokens_out = 0
        final_content = ""

        for _ in range(self.max_turns):
            response = self.client.chat(
                messages=messages,
                tools=tool_schemas,
                temperature=temperature,
                max_tokens=max_tokens,
            )
            usage = getattr(response, "usage", None)
            if usage is not None:
                tokens_in += int(getattr(usage, "prompt_tokens", 0) or 0)
                tokens_out += int(getattr(usage, "completion_tokens", 0) or 0)

            choice = response.choices[0].message
            tool_calls = getattr(choice, "tool_calls", None) or []

            assistant_msg: dict[str, Any] = {
                "role": "assistant",
                "content": choice.content or "",
            }
            if tool_calls:
                assistant_msg["tool_calls"] = [
                    {
                        "id": tc.id,
                        "type": "function",
                        "function": {
                            "name": tc.function.name,
                            "arguments": tc.function.arguments,
                        },
                    }
                    for tc in tool_calls
                ]
            messages.append(assistant_msg)

            if not tool_calls:
                final_content = choice.content or ""
                break

            for tc in tool_calls:
                t0 = time.perf_counter()
                output = self.tools.execute(tc.function.name, tc.function.arguments)
                dur_ms = int((time.perf_counter() - t0) * 1000)

                query_arg = tc.function.arguments
                try:
                    parsed_args = json.loads(tc.function.arguments or "{}")
                    query_arg = str(
                        parsed_args.get("query")
                        or parsed_args.get("url")
                        or parsed_args.get("name")
                        or parsed_args.get("relative_path")
                        or tc.function.arguments
                    )
                except Exception:
                    pass

                tool_trace.append(
                    {
                        "id": tc.id,
                        "tool": tc.function.name,
                        "query": query_arg,
                        "durationMs": dur_ms,
                        "resultCount": 1,
                        "status": "error" if '"error":' in output else "success",
                    }
                )
                messages.append(
                    {
                        "role": "tool",
                        "tool_call_id": tc.id,
                        "content": output,
                    }
                )
        else:
            final_content = "Reached maximum tool turns before completing the report."

        latency_ms = int((time.perf_counter() - started_at) * 1000)
        return {
            "content": final_content,
            "model": self.model,
            "tokensIn": tokens_in,
            "tokensOut": tokens_out,
            "latencyMs": latency_ms,
            "toolTrace": tool_trace,
        }
