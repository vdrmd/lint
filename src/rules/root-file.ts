import type { Rule } from './rule.js';

export const rootFile: Rule = {
  id: 'root-file',
  level: 'error',
  requirements: ['R2.1', 'R2.12'],
  heuristic: false,
  description: 'A root file exists; a room with CIM.md also has VDR.md.',
  check(room) {
    if (room.rootFile) return [];
    const message = room.byPath.has('CIM.md')
      ? 'Room has CIM.md but no root VDR.md; CIM.md cannot replace the root file'
      : 'Room has no root file: VDR.md is missing from the room root';
    return [{ file: 'VDR.md', line: 0, column: 0, message }];
  },
};
