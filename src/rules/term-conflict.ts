import { squash } from '../parse/markdown.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

export const termConflict: Rule = {
  id: 'term-conflict',
  level: 'error',
  requirements: ['R9.6'],
  heuristic: false,
  description: 'No term defined differently in two files.',
  check(room) {
    const out: RawFinding[] = [];
    // Keyed by language as well as label: a translation defines its terms in its own words.
    const first = new Map<string, { path: string; line: number; title: string }>();
    for (const f of room.files) {
      const inFile = new Set<string>();
      for (const d of f.definitions) {
        // CommonMark uses the first definition of a label; later ones are inert.
        if (inFile.has(d.key) || d.title === null) continue;
        inFile.add(d.key);
        const key = `${f.language}\u0000${d.key}`;
        const title = squash(d.title);
        const prev = first.get(key);
        if (!prev) first.set(key, { path: f.path, line: d.line, title });
        else if (prev.title !== title) {
          out.push({ file: f.path, line: d.line, column: d.column, message: `[${d.label}] is defined differently at ${prev.path}:${prev.line}` });
        }
      }
    }
    return out;
  },
};
