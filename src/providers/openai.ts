import type { ScreeningPaperInput } from '../lib/screening.js';
import type { ScreeningResult } from '../types/paper.js';
import type { ScreeningProvider } from './types.js';

export function createOpenAIProvider(): ScreeningProvider {
  return {
    name: 'openai',
    model: 'gpt-4o-mini',

    async evaluate(_paper: ScreeningPaperInput): Promise<ScreeningResult> {
      throw new Error(
        'OpenAI provider is not implemented yet. Use --provider gemini, or wire OPENAI_API_KEY in src/providers/openai.ts.',
      );
    },
  };
}
