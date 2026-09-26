import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

export const headingLevels: Rule = {
  id: 'heading-levels',
  level: 'error',
  requirements: ['R4.3'],
  heuristic: false,
  description: 'No skipped heading levels.',
  check(room) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      // Starting at 1 leaves a missing level-1 heading to single-h1.
      let prev = 1;
      for (const h of f.headings) {
        if (h.depth > prev + 1) {
          out.push({ file: f.path, line: h.line, column: h.column, message: `Level-${h.depth} heading "${h.text}" follows a level-${prev} heading; levels must not be skipped` });
        }
        prev = h.depth;
      }
    }
    return out;
  },
};
