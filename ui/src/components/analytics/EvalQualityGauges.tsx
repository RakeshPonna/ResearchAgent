import { Line, LineChart, ResponsiveContainer } from 'recharts';
import type { EvalGaugeMetric } from '../../types';
import { Card } from '../ui/Card';

export function EvalQualityGauges({ gauges }: { gauges: EvalGaugeMetric[] }) {
  return (
    <Card title="5. Eval Quality Gauges" subtitle="Target compliance & 30-day trend">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {gauges.map((g) => {
          const healthy = g.lowerIsBetter
            ? g.valuePct <= g.targetPct
            : g.valuePct >= g.targetPct;
          const barColor = healthy ? 'bg-emerald-400' : 'bg-red-400';
          const stroke = healthy ? '#34d399' : '#f87171';
          const sparkData = g.history.map((v, i) => ({ i, v }));

          return (
            <div key={g.id} className="rounded-md border border-border-muted bg-elevated/40 p-3 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-medium text-ink-dim">{g.label}</p>
                  <p className={`mt-0.5 font-mono text-xl font-bold ${healthy ? 'text-emerald-300' : 'text-red-300'}`}>
                    {g.valuePct}%
                  </p>
                </div>
                <div className="h-8 w-16">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={sparkData}>
                      <Line type="monotone" dataKey="v" stroke={stroke} strokeWidth={1.75} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
                <div className={`h-full ${barColor}`} style={{ width: `${Math.min(100, g.valuePct)}%` }} />
              </div>
              <p className="text-[10px] text-ink-dim">
                Target: {g.lowerIsBetter ? '≤' : '≥'} {g.targetPct}%
              </p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
