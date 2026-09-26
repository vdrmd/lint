// Writes the rule table in README.md from rule metadata. Run `npm run readme`.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ruleTable } from '../build/src/rule-table.js';

const path = fileURLToPath(new URL('../README.md', import.meta.url));
const START = '<!-- rules:start -->';
const END = '<!-- rules:end -->';
const readme = readFileSync(path, 'utf8');
const a = readme.indexOf(START);
const b = readme.indexOf(END);
if (a === -1 || b === -1) throw new Error('README.md has no rules markers');
writeFileSync(path, `${readme.slice(0, a + START.length)}\n${ruleTable()}${readme.slice(b)}`);
console.log('README.md rule table updated');
