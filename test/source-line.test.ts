import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSourceLine } from '../src/parse/source-line.js';

test('several sources with each locator form', () => {
  const r = parseSourceLine('Source: @4.2 pages 3-9; @"1.1 - P&L.xlsx" sheet "ARR Bridge"; @2.1 slides 4-6; @3.1 rows 2-40; @0');
  assert.ok(r.ok);
  assert.deepEqual(r.sources.map(s => s.locator), ['pages 3-9', 'sheet "ARR Bridge"', 'slides 4-6', 'rows 2-40', null]);
});

test('an index reference with a file name', () => {
  const r = parseSourceLine('Source: @4.2 "2026 Penetration Test.pdf" pages 3');
  assert.ok(r.ok);
  assert.equal(r.sources[0].ref.kind === 'index' && r.sources[0].ref.fileName, '2026 Penetration Test.pdf');
});

test('a locator never contains ;, even inside quotes', () => {
  assert.equal(parseSourceLine('Source: @1 sheet "A; B"; @2').ok, false);
});

test('grammar violations', () => {
  for (const bad of ['Source:@4.2', 'Source:  @4.2', 'Source: management estimate', 'Source: @4.2, @4.3', 'Source: @4.2;@4.3', 'Source: @4.2 ;']) {
    assert.equal(parseSourceLine(bad).ok, false, bad);
  }
});
