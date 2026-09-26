import { comparePaths, loadRoom, type Room } from './room.js';
import { rules } from './rules/index.js';
import { compareStrings } from './scan.js';
import type { Finding, Options } from './types.js';

export interface LintResult {
  room: Room;
  /** Files reported on, in path order. */
  files: string[];
  findings: Finding[];
}

export function compareFindings(a: Finding, b: Finding): number {
  return (
    comparePaths(a.file, b.file) ||
    a.line - b.line ||
    a.column - b.column ||
    compareStrings(a.rule, b.rule) ||
    compareStrings(a.message, b.message)
  );
}

/**
 * Lints the room at `rootAbs`. With `only`, the whole room is still loaded
 * (most rules are room-wide) but only that file's findings are kept.
 */
export function lint(rootAbs: string, options: Options, only?: string): LintResult {
  const room = loadRoom(rootAbs);
  const findings: Finding[] = [];
  for (const rule of rules) {
    if (rule.heuristic && !options.heuristics) continue;
    for (const f of rule.check(room, options)) {
      findings.push({
        file: f.file,
        line: f.line,
        column: f.column,
        level: rule.level,
        rule: rule.id,
        requirements: f.requirements ?? rule.requirements,
        message: f.message,
      });
    }
  }
  const kept = only === undefined ? findings : findings.filter(f => f.file === only);
  kept.sort(compareFindings);
  const files = only === undefined ? room.files.map(f => f.path) : [only];
  return { room, files, findings: kept };
}
