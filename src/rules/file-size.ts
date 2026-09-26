import type { Rule } from './rule.js';

const LIMIT = 100_000;

export const fileSize: Rule = {
  id: 'file-size',
  level: 'warning',
  requirements: ['R2.7'],
  heuristic: false,
  description: 'File is 100 KB or smaller.',
  check(room) {
    return room.files
      .filter(f => f.byteLength > LIMIT)
      .map(f => ({ file: f.path, line: 0, column: 0, message: `File is ${f.byteLength} bytes, over 100 KB (${LIMIT} bytes); split it into nested files` }));
  },
};
