// Property-based tests (fast-check): statements that must hold for every valid
// input, checked on many random ones, rather than on a few chosen examples. A
// failure prints the smallest input found that breaks the statement; the seed is
// fixed so that every run checks the same inputs (FC_SEED=… tries others).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { buildShell, unrolledProportions } from '../js/model/raup.js';
import { contactD, inRegion, MORPHO_REGIONS, regionsAt } from '../js/model/morphospace.js';
import { bump, cone, growthFactor, hasOrnament, ornamentResolution, ORNAMENT_DEFAULTS } from '../js/model/ornament.js';
import { criticalWaves, cordAmplitude, firstMode, lambdaForWaves, loadRatio, unstableBand } from '../js/model/mechanics.js';
import { rng32, simulatePattern, timeStep } from '../js/model/meinhardt.js';
import { nelderMead, quantile, solve, symEigen } from '../js/model/numeric.js';
import { axialSection, toHalfPlane } from '../js/model/inverse.js';
import { buildPrintMesh, checkClosed, signedVolume } from '../js/export/export3d.js';
import { fitFrame, plateLayout, slugify } from '../js/export/imagefile.js';

const SEED = Number(process.env.FC_SEED ?? 20261203);
// Mutation testing (config/stryker.config.mjs) leaves out the two slow properties
const QUICK = process.env.PROPERTIES_QUICK === '1';
const check = (prop, numRuns = 100) => fc.assert(prop, { seed: SEED, numRuns });
const num = (min, max) => fc.double({ min, max, noNaN: true, noDefaultInfinity: true });

/** Raup's parameters over the ranges of the sliders. */
const shape = fc.record({
  W: num(1.05, 1e4),
  D: num(0, 0.95),
  T: num(0, 10),
  S: num(0.2, 5),
  turns: num(0.5, 8),
  hand: fc.constantFrom(1, -1),
  mirror: fc.boolean(),
});
const draw = { grow: 1, segPerTurn: 24, segPhi: 12, spiralLines: 4, ringsPerTurn: 2, size: 4 };

// ---------------------------------------------------------------------------
// Shell geometry (raup.js)
// ---------------------------------------------------------------------------

test('every shell is a finite mesh of the requested size, with valid triangles', () => {
  check(
    fc.property(shape, (p) => {
      const s = buildShell({ ...p, ...draw });
      const n = s.positions.length / 3;
      assert.ok(s.positions.every(Number.isFinite));
      for (const i of s.indices) assert.ok(i < n);
      for (const i of s.lineIndices) assert.ok(i < n);
      let lo = [Infinity, Infinity, Infinity],
        hi = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < n; i++)
        for (let k = 0; k < 3; k++) {
          lo[k] = Math.min(lo[k], s.positions[3 * i + k]);
          hi[k] = Math.max(hi[k], s.positions[3 * i + k]);
        }
      assert.ok(Math.abs(Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) - 4) < 1e-3);
    }),
  );
});

test('a sinistral shell is the mirror image of the dextral one', () => {
  check(
    fc.property(shape, (p) => {
      const a = buildShell({ ...p, ...draw, mirror: false, hand: 1 });
      const b = buildShell({ ...p, ...draw, mirror: false, hand: -1 });
      assert.equal(a.positions.length, b.positions.length);
      for (let i = 0; i < a.positions.length; i += 3) {
        assert.ok(Math.abs(a.positions[i] - b.positions[i]) < 1e-4);
        assert.ok(Math.abs(a.positions[i + 1] - b.positions[i + 1]) < 1e-4);
        assert.ok(Math.abs(a.positions[i + 2] + b.positions[i + 2]) < 1e-4);
      }
    }),
    50,
  );
});

test('the faces of the shell point out of the tube, for either coiling direction and for both valves', () => {
  check(
    fc.property(shape, (p) => {
      // Rings close together, so that the centre between two of them is that of the triangle
      const s = buildShell({ ...p, ...draw, turns: Math.min(p.turns, 3), segPerTurn: 360, spiralLines: 0, ringsPerTurn: 0 });
      const P = s.positions,
        I = s.indices,
        cols = s.grid.cols;
      const at = (v, k) => P[3 * v + k];
      let out = 0,
        faces = 0;
      for (let t = 0; t < I.length; t += 3) {
        const [a, b, c] = [I[t], I[t + 1], I[t + 2]];
        const u = [0, 1, 2].map((k) => at(b, k) - at(a, k)),
          w = [0, 1, 2].map((k) => at(c, k) - at(a, k));
        const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
        // The centre of the tube between the two rings the triangle joins: the mean of
        // their vertices (they are spaced evenly in φ around the ellipse)
        const copy = Math.floor(Math.min(a, b, c) / s.grid.count) * s.grid.count;
        const ring = copy + Math.floor((Math.min(a, b, c) - copy) / cols) * cols;
        const centre = [0, 1, 2].map((k) => {
          let m = 0;
          for (let j = 0; j < cols - 1; j++) m += at(ring + j, k) + at(ring + cols + j, k);
          return m / (2 * (cols - 1));
        });
        const d = [0, 1, 2].map((k) => (at(a, k) + at(b, k) + at(c, k)) / 3 - centre[k]);
        // Triangles of no area (where the generating curve touches the axis, D = 0) have no side
        if (Math.hypot(...n) < 1e-9) continue;
        faces++;
        if (n[0] * d[0] + n[1] * d[1] + n[2] * d[2] > 0) out++;
      }
      // A reversed winding would turn all of them, or half; along the axis (D = 0) a few
      // slivers have no clear side
      assert.ok(out / faces > 0.9, `${out} of ${faces} faces point outwards`);
    }),
    50,
  );
});

test('the proportions of the unrolled surface are the length of the spiral over the perimeter of the aperture', () => {
  check(
    fc.property(num(1.05, 1e3), num(0, 0.95), num(0, 10), num(0.2, 5), num(0.5, 8), (W, D, T, S, turns) => {
      const u = unrolledProportions({ W, D, T, S, turns });
      const a = (1 - D) / 2,
        b = S * a,
        rc = (1 + D) / 2,
        k = Math.log(W) / (2 * Math.PI);
      // Perimeter of the aperture and length of the path of its centre over the last whorl, summed numerically
      let per = 0,
        path = 0;
      const n = 20000;
      for (let i = 0; i < n; i++) {
        const [t0, t1] = [(2 * Math.PI * i) / n, (2 * Math.PI * (i + 1)) / n];
        per += Math.hypot(a * (Math.cos(t1) - Math.cos(t0)), b * (Math.sin(t1) - Math.sin(t0)));
        const c = (t) => {
          const g = Math.exp(k * (t - 2 * Math.PI));
          return [g * rc * Math.cos(t), g * rc * Math.sin(t), -g * T * rc];
        };
        const [p0, p1] = [c(t0), c(t1)];
        path += Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
      }
      assert.ok(Math.abs(u.whorl / (path / per) - 1) < 1e-3, `whorl ${u.whorl} for ${path / per}`);
      assert.ok(Math.abs(u.k - k) < 1e-12 && Math.abs(u.g0 - W ** -turns) < 1e-12 * Math.max(1, u.g0));
      // The whole surface: every whorl, each 1/W of the next
      assert.ok(Math.abs(u.aspect - (u.whorl * (1 - u.g0)) / (1 - 1 / W)) < 1e-9 * u.aspect);
    }),
  );
});

// ---------------------------------------------------------------------------
// Morphospace
// ---------------------------------------------------------------------------

test('the contact curve is D = 1/W, and the regions found are the regions that contain the point', () => {
  check(
    fc.property(num(1.001, 1e4), num(-0.6, 1), (W, D) => {
      assert.ok(Math.abs(contactD(W) * W - 1) < 1e-12);
      const keys = regionsAt(W, D);
      for (const r of MORPHO_REGIONS) assert.equal(keys.includes(r.key), inRegion(r, W, D));
    }),
  );
});

// ---------------------------------------------------------------------------
// Ornament and mechanics
// ---------------------------------------------------------------------------

test('the profiles of the ornament stay between 0 and their height', () => {
  check(
    fc.property(num(-50, 50), num(0, 1), num(-0.9, 0.9), num(0, 3), num(-2, 2), num(0, 1), (t, w, skew, r, c, s) => {
      const b = bump(t, w, skew);
      assert.ok(b >= 0 && b <= 1);
      assert.ok(Math.abs(bump(t + 1, w, skew) - b) < 1e-9, 'periodic');
      assert.ok(cone(r) >= 0 && cone(r) <= 1);
      const g = growthFactor(c, s);
      assert.ok(g >= 0 && g <= 2);
    }),
  );
  assert.equal(hasOrnament(ORNAMENT_DEFAULTS), false);
});

test('the relief is drawn with about six segments across each rib, cord and spine', () => {
  const relief = fc.record({
    ribN: fc.integer({ min: 0, max: 60 }),
    ribH: num(0, 0.3),
    ribW: num(0.05, 1),
    ribSkew: num(-0.8, 0.8),
    cordN: fc.integer({ min: 0, max: 40 }),
    cordH: num(0, 0.3),
    cordW: num(0.05, 1),
    spineN: fc.integer({ min: 0, max: 30 }),
    spineH: num(0, 1),
    spineW: num(0.05, 1),
    keelH: num(0, 0.3),
    keelW: num(0.005, 0.3),
  });
  check(
    fc.property(relief, (o) => {
      const r = ornamentResolution(o);
      if (!hasOrnament({ ...ORNAMENT_DEFAULTS, ...o })) return assert.deepEqual(r, { perTurn: 0, phi: 0 });
      assert.ok(Number.isInteger(r.perTurn) && r.phi % 4 === 0);
      if (o.ribN > 0 && o.ribH > 0) assert.ok(r.perTurn >= (6 * o.ribN) / Math.max(o.ribW * (1 - Math.abs(o.ribSkew)), 0.15) - 1e-9);
      if (o.spineN > 0 && o.spineH > 0)
        assert.ok(r.perTurn >= (6 * o.spineN) / Math.max(o.spineW, 0.1) - 1e-9 && r.phi >= 48 / Math.max(o.spineW, 0.1) - 1e-9);
      if (o.cordN > 0 && o.cordH > 0) assert.ok(r.phi >= (6 * o.cordN) / Math.max(o.cordW, 0.25) - 1e-9);
      if (o.keelH > 0) assert.ok(r.phi >= 6 / Math.max(o.keelW, 0.02) - 1e-9);
      // No more than needed: the largest of these, rounded up
      const need = Math.max(
        o.ribN > 0 && o.ribH > 0 ? (6 * o.ribN) / Math.max(o.ribW * (1 - Math.abs(o.ribSkew)), 0.15) : 0,
        o.spineN > 0 && o.spineH > 0 ? (6 * o.spineN) / Math.max(o.spineW, 0.1) : 0,
      );
      assert.equal(r.perTurn, Math.ceil(need));
    }),
  );
});

test('buckling: the critical number of waves, its load and the first mode agree', () => {
  check(
    fc.property(num(1e2, 1e9), num(0, 5), (lambda, eta) => {
      const c = criticalWaves(lambda);
      assert.ok(Math.abs(lambdaForWaves(c) / lambda - 1) < 1e-9);
      assert.ok(Math.abs(loadRatio(c, lambda) - 1) < 1e-9, 'the critical load is the lowest');
      const n = firstMode(lambda);
      for (const m of [n - 1, n + 1]) if (m >= 2) assert.ok(loadRatio(n, lambda) <= loadRatio(m, lambda) + 1e-12);
      const band = unstableBand(lambda, eta);
      if (eta <= 1) assert.equal(band, null);
      else assert.ok(band.from <= c && c <= band.to && Math.abs(loadRatio(band.to, lambda) - eta) < 1e-6 * eta);
      assert.ok(cordAmplitude(eta) >= 0 && cordAmplitude(eta) <= 0.35);
    }),
  );
});

// ---------------------------------------------------------------------------
// Pigmentation
// ---------------------------------------------------------------------------

test('the random generator is repeatable and in [0, 1); the time step respects the stability bound', () => {
  check(
    fc.property(
      fc.integer({ min: 0, max: 2 ** 32 - 1 }),
      num(0, 1),
      num(0, 1),
      num(0, 1),
      num(0, 1),
      num(0, 3),
      (seed, Da, D2, ra, r2, grad) => {
        const a = rng32(seed),
          b = rng32(seed);
        for (let i = 0; i < 5; i++) {
          const x = a();
          assert.equal(x, b());
          assert.ok(x >= 0 && x < 1);
        }
        const dt = timeStep({ Da, D2, ra, r2, grad });
        assert.ok(dt > 0 && dt <= 0.5);
        assert.ok(dt * Math.max(Da, D2) <= 0.4 + 1e-12);
        assert.ok(dt * Math.max(ra, r2) * (1 + grad) <= 0.4 + 1e-12);
      },
    ),
  );
});

test('a simulated pattern is finite and normalised, whatever the constants', { skip: QUICK }, () => {
  const pattern = fc.record({
    model: fc.constantFrom('AI', 'AS'),
    Da: num(0.001, 0.3),
    D2: num(0, 0.5),
    ra: num(0.005, 0.2),
    r2: num(0, 0.2),
    kappa: num(0, 3),
    ba: num(0, 0.1),
    b2: num(0, 0.1),
    noise: num(0, 1),
    globalCtl: num(0, 0.2),
    grad: num(0, 2),
    T: num(50, 3000),
    seed: fc.integer({ min: 1, max: 1e6 }),
    insertion: fc.boolean(),
  });
  check(
    fc.property(pattern, (p) => {
      const r = simulatePattern(p, { W: 2, turns: 3, rows: 24, width: 32, nMax: 40 });
      assert.equal(r.values.length, 24 * 32);
      assert.ok(r.values.every((v) => Number.isFinite(v) && v >= 0 && v <= 1));
      assert.ok(r.second.every(Number.isFinite));
      assert.ok(['pattern', 'uniform', 'extinct'].includes(r.state));
    }),
    60,
  );
});

// ---------------------------------------------------------------------------
// Numerical tools and the inverse problem
// ---------------------------------------------------------------------------

/** A random symmetric 4 × 4 matrix. */
const sym4 = fc.array(num(-5, 5), { minLength: 10, maxLength: 10 }).map((v) => {
  const M = [0, 1, 2, 3].map(() => [0, 0, 0, 0]);
  let k = 0;
  for (let i = 0; i < 4; i++) for (let j = i; j < 4; j++) M[i][j] = M[j][i] = v[k++];
  return M;
});

test('eigenvectors, linear solves and quantiles are right', () => {
  check(
    fc.property(sym4, fc.array(num(-5, 5), { minLength: 4, maxLength: 4 }), (M, x) => {
      const { values, vectors } = symEigen(M);
      for (let k = 0; k < 4; k++) {
        const v = vectors[k];
        for (let i = 0; i < 4; i++) assert.ok(Math.abs(M[i].reduce((s, m, j) => s + m * v[j], 0) - values[k] * v[i]) < 1e-8);
        if (k) assert.ok(values[k] >= values[k - 1]);
      }
      // A well-conditioned matrix (diagonally dominant) and its solve
      const A = M.map((row, i) => row.map((m, j) => (i === j ? 30 + Math.abs(m) : m)));
      const b = A.map((row) => row.reduce((s, m, j) => s + m * x[j], 0));
      solve(A, b).forEach((v, i) => assert.ok(Math.abs(v - x[i]) < 1e-9));
      // Quantiles: the sorted values at k / (n − 1), linear in between
      const sorted = [...x].sort((p, q) => p - q);
      sorted.forEach((v, k) => assert.ok(Math.abs(quantile(x, k / 3) - v) < 1e-12));
      assert.ok(Math.abs(quantile(x, 1 / 6) - (sorted[0] + sorted[1]) / 2) < 1e-12);
    }),
  );
});

test('Nelder–Mead finds the minimum of a quadratic bowl', () => {
  check(
    fc.property(fc.array(num(-3, 3), { minLength: 3, maxLength: 3 }), fc.array(num(0.5, 5), { minLength: 3, maxLength: 3 }), (c, w) => {
      const f = (x) => x.reduce((s, v, i) => s + w[i] * (v - c[i]) ** 2, 0);
      const { x } = nelderMead(f, [0, 0, 0], [1, 1, 1], { maxEval: 4000 });
      x.forEach((v, i) => assert.ok(Math.abs(v - c[i]) < 1e-3));
    }),
  );
});

test('a turn about the axis with its growth takes a point to the same place of the half-plane, or one whorl away', () => {
  check(
    fc.property(num(1.05, 20), num(0.1, 1), num(-1, 1), num(0, 2 * Math.PI - 0.01), (W, r, h, theta) => {
      const motion = { axis: [0, 0, 1], apex: [0, 0, 0], W };
      const g = W ** (theta / (2 * Math.PI));
      const p = Float64Array.of(r, 0, h, g * r * Math.cos(theta), g * r * Math.sin(theta), g * h);
      const m = toHalfPlane(p, motion);
      // The same point of the generating curve, on the same whorl or (across the azimuth
      // where the half-plane starts) on the next: a whole power of W apart
      const k = Math.log(m.r[1] / m.r[0]) / Math.log(W);
      assert.ok(Math.abs(k - Math.round(k)) < 1e-9 && Math.abs(Math.round(k)) <= 1);
      assert.ok(Math.abs(m.h[1] / m.r[1] - m.h[0] / m.r[0]) < 1e-9);
    }),
  );
});

test('an axial section has its largest whorl at u = 1 and lies within the shell', () => {
  check(
    fc.property(num(1.2, 10), num(0, 0.9), num(0, 8), num(0.3, 3), num(1, 6), (W, D, T, S, turns) => {
      const pts = axialSection({ W, D, T, S, turns }, { samples: 40 });
      let far = -Infinity;
      for (let i = 0; i < pts.length; i += 2) {
        far = Math.max(far, pts[i]);
        assert.ok(Math.abs(pts[i]) <= 1 + 1e-9);
      }
      assert.ok(Math.abs(far - 1) < 1e-9);
    }),
  );
});

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

test('every printable solid is closed, faces outwards and has the requested size', { skip: QUICK }, () => {
  const printable = fc.record({
    W: num(1.3, 1000),
    D: num(0, 0.6),
    T: num(0, 6),
    S: num(0.5, 2),
    turns: num(1, 5),
    hand: fc.constantFrom(1, -1),
    mirror: fc.constant(false),
  });
  check(
    fc.property(printable, num(30, 150), num(0.8, 3), (p, size, wall) => {
      const mesh = buildPrintMesh(p, { size, wall });
      assert.equal(checkClosed(mesh), 0);
      assert.ok(signedVolume(mesh) > 0);
      assert.ok(Math.abs(Math.max(...mesh.dims) - size) < 1e-3);
    }),
    15,
  );
});

test('image framing keeps the view, plates fit the image, and file names are safe', () => {
  check(
    fc.property(
      num(10, 120),
      num(0.2, 5),
      num(0.2, 5),
      fc.integer({ min: 200, max: 8192 }),
      fc.integer({ min: 200, max: 8192 }),
      fc.string(),
      (fov, aspect, out, W, H, name) => {
        const f = fitFrame(fov, aspect, out);
        assert.ok(f.fov >= fov - 1e-9 && f.fov < 180 && f.scale > 0 && f.scale <= 1 + 1e-12);
        const L = plateLayout(W, H);
        assert.ok(L.x0 >= 0 && L.y0 >= 0);
        assert.ok(L.cols * L.tile <= W && L.rows * (L.tile + Math.round(L.tile * 0.1)) <= H);
        const s = slugify(name);
        assert.match(s, /^([A-Za-z0-9]([A-Za-z0-9._-]*[A-Za-z0-9])?)?$/);
        assert.ok(s.length <= 80);
      },
    ),
  );
});
