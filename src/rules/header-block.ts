import { isBcp47 } from '../names.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';
import { isIsoDate } from './util.js';

const REPEATABLE = new Set(['author', 'contact']);
const DATES = new Set(['last-modified', 'expires', 'as-of']);

export const headerBlock: Rule = {
  id: 'header-block',
  level: 'error',
  requirements: ['R3.1', 'R3.2', 'R3.3', 'R3.4', 'R3.5', 'R3.6', 'R3.7', 'R10.1'],
  heuristic: false,
  description: 'Header block present and well formed, with Spec and Title; no duplicate single-value fields; dates are YYYY-MM-DD; no X- field names; Access-Tier is a positive integer; Content-Language is a BCP 47 tag.',
  check(room) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      const h = f.header;
      for (const i of h.issues) out.push({ file: f.path, line: i.line, column: i.column, message: i.message, requirements: i.requirements });
      if (!h.present) continue;
      for (const key of ['spec', 'title']) {
        const field = h.fields.find(x => x.key === key);
        const name = key === 'spec' ? 'Spec' : 'Title';
        if (!field) out.push({ file: f.path, line: 1, column: 1, message: `Header block has no ${name} field`, requirements: ['R3.4'] });
        else if (field.value === '') out.push({ file: f.path, line: field.line, column: field.column, message: `${name} is empty`, requirements: ['R3.4'] });
      }
      const seen = new Set<string>();
      for (const field of h.fields) {
        const at = { file: f.path, line: field.line, column: field.column };
        if (seen.has(field.key) && !REPEATABLE.has(field.key)) {
          out.push({ ...at, message: `${field.name} appears more than once; only Author and Contact may repeat`, requirements: ['R3.5'] });
        }
        seen.add(field.key);
        if (/^x-/i.test(field.name)) {
          out.push({ ...at, message: `Field name ${field.name} uses the X- prefix`, requirements: ['R3.7'] });
        }
        if (DATES.has(field.key) && !isIsoDate(field.value)) {
          out.push({ ...at, message: `${field.name} "${field.value}" is not a YYYY-MM-DD date`, requirements: ['R3.6'] });
        }
        if (field.key === 'access-tier' && !/^[1-9][0-9]*$/.test(field.value)) {
          out.push({ ...at, message: `Access-Tier "${field.value}" is not a positive integer`, requirements: ['R10.1'] });
        }
        if (field.key === 'content-language' && !isBcp47(field.value)) {
          out.push({ ...at, message: `Content-Language "${field.value}" is not a well-formed BCP 47 tag`, requirements: ['R3.4'] });
        }
      }
    }
    return out;
  },
};
