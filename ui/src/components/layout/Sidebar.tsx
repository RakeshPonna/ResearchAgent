import { BarChart3, Brain, Cpu, MessageSquareText, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useUiStore } from '../../stores/uiStore';
import { ProjectSwitcher } from './ProjectSwitcher';

const NAV_ITEMS = [
  { to: '/chat', label: 'Investigation Chat', icon: MessageSquareText },
  { to: '/memory', label: 'Memory', icon: Brain },
  { to: '/usage', label: 'Usage', icon: Cpu },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUiStore();

  return (
    <aside
      className={`flex flex-col border-r border-border bg-surface transition-all duration-200 ${
        sidebarCollapsed ? 'w-16' : 'w-64'
      } max-lg:w-16`}
    >
      <div className="flex h-14 items-center justify-between border-b border-border px-3">
        <div className={`flex items-center gap-2 overflow-hidden ${sidebarCollapsed ? 'hidden' : 'max-lg:hidden'}`}>
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shrink-0" />
          <span className="font-serif text-base font-bold tracking-tight text-ink">
            ResearchAgent
          </span>
        </div>
        <button
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:inline-flex rounded p-1.5 text-ink-muted hover:bg-elevated hover:text-ink focus:outline-none focus:ring-2 focus:ring-amber-400/60"
        >
          {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      <div className="p-3 border-b border-border">
        <div className={sidebarCollapsed ? 'hidden' : 'max-lg:hidden'}>
          <ProjectSwitcher />
        </div>
        <div className={sidebarCollapsed ? 'block' : 'lg:hidden'}>
          <ProjectSwitcher compact />
        </div>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 space-y-1 p-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400/60 ${
                isActive
                  ? 'bg-elevated text-amber-300 border border-amber-500/30'
                  : 'text-ink-muted hover:bg-elevated/60 hover:text-ink'
              }`
            }
            title={label}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className={`${sidebarCollapsed ? 'hidden' : 'max-lg:hidden'} truncate`}>
              {label}
            </span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
