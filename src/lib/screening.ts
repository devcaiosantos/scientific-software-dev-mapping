import type { Paper, ScreeningConfidence, ScreeningDecision } from '../types/paper.js';

export type ScreeningPaperInput = Pick<Paper, 'title' | 'abstract' | 'keywords'>;

export function formatScreeningUserMessage(paper: ScreeningPaperInput): string {
  const keywords = paper.keywords?.trim() || '(none provided)';
  return `Title: ${paper.title}\nKeywords: ${keywords}\nAbstract: ${paper.abstract}`;
}

export function parseDecision(raw: unknown): ScreeningDecision {
  if (raw === 'INCLUDE' || raw === 'EXCLUDE' || raw === 'UNCERTAIN') return raw;
  return 'UNCERTAIN';
}

/**
 * Confidence score from 0 (absolute uncertainty) to 100 (absolute certainty).
 * Accepts numbers or numeric strings; clamps out-of-range values.
 * Falls back to 0 when missing/invalid.
 */
export function parseConfidence(raw: unknown): ScreeningConfidence {
  const value = typeof raw === 'number' ? raw : Number(String(raw).trim());
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function extractJsonObject(text: string): Record<string, unknown> {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed) as Record<string, unknown>;
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
      return JSON.parse(fenced[1].trim()) as Record<string, unknown>;
    }
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1)) as Record<string, unknown>;
    }
    throw new Error('Could not parse JSON from model response');
  }
}

export function sanitizeModelForFilename(model: string): string {
  return model.trim().replace(/[/:\s]+/g, '-');
}
