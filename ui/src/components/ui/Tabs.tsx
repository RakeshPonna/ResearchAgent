import type { ReactNode } from 'react';

export interface TabItem {
  id: string;
  label: string;
  badge?: string | number;
}

interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  rightSlot?: ReactNode;
}

export function Tabs({ items, activeId, onChange, rightSlot }: TabsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
      <div role="tablist" className="flex flex-wrap gap-1">
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={active}
              onClick={() => onChange(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400/60 ${
                active
                  ? 'bg-elevated text-amber-300 border border-amber-500/30'
                  : 'text-ink-muted hover:text-ink hover:bg-elevated/60'
              }`}
            >
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="rounded bg-subtle px-1.5 py-0.5 text-[10px] text-ink-muted">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {rightSlot}
    </div>
  );
}
