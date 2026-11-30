import { ExternalLink } from 'lucide-react';
import type { ParsedSource } from '../../types';
import { Badge } from '../ui/Badge';

interface SourceListProps {
  sources: ParsedSource[];
  highlightedIndex: number | null;
}

const AUTHORITY_TONE = {
  primary: 'green',
  official: 'blue',
  journalism: 'amber',
  secondary: 'default',
  unverified: 'gray',
} as const;

export function SourceList({ sources, highlightedIndex }: SourceListProps) {
  if (sources.length === 0) return null;

  return (
    <section className="mt-6 border-t border-border pt-4" aria-label="Sources">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-dim">
        Sources ({sources.length})
      </h3>
      <ol className="space-y-2">
        {sources.map((src) => {
          const isHighlighted = highlightedIndex === src.index;
          return (
            <li
              key={src.index}
              id={`source-item-${src.index}`}
              className={`flex items-start justify-between gap-3 rounded-md border px-3 py-2 text-xs transition-colors ${
                isHighlighted
                  ? 'border-amber-400 bg-amber-500/10'
                  : 'border-border-muted bg-elevated/40'
              }`}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono font-semibold text-indigo-300">[{src.index}]</span>
                  <span className="text-ink font-medium">{src.title}</span>
                  <Badge tone={AUTHORITY_TONE[src.authority]}>{src.authority}</Badge>
                </div>
                {src.url && (
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-amber-300 hover:underline break-all"
                  >
                    <span>{src.url}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
