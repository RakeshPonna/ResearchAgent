export type EvidenceLabel =
  | 'CONFIRMED'
  | 'SINGLE-SOURCED'
  | 'CONFLICTED'
  | 'UNVERIFIED'
  | 'INFERENCE'
  | 'PREPRINT';

export type SourceAuthority =
  | 'primary'
  | 'official'
  | 'journalism'
  | 'secondary'
  | 'unverified';

export interface ParsedSource {
  index: number;
  title: string;
  authors?: string;
  year?: number | string;
  venue?: string;
  url?: string;
  doi?: string;
  authority: SourceAuthority;
}

export interface ParsedBodySection {
  id: string;
  heading: string;
  level: 2 | 3;
  content: string;
}

export interface ParsedResponse {
  title: string;
  standfirst: string;
  keyFindings: string[];
  bodySections: ParsedBodySection[];
  analysis: string;
  limitations: string[];
  sources: ParsedSource[];
  evidenceCounts: Record<EvidenceLabel, number>;
  citationCount: number;
  raw: string;
}

export type ToolCallStatus = 'success' | 'error' | 'timeout';

export interface ToolCallTrace {
  id: string;
  tool:
    | 'web_search'
    | 'semantic_scholar'
    | 'crossref'
    | 'arxiv'
    | 'fetch_page'
    | 'code_runner';
  query: string;
  durationMs: number;
  resultCount: number;
  status: ToolCallStatus;
  note?: string;
}

export interface InvestigationPlanStep {
  id: string;
  label: string;
  completed: boolean;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  model?: string;
  tokensIn?: number;
  tokensOut?: number;
  latencyMs?: number;
  plan?: InvestigationPlanStep[];
  toolTrace?: ToolCallTrace[];
  parsed?: ParsedResponse;
}

export interface ProjectSummary {
  id: string;
  name: string;
  domain: string;
  updatedAt: string;
}

export interface CheckedSourceChip {
  id: string;
  title: string;
  url: string;
  authority: SourceAuthority;
}

export interface OpenGapItem {
  id: string;
  text: string;
  priority: 'high' | 'medium' | 'low';
}

export interface ProjectFileItem {
  id: string;
  name: string;
  sizeBytes: number;
  updatedAt: string;
  content: string;
}

export interface VectorIndexStats {
  documentCount: number;
  chunkCount: number;
  embeddingModel: string;
  lastIndexedAt: string;
  indexSizeMb: number;
}

export interface SessionRecord {
  id: string;
  title: string;
  projectId: string;
  status: 'active' | 'resumed' | 'aborted' | 'completed';
  updatedAt: string;
  messageCount: number;
}

export interface MemoryStateData {
  working: {
    question: string;
    tokensUsed: number;
    windowSize: number;
    plan: InvestigationPlanStep[];
    checkedSources: CheckedSourceChip[];
    openGaps: OpenGapItem[];
  };
  files: ProjectFileItem[];
  vector: VectorIndexStats;
  sessions: SessionRecord[];
}

export interface UsageKpi {
  id: string;
  label: string;
  value: string;
  delta: string;
  deltaPositive: boolean;
  sparkline: number[];
}

export interface ModelBreakdownRow {
  model: string;
  calls: number;
  tokensIn: number;
  tokensOut: number;
  costUsd: number;
  p95LatencyMs: number;
}

export interface DailyUsagePoint {
  date: string;
  tokensIn: number;
  tokensOut: number;
  costUsd: number;
}

export interface AgentCostBreakdown {
  agent: string;
  role: 'lead' | 'subagent';
  costUsd: number;
  sharePct: number;
}

export interface UsageOverviewData {
  kpis: UsageKpi[];
  modelBreakdown: ModelBreakdownRow[];
  sessionVs7dAvg: {
    metric: string;
    currentSession: number;
    sevenDayAvg: number;
    unit: string;
  }[];
  dailyUsage: DailyUsagePoint[];
  costByAgent: AgentCostBreakdown[];
}

export type AnalyticsRange = '7d' | '14d' | '30d';

export interface AnalyticsPoint {
  date: string;
  tokensIn: number;
  tokensOut: number;
  costUsd: number;
  forecastCostUsd?: number;
  toolErrors: number;
  modelRetries: number;
  timeouts: number;
  primaryPct: number;
  officialPct: number;
  journalismPct: number;
  secondaryPct: number;
  unverifiedPct: number;
}

export interface ToolDistributionRow {
  tool: string;
  calls: number;
  sharePct: number;
  avgLatencyMs: number;
  errorRatePct: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
}

export interface EvalGaugeMetric {
  id: string;
  label: string;
  valuePct: number;
  targetPct: number;
  lowerIsBetter?: boolean;
  history: number[];
}

export interface SkillInvocationStat {
  skill: string;
  invocations: number;
  successRatePct: number;
}

export interface PipelineFunnelStep {
  step: string;
  count: number;
  conversionPct: number;
}

export interface TopProjectRow {
  project: string;
  sessions: number;
  tokens: number;
  costUsd: number;
  reportsGenerated: number;
}

export interface AnalyticsData {
  range: AnalyticsRange;
  series: AnalyticsPoint[];
  tools: ToolDistributionRow[];
  evalGauges: EvalGaugeMetric[];
  skills: SkillInvocationStat[];
  funnel: PipelineFunnelStep[];
  topProjects: TopProjectRow[];
}
