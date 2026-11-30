import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AnalyticsPoint, TopProjectRow } from '../../types';
import { Card } from '../ui/Card';

export function ReliabilityAndProjects({
  series,
  topProjects,
}: {
  series: AnalyticsPoint[];
  topProjects: TopProjectRow[];
}) {
  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="8. Errors & Retries" subtitle="Tool errors, model retries, and timeouts per day">
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10 }} tickFormatter={(v: string) => v.slice(5)} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#293548', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="toolErrors" name="Tool Errors" stackId="1" stroke="#f87171" fill="#f87171" fillOpacity={0.35} />
                <Area type="monotone" dataKey="modelRetries" name="Model Retries" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
                <Area type="monotone" dataKey="timeouts" name="Timeouts" stackId="1" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="10. Source Quality Breakdown" subtitle="100% stacked share of citations over time">
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10 }} tickFormatter={(v: string) => v.slice(5)} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} tickFormatter={(v: number) => `${v}%`} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#293548', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="primaryPct" name="Primary" stackId="q" fill="#34d399" />
                <Bar dataKey="officialPct" name="Official" stackId="q" fill="#38bdf8" />
                <Bar dataKey="journalismPct" name="Journalism" stackId="q" fill="#f59e0b" />
                <Bar dataKey="secondaryPct" name="Secondary" stackId="q" fill="#818cf8" />
                <Bar dataKey="unverifiedPct" name="Unverified" stackId="q" fill="#64748b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card title="9. Top Projects">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border text-[11px] uppercase tracking-wider text-ink-dim">
                <th className="py-2 pr-3">Project</th>
                <th className="py-2 px-3 text-right">Sessions</th>
                <th className="py-2 px-3 text-right">Tokens</th>
                <th className="py-2 px-3 text-right">Cost</th>
                <th className="py-2 pl-3 text-right">Reports</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-muted font-mono">
              {topProjects.map((p) => (
                <tr key={p.project} className="hover:bg-elevated/40">
                  <td className="py-2.5 pr-3 font-sans font-medium text-ink">{p.project}</td>
                  <td className="py-2.5 px-3 text-right text-ink-muted">{p.sessions}</td>
                  <td className="py-2.5 px-3 text-right text-ink-muted">{p.tokens.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-right text-amber-300">${p.costUsd.toFixed(2)}</td>
                  <td className="py-2.5 pl-3 text-right text-ink-muted">{p.reportsGenerated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
