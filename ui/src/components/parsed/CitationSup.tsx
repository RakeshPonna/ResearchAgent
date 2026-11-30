import type { ParsedSource } from '../../types';

interface CitationSupProps {
  index: number;
  source?: ParsedSource;
  onSelect: (index: number) => void;
}

export function CitationSup({ index, source, onSelect }: CitationSupProps) {
  const tooltip = source
    ? `${source.title}${source.url ? ` — ${source.url}` : ''}`
    : `Source [${index}]`;

  return (
    <button
      type="button"
      onClick={() => onSelect(index)}
      title={tooltip}
      aria-label={`Jump to source ${index}: ${source?.title ?? ''}`}
      className="mx-0.5 inline-flex -translate-y-0.5 items-center rounded bg-indigo-500/20 px-1.5 py-0.2 text-[11px] font-semibold text-indigo-300 ring-1 ring-indigo-500/40 hover:bg-indigo-500/35 focus:outline-none focus:ring-2 focus:ring-amber-400/70"
    >
      [{index}]
    </button>
  );
}
