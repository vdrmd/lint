import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findReferences, parseReferenceAt } from '../src/parse/refs.js';
import { parseFile } from '../src/parse/file.js';

const raws = (text: string) => findReferences(text).map(f => f.ref.raw);
const bodyRefs = (body: string) => parseFile(new TextEncoder().encode(`---\nSpec: x\n---\n\n${body}\n`)).refs.map(r => r.ref.raw);

test('path and index references', () => {
  assert.deepEqual(raws('See @"1 - Finances/VDR.md" and @4.2.'), ['@"1 - Finances/VDR.md"', '@4.2']);
  assert.deepEqual(raws('@4.2 "2026 Penetration Test.pdf" pages 3-9'), ['@4.2 "2026 Penetration Test.pdf"']);
  assert.deepEqual(raws('@"../VDR.md#contents"'), ['@"../VDR.md#contents"']);
});

test('boundary: start of text, whitespace or ( only', () => {
  assert.deepEqual(raws('jared@piedpiper.com'), []);
  assert.deepEqual(raws('name@4.2'), []);
  assert.deepEqual(raws('(@4.2)'), ['@4.2']);
  assert.deepEqual(raws('a\n@0'), ['@0']);
  assert.deepEqual(raws('@0'), ['@0']);
});

test('the boundary is checked in the Markdown source', () => {
  assert.deepEqual(bodyRefs('**Finances**@1'), []);
  assert.deepEqual(bodyRefs('*@1*'), []);
  assert.deepEqual(bodyRefs('\\@1 is escaped'), []);
  assert.deepEqual(bodyRefs('See **Finances** @1 and (@2).'), ['@1', '@2']);
  assert.deepEqual(bodyRefs('- item\n  @"a b.md"'), ['@"a b.md"']);
});

test('an @ that cannot start a reference is text', () => {
  assert.deepEqual(raws('@oncall, @ and @. are text'), []);
});

test('index grammar stops before a trailing dot', () => {
  const r = parseReferenceAt('@10.1.', 0)!;
  assert.equal(r.ref.kind, 'index');
  assert.equal(r.ref.raw, '@10.1');
});

test('malformed references are reported, not dropped', () => {
  const kinds = (t: string) => findReferences(t).map(f => f.ref.kind);
  assert.deepEqual(kinds('@"unclosed path'), ['malformed']);
  assert.deepEqual(kinds('@"a//b.md"'), ['malformed']);
  assert.deepEqual(kinds('@"a/"'), ['malformed']);
  assert.deepEqual(kinds('@4.2 "a/b.pdf"'), ['malformed']);
  assert.deepEqual(kinds('@4.2 "unclosed'), ['malformed']);
  assert.deepEqual(kinds('@"a#b#c"'), ['malformed']);
  assert.deepEqual(kinds('@"a#"'), ['malformed']);
  assert.deepEqual(kinds('@"#top"'), ['malformed']);
  assert.deepEqual(kinds('@4.2 "a#b.pdf"'), ['malformed']);
  assert.deepEqual(kinds('@"VDR.md#risks"'), ['path']);
});

test('a quoted path does not run across lines', () => {
  assert.equal(findReferences('@"a\nb"')[0].ref.kind, 'malformed');
});
