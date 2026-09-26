import { loadData } from '../data.js';
import { plainText } from '../parse/markdown.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';
import { escapeRegExp, locateIn, nodesOf } from './util.js';

interface Data {
  sentenceStarts: string[];
  anywhere: string[];
}

export const instructionsPlacement: Rule = {
  id: 'instructions-placement',
  level: 'warning',
  requirements: ['R11.1', 'R11.2'],
  heuristic: true,
  description: 'Heuristic: no instructions, requests or suggestions addressed to the reader in the body.',
  check(room) {
    const d = loadData<Data>('instructions-placement');
    const starts = d.sentenceStarts.map(s => escapeRegExp(s).replace(/ /g, '\\s+')).join('|');
    // Imperatives only count at the start of a sentence, where they are capitalized.
    const imperative = new RegExp(`(?:^|[.!?]["')\\]]?\\s+)((?:${starts})(?=\\s))`, 'gu');
    const anywhere = new RegExp(`(?<![\\p{L}\\p{N}])(?:${d.anywhere.join('|')})(?![\\p{L}\\p{N}])`, 'giu');
    const out: RawFinding[] = [];
    for (const f of room.files) {
      const sourceNodes = new Set(f.sourceLines.map(s => s.node));
      for (const node of nodesOf(f, 'paragraph', 'tableCell')) {
        if (sourceNodes.has(node as never)) continue;
        const text = plainText(node).replace(/\s*\n\s*/g, ' ');
        const hits: string[] = [];
        for (const m of text.matchAll(imperative)) hits.push(m[1]);
        for (const m of text.matchAll(anywhere)) hits.push(m[0]);
        if (hits.length === 0) continue;
        out.push({ file: f.path, ...locateIn(f, node, hits[0]), message: `Text addressed to the reader ("${hits[0]}"); the body should only state facts, and instructions belong in the Instructions header` });
      }
    }
    return out;
  },
};
