import { resolveOccurrence, type Resolution } from '../room.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

const REQS: Record<Exclude<Resolution, { ok: true }>['kind'], string[]> = {
  malformed: ['R6.4'],
  missing: ['R6.4'],
  outside: ['R6.3'],
  ambiguous: ['R6.5'],
  anchor: ['R6.7'],
};

export const refsResolve: Rule = {
  id: 'refs-resolve',
  level: 'error',
  requirements: ['R6.3', 'R6.4', 'R6.5', 'R6.7'],
  heuristic: false,
  description: 'Every path and index reference resolves inside the room root; every anchor matches a heading.',
  check(room) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      for (const o of f.refs) {
        const r = resolveOccurrence(room, f, o);
        if (r.ok || r.kind === 'ambiguous') continue;
        const reqs = o.ref.kind === 'index' && r.kind === 'missing' ? ['R6.5'] : REQS[r.kind];
        out.push({ file: f.path, line: o.line, column: o.column, message: r.message, requirements: reqs });
      }
    }
    return out;
  },
};
