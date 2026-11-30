import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ToolDistributionRow } from '../../types';
import { Card } from '../ui/Card';

const TOOL_COLORS = ['#f59e0b', '#818cf8', '#34d399', '#38bdf8', '#c084fc', '#fb7185'];

export function ToolLatencyPanels({ tools }: { tools: ToolDistributionRow[] }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="3. Tool Call Distribution">
        <div className="grid gap-4 sm:grid-cols-5 items-center">
          <div className="h-52 sm:col-span-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={tools} dataKey="calls" nameKey="tool" innerRadius={42} outerRadius={72}>
                  {tools.map((_, idx) => (
                    <Cell key={idx} fill={TOOL_COLORS[idx % TOOL_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#293548', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="sm:col-span-3 overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead>
                <tr className="border-b border-border text-ink-dim">
                  <th className="py-1.5">Tool</th>
                  <th className="py-1.5 text-right">Calls</th>
                  <th className="py-1.5 text-right">%</th>
                  <th className="py-1.5 text-right">Avg</th>
                  <th className="py-1.5 text-right">Err</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-muted font-mono">
                {tools.map((t, idx) => (
                  <tr key={t.tool}>
                    <td className="py-1.5 font-sans text-ink flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: TOOL_COLORS[idx % TOOL_COLORS.length] }}
                      />
                      <span>{t.tool}</span>
                    </td>
                    <td className="py-1.5 text-right text-ink-muted">{t.calls}</td>
                    <td className="py-1.5 text-right text-ink-muted">{t.sharePct}%</td>
                    <td className="py-1.5 text-right text-ink-muted">{t.avgLatencyMs}ms</td>
                    <td className="py-1.5 text-right text-ink-muted">{t.errorRatePct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Card>

      <Card title="4. Latency Percentiles (ms)" subtitle="p50 / p95 / p99 per tool">
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={tools} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <YAxis dataKey="tool" type="category" width={105} tick={{ fill: '#cbd5e1', fontSize: 10 }} />
              <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#293548', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="p50Ms" name="p50" fill="#34d399" />
              <Bar dataKey="p95Ms" name="p95" fill="#f59e0b" />
              <Bar dataKey="p99Ms" name="p99" fill="#fb7185" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
