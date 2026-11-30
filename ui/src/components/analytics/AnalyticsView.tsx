import { useQuery } from '@tanstack/react-query';
import { getAnalytics } from '../../services/api';
import { useUsageStore } from '../../stores/usageStore';
import type { AnalyticsRange } from '../../types';
import { Skeleton } from '../ui/Skeleton';
import { Tabs } from '../ui/Tabs';
import { EvalQualityGauges } from './EvalQualityGauges';
import { ReliabilityAndProjects } from './ReliabilityAndProjects';
import { SkillFunnelPanels } from './SkillFunnelPanels';
import { TokenCostCharts } from './TokenCostCharts';
import { ToolLatencyPanels } from './ToolLatencyPanels';

export function AnalyticsView() {
  const { analyticsRange, setAnalyticsRange } = useUsageStore();
  const { data, isLoading } = useQuery({
    queryKey: ['analytics', analyticsRange],
    queryFn: () => getAnalytics(analyticsRange),
  });

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-6">
      <Tabs
        activeId={analyticsRange}
        onChange={(id) => setAnalyticsRange(id as AnalyticsRange)}
        items={[
          { id: '7d', label: 'Last 7 Days' },
          { id: '14d', label: 'Last 14 Days' },
          { id: '30d', label: 'Last 30 Days' },
        ]}
      />

      {isLoading || !data ? (
        <div className="space-y-4">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <div className="space-y-5">
          <TokenCostCharts series={data.series} />
          <ToolLatencyPanels tools={data.tools} />
          <EvalQualityGauges gauges={data.evalGauges} />
          <SkillFunnelPanels skills={data.skills} funnel={data.funnel} />
          <ReliabilityAndProjects series={data.series} topProjects={data.topProjects} />
        </div>
      )}
    </div>
  );
}
