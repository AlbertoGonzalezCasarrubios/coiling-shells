// The inverse problem (js/model/inverse.js) on shells of known parameters, built by
// raup.js: Raup's parameters measured on the surface a scanner sees from outside
// (with noise, ornament or a broken apex; the method of tools/validation/ and
// docs/VALIDATION.md, Section 3) and on the outlines of an axial section (Section 4).
// The real scans are not needed: this runs on every push.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildShell } from '../js/model/raup.js';
import { samplePoints } from '../tools/validation/lib/mesh.mjs';
import { axialSection, fitAxialSection, fitPointCloud, fitRaupSurface, fitSpiralMotion } from '../js/model/inverse.js';
import { rng } from '../js/model/numeric.js';

/** Points of a shell that a scanner would see: the front-most ones from 26 directions. */
function exterior(points, normals, res = 140) {
  const n = points.length / 3,
    keep = new Uint8Array(n);
  let ext = 0;
  for (const v of points) ext = Math.max(ext, Math.abs(v));
  for (const a of [-1, 0, 1])
    for (const b of [-1, 0, 1])
      for (const c of [-1, 0, 1]) {
        if (!a && !b && !c) continue;
        const d = [a, b, c].map((v) => v / Math.hypot(a, b, c));
        const ref = Math.abs(d[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
        const u0 = [d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]];
        const u = u0.map((v) => v / Math.hypot(...u0));
        const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
        const cell = (i) => {
          const p = [points[3 * i], points[3 * i + 1], points[3 * i + 2]];
          const x = Math.floor(((p[0] * u[0] + p[1] * u[1] + p[2] * u[2]) / ext) * (res / 2.2) + res / 2);
          const y = Math.floor(((p[0] * w[0] + p[1] * w[1] + p[2] * w[2]) / ext) * (res / 2.2) + res / 2);
          return [y * res + x, p[0] * d[0] + p[1] * d[1] + p[2] * d[2]];
        };
        const zb = new Float64Array(res * res).fill(-Infinity);
        for (let i = 0; i < n; i++) {
          const [c0, z] = cell(i);
          if (z > zb[c0]) zb[c0] = z;
        }
        for (let i = 0; i < n; i++) {
          const [c0, z] = cell(i);
          if (z > zb[c0] - ext * 0.01) keep[i] = 1;
        }
      }
  const ids = [...keep.keys()].filter((i) => keep[i]);
  const pick = (A) => {
    const out = new Float64Array(ids.length * 3);
    ids.forEach((i, j) => out.set(A.subarray(3 * i, 3 * i + 3), 3 * j));
    return out;
  };
  return { points: pick(points), normals: pick(normals) };
}

/** A scan of a shell of known shape: exterior points, every n-th kept, with noise along the normals. */
function scan(p, { count = 2500, noise = 0, fromWhorl = 0, seed = 1 } = {}) {
  const s = buildShell({ grow: 1, segPhi: 48, segPerTurn: 96, spiralLines: 0, ringsPerTurn: 0, size: 4, mirror: false, ...p });
  const all = samplePoints({ positions: s.positions, indices: s.indices }, 30000, seed);
  const ex = exterior(all.points, all.normals);
  const n = ex.points.length / 3;
  const rand = rng(seed + 1);
  const gauss = () => Math.sqrt(-2 * Math.log(rand() + 1e-12)) * Math.cos(2 * Math.PI * rand());
  const ids = [];
  // A broken apex: the points closest to the apex are lost (the apex of buildShell's
  // mesh is its first vertex, at the start of growth)
  const apex = [s.positions[0], s.positions[1], s.positions[2]];
  const dist = (i) => Math.hypot(ex.points[3 * i] - apex[0], ex.points[3 * i + 1] - apex[1], ex.points[3 * i + 2] - apex[2]);
  const far = Math.max(...Array.from({ length: n }, (_, i) => dist(i)));
  for (let i = 0; i < n; i++) if (dist(i) > far * p.W ** -(p.turns - fromWhorl)) ids.push(i);
  const step = Math.max(1, Math.floor(ids.length / count));
  const kept = ids.filter((_, j) => j % step === 0);
  const points = new Float64Array(kept.length * 3),
    normals = new Float64Array(kept.length * 3);
  kept.forEach((i, j) => {
    const e = noise * gauss() * 4;
    for (let k = 0; k < 3; k++) {
      points[3 * j + k] = ex.points[3 * i + k] + e * ex.normals[3 * i + k];
      normals[3 * j + k] = ex.normals[3 * i + k];
    }
  });
  return { points, normals };
}

function measure(p, opts) {
  const { points, normals } = scan(p, opts);
  return fitPointCloud(points, normals, { maxEval: 2500 });
}

function close(m, p, tol, label) {
  assert.ok(Math.abs(m.W / p.W - 1) < tol.W, `${label}: W ${m.W} for ${p.W}`);
  assert.ok(Math.abs(m.D - p.D) < tol.D, `${label}: D ${m.D} for ${p.D}`);
  assert.ok(Math.abs(m.T - p.T) < tol.T * Math.max(1, p.T), `${label}: T ${m.T} for ${p.T}`);
  assert.ok(Math.abs(m.S / p.S - 1) < tol.S, `${label}: S ${m.S} for ${p.S}`);
  if (p.T > 0.5) assert.equal(m.hand, p.hand, `${label}: coiling direction`);
}

// The coverage run (npm run coverage) leaves these fits out: instrumented, they take
// about ten minutes; they run in every other test run
const SKIP = process.env.SKIP_INVERSE ? 'left out of the coverage run (SKIP_INVERSE)' : false;

const SHELLS = {
  nautilus: { W: 3.13, D: 0.08, T: 0, S: 1.14, turns: 4, hand: 1 },
  snail: { W: 2.4, D: 0.08, T: 1.6, S: 1, turns: 4.5, hand: 1 },
  spire: { W: 1.3, D: 0.1, T: 6.5, S: 1, turns: 10, hand: 1 },
  sinistral: { W: 1.8, D: 0.2, T: 3, S: 1.3, turns: 5, hand: -1 },
  // A tall spire of many whorls
  tower: { W: 1.15, D: 0.1, T: 8, S: 1, turns: 18, hand: 1 },
};

test('the surface seen from outside gives back W, D, T and S and the coiling direction', { skip: SKIP }, () => {
  for (const [label, p] of Object.entries(SHELLS)) close(measure(p), p, { W: 0.01, D: 0.01, T: 0.01, S: 0.01 }, label);
});

test('with scanner noise (1 % of the size) and a broken apex the parameters stay close', { skip: SKIP }, () => {
  for (const [label, p] of Object.entries(SHELLS))
    // On a tall spire each whorl shows only a narrow band between its sutures, so S is
    // poorly determined (docs/VALIDATION.md, Section 3): it is not checked there
    close(
      measure(p, { noise: 0.01, fromWhorl: 1.5, seed: 3 }),
      p,
      { W: 0.03, D: 0.03, T: 0.03, S: label === 'tower' ? Infinity : 0.05 },
      label,
    );
});

test('ribs and cords on the surface do not shift the parameters much', { skip: SKIP }, () => {
  const p = { ...SHELLS.snail, ribN: 20, ribH: 0.08, ribW: 0.3, cordN: 8, cordH: 0.05, cordW: 0.4 };
  close(measure(p, { seed: 5 }), p, { W: 0.03, D: 0.05, T: 0.05, S: 0.1 }, 'ornamented snail');
});

test('resampling from a given motion and ellipse gives back the same shell', { skip: SKIP }, () => {
  const p = SHELLS.snail;
  const { points, normals } = scan(p, { seed: 7 });
  const full = fitPointCloud(points, normals, { maxEval: 2500 });
  // Every other point, started from the full fit, as the bootstrap of tools/validation does
  const half = Uint32Array.from({ length: Math.floor(points.length / 6) }, (_, i) => 2 * i);
  const pick = (A) => Float64Array.from([...half].flatMap((i) => [A[3 * i], A[3 * i + 1], A[3 * i + 2]]));
  const motion = fitSpiralMotion(points, normals, half, full);
  const again = fitRaupSurface(pick(points), motion, { maxEval: 1500, start: full.x });
  close(again, p, { W: 0.01, D: 0.01, T: 0.01, S: 0.01 }, 'resampled');
  assert.ok(motion.consensus > 0.9);
});

/** An axial section traced on a photograph: in any position, orientation and scale, with noise. */
function traced(p, { noise = 0, seed = 1, ...opts } = {}) {
  const rand = rng(seed);
  const gauss = () => Math.sqrt(-2 * Math.log(rand() + 1e-12)) * Math.cos(2 * Math.PI * rand());
  const pts = axialSection(p, { samples: 100, ...opts });
  const a = 2 * Math.PI * rand(),
    k = 10 + 90 * rand();
  return pts.map((_, i) => {
    const j = i - (i % 2);
    const u = pts[j] + noise * gauss(),
      v = pts[j + 1] + noise * gauss();
    return k * (i % 2 ? Math.sin(a) * u + Math.cos(a) * v : Math.cos(a) * u - Math.sin(a) * v) + 50;
  });
}

function closeSection(m, p, tol, label) {
  assert.ok(Math.abs(m.W / p.W - 1) < tol, `${label}: W ${m.W} for ${p.W}`);
  assert.ok(Math.abs(m.D - p.D) < tol, `${label}: D ${m.D} for ${p.D}`);
  assert.ok(Math.abs(m.S / p.S - 1) < tol, `${label}: S ${m.S} for ${p.S}`);
  assert.ok(Math.abs(m.T - p.T) < tol * Math.max(1, p.T), `${label}: T ${m.T} for ${p.T}`);
}

test('the outlines of an axial section give back W, D, T and S', { skip: SKIP }, () => {
  for (const label of ['nautilus', 'snail', 'spire']) {
    const p = SHELLS[label];
    const m = fitAxialSection(traced(p, { seed: label.length }));
    closeSection(m, p, 0.01, label);
    assert.ok(m.rms < 0.002 && m.inliers > 0.99, `${label}: rms ${m.rms}`);
  }
});

test('a section with tracing noise, cut beside the axis or without its first whorls stays close', { skip: SKIP }, () => {
  // Noise of 0.5 % of the size and a cut 3 % of the shell away from the axis
  closeSection(fitAxialSection(traced(SHELLS.snail, { noise: 0.005, offset: 0.03, seed: 2 })), SHELLS.snail, 0.03, 'snail');
  // Only the last two whorls
  closeSection(fitAxialSection(traced(SHELLS.snail, { whorls: 2, seed: 3 })), SHELLS.snail, 0.02, 'snail, two whorls');
});

test('on a section the whorl overlapped by the next one loses the part inside it', { skip: SKIP }, () => {
  // Below the contact curve (D < 1/W) each whorl rests on the one before; above it they are whole
  const overlapping = axialSection({ W: 2, D: 0.2, T: 0, S: 1, turns: 4 }, { samples: 100 });
  const apart = axialSection({ W: 2, D: 0.6, T: 0, S: 1, turns: 4 }, { samples: 100 });
  assert.ok(overlapping.length < apart.length);
  // The last whorl, with its outer edge at u = 1 on the side u > 0
  let far = 0;
  for (let i = 0; i < apart.length; i += 2) far = Math.max(far, apart[i]);
  assert.ok(Math.abs(far - 1) < 1e-9);
});
