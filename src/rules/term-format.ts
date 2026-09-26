import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';
import { nodesOf } from './util.js';

const DEFINITION_LIKE = /^\s*\[[^\]]+\]:/;

export const termFormat: Rule = {
  id: 'term-format',
  level: 'error',
  requirements: ['R9.2', 'R9.3', 'R12.2'],
  heuristic: false,
  description: 'Each definition is a link reference definition with a title, placed at the foot of the file, after any Changelog.',
  check(room) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      for (const d of f.definitions) {
        const at = { file: f.path, line: d.line, column: d.column };
        if (d.title === null || d.title.trim() === '') out.push({ ...at, message: `Definition [${d.label}] has no title stating what the term means`, requirements: ['R9.3'] });
        if (!d.topLevel) out.push({ ...at, message: `Definition [${d.label}] is inside another block; definitions go at the foot of the file`, requirements: ['R9.2'] });
      }
      const kids = f.tree.children;
      const first = kids.findIndex(n => n.type === 'definition');
      if (first !== -1) {
        const stray = kids.slice(first + 1).find(n => n.type !== 'definition');
        if (stray) {
          const p = stray.position!.start;
          const d = kids[first].position!.start;
          out.push({ file: f.path, line: p.line, column: p.column, message: `Only definitions may follow the first definition (line ${d.line})`, requirements: ['R9.2'] });
        }
      }
      const cl = f.headings.findIndex(h => h.depth === 2 && h.text === 'Changelog');
      if (cl !== -1) {
        const after = f.headings.slice(cl + 1).find(h => h.depth <= 2);
        if (after) out.push({ file: f.path, line: after.line, column: after.column, message: `"${after.text}" follows ## Changelog; only definitions may follow it`, requirements: ['R12.2'] });
      }
      // A line that starts [term]: but did not parse as a definition.
      const lines = f.body.split('\n');
      for (const p of nodesOf(f, 'paragraph')) {
        for (let l = p.position!.start.line; l <= p.position!.end.line; l++) {
          if (DEFINITION_LIKE.test(lines[l - 1])) {
            out.push({ file: f.path, line: l, column: 1, message: 'Line begins with [term]: but is not a valid definition (a destination with spaces needs <angle brackets>; a title cannot contain a blank line)', requirements: ['R9.2', 'R9.3'] });
          }
        }
      }
    }
    return out;
  },
};
