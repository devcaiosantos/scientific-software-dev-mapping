import type { ScreeningPaperInput } from '../lib/screening.js';
import type { ScreeningResult } from '../types/paper.js';

export interface ScreeningProvider {
  readonly name: string;
  readonly model: string;
  evaluate(paper: ScreeningPaperInput): Promise<ScreeningResult>;
}

export type ProviderName = 'gemini' | 'openai' | 'grok' | 'cursor' | 'ollama' | 'jev';
