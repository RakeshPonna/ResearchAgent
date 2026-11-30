import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FolderKanban, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createProject, getProjects } from '../../services/api';
import { useUiStore } from '../../stores/uiStore';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

export function ProjectSwitcher({ compact = false }: { compact?: boolean }) {
  const queryClient = useQueryClient();
  const { activeProjectId, setActiveProjectId } = useUiStore();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
  });

  useEffect(() => {
    if (projects.length > 0 && !projects.some((p) => p.id === activeProjectId)) {
      setActiveProjectId(projects[0].id);
    }
  }, [projects, activeProjectId, setActiveProjectId]);

  const mutation = useMutation({
    mutationFn: () => createProject(name.trim(), domain.trim()),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      setActiveProjectId(created.id);
      setName('');
      setDomain('');
      setCreating(false);
    },
  });

  const active = projects.find((p) => p.id === activeProjectId) ?? projects[0];

  if (compact) {
    return (
      <div
        className="flex items-center justify-center rounded-md border border-border bg-elevated p-2 text-amber-300"
        title={active?.name ?? 'Default Workspace'}
      >
        <FolderKanban className="h-4 w-4" />
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor="project-switcher" className="block text-[10px] font-semibold uppercase tracking-wider text-ink-dim">
          Active Project
        </label>
        <button
          type="button"
          onClick={() => setCreating(true)}
          aria-label="New project"
          className="inline-flex items-center gap-0.5 text-[10px] font-medium text-amber-300 hover:underline"
        >
          <Plus className="h-3 w-3" />
          <span>New</span>
        </button>
      </div>
      <select
        id="project-switcher"
        value={activeProjectId}
        onChange={(e) => setActiveProjectId(e.target.value)}
        className="w-full rounded-md border border-border bg-elevated px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-amber-400/60"
      >
        {projects.length === 0 ? (
          <option value="">Default</option>
        ) : (
          projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))
        )}
      </select>

      <Modal
        open={creating}
        title="New Research Project"
        onClose={() => setCreating(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={!name.trim() || mutation.isPending}
              onClick={() => mutation.mutate()}
            >
              Create Project
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <div className="space-y-1">
            <label className="block text-ink-dim">Project Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. K-12 AI Tutoring"
              className="w-full rounded border border-border bg-canvas px-2.5 py-1.5 text-ink focus:outline-none focus:ring-2 focus:ring-amber-400/60"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-ink-dim">Domain</label>
            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="e.g. Education Policy"
              className="w-full rounded border border-border bg-canvas px-2.5 py-1.5 text-ink focus:outline-none focus:ring-2 focus:ring-amber-400/60"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
