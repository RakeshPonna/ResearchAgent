import { parseResearchResponse } from '../services/parser';
import type {
  AnalyticsData,
  AnalyticsPoint,
  AnalyticsRange,
  MemoryStateData,
  Message,
  ProjectSummary,
  UsageOverviewData,
} from '../types';

function daysAgoIso(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

export const MOCK_PROJECTS: ProjectSummary[] = [
  {
    id: 'ai-tutoring-k12',
    name: 'AI Tutoring in K-12 STEM',
    domain: 'Education Policy & EdTech',
    updatedAt: daysAgoIso(0),
  },
  {
    id: 'open-access-mandates',
    name: 'Global Open-Access Mandates 2025',
    domain: 'Scholarly Publishing',
    updatedAt: daysAgoIso(2),
  },
  {
    id: 'replication-crisis-psych',
    name: 'Replication Rates in EdPsych',
    domain: 'Metascience',
    updatedAt: daysAgoIso(5),
  },
];

export const SAMPLE_REPORT_MARKDOWN = `# Inside the Mixed Evidence on AI Tutoring in K-12 Mathematics

## Standfirst
Randomized trials and large-scale deployments from 2023–2025 show that generative AI tutors can raise short-term math problem-solving scores when paired with structured teacher oversight, yet unguided chatbot access often erodes delayed exam performance. Across 14 studies and national assessment datasets, implementation design—not model capability alone—determines whether AI narrows or widens achievement gaps.

## Key Findings
- **Guided AI tutors produce modest-to-moderate learning gains** (+0.18 to +0.34 SD) in K-12 algebra when prompts enforce step-by-step scaffolding rather than direct answer generation [1] [2] [CONFIRMED].
- **Unguided LLM use harms delayed retention**: A 2024 field experiment with 1,000 high-school students found a 17% drop on unassisted post-tests when students used a standard chatbot during practice [3] [SINGLE-SOURCED].
- **Equity effects remain contested**: District pilots in urban title-I schools report higher engagement among English learners [4], whereas OECD survey data shows wealthier students capture disproportionate homework benefits [5] [CONFLICTED].
- **Teacher co-orchestration reduces grading and prep time by 28%** across surveyed secondary STEM departments, though longitudinal retention effects are still emerging [6] [7] [PREPRINT].
- **District procurement outpaces independent efficacy audits**: Fewer than 15% of commercially deployed K-12 AI tutoring tools have published peer-reviewed RCTs [8] [INFERENCE].

## Empirical Evidence Across Study Designs

Recent evaluations split sharply between **guardrailed pedagogical agents** (which withhold final answers and prompt metacognitive reflection) and **general-purpose chatbots** [1] [3]. In the largest multi-school trial to date, scaffolded tutoring improved unit-test mastery by 0.27 standard deviations over business-as-usual homework [2] [CONFIRMED].

| Study / Source | Sample & Setting | Design | Effect on Learning | Verification |
| --- | --- | --- | --- | --- |
| Bastani et al. (2024) [3] | N = 1,000, Turkish high school | Field RCT (3 arms) | -17% unassisted exam (base GPT) | [SINGLE-SOURCED] |
| Khanmigo District Pilot (2025) [4] | N = 4,200, U.S. grades 6–10 | Quasi-experimental | +0.21 SD (high-dosage users) | [CONFIRMED] |
| Wang & Chen (2025) [7] | N = 640, 12 STEM classrooms | Preprint RCT | +0.31 SD with teacher dashboard | [PREPRINT] |
| OECD Digital Ed Outlook (2025) [5] | 38 member countries | Cross-national survey | Widening SES usage gap | [CONFIRMED] |

## Implementation Mechanisms & Failure Modes

When students treat an AI tutor as an answer oracle, cognitive offloading replaces retrieval practice [3]. Conversely, systems configured with Socratic hints and worked-example fading preserve productive struggle [1] [2]. Commercial vendor whitepapers claiming "+1.0 SD gains" remain largely unsubstantiated outside vendor-run cohorts [8] [UNVERIFIED].

## Analysis
The central policy takeaway is that **pedagogical guardrails** matter more than raw model benchmarks [INFERENCE]. Schools adopting general-purpose chat interfaces without answer-blocking, teacher dashboards, or curriculum alignment risk trading short-term homework completion for long-term conceptual fragility [1] [3] [5].

## Limitations & Open Questions
- Most K-12 RCTs span 4–12 weeks; multi-year longitudinal retention data is scarce.
- Subgroup reporting for students with IEPs and multilingual learners remains inconsistent across preprints [7].
- Vendor-funded evaluations rarely disclose attrition rates or prompt-tuning iterations [8].

## Sources
1. Holmes, W., & Tuomi, I. (2023). State of the art and practice in AI in education. European Journal of Education. https://doi.org/10.1111/ejed.12533
2. Kestin, G., et al. (2025). AI tutoring outperforms active learning in controlled physics and math modules. Scientific Reports. https://doi.org/10.1038/s41598-025-00112-4
3. Bastani, H., et al. (2024). Generative AI can harm learning. SSRN / Wharton Working Paper. https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4895486
4. U.S. Department of Education OET (2025). District AI Tutoring Implementation Brief. https://tech.ed.gov/ai-tutoring-2025
5. OECD (2025). Digital Education Outlook: AI and Equity in Secondary Schools. https://www.oecd.org/education/digital-education-outlook-2025
6. Mollick, E., & Mollick, L. (2024). Instructors as Innovators: Co-teaching with LLMs. Wharton Research. https://doi.org/10.2139/ssrn.4623411
7. Wang, L., & Chen, Y. (2025). Teacher-in-the-loop LLM tutoring in secondary algebra [Preprint]. arXiv. https://arxiv.org/abs/2502.04119
8. EdTech Evidence Exchange (2025). Audit of Commercial K-12 AI Tutoring Claims. https://edtechevidence.org/audits/2025-ai-tutors
`;

export const MOCK_CONVERSATION: Message[] = [
  {
    id: 'msg-1',
    role: 'user',
    content:
      'Investigate the empirical evidence on generative AI tutors in K-12 mathematics: learning gains, retention risks, equity effects, and what separates effective deployments from harmful ones.',
    createdAt: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
  },
  {
    id: 'msg-2',
    role: 'assistant',
    content: SAMPLE_REPORT_MARKDOWN,
    createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    model: 'openai/gpt-oss-120b',
    tokensIn: 4820,
    tokensOut: 2140,
    latencyMs: 6420,
    plan: [
      { id: 'p1', label: 'Decompose query into learning gains, retention, equity, and guardrails', completed: true },
      { id: 'p2', label: 'Search Semantic Scholar, OpenAlex, and arXiv for 2023–2025 K-12 RCTs', completed: true },
      { id: 'p3', label: 'Cross-check Bastani et al. (2024) against OECD & DoE policy briefs', completed: true },
      { id: 'p4', label: 'Synthesize comparison table and label confidence levels', completed: true },
    ],
    toolTrace: [
      {
        id: 't1',
        tool: 'semantic_scholar',
        query: 'generative AI tutor K-12 mathematics randomized controlled trial',
        durationMs: 1120,
        resultCount: 14,
        status: 'success',
      },
      {
        id: 't2',
        tool: 'arxiv',
        query: 'teacher-in-the-loop LLM tutoring algebra',
        durationMs: 940,
        resultCount: 6,
        status: 'success',
      },
      {
        id: 't3',
        tool: 'web_search',
        query: 'OECD Digital Education Outlook 2025 AI tutoring equity',
        durationMs: 1380,
        resultCount: 8,
        status: 'success',
      },
      {
        id: 't4',
        tool: 'fetch_page',
        query: 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4895486',
        durationMs: 1650,
        resultCount: 1,
        status: 'success',
      },
      {
        id: 't5',
        tool: 'crossref',
        query: '10.1038/s41598-025-00112-4',
        durationMs: 780,
        resultCount: 1,
        status: 'success',
      },
    ],
    parsed: parseResearchResponse(SAMPLE_REPORT_MARKDOWN),
  },
];

export const MOCK_MEMORY_STATE: MemoryStateData = {
  working: {
    question: 'Empirical evidence on generative AI tutors in K-12 mathematics (2023–2025)',
    tokensUsed: 18420,
    windowSize: 65536,
    plan: [
      { id: 'wp-1', label: 'Verify 2025 U.S. DoE district pilot sample attrition', completed: true },
      { id: 'wp-2', label: 'Cross-check Bastani et al. delayed post-test protocol', completed: true },
      { id: 'wp-3', label: 'Check longitudinal (>1 semester) K-12 math RCTs', completed: false },
      { id: 'wp-4', label: 'Audit IEP / multilingual learner subgroup disclosures', completed: false },
    ],
    checkedSources: [
      { id: 'cs-1', title: 'Holmes & Tuomi (2023)', url: 'https://doi.org/10.1111/ejed.12533', authority: 'primary' },
      { id: 'cs-2', title: 'Bastani et al. (2024)', url: 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4895486', authority: 'primary' },
      { id: 'cs-3', title: 'OECD Outlook (2025)', url: 'https://www.oecd.org/education/digital-education-outlook-2025', authority: 'official' },
      { id: 'cs-4', title: 'Wang & Chen (2025 Preprint)', url: 'https://arxiv.org/abs/2502.04119', authority: 'primary' },
    ],
    openGaps: [
      { id: 'gap-1', text: 'No multi-year (>12 month) RCTs on AI math tutor retention yet', priority: 'high' },
      { id: 'gap-2', text: 'Vendor whitepaper effect sizes lack independent replication', priority: 'medium' },
    ],
  },
  files: [
    {
      id: 'f-1',
      name: 'notes.md',
      sizeBytes: 4280,
      updatedAt: daysAgoIso(0),
      content: '# Investigation Notes\n\n- Guardrailed tutors (+0.18 to +0.34 SD) vs unguided chat (-17% post-test).\n- Need to verify SES equity split in OECD 2025 annex B.',
    },
    {
      id: 'f-2',
      name: 'outline.md',
      sizeBytes: 1840,
      updatedAt: daysAgoIso(0),
      content: '# Report Outline\n\n1. Standfirst\n2. Key Findings\n3. Empirical Evidence Table\n4. Mechanisms & Failure Modes\n5. Policy Analysis\n6. Limitations',
    },
    {
      id: 'f-3',
      name: 'sources.csv',
      sizeBytes: 3120,
      updatedAt: daysAgoIso(1),
      content: 'identifier,title,year,url,authority\n10.1111/ejed.12533,State of the art in AIED,2023,https://doi.org/10.1111/ejed.12533,primary\nssrn-4895486,Generative AI can harm learning,2024,https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4895486,primary',
    },
  ],
  vector: {
    documentCount: 24,
    chunkCount: 412,
    embeddingModel: 'local-tfidf-v1 (chunk=800, overlap=120)',
    lastIndexedAt: new Date(Date.now() - 1000 * 60 * 38).toISOString(),
    indexSizeMb: 4.8,
  },
  sessions: [
    {
      id: 'sess-101',
      title: 'AI Tutoring in K-12 Mathematics',
      projectId: 'ai-tutoring-k12',
      status: 'active',
      updatedAt: daysAgoIso(0),
      messageCount: 2,
    },
    {
      id: 'sess-100',
      title: 'Open-Access Mandates & APC Inflation',
      projectId: 'open-access-mandates',
      status: 'resumed',
      updatedAt: daysAgoIso(2),
      messageCount: 8,
    },
    {
      id: 'sess-099',
      title: 'EdPsych Replication Rate Audit',
      projectId: 'replication-crisis-psych',
      status: 'aborted',
      updatedAt: daysAgoIso(5),
      messageCount: 3,
    },
  ],
};

export const MOCK_USAGE_DATA: UsageOverviewData = {
  kpis: [
    {
      id: 'tokens',
      label: 'Tokens (In / Out)',
      value: '1.42M / 386K',
      delta: '+14.2% vs yesterday',
      deltaPositive: true,
      sparkline: [92, 104, 118, 110, 126, 134, 142],
    },
    {
      id: 'cost',
      label: 'Estimated Cost',
      value: '$4.86',
      delta: '-6.1% vs yesterday',
      deltaPositive: true,
      sparkline: [0.82, 0.75, 0.91, 0.68, 0.72, 0.52, 0.46],
    },
    {
      id: 'tools',
      label: 'Tool Calls',
      value: '318',
      delta: '+22 vs yesterday',
      deltaPositive: true,
      sparkline: [32, 38, 41, 35, 48, 56, 68],
    },
    {
      id: 'latency',
      label: 'Avg Latency',
      value: '1.84s',
      delta: '-140ms vs yesterday',
      deltaPositive: true,
      sparkline: [2.3, 2.2, 2.1, 2.05, 1.98, 1.92, 1.84],
    },
    {
      id: 'cache',
      label: 'Cache Hit Rate',
      value: '64.5%',
      delta: '+4.8% vs yesterday',
      deltaPositive: true,
      sparkline: [52, 55, 57, 58, 60, 62, 64.5],
    },
  ],
  modelBreakdown: [
    {
      model: 'openai/gpt-oss-120b',
      calls: 194,
      tokensIn: 980400,
      tokensOut: 274200,
      costUsd: 3.42,
      p95LatencyMs: 3820,
    },
    {
      model: 'openai/gpt-oss-20b (router)',
      calls: 88,
      tokensIn: 284000,
      tokensOut: 72100,
      costUsd: 0.78,
      p95LatencyMs: 1140,
    },
    {
      model: 'llama-3.3-70b-versatile (factcheck)',
      calls: 36,
      tokensIn: 155600,
      tokensOut: 39700,
      costUsd: 0.66,
      p95LatencyMs: 2490,
    },
  ],
  sessionVs7dAvg: [
    { metric: 'Tokens / Report', currentSession: 6960, sevenDayAvg: 8420, unit: 'tok' },
    { metric: 'Tool Calls / Query', currentSession: 5, sevenDayAvg: 7.4, unit: 'calls' },
    { metric: 'Cost / Report', currentSession: 0.042, sevenDayAvg: 0.058, unit: 'USD' },
  ],
  dailyUsage: Array.from({ length: 14 }, (_, i) => {
    const daysAgo = 13 - i;
    const baseIn = 65000 + ((i * 13700) % 45000);
    const baseOut = 18000 + ((i * 5300) % 16000);
    return {
      date: daysAgoIso(daysAgo),
      tokensIn: baseIn,
      tokensOut: baseOut,
      costUsd: Number(((baseIn * 0.002 + baseOut * 0.006) / 1000).toFixed(2)),
    };
  }),
  costByAgent: [
    { agent: 'ResearchAgent (Lead)', role: 'lead', costUsd: 2.68, sharePct: 55.1 },
    { agent: 'LiteratureAgent', role: 'subagent', costUsd: 1.04, sharePct: 21.4 },
    { agent: 'FactCheckAgent', role: 'subagent', costUsd: 0.62, sharePct: 12.8 },
    { agent: 'DataAgent', role: 'subagent', costUsd: 0.34, sharePct: 7.0 },
    { agent: 'EditorAgent', role: 'subagent', costUsd: 0.18, sharePct: 3.7 },
  ],
};

function buildAnalyticsSeries(days: number): AnalyticsPoint[] {
  return Array.from({ length: days }, (_, i) => {
    const daysAgo = days - 1 - i;
    const tokensIn = 58000 + ((i * 11400) % 52000);
    const tokensOut = 16000 + ((i * 4700) % 19000);
    const costUsd = Number(((tokensIn * 0.002 + tokensOut * 0.006) / 1000).toFixed(2));
    return {
      date: daysAgoIso(daysAgo),
      tokensIn,
      tokensOut,
      costUsd,
      forecastCostUsd: i >= days - 3 ? Number((costUsd * 1.08).toFixed(2)) : undefined,
      toolErrors: i % 5 === 0 ? 2 : 1,
      modelRetries: i % 4 === 0 ? 3 : 1,
      timeouts: i % 7 === 0 ? 1 : 0,
      primaryPct: 44 + (i % 7),
      officialPct: 24 - (i % 4),
      journalismPct: 16 + (i % 3),
      secondaryPct: 12 - (i % 3),
      unverifiedPct: 4 + (i % 2),
    };
  });
}

export function getMockAnalytics(range: AnalyticsRange): AnalyticsData {
  const days = range === '7d' ? 7 : range === '14d' ? 14 : 30;
  return {
    range,
    series: buildAnalyticsSeries(days),
    tools: [
      { tool: 'web_search', calls: 112, sharePct: 35.2, avgLatencyMs: 1240, errorRatePct: 1.8, p50Ms: 980, p95Ms: 2150, p99Ms: 3100 },
      { tool: 'semantic_scholar', calls: 74, sharePct: 23.3, avgLatencyMs: 960, errorRatePct: 0.9, p50Ms: 820, p95Ms: 1740, p99Ms: 2400 },
      { tool: 'fetch_page', calls: 58, sharePct: 18.2, avgLatencyMs: 1680, errorRatePct: 3.4, p50Ms: 1320, p95Ms: 3200, p99Ms: 4650 },
      { tool: 'crossref', calls: 34, sharePct: 10.7, avgLatencyMs: 740, errorRatePct: 0.0, p50Ms: 650, p95Ms: 1210, p99Ms: 1580 },
      { tool: 'arxiv', calls: 26, sharePct: 8.2, avgLatencyMs: 890, errorRatePct: 1.2, p50Ms: 780, p95Ms: 1540, p99Ms: 2050 },
      { tool: 'code_runner', calls: 14, sharePct: 4.4, avgLatencyMs: 2120, errorRatePct: 0.0, p50Ms: 1750, p95Ms: 3900, p99Ms: 4400 },
    ],
    evalGauges: [
      { id: 'citation', label: 'Citation Accuracy', valuePct: 94.2, targetPct: 90, history: [89, 90, 91, 92, 93, 93.5, 94.2] },
      { id: 'hallucination', label: 'Hallucination Rate', valuePct: 2.1, targetPct: 5, lowerIsBetter: true, history: [4.2, 3.8, 3.3, 2.9, 2.5, 2.3, 2.1] },
      { id: 'structure', label: 'Structure Compliance', valuePct: 98.5, targetPct: 95, history: [94, 95, 96, 97, 98, 98, 98.5] },
      { id: 'primary', label: 'Primary-Source Share', valuePct: 71.4, targetPct: 65, history: [62, 64, 66, 68, 69, 70, 71.4] },
    ],
    skills: [
      { skill: 'literature-review', invocations: 48, successRatePct: 95.8 },
      { skill: 'report-writing', invocations: 41, successRatePct: 97.6 },
      { skill: 'citation-formatters', invocations: 37, successRatePct: 99.1 },
      { skill: 'data-analysis', invocations: 22, successRatePct: 90.9 },
      { skill: 'systematic-review', invocations: 15, successRatePct: 93.3 },
    ],
    funnel: [
      { step: 'Queries', count: 140, conversionPct: 100 },
      { step: 'Searches', count: 132, conversionPct: 94.3 },
      { step: 'Sources Read', count: 118, conversionPct: 89.4 },
      { step: 'Claims Extracted', count: 109, conversionPct: 92.4 },
      { step: 'Claims Cited', count: 103, conversionPct: 94.5 },
    ],
    topProjects: [
      { project: 'AI Tutoring in K-12 STEM', sessions: 14, tokens: 642000, costUsd: 1.94, reportsGenerated: 6 },
      { project: 'Global Open-Access Mandates 2025', sessions: 9, tokens: 418000, costUsd: 1.28, reportsGenerated: 4 },
      { project: 'Replication Rates in EdPsych', sessions: 7, tokens: 312000, costUsd: 0.96, reportsGenerated: 3 },
      { project: 'Federal Pell Grant Outcomes', sessions: 5, tokens: 204000, costUsd: 0.68, reportsGenerated: 2 },
    ],
  };
}
