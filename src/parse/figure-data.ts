import { parseDocument } from 'yaml';
import { parseCsv } from './csv.js';

export type FigureData = { ok: true; format: 'yaml' | 'json' | 'csv'; value: unknown };

export function parseFigureData(format: 'yaml' | 'json' | 'csv', text: string): FigureData | { ok: false; message: string } {
  if (format === 'yaml') {
    const doc = parseDocument(text, { strict: true, uniqueKeys: true, prettyErrors: false });
    if (doc.errors.length) return { ok: false, message: squashError(doc.errors[0].message) };
    return { ok: true, format, value: doc.toJS() };
  }
  if (format === 'json') {
    try {
      return { ok: true, format, value: JSON.parse(text) };
    } catch {
      // Node's own message differs between versions; keep output stable.
      return { ok: false, message: 'not valid JSON' };
    }
  }
  const csv = parseCsv(text);
  if (!csv.ok) return { ok: false, message: `line ${csv.line}: ${csv.message}` };
  return { ok: true, format, value: csv.rows };
}

function squashError(message: string): string {
  return message.split('\n')[0].trim();
}
