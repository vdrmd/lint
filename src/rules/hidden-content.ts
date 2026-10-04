import { lineStarts, positionAt } from '../parse/markdown.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

export const hiddenContent: Rule = {
  id: 'hidden-content',
  level: 'error',
  requirements: ['R11.4'],
  heuristic: false,
  description: 'No HTML comments and no characters of Unicode general category Cf, other than the direction marks U+200E and U+200F.',
  check(room) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      for (const c of f.htmlComments) out.push({ file: f.path, ...c, message: 'HTML comment hides content when the file is rendered' });
      // A BOM at byte 0 is not in f.text; `encoding` reports it. Direction
      // marks change rendering visibly, so right-to-left text may use them.
      const starts = lineStarts(f.text);
      for (const m of f.text.matchAll(/(?![\u200e\u200f])\p{Cf}/gu)) {
        const cp = m[0].codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0');
        out.push({ file: f.path, ...positionAt(starts, m.index!), message: `Invisible character U+${cp} (Unicode category Cf)` });
      }
    }
    return out;
  },
};
