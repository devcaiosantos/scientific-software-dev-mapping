import { loadEnv } from '../lib/env.js';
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

const DEFAULT_MODEL = 'qwen3.6:35b';
const DEFAULT_BASE_URL = 'http://127.0.0.1:11434';
/** Per-request timeout. Large models may need longer on cold start. */
const DEFAULT_TIMEOUT_MS = 300_000;
/** Screening only needs title+abstract; avoid huge default contexts (e.g. 128k). */
const DEFAULT_NUM_CTX = 8192;
const DEFAULT_KEEP_ALIVE = '30m';

interface OllamaChatResponse {
  message?: {
    content?: string;
    thinking?: string;
  };
  error?: string;
}

function readPositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw?.trim()) return fallback;
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : fallback;
}

export function createOllamaProvider(): ScreeningProvider {
  loadEnv();
  const modelName = process.env.OLLAMA_MODEL?.trim() || DEFAULT_MODEL;
  const baseUrl = (process.env.OLLAMA_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(
    /\/$/,
    '',
  );
  const timeoutMs = readPositiveInt(process.env.OLLAMA_TIMEOUT_MS, DEFAULT_TIMEOUT_MS);
  const numCtx = readPositiveInt(process.env.OLLAMA_NUM_CTX, DEFAULT_NUM_CTX);
  const keepAlive = process.env.OLLAMA_KEEP_ALIVE?.trim() || DEFAULT_KEEP_ALIVE;
  // Qwen3/thinking models often leave message.content empty unless think is set.
  // "low" keeps structured JSON more reliable than false on some Qwen3.5 builds.
  const think = process.env.OLLAMA_THINK?.trim() || 'low';
  const endpoint = `${baseUrl}/api/chat`;

  return {
    name: 'ollama',
    model: modelName,

    async evaluate(paper: ScreeningPaperInput): Promise<ScreeningResult> {
      const evaluated_at = new Date().toISOString();
      const payload: Record<string, unknown> = {
        model: modelName,
        stream: false,
        format: 'json',
        keep_alive: keepAlive,
        think: think === 'true' ? true : think === 'false' ? false : think,
        options: {
          temperature: 0,
          num_ctx: numCtx,
        },
        messages: [
          { role: 'system', content: SCREENING_SYSTEM_PROMPT },
          {
            role: 'user',
            content: formatScreeningUserMessage(paper),
          },
        ],
      };

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(timeoutMs),
        });

        const data = (await response.json()) as OllamaChatResponse;

        if (!response.ok) {
          throw new Error(data.error ?? `HTTP ${response.status}`);
        }

        const content = data.message?.content?.trim() ?? '';
        const thinking = data.message?.thinking?.trim() ?? '';
        const text = content || thinking;
        if (!text) {
          throw new Error(
            'Empty response from Ollama (content and thinking were empty)',
          );
        }

        const parsed = extractJsonObject(text);

        return {
          decision: parseDecision(parsed.decision),
          reasoning: String(parsed.reasoning ?? ''),
          confidence: parseConfidence(parsed.confidence),
          provider: 'ollama',
          model: modelName,
          evaluated_at,
        };
      } catch (error) {
        let message = error instanceof Error ? error.message : String(error);
        if (error instanceof Error && error.name === 'TimeoutError') {
          message = `Timeout after ${timeoutMs}ms waiting for Ollama (${modelName})`;
        }
        console.error('Erro no processamento Ollama:', message);
        return {
          decision: 'UNCERTAIN',
          reasoning: `Erro na chamada do Ollama: ${message}`,
          confidence: 0,
          provider: 'ollama',
          model: modelName,
          evaluated_at,
        };
      }
    },
  };
}
