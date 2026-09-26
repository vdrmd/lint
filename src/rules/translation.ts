import { getField } from '../parse/header.js';
import { normalizeLocale } from '../names.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

export const translation: Rule = {
  id: 'translation',
  level: 'error',
  requirements: ['R2.15'],
  heuristic: false,
  description: 'A translation declares a Content-Language that matches the locale in its file name.',
  check(room) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      if (f.locale === null) continue;
      const cl = getField(f.header, 'content-language');
      if (!cl) {
        out.push({ file: f.path, line: 1, column: 1, message: `Translation ${f.name} does not declare Content-Language` });
      } else if (normalizeLocale(cl.value) !== normalizeLocale(f.locale)) {
        out.push({ file: f.path, line: cl.line, column: cl.column, message: `Content-Language "${cl.value}" does not match the locale "${f.locale}" in the file name` });
      }
    }
    return out;
  },
};
