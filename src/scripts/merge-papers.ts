import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { cleanDoi, cleanTitle, parseCSV, stringifyCSV } from '../lib/csv.js';
import { PAPER_FIELDS, type Paper } from '../types/paper.js';

interface StdPaper extends Paper {
  doi_clean: string | null;
  title_clean: string | null;
}

function projectRoot(): string {
  return process.cwd();
}

function listMatchingFiles(dir: string, prefixes: string[]): string[] {
  try {
    return readdirSync(dir)
      .filter((name) => {
        const lower = name.toLowerCase();
        return (
          lower.endsWith('.csv') &&
          prefixes.some((prefix) => lower.startsWith(prefix.toLowerCase()))
        );
      })
      .map((name) => join(dir, name))
      .sort();
  } catch {
    return [];
  }
}

function mapIeeeRow(row: Record<string, string>): StdPaper {
  return {
    title: row['Document Title'] || '',
    authors: row['Authors'] || '',
    year: row['Publication Year'] || '',
    source_title: row['Publication Title'] || '',
    abstract: row['Abstract'] || '',
    doi: row['DOI'] || '',
    keywords: row['Author Keywords'] || '',
    database: 'IEEE Xplore',
    doi_clean: cleanDoi(row['DOI']),
    title_clean: cleanTitle(row['Document Title']),
  };
}

function mapScopusRow(row: Record<string, string>): StdPaper {
  return {
    title: row['Title'] || '',
    authors: row['Authors'] || '',
    year: row['Year'] || '',
    source_title: row['Source title'] || '',
    abstract: row['Abstract'] || '',
    doi: row['DOI'] || '',
    keywords: row['Author Keywords'] || '',
    database: 'Scopus',
    doi_clean: cleanDoi(row['DOI']),
    title_clean: cleanTitle(row['Title']),
  };
}

function loadMapped(
  files: string[],
  mapper: (row: Record<string, string>) => StdPaper,
): { papers: StdPaper[]; count: number } {
  const papers: StdPaper[] = [];
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    const parsed = parseCSV(text);
    papers.push(...parsed.map(mapper));
  }
  return { papers, count: papers.length };
}

function mergePapers(ieee: StdPaper[], scopus: StdPaper[]): {
  merged: StdPaper[];
  duplicatesCount: number;
} {
  const mergedList: StdPaper[] = [];
  const seenDois = new Map<string, number>();
  const seenTitles = new Map<string, number>();

  for (const row of ieee) {
    mergedList.push({ ...row });
    const idx = mergedList.length - 1;
    if (row.doi_clean) seenDois.set(row.doi_clean, idx);
    if (row.title_clean) seenTitles.set(row.title_clean, idx);
  }

  let duplicatesCount = 0;

  for (const row of scopus) {
    let matchIdx: number | null = null;

    if (row.doi_clean && seenDois.has(row.doi_clean)) {
      matchIdx = seenDois.get(row.doi_clean)!;
    } else if (row.title_clean && seenTitles.has(row.title_clean)) {
      matchIdx = seenTitles.get(row.title_clean)!;
    }

    if (matchIdx !== null) {
      duplicatesCount++;
      mergedList[matchIdx].database = 'IEEE Xplore; Scopus';

      for (const field of ['abstract', 'keywords', 'doi', 'authors'] as const) {
        if (
          (!mergedList[matchIdx][field] || mergedList[matchIdx][field].trim() === '') &&
          row[field]
        ) {
          mergedList[matchIdx][field] = row[field];
        }
      }
    } else {
      mergedList.push({ ...row });
      const idx = mergedList.length - 1;
      if (row.doi_clean) seenDois.set(row.doi_clean, idx);
      if (row.title_clean) seenTitles.set(row.title_clean, idx);
    }
  }

  return { merged: mergedList, duplicatesCount };
}

function main(): void {
  const root = projectRoot();
  const rawDir = resolve(root, 'data/raw');
  const processedDir = resolve(root, 'data/processed');
  const outputPath = join(processedDir, 'estudos_mesclados_unificados.csv');

  const ieeeFiles = listMatchingFiles(rawDir, ['export_ieee']);
  const scopusFiles = listMatchingFiles(rawDir, ['export_scopus']);

  if (ieeeFiles.length === 0 && scopusFiles.length === 0) {
    console.error(`No export_ieee_*.csv or export_scopus_*.csv found in ${rawDir}`);
    process.exit(1);
  }

  const ieee = loadMapped(ieeeFiles, mapIeeeRow);
  const scopus = loadMapped(scopusFiles, mapScopusRow);
  const { merged, duplicatesCount } = mergePapers(ieee.papers, scopus.papers);

  const finalData: Paper[] = merged.map(({ doi_clean: _d, title_clean: _t, ...rest }) => rest);

  mkdirSync(processedDir, { recursive: true });
  const csvOutput = stringifyCSV(finalData, [...PAPER_FIELDS]);
  writeFileSync(outputPath, csvOutput, 'utf8');

  console.log(`IEEE files: ${ieeeFiles.length} (${ieee.count} rows)`);
  console.log(`Scopus files: ${scopusFiles.length} (${scopus.count} rows)`);
  console.log(`Duplicados fundidos: ${duplicatesCount}`);
  console.log(`Total de artigos únicos: ${finalData.length}`);
  console.log(`Escrito em: ${outputPath}`);
}

main();
