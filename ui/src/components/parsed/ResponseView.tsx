import { Braces, Check, Copy } from 'lucide-react';
import { Fragment, useState, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useChatStore } from '../../stores/chatStore';
import type { EvidenceLabel, ParsedResponse, ParsedSource } from '../../types';
import { Button } from '../ui/Button';
import { CitationSup } from './CitationSup';
import { EvidenceBadge } from './EvidenceBadge';
import { RawToggle } from './RawToggle';
import { SourceList } from './SourceList';

const TOKEN_RE =
  /(\[(?:CONFIRMED|SINGLE-SOURCED|CONFLICTED|UNVERIFIED|INFERENCE|PREPRINT)\]|\[\d+\])/g;

function renderInlineTokens(
  text: string,
  sources: ParsedSource[],
  onSelectCitation: (idx: number) => void,
): ReactNode[] {
  return text.split(TOKEN_RE).map((part, idx) => {
    const labelMatch = part.match(
      /^\[(CONFIRMED|SINGLE-SOURCED|CONFLICTED|UNVERIFIED|INFERENCE|PREPRINT)\]$/,
    );
    if (labelMatch) {
      return <EvidenceBadge key={idx} label={labelMatch[1] as EvidenceLabel} />;
    }
    const citMatch = part.match(/^\[(\d+)\]$/);
    if (citMatch) {
      const n = Number(citMatch[1]);
      const src = sources.find((s) => s.index === n);
      return <CitationSup key={idx} index={n} source={src} onSelect={onSelectCitation} />;
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function processChildren(
  children: ReactNode,
  sources: ParsedSource[],
  onSelectCitation: (idx: number) => void,
): ReactNode {
  if (typeof children === 'string') {
    return renderInlineTokens(children, sources, onSelectCitation);
  }
  if (Array.isArray(children)) {
    return children.map((child, idx) => (
      <Fragment key={idx}>{processChildren(child, sources, onSelectCitation)}</Fragment>
    ));
  }
  return children;
}

function toBibTeX(sources: ParsedSource[]): string {
  return sources
    .map((s) => {
      const key = `source${s.index}_${s.year ?? 'nd'}`;
      return `@misc{${key},\n  title = {${s.title}},\n  year = {${s.year ?? 'n.d.'}},\n  howpublished = {${s.url ?? ''}}\n}`;
    })
    .join('\n\n');
}

interface ResponseViewProps {
  messageId: string;
  parsed: ParsedResponse;
}

export function ResponseView({ messageId, parsed }: ResponseViewProps) {
  const [mode, setMode] = useState<'rendered' | 'raw'>('rendered');
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const { openInspector, inspectorMessageId, highlightedSourceIndex, highlightSource } =
    useChatStore();

  const handleCitationClick = (index: number) => {
    highlightSource(index);
    const el = document.getElementById(`source-item-${index}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleCopy = (text: string, kind: string) => {
    void navigator.clipboard?.writeText(text);
    setCopiedType(kind);
    setTimeout(() => setCopiedType(null), 1500);
  };

  const mdComponents = {
    p: ({ children }: { children?: ReactNode }) => (
      <p className="my-2.5 text-sm leading-relaxed text-ink-muted">
        {processChildren(children, parsed.sources, handleCitationClick)}
      </p>
    ),
    li: ({ children }: { children?: ReactNode }) => (
      <li className="my-1 text-sm leading-relaxed text-ink-muted">
        {processChildren(children, parsed.sources, handleCitationClick)}
      </li>
    ),
    td: ({ children }: { children?: ReactNode }) => (
      <td className="border border-border px-3 py-2 text-xs text-ink-muted">
        {processChildren(children, parsed.sources, handleCitationClick)}
      </td>
    ),
    th: ({ children }: { children?: ReactNode }) => (
      <th className="border border-border bg-elevated px-3 py-2 text-left text-xs font-semibold text-ink">
        {children}
      </th>
    ),
    table: ({ children }: { children?: ReactNode }) => (
      <div className="my-4 overflow-x-auto rounded-md border border-border">
        <table className="w-full border-collapse">{children}</table>
      </div>
    ),
  };

  return (
    <article className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <RawToggle mode={mode} onChange={setMode} />
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant="ghost" onClick={() => handleCopy(parsed.raw, 'md')}>
            {copiedType === 'md' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>Copy MD</span>
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => handleCopy(parsed.raw.replace(/[#*`]/g, ''), 'txt')}
          >
            {copiedType === 'txt' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>Plain Text</span>
          </Button>
          <Button size="sm" variant="ghost" onClick={() => handleCopy(toBibTeX(parsed.sources), 'bib')}>
            {copiedType === 'bib' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>BibTeX</span>
          </Button>
          <Button
            size="sm"
            variant={inspectorMessageId === messageId ? 'primary' : 'secondary'}
            onClick={() =>
              openInspector(inspectorMessageId === messageId ? null : messageId)
            }
          >
            <Braces className="h-3.5 w-3.5" />
            <span>JSON Inspector</span>
          </Button>
        </div>
      </div>

      {mode === 'raw' ? (
        <pre className="overflow-x-auto rounded-md border border-border bg-canvas p-4 font-mono text-xs leading-relaxed text-ink-muted whitespace-pre-wrap">
          {parsed.raw}
        </pre>
      ) : (
        <div className="space-y-5">
          <header className="space-y-2 border-b border-border-muted pb-4">
            <h1 className="font-serif text-2xl font-bold leading-snug text-ink">
              {parsed.title}
            </h1>
            {parsed.standfirst && (
              <p className="text-sm italic leading-relaxed text-slate-300">
                {processChildren(parsed.standfirst, parsed.sources, handleCitationClick)}
              </p>
            )}
          </header>

          {parsed.keyFindings.length > 0 && (
            <section className="rounded-md border border-amber-500/25 bg-amber-500/5 p-4">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                Key Findings
              </h2>
              <ul className="list-disc space-y-1.5 pl-4">
                {parsed.keyFindings.map((item, idx) => (
                  <li key={idx} className="text-sm leading-relaxed text-ink">
                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ p: ({ children }) => <>{processChildren(children, parsed.sources, handleCitationClick)}</> }}>
                      {item}
                    </ReactMarkdown>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {parsed.bodySections.map((sec) => (
            <section key={sec.id} className="space-y-2">
              {sec.level === 2 ? (
                <h2 className="text-base font-semibold text-ink border-b border-border-muted pb-1">
                  {sec.heading}
                </h2>
              ) : (
                <h3 className="text-sm font-semibold text-ink">{sec.heading}</h3>
              )}
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
                {sec.content}
              </ReactMarkdown>
            </section>
          ))}

          {parsed.analysis && (
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-ink border-b border-border-muted pb-1">
                Analysis
              </h2>
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
                {parsed.analysis}
              </ReactMarkdown>
            </section>
          )}

          {parsed.limitations.length > 0 && (
            <section className="space-y-2 rounded-md border border-border bg-elevated/30 p-3.5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-dim">
                Limitations &amp; Open Questions
              </h2>
              <ul className="list-disc space-y-1 pl-4 text-xs text-ink-muted">
                {parsed.limitations.map((lim, idx) => (
                  <li key={idx}>
                    {processChildren(lim, parsed.sources, handleCitationClick)}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <SourceList
            sources={parsed.sources}
            highlightedIndex={highlightedSourceIndex}
          />
        </div>
      )}
    </article>
  );
}
