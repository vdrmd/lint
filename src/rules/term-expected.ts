import { loadData } from '../data.js';
import { normalizeLabel } from '../parse/file.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';
import { textRuns } from './util.js';

interface Data {
  terms: Array<{ term: string; patterns: Array<[string, string]>; labels: string[] }>;
}

export const termExpected: Rule = {
  id: 'term-expected',
  level: 'warning',
  requirements: ['R9.1'],
  heuristic: true,
  description: 'Heuristic: metrics that need settling (ARR, net revenue retention, gross revenue retention, adjusted EBITDA, bookings, churn) are defined where used.',
  check(room) {
    const terms = loadData<Data>('term-expected').terms.map(t => ({
      term: t.term,
      res: t.patterns.map(([p, flags]) => new RegExp(p, flags)),
      labels: t.labels.map(normalizeLabel),
    }));
    const out: RawFinding[] = [];
    for (const f of room.files) {
      const defined = new Set(f.definitions.map(x => x.key));
      const runs = textRuns(f);
      for (const t of terms) {
        if (t.labels.some(l => defined.has(l))) continue;
        let hit: RawFinding | null = null;
        for (const run of runs) {
          for (const re of t.res) {
            const m = re.exec(run.value);
            if (m) {
              hit = { file: f.path, ...run.at(m.index, m[0]), message: `"${m[0]}" is used but ${t.term} is not defined in this file` };
              break;
            }
          }
          if (hit) break;
        }
        if (hit) out.push(hit);
      }
    }
    return out;
  },
};
