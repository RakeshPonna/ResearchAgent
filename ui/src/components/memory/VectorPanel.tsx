import { Database, RefreshCw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { VectorIndexStats } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface VectorPanelProps {
  stats: VectorIndexStats;
  onUpdateStats: (patch: Partial<VectorIndexStats>) => void;
}

export function VectorPanel({ stats, onUpdateStats }: VectorPanelProps) {
  const [progress, setProgress] = useState<number | null>(null);

  const handleReindex = () => {
    setProgress(15);
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev === null || prev >= 100) {
          clearInterval(timer);
          onUpdateStats({
            lastIndexedAt: new Date().toISOString(),
            documentCount: Math.max(stats.documentCount, 24),
            chunkCount: Math.max(stats.chunkCount, 412),
            indexSizeMb: Math.max(stats.indexSizeMb, 4.8),
          });
          setTimeout(() => setProgress(null), 400);
          return 100;
        }
        return prev + 25;
      });
    }, 180);
  };

  return (
    <Card
      title="Vector Index (memory/vector/)"
      action={
        <div className="flex items-center gap-2">
          <Button size="sm" variant="primary" disabled={progress !== null} onClick={handleReindex}>
            <RefreshCw className={`h-3.5 w-3.5 ${progress !== null ? 'animate-spin' : ''}`} />
            <span>Reindex</span>
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() =>
              onUpdateStats({
                documentCount: 0,
                chunkCount: 0,
                indexSizeMb: 0,
              })
            }
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear Index</span>
          </Button>
        </div>
      }
    >
      {progress !== null && (
        <div className="mb-4 space-y-1">
          <div className="flex justify-between text-[11px] text-amber-300">
            <span>Rebuilding embeddings...</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
            <div className="h-full bg-amber-400 transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded border border-border-muted bg-elevated/40 p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-ink-dim">
            <Database className="h-3.5 w-3.5" />
            <span>Documents</span>
          </div>
          <p className="mt-1 font-mono text-lg font-semibold text-ink">{stats.documentCount}</p>
        </div>
        <div className="rounded border border-border-muted bg-elevated/40 p-3">
          <p className="text-[11px] text-ink-dim">Chunks</p>
          <p className="mt-1 font-mono text-lg font-semibold text-ink">{stats.chunkCount}</p>
        </div>
        <div className="rounded border border-border-muted bg-elevated/40 p-3">
          <p className="text-[11px] text-ink-dim">Embedding Model</p>
          <p className="mt-1 font-mono text-xs text-ink-muted truncate" title={stats.embeddingModel}>
            {stats.embeddingModel}
          </p>
        </div>
        <div className="rounded border border-border-muted bg-elevated/40 p-3">
          <p className="text-[11px] text-ink-dim">Last Indexed</p>
          <p className="mt-1 font-mono text-xs text-ink-muted">
            {new Date(stats.lastIndexedAt).toLocaleString()}
          </p>
        </div>
      </div>
    </Card>
  );
}
