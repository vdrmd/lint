import { loadData } from '../data.js';
import { normalizeLabel } from '../parse/file.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';
import { textRuns } from './util.js';

interface Data {
  exempt: string[];
  acronym: string;
}
interface Expected {
  terms: Array<{ labels: string[] }>;
}

const BRACKETED = /\[([^[\]\n]{1,60})\](?![([:])/g;

export const termDefined: Rule = {
  id: 'term-defined',
  level: 'warning',
  requirements: ['R9.5'],
  heuristic: true,
  description: 'Heuristic: bracketed text in prose that looks like a term shortcut has a definition. Ordinary bracketed text such as [sic] is indistinguishable.',
  check(room) {
    const d = loadData<Data>('term-defined');
    const exempt = new Set(d.exempt.map(normalizeLabel));
    const acronym = new RegExp(d.acronym, 'u');
    // Labels that are terms somewhere: defined in any file, or among the metrics R9.1 names.
    const known = new Set<string>();
    for (const f of room.files) for (const def of f.definitions) known.add(def.key);
    for (const t of loadData<Expected>('term-expected').terms) for (const l of t.labels) known.add(normalizeLabel(l));

    const out: RawFinding[] = [];
    for (const f of room.files) {
      const defined = new Set(f.definitions.map(x => x.key));
      for (const run of textRuns(f)) {
        for (const m of run.value.matchAll(BRACKETED)) {
          const key = normalizeLabel(m[1]);
          if (defined.has(key) || exempt.has(key)) continue;
          if (!acronym.test(m[1].trim()) && !known.has(key)) continue;
          out.push({ file: f.path, ...run.at(m.index!, m[0]), message: `[${m[1]}] looks like a term but this file does not define it` });
        }
      }
    }
    return out;
  },
};
