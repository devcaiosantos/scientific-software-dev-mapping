import { Agent, CursorAgentError } from '@cursor/sdk';
import { requireEnv } from '../lib/env.js';
import { SCREENING_SYSTEM_PROMPT } from '../prompts/screening.js';
import type {
  Paper,
  ScreeningConfidence,
  ScreeningDecision,
  ScreeningResult,
} from '../types/paper.js';
import type { ScreeningProvider } from './types.js';

const DEFAULT_MODEL = 'grok-4.7';

function parseDecision(raw: unknown): ScreeningDecision {
  if (raw === 'INCLUDE' || raw === 'EXCLUDE' || raw === 'UNCERTAIN') return raw;
  return 'UNCERTAIN';
}

function parseConfidence(raw: unknown): ScreeningConfidence {
  if (raw === 'HIGH' || raw === 'MEDIUM' || raw === 'LOW') return raw;
  return 'LOW';
}

function extractJsonObject(text: string): Record<string, unknown> {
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
    throw new Error('Could not parse JSON from Cursor agent response');
  }
}

export function createCursorProvider(): ScreeningProvider {
  const modelName = process.env.CURSOR_MODEL?.trim() || DEFAULT_MODEL;

  return {
    name: 'cursor',
    model: modelName,

    async evaluate(paper: Pick<Paper, 'title' | 'abstract'>): Promise<ScreeningResult> {
      const apiKey = requireEnv('CURSOR_API_KEY');
      const evaluated_at = new Date().toISOString();
      const prompt = `${SCREENING_SYSTEM_PROMPT}

Title: ${paper.title}
Abstract: ${paper.abstract}

Important:
- Do not use tools, edit files, or run commands.
- Reply with ONLY the JSON object (no markdown fences, no extra text).`;

      try {
        const result = await Agent.prompt(prompt, {
          apiKey,
          model: { id: modelName },
          local: { cwd: process.cwd() },
        });

        if (result.status === 'error') {
          throw new Error(`Cursor agent run failed (id=${result.id})`);
        }
        if (result.status === 'cancelled') {
          throw new Error(`Cursor agent run cancelled (id=${result.id})`);
        }

        const text = String(result.result ?? '').trim();
        if (!text) {
          throw new Error('Empty response from Cursor agent');
        }

        const parsed = extractJsonObject(text);

        return {
          decision: parseDecision(parsed.decision),
          reasoning: String(parsed.reasoning ?? ''),
          confidence: parseConfidence(parsed.confidence),
          provider: 'cursor',
          model: modelName,
          evaluated_at,
        };
      } catch (error) {
        const message =
          error instanceof CursorAgentError
            ? `${error.message} (retryable=${error.isRetryable})`
            : error instanceof Error
              ? error.message
              : String(error);
        console.error('Erro no processamento Cursor:', message);
        return {
          decision: 'UNCERTAIN',
          reasoning: `Erro na chamada do Cursor SDK: ${message}`,
          confidence: 'LOW',
          provider: 'cursor',
          model: modelName,
          evaluated_at,
        };
      }
    },
  };
}
