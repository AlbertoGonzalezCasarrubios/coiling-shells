// Measures of the pigmentation patterns (js/model/pattern-metrics.js) for
// docs/VALIDATION.md, Section 6:
//
// 1. Meinhardt's own program for Oliva porphyria (oliva-bas.mjs) against the app's
//    engine with the same constants, cells and steps, over several seeds.
// 2. Each pattern preset as the app draws it (cells inserted as the shell grows, the
//    pigment threshold of the preset), over several seeds: the spread between seeds.
// 3. Convergence: the same with half and a quarter of the time step, and with twice
//    as many cells, each half as wide (diffusion × 4, lengths compared in the
//    original cells).
//
// Writes measures.json and docs/images/oliva-bas-comparison.png, and prints the tables.
//
//   node tools/patterns/measure.mjs [--quick]
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { simulatePattern } from '../../js/model/meinhardt.js';
import { measurePattern } from '../../js/model/pattern-metrics.js';
import { MODEL_DEFAULTS, PATTERN_PRESETS } from '../../js/model/presets.js';
import { OLIVA_BAS, olivaBas } from './oliva-bas.mjs';

const quick = process.argv.includes('--quick');
const SEEDS = quick ? [1, 2] : [1, 2, 3, 4, 5, 6, 7, 8];
const KEYS = ['pigmented', 'lines', 'lineWidth', 'switchOns', 'centroid', 'speed', 'enclosed'];
// Lengths scale with the width of a cell; counts per row and shares do not
const LENGTH = { lineWidth: 1, centroid: 1, speed: 1, enclosed: 1 };

const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sd = (v) => Math.sqrt(v.reduce((s, x) => s + (x - mean(v)) ** 2, 0) / Math.max(1, v.length - 1));
const summary = (runs) => Object.fromEntries(KEYS.map((k) => [k, { mean: mean(runs.map((m) => m[k])), sd: sd(runs.map((m) => m[k])) }]));

// ---------------------------------------------------------------------------
// 1. OLIVA.BAS against the app's engine
// ---------------------------------------------------------------------------
const { kx, KT, KP } = OLIVA_BAS;
const basRuns = SEEDS.map((s) => {
  const r = olivaBas(s);
  return measurePattern(r.a, r.rows, r.cols);
});
const engine = (seed, dtScale) => {
  const p = { ...PATTERN_PRESETS.oliva, insertion: false, T: (KT + 1) * KP, seed, dtScale };
  return simulatePattern(p, { W: 2, turns: 3, rows: KT + 1, width: kx, nMax: kx });
};
// dtScale 2: the app's step (0.5) doubled to Meinhardt's (1)
const oliva = {
  bas: summary(basRuns),
  engineSameStep: summary(SEEDS.map((s) => measurePattern(engine(s, 2).activator, KT + 1, kx))),
  engineAppStep: summary(SEEDS.map((s) => measurePattern(engine(s, 1).activator, KT + 1, kx))),
};

// ---------------------------------------------------------------------------
// 2 and 3. The presets as the app draws them, and their convergence
// ---------------------------------------------------------------------------
const ROWS = 1024;
/** The measures of one preset over the seeds: dt scaled, cells multiplied by `fine`. */
function preset(key, { dtScale = 1, fine = 1 } = {}) {
  const base = { ...MODEL_DEFAULTS[PATTERN_PRESETS[key].model], ...PATTERN_PRESETS[key] };
  const p = { ...base, Da: base.Da * fine * fine, D2: base.D2 * fine * fine, dtScale };
  const nMax = Math.round((256 / (base.size ?? 1)) * fine);
  const threshold = 1 - (base.amount ?? 0.8);
  const runs = SEEDS.map((seed) => {
    const r = simulatePattern({ ...p, seed }, { W: 2.4, turns: 4.5, rows: ROWS, width: nMax, nMax });
    // The last quarter of the record (the last whorl), where the margin has its full number of cells
    const m = measurePattern(r.values, ROWS, nMax, { threshold, from: (3 * ROWS) / 4 });
    for (const k of Object.keys(LENGTH)) m[k] /= fine;
    return m;
  });
  return summary(runs);
}
const presets = {};
for (const key of Object.keys(PATTERN_PRESETS)) {
  const t0 = Date.now();
  presets[key] = {
    standard: preset(key),
    halfStep: preset(key, { dtScale: 0.5 }),
    quarterStep: preset(key, { dtScale: 0.25 }),
    twiceCells: preset(key, { fine: 2 }),
  };
  console.error(`${key}: ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

writeFileSync(new URL('measures.json', import.meta.url), JSON.stringify({ seeds: SEEDS.length, oliva, presets }, null, 1) + '\n');

// ---------------------------------------------------------------------------
// Tables
// ---------------------------------------------------------------------------
const LABEL = {
  pigmented: 'Pigmented share',
  lines: 'Lines per row',
  lineWidth: 'Line width (cells)',
  switchOns: 'Switch-ons (per cell, per 100 rows)',
  centroid: 'Spectral wavelength (cells)',
  speed: 'Front speed (cells per row)',
  enclosed: 'White regions (median area, cells × rows)',
};
const fmt = (s, d = 2) => `${s.mean.toFixed(d)} ± ${s.sd.toFixed(d)}`;
console.log(`| Measure | OLIVA.BAS | App engine, step 1 | App engine, step 0.5 |\n|---|---|---|---|`);
for (const k of KEYS)
  console.log(`| ${LABEL[k]} | ${fmt(oliva.bas[k])} | ${fmt(oliva.engineSameStep[k])} | ${fmt(oliva.engineAppStep[k])} |`);

/** Change from the standard run, as a percentage, and whether it exceeds twice the spread between seeds. */
const change = (a, b) => {
  const d = b.mean - a.mean;
  const pct = a.mean ? (100 * d) / Math.abs(a.mean) : 0;
  const mark = Math.abs(d) > (2 * Math.hypot(a.sd, b.sd)) / Math.sqrt(SEEDS.length) && Math.abs(pct) > 5 ? ' *' : '';
  return `${pct >= 0 ? '+' : '−'}${Math.abs(pct).toFixed(0)} %${mark}`;
};
console.log(`\n| Preset | Measure | Value (mean ± SD over seeds) | dt / 2 | dt / 4 | Cells × 2 |\n|---|---|---|---|---|---|`);
for (const [key, r] of Object.entries(presets))
  for (const k of KEYS)
    console.log(
      `| ${key} | ${LABEL[k]} | ${fmt(r.standard[k])} | ${change(r.standard[k], r.halfStep[k])} | ${change(r.standard[k], r.quarterStep[k])} | ${change(r.standard[k], r.twiceCells[k])} |`,
    );

// ---------------------------------------------------------------------------
// Figure: the record of OLIVA.BAS and of the app's engine (seed 1), pigment where a > 0.5
// ---------------------------------------------------------------------------
const a = olivaBas(1).a,
  b = engine(1, 2).activator;
const gap = 20,
  W = 2 * kx + gap,
  H = KT + 1;
const px = new Uint8Array(H * (W * 3 + 1));
for (let y = 0; y < H; y++) {
  px[y * (W * 3 + 1)] = 0; // filter: none
  // Drawn as Meinhardt drew it: the first row at the top (his window has y upwards and
  // starts at y = 475)
  const r = y;
  for (let x = 0; x < W; x++) {
    const v = x < kx ? a[r * kx + x] : x >= kx + gap ? b[r * kx + x - kx - gap] : -1;
    const [R, G, B] = v < 0 ? [255, 255, 255] : v > 0.5 ? [75, 31, 44] : [241, 220, 214];
    px.set([R, G, B], y * (W * 3 + 1) + 1 + 3 * x);
  }
}
writeFileSync(new URL('../../docs/images/oliva-bas-comparison.png', import.meta.url), png(W, H, px));

/** A PNG file of 8-bit RGB rows, each starting with its filter byte. */
function png(width, height, rows) {
  const table = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const x of buf) c = table[(c ^ x) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const out = Buffer.alloc(12 + data.length);
    out.writeUInt32BE(data.length, 0);
    out.write(type, 4, 'latin1');
    Buffer.from(data).copy(out, 8);
    out.writeUInt32BE(crc(out.subarray(4, 8 + data.length)), 8 + data.length);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', head),
    chunk('IDAT', deflateSync(rows)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
