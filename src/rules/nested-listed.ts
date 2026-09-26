import { resolveOccurrence, sectionRange } from '../room.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

export const nestedListed: Rule = {
  id: 'nested-listed',
  level: 'error',
  requirements: ['R4.6'],
  heuristic: false,
  description: 'Every nested file at tier ≤ root tier is listed in Contents.',
  check(room) {
    const out: RawFinding[] = [];
    // Translations sit beside the file they translate, so only VDR.md itself must be listed.
    const nested = room.files.filter(f => !f.rootScope && f.base === 'VDR' && f.locale === null && f.tier !== null);
    for (const f of room.files) {
      if (!f.rootScope || f.tier === null) continue;
      const range = sectionRange(f, 'Contents');
      if (!range) continue;
      const listed = new Set<string>();
      for (const o of f.refs) {
        if (o.field !== null || o.line < range.start || o.line > range.end) continue;
        const r = resolveOccurrence(room, f, o);
        if (r.ok) listed.add(r.entry.path);
      }
      for (const n of nested) {
        if (n.tier! > f.tier || listed.has(n.path)) continue;
        out.push({ file: f.path, line: range.start, column: 1, message: `Contents does not reference nested file "${n.path}" (tier ${n.tier})` });
      }
    }
    return out;
  },
};
