import { Bot, User } from 'lucide-react';
import type { Message } from '../../types';
import { ResponseView } from '../parsed/ResponseView';
import { ToolTrace } from './ToolTrace';

export function MessageBubble({ message }: { message: Message }) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="flex max-w-2xl items-start gap-2.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-4 py-3 text-sm text-ink">
          <User className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" />
          <p className="leading-relaxed">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-surface p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-dim">
        <span className="inline-flex items-center gap-1.5 font-medium text-amber-300">
          <Bot className="h-3.5 w-3.5" />
          <span>ResearchAgent</span>
        </span>
        <div className="flex items-center gap-3 font-mono">
          {message.model && <span>{message.model}</span>}
          {message.tokensIn !== undefined && message.tokensOut !== undefined && (
            <span>
              {message.tokensIn.toLocaleString()} in / {message.tokensOut.toLocaleString()} out
            </span>
          )}
          {message.latencyMs !== undefined && <span>{(message.latencyMs / 1000).toFixed(2)}s</span>}
        </div>
      </div>

      {message.parsed ? (
        <ResponseView messageId={message.id} parsed={message.parsed} />
      ) : (
        <p className="text-sm text-ink-muted whitespace-pre-wrap">{message.content}</p>
      )}

      <ToolTrace plan={message.plan} traces={message.toolTrace ?? []} />
    </div>
  );
}
