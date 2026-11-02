/**
 * RFC-4180-compatible CSV helpers (native JS, no external CSV deps).
 */

export function parseCSV(text: string): Record<string, string>[] {
  const lines: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (c === '"') {
        if (next === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\r') {
      // ignore CR
    } else if (c === '\n') {
      row.push(field);
      lines.push(row);
      row = [];
      field = '';
    } else {
      field += c;
    }
  }

  if (field !== '' || row.length > 0) {
    row.push(field);
    lines.push(row);
  }

  if (lines.length === 0) return [];

  const headers = lines[0].map((h) => h.trim());
  const data: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    if (lines[i].length === 1 && lines[i][0] === '') continue;
    const obj: Record<string, string> = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = lines[i][j] !== undefined ? lines[i][j] : '';
    }
    data.push(obj);
  }

  return data;
}

export function stringifyCSV<T extends object>(
  data: T[],
  fields: readonly string[],
): string {
  const escapeField = (val: unknown): string => {
    const str = String(val !== undefined && val !== null ? val : '');
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headerRow = fields.map((f) => escapeField(f)).join(',');
  const rows = data.map((row) => {
    const record = row as Record<string, unknown>;
    return fields.map((f) => escapeField(record[f])).join(',');
  });
  return [headerRow, ...rows].join('\n');
}

export function cleanDoi(doi: string | null | undefined): string | null {
  if (!doi) return null;
  let str = String(doi).trim().toLowerCase();
  str = str.replace(/^https?:\/\/(dx\.)?doi\.org\//, '');
  return str.length > 0 ? str : null;
}

export function cleanTitle(title: string | null | undefined): string | null {
  if (!title) return null;
  const str = String(title).toLowerCase().replace(/[^a-z0-9]/g, '');
  return str.length > 0 ? str : null;
}

export function paperKey(paper: { doi?: string; title?: string }): string {
  const doi = cleanDoi(paper.doi);
  if (doi) return `doi:${doi}`;
  const title = cleanTitle(paper.title);
  if (title) return `title:${title}`;
  return `row:${Math.random().toString(36).slice(2)}`;
}
