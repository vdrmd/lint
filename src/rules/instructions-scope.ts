import { loadData } from '../data.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';
import { phraseRegExp } from './util.js';

interface Data {
  words: string[];
}

export const instructionsScope: Rule = {
  id: 'instructions-scope',
  level: 'warning',
  requirements: ['R11.3'],
  heuristic: true,
  description: 'Heuristic: Instructions field addresses only how to consume the material.',
  check(room) {
    const re = phraseRegExp(loadData<Data>('instructions-scope').words);
    const out: RawFinding[] = [];
    for (const f of room.files) {
      for (const field of f.header.fields) {
        if (field.key !== 'instructions') continue;
        const words = [...new Set([...field.value.matchAll(re)].map(m => m[0].toLowerCase()))];
        if (words.length) {
          out.push({ file: f.path, line: field.line, column: field.column, message: `Instructions go beyond how to consume the material (${words.map(w => `"${w}"`).join(', ')})` });
        }
      }
    }
    return out;
  },
};
