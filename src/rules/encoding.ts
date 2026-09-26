import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

export const encoding: Rule = {
  id: 'encoding',
  level: 'error',
  requirements: ['R2.4'],
  heuristic: false,
  description: 'UTF-8, no byte order mark.',
  check(room) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      if (f.bom) out.push({ file: f.path, line: 1, column: 1, message: 'File starts with a byte order mark' });
      if (f.utf8Error) out.push({ file: f.path, ...f.utf8Error, message: 'File is not valid UTF-8' });
    }
    return out;
  },
};
