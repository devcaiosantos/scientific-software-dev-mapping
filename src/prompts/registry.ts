import {
  PROMPT_VERSION as V1_1_VERSION,
  SCREENING_SYSTEM_PROMPT as V1_1_PROMPT,
} from './screening.js';
import {
  PROMPT_VERSION as V2_VERSION,
  SCREENING_SYSTEM_PROMPT as V2_PROMPT,
} from './screening-v2.js';
import {
  PROMPT_VERSION as V3_VERSION,
  SCREENING_SYSTEM_PROMPT as V3_PROMPT,
} from './screening-v3.js';

export interface ScreeningPrompt {
  version: string;
  text: string;
}

const PROMPTS: Record<string, ScreeningPrompt> = {
  [V1_1_VERSION]: { version: V1_1_VERSION, text: V1_1_PROMPT },
  [V2_VERSION]: { version: V2_VERSION, text: V2_PROMPT },
  [V3_VERSION]: { version: V3_VERSION, text: V3_PROMPT },
};

let activeVersion: string = V1_1_VERSION;

export function listPromptVersions(): string[] {
  return Object.keys(PROMPTS);
}

export function isPromptVersion(value: string): boolean {
  return value in PROMPTS;
}

export function setActivePrompt(version: string): ScreeningPrompt {
  if (!isPromptVersion(version)) {
    throw new Error(
      `Unknown prompt "${version}". Available: ${listPromptVersions().join(', ')}`,
    );
  }
  activeVersion = version;
  return PROMPTS[version];
}

export function getActivePrompt(): ScreeningPrompt {
  return PROMPTS[activeVersion];
}
