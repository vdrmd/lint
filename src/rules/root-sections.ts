import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';
import { firstH1 } from './util.js';

export const rootSections: Rule = {
  id: 'root-sections',
  level: 'error',
  requirements: ['R4.6'],
  heuristic: false,
  description: 'Root file has a Contents section.',
  check(room) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      if (!f.rootScope || f.headings.some(h => h.depth === 2 && h.text === 'Contents')) continue;
      const h1 = firstH1(f);
      out.push({ file: f.path, line: h1?.line ?? 1, column: h1?.column ?? 1, message: `${f.name} is in the room root and has no ## Contents section` });
    }
    return out;
  },
};
