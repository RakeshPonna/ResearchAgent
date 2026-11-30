import type {
  EvidenceLabel,
  ParsedBodySection,
  ParsedResponse,
  ParsedSource,
  SourceAuthority,
} from '../types';

const EVIDENCE_LABELS: EvidenceLabel[] = [
  'CONFIRMED',
  'SINGLE-SOURCED',
  'CONFLICTED',
  'UNVERIFIED',
  'INFERENCE',
  'PREPRINT',
];

function inferAuthority(line: string): SourceAuthority {
  const lower = line.toLowerCase();
  if (lower.includes('doi.org') || lower.includes('journal') || lower.includes('arxiv') || lower.includes('proceedings')) {
    return 'primary';
  }
  if (lower.includes('.gov') || lower.includes('unesco') || lower.includes('oecd') || lower.includes('nces')) {
    return 'official';
  }
  if (lower.includes('nytimes') || lower.includes('reuters') || lower.includes('nature.com/articles')) {
    return 'journalism';
  }
  if (lower.includes('[unverified]')) {
    return 'unverified';
  }
  return 'secondary';
}

function parseSourceLine(line: string, fallbackIndex: number): ParsedSource | null {
  const match = line.match(/^\s*(\d+)\.\s+(.+)$/);
  if (!match) return null;
  const index = Number(match[1]) || fallbackIndex;
  const body = match[2].trim();

  const urlMatch = body.match(/https?:\/\/[^\s)>]+/);
  const doiMatch = body.match(/10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+/);
  const yearMatch = body.match(/\b(19\d{2}|20\d{2})\b/);

  const title = body
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/[^\s)>]+/g, '')
    .replace(/\s+—\s*$/, '')
    .trim();

  return {
    index,
    title: title || body,
    url: urlMatch ? urlMatch[0] : doiMatch ? `https://doi.org/${doiMatch[0]}` : undefined,
    doi: doiMatch ? doiMatch[0] : undefined,
    year: yearMatch ? Number(yearMatch[1]) : undefined,
    authority: inferAuthority(body),
  };
}

export function parseResearchResponse(raw: string): ParsedResponse {
  const lines = raw.split(/\r?\n/);

  let title = '';
  let standfirst = '';
  const keyFindings: string[] = [];
  const bodySections: ParsedBodySection[] = [];
  let analysis = '';
  const limitations: string[] = [];
  const sources: ParsedSource[] = [];

  type SectionKind =
    | 'preamble'
    | 'standfirst'
    | 'key_findings'
    | 'body'
    | 'analysis'
    | 'limitations'
    | 'sources';

  let currentKind: SectionKind = 'preamble';
  let currentBodyHeading = '';
  let currentBodyLevel: 2 | 3 = 2;
  let buffer: string[] = [];

  const flushBuffer = () => {
    const text = buffer.join('\n').trim();
    buffer = [];
    if (!text) return;

    if (currentKind === 'preamble' && !standfirst) {
      standfirst = text;
    } else if (currentKind === 'standfirst') {
      standfirst = standfirst ? `${standfirst}\n${text}` : text;
    } else if (currentKind === 'analysis') {
      analysis = analysis ? `${analysis}\n\n${text}` : text;
    } else if (currentKind === 'body') {
      bodySections.push({
        id: `sec-${bodySections.length + 1}`,
        heading: currentBodyHeading || 'Investigation',
        level: currentBodyLevel,
        content: text,
      });
    }
  };

  for (const line of lines) {
    const h1 = line.match(/^#\s+(.+)$/);
    if (h1 && !title) {
      title = h1[1].trim();
      continue;
    }

    const h23 = line.match(/^(#{2,3})\s+(.+)$/);
    if (h23) {
      flushBuffer();
      const level = h23[1].length === 3 ? 3 : 2;
      const heading = h23[2].trim();
      const lower = heading.toLowerCase();

      if (lower.includes('standfirst') || lower.includes('abstract')) {
        currentKind = 'standfirst';
      } else if (lower.includes('key finding')) {
        currentKind = 'key_findings';
      } else if (lower === 'analysis' || lower.startsWith('analysis')) {
        currentKind = 'analysis';
      } else if (lower.includes('limitation') || lower.includes('open question')) {
        currentKind = 'limitations';
      } else if (lower === 'sources' || lower === 'references') {
        currentKind = 'sources';
      } else {
        currentKind = 'body';
        currentBodyHeading = heading;
        currentBodyLevel = level;
      }
      continue;
    }

    if (currentKind === 'key_findings') {
      const bullet = line.match(/^\s*[-*]\s+(.+)$/);
      if (bullet) {
        keyFindings.push(bullet[1].trim());
        continue;
      }
    }

    if (currentKind === 'limitations') {
      const bullet = line.match(/^\s*[-*]\s+(.+)$/);
      if (bullet) {
        limitations.push(bullet[1].trim());
        continue;
      }
    }

    if (currentKind === 'sources') {
      const src = parseSourceLine(line, sources.length + 1);
      if (src) {
        sources.push(src);
        continue;
      }
    }

    buffer.push(line);
  }
  flushBuffer();

  const evidenceCounts = EVIDENCE_LABELS.reduce(
    (acc, label) => {
      const re = new RegExp(`\\[${label}\\]`, 'g');
      acc[label] = (raw.match(re) || []).length;
      return acc;
    },
    {} as Record<EvidenceLabel, number>,
  );

  const citationMatches = raw.match(/\[\d+\]/g) || [];

  return {
    title: title || 'Research Report',
    standfirst,
    keyFindings,
    bodySections,
    analysis,
    limitations,
    sources,
    evidenceCounts,
    citationCount: citationMatches.length,
    raw,
  };
}
