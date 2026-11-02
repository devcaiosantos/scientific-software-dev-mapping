import type { Paper, ScreeningResult } from '../types/paper.js';

export interface ScreeningProvider {
  readonly name: string;
  readonly model: string;
  evaluate(paper: Pick<Paper, 'title' | 'abstract'>): Promise<ScreeningResult>;
}

export type ProviderName = 'gemini' | 'openai' | 'grok' | 'cursor';
