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

function repairLooseJson(text: string): string {
  let s = text.trim();
  // Remove trailing commas before } or ]
  s = s.replace(/,\s*([}\]])/g, '$1');
  // Quote unquoted object keys: { decision: ... } -> { "decision": ... }
  s = s.replace(/([{,]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:/g, '$1"$2":');
  // Convert simple single-quoted string values to double quotes
  s = s.replace(/:\s*'([^']*)'/g, (_match, inner: string) => {
    return `: "${inner.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
  });
  return s;
}

function extractScreeningFieldsFallback(text: string): Record<string, unknown> | null {
  const decisionMatch =
    text.match(/["']?decision["']?\s*:\s*["']?(INCLUDE|EXCLUDE|UNCERTAIN)["']?/i) ??
    text.match(/\b(INCLUDE|EXCLUDE|UNCERTAIN)\b/);
  const confidenceMatch = text.match(/["']?confidence["']?\s*:\s*["']?(\d{1,3})["']?/i);
  const reasoningMatch =
    text.match(/["']?reasoning["']?\s*:\s*["']([^"']+)["']/i) ??
    text.match(/["']?reasoning["']?\s*:\s*"((?:\\.|[^"\\])*)"/i);

  if (!decisionMatch) return null;

  return {
    decision: decisionMatch[1].toUpperCase(),
    reasoning: reasoningMatch?.[1]?.replace(/\\"/g, '"') ?? '',
    confidence: confidenceMatch ? Number(confidenceMatch[1]) : 0,
  };
}

function collectJsonCandidates(text: string): string[] {
  const trimmed = text.trim();
  const candidates: string[] = [trimmed];

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) candidates.push(fenced[1].trim());

  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start >= 0 && end > start) {
    candidates.push(trimmed.slice(start, end + 1));
  }

  return [...new Set(candidates.filter(Boolean))];
}

export function extractJsonObject(text: string): Record<string, unknown> {
  const errors: string[] = [];

  for (const candidate of collectJsonCandidates(text)) {
    for (const variant of [candidate, repairLooseJson(candidate)]) {
      try {
        return JSON.parse(variant) as Record<string, unknown>;
      } catch (error) {
        errors.push(error instanceof Error ? error.message : String(error));
      }
    }
  }

  const fallback = extractScreeningFieldsFallback(text);
  if (fallback) return fallback;

  const preview = text.replace(/\s+/g, ' ').slice(0, 180);
  throw new Error(
    `Could not parse JSON from model response (${errors.at(-1) ?? 'unknown'}). Preview: ${preview}`,
  );
}

export function sanitizeModelForFilename(model: string): string {
  return model.trim().replace(/[/:\s]+/g, '-');
}
