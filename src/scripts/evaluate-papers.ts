import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { paperKey, parseCSV, stringifyCSV } from '../lib/csv.js';
import { loadEnv } from '../lib/env.js';
import { sanitizeModelForFilename } from '../lib/screening.js';
import {
  getActivePrompt,
  isPromptVersion,
  listPromptVersions,
  setActivePrompt,
} from '../prompts/registry.js';
import { getProvider, listProviders } from '../providers/registry.js';
import {
  EVALUATION_FIELDS,
  type EvaluationRow,
  type Paper,
} from '../types/paper.js';

interface CliOptions {
  provider: string;
  input: string;
  output: string;
  limit: number | null;
  offset: number;
  dryRun: boolean;
  delayMs: number;
  retryZeroConfidence: boolean;
  promptVersion: string;
}

function usage(): string {
  return `Usage: yarn evaluate --provider <${listProviders().join('|')}> [options]

Options:
  --provider <name>   LLM provider (required)
  --model <id>        Override model (env: GEMINI_MODEL / CURSOR_MODEL / OLLAMA_MODEL / JEV_MODEL)
  --input <path>      Input CSV (default: data/processed/estudos_mesclados_unificados.csv)
  --output <path>     Output CSV (default: evaluations_<provider>_<model>.csv)
  --limit <n>         Max papers to evaluate this run
  --offset <n>        Skip first N papers from input (default: 0)
  --delay-ms <n>      Delay between API calls in ms (default: 500)
  --retry-zero-confidence  Re-evaluate rows whose confidence is 0 (typically API/parse errors)
  --prompt <version>  Screening prompt (${listPromptVersions().join(' | ')}). Default: screening-v1.1
  --dry-run           List papers that would be evaluated without calling the API
  --help              Show this help
`;
}

function parseArgs(argv: string[]): CliOptions {
  const args = [...argv];
  let provider = '';
  let model = '';
  let input = resolve(process.cwd(), 'data/processed/estudos_mesclados_unificados.csv');
  let output = '';
  let limit: number | null = null;
  let offset = 0;
  let dryRun = false;
  let delayMs = 500;
  let retryZeroConfidence = false;
  let promptVersion = 'screening-v1.1';

  while (args.length > 0) {
    const flag = args.shift()!;
    switch (flag) {
      case '--help':
      case '-h':
        console.log(usage());
        process.exit(0);
        break;
      case '--provider':
        provider = args.shift() ?? '';
        break;
      case '--model':
        model = args.shift() ?? '';
        break;
      case '--input':
        input = resolve(process.cwd(), args.shift() ?? '');
        break;
      case '--output':
        output = resolve(process.cwd(), args.shift() ?? '');
        break;
      case '--limit':
        limit = Number(args.shift());
        break;
      case '--offset':
        offset = Number(args.shift());
        break;
      case '--delay-ms':
        delayMs = Number(args.shift());
        break;
      case '--dry-run':
        dryRun = true;
        break;
      case '--retry-zero-confidence':
        retryZeroConfidence = true;
        break;
      case '--prompt':
        promptVersion = args.shift() ?? '';
        break;
      default:
        throw new Error(`Unknown argument: ${flag}\n\n${usage()}`);
    }
  }

  if (!provider) {
    throw new Error(`--provider is required.\n\n${usage()}`);
  }

  if (Number.isNaN(offset) || offset < 0) {
    throw new Error('--offset must be a non-negative number');
  }
  if (limit !== null && (Number.isNaN(limit) || limit < 0)) {
    throw new Error('--limit must be a non-negative number');
  }
  if (Number.isNaN(delayMs) || delayMs < 0) {
    throw new Error('--delay-ms must be a non-negative number');
  }
  if (!isPromptVersion(promptVersion)) {
    throw new Error(
      `Unknown prompt "${promptVersion}". Available: ${listPromptVersions().join(', ')}`,
    );
  }

  if (model) {
    if (provider === 'gemini') process.env.GEMINI_MODEL = model;
    if (provider === 'cursor') process.env.CURSOR_MODEL = model;
    if (provider === 'ollama') process.env.OLLAMA_MODEL = model;
    if (provider === 'jev') process.env.JEV_MODEL = model;
  }

  return {
    provider,
    input,
    output,
    limit,
    offset,
    dryRun,
    delayMs,
    retryZeroConfidence,
    promptVersion,
  };
}

function defaultOutputPath(
  providerName: string,
  modelName: string,
  promptVersion: string,
): string {
  const promptSuffix =
    promptVersion === 'screening-v1.1' ? '' : `_${promptVersion}`;
  return resolve(
    process.cwd(),
    `data/output/evaluations_${providerName}_${sanitizeModelForFilename(modelName)}${promptSuffix}.csv`,
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
}

function isZeroConfidence(value: unknown): boolean {
  return Number(value) === 0;
}

function loadExistingRows(outputPath: string): EvaluationRow[] {
  if (!existsSync(outputPath)) return [];
  return parseCSV(readFileSync(outputPath, 'utf8')) as unknown as EvaluationRow[];
}

function upsertResult(results: EvaluationRow[], row: EvaluationRow): void {
  const key = paperKey({ doi: row.doi, title: row.title });
  const idx = results.findIndex(
    (existing) =>
      existing.prompt_version === row.prompt_version &&
      paperKey({ doi: existing.doi, title: existing.title }) === key,
  );
  if (idx >= 0) {
    results[idx] = row;
  } else {
    results.push(row);
  }
}

function toPaper(row: Record<string, string>): Paper {
  return {
    title: row.title ?? '',
    authors: row.authors ?? '',
    year: row.year ?? '',
    source_title: row.source_title ?? '',
    abstract: row.abstract ?? '',
    doi: row.doi ?? '',
    keywords: row.keywords ?? '',
    database: row.database ?? '',
  };
}

async function main(): Promise<void> {
  loadEnv();
  const options = parseArgs(process.argv.slice(2));
  setActivePrompt(options.promptVersion);
  const prompt = getActivePrompt();

  if (!existsSync(options.input)) {
    throw new Error(`Input CSV not found: ${options.input}`);
  }

  const provider = getProvider(options.provider);
  if (!options.output) {
    options.output = defaultOutputPath(
      provider.name,
      provider.model,
      options.promptVersion,
    );
  }
  const allPapers = parseCSV(readFileSync(options.input, 'utf8')).map(toPaper);
  const sliced = allPapers.slice(options.offset);
  const limited =
    options.limit === null ? sliced : sliced.slice(0, options.limit);

  const existingRows = loadExistingRows(options.output);
  const doneKeys = new Set<string>();
  const zeroConfidenceKeys = new Set<string>();

  for (const row of existingRows) {
    if (row.prompt_version !== prompt.version) continue;
    const key = paperKey({ doi: row.doi, title: row.title });
    doneKeys.add(key);
    if (isZeroConfidence(row.confidence)) {
      zeroConfidenceKeys.add(key);
    }
  }

  const pending = limited.filter((paper) => {
    const key = paperKey({ doi: paper.doi, title: paper.title });
    if (options.retryZeroConfidence && zeroConfidenceKeys.has(key)) {
      return true;
    }
    return !doneKeys.has(key);
  });

  const retryCount = options.retryZeroConfidence
    ? pending.filter((paper) =>
        zeroConfidenceKeys.has(paperKey({ doi: paper.doi, title: paper.title })),
      ).length
    : 0;

  console.log(`Prompt: ${prompt.version}`);
  console.log(`Provider: ${provider.name} (${provider.model})`);
  console.log(`Input: ${options.input} (${allPapers.length} papers)`);
  console.log(`Offset/limit window: ${limited.length} papers`);
  console.log(`Already evaluated (resume): ${limited.length - pending.length}`);
  if (options.retryZeroConfidence) {
    console.log(`Retrying confidence=0: ${retryCount}`);
  }
  console.log(`Pending this run: ${pending.length}`);
  console.log(`Output: ${options.output}`);

  if (options.dryRun) {
    for (const [i, paper] of pending.entries()) {
      const key = paperKey({ doi: paper.doi, title: paper.title });
      const tag = zeroConfidenceKeys.has(key) ? ' [retry confidence=0]' : '';
      console.log(
        `[dry-run ${i + 1}/${pending.length}] ${paper.year} — ${paper.title}${tag}`,
      );
    }
    return;
  }

  if (pending.length === 0) {
    console.log('Nothing to evaluate.');
    return;
  }

  mkdirSync(dirname(options.output), { recursive: true });
  const results = [...existingRows];

  for (let i = 0; i < pending.length; i++) {
    const paper = pending[i];
    console.log(`[${i + 1}/${pending.length}] Evaluating: ${paper.title.slice(0, 80)}...`);

    const result = await provider.evaluate({
      title: paper.title,
      abstract: paper.abstract,
      keywords: paper.keywords,
    });

    const row: EvaluationRow = {
      doi: paper.doi,
      title: paper.title,
      year: paper.year,
      decision: result.decision,
      reasoning: result.reasoning,
      confidence: result.confidence,
      provider: result.provider,
      model: result.model,
      evaluated_at: result.evaluated_at,
      prompt_version: prompt.version,
    };

    upsertResult(results, row);
    writeFileSync(options.output, stringifyCSV(results, EVALUATION_FIELDS), 'utf8');

    console.log(`  -> ${result.decision} (${result.confidence})`);

    if (i < pending.length - 1 && options.delayMs > 0) {
      await sleep(options.delayMs);
    }
  }

  console.log(`Done. Wrote ${results.length} rows to ${options.output}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
