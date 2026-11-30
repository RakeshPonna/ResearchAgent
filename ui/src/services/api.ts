import {
  MOCK_CONVERSATION,
  MOCK_MEMORY_STATE,
  MOCK_PROJECTS,
  MOCK_USAGE_DATA,
  getMockAnalytics,
} from '../data/mock';
import { parseResearchResponse } from './parser';
import type {
  AnalyticsData,
  AnalyticsRange,
  MemoryStateData,
  Message,
  ProjectSummary,
  UsageOverviewData,
} from '../types';

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '');

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

let memoryStoreSnapshot: MemoryStateData = structuredClone(MOCK_MEMORY_STATE);

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => res.statusText);
    throw new Error(`API ${res.status}: ${detail}`);
  }
  return (await res.json()) as T;
}

function hydrateMessage(msg: Message): Message {
  if (msg.role === 'assistant' && !msg.parsed) {
    return { ...msg, parsed: parseResearchResponse(msg.content) };
  }
  return msg;
}

export async function getProjects(): Promise<ProjectSummary[]> {
  if (USE_MOCK) {
    await delay(100);
    return structuredClone(MOCK_PROJECTS);
  }
  return apiFetch<ProjectSummary[]>('/api/projects');
}

export async function createProject(name: string, domain: string): Promise<ProjectSummary> {
  if (USE_MOCK) {
    await delay(120);
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `proj-${Date.now()}`;
    return {
      id: slug,
      name,
      domain: domain || 'General Research',
      updatedAt: new Date().toISOString().slice(0, 10),
    };
  }
  return apiFetch<ProjectSummary>('/api/projects', {
    method: 'POST',
    body: JSON.stringify({ name, domain }),
  });
}

export async function getConversation(projectId: string): Promise<Message[]> {
  if (USE_MOCK) {
    await delay(180);
    return structuredClone(MOCK_CONVERSATION);
  }
  const messages = await apiFetch<Message[]>(`/api/projects/${encodeURIComponent(projectId)}/conversation`);
  return messages.map(hydrateMessage);
}

export async function sendMessage(
  projectId: string,
  content: string,
): Promise<Message> {
  if (USE_MOCK) {
    await delay(420);
    const replyMd = `# Follow-Up Synthesis: ${content.slice(0, 64)}

## Standfirst
Preliminary synthesis generated from cached session sources for "${content}". Primary evidence supports cautious interpretation pending full database sweep.

## Key Findings
- **Guardrailed scaffolding remains the primary differentiator** across K-12 deployments [1] [2] [CONFIRMED].
- **Additional longitudinal verification is required** before generalizing beyond single-semester cohorts [7] [PREPRINT].

## Analysis
Based on checked sources in working memory, pedagogical constraints outweigh raw parameter count [INFERENCE].

## Limitations & Open Questions
- Mocked offline response; set VITE_USE_MOCK=false to connect to the live backend.

## Sources
1. Holmes, W., & Tuomi, I. (2023). State of the art and practice in AI in education. https://doi.org/10.1111/ejed.12533
2. Kestin, G., et al. (2025). AI tutoring outperforms active learning. https://doi.org/10.1038/s41598-025-00112-4
7. Wang, L., & Chen, Y. (2025). Teacher-in-the-loop LLM tutoring [Preprint]. https://arxiv.org/abs/2502.04119
`;
    return {
      id: `msg-${Date.now()}`,
      role: 'assistant',
      content: replyMd,
      createdAt: new Date().toISOString(),
      model: 'openai/gpt-oss-120b',
      tokensIn: 1420,
      tokensOut: 580,
      latencyMs: 1940,
      plan: [
        { id: 'f1', label: 'Check working memory for already-verified sources', completed: true },
        { id: 'f2', label: 'Synthesize targeted response with confidence labels', completed: true },
      ],
      toolTrace: [
        {
          id: `t-${Date.now()}`,
          tool: 'semantic_scholar',
          query: content,
          durationMs: 640,
          resultCount: 4,
          status: 'success',
        },
      ],
      parsed: parseResearchResponse(replyMd),
    };
  }

  const msg = await apiFetch<Message>(
    `/api/projects/${encodeURIComponent(projectId)}/messages`,
    {
      method: 'POST',
      body: JSON.stringify({ content }),
    },
  );
  return hydrateMessage(msg);
}

export async function getMemory(projectId: string): Promise<MemoryStateData> {
  if (USE_MOCK) {
    await delay(160);
    return structuredClone(memoryStoreSnapshot);
  }
  return apiFetch<MemoryStateData>(`/api/projects/${encodeURIComponent(projectId)}/memory`);
}

export async function updateMemory(
  projectId: string,
  nextState: MemoryStateData,
): Promise<MemoryStateData> {
  if (USE_MOCK) {
    await delay(120);
    memoryStoreSnapshot = structuredClone(nextState);
    return structuredClone(memoryStoreSnapshot);
  }
  return apiFetch<MemoryStateData>(`/api/projects/${encodeURIComponent(projectId)}/memory`, {
    method: 'PATCH',
    body: JSON.stringify(nextState),
  });
}

export async function deleteMemoryItem(
  projectId: string,
  kind: 'file' | 'session' | 'gap' | 'source' | 'all',
  id?: string,
): Promise<MemoryStateData> {
  if (USE_MOCK) {
    await delay(140);
    if (kind === 'file' && id) {
      memoryStoreSnapshot.files = memoryStoreSnapshot.files.filter((f) => f.id !== id);
    } else if (kind === 'session' && id) {
      memoryStoreSnapshot.sessions = memoryStoreSnapshot.sessions.filter((s) => s.id !== id);
    } else if (kind === 'gap' && id) {
      memoryStoreSnapshot.working.openGaps = memoryStoreSnapshot.working.openGaps.filter((g) => g.id !== id);
    } else if (kind === 'source' && id) {
      memoryStoreSnapshot.working.checkedSources = memoryStoreSnapshot.working.checkedSources.filter(
        (s) => s.id !== id,
      );
    } else if (kind === 'all') {
      memoryStoreSnapshot.working.plan = [];
      memoryStoreSnapshot.working.checkedSources = [];
      memoryStoreSnapshot.working.openGaps = [];
      memoryStoreSnapshot.working.tokensUsed = 0;
    }
    return structuredClone(memoryStoreSnapshot);
  }
  const suffix = id ? `/${encodeURIComponent(id)}` : '';
  return apiFetch<MemoryStateData>(
    `/api/projects/${encodeURIComponent(projectId)}/memory/${kind}${suffix}`,
    { method: 'DELETE' },
  );
}

export async function getUsage(): Promise<UsageOverviewData> {
  if (USE_MOCK) {
    await delay(180);
    return structuredClone(MOCK_USAGE_DATA);
  }
  return apiFetch<UsageOverviewData>('/api/usage');
}

export async function getAnalytics(range: AnalyticsRange): Promise<AnalyticsData> {
  if (USE_MOCK) {
    await delay(200);
    return structuredClone(getMockAnalytics(range));
  }
  return apiFetch<AnalyticsData>(`/api/analytics?range=${encodeURIComponent(range)}`);
}
