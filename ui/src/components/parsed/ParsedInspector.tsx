import { Check, ChevronDown, ChevronRight, Copy, X } from 'lucide-react';
import { useState } from 'react';
import type { ParsedResponse } from '../../types';
import { Button } from '../ui/Button';

interface JsonNodeProps {
  label: string;
  value: unknown;
  path: string;
  onCopyPath: (path: string) => void;
  depth?: number;
}

function JsonNode({ label, value, path, onCopyPath, depth = 0 }: JsonNodeProps) {
  const [expanded, setExpanded] = useState(depth < 2);
  const isObject = typeof value === 'object' && value !== null;

  if (!isObject) {
    const display = typeof value === 'string' ? `"${value}"` : String(value);
    const color =
      typeof value === 'string'
        ? 'text-emerald-300'
        : typeof value === 'number'
        ? 'text-amber-300'
        : 'text-sky-300';
    return (
      <div className="group flex items-start justify-between gap-2 py-0.5 pl-3 font-mono text-[11px] hover:bg-elevated/60 rounded">
        <div className="min-w-0 break-words">
          <span className="text-indigo-300">{label}: </span>
          <span className={color}>{display}</span>
        </div>
        <button
          type="button"
          onClick={() => onCopyPath(path)}
          aria-label={`Copy path ${path}`}
          className="opacity-0 group-hover:opacity-100 text-[10px] text-ink-dim hover:text-ink shrink-0"
        >
          path
        </button>
      </div>
    );
  }

  const entries = Array.isArray(value)
    ? value.map((item, idx) => [String(idx), item] as const)
    : Object.entries(value as Record<string, unknown>);

  return (
    <div className="font-mono text-[11px]">
      <div className="group flex items-center justify-between gap-2 rounded py-0.5 px-1 hover:bg-elevated/60">
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="flex items-center gap-1 text-left text-ink"
        >
          {expanded ? <ChevronDown className="h-3 w-3 text-ink-dim" /> : <ChevronRight className="h-3 w-3 text-ink-dim" />}
          <span className="text-indigo-300">{label}</span>
          <span className="text-ink-dim">
            {Array.isArray(value) ? `[${entries.length}]` : `{${entries.length}}`}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onCopyPath(path)}
          aria-label={`Copy path ${path}`}
          className="opacity-0 group-hover:opacity-100 text-[10px] text-ink-dim hover:text-ink"
        >
          path
        </button>
      </div>
      {expanded && (
        <div className="ml-3 border-l border-border-muted pl-2">
          {entries.map(([k, v]) => (
            <JsonNode
              key={k}
              label={k}
              value={v}
              path={Array.isArray(value) ? `${path}[${k}]` : `${path}.${k}`}
              onCopyPath={onCopyPath}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface ParsedInspectorProps {
  parsed: ParsedResponse | null;
  onClose: () => void;
}

export function ParsedInspector({ parsed, onClose }: ParsedInspectorProps) {
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);

  if (!parsed) return null;

  const copyText = (text: string, label: string) => {
    void navigator.clipboard?.writeText(text);
    setCopiedMsg(label);
    setTimeout(() => setCopiedMsg(null), 1500);
  };

  return (
    <aside
      aria-label="ParsedResponse JSON inspector"
      className="flex h-full w-96 shrink-0 flex-col border-l border-border bg-surface max-xl:fixed max-xl:right-0 max-xl:top-14 max-xl:bottom-0 max-xl:z-40 max-xl:shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink">
            ParsedResponse Inspector
          </h3>
          <p className="text-[11px] text-ink-dim">Interactive JSON tree</p>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => copyText(JSON.stringify(parsed, null, 2), 'JSON')}
          >
            {copiedMsg === 'JSON' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedMsg === 'JSON' ? 'Copied' : 'Copy JSON'}</span>
          </Button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close JSON inspector"
            className="rounded p-1 text-ink-muted hover:bg-elevated hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {copiedMsg && copiedMsg !== 'JSON' && (
        <div className="bg-emerald-500/15 px-4 py-1 text-[11px] text-emerald-300 border-b border-emerald-500/30">
          Copied path: <span className="font-mono">{copiedMsg}</span>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3">
        <JsonNode
          label="parsed"
          value={parsed}
          path="parsed"
          onCopyPath={(p) => copyText(p, p)}
        />
      </div>
    </aside>
  );
}
