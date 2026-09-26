import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

export const figureIds: Rule = {
  id: 'figure-ids',
  level: 'error',
  requirements: ['R8.2'],
  heuristic: false,
  description: 'Figure ids unique across the room.',
  check(room) {
    const out: RawFinding[] = [];
    const seen = new Map<string, Array<{ path: string; doc: string; line: number }>>();
    for (const f of room.files) {
      // A translation repeats the figures of the file it translates.
      const doc = `${f.dir}\u0000${f.base}`;
      for (const fig of f.figures) {
        if (fig.id === null) continue;
        const earlier = seen.get(fig.id) ?? [];
        const clash = earlier.find(e => e.path === f.path || e.doc !== doc);
        if (clash) {
          out.push({ file: f.path, line: fig.heading.line, column: fig.heading.column, message: `Figure id ${fig.id} is already used at ${clash.path}:${clash.line}` });
        }
        earlier.push({ path: f.path, doc, line: fig.heading.line });
        seen.set(fig.id, earlier);
      }
    }
    return out;
  },
};
