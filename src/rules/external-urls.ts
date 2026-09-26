import { loadData } from '../data.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';
import { nodesOf, textRuns } from './util.js';

interface Data {
  schemes: string[];
  exemptHeaders: string[];
}

export const externalUrls: Rule = {
  id: 'external-urls',
  level: 'warning',
  requirements: ['R6.9'],
  heuristic: true,
  description: 'Heuristic: no links outside the data room, which may stand in for source documents.',
  check(room) {
    const d = loadData<Data>('external-urls');
    const scheme = `(?:${d.schemes.join('|')}):\\/\\/`;
    const isUrl = new RegExp(`^${scheme}`, 'i');
    const inText = new RegExp(`${scheme}[^\\s<>"')]+`, 'gi');
    const exempt = new Set(d.exemptHeaders.map(h => h.toLowerCase()));
    const out: RawFinding[] = [];
    const message = (url: string) => `Link to ${url}, outside the data room; reference a source document in the room instead`;
    for (const f of room.files) {
      for (const field of f.header.fields) {
        if (exempt.has(field.key)) continue;
        for (const m of field.value.matchAll(inText)) out.push({ file: f.path, line: field.line, column: field.column, message: message(m[0]) });
      }
      for (const n of nodesOf(f, 'link', 'image')) {
        if (isUrl.test(n.url)) out.push({ file: f.path, line: n.position!.start.line, column: n.position!.start.column, message: message(n.url) });
      }
      for (const run of textRuns(f)) {
        if (run.inLink) continue;
        for (const m of run.value.matchAll(inText)) out.push({ file: f.path, ...run.at(m.index!, m[0]), message: message(m[0]) });
      }
    }
    return out;
  },
};
