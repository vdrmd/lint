import { getField } from '../parse/header.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';
import { isIsoDate } from './util.js';

export const expired: Rule = {
  id: 'expired',
  level: 'warning',
  requirements: ['R3.8'],
  heuristic: false,
  description: 'Expires is in the future.',
  check(room, options) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      const e = getField(f.header, 'expires');
      // The Expires date itself is the last day the file may be relied on.
      if (e && isIsoDate(e.value) && e.value < options.today) {
        out.push({ file: f.path, line: e.line, column: e.column, message: `Expires ${e.value} has passed (today is ${options.today}); the file is stale` });
      }
    }
    return out;
  },
};
