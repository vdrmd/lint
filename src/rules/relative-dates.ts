import { loadData } from '../data.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';
import { textRuns } from './util.js';

interface Data {
  patterns: string[];
  exemptWhenFollowedBy: string;
}

export const relativeDates: Rule = {
  id: 'relative-dates',
  level: 'warning',
  requirements: ['R5.1'],
  heuristic: true,
  description: 'Heuristic: no relative time expressions.',
  check(room) {
    const d = loadData<Data>('relative-dates');
    const re = new RegExp(d.patterns.join('|'), 'giu');
    const exempt = new RegExp(d.exemptWhenFollowedBy, 'iu');
    const out: RawFinding[] = [];
    for (const f of room.files) {
      for (const run of textRuns(f)) {
        for (const m of run.value.matchAll(re)) {
          if (exempt.test(run.value.slice(m.index! + m[0].length))) continue;
          out.push({ file: f.path, ...run.at(m.index!, m[0]), message: `Relative time expression "${m[0]}"; state an absolute date or period` });
        }
      }
    }
    return out;
  },
};
