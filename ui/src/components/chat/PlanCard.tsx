import { CheckCircle2, Circle } from 'lucide-react';
import type { InvestigationPlanStep } from '../../types';

export function PlanCard({ steps }: { steps: InvestigationPlanStep[] }) {
  if (!steps.length) return null;

  return (
    <div className="rounded-md border border-border bg-elevated/40 p-3">
      <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-dim">
        Investigation Plan
      </div>
      <ul className="space-y-1.5">
        {steps.map((step) => (
          <li key={step.id} className="flex items-start gap-2 text-xs text-ink-muted">
            {step.completed ? (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
            ) : (
              <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-dim" />
            )}
            <span>{step.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
