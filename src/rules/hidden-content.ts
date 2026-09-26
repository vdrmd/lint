import { lineStarts, positionAt } from '../parse/markdown.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

export const hiddenContent: Rule = {
  id: 'hidden-content',
  level: 'error',
  requirements: ['R11.4'],
  heuristic: false,
  description: 'No HTML comments and no characters of Unicode general category Cf.',
  check(room) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      for (const c of f.htmlComments) out.push({ file: f.path, ...c, message: 'HTML comment hides content when the file is rendered' });
      // A BOM at byte 0 is not in f.text; `encoding` reports it.
      const starts = lineStarts(f.text);
      for (const m of f.text.matchAll(/\p{Cf}/gu)) {
        const cp = m[0].codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0');
        out.push({ file: f.path, ...positionAt(starts, m.index!), message: `Invisible character U+${cp} (Unicode category Cf)` });
      }
    }
    return out;
  },
};
