import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv } from '../src/parse/csv.js';

test('parses quoted fields, escaped quotes, CRLF and embedded breaks', () => {
  const r = parseCsv('a,b\r\n"x, y","say ""hi"""\r\n"multi\nline",2\r\n');
  assert.ok(r.ok);
  assert.deepEqual(r.rows, [['a', 'b'], ['x, y', 'say "hi"'], ['multi\nline', '2']]);
});

test('accepts a final record with no line break', () => {
  const r = parseCsv('a,b\n1,2');
  assert.ok(r.ok);
  assert.equal(r.rows.length, 2);
});

test('requires a header row and a consistent width', () => {
  assert.equal(parseCsv('').ok, false);
  const r = parseCsv('a,b\n1,2,3\n');
  assert.equal(r.ok, false);
  assert.match(!r.ok ? r.message : '', /3 fields, the header has 2/);
});

test('rejects stray quotes', () => {
  assert.equal(parseCsv('a,b\nx"y,1\n').ok, false);
  assert.equal(parseCsv('a,b\n"x"y,1\n').ok, false);
  assert.equal(parseCsv('a,b\n"x,1\n').ok, false);
});

test('rejects an empty column name', () => {
  assert.equal(parseCsv('a,,c\n1,2,3\n').ok, false);
});
