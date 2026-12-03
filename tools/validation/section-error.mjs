// Expected error of the fit to an axial section (js/model/inverse.js,
// fitAxialSection): sections of the shape presets drawn by Raup's model, in a random
// position, orientation and scale, with tracing noise, with only the outer whorls
// or with a cut that misses the axis, are fitted and the parameters compared with
// those the sections were drawn with. Writes section-error.json and prints the
// table of docs/VALIDATION.md, Section 4.
//
//   node tools/validation/section-error.mjs [--quick] [--only=noise1,outer2]
import { writeFileSync } from 'node:fs';
import { axialSection, fitAxialSection } from '../../js/model/inverse.js';
import { quantile, rng } from '../../js/model/numeric.js';
import { PRESETS } from '../../js/model/presets.js';

const quick = process.argv.includes('--quick');
const only = process.argv
  .find((a) => a.startsWith('--only='))
  ?.slice(7)
  .split(',');
const SEEDS = quick ? 1 : 3;
// Bivalves are left out: a single whorl does not show W on a section
const SHELLS = Object.entries(PRESETS).filter(([, p]) => p.W < 50);
const CONDITIONS = [
  { key: 'exact', label: 'Exact outlines' },
  { key: 'noise0.5', label: 'Noise 0.5 % of the size', noise: 0.005 },
  { key: 'noise1', label: 'Noise 1 %', noise: 0.01 },
  { key: 'noise2', label: 'Noise 2 %', noise: 0.02 },
  { key: 'outer2', label: 'Only the last 2 whorls, noise 0.5 %', noise: 0.005, whorls: 2 },
  { key: 'offset', label: 'Cut 3 % of the shell away from the axis, noise 0.5 %', noise: 0.005, offset: 0.03 },
];

/** A traced section: the outlines in a random position, orientation and scale, with noise. */
function traced(p, c, seed) {
  const rand = rng(seed);
  const gauss = () => Math.sqrt(-2 * Math.log(rand() + 1e-12)) * Math.cos(2 * Math.PI * rand());
  const pts = axialSection(p, { offset: c.offset ?? 0, whorls: c.whorls });
  const n = pts.length / 2;
  let size = 0;
  for (let i = 0; i < n; i++) size = Math.max(size, Math.hypot(pts[2 * i], pts[2 * i + 1]));
  const a = 2 * Math.PI * rand(),
    k = 10 + 90 * rand(),
    t = [100 * rand(), 100 * rand()];
  const out = new Float64Array(2 * n);
  for (let i = 0; i < n; i++) {
    const u = pts[2 * i] + (c.noise ?? 0) * size * gauss(),
      v = pts[2 * i + 1] + (c.noise ?? 0) * size * gauss();
    out[2 * i] = k * (Math.cos(a) * u - Math.sin(a) * v) + t[0];
    out[2 * i + 1] = k * (Math.sin(a) * u + Math.cos(a) * v) + t[1];
  }
  return out;
}

const rows = [];
for (const c of CONDITIONS.filter((c) => !only || only.includes(c.key))) {
  for (const [key, p] of SHELLS)
    for (let seed = 1; seed <= SEEDS; seed++) {
      const t0 = Date.now();
      const f = fitAxialSection(traced(p, c, 1000 * seed + key.length));
      const row = {
        condition: c.key,
        shell: key,
        seed,
        W: f.W,
        D: f.D,
        S: f.S,
        T: f.T,
        rms: f.rms,
        errW: f.W / p.W - 1,
        errD: f.D - p.D,
        errS: f.S / p.S - 1,
        errT: f.T - p.T,
        seconds: (Date.now() - t0) / 1000,
      };
      rows.push(row);
      console.error(
        `${c.key} ${key} ${seed}: W ${f.W.toFixed(3)} (${p.W}) D ${f.D.toFixed(3)} (${p.D}) S ${f.S.toFixed(3)} (${p.S}) T ${f.T.toFixed(2)} (${p.T})  ${row.seconds.toFixed(0)} s`,
      );
    }
}
if (!only) writeFileSync(new URL('section-error.json', import.meta.url), JSON.stringify({ seeds: SEEDS, rows }, null, 1) + '\n');

// Median and 90th percentile of the absolute errors, by condition
const pct = (v) => `${(100 * v).toFixed(1)} %`;
const fmt = (vals, f) => `${f(quantile(vals, 0.5))} / ${f(quantile(vals, 0.9))}`;
const table = [
  '| Section | W | D | S | T | Fits off by more than 10 % in W |',
  '|---|---|---|---|---|---|',
  ...CONDITIONS.filter((c) => !only || only.includes(c.key)).map((c) => {
    const r = rows.filter((x) => x.condition === c.key);
    const abs = (k) => r.map((x) => Math.abs(x[k]));
    return `| ${c.label} | ${fmt(abs('errW'), pct)} | ${fmt(abs('errD'), (v) => v.toFixed(3))} | ${fmt(abs('errS'), pct)} | ${fmt(
      abs('errT'),
      (v) => v.toFixed(2),
    )} | ${r.filter((x) => Math.abs(x.errW) > 0.1).length} of ${r.length} |`;
  }),
];
console.log(table.join('\n'));
