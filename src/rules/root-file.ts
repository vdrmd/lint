import type { Rule } from './rule.js';

export const rootFile: Rule = {
  id: 'root-file',
  level: 'error',
  requirements: ['R2.1'],
  heuristic: false,
  description: 'A root file exists.',
  check(room) {
    if (room.rootFile) return [];
    return [{ file: 'VDR.md', line: 0, column: 0, message: 'Room has no root file: VDR.md is missing from the room root' }];
  },
};
