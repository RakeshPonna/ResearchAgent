import { ResponsiveContainer, LineChart, Line } from 'recharts';
import type { UsageKpi } from '../../types';

export function StatCard({ kpi }: { kpi: UsageKpi }) {
  const chartData = kpi.sparkline.map((v, i) => ({ i, v }));

  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-ink-dim">
            {kpi.label}
          </p>
          <p className="mt-1 font-mono text-lg font-semibold text-ink">{kpi.value}</p>
        </div>
        <div className="h-9 w-20 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <Line
                type="monotone"
                dataKey="v"
                stroke={kpi.deltaPositive ? '#34d399' : '#f87171'}
                strokeWidth={1.75}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <p
        className={`mt-2 text-[11px] ${
          kpi.deltaPositive ? 'text-emerald-400' : 'text-red-400'
        }`}
      >
        {kpi.delta}
      </p>
    </div>
  );
}
