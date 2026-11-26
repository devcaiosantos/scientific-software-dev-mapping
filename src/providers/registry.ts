import { createCursorProvider } from './cursor.js';
import { createGeminiProvider } from './gemini.js';
import { createGrokProvider } from './grok.js';
import { createJevProvider } from './jev.js';
import { createOllamaProvider } from './ollama.js';
import { createOpenAIProvider } from './openai.js';
import type { ProviderName, ScreeningProvider } from './types.js';

const PROVIDERS: Record<ProviderName, () => ScreeningProvider> = {
  gemini: createGeminiProvider,
  openai: createOpenAIProvider,
  grok: createGrokProvider,
  cursor: createCursorProvider,
  ollama: createOllamaProvider,
  jev: createJevProvider,
};

export function isProviderName(value: string): value is ProviderName {
  return value in PROVIDERS;
}

export function listProviders(): ProviderName[] {
  return Object.keys(PROVIDERS) as ProviderName[];
}

export function getProvider(name: string): ScreeningProvider {
  if (!isProviderName(name)) {
    throw new Error(
      `Unknown provider "${name}". Available: ${listProviders().join(', ')}`,
    );
  }
  return PROVIDERS[name]();
}
