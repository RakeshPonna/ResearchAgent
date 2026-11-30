#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Usage: $0 <agent-name>"
  exit 1
fi

NAME="$1"
PROMPT_FILE="$(dirname "$0")/../prompts/subagents/${NAME}.md"
if [ -e "$PROMPT_FILE" ]; then
  echo "Already exists: $PROMPT_FILE"
  exit 1
fi

cat > "$PROMPT_FILE" <<EOF
# ${NAME}

You are **${NAME}**, a specialist subagent supporting ResearchAgent.

## Responsibilities
- Define clear responsibilities here.

## Rules
- Every factual claim must carry a verifiable URL, DOI, or arXiv ID.
EOF

echo "Created $PROMPT_FILE (remember to register it in config/agents.yaml)."
