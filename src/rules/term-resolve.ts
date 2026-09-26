import { resolveTarget } from '../room.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

export const termResolve: Rule = {
  id: 'term-resolve',
  level: 'error',
  requirements: ['R9.4'],
  heuristic: false,
  description: 'Every definition destination resolves to a file in the data room.',
  check(room) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      for (const d of f.definitions) {
        const at = { file: f.path, line: d.line, column: d.column };
        const what = `Definition [${d.label}] destination "${d.url}"`;
        if (d.url === '') {
          out.push({ ...at, message: `Definition [${d.label}] has no destination` });
        } else if (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(d.url)) {
          out.push({ ...at, message: `${what} is a URL; it must be a file in the data room` });
        } else {
          const r = resolveTarget(room, f.dir, d.url, what);
          if (!r.ok) out.push({ ...at, message: r.message });
          else if (r.entry.kind !== 'file') out.push({ ...at, message: `${what} is a folder; it must be the file the term comes from` });
        }
      }
    }
    return out;
  },
};
