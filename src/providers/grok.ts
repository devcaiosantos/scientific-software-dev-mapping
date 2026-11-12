import type { ScreeningPaperInput } from '../lib/screening.js';
import type { ScreeningResult } from '../types/paper.js';
import type { ScreeningProvider } from './types.js';

export function createGrokProvider(): ScreeningProvider {
  return {
    name: 'grok',
    model: 'grok-2',

    async evaluate(_paper: ScreeningPaperInput): Promise<ScreeningResult> {
      throw new Error(
        'Direct xAI Grok provider is not implemented yet. Use --provider cursor (Grok via Cursor SDK), or wire XAI_API_KEY here.',
      );
    },
  };
}
