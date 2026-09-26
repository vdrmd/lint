import { comparePaths, type Room } from './room.js';
import type { Finding } from './types.js';
import { SPEC_URI, VERSION } from './version.js';

export interface Totals {
  errors: number;
  warnings: number;
}

export function totals(findings: Finding[]): Totals {
  const errors = findings.filter(f => f.level === 'error').length;
  return { errors, warnings: findings.length - errors };
}

export function jsonReport(files: string[], findings: Finding[]): string {
  const out = {
    version: VERSION,
    spec: SPEC_URI,
    files,
    findings: findings.map(f => ({
      file: f.file,
      line: f.line,
      column: f.column,
      level: f.level,
      rule: f.rule,
      requirements: f.requirements,
      message: f.message,
    })),
    totals: totals(findings),
  };
  return JSON.stringify(out, null, 2) + '\n';
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function textReport(room: Room, files: string[], findings: Finding[], notes: string[], quiet: boolean): string {
  const lines: string[] = [];
  const specLabel = SPEC_URI.slice(SPEC_URI.lastIndexOf('/') + 1);
  lines.push(`@vdrmd/lint ${VERSION} (beta) · spec ${specLabel} · ${plural(files.length, 'file')}`);

  // Findings can name files that are not linted, such as a missing VDR.md or a misnamed file.
  const groups = [...new Set([...files, ...findings.map(f => f.file)])].sort(comparePaths);
  const width = Math.max(0, ...groups.map(g => g.length));
  const posWidth = Math.max(0, ...findings.map(f => pos(f).length));
  const ruleWidth = Math.max(0, ...findings.map(f => f.rule.length));

  lines.push('');
  for (const g of groups) {
    const own = findings.filter(f => f.file === g);
    if (quiet && own.length === 0) continue;
    const file = room.byPath.get(g);
    if (file) {
      const bits = [
        `tier ${file.tier ?? '?'}`,
        plural(file.refs.length, 'ref'),
        plural(file.figures.length, 'figure'),
        plural(file.definitions.length, 'definition'),
      ];
      lines.push(`${g.padEnd(width)}   ${bits.join(' · ')}`);
    } else {
      lines.push(g);
    }
    for (const f of own) {
      const level = f.level === 'error' ? 'error  ' : 'warning';
      lines.push(`  ${pos(f).padEnd(posWidth)}  ${level}  ${f.rule.padEnd(ruleWidth)}  ${f.message} (${f.requirements.join(', ')})`);
    }
    // Space out files that have findings; clean files stay one line each.
    if (own.length) lines.push('');
  }
  if (lines[lines.length - 1] !== '') lines.push('');

  if (!quiet && notes.length) {
    for (const n of notes) lines.push(`info  ${n}`);
    lines.push('');
  }
  const t = totals(findings);
  lines.push(`${plural(findings.length, 'problem')}: ${plural(t.errors, 'error')}, ${plural(t.warnings, 'warning')}`);
  return lines.join('\n') + '\n';
}

function pos(f: Finding): string {
  return f.line === 0 ? '-' : `${f.line}:${f.column}`;
}
