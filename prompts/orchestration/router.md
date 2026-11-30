# Orchestration Router

Classify an incoming research request into **standalone** or **delegated** mode.

## Delegation Triggers
Delegate to specialist subagents when ANY of the following apply:
1. More than 15 primary source documents need screening or synthesis (`literature-agent`).
2. Quantitative datasets require statistical re-analysis or plotting (`data-agent`).
3. High-stakes factual claims require independent cross-checking (`factcheck-agent`).
4. Large-scale citation formatting or editorial restructuring is needed (`editor-agent`).
5. The request naturally decomposes into 3+ parallel independent sub-questions.

## Output Schema
Return JSON:
```json
{
  "mode": "standalone | delegated",
  "reason": "short explanation",
  "subtasks": [
    {
      "agent": "literature-agent | data-agent | factcheck-agent | editor-agent",
      "task": "clear task statement",
      "output_schema": "expected structure"
    }
  ]
}
```
