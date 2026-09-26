import { isRootVdr, resolveOccurrence } from '../room.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';
import { contextLines, firstH1 } from './util.js';

export const nestedContext: Rule = {
  id: 'nested-context',
  level: 'error',
  requirements: ['R4.9'],
  heuristic: false,
  description: 'The context of a nested file references the root file.',
  check(room) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      const lines = contextLines(f);
      if (f.rootScope || !lines) continue;
      const found = f.refs.some(o => {
        if (o.field !== null || o.line <= lines.start || o.line > lines.end) return false;
        const r = resolveOccurrence(room, f, o);
        return r.ok && isRootVdr(room, r.entry);
      });
      if (!found) {
        const h1 = firstH1(f)!;
        out.push({ file: f.path, line: h1.line, column: h1.column, message: 'Context of a nested file does not reference the root file (for example @"/VDR.md")' });
      }
    }
    return out;
  },
};
