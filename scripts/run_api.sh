#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
uv run uvicorn src.api.server:app --reload --port 8000
