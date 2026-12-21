// Draws the figures of the method of docs/VALIDATION.md (Section 3) from two real
// scans, by running the measurement of measure.mjs step by step with its seeds, so
// that every value drawn is the one in results.json:
//
//   docs/images/validation-method.png       steps 2, 3 and 6 on both shells
//   docs/images/validation-uncertainty.png  step 4: sectors, resamples, halves
//   docs/images/validation-venter.png       step 5: W from the venter
//   docs/images/validation-scan-model.png   step 6: the scan and Raup's shell
//
//   node tools/validation/method-figures.mjs   (needs the meshes in other/mallas/)
//
// The drawing runs in a browser page (Playwright, lib/figure-page.js).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { readGlb, samplePoints } from './lib/mesh.mjs';
import { boxiness, components, flatFace, sizeOf, subMesh } from './lib/prepare.mjs';
import { SECTORS, remeasure, sectors, venterSpiral } from './lib/steps.mjs';
import { compareWithModel } from './lib/compare.mjs';
import { fitRaupSurface, fitSpiralMotion } from '../../js/model/inverse.js';
import { quantile, rng } from '../../js/model/numeric.js';

const DIR = new URL('../../other/mallas/', import.meta.url);
const IMAGES = new URL('../../docs/images/', import.meta.url);
// The two shells: CC0, one planispiral and one trochospiral
const SHELLS = ['dactylioceras-pri76785', 'trochus-ffish'];
const POINTS = 6000,
  BOOT = 40,
  SEED = 11;

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const round = (v) => Number(v.toPrecision(5));
const arr = (a) => Array.from(a, round);

/** The measurement of the first shell of a scan, as measure.mjs does it, keeping what the figures draw. */
function measure(id) {
  const src = JSON.parse(readFileSync(new URL(`${id}/source.json`, DIR), 'utf8'));
  const scene = readGlb(new URL(`${id}/${src.file}`, DIR));
  const pieces = components(scene);
  const shells = pieces.filter((p) => p.area > 0.15 * pieces[0].area && boxiness(scene, p.keep) < 0.8);
  const mesh = subMesh(scene, shells[0].keep);
  const size = sizeOf(mesh);
  const face = flatFace(mesh, new Uint8Array(mesh.indices.length / 3).fill(1), { rand: rng(SEED) });
  const surface = face
    ? subMesh(
        mesh,
        face.on.map((v) => 1 - v),
      )
    : mesh;
  const { points, normals } = samplePoints(surface, POINTS, SEED);
  const motion = fitSpiralMotion(points, normals);
  const fit = fitRaupSurface(points, motion);
  const n = points.length / 3;

  // Velocity of the motion at each point, the angle of the surface with it and the
  // final weight of Tukey's biweight (as in js/model/inverse.js, without the scaling
  // by the speed, which does not change which points are left out)
  const g = Math.log(motion.W) / (2 * Math.PI);
  const vel = new Float64Array(3 * n),
    weight = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const q = [0, 1, 2].map((k) => points[3 * i + k] - motion.apex[k]);
    const v = cross(motion.axis, q).map((x, k) => x + g * q[k]);
    vel.set(v, 3 * i);
    const angle = Math.abs(dot(v, [normals[3 * i], normals[3 * i + 1], normals[3 * i + 2]])) / (Math.hypot(...v) + 1e-12);
    const z = angle / (3 * motion.residual);
    weight[i] = z < 1 ? (1 - z * z) ** 2 : 0;
  }

  // Bootstrap over sectors and the two halves
  const sec = sectors(points, fit.axis, fit.apex);
  const sector = new Uint8Array(n);
  sec.forEach((ids, s) => ids.forEach((i) => (sector[i] = s)));
  const rand = rng(SEED + 7);
  const runs = [];
  for (let b = 0; b < BOOT; b++) {
    const ids = [];
    for (let s = 0; s < SECTORS; s++) ids.push(...sec[Math.floor(rand() * SECTORS)]);
    try {
      runs.push(remeasure(points, normals, Uint32Array.from(ids.filter((_, j) => j % 2 === 0)), fit));
    } catch {
      /* a degenerate resample: skipped, as in measure.mjs */
    }
  }
  const halves = [0, 1].map((par) => remeasure(points, normals, Uint32Array.from(sec.filter((_, s) => s % 2 === par).flat()), fit));

  // W from the venter (planispiral shells)
  let venter = null;
  if (fit.T < 0.3) {
    const dense = samplePoints(mesh, 40000, SEED + 3).points;
    const near = [];
    for (let i = 0; i < dense.length / 3; i++) {
      const q = [dense[3 * i] - fit.apex[0], dense[3 * i + 1] - fit.apex[1], dense[3 * i + 2] - fit.apex[2]];
      if (Math.abs(dot(q, fit.axis)) < 0.01 * size) near.push(dense[3 * i], dense[3 * i + 1], dense[3 * i + 2]);
    }
    const v = venterSpiral(Float64Array.from(near), fit.axis, fit.apex);
    venter = { ...v, rmax: Array.from(v.rmax) };
  }

  // Raup's shell with the measured values, aligned on the scan
  const apexDist = [];
  for (let i = 0; i < n; i++)
    apexDist.push(Math.hypot(points[3 * i] - fit.apex[0], points[3 * i + 1] - fit.apex[1], points[3 * i + 2] - fit.apex[2]));
  const turns = Math.min(12, Math.max(1, Math.log(quantile(apexDist, 0.99) / quantile(apexDist, 0.01)) / Math.log(fit.W)));
  const cmp = compareWithModel({ points, normals }, fit, turns, size);
  const { R, s, t } = cmp.similarity;
  const P = cmp.shell.positions;
  const modelPositions = [];
  for (let i = 0; i < P.length / 3; i++)
    for (let r = 0; r < 3; r++)
      modelPositions.push(round(s * (R[r][0] * P[3 * i] + R[r][1] * P[3 * i + 1] + R[r][2] * P[3 * i + 2]) + t[r]));

  // The frame of the azimuth (as toHalfPlane), for the views
  const ref = Math.abs(fit.axis[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const c = cross(fit.axis, ref);
  const e1 = c.map((x) => x / Math.hypot(...c));
  const e2 = cross(fit.axis, e1);
  const dense = samplePoints(mesh, 60000, 99);
  console.log(
    `${id}: W ${fit.W.toFixed(3)} [${[0.025, 0.975]
      .map((q) =>
        quantile(
          runs.map((r) => r.W),
          q,
        ).toFixed(2),
      )
      .join('–')}]${venter ? `, venter ${venter.W.toFixed(3)}` : ''}, RMS ${(100 * cmp.scanToModel.rms).toFixed(2)} %`,
  );
  return {
    size,
    fit: { W: fit.W, D: fit.D, T: fit.T, S: fit.S, axis: fit.axis, apex: fit.apex, ellipse: fit.ellipse, frame: { e1, e2 } },
    points: arr(points),
    vel: arr(vel),
    weight: arr(weight),
    sector: Array.from(sector),
    section: { r: arr(fit.section.r), h: arr(fit.section.h) },
    dist: arr(cmp.toModel),
    rms: cmp.scanToModel.rms,
    boot: { runs, halves },
    venter,
    modelMesh: { positions: modelPositions, indices: Array.from(cmp.shell.indices) },
    dense: { points: arr(dense.points), normals: arr(dense.normals) },
  };
}

const data = Object.fromEntries(SHELLS.map((id) => [id, measure(id)]));

const css = `body{margin:0;background:#fff;font-family:-apple-system,"Helvetica Neue",Arial,sans-serif;color:#191919}
.fig{display:inline-flex;flex-direction:column;padding:14px 16px 10px;background:#fff}
.row{display:flex;gap:14px;align-items:flex-start}
.rowlabel{font-size:12.5px;margin:8px 0 6px}
.panel{display:flex;flex-direction:column}
.ttl{font-size:12px;margin-bottom:2px}
.ttl b{font-size:13px;margin-right:4px}
.note{font-size:10.5px;color:#666;margin-top:2px;line-height:1.35}
.legend{font-size:10.5px;color:#666;margin-top:8px;line-height:1.4;width:0;min-width:100%}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 2000, height: 1400 }, deviceScaleFactor: 2 });
await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body></body></html>`);
await page.addScriptTag({ path: fileURLToPath(new URL('lib/figure-page.js', import.meta.url)) });
await page.evaluate((d) => (globalThis.DATA = d), data);
for (const name of ['method', 'uncertainty', 'venter', 'scan-model']) {
  await page.evaluate((n) => globalThis.drawFigure(n), name);
  const file = new URL(`validation-${name}.png`, IMAGES);
  await page.locator('#out').screenshot({ path: fileURLToPath(file) });
  console.log(`✓ docs/images/validation-${name}.png`);
}
await browser.close();
