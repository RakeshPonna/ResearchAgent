import { History, Play, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUiStore } from '../../stores/uiStore';
import type { SessionRecord } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { ConfirmDialog } from './ConfirmDialog';

interface SessionsPanelProps {
  sessions: SessionRecord[];
  onDeleteSession: (id: string) => void;
}

const STATUS_TONE = {
  active: 'green',
  resumed: 'blue',
  aborted: 'red',
  completed: 'default',
} as const;

export function SessionsPanel({ sessions, onDeleteSession }: SessionsPanelProps) {
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const setActiveProjectId = useUiStore((s) => s.setActiveProjectId);
  const navigate = useNavigate();

  return (
    <Card title="Saved Sessions (memory/sessions/)">
      {sessions.length === 0 ? (
        <EmptyState
          icon={History}
          title="No saved sessions"
          guidance="Sessions appear automatically as you run investigations."
        />
      ) : (
        <div className="divide-y divide-border-muted">
          {sessions.map((sess) => (
            <div key={sess.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-ink">{sess.title}</span>
                  <Badge tone={STATUS_TONE[sess.status]}>{sess.status}</Badge>
                </div>
                <p className="text-[11px] text-ink-dim">
                  {sess.messageCount} messages · Updated {sess.updatedAt}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setActiveProjectId(sess.projectId);
                    navigate('/chat');
                  }}
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Resume</span>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={`Delete session ${sess.title}`}
                  onClick={() => setConfirmId(sess.id)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-400" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmId)}
        title="Delete Session Snapshot"
        description="This removes the saved conversation snapshot from memory/sessions/."
        confirmText="Delete"
        onConfirm={() => {
          if (confirmId) onDeleteSession(confirmId);
          setConfirmId(null);
        }}
        onCancel={() => setConfirmId(null)}
      />
    </Card>
  );
}
