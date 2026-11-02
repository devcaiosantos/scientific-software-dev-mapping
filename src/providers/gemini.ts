import { requireEnv } from '../lib/env.js';
import { SCREENING_SYSTEM_PROMPT } from '../prompts/screening.js';
import type {
  Paper,
  ScreeningConfidence,
  ScreeningDecision,
  ScreeningResult,
} from '../types/paper.js';
import type { ScreeningProvider } from './types.js';

const DEFAULT_MODEL = 'gemini-3.5-flash';

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: { message?: string };
}

function parseDecision(raw: unknown): ScreeningDecision {
  if (raw === 'INCLUDE' || raw === 'EXCLUDE' || raw === 'UNCERTAIN') return raw;
  return 'UNCERTAIN';
}

function parseConfidence(raw: unknown): ScreeningConfidence {
  if (raw === 'HIGH' || raw === 'MEDIUM' || raw === 'LOW') return raw;
  return 'LOW';
}

export function createGeminiProvider(): ScreeningProvider {
  const apiKey = requireEnv('GEMINI_API_KEY');
  const modelName = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

  return {
    name: 'gemini',
    model: modelName,

    async evaluate(paper: Pick<Paper, 'title' | 'abstract'>): Promise<ScreeningResult> {
      const evaluated_at = new Date().toISOString();
      const payload = {
        contents: [
          {
            parts: [
              {
                text: `Title: ${paper.title}\nAbstract: ${paper.abstract}`,
              },
            ],
          },
        ],
        systemInstruction: {
          parts: [{ text: SCREENING_SYSTEM_PROMPT }],
        },
        generationConfig: {
          temperature: 0,
          responseMimeType: 'application/json',
        },
      };

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = (await response.json()) as GeminiResponse;

        if (!response.ok) {
          throw new Error(data.error?.message ?? `HTTP ${response.status}`);
        }

        const jsonText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!jsonText) {
          throw new Error('Empty response from Gemini');
        }

        const parsed = JSON.parse(jsonText) as Record<string, unknown>;

        return {
          decision: parseDecision(parsed.decision),
          reasoning: String(parsed.reasoning ?? ''),
          confidence: parseConfidence(parsed.confidence),
          provider: 'gemini',
          model: modelName,
          evaluated_at,
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error('Erro no processamento Gemini:', message);
        return {
          decision: 'UNCERTAIN',
          reasoning: `Erro na chamada da API: ${message}`,
          confidence: 'LOW',
          provider: 'gemini',
          model: modelName,
          evaluated_at,
        };
      }
    },
  };
}
