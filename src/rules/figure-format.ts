import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

export const figureFormat: Rule = {
  id: 'figure-format',
  level: 'error',
  requirements: ['R8.1', 'R8.3', 'R8.4', 'R8.5'],
  heuristic: false,
  description: 'Figure heading, source line and one parseable yaml/json/csv block.',
  check(room) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      for (const fig of f.figures) {
        for (const p of fig.problems) out.push({ file: f.path, ...p });
      }
    }
    return out;
  },
};
