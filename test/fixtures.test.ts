import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRoom } from '../src/room.js';
import { rules } from '../src/rules/index.js';
import { ruleTable } from '../src/rule-table.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const CLI = `${ROOT}build/src/cli.js`;
const FIX = `${ROOT}fixtures`;
const TODAY = ['--today', '2026-09-26'];

function run(...args: string[]) {
  const r = spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', cwd: ROOT });
  return { status: r.status, stdout: r.stdout, stderr: r.stderr };
}
function json(...args: string[]) {
  const r = run(...args, '--format', 'json');
  return { status: r.status, out: JSON.parse(r.stdout) as { files: string[]; findings: Array<{ rule: string; level: string; file: string }>; totals: { errors: number; warnings: number } } };
}
const dirs = (p: string) => readdirSync(p, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();

test('the golden room is clean', () => {
  const { status, out } = json(`${FIX}/golden`, ...TODAY);
  assert.deepEqual(out.findings, []);
  assert.equal(out.files.length, 7);
  assert.equal(status, 0);
});

test('the golden room exercises the features it must', () => {
  const room = loadRoom(`${FIX}/golden`);
  const raw = (p: string) => readFileSync(`${FIX}/golden/${p}`, 'utf8');
  assert.ok(room.files.some(f => raw(f.path).includes('\r\n')), 'a CRLF file');
  assert.ok(room.files.some(f => !raw(f.path).includes('\r\n')), 'an LF file');
  assert.ok(room.files.some(f => f.path.split('/').length === 3), 'a nested file two levels deep');
  assert.ok(room.files.some(f => f.tier! > room.rootFile!.tier!), 'a nested file above the root tier');
  assert.ok(room.files.filter(f => f.locale).length >= 2, 'translations');
  const figs = room.files.flatMap(f => f.figures);
  assert.deepEqual([...new Set(figs.map(f => f.heading.depth))].sort(), [3, 4, 5]);
  assert.deepEqual([...new Set(figs.map(f => f.data!.format))].sort(), ['csv', 'json', 'yaml']);
  const fields = new Set(room.rootFile!.header.fields.map(f => f.key));
  for (const k of ['spec', 'title', 'version', 'last-modified', 'author', 'contact', 'access-tier', 'governed-by', 'expires', 'content-language', 'canonical', 'as-of', 'instructions']) {
    assert.ok(fields.has(k), k);
  }
  const indexes = new Set(room.scan.indexTable.keys());
  for (const i of ['1', '1.1', '10']) assert.ok(indexes.has(i), i);
});

test('output is identical across runs', () => {
  const a = run(`${FIX}/golden`, ...TODAY);
  const b = run(`${FIX}/golden`, ...TODAY);
  assert.equal(a.stdout, b.stdout);
  const c = run(`${FIX}/fail/hidden-content`, ...TODAY, '--format', 'json');
  const d = run(`${FIX}/fail/hidden-content`, ...TODAY, '--format', 'json');
  assert.equal(c.stdout, d.stdout);
});

test('every rule has a fail fixture, and every heuristic rule a pass fixture', () => {
  const fail = new Set(dirs(`${FIX}/fail`));
  const pass = new Set(dirs(`${FIX}/pass`));
  assert.equal(rules.length, 35);
  for (const r of rules) {
    assert.ok(fail.has(r.id), `fail/${r.id}`);
    if (r.heuristic) assert.ok(pass.has(r.id), `pass/${r.id}`);
  }
  assert.equal(rules.filter(r => r.heuristic).length, 9);
  for (const r of rules.filter(r => r.heuristic)) assert.equal(r.level, 'warning', r.id);
});

for (const rule of dirs(`${FIX}/fail`)) {
  test(`fail/${rule} matches its snapshot and triggers only ${rule}`, () => {
    const r = run(`${FIX}/fail/${rule}`, ...TODAY, '--format', 'json');
    assert.equal(r.stdout, readFileSync(`${FIX}/fail/${rule}/expected.json`, 'utf8'));
    const out = JSON.parse(r.stdout) as { findings: Array<{ rule: string; level: string }> };
    assert.ok(out.findings.length > 0);
    assert.deepEqual([...new Set(out.findings.map(f => f.rule))], [rule]);
    assert.equal(r.status, out.findings.some(f => f.level === 'error') ? 1 : 0);
  });
}

for (const rule of dirs(`${FIX}/pass`)) {
  test(`pass/${rule} is clean`, () => {
    const { status, out } = json(`${FIX}/pass/${rule}`, ...TODAY);
    assert.deepEqual(out.findings, []);
    assert.equal(status, 0);
  });
}

test('Appendix B has no errors; only recommended-field warnings', () => {
  const { status, out } = json(`${FIX}/spec/appendix-b`, ...TODAY);
  assert.equal(out.totals.errors, 0);
  assert.ok(out.findings.every(f => f.rule === 'header-recommended'));
  assert.equal(status, 0);
});

test('single file: root from Canonical, findings for that file only', () => {
  const { status, out } = json(`${FIX}/golden/1 - Finances/VDR.md`, ...TODAY);
  assert.deepEqual(out.files, ['1 - Finances/VDR.md']);
  assert.deepEqual(out.findings, []);
  assert.equal(status, 0);
});

test('single file: root found by walking up', () => {
  const { status, out } = json(`${FIX}/fail/nested-context/2 - Operations/VDR.md`, ...TODAY);
  assert.deepEqual(out.files, ['2 - Operations/VDR.md']);
  assert.deepEqual(out.findings.map(f => f.rule), ['nested-context']);
  assert.equal(status, 1);
});

test('single file: --root wins', () => {
  const { out } = json(`${FIX}/golden/VDR.md`, '--root', `${FIX}/golden`, ...TODAY);
  assert.deepEqual(out.files, ['VDR.md']);
});

test('--tiers checks references to source documents', () => {
  const plain = run(`${FIX}/golden`, ...TODAY);
  assert.match(plain.stdout, /info {2}tier-refs: source-document tiers not checked/);
  const { status, out } = json(`${FIX}/golden`, ...TODAY, '--tiers', `${FIX}/tiers/golden.json`);
  assert.ok(out.findings.length > 0);
  assert.ok(out.findings.every(f => f.rule === 'tier-refs'));
  // The tier-2 file may cite its own tier-2 sources.
  assert.ok(!out.findings.some(f => f.file === '4 - Restricted/VDR.md'));
  assert.equal(status, 1);
});

test('--no-heuristics and --quiet', () => {
  assert.deepEqual(json(`${FIX}/fail/relative-dates`, ...TODAY, '--no-heuristics').out.findings, []);
  const q = run(`${FIX}/fail/relative-dates`, ...TODAY, '--quiet');
  assert.doesNotMatch(q.stdout, /warning {2}/);
  assert.equal(q.status, 0);
});

test('usage errors exit 2', () => {
  assert.equal(run(`${FIX}/does-not-exist`).status, 2);
  assert.equal(run(`${FIX}/golden`, '--format', 'xml').status, 2);
  assert.equal(run(`${FIX}/golden`, '--today', '26/09/2026').status, 2);
  assert.equal(run(`${FIX}/golden/3 - People/3.1 - Headcount Report.txt`).status, 2);
  assert.equal(run().status, 2);
  assert.equal(run(`${FIX}/golden`, '--bogus').status, 2);
});

function withRoom(body: string, fn: (dir: string) => void) {
  const dir = mkdtempSync(join(tmpdir(), 'vdrmd-lint-'));
  try {
    writeFileSync(join(dir, 'VDR.md'), `---\nTitle: A\n---\n\n# A\n\n${body}\n`);
    fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('YAML aliases that cannot be resolved are findings, not crashes', () => {
  const bomb = ['a0: &a0 [x, x, x, x, x, x, x, x, x]'];
  for (let i = 1; i < 9; i++) bomb.push(`a${i}: &a${i} [${Array(9).fill(`*a${i - 1}`).join(', ')}]`);
  for (const yaml of ['note: *unknown', 'a: &a [*a]', bomb.join('\n')]) {
    withRoom(`### Figure 1: T\n\nSource: @1\n\n\`\`\`yaml\n${yaml}\n\`\`\``, dir => {
      const { status, out } = json(dir, ...TODAY);
      assert.ok(out.findings.some(f => f.rule === 'figure-format'), yaml);
      assert.equal(status, 1);
    });
  }
});

test('deeply nested Markdown does not overflow the stack', () => {
  withRoom(`${'> '.repeat(5000)}text`, dir => {
    const r = run(dir, ...TODAY);
    assert.equal(r.stderr, '');
    assert.equal(r.status, 1);
  });
});

test('an unreadable folder exits 2 without a stack trace', { skip: process.platform === 'win32' || process.getuid?.() === 0 }, () => {
  withRoom('', dir => {
    const locked = join(dir, 'locked');
    mkdirSync(locked);
    chmodSync(locked, 0);
    try {
      const r = run(dir, ...TODAY);
      assert.equal(r.status, 2);
      assert.match(r.stderr, /^vdrmd-lint: EACCES.*locked'\n$/);
    } finally {
      chmodSync(locked, 0o700);
    }
  });
});

test('the README rule table is generated from rule metadata', () => {
  const readme = readFileSync(`${ROOT}README.md`, 'utf8');
  assert.ok(existsSync(`${ROOT}README.md`));
  assert.ok(readme.includes(ruleTable()), 'run npm run readme');
});
