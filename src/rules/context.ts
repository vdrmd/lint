import { plainText, squash } from '../parse/markdown.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';
import { firstH1 } from './util.js';

export const context: Rule = {
  id: 'context',
  level: 'error',
  requirements: ['R4.2'],
  heuristic: false,
  description: "Context contains the company's legal name.",
  check(room) {
    const out: RawFinding[] = [];
    if (!room.legalName) return out;
    const legal = squash(room.legalName);
    for (const f of room.files) {
      const h1 = firstH1(f);
      if (!h1 || !f.context) continue;
      const text = squash(f.context.map(plainText).join(' '));
      if (!text.includes(legal)) {
        out.push({ file: f.path, line: h1.line, column: h1.column, message: `Context (the text between the level-1 heading and the first level-2 heading) does not name the company as "${legal}"` });
      }
    }
    return out;
  },
};
