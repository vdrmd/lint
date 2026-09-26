import { getField } from '../parse/header.js';
import { PUBLISHED_SPECS } from '../version.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';

/** R12.4: scheme and host case-insensitive, trailing / ignored, nothing else normalized. */
export function normalizeSpecUri(uri: string): string {
  const m = /^([A-Za-z][A-Za-z0-9+.-]*):\/\/([^/?#]*)(.*)$/.exec(uri);
  const s = m ? `${m[1].toLowerCase()}://${m[2].toLowerCase()}${m[3]}` : uri;
  return s.endsWith('/') ? s.slice(0, -1) : s;
}

const PUBLISHED = new Set(PUBLISHED_SPECS.map(normalizeSpecUri));

export const specUri: Rule = {
  id: 'spec-uri',
  level: 'error',
  requirements: ['R12.1'],
  heuristic: false,
  description: 'Spec is a published version URI, written exactly as published.',
  check(room) {
    const out: RawFinding[] = [];
    for (const f of room.files) {
      const spec = getField(f.header, 'spec');
      if (!spec || spec.value === '' || PUBLISHED.has(normalizeSpecUri(spec.value))) continue;
      out.push({ file: f.path, line: spec.line, column: spec.column, message: `Spec "${spec.value}" is not a published version URI (known: ${PUBLISHED_SPECS.join(', ')})` });
    }
    return out;
  },
};
