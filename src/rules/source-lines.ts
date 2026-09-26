import { isVdrLike } from '../names.js';
import { resolveReference } from '../room.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

export const sourceLines: Rule = {
  id: 'source-lines',
  level: 'error',
  requirements: ['R7.1', 'R7.4'],
  heuristic: false,
  description: 'Source lines follow the grammar and reference source documents, not VDR.md files.',
  check(room) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      for (const s of f.sourceLines) {
        const at = { file: f.path, line: s.line, column: s.column };
        if (!s.parsed.ok) out.push({ ...at, message: `Source line does not follow the grammar: ${s.parsed.message}`, requirements: ['R7.1'] });
        for (const src of s.parsed.sources) {
          const r = resolveReference(room, f, src.ref);
          if (r.ok && r.entry.kind === 'file' && isVdrLike(r.entry.name)) {
            out.push({ ...at, message: `Source line references ${r.entry.path}; sources must be source documents, not VDR.md files`, requirements: ['R7.4'] });
          }
        }
      }
    }
    return out;
  },
};
