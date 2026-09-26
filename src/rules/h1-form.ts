import { getField } from '../parse/header.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';
import { firstH1 } from './util.js';

export const h1Form: Rule = {
  id: 'h1-form',
  level: 'error',
  requirements: ['R4.5', 'R4.8'],
  heuristic: false,
  description: "The root file's level-1 heading is a legal name that appears in its Title; a nested file's is <Area> - <Legal name> with the root file's legal name.",
  check(room) {
    const out: RawFinding[] = [];
    const legal = room.legalName;
    // Without the root file's heading there is no legal name to hold others to.
    if (legal === null) return out;
    for (const f of room.files) {
      const h1 = firstH1(f);
      if (!h1) continue;
      const at = { file: f.path, line: h1.line, column: h1.column };
      if (f.rootScope) {
        if (legal === '') {
          out.push({ ...at, message: 'Level-1 heading is empty; it must be the full legal name of the company', requirements: ['R4.5'] });
          continue;
        }
        if (h1.text !== legal) {
          out.push({ ...at, message: `Level-1 heading "${h1.text}" must be the legal name "${legal}", as in the root file`, requirements: ['R4.5'] });
          continue;
        }
        const title = getField(f.header, 'title');
        if (title && title.value !== '' && !title.value.includes(legal)) {
          out.push({ file: f.path, line: title.line, column: title.column, message: `Title does not include the legal name "${legal}"`, requirements: ['R4.5'] });
        }
      } else {
        const ok = [' - ', ' — '].some(sep => h1.text.endsWith(sep + legal) && h1.text.length > (sep + legal).length);
        if (!ok) {
          out.push({ ...at, message: `Level-1 heading "${h1.text}" must take the form "<Area> - ${legal}"`, requirements: ['R4.8'] });
        }
      }
    }
    return out;
  },
};
