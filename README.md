# ResearchAgent

**ResearchAgent** is an investigative research and academic analysis platform built for the education and research domain. It turns open-ended questions into structured, citation-backed deliverables—NYT-style long-form reports, literature reviews, and evidence syntheses—paired with a full-stack React + FastAPI workspace for inspecting sources, memory, token usage, and evaluation metrics.

---

## Screenshots

### Investigation Chat & Parsed Report
![Investigation Chat](docs/png/chat.png)

### Memory Management
![Memory Management](docs/png/memory.png)

### Usage Overview
![Usage Overview](docs/png/usage.png)

### Detailed Analytics
![Detailed Analytics](docs/png/analytics.png)

---

## Architecture

```mermaid
flowchart TB
    subgraph UI["Frontend (ui/ — React 18 + Vite + Tailwind + Zustand)"]
        Chat["/chat — Parsed Report, Citations & JSON Inspector"]
        MemUI["/memory — Working Memory, Files, Vector & Sessions"]
        UsageUI["/usage — KPIs, Model Breakdown & Daily Usage"]
        AnalyticsUI["/analytics — Trends, Latencies, Eval Gauges & Funnel"]
    end

    subgraph API["Backend API (src/api/server.py — FastAPI)"]
        Routes["REST Endpoints (/api/projects, /messages, /memory, /usage, /analytics)"]
    end

    subgraph Core["Agent Core & Toolchain (src/)"]
        Loop["ResearchAgent Loop (prompts/system/research-agent.md)"]
        Skills["External Skill Loader (src/agent/core/skills.py)"]
        Tools["Tools: Web Search, Page Fetch, Semantic Scholar, Crossref, OpenAlex, arXiv, PubMed, Python Runner, File I/O"]
    end

    subgraph Storage["Persistence (memory/)"]
        Projects["memory/projects/ — notes.md, outline.md, sources.csv"]
        Sessions["memory/sessions/ — chat history & usage_log.json"]
        Vector["memory/vector/ — Local TF-IDF index"]
    end

    UI -->|HTTP / JSON| Routes
    Routes --> Loop
    Loop --> Skills
    Loop --> Tools
    Routes --> Projects
    Routes --> Sessions
    Routes --> Vector
```

---

## Investigation & Data Flow

1. **Project Scoping** — In live mode, you create or select a research project in the sidebar (`+ New`). Each project maintains isolated chat history, working memory, notes, and source lists.
2. **Investigation Protocol** — When a query is submitted in `/chat`:
   - `ResearchAgent` loads the system prompt (`prompts/system/research-agent.md`) and discovers available on-demand skills from `SKILLS_DIR`.
   - The agent decomposes the question, searches academic and web tools (`semantic_scholar`, `openalex`, `crossref`, `arxiv`, `pubmed`, `web_search`, `fetch_page`), and wraps all external tool outputs as untrusted data.
   - The final deliverable is structured into **Title**, **Standfirst**, **Key Findings**, **Body**, **Analysis**, **Limitations & Open Questions**, and numbered **Sources** with inline confidence labels (`[CONFIRMED]`, `[SINGLE-SOURCED]`, `[CONFLICTED]`, `[UNVERIFIED]`, `[INFERENCE]`, `[PREPRINT]`).
3. **Parsed UI Rendering** — The frontend (`ui/src/services/parser.ts`) parses the Markdown report into structured sections, interactive `[n]` citation chips linked to the `SourceList`, color-coded evidence badges, a collapsible `ToolTrace`, and a `ParsedInspector` JSON drawer.
4. **Memory, Usage & Analytics Tracking** — Each completed turn updates `memory/projects/<project>/notes.md`, indexes the response into `memory/vector/index.json`, updates working memory (`checkedSources`, `tokensUsed`), and logs token/latency/tool telemetry to `memory/sessions/usage_log.json` for `/usage` and `/analytics`.

---

## Repository Structure

```text
research-agent/
├── config/                  # Runtime YAML configs (agents, tools, mcp, memory, evals)
├── prompts/                 # System, orchestration, and subagent prompts
├── src/
│   ├── agent/
│   │   ├── core/            # Agent loop, config loader, skill registry, CLI
│   │   └── memory/          # Working memory, project file store, local vector store
│   ├── tools/               # Web search, page fetch, academic APIs, code runner, file I/O
│   ├── connectors/          # MCP client configuration loader
│   └── api/                 # FastAPI server (server.py)
├── ui/                      # Vite + React 18 + TypeScript + Tailwind frontend
├── memory/                  # Runtime project files, vector index, and session logs
├── evals/                   # Golden cases, rubrics, runners, and reports
├── docs/                    # Architecture docs and UI screenshots (docs/png/)
├── scripts/                 # Launch scripts (run_api.sh, run_agent.sh, run_evals.sh)
└── tests/                   # Pytest suite (API + core unit tests)
```

---

## Setup & Installation

### Prerequisites
- **Python 3.11+** with [`uv`](https://docs.astral.sh/uv/)
- **Node.js 18+** with `npm`

### 1. Backend Setup

```bash
# Clone and enter the repository
cd research-agent

# Install Python dependencies
uv sync --extra dev

# Configure environment variables
cp .env.example .env
# Edit .env and set your API key, MODEL_NAME, and SKILLS_DIR
```

### 2. Frontend Setup

```bash
cd ui
npm install

# Configure UI mode
cp .env.example .env
```

In `ui/.env`:
- `VITE_USE_MOCK=false` — connects to the live FastAPI backend (`http://localhost:8000`)
- `VITE_USE_MOCK=true` — runs offline with built-in mock datasets

---

## Running the Application

Start the backend API and frontend dev server in two terminals:

```bash
# Terminal 1 — FastAPI backend (port 8000)
./scripts/run_api.sh
```

```bash
# Terminal 2 — React UI (port 5173)
cd ui && npm run dev
```

Open `http://localhost:5173` in your browser (`/chat`, `/memory`, `/usage`, `/analytics`).

### CLI Mode (Headless)

You can also run `ResearchAgent` directly from the terminal:

```bash
./scripts/run_agent.sh "What does recent meta-analytic evidence say about AI tutoring in K-12 math?"
```

---

## Testing & Build Verification

```bash
# Backend unit & API tests
uv run pytest -v

# Frontend type-check & production build
cd ui && npm run lint && npm run build
```
