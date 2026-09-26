import { loadData } from '../data.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';
import { phraseRegExp, textRuns } from './util.js';

interface Data {
  exemptSections: string[];
  unsourcedMarkers: string[];
}

export const sourcesPresent: Rule = {
  id: 'sources-present',
  level: 'warning',
  requirements: ['R7.2'],
  heuristic: true,
  description: 'Heuristic: sections carrying claims have a source line.',
  check(room) {
    const d = loadData<Data>('sources-present');
    const exempt = new Set(d.exemptSections);
    const marker = phraseRegExp(d.unsourcedMarkers, 'iu');
    const out: RawFinding[] = [];
    for (const f of room.files) {
      const runs = textRuns(f).filter(r => !r.inHeading);
      f.headings.forEach((h, i) => {
        if (h.depth !== 2 || exempt.has(h.text)) return;
        const next = f.headings.slice(i + 1).find(x => x.depth <= 2);
        const end = next ? next.line : Number.MAX_SAFE_INTEGER;
        const inside = (line: number) => line > h.line && line < end;
        if (f.sourceLines.some(s => inside(s.line))) return;
        const text = runs.filter(r => inside(r.at(0, '').line));
        // A claim, for this purpose, is prose with a number in it that is not part of a reference.
        const claims = text.some(r => /\d/.test(r.value.replace(/(^|[\s(])@(?:"[^"\n]*"|\d+(?:\.\d+)*)/g, '$1')));
        if (claims && !text.some(r => marker.test(r.value))) {
          out.push({ file: f.path, line: h.line, column: h.column, message: `Section "${h.text}" states figures but has no source line` });
        }
      });
    }
    return out;
  },
};
