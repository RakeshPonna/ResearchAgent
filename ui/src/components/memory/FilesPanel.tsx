import { Download, Eye, FilePlus2, FileText, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { ProjectFileItem } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';

interface FilesPanelProps {
  files: ProjectFileItem[];
  onSaveFile: (file: ProjectFileItem) => void;
  onCreateFile: (name: string) => void;
  onDeleteFile: (id: string) => void;
}

export function FilesPanel({ files, onSaveFile, onCreateFile, onDeleteFile }: FilesPanelProps) {
  const [editing, setEditing] = useState<ProjectFileItem | null>(null);
  const [draft, setDraft] = useState('');
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');

  const downloadFile = (file: ProjectFileItem) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card
      title="Project Files (memory/projects/)"
      action={
        <Button size="sm" variant="primary" onClick={() => setCreating(true)}>
          <FilePlus2 className="h-3.5 w-3.5" />
          <span>New File</span>
        </Button>
      }
    >
      {files.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No project files"
          guidance="Create a notes or outline file to persist investigation state."
        />
      ) : (
        <div className="divide-y divide-border-muted">
          {files.map((file) => (
            <div key={file.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs">
              <div>
                <p className="font-mono font-medium text-ink">{file.name}</p>
                <p className="text-[11px] text-ink-dim">
                  {(file.sizeBytes / 1024).toFixed(1)} KB · Updated {file.updatedAt}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditing(file);
                    setDraft(file.content);
                  }}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>View / Edit</span>
                </Button>
                <Button size="sm" variant="ghost" onClick={() => downloadFile(file)} aria-label={`Download ${file.name}`}>
                  <Download className="h-3.5 w-3.5" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => onDeleteFile(file.id)} aria-label={`Delete ${file.name}`}>
                  <Trash2 className="h-3.5 w-3.5 text-red-400" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        title={editing ? `Edit ${editing.name}` : ''}
        onClose={() => setEditing(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!editing) return;
                onSaveFile({
                  ...editing,
                  content: draft,
                  sizeBytes: new Blob([draft]).size,
                  updatedAt: new Date().toISOString().slice(0, 10),
                });
                setEditing(null);
              }}
            >
              Save Changes
            </Button>
          </>
        }
      >
        <textarea
          rows={12}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="w-full rounded border border-border bg-canvas p-3 font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-amber-400/60"
        />
      </Modal>

      <Modal
        open={creating}
        title="New Project File"
        onClose={() => setCreating(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={!newName.trim()}
              onClick={() => {
                onCreateFile(newName.trim());
                setNewName('');
                setCreating(false);
              }}
            >
              Create
            </Button>
          </>
        }
      >
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="e.g. synthesis.md"
          className="w-full rounded border border-border bg-canvas px-3 py-2 font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-amber-400/60"
        />
      </Modal>
    </Card>
  );
}
