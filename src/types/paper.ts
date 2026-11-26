export interface Paper {
  title: string;
  authors: string;
  year: string;
  source_title: string;
  abstract: string;
  doi: string;
  keywords: string;
  database: string;
}

export type ScreeningDecision = 'INCLUDE' | 'EXCLUDE' | 'UNCERTAIN';
/** Integer score from 0 (absolute uncertainty) to 100 (absolute certainty). */
export type ScreeningConfidence = number;

export interface ScreeningResult {
  decision: ScreeningDecision;
  reasoning: string;
  confidence: ScreeningConfidence;
  provider: string;
  model: string;
  evaluated_at: string;
}

export interface EvaluationRow {
  doi: string;
  title: string;
  year: string;
  decision: ScreeningDecision;
  reasoning: string;
  confidence: ScreeningConfidence;
  provider: string;
  model: string;
  evaluated_at: string;
  prompt_version: string;
}

export const PAPER_FIELDS: (keyof Paper)[] = [
  'title',
  'authors',
  'year',
  'source_title',
  'abstract',
  'doi',
  'keywords',
  'database',
];

export const EVALUATION_FIELDS: (keyof EvaluationRow)[] = [
  'doi',
  'title',
  'year',
  'decision',
  'reasoning',
  'confidence',
  'provider',
  'model',
  'evaluated_at',
  'prompt_version',
];
