import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseHeader } from '../src/parse/header.js';

test('parses fields, case-insensitive names and continuation lines', () => {
  const h = parseHeader('---\nSpec: x\ncontent-LANGUAGE: en\nInstructions: Read this\n  first, then\n   Contents.\n---\n\n# T\n');
  assert.deepEqual(h.issues, []);
  assert.equal(h.fields.length, 3);
  assert.equal(h.fields[1].key, 'content-language');
  assert.equal(h.fields[2].value, 'Read this first, then Contents.');
  assert.equal(h.bodyStartLine, 7);
});

test('accepts CRLF line endings', () => {
  const h = parseHeader('---\r\nSpec: x\r\nTitle: A:B\r\n  c\r\n---\r\n\r\n# T\r\n');
  assert.deepEqual(h.issues, []);
  assert.equal(h.fields[1].value, 'A:B c');
});

test('does not coerce values the way YAML would', () => {
  const h = parseHeader('---\nVersion: 1.10\nTitle: a: b\n---\n\n');
  assert.equal(h.fields[0].value, '1.10');
  assert.equal(h.fields[1].value, 'a: b');
});

test('delimiter lines may carry trailing whitespace', () => {
  assert.deepEqual(parseHeader('--- \nSpec: x\n---  \n \n# T\n').issues, []);
});

test('reports a missing opening line', () => {
  const h = parseHeader('# T\n');
  assert.equal(h.present, false);
  assert.match(h.issues[0].message, /first line must be ---/);
});

test('reports an unclosed block', () => {
  const h = parseHeader('---\nSpec: x\n\n# T\n');
  assert.ok(h.issues.some(i => /not closed/.test(i.message)));
});

test('reports a blank line inside the block and a missing blank line after it', () => {
  assert.ok(parseHeader('---\nSpec: x\n\nTitle: y\n---\n\n').issues.some(i => /Blank line inside/.test(i.message)));
  assert.ok(parseHeader('---\nSpec: x\n---\n# T\n').issues.some(i => /followed by a blank line/.test(i.message)));
});

test('rejects lines that are not fields', () => {
  const h = parseHeader('---\nSpec: ok\nSpec x\n\tTitle: y\n1st: z\n---\n\n');
  assert.equal(h.issues.length, 3);
});

test('rejects a continuation with no field before it', () => {
  const h = parseHeader('---\n  orphan\nSpec: x\n---\n\n');
  assert.match(h.issues[0].message, /Continuation line/);
});

test('rejects an empty block', () => {
  assert.ok(parseHeader('---\n---\n\n').issues.some(i => /no fields/.test(i.message)));
});
