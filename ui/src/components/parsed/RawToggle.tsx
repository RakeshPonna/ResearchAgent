import { Code2, FileText } from 'lucide-react';

interface RawToggleProps {
  mode: 'rendered' | 'raw';
  onChange: (mode: 'rendered' | 'raw') => void;
}

export function RawToggle({ mode, onChange }: RawToggleProps) {
  return (
    <div className="inline-flex rounded-md border border-border bg-elevated p-0.5 text-xs">
      <button
        type="button"
        onClick={() => onChange('rendered')}
        className={`inline-flex items-center gap-1 rounded px-2 py-1 ${
          mode === 'rendered' ? 'bg-surface text-amber-300 font-medium' : 'text-ink-muted hover:text-ink'
        }`}
      >
        <FileText className="h-3.5 w-3.5" />
        <span>Rendered</span>
      </button>
      <button
        type="button"
        onClick={() => onChange('raw')}
        className={`inline-flex items-center gap-1 rounded px-2 py-1 ${
          mode === 'raw' ? 'bg-surface text-amber-300 font-medium' : 'text-ink-muted hover:text-ink'
        }`}
      >
        <Code2 className="h-3.5 w-3.5" />
        <span>Raw MD</span>
      </button>
    </div>
  );
}
