// Regenerates fixtures/fail/<rule>/expected.json from the CLI's JSON output.
// Review the diff before committing: a snapshot is a claim about behavior.
import { spawnSync } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const cli = `${root}build/src/cli.js`;
for (const rule of readdirSync(`${root}fixtures/fail`).sort()) {
  const dir = `${root}fixtures/fail/${rule}`;
  const r = spawnSync(process.execPath, [cli, dir, '--today', '2026-09-26', '--format', 'json'], { encoding: 'utf8' });
  if (r.status === 2) throw new Error(`${rule}: ${r.stderr}`);
  writeFileSync(`${dir}/expected.json`, r.stdout);
  console.log(`wrote fixtures/fail/${rule}/expected.json`);
}
