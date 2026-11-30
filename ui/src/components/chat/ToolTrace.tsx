import { ChevronDown, ChevronRight, Terminal } from 'lucide-react';
import { useState } from 'react';
import type { InvestigationPlanStep, ToolCallTrace } from '../../types';
import { Badge } from '../ui/Badge';
import { PlanCard } from './PlanCard';

interface ToolTraceProps {
  plan?: InvestigationPlanStep[];
  traces: ToolCallTrace[];
}

export function ToolTrace({ plan = [], traces }: ToolTraceProps) {
  const [open, setOpen] = useState(false);

  if (traces.length === 0 && plan.length === 0) return null;

  const totalMs = traces.reduce((acc, t) => acc + t.durationMs, 0);

  return (
    <div className="mt-3 rounded-md border border-border bg-canvas/70">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-3 py-2 text-xs text-ink-muted hover:text-ink focus:outline-none focus:ring-2 focus:ring-amber-400/60"
      >
        <span className="inline-flex items-center gap-2 font-medium">
          {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          <Terminal className="h-3.5 w-3.5 text-amber-400" />
          <span>Investigation Trace</span>
          <Badge tone="default">{traces.length} tool calls</Badge>
        </span>
        <span className="font-mono text-[11px] text-ink-dim">
          {(totalMs / 1000).toFixed(2)}s total
        </span>
      </button>

      {open && (
        <div className="space-y-3 border-t border-border p-3">
          {plan.length > 0 && <PlanCard steps={plan} />}
          <div className="space-y-1.5">
            {traces.map((t) => (
              <div
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded border border-border-muted bg-surface px-2.5 py-1.5 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Badge tone={t.status === 'success' ? 'green' : t.status === 'error' ? 'red' : 'amber'}>
                    {t.tool}
                  </Badge>
                  <span className="truncate font-mono text-[11px] text-ink-muted" title={t.query}>
                    {t.query}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono text-[11px] text-ink-dim shrink-0">
                  <span>{t.resultCount} hits</span>
                  <span>{t.durationMs}ms</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
