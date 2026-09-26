import { loadData } from '../data.js';
import { plainText, squash } from '../parse/markdown.js';
import type { RawFinding } from '../types.js';
import type { Rule } from './rule.js';
import { escapeRegExp, firstH1, phraseRegExp, textRuns } from './util.js';

interface Data {
  currencyCodes: string[];
  currencySymbols: string[];
  currencyWords: string[];
  fiscalInBody: string[];
  fiscalInContext: string[];
}

export const contextConventions: Rule = {
  id: 'context-conventions',
  level: 'warning',
  requirements: ['R4.2'],
  heuristic: true,
  description: 'Heuristic: where the file has monetary or fiscal-period figures, the context states the currency and what a fiscal year label means.',
  check(room) {
    const d = loadData<Data>('context-conventions');
    const code = new RegExp(`\\b(?:${d.currencyCodes.join('|')})\\b`, 'u');
    const sym = d.currencySymbols.map(escapeRegExp).join('|');
    const amount = new RegExp(`(?:${sym})\\s?\\d|\\d\\s?(?:${sym})`, 'u');
    const symbol = new RegExp(`(?:${sym})`, 'u');
    const word = phraseRegExp(d.currencyWords, 'iu');
    const fiscalBody = d.fiscalInBody.map(p => new RegExp(p, 'iu'));
    const fiscalContext = d.fiscalInContext.map(p => new RegExp(p, 'iu'));

    const out: RawFinding[] = [];
    for (const f of room.files) {
      const h1 = firstH1(f);
      if (!h1 || !f.context) continue;
      const body = textRuns(f).map(r => r.value).join('\n');
      const ctx = squash(f.context.map(plainText).join(' '));
      const at = { file: f.path, line: h1.line, column: h1.column };
      if ((code.test(body) || amount.test(body)) && !(code.test(ctx) || symbol.test(ctx) || word.test(ctx))) {
        out.push({ ...at, message: 'The file has monetary figures but its context does not state the reporting currency' });
      }
      if (fiscalBody.some(r => r.test(body)) && !fiscalContext.some(r => r.test(ctx))) {
        out.push({ ...at, message: 'The file uses fiscal-period labels but its context does not say what a fiscal year label means' });
      }
    }
    return out;
  },
};
