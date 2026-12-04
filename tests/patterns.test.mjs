// Measures of the pigmentation patterns (js/model/pattern-metrics.js) on patterns of
// known shape, and the app's engine against Meinhardt's own program for Oliva
// porphyria (tools/patterns/oliva-bas.mjs; docs/VALIDATION.md, Section 6).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { measurePattern } from '../js/model/pattern-metrics.js';
import { simulatePattern } from '../js/model/meinhardt.js';
import { PATTERN_PRESETS } from '../js/model/presets.js';
import { OLIVA_BAS, olivaBas } from '../tools/patterns/oliva-bas.mjs';

/** A record of rows × cols from a function of (cell, row). */
const record = (rows, cols, f) => Float32Array.from({ length: rows * cols }, (_, i) => f(i % cols, Math.floor(i / cols)));

test('bands parallel to the growth lines: width, wavelength and no motion', () => {
  // Pigmented in 8 cells of every 16, at every moment
  const m = measurePattern(
    record(64, 128, (k) => (k % 16 < 8 ? 1 : 0)),
    64,
    128,
  );
  assert.equal(m.pigmented, 0.5);
  assert.equal(m.lines, 8);
  assert.equal(m.lineWidth, 8);
  assert.equal(m.switchOns, 0);
  assert.equal(m.wavelength, 16);
  // A square profile also has power at the odd harmonics, which shortens the mean wavelength
  assert.ok(m.centroid > 8 && m.centroid < 16, `centroid ${m.centroid}`);
  assert.equal(m.speed, 0);
  assert.equal(m.enclosed, 0);
});

test('oblique lines: their speed along the margin, and how often each cell switches on', () => {
  // A smooth wave moving 2 cells per row, with a period of 32 cells: each cell is
  // passed by a front every 16 rows
  const m = measurePattern(
    record(200, 128, (k, r) => 0.5 + 0.5 * Math.cos((2 * Math.PI * (k - 2 * r)) / 32)),
    200,
    128,
  );
  assert.ok(Math.abs(m.speed - 2) < 0.05, `speed ${m.speed}`);
  assert.equal(m.wavelength, 32);
  assert.ok(Math.abs(m.switchOns - 100 / 16) < 0.2, `switch-ons ${m.switchOns}`);
  assert.equal(m.centroid.toFixed(6), '32.000000');
  // 15 of every 32 cells lie strictly above the threshold
  assert.ok(Math.abs(m.pigmented - 15 / 32) < 1e-9 && m.lines === 4);
});

test('white regions enclosed by pigment, a margin pigmented all along, and a blank record', () => {
  // Pigment lines every 10 cells and every 10 rows: white squares of 9 × 9
  const grid = measurePattern(
    record(100, 100, (k, r) => (k % 10 === 0 || r % 10 === 0 ? 1 : 0)),
    100,
    100,
    { from: 0 },
  );
  assert.equal(grid.enclosed, 81);
  const full = measurePattern(new Float32Array(40 * 50).fill(1), 40, 50);
  assert.equal(full.lines, 1);
  assert.equal(full.lineWidth, 50);
  const blank = measurePattern(new Float32Array(40 * 50), 40, 50);
  assert.deepEqual([blank.pigmented, blank.lines, blank.lineWidth, blank.wavelength, blank.speed], [0, 0, 0, 0, 0]);
});

test("the app's engine draws the pattern of Meinhardt's program for Oliva porphyria", () => {
  // Meinhardt's cells, constants and steps (time step 1); the app's engine differs only
  // in the margin (closed in his program, periodic in the app) and the first active cells
  const { kx, KT, KP } = OLIVA_BAS;
  const seeds = [1, 2, 3, 4];
  const avg = (runs, k) => runs.reduce((s, m) => s + m[k], 0) / runs.length;
  const bas = seeds.map((s) => {
    const r = olivaBas(s);
    return measurePattern(r.a, r.rows, r.cols);
  });
  const app = seeds.map((seed) => {
    const p = { ...PATTERN_PRESETS.oliva, insertion: false, T: (KT + 1) * KP, seed, dtScale: 2 };
    return measurePattern(simulatePattern(p, { W: 2, turns: 3, rows: KT + 1, width: kx, nMax: kx }).activator, KT + 1, kx);
  });
  for (const [k, tol] of Object.entries({ pigmented: 0.05, lines: 0.08, lineWidth: 0.08, switchOns: 0.05, centroid: 0.06, speed: 0.06 })) {
    const [a, b] = [avg(bas, k), avg(app, k)];
    assert.ok(Math.abs(b / a - 1) < tol, `${k}: OLIVA.BAS ${a}, app ${b}`);
  }
});
