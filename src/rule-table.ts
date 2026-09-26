import { rules } from './rules/index.js';

/** The README rule table, generated from rule metadata so it cannot drift. */
export function ruleTable(): string {
  const rows = rules.map(r => {
    const desc = r.description.replace(/^Heuristic: /, '').replace(/\|/g, '\\|');
    return `| \`${r.id}\` | ${r.level} | ${r.heuristic ? 'yes' : ''} | ${desc} | ${r.requirements.join(', ')} |`;
  });
  return ['| Rule | Level | Heuristic | Checks | Requirements |', '|---|---|---|---|---|', ...rows].join('\n') + '\n';
}
