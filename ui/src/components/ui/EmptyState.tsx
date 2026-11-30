import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  guidance: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, guidance, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface/50 px-6 py-10 text-center">
      <Icon className="h-6 w-6 text-ink-dim mb-2" aria-hidden="true" />
      <p className="text-sm font-medium text-ink">{title}</p>
      <p className="mt-1 text-xs text-ink-dim max-w-sm">{guidance}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
