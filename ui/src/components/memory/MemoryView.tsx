import { useQuery } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { deleteMemoryItem, getMemory, updateMemory } from '../../services/api';
import { useMemoryStore } from '../../stores/memoryStore';
import { useUiStore } from '../../stores/uiStore';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { Skeleton } from '../ui/Skeleton';
import { Tabs } from '../ui/Tabs';
import { ConfirmDialog } from './ConfirmDialog';
import { FilesPanel } from './FilesPanel';
import { SessionsPanel } from './SessionsPanel';
import { VectorPanel } from './VectorPanel';
import { WorkingMemoryPanel } from './WorkingMemoryPanel';

export function MemoryView() {
  const activeProjectId = useUiStore((s) => s.activeProjectId);
  const [tab, setTab] = useState<'working' | 'files' | 'vector' | 'sessions'>('working');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const {
    data: mem,
    setData,
    togglePlanStep,
    removeCheckedSource,
    addGap,
    updateGap,
    removeGap,
    saveFile,
    createFile,
    deleteFile,
    setVectorStats,
    deleteSession,
    clearWorkingMemory,
  } = useMemoryStore();

  const { data, isLoading } = useQuery({
    queryKey: ['memory', activeProjectId],
    queryFn: () => getMemory(activeProjectId),
    enabled: Boolean(activeProjectId),
  });

  useEffect(() => {
    if (data) setData(data);
  }, [data, setData]);

  if (!activeProjectId) {
    return (
      <div className="mx-auto max-w-5xl p-6">
        <EmptyState
          icon={Trash2}
          title="No project selected"
          guidance="Click + New in the sidebar to create a project first."
        />
      </div>
    );
  }

  if (isLoading || !mem) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 p-6">
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-6">
      <Tabs
        activeId={tab}
        onChange={(id) => setTab(id as typeof tab)}
        items={[
          { id: 'working', label: 'Working Memory', badge: mem.working.checkedSources.length },
          { id: 'files', label: 'Project Files', badge: mem.files.length },
          { id: 'vector', label: 'Vector Store', badge: mem.vector.documentCount },
          { id: 'sessions', label: 'Sessions', badge: mem.sessions.length },
        ]}
        rightSlot={
          <Button size="sm" variant="danger" onClick={() => setConfirmClearAll(true)}>
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear Session Memory</span>
          </Button>
        }
      />

      {tab === 'working' && (
        <WorkingMemoryPanel
          working={mem.working}
          onTogglePlan={(id) => {
            togglePlanStep(id);
            void updateMemory(activeProjectId, useMemoryStore.getState().data!);
          }}
          onRemoveSource={(id) => {
            removeCheckedSource(id);
            void deleteMemoryItem(activeProjectId, 'source', id);
          }}
          onAddGap={(text, prio) => {
            addGap(text, prio);
            void updateMemory(activeProjectId, useMemoryStore.getState().data!);
          }}
          onUpdateGap={(id, text) => {
            updateGap(id, text);
            void updateMemory(activeProjectId, useMemoryStore.getState().data!);
          }}
          onRemoveGap={(id) => {
            removeGap(id);
            void deleteMemoryItem(activeProjectId, 'gap', id);
          }}
        />
      )}

      {tab === 'files' && (
        <FilesPanel
          files={mem.files}
          onSaveFile={(f) => {
            saveFile(f);
            void updateMemory(activeProjectId, useMemoryStore.getState().data!);
          }}
          onCreateFile={(name) => {
            createFile(name);
            void updateMemory(activeProjectId, useMemoryStore.getState().data!);
          }}
          onDeleteFile={(id) => {
            deleteFile(id);
            void deleteMemoryItem(activeProjectId, 'file', id);
          }}
        />
      )}

      {tab === 'vector' && (
        <VectorPanel
          stats={mem.vector}
          onUpdateStats={(patch) => {
            setVectorStats(patch);
            void updateMemory(activeProjectId, useMemoryStore.getState().data!);
          }}
        />
      )}

      {tab === 'sessions' && (
        <SessionsPanel
          sessions={mem.sessions}
          onDeleteSession={(id) => {
            deleteSession(id);
            void deleteMemoryItem(activeProjectId, 'session', id);
          }}
        />
      )}

      <ConfirmDialog
        open={confirmClearAll}
        title="Clear Session Memory"
        description="This permanently clears working memory (plan steps, checked sources, open gaps, and token counter) for the active session."
        confirmText="Clear All"
        requireTypedPhrase="CLEAR"
        onConfirm={() => {
          clearWorkingMemory();
          void deleteMemoryItem(activeProjectId, 'all');
          setConfirmClearAll(false);
        }}
        onCancel={() => setConfirmClearAll(false)}
      />
    </div>
  );
}
