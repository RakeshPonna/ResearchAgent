import type { EvidenceLabel } from '../../types';
import { Badge } from '../ui/Badge';

const LABEL_TONE: Record<EvidenceLabel, 'green' | 'amber' | 'red' | 'gray' | 'blue' | 'purple'> = {
  CONFIRMED: 'green',
  'SINGLE-SOURCED': 'amber',
  CONFLICTED: 'red',
  UNVERIFIED: 'gray',
  INFERENCE: 'blue',
  PREPRINT: 'purple',
};

export function EvidenceBadge({ label }: { label: EvidenceLabel }) {
  return <Badge tone={LABEL_TONE[label]}>{label}</Badge>;
}
