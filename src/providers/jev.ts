import { requireEnv } from '../lib/env.js';
import {
  formatScreeningUserMessage,
  type ScreeningPaperInput,
} from '../lib/screening.js';
import { getActivePrompt } from '../prompts/registry.js';
import type { ScreeningDecision, ScreeningResult } from '../types/paper.js';
import type { ScreeningProvider } from './types.js';

const DEFAULT_MODEL = 'jev-1.13';
const DEFAULT_BASE_URL = 'https://jev-ai.org/api/v1/systemone/';
const DEFAULT_TIMEOUT_MS = 120_000;
const MAX_REQUESTS_PER_MINUTE = 10;
const MIN_INTERVAL_MS = Math.ceil(60_000 / MAX_REQUESTS_PER_MINUTE);

interface JevChoiceAnswer {
  type?: string;
  choice?: string;
  probabilities?: Record<string, number>;
  confidence?: number;
}

interface JevResponse {
  model?: string;
  model_version?: string;
  answers?: { decision?: JevChoiceAnswer };
  error?: { message?: string } | string;
  detail?: string;
}

function readPositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw?.trim()) return fallback;
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : fallback;
}

function parseDecision(raw: string | undefined): ScreeningDecision {
  const value = raw?.trim().toUpperCase();
  if (value === 'INCLUDE' || value === 'EXCLUDE' || value === 'UNCERTAIN') return value;
  return 'UNCERTAIN';
}

function confidenceToScore(raw: number | undefined): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 0;
  return Math.max(0, Math.min(100, Math.round(raw * 100)));
}

function formatProbabilities(probabilities: Record<string, number> | undefined): string {
  if (!probabilities) return 'indisponíveis';
  return Object.entries(probabilities)
    .map(([label, value]) => `${label}=${Math.round(value * 100)}`)
    .join(', ');
}

export function createJevProvider(): ScreeningProvider {
  const modelName = process.env.JEV_MODEL?.trim() || DEFAULT_MODEL;
  const endpoint = (process.env.JEV_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(
    /\/?$/,
    '/',
  );
  const timeoutMs = readPositiveInt(process.env.JEV_TIMEOUT_MS, DEFAULT_TIMEOUT_MS);
  let lastRequestAt = 0;

  async function waitForRateLimit(): Promise<void> {
    const elapsed = Date.now() - lastRequestAt;
    const waitMs = MIN_INTERVAL_MS - elapsed;
    if (lastRequestAt > 0 && waitMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
    lastRequestAt = Date.now();
  }

  return {
    name: 'jev',
    model: modelName,

    async evaluate(paper: ScreeningPaperInput): Promise<ScreeningResult> {
      const evaluated_at = new Date().toISOString();
      const apiKey = requireEnv('JEV_API_KEY');
      await waitForRateLimit();
      const payload = {
        model: modelName,
        state: `${getActivePrompt().text}\n\n${formatScreeningUserMessage(paper)}`,
        questions: {
          decision: {
            type: 'choice',
            instructions:
              'Classifique o artigo na triagem por título, keywords e resumo. Siga as regras do state e escolha um único rótulo.',
            criteria: {
              INCLUDE:
                'Encaixe plausível em metodologia, processo, prática, desafio ou artefato de desenvolvimento de software científico ou RSE, sem critério de exclusão claro.',
              EXCLUDE:
                'Um critério de exclusão está inequívoco, ou o artigo está claramente fora de software científico/de pesquisa.',
              UNCERTAIN:
                'Resumo ausente, truncado ou contraditório, ou inclusão e exclusão ficam empatadas.',
            },
          },
        },
      };

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(timeoutMs),
        });

        const data = (await response.json()) as JevResponse;
        if (!response.ok) {
          const detail =
            typeof data.error === 'string'
              ? data.error
              : data.error?.message ?? data.detail ?? `HTTP ${response.status}`;
          throw new Error(detail);
        }

        const answer = data.answers?.decision;
        const decision = parseDecision(answer?.choice);
        const confidence = confidenceToScore(answer?.confidence);
        const version = data.model_version ?? modelName;

        return {
          decision,
          reasoning: `Jev escolheu ${decision} (confiança ${confidence}/100). Probabilidades: ${formatProbabilities(answer?.probabilities)}. Build: ${version}.`,
          confidence,
          provider: 'jev',
          model: version,
          evaluated_at,
        };
      } catch (error) {
        let message = error instanceof Error ? error.message : String(error);
        if (error instanceof Error && error.name === 'TimeoutError') {
          message = `Timeout after ${timeoutMs}ms waiting for Jev (${modelName})`;
        }
        console.error('Erro no processamento Jev:', message);
        return {
          decision: 'UNCERTAIN',
          reasoning: `Erro na chamada do Jev: ${message}`,
          confidence: 0,
          provider: 'jev',
          model: modelName,
          evaluated_at,
        };
      }
    },
  };
}
