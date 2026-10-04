import { test } from 'node:test';
import assert from 'node:assert/strict';
import { indexOf, isBcp47, parseVdrName } from '../src/names.js';
import { globToRegExp } from '../src/rules/tier-refs.js';

test('index numbers need a space after them (R6.5)', () => {
  assert.equal(indexOf('1.1 - P&L.xlsx'), '1.1');
  assert.equal(indexOf('10 - Legal'), '10');
  assert.equal(indexOf('1 - Finances'), '1');
  assert.equal(indexOf('1-Finances'), null);
  assert.equal(indexOf('2026 Penetration Test.pdf'), '2026');
  assert.equal(indexOf('Finances 1'), null);
});

test('file-name-vdr', () => {
  assert.deepEqual(parseVdrName('VDR.md'), { locale: null });
  assert.deepEqual(parseVdrName('VDR.fr.md'), { locale: 'fr' });
  assert.deepEqual(parseVdrName('VDR.en_US.md'), { locale: 'en_US' });
  assert.equal(parseVdrName('CIM.md'), null);
  assert.equal(parseVdrName('vdr.md'), null);
  assert.equal(parseVdrName('VDR.MD'), null);
  assert.equal(parseVdrName('README.md'), null);
});

test('BCP 47 well-formedness', () => {
  for (const ok of ['en', 'en-US', 'de-DE', 'zh-Hant-TW', 'sr-Latn-RS', 'es-419', 'x-private', 'i-klingon', 'en-US-x-twain']) assert.ok(isBcp47(ok), ok);
  for (const bad of ['en_US', 'english-language-tag', 'e', 'en-', '123', 'en-US-x']) assert.ok(!isBcp47(bad), bad);
});

test('tier globs', () => {
  assert.ok(globToRegExp('4 - Restricted/**').test('4 - Restricted/4.1 - Pricing.txt'));
  assert.ok(globToRegExp('**/*.pdf').test('a/b/c.pdf'));
  assert.ok(globToRegExp('**/*.pdf').test('c.pdf'));
  assert.ok(!globToRegExp('*.pdf').test('a/c.pdf'));
  assert.ok(globToRegExp('1 - Finances/1.? - *').test('1 - Finances/1.3 - Audit.md'));
});
