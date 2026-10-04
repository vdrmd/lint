import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slug, slugs } from '../src/parse/slug.js';

test('spec examples', () => {
  assert.equal(slug('Company at a glance'), 'company-at-a-glance');
  assert.equal(slug('Übersicht'), 'übersicht');
});

test('drops punctuation, keeps letters and digits, collapses hyphens', () => {
  assert.equal(slug('Figure 1.2: Monthly ARR, January-June 2026 (USD)'), 'figure-12-monthly-arr-january-june-2026-usd');
  assert.equal(slug('Product & Technology'), 'product-technology');
  assert.equal(slug('Straße — Café'), 'straße-café');
  assert.equal(slug('日本語 見出し'), '日本語-見出し');
});

test('NFC first, and line breaks count as spaces', () => {
  assert.equal(slug('U\u0308bersicht'), 'übersicht');
  assert.equal(slug('Multi\nline'), 'multi-line');
});

test('numbers repeated slugs', () => {
  assert.deepEqual(slugs(['Risks', 'Risks', 'risks', 'Other']), ['risks', 'risks-1', 'risks-2', 'other']);
});
