import { CheckSquare, Plus, Square, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { MemoryStateData, OpenGapItem } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface WorkingMemoryPanelProps {
  working: MemoryStateData['working'];
  onTogglePlan: (stepId: string) => void;
  onRemoveSource: (sourceId: string) => void;
  onAddGap: (text: string, priority: OpenGapItem['priority']) => void;
  onUpdateGap: (id: string, text: string) => void;
  onRemoveGap: (id: string) => void;
}

export function WorkingMemoryPanel({
  working,
  onTogglePlan,
  onRemoveSource,
  onAddGap,
  onUpdateGap,
  onRemoveGap,
}: WorkingMemoryPanelProps) {
  const [newGap, setNewGap] = useState('');
  const [priority, setPriority] = useState<OpenGapItem['priority']>('medium');
  const [editingGapId, setEditingGapId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  const pct = Math.min(100, Math.round((working.tokensUsed / working.windowSize) * 100));

  return (
    <div className="space-y-4">
      <Card
        title="Context Budget"
        subtitle={working.question || 'Active working memory'}
        action={
          <span className="font-mono text-xs text-ink-muted">
            {working.tokensUsed.toLocaleString()} / {working.windowSize.toLocaleString()} tok ({pct}%)
          </span>
        }
      >
        <div className="h-2 w-full overflow-hidden rounded-full bg-elevated">
          <div
            className={`h-full transition-all ${pct > 85 ? 'bg-red-400' : 'bg-amber-400'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Investigation Plan Checklist">
          {working.plan.length === 0 ? (
            <p className="text-xs text-ink-dim">No active plan steps.</p>
          ) : (
            <ul className="space-y-2">
              {working.plan.map((step) => (
                <li key={step.id}>
                  <button
                    type="button"
                    onClick={() => onTogglePlan(step.id)}
                    className="flex w-full items-start gap-2 rounded p-1.5 text-left text-xs hover:bg-elevated/60"
                  >
                    {step.completed ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-ink-dim" />
                    )}
                    <span className={step.completed ? 'line-through text-ink-dim' : 'text-ink'}>
                      {step.label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title={`Checked Sources (${working.checkedSources.length})`}>
          {working.checkedSources.length === 0 ? (
            <p className="text-xs text-ink-dim">No checked sources recorded.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {working.checkedSources.map((src) => (
                <span
                  key={src.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-elevated px-2.5 py-1 text-xs text-ink"
                >
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-amber-300 hover:underline"
                  >
                    {src.title}
                  </a>
                  <Badge tone={src.authority === 'primary' ? 'green' : 'blue'}>{src.authority}</Badge>
                  <button
                    type="button"
                    aria-label={`Remove ${src.title}`}
                    onClick={() => onRemoveSource(src.id)}
                    className="text-ink-dim hover:text-red-300"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card title="Open Gaps">
        <div className="space-y-2">
          {working.openGaps.map((gap) => (
            <div
              key={gap.id}
              className="flex items-center justify-between gap-2 rounded border border-border-muted bg-elevated/40 px-3 py-2 text-xs"
            >
              {editingGapId === gap.id ? (
                <form
                  className="flex flex-1 items-center gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (editingText.trim()) onUpdateGap(gap.id, editingText.trim());
                    setEditingGapId(null);
                  }}
                >
                  <input
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    className="flex-1 rounded border border-border bg-canvas px-2 py-1 text-xs text-ink"
                  />
                  <Button size="sm" type="submit" variant="primary">
                    Save
                  </Button>
                </form>
              ) : (
                <>
                  <div
                    className="flex items-center gap-2 cursor-pointer"
                    onClick={() => {
                      setEditingGapId(gap.id);
                      setEditingText(gap.text);
                    }}
                  >
                    <Badge tone={gap.priority === 'high' ? 'red' : gap.priority === 'medium' ? 'amber' : 'gray'}>
                      {gap.priority}
                    </Badge>
                    <span className="text-ink-muted">{gap.text}</span>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete gap"
                    onClick={() => onRemoveGap(gap.id)}
                    className="text-ink-dim hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>
          ))}

          <form
            className="mt-3 flex flex-wrap items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!newGap.trim()) return;
              onAddGap(newGap.trim(), priority);
              setNewGap('');
            }}
          >
            <input
              type="text"
              value={newGap}
              onChange={(e) => setNewGap(e.target.value)}
              placeholder="Add an open gap or unresolved question..."
              className="flex-1 min-w-[200px] rounded border border-border bg-canvas px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-amber-400/60"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as OpenGapItem['priority'])}
              className="rounded border border-border bg-canvas px-2 py-1.5 text-xs text-ink"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <Button type="submit" size="sm" variant="primary">
              <Plus className="h-3.5 w-3.5" />
              <span>Add Gap</span>
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
