import { Badge } from '../ui/Badge';

export function CostBadge({ usd }: { usd: number }) {
  const tone = usd > 2 ? 'amber' : usd > 0.5 ? 'blue' : 'green';
  return <Badge tone={tone}>${usd.toFixed(2)}</Badge>;
}
