// Tests for the W–D morphospace (js/morphospace.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contactD, regionsAt, MORPHO_REGIONS } from '../js/model/morphospace.js';
import { PRESETS } from '../js/model/presets.js';
import { DATA_REGIONS } from '../js/model/morphospace-data.js';

test('the contact curve is D = 1/W', () => {
  for (const W of [1.5, 2, 3, 10]) assert.equal(contactD(W), 1 / W);
});

test('each shape preset lies in the region of its group, but for three that are known to lie outside', () => {
  const expected = {
    caracol: 'gastropods',
    turritella: 'gastropods',
    trochus: 'gastropods',
    physa: 'gastropods',
    peringia: 'gastropods',
    almeja: 'bivalves',
  };
  // Outside, and why (docs/VALIDATION.md, Section 5)
  const outside = {
    // Nautiloid: the ammonoid region is drawn from ammonoids, whose W stays below about 2.3
    nautilus: 'ammonoids',
    // Evolute (D 0.45), drawn by eye: above a region drawn from mostly involute Palaeozoic species
    ammonite: 'ammonoids',
    // D 0.3, drawn by eye: just above the gastropod region
    planorbis: 'gastropods',
  };
  for (const [key, p] of Object.entries(PRESETS)) {
    // D = 0 lies on the edge of the bivalve region, so test just inside it
    const at = regionsAt(p.W, Math.max(p.D, 0.002));
    if (outside[key]) assert.ok(!at.includes(outside[key]), `${key} is now inside: update the list and the documentation`);
    else assert.ok(at.includes(expected[key]), key);
  }
});

test('the gastropod and ammonoid regions are those of the published measurements', () => {
  for (const key of ['gastropods', 'ammonoids']) {
    const r = MORPHO_REGIONS.find((x) => x.key === key);
    assert.equal(r.poly, DATA_REGIONS[key].poly);
    assert.equal(DATA_REGIONS[key].level, 0.95);
  }
  // A shell in the middle of each cloud of species
  assert.ok(regionsAt(1.75, -0.08).includes('gastropods'));
  assert.ok(regionsAt(1.7, 0.15).includes('ammonoids'));
});

test('freely coiled forms above the contact curve lie outside the occupied regions', () => {
  // Crioceras-like shell: W = 2.5, D = 0.5 > 1/W, whorls do not touch
  assert.deepEqual(regionsAt(2.5, 0.5), []);
});

test('each region points to an existing preset and states its range of T', () => {
  for (const r of MORPHO_REGIONS) {
    assert.ok(PRESETS[r.preset], r.key);
    assert.equal(typeof r.tOk(0), 'boolean');
  }
  // Ammonoids only exist as planispiral shells; gastropods at any T
  const by = Object.fromEntries(MORPHO_REGIONS.map((r) => [r.key, r]));
  assert.equal(by.ammonoids.tOk(0), true);
  assert.equal(by.ammonoids.tOk(1.6), false);
  assert.equal(by.gastropods.tOk(6.5), true);
});
