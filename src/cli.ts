#!/usr/bin/env node
import { existsSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { parseVdrName } from './names.js';
import { parseHeader, getField } from './parse/header.js';
import { lint } from './lint.js';
import { jsonReport, textReport, totals } from './report.js';
import { isIsoDate } from './rules/util.js';
import type { Options } from './types.js';
import { VERSION } from './version.js';

const USAGE = `Usage: vdrmd-lint <path> [options]

<path> is a room root folder or a single VDR.md file.

Options:
  --root <dir>         Set the room root explicitly
  --format text|json   Output format (default: text)
  --tiers <file>       JSON map of path globs to access tiers for source documents
  --today <YYYY-MM-DD> Today's date for the expired rule
  --no-heuristics      Skip every heuristic rule
  --quiet              Print errors only
  -h, --help           Show this help
  -v, --version        Show the version

Exit codes: 0 no errors, 1 errors found, 2 usage error, no room root found, or the room could not be read.
@vdrmd/lint is in beta; general availability is coming soon.
`;

class UsageError extends Error {}

function localToday(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function readTiers(path: string): Options['tiers'] {
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    throw new UsageError(`--tiers: cannot read ${path} as JSON`);
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new UsageError('--tiers: expected a JSON object mapping path globs to tiers');
  }
  return Object.entries(data).map(([glob, tier]) => {
    if (!Number.isInteger(tier) || (tier as number) < 1) throw new UsageError(`--tiers: tier for "${glob}" is not a positive integer`);
    return { glob, tier: tier as number };
  });
}

/** Finds the room root for a single file: --root, then Canonical, then walking up. */
function findRoot(fileAbs: string, rootOpt: string | undefined): string {
  if (rootOpt) return resolve(rootOpt);
  const header = parseHeader(readFileSync(fileAbs, 'utf8'));
  const canonical = getField(header, 'canonical')?.value;
  if (canonical) {
    const segs = canonical.replace(/^\//, '').split('/');
    const actual = fileAbs.split(sep);
    // Only trust Canonical when the file really sits at that path.
    if (segs.length < actual.length && segs.every((s, i) => actual[actual.length - segs.length + i] === s)) {
      return actual.slice(0, actual.length - segs.length).join(sep) || sep;
    }
  }
  let dir = dirname(fileAbs);
  for (;;) {
    const parent = dirname(dir);
    if (parent === dir || !existsSync(join(parent, 'VDR.md'))) return dir;
    dir = parent;
  }
}

function main(argv: string[]): number {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      root: { type: 'string' },
      format: { type: 'string', default: 'text' },
      tiers: { type: 'string' },
      today: { type: 'string' },
      'no-heuristics': { type: 'boolean', default: false },
      quiet: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
      version: { type: 'boolean', short: 'v', default: false },
    },
  });
  if (values.help) {
    process.stdout.write(USAGE);
    return 0;
  }
  if (values.version) {
    process.stdout.write(`${VERSION}\n`);
    return 0;
  }
  if (positionals.length !== 1) throw new UsageError('expected exactly one <path>');
  if (values.format !== 'text' && values.format !== 'json') throw new UsageError('--format must be text or json');
  if (values.today !== undefined && !isIsoDate(values.today)) throw new UsageError('--today must be a YYYY-MM-DD date');

  const target = resolve(positionals[0]);
  if (!existsSync(target)) throw new UsageError(`no such file or folder: ${positionals[0]}`);

  let rootAbs: string;
  let only: string | undefined;
  if (statSync(target).isDirectory()) {
    rootAbs = values.root ? resolve(values.root) : target;
  } else {
    if (!parseVdrName(basename(target))) throw new UsageError(`${positionals[0]} is not a VDR.md or translation file`);
    rootAbs = findRoot(target, values.root);
    only = relative(rootAbs, target).split(sep).join('/');
    if (only.startsWith('../') || only === '..') throw new UsageError(`${positionals[0]} is not inside the room root ${rootAbs}`);
  }
  if (!existsSync(rootAbs) || !statSync(rootAbs).isDirectory()) {
    process.stderr.write(`vdrmd-lint: no room root found\n`);
    return 2;
  }

  const options: Options = {
    today: values.today ?? localToday(),
    tiers: values.tiers ? readTiers(values.tiers) : null,
    heuristics: !values['no-heuristics'],
  };
  const result = lint(rootAbs, options, only);
  const shown = values.quiet ? result.findings.filter(f => f.level === 'error') : result.findings;
  const notes = options.tiers ? [] : ['tier-refs: source-document tiers not checked; pass --tiers <file> to check them'];
  process.stdout.write(
    values.format === 'json' ? jsonReport(result.files, shown) : textReport(result.room, result.files, shown, notes, values.quiet),
  );
  return totals(result.findings).errors > 0 ? 1 : 0;
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (e) {
  if (e instanceof UsageError || (e as { code?: string }).code?.startsWith('ERR_PARSE_ARGS')) {
    process.stderr.write(`vdrmd-lint: ${(e as Error).message}\n\n${USAGE}`);
    process.exitCode = 2;
  } else {
    // Exit 1 means the room has errors, so a failure of the linter itself must not use it.
    const { code, message, stack } = e as NodeJS.ErrnoException;
    process.stderr.write(`vdrmd-lint: ${code ? message : `internal error: ${stack}`}\n`);
    process.exitCode = 2;
  }
}
