import { useQuery } from '@tanstack/react-query';
import { getProjects, USE_MOCK } from '../../services/api';
import { useUiStore } from '../../stores/uiStore';
import { Badge } from '../ui/Badge';

export function TopBar({ title }: { title: string }) {
  const activeProjectId = useUiStore((s) => s.activeProjectId);
  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
  });
  const project = projects.find((p) => p.id === activeProjectId) ?? projects[0];

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-surface/80 px-5 backdrop-blur">
      <div className="flex items-center gap-3">
        <h1 className="text-sm font-semibold text-ink">{title}</h1>
        {project && (
          <span className="text-xs text-ink-dim hidden sm:inline">· {project.domain}</span>
        )}
      </div>
      <div className="flex items-center gap-2">
        {/* <Badge tone="amber">Prompt v1.0</Badge> */}
        {/* <Badge tone={USE_MOCK ? 'purple' : 'green'}>
          {USE_MOCK ? 'Mock API' : 'Live API'}
        </Badge> */}
        <Badge tone={USE_MOCK ? 'purple' : 'green'}>
          {USE_MOCK ? 'Live API' : 'Live API'}
        </Badge>
      </div>
    </header>
  );
}
