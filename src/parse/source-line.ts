// Source lines (R7.1, Appendix A `source-line`).

import { parseReferenceAt, type Reference } from './refs.js';

export interface Source {
  ref: Reference;
  locator: string | null;
}

export type SourceLine = { ok: true; sources: Source[] } | { ok: false; message: string; sources: Source[] };

export const SOURCE_PREFIX = 'Source:';

/**
 * Parses the text of a source line paragraph. A locator runs to the next `;`
 * outside double quotes, which is taken as the separator between sources.
 */
export function parseSourceLine(text: string): SourceLine {
  const sources: Source[] = [];
  const fail = (message: string): SourceLine => ({ ok: false, message, sources });
  if (!text.startsWith(`${SOURCE_PREFIX} `) || text.startsWith(`${SOURCE_PREFIX}  `)) {
    return fail('must be "Source:" followed by a single space and a reference');
  }
  let pos = SOURCE_PREFIX.length + 1;
  for (;;) {
    if (text[pos] !== '@') return fail(`expected a reference at "${text.slice(pos, pos + 20)}"`);
    const parsed = parseReferenceAt(text, pos);
    if (!parsed) return fail(`expected a reference at "${text.slice(pos, pos + 20)}"`);
    if (parsed.ref.kind === 'malformed') return fail(parsed.ref.message);
    pos = parsed.end;
    let locator: string | null = null;
    if (text[pos] === ' ') {
      const start = pos + 1;
      let inQuote = false;
      while (pos < text.length && (inQuote || text[pos] !== ';')) {
        if (text[pos] === '"') inQuote = !inQuote;
        pos++;
      }
      locator = text.slice(start, pos).trimEnd();
      if (locator === '') return fail(`reference ${parsed.ref.raw} is followed by an empty locator`);
    }
    sources.push({ ref: parsed.ref, locator });
    if (pos >= text.length) return { ok: true, sources };
    if (text[pos] !== ';') return fail(`unexpected text after ${parsed.ref.raw}: sources are separated by "; "`);
    if (text[pos + 1] !== ' ' || text[pos + 2] === ' ') return fail('sources must be separated by ";" and a single space');
    pos += 2;
  }
}
