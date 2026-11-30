import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { PipelineFunnelStep, SkillInvocationStat } from '../../types';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

export function SkillFunnelPanels({
  skills,
  funnel,
}: {
  skills: SkillInvocationStat[];
  funnel: PipelineFunnelStep[];
}) {
  const maxFunnel = funnel[0]?.count || 1;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="6. Skill Invocations" subtitle="Count & success rate per skill">
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={skills} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <YAxis dataKey="skill" type="category" width={120} tick={{ fill: '#cbd5e1', fontSize: 10 }} />
              <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#293548', fontSize: 12 }} />
              <Bar dataKey="invocations" name="Invocations" fill="#818cf8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {skills.map((s) => (
            <Badge key={s.skill} tone="green">
              {s.skill}: {s.successRatePct}%
            </Badge>
          ))}
        </div>
      </Card>

      <Card title="7. Research Pipeline Funnel" subtitle="Step-to-step conversion">
        <div className="space-y-3">
          {funnel.map((step) => {
            const widthPct = Math.round((step.count / maxFunnel) * 100);
            return (
              <div key={step.step} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-ink font-medium">{step.step}</span>
                  <span className="font-mono text-ink-muted">
                    {step.count} ({step.conversionPct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded bg-elevated">
                  <div className="h-full bg-amber-400" style={{ width: `${widthPct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
