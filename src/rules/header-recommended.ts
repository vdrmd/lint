import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

const RECOMMENDED = ['Version', 'Last-Modified', 'Author', 'Access-Tier', 'Governed-By', 'Expires'];

export const headerRecommended: Rule = {
  id: 'header-recommended',
  level: 'warning',
  requirements: ['R3.4'],
  heuristic: false,
  description: 'Recommended fields present.',
  check(room) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      if (!f.header.present) continue;
      const missing = RECOMMENDED.filter(n => !f.header.fields.some(x => x.key === n.toLowerCase()));
      if (missing.length) {
        out.push({ file: f.path, line: 1, column: 1, message: `Recommended header field${missing.length > 1 ? 's' : ''} missing: ${missing.join(', ')}` });
      }
    }
    return out;
  },
};
