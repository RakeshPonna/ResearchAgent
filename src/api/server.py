"""FastAPI server exposing ResearchAgent chat, memory, usage, and analytics endpoints."""

from __future__ import annotations

import json
import re
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from src.agent.core.loop import ResearchAgent
from src.agent.memory.files import ProjectFileStore
from src.agent.memory.vector import LocalVectorStore

app = FastAPI(title="ResearchAgent API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

file_store = ProjectFileStore("memory")
vector_store = LocalVectorStore("memory/vector/index.json")

_URL_RE = re.compile(r"https?://[^\s)>\]\"']+")
_CIT_RE = re.compile(r"\[\d+\]")


class SendMessageRequest(BaseModel):
    content: str


class CreateProjectRequest(BaseModel):
    name: str
    domain: str = "General Research"


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _usage_log_path() -> Path:
    file_store.sessions_dir.mkdir(parents=True, exist_ok=True)
    return file_store.sessions_dir / "usage_log.json"


def _load_usage_log() -> list[dict[str, Any]]:
    path = _usage_log_path()
    if not path.exists():
        return []
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return []


def _append_usage_log(entry: dict[str, Any]) -> list[dict[str, Any]]:
    log = _load_usage_log()
    log.append(entry)
    _usage_log_path().write_text(json.dumps(log, indent=2), encoding="utf-8")
    return log


def _load_chat(project_id: str) -> list[dict[str, Any]]:
    data = file_store.load_session(f"{project_id}_chat")
    return list(data.get("messages", []))


def _save_chat(project_id: str, messages: list[dict[str, Any]]) -> None:
    file_store.save_session(f"{project_id}_chat", {"messages": messages, "updatedAt": _now_iso()})


def _load_memory_state(project_id: str) -> dict[str, Any]:
    saved = file_store.load_session(f"{project_id}_memory")
    proj_dir = file_store.project_path(project_id)
    files = []
    for p in sorted(proj_dir.iterdir()):
        if p.is_file():
            stat = p.stat()
            files.append(
                {
                    "id": p.name,
                    "name": p.name,
                    "sizeBytes": stat.st_size,
                    "updatedAt": datetime.fromtimestamp(stat.st_mtime, tz=timezone.utc)
                    .date()
                    .isoformat(),
                    "content": p.read_text(encoding="utf-8", errors="ignore"),
                }
            )

    usage_for_project = [u for u in _load_usage_log() if u.get("projectId") == project_id]
    total_tokens = sum(u.get("tokensIn", 0) + u.get("tokensOut", 0) for u in usage_for_project)

    working = saved.get(
        "working",
        {
            "question": "",
            "tokensUsed": total_tokens,
            "windowSize": 65536,
            "plan": [],
            "checkedSources": [],
            "openGaps": [],
        },
    )
    if total_tokens > working.get("tokensUsed", 0):
        working["tokensUsed"] = total_tokens

    sessions = saved.get("sessions", [])
    return {
        "working": working,
        "files": files,
        "vector": {
            "documentCount": len({d["id"].split("#")[0] for d in vector_store.docs}),
            "chunkCount": len(vector_store.docs),
            "embeddingModel": "local-tfidf-v1 (chunk=800, overlap=120)",
            "lastIndexedAt": _now_iso(),
            "indexSizeMb": round(
                (vector_store.index_path.stat().st_size / (1024 * 1024))
                if vector_store.index_path.exists()
                else 0.0,
                3,
            ),
        },
        "sessions": sessions,
    }


def _record_turn_into_memory(
    project_id: str,
    query: str,
    assistant_msg: dict[str, Any],
    total_messages: int,
) -> None:
    state = _load_memory_state(project_id)
    working = state["working"]
    working["question"] = query
    working["tokensUsed"] = working.get("tokensUsed", 0) + assistant_msg["tokensIn"] + assistant_msg["tokensOut"]

    existing_urls = {s.get("url") for s in working.get("checkedSources", [])}
    for idx, url in enumerate(_URL_RE.findall(assistant_msg["content"])):
        clean_url = url.rstrip(".,;)")
        if clean_url not in existing_urls:
            existing_urls.add(clean_url)
            working.setdefault("checkedSources", []).append(
                {
                    "id": f"src-{int(datetime.now().timestamp() * 1000)}-{idx}",
                    "title": clean_url.split("/")[2] if len(clean_url.split("/")) > 2 else clean_url,
                    "url": clean_url,
                    "authority": "primary" if ("doi.org" in clean_url or "arxiv.org" in clean_url) else "secondary",
                }
            )

    sessions = state.get("sessions", [])
    sess_id = f"sess-{project_id}"
    updated_sess = {
        "id": sess_id,
        "title": query[:60],
        "projectId": project_id,
        "status": "active",
        "updatedAt": datetime.now(timezone.utc).date().isoformat(),
        "messageCount": total_messages,
    }
    sessions = [updated_sess] + [s for s in sessions if s.get("id") != sess_id]

    file_store.save_session(f"{project_id}_memory", {"working": working, "sessions": sessions})
    file_store.write_note(
        project_id,
        "notes.md",
        f"\n## {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')} — {query[:80]}\n\n{assistant_msg['content'][:1200]}\n",
        append=True,
    )
    vector_store.add_document(
        f"{project_id}:{assistant_msg['id']}",
        assistant_msg["content"],
        {"projectId": project_id, "query": query},
    )


def _est_cost(tokens_in: int, tokens_out: int) -> float:
    return round((tokens_in * 0.003 + tokens_out * 0.015) / 1000, 4)


def _percentile(values: list[int], pct: float) -> int:
    if not values:
        return 0
    s = sorted(values)
    idx = min(len(s) - 1, max(0, int(round((pct / 100.0) * (len(s) - 1)))))
    return s[idx]


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


def _projects_meta_path() -> Path:
    file_store.sessions_dir.mkdir(parents=True, exist_ok=True)
    return file_store.sessions_dir / "projects.json"


def _load_projects() -> list[dict[str, Any]]:
    meta_path = _projects_meta_path()
    if not meta_path.exists():
        return []
    try:
        data = json.loads(meta_path.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else []
    except Exception:
        return []


@app.get("/api/projects")
def list_projects() -> list[dict[str, Any]]:
    return _load_projects()


@app.post("/api/projects")
def create_project(body: CreateProjectRequest) -> dict[str, Any]:
    name = body.name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Project name cannot be empty.")
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or f"proj-{int(datetime.now().timestamp())}"
    projects = _load_projects()
    if any(p["id"] == slug for p in projects):
        slug = f"{slug}-{int(datetime.now().timestamp())}"
    new_proj = {
        "id": slug,
        "name": name,
        "domain": body.domain.strip() or "General Research",
        "updatedAt": datetime.now(timezone.utc).date().isoformat(),
    }
    file_store.project_path(slug)
    projects.insert(0, new_proj)
    _projects_meta_path().write_text(json.dumps(projects, indent=2), encoding="utf-8")
    return new_proj


@app.get("/api/projects/{project_id}/conversation")
def get_conversation(project_id: str) -> list[dict[str, Any]]:
    return _load_chat(project_id)


@app.post("/api/projects/{project_id}/messages")
def send_message(project_id: str, body: SendMessageRequest) -> dict[str, Any]:
    text = body.content.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Message content cannot be empty.")

    messages = _load_chat(project_id)
    user_msg = {
        "id": f"user-{int(datetime.now().timestamp() * 1000)}",
        "role": "user",
        "content": text,
        "createdAt": _now_iso(),
    }
    messages.append(user_msg)

    try:
        agent = ResearchAgent()
        result = agent.run_with_trace(text)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Agent execution failed: {exc}") from exc

    assistant_msg = {
        "id": f"msg-{int(datetime.now().timestamp() * 1000) + 1}",
        "role": "assistant",
        "content": result["content"],
        "createdAt": _now_iso(),
        "model": result["model"],
        "tokensIn": result["tokensIn"],
        "tokensOut": result["tokensOut"],
        "latencyMs": result["latencyMs"],
        "toolTrace": result["toolTrace"],
    }
    messages.append(assistant_msg)
    _save_chat(project_id, messages)
    _record_turn_into_memory(project_id, text, assistant_msg, len(messages))

    _append_usage_log(
        {
            "projectId": project_id,
            "date": datetime.now(timezone.utc).date().isoformat(),
            "model": result["model"],
            "tokensIn": result["tokensIn"],
            "tokensOut": result["tokensOut"],
            "latencyMs": result["latencyMs"],
            "toolTrace": result["toolTrace"],
            "citationCount": len(_CIT_RE.findall(result["content"])),
            "hasStructure": "## " in result["content"] and "## Sources" in result["content"],
        }
    )
    return assistant_msg


@app.get("/api/projects/{project_id}/memory")
def get_memory(project_id: str) -> dict[str, Any]:
    return _load_memory_state(project_id)


@app.patch("/api/projects/{project_id}/memory")
def update_memory(project_id: str, state: dict[str, Any]) -> dict[str, Any]:
    for f in state.get("files", []):
        name = f.get("name")
        if name:
            file_store.write_note(project_id, name, f.get("content", ""))
    file_store.save_session(
        f"{project_id}_memory",
        {"working": state.get("working", {}), "sessions": state.get("sessions", [])},
    )
    return _load_memory_state(project_id)


@app.delete("/api/projects/{project_id}/memory/{kind}")
@app.delete("/api/projects/{project_id}/memory/{kind}/{item_id}")
def delete_memory(project_id: str, kind: str, item_id: str | None = None) -> dict[str, Any]:
    state = _load_memory_state(project_id)
    if kind == "file" and item_id:
        target = file_store.project_path(project_id) / item_id
        if target.exists() and target.is_file():
            target.unlink()
    elif kind == "all":
        state["working"] = {
            "question": "",
            "tokensUsed": 0,
            "windowSize": 65536,
            "plan": [],
            "checkedSources": [],
            "openGaps": [],
        }
        file_store.save_session(f"{project_id}_memory", {"working": state["working"], "sessions": state["sessions"]})
    elif kind == "gap" and item_id:
        state["working"]["openGaps"] = [g for g in state["working"].get("openGaps", []) if g.get("id") != item_id]
        file_store.save_session(f"{project_id}_memory", {"working": state["working"], "sessions": state["sessions"]})
    elif kind == "source" and item_id:
        state["working"]["checkedSources"] = [
            s for s in state["working"].get("checkedSources", []) if s.get("id") != item_id
        ]
        file_store.save_session(f"{project_id}_memory", {"working": state["working"], "sessions": state["sessions"]})
    elif kind == "session" and item_id:
        state["sessions"] = [s for s in state.get("sessions", []) if s.get("id") != item_id]
        file_store.save_session(f"{project_id}_memory", {"working": state["working"], "sessions": state["sessions"]})
    return _load_memory_state(project_id)


@app.get("/api/usage")
def get_usage() -> dict[str, Any]:
    log = _load_usage_log()
    total_in = sum(u.get("tokensIn", 0) for u in log)
    total_out = sum(u.get("tokensOut", 0) for u in log)
    total_calls = sum(len(u.get("toolTrace", [])) for u in log)
    avg_lat = round(sum(u.get("latencyMs", 0) for u in log) / len(log) / 1000, 2) if log else 0.0
    est_cost = _est_cost(total_in, total_out)

    by_day: dict[str, dict[str, Any]] = defaultdict(lambda: {"tokensIn": 0, "tokensOut": 0, "costUsd": 0.0})
    by_model: dict[str, dict[str, Any]] = defaultdict(
        lambda: {"calls": 0, "tokensIn": 0, "tokensOut": 0, "latencies": []}
    )
    for u in log:
        d = u.get("date", datetime.now(timezone.utc).date().isoformat())
        by_day[d]["tokensIn"] += u.get("tokensIn", 0)
        by_day[d]["tokensOut"] += u.get("tokensOut", 0)
        by_day[d]["costUsd"] = round(
            by_day[d]["costUsd"] + _est_cost(u.get("tokensIn", 0), u.get("tokensOut", 0)), 4
        )
        m = u.get("model", "claude-sonnet-4-5")
        by_model[m]["calls"] += 1
        by_model[m]["tokensIn"] += u.get("tokensIn", 0)
        by_model[m]["tokensOut"] += u.get("tokensOut", 0)
        by_model[m]["latencies"].append(u.get("latencyMs", 0))

    daily_usage = [{"date": d, **vals} for d, vals in sorted(by_day.items())]
    if not daily_usage:
        today = datetime.now(timezone.utc).date().isoformat()
        daily_usage = [{"date": today, "tokensIn": 0, "tokensOut": 0, "costUsd": 0.0}]

    model_breakdown = [
        {
            "model": m,
            "calls": info["calls"],
            "tokensIn": info["tokensIn"],
            "tokensOut": info["tokensOut"],
            "costUsd": _est_cost(info["tokensIn"], info["tokensOut"]),
            "p95LatencyMs": _percentile(info["latencies"], 95),
        }
        for m, info in by_model.items()
    ]

    token_spark = [d["tokensIn"] + d["tokensOut"] for d in daily_usage]
    cost_spark = [d["costUsd"] for d in daily_usage]

    return {
        "kpis": [
            {"id": "tokens", "label": "Tokens (In / Out)", "value": f"{total_in:,} / {total_out:,}", "delta": f"{len(log)} turns logged", "deltaPositive": True, "sparkline": token_spark},
            {"id": "cost", "label": "Estimated Cost", "value": f"${est_cost:.4f}", "delta": "live usage", "deltaPositive": True, "sparkline": cost_spark},
            {"id": "tools", "label": "Tool Calls", "value": str(total_calls), "delta": "live usage", "deltaPositive": True, "sparkline": [total_calls]},
            {"id": "latency", "label": "Avg Latency", "value": f"{avg_lat}s", "delta": "live usage", "deltaPositive": True, "sparkline": [avg_lat]},
            {"id": "cache", "label": "Cache Hit Rate", "value": "0.0%", "delta": "live mode", "deltaPositive": True, "sparkline": [0]},
        ],
        "modelBreakdown": model_breakdown,
        "sessionVs7dAvg": [
            {
                "metric": "Tokens / Turn",
                "currentSession": (total_in + total_out) // max(1, len(log)),
                "sevenDayAvg": (total_in + total_out) // max(1, len(log)),
                "unit": "tok",
            },
            {
                "metric": "Tool Calls / Turn",
                "currentSession": round(total_calls / max(1, len(log)), 1),
                "sevenDayAvg": round(total_calls / max(1, len(log)), 1),
                "unit": "calls",
            },
        ],
        "dailyUsage": daily_usage,
        "costByAgent": [
            {"agent": "ResearchAgent (Lead)", "role": "lead", "costUsd": est_cost, "sharePct": 100.0 if est_cost > 0 else 0.0}
        ],
    }


@app.get("/api/analytics")
def get_analytics(range: str = "14d") -> dict[str, Any]:
    days = 7 if range == "7d" else 30 if range == "30d" else 14
    cutoff = (datetime.now(timezone.utc).date() - timedelta(days=days)).isoformat()
    log = [u for u in _load_usage_log() if u.get("date", "") >= cutoff]

    by_day: dict[str, dict[str, Any]] = defaultdict(
        lambda: {"tokensIn": 0, "tokensOut": 0, "costUsd": 0.0, "toolErrors": 0}
    )
    tool_stats: dict[str, list[dict[str, Any]]] = defaultdict(list)
    proj_stats: dict[str, dict[str, Any]] = defaultdict(
        lambda: {"sessions": 0, "tokens": 0, "costUsd": 0.0, "reportsGenerated": 0}
    )

    total_citations = 0
    structured_count = 0
    for u in log:
        d = u.get("date", datetime.now(timezone.utc).date().isoformat())
        tin, tout = u.get("tokensIn", 0), u.get("tokensOut", 0)
        cost = _est_cost(tin, tout)
        by_day[d]["tokensIn"] += tin
        by_day[d]["tokensOut"] += tout
        by_day[d]["costUsd"] = round(by_day[d]["costUsd"] + cost, 4)

        for tc in u.get("toolTrace", []):
            tool_stats[tc.get("tool", "unknown")].append(tc)
            if tc.get("status") == "error":
                by_day[d]["toolErrors"] += 1

        pid = u.get("projectId", "default")
        proj_stats[pid]["sessions"] += 1
        proj_stats[pid]["tokens"] += tin + tout
        proj_stats[pid]["costUsd"] = round(proj_stats[pid]["costUsd"] + cost, 4)
        proj_stats[pid]["reportsGenerated"] += 1

        total_citations += u.get("citationCount", 0)
        if u.get("hasStructure"):
            structured_count += 1

    series = [
        {
            "date": d,
            "tokensIn": v["tokensIn"],
            "tokensOut": v["tokensOut"],
            "costUsd": v["costUsd"],
            "toolErrors": v["toolErrors"],
            "modelRetries": 0,
            "timeouts": 0,
            "primaryPct": 100,
            "officialPct": 0,
            "journalismPct": 0,
            "secondaryPct": 0,
            "unverifiedPct": 0,
        }
        for d, v in sorted(by_day.items())
    ]

    total_tool_calls = sum(len(v) for v in tool_stats.values()) or 1
    tools = []
    for tname, calls in tool_stats.items():
        durs = [int(c.get("durationMs", 0)) for c in calls]
        errs = sum(1 for c in calls if c.get("status") == "error")
        tools.append(
            {
                "tool": tname,
                "calls": len(calls),
                "sharePct": round(len(calls) * 100 / total_tool_calls, 1),
                "avgLatencyMs": round(sum(durs) / len(durs)) if durs else 0,
                "errorRatePct": round(errs * 100 / len(calls), 1) if calls else 0.0,
                "p50Ms": _percentile(durs, 50),
                "p95Ms": _percentile(durs, 95),
                "p99Ms": _percentile(durs, 99),
            }
        )

    n_turns = len(log)
    struct_pct = round(structured_count * 100 / n_turns, 1) if n_turns else 0.0
    cit_pct = 100.0 if total_citations > 0 else 0.0

    return {
        "range": range,
        "series": series,
        "tools": tools,
        "evalGauges": [
            {"id": "citation", "label": "Citation Coverage", "valuePct": cit_pct, "targetPct": 90, "history": [cit_pct]},
            {"id": "structure", "label": "Structure Compliance", "valuePct": struct_pct, "targetPct": 95, "history": [struct_pct]},
        ],
        "skills": [],
        "funnel": [
            {"step": "Queries", "count": n_turns, "conversionPct": 100 if n_turns else 0},
            {"step": "Tool Calls", "count": sum(len(v) for v in tool_stats.values()), "conversionPct": 100 if n_turns else 0},
            {"step": "Citations", "count": total_citations, "conversionPct": 100 if total_citations else 0},
        ],
        "topProjects": [{"project": pid, **vals} for pid, vals in proj_stats.items()],
    }
