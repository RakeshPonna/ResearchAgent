import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getUsage } from '../../services/api';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';
import { ModelBreakdownTable } from './ModelBreakdownTable';
import { StatCard } from './StatCard';

const AGENT_COLORS = ['#f59e0b', '#818cf8', '#34d399', '#38bdf8', '#c084fc'];

export function UsageView() {
  const { data, isLoading } = useQuery({
    queryKey: ['usage'],
    queryFn: getUsage,
  });

  if (isLoading || !data) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {data.kpis.map((kpi) => (
          <StatCard key={kpi.id} kpi={kpi} />
        ))}
      </div>

      <ModelBreakdownTable rows={data.modelBreakdown} />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Daily Token Usage (14 Days)" subtitle="Stacked input vs output tokens">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.dailyUsage}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10 }} tickFormatter={(v: string) => v.slice(5)} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#293548', fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="tokensIn" name="Input" stackId="a" fill="#818cf8" />
                <Bar dataKey="tokensOut" name="Output" stackId="a" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="space-y-5">
          <Card title="Current Session vs 7-Day Average">
            <div className="space-y-3">
              {data.sessionVs7dAvg.map((row) => {
                const maxVal = Math.max(row.currentSession, row.sevenDayAvg, 0.001);
                const curPct = Math.round((row.currentSession / maxVal) * 100);
                const avgPct = Math.round((row.sevenDayAvg / maxVal) * 100);
                return (
                  <div key={row.metric} className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-ink-muted">{row.metric}</span>
                      <span className="font-mono text-ink">
                        {row.currentSession} vs {row.sevenDayAvg} {row.unit}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-1.5 rounded-full bg-elevated overflow-hidden">
                        <div className="h-full bg-amber-400" style={{ width: `${curPct}%` }} />
                      </div>
                      <div className="h-1.5 rounded-full bg-elevated overflow-hidden">
                        <div className="h-full bg-indigo-400/70" style={{ width: `${avgPct}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
              <div className="flex items-center gap-4 pt-1 text-[11px] text-ink-dim">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-400" /> Current Session
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-indigo-400/70" /> 7-Day Avg
                </span>
              </div>
            </div>
          </Card>

          <Card title="Cost by Agent (Lead vs Subagents)">
            <div className="flex h-4 w-full overflow-hidden rounded-full bg-elevated">
              {data.costByAgent.map((a, idx) => (
                <div
                  key={a.agent}
                  title={`${a.agent}: $${a.costUsd.toFixed(2)} (${a.sharePct}%)`}
                  style={{
                    width: `${a.sharePct}%`,
                    backgroundColor: AGENT_COLORS[idx % AGENT_COLORS.length],
                  }}
                />
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {data.costByAgent.map((a, idx) => (
                <Badge key={a.agent} tone="default" className="gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: AGENT_COLORS[idx % AGENT_COLORS.length] }}
                  />
                  <span>{a.agent}</span>
                  <span className="font-mono text-ink">${a.costUsd.toFixed(2)}</span>
                </Badge>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
