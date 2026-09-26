import { loadData } from '../data.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

interface Data {
  unitTokens: string[];
  unitSymbols: string[];
  periodTokens: string[];
  periodPatterns: string[];
}

export const figureUnits: Rule = {
  id: 'figure-units',
  level: 'warning',
  requirements: ['R8.6'],
  heuristic: true,
  description: 'Heuristic: the figure title or data states a unit or currency and a period.',
  check(room) {
    const d = loadData<Data>('figure-units');
    const units = new Set(d.unitTokens);
    const periods = new Set(d.periodTokens);
    const periodRes = d.periodPatterns.map(p => new RegExp(p, 'iu'));
    const out: RawFinding[] = [];
    for (const f of room.files) {
      for (const fig of f.figures) {
        // Only well-formed figures: figure-format covers the rest.
        if (fig.id === null || fig.title === null || !fig.data) continue;
        const text = `${fig.title} ${JSON.stringify(fig.data.value)}`;
        const tokens = text.toLowerCase().split(/[^\p{L}\p{N}]+/u);
        const hasUnit = tokens.some(t => units.has(t)) || d.unitSymbols.some(s => text.includes(s));
        const hasPeriod = tokens.some(t => periods.has(t)) || periodRes.some(r => r.test(text));
        if (hasUnit && hasPeriod) continue;
        const missing = !hasUnit && !hasPeriod ? 'no unit or period' : !hasUnit ? 'no unit or currency' : 'no period';
        out.push({ file: f.path, line: fig.heading.line, column: fig.heading.column, message: `Figure ${fig.id} title and data state ${missing}` });
      }
    }
    return out;
  },
};
