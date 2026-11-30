import type { ModelBreakdownRow } from '../../types';
import { Card } from '../ui/Card';
import { CostBadge } from './CostBadge';

export function ModelBreakdownTable({ rows }: { rows: ModelBreakdownRow[] }) {
  return (
    <Card title="Model Breakdown">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border text-[11px] uppercase tracking-wider text-ink-dim">
              <th className="py-2 pr-3">Model</th>
              <th className="py-2 px-3 text-right">Calls</th>
              <th className="py-2 px-3 text-right">Input Tokens</th>
              <th className="py-2 px-3 text-right">Output Tokens</th>
              <th className="py-2 px-3 text-right">Cost</th>
              <th className="py-2 pl-3 text-right">p95 Latency</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-muted font-mono">
            {rows.map((r) => (
              <tr key={r.model} className="hover:bg-elevated/40">
                <td className="py-2.5 pr-3 font-sans font-medium text-ink">{r.model}</td>
                <td className="py-2.5 px-3 text-right text-ink-muted">{r.calls}</td>
                <td className="py-2.5 px-3 text-right text-ink-muted">{r.tokensIn.toLocaleString()}</td>
                <td className="py-2.5 px-3 text-right text-ink-muted">{r.tokensOut.toLocaleString()}</td>
                <td className="py-2.5 px-3 text-right">
                  <CostBadge usd={r.costUsd} />
                </td>
                <td className="py-2.5 pl-3 text-right text-ink-muted">{r.p95LatencyMs}ms</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
