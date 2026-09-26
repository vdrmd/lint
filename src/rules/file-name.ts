import { isBcp47, normalizeLocale } from '../names.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

export const fileName: Rule = {
  id: 'file-name',
  level: 'error',
  requirements: ['R2.2', 'R2.3', 'R2.14'],
  heuristic: false,
  description: 'File is named VDR.md, CIM.md or a valid locale variant; one per folder per locale.',
  check(room) {
    const out: RawFinding[] = [];
    for (const e of room.misnamed) {
      const message = /^(vdr|cim)\.md$/i.test(e.name)
        ? `"${e.name}" must be named exactly ${e.name.slice(0, 3).toUpperCase()}.md, in that case`
        : `"${e.name}" is not VDR.md, CIM.md or a VDR.<locale>.md translation in exactly that case`;
      out.push({ file: e.path, line: 0, column: 0, message, requirements: ['R2.3'] });
    }
    const seen = new Map<string, string>();
    for (const f of room.files) {
      if (f.locale !== null && !isBcp47(normalizeLocale(f.locale))) {
        out.push({ file: f.path, line: 0, column: 0, message: `Locale "${f.locale}" in the file name is not a well-formed BCP 47 tag`, requirements: ['R2.14'] });
      }
      if (f.base === 'CIM' && !f.rootScope) {
        out.push({ file: f.path, line: 0, column: 0, message: `${f.name} is only allowed in the room root; a nested file is named VDR.md`, requirements: ['R2.3'] });
      }
      // A file without a suffix is in the locale its header declares.
      const locale = f.locale !== null ? normalizeLocale(f.locale) : f.language;
      const key = `${f.dir}\u0000${f.base}\u0000${locale}`;
      const first = seen.get(key);
      if (first) {
        out.push({ file: f.path, line: 0, column: 0, message: `"${f.name}" is a second ${f.base} file for locale ${locale} in this folder (also "${first}")`, requirements: ['R2.2'] });
      } else seen.set(key, f.name);
    }
    return out;
  },
};
