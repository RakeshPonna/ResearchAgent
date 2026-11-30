import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AnalyticsPoint } from '../../types';
import { Card } from '../ui/Card';

export function TokenCostCharts({ series }: { series: AnalyticsPoint[] }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="1. Token Trend" subtitle="Input vs output tokens">
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10 }} tickFormatter={(v: string) => v.slice(5)} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#111827', borderColor: '#293548', fontSize: 12 }}
                formatter={(value, name, item) => {
                  const pt = item.payload as AnalyticsPoint;
                  return [`${Number(value).toLocaleString()} tok ($${pt.costUsd.toFixed(2)})`, name];
                }}
              />
              <Area type="monotone" dataKey="tokensIn" name="Input" stackId="1" stroke="#818cf8" fill="#818cf8" fillOpacity={0.25} />
              <Area type="monotone" dataKey="tokensOut" name="Output" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card title="2. Cost Trend & 7-Day Forecast" subtitle="Solid actuals + dotted forecast">
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10 }} tickFormatter={(v: string) => v.slice(5)} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} tickFormatter={(v: number) => `$${v}`} />
              <Tooltip
                contentStyle={{ backgroundColor: '#111827', borderColor: '#293548', fontSize: 12 }}
              />
              <Line type="monotone" dataKey="costUsd" name="Actual ($)" stroke="#34d399" strokeWidth={2} dot={false} />
              <Line
                type="monotone"
                dataKey="forecastCostUsd"
                name="Forecast ($)"
                stroke="#f59e0b"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
