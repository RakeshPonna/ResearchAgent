import type { ReactNode } from 'react';

interface BadgeProps {
  tone?: 'default' | 'green' | 'amber' | 'red' | 'gray' | 'blue' | 'purple';
  className?: string;
  children: ReactNode;
}

const TONES: Record<NonNullable<BadgeProps['tone']>, string> = {
  default: 'bg-elevated text-ink-muted border-border',
  green: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  red: 'bg-red-500/15 text-red-300 border-red-500/40',
  gray: 'bg-slate-500/20 text-slate-300 border-slate-500/40',
  blue: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  purple: 'bg-purple-500/15 text-purple-300 border-purple-500/40',
};

export function Badge({ tone = 'default', className = '', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-medium tracking-wide ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
