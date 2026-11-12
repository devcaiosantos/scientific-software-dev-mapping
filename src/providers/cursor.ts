import { Agent, CursorAgentError } from '@cursor/sdk';
import { requireEnv } from '../lib/env.js';
import {
  extractJsonObject,
  formatScreeningUserMessage,
  parseConfidence,
  parseDecision,
  type ScreeningPaperInput,
} from '../lib/screening.js';
import { SCREENING_SYSTEM_PROMPT } from '../prompts/screening.js';
import type { ScreeningResult } from '../types/paper.js';
import type { ScreeningProvider } from './types.js';

const DEFAULT_MODEL = 'grok-4.7';

export function createCursorProvider(): ScreeningProvider {
  const modelName = process.env.CURSOR_MODEL?.trim() || DEFAULT_MODEL;

  return {
    name: 'cursor',
    model: modelName,

    async evaluate(paper: ScreeningPaperInput): Promise<ScreeningResult> {
      const apiKey = requireEnv('CURSOR_API_KEY');
      const evaluated_at = new Date().toISOString();
      const prompt = `${SCREENING_SYSTEM_PROMPT}

${formatScreeningUserMessage(paper)}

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
          confidence: 0,
          provider: 'cursor',
          model: modelName,
          evaluated_at,
        };
      }
    },
  };
}
