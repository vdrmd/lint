import { resolveOccurrence } from '../room.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

export const indexAmbiguous: Rule = {
  id: 'index-ambiguous',
  level: 'error',
  requirements: ['R6.5'],
  heuristic: false,
  description: 'Each index reference matches exactly one folder or document.',
  check(room) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      for (const o of f.refs) {
        const r = resolveOccurrence(room, f, o);
        if (!r.ok && r.kind === 'ambiguous') out.push({ file: f.path, line: o.line, column: o.column, message: r.message });
      }
    }
    return out;
  },
};
