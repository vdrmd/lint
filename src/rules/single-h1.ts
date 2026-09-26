import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

export const singleH1: Rule = {
  id: 'single-h1',
  level: 'error',
  requirements: ['R4.1'],
  heuristic: false,
  description: 'Exactly one level-1 heading, after the header block.',
  check(room) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      const h1s = f.headings.filter(h => h.depth === 1);
      if (h1s.length === 0) {
        out.push({ file: f.path, line: f.header.bodyStartLine + 1, column: 1, message: 'File has no level-1 heading' });
        continue;
      }
      for (const h of h1s.slice(1)) {
        out.push({ file: f.path, line: h.line, column: h.column, message: `Second level-1 heading "${h.text}"; a file has exactly one` });
      }
      const first = f.tree.children[0];
      if (first !== h1s[0].node) {
        const p = first.position!.start;
        out.push({ file: f.path, line: p.line, column: p.column, message: 'The level-1 heading must come immediately after the header block' });
      }
    }
    return out;
  },
};
