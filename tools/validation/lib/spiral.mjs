// Raup's parameters measured on the surface of a shell.
//
// 1. Axis, apex and W. A shell that grows logarithmically is unchanged by a spiral
//    similarity: a turn about the coiling axis together with a scaling about the
//    apex. The velocity field of that motion, v(x) = c × x + c̄ + γ x, is tangent
//    to the surface, so the surface normals n satisfy n · v(x) = 0 (Hofer et al.
//    2005, extending Pottmann & Randrup 1998 from helical to spiral surfaces).
//    Minimising Σ (n · v)² with |c| = 1 is a linear eigenvalue
//    problem; iteratively reweighted (Tukey's biweight) to measure angles rather
//    than lengths and to leave out ribs, broken lips and the like. The axis is c, the apex the fixed
//    point v(p) = 0, and one whorl scales the shell by W = e^{2πγ/|c|}.
// 2. D, S and T. Every point is taken to the same half-plane through the axis by
//    undoing its turn and its scaling: all the whorls then lie on one family of
//    curves, each W times the previous one. Raup's generating curve, an ellipse
//    with axes parallel and perpendicular to the axis, is fitted to that family
//    (robust loss, Nelder–Mead). D, S and T follow from the ellipse as Raup
//    defined them (raup.js): D = inner / outer distance from the axis, S = axial /
//    radial semi-axis, T = descent of the centre along the axis per unit of radius.
import { median, nelderMead, solve, symEigen } from './numeric.mjs';

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => Math.hypot(a[0], a[1], a[2]);

/**
 * The spiral similarity that best leaves the surface unchanged.
 * @param {Float64Array} points  x, y, z
 * @param {Float64Array} normals  unit normals
 * @param {Uint32Array | number[]} [subset]  indices of the points to use (default all)
 * @param {{ axis: number[], apex: number[], W: number }} [start]  a motion whose residuals give the first weights
 *   (used when resampling, so that every resample starts from the same solution)
 * @returns {{ axis: number[], apex: number[], W: number, residual: number }}
 */
function fitSpiralMotionOnce(points, normals, subset, start) {
  const ids = subset ?? Uint32Array.from({ length: points.length / 3 }, (_, i) => i);
  const n = ids.length;
  // Centred and scaled coordinates, for a well-conditioned system
  let m = [0, 0, 0];
  for (const i of ids) for (let k = 0; k < 3; k++) m[k] += points[3 * i + k] / n;
  let s2 = 0;
  for (const i of ids) for (let k = 0; k < 3; k++) s2 += (points[3 * i + k] - m[k]) ** 2 / n;
  const sigma = Math.sqrt(s2);
  const F = new Float64Array(n * 7);
  ids.forEach((i, j) => {
    const y = [0, 1, 2].map((k) => (points[3 * i + k] - m[k]) / sigma);
    const nn = [normals[3 * i], normals[3 * i + 1], normals[3 * i + 2]];
    const yn = cross(y, nn);
    F.set([yn[0], yn[1], yn[2], nn[0], nn[1], nn[2], dot(y, nn)], 7 * j);
  });
  const w = new Float64Array(n).fill(1);
  if (start) {
    // First weights from the residual angles of the given motion
    const g = Math.log(start.W) / (2 * Math.PI);
    const ang = new Float64Array(n);
    ids.forEach((i, j) => {
      const q = [0, 1, 2].map((k) => points[3 * i + k] - start.apex[k]);
      const v = cross(start.axis, q).map((x, k) => x + g * q[k]);
      ang[j] = Math.abs(dot(v, [normals[3 * i], normals[3 * i + 1], normals[3 * i + 2]])) / (norm(v) + 1e-12);
    });
    const scale = Math.max(1.4826 * median(ang), 0.01);
    ids.forEach((i, j) => {
      const q = [0, 1, 2].map((k) => (points[3 * i + k] - start.apex[k]) / sigma);
      const z = ang[j] / (3 * scale);
      w[j] = z < 1 ? (1 - z * z) ** 2 / (norm(q) ** 2 + 1e-6) : 0;
    });
  }
  let u = null,
    residual = 0;
  for (let iter = 0; iter < 30; iter++) {
    const M = Array.from({ length: 7 }, () => new Array(7).fill(0));
    for (let j = 0; j < n; j++) {
      const wj = w[j];
      if (!wj) continue;
      for (let a = 0; a < 7; a++) {
        const fa = wj * F[7 * j + a];
        for (let b = a; b < 7; b++) M[a][b] += fa * F[7 * j + b];
      }
    }
    for (let a = 0; a < 7; a++) for (let b = 0; b < a; b++) M[a][b] = M[b][a];
    // Minimise over d = (c̄, γ) for each c, then over c with |c| = 1
    const Mdd = [3, 4, 5, 6].map((a) => [3, 4, 5, 6].map((b) => M[a][b]));
    const MdcCols = [0, 1, 2].map((c) =>
      solve(
        Mdd,
        [3, 4, 5, 6].map((a) => M[a][c]),
      ),
    ); // M_dd⁻¹ M_dc, by columns
    const K = [0, 1, 2].map((a) => [0, 1, 2].map((b) => M[a][b] - [3, 4, 5, 6].reduce((s, d, k) => s + M[a][d] * MdcCols[b][k], 0)));
    const c = symEigen(K).vectors[0];
    const d = [0, 1, 2, 3].map((k) => -(MdcCols[0][k] * c[0] + MdcCols[1][k] * c[1] + MdcCols[2][k] * c[2]));
    const next = [...c, ...d];
    // Angle between the velocity and the tangent plane, and robust weights (Cauchy)
    const ang = new Float64Array(n);
    for (let j = 0; j < n; j++) {
      const i = ids[j];
      const y = [0, 1, 2].map((k) => (points[3 * i + k] - m[k]) / sigma);
      const v = cross(c, y).map((x, k) => x + d[k] + d[3] * y[k]);
      let r = 0;
      for (let a = 0; a < 7; a++) r += F[7 * j + a] * next[a];
      ang[j] = Math.abs(r) / (norm(v) + 1e-12);
    }
    const scale = Math.max(1.4826 * median(ang), 0.01);
    for (let j = 0; j < n; j++) {
      const i = ids[j];
      const y = [0, 1, 2].map((k) => (points[3 * i + k] - m[k]) / sigma);
      const v = cross(c, y).map((x, k) => x + d[k] + d[3] * y[k]);
      // Tukey's biweight, with a tighter cut than usual (3 instead of 4.685): the flanks
      // of ribs tilt the normals along the growth direction and would pull the motion
      // along the ribs, lowering W (tests/measure-mesh.test.mjs)
      const z = ang[j] / (3 * scale);
      w[j] = z < 1 ? (1 - z * z) ** 2 / (norm(v) ** 2 + 1e-6) : 0;
    }
    const change = u ? 1 - Math.abs(dot(u.slice(0, 3), c)) : 1;
    u = next;
    residual = scale;
    if (iter > 3 && change < 1e-10) break;
  }
  let c = u.slice(0, 3),
    cb = u.slice(3, 6),
    g = u[6];
  if (g < 0) [c, cb, g] = [c.map((x) => -x), cb.map((x) => -x), -g]; // growth along +c
  // Apex: v(p) = c × p + c̄ + γ p = 0
  const A = [
    [g, -c[2], c[1]],
    [c[2], g, -c[0]],
    [-c[1], c[0], g],
  ];
  const p = solve(
    A,
    cb.map((x) => -x),
  );
  return {
    axis: c.map((x) => x / norm(c)),
    apex: p.map((x, k) => m[k] + sigma * x),
    W: Math.exp((2 * Math.PI * g) / norm(c)),
    residual,
  };
}

/** Angles between the surface and the velocity of a motion, at the given points. */
function motionAngles(points, normals, ids, { axis, apex, W }) {
  const g = Math.log(W) / (2 * Math.PI);
  return Float64Array.from(ids, (i) => {
    const q = [0, 1, 2].map((k) => points[3 * i + k] - apex[k]);
    const v = cross(axis, q).map((x, k) => x + g * q[k]);
    return Math.abs(dot(v, [normals[3 * i], normals[3 * i + 1], normals[3 * i + 2]])) / (norm(v) + 1e-12);
  });
}

/**
 * The spiral similarity that best leaves the surface unchanged. The reweighted fit
 * can settle on different solutions depending on where it starts (a sectioned shell,
 * the inside of the body chamber, a valve), so it is started from the plain least
 * squares solution and from motions about each main axis of the points with several
 * values of W, and the solution that explains most points (angle below 3°) is kept.
 * With `start` it runs once from that motion (resampling).
 * @param {Float64Array} points  x, y, z
 * @param {Float64Array} normals  unit normals
 * @param {Uint32Array | number[]} [subset]  indices of the points to use (default all)
 * @param {{ axis: number[], apex: number[], W: number }} [start]
 * @returns {{ axis: number[], apex: number[], W: number, residual: number, consensus: number }}
 */
export function fitSpiralMotion(points, normals, subset, start) {
  const ids = subset ?? Uint32Array.from({ length: points.length / 3 }, (_, i) => i);
  const score = (m) => {
    const ang = motionAngles(points, normals, ids, m);
    let ok = 0;
    for (const a of ang) if (a < 0.05) ok++;
    return ok / ang.length;
  };
  if (start) {
    const m = fitSpiralMotionOnce(points, normals, ids, start);
    return { ...m, consensus: score(m) };
  }
  const n = ids.length;
  const c = [0, 0, 0];
  for (const i of ids) for (let k = 0; k < 3; k++) c[k] += points[3 * i + k] / n;
  const C = [0, 1, 2].map(() => [0, 0, 0]);
  for (const i of ids)
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += ((points[3 * i + a] - c[a]) * (points[3 * i + b] - c[b])) / n;
  const starts = [null];
  for (const axis of symEigen(C).vectors) for (const W of [1.3, 2, 3.5, 30]) starts.push({ axis, apex: c, W });
  let best = null;
  for (const st of starts) {
    let m;
    try {
      m = fitSpiralMotionOnce(points, normals, ids, st ?? undefined);
    } catch {
      continue;
    }
    if (!Number.isFinite(m.W)) continue;
    const consensus = score(m);
    if (!best || consensus > best.consensus) best = { ...m, consensus };
  }
  return best;
}

/**
 * Takes every point to the half-plane of azimuth 0 by undoing its turn and its
 * scaling. Returns (r, h): distance from the axis and height along it, from the apex.
 */
export function toHalfPlane(points, { axis, apex, W }) {
  const e = axis;
  const ref = Math.abs(e[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const e1 = cross(e, ref).map((x) => x / norm(cross(e, ref)));
  const e2 = cross(e, e1);
  const n = points.length / 3;
  const r = new Float64Array(n),
    h = new Float64Array(n),
    theta = new Float64Array(n);
  const k = Math.log(W) / (2 * Math.PI);
  for (let i = 0; i < n; i++) {
    const q = [points[3 * i] - apex[0], points[3 * i + 1] - apex[1], points[3 * i + 2] - apex[2]];
    const z = dot(q, e),
      x = dot(q, e1),
      y = dot(q, e2);
    let t = Math.atan2(y, x);
    if (t < 0) t += 2 * Math.PI;
    const s = Math.exp(-k * t);
    r[i] = Math.hypot(x, y) * s;
    h[i] = z * s;
    theta[i] = t;
  }
  return { r, h, theta, frame: { e, e1, e2 } };
}

/** Unknowns of the section → the ellipse of the largest whorl: centre (R, H), semi-axes A (radial) and B (axial). */
function ellipse([logOuter, atanhD, logS, T]) {
  const outer = Math.exp(logOuter),
    D = Math.tanh(atanhD);
  const R = (outer * (1 + D)) / 2,
    A = (outer * (1 - D)) / 2;
  return { R, A, B: Math.exp(logS) * A, H: -T * R, D, S: Math.exp(logS), T };
}

/**
 * Relative distance of a point of the half-plane to the nearest whorl of the family
 * (the whorl k is W^k times the largest one, k ≤ 0), in the units of that whorl.
 * W must be known: with W free, a family of whorls piled up close to W = 1 would
 * pass near any point.
 */
function whorlDistance(r, h, E, logW, unit) {
  const k0 = Math.min(0, Math.round(Math.log(Math.hypot(r, h) / Math.hypot(E.R, E.H)) / logW));
  let best = Infinity;
  for (let k = k0 - 1; k <= Math.min(0, k0 + 1); k++) {
    const s = Math.exp(k * logW);
    const u = r / s - E.R,
      v = h / s - E.H;
    const t = Math.hypot(u / E.A, v / E.B);
    const grad = Math.hypot(u / (E.A * E.A), v / (E.B * E.B)) / (t + 1e-12);
    const d = Math.abs(t - 1) / (grad + 1e-12) / unit;
    if (d < best) best = d;
  }
  return best;
}

/**
 * Fits Raup's generating ellipse to the points of the half-plane.
 * @returns {{ D: number, S: number, T: number, R: number, A: number, B: number, H: number, loss: number, inliers: number }}
 */
export function fitSection(r, h, W, { loss = 0.03, start } = {}) {
  const n = r.length;
  const logW = Math.log(W);
  // Starts: the outer edge of the largest whorl is the farthest point from the axis.
  // Distances are measured relative to it, a fixed length, so that the fit cannot
  // lower its cost by inflating the ellipse
  const outer = [...r].sort((a, b) => b - a)[Math.floor(n * 0.002)];
  const cost = (x) => {
    const E = ellipse(x);
    // A generating curve, not a segment; one that crosses the axis by at most half its
    // width (Raup's D ≥ 0 is the generating curve that just reaches the axis); |T| ≤ 30
    if (E.S < 0.1 || E.S > 10 || E.D < -0.5 || Math.abs(E.T) > 30) return 1e9;
    let s = 0;
    for (let i = 0; i < n; i++) s += Math.log1p((whorlDistance(r[i], h[i], E, logW, outer) / loss) ** 2);
    return s / n;
  };
  const starts = start
    ? [start]
    : [0.02, 0.2, 0.5].flatMap((D) => [0.7, 1.3].flatMap((S) => [-3, 0, 3].map((T) => [Math.log(outer), Math.atanh(D), Math.log(S), T])));
  let best = null;
  for (const x0 of starts) {
    const res = nelderMead(cost, x0, [0.1, 0.3, 0.2, 0.5], { maxEval: 1500 });
    if (!best || res.f < best.f) best = res;
  }
  const fine = nelderMead(cost, best.x, [0.02, 0.05, 0.05, 0.1], { maxEval: 3000 });
  const E = ellipse(fine.x);
  let inliers = 0;
  for (let i = 0; i < n; i++) if (whorlDistance(r[i], h[i], E, logW, outer) < 3 * loss) inliers++;
  return { ...E, x: fine.x, loss: fine.f, inliers: inliers / n };
}

/** An orthonormal frame (e1, e2) perpendicular to the unit vector e. */
function perpFrame(e) {
  const ref = Math.abs(e[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const e1 = cross(e, ref).map((x) => x / norm(cross(e, ref)));
  return [e1, cross(e, e1)];
}

/**
 * Refines the coiling axis, the apex and the generating ellipse together, with W
 * fixed, by minimising the robust distance of the points to the nested whorls
 * (Nelder–Mead), starting from the spiral motion.
 * @param {Float64Array} points
 * @param {{ axis: number[], apex: number[], W: number }} init
 */
export function fitRaupSurface(points, init, { loss = 0.03, maxEval = 5000, start } = {}) {
  const n = points.length / 3;
  const W = init.W,
    logW = Math.log(W);
  const [u1, u2] = perpFrame(init.axis);
  let size = 0;
  for (let i = 0; i < n; i++)
    size = Math.max(size, Math.hypot(points[3 * i] - init.apex[0], points[3 * i + 1] - init.apex[1], points[3 * i + 2] - init.apex[2]));
  const r = new Float64Array(n),
    h = new Float64Array(n);
  /** Unknowns: tilt of the axis (2), shift of the apex (3, in units of the size of the shell), ellipse (4). */
  const unpack = (x) => {
    const e0 = init.axis.map((v, k) => v + x[0] * u1[k] + x[1] * u2[k]);
    const e = e0.map((v) => v / norm(e0));
    const apex = init.apex.map((v, k) => v + size * (x[2] * u1[k] + x[3] * u2[k] + x[4] * init.axis[k]));
    return { axis: e, apex, W, E: ellipse(x.slice(5)) };
  };
  const project = (P) => {
    const res = toHalfPlane(points, P);
    r.set(res.r);
    h.set(res.h);
  };
  let outer = 0;
  const cost = (x) => {
    const P = unpack(x);
    if (P.E.S < 0.1 || P.E.S > 10 || P.E.D < -0.5 || Math.abs(P.E.T) > 30) return 1e9;
    project(P);
    let s = 0;
    for (let i = 0; i < n; i++) s += Math.log1p((whorlDistance(r[i], h[i], P.E, logW, outer) / loss) ** 2);
    return s / n;
  };
  project(init);
  // The ellipse to start from: a section fit, or the one given (resampling)
  const secX = start ?? fitSection(r, h, W, { loss }).x;
  outer = Math.exp(secX[0]);
  const x0 = [0, 0, 0, 0, 0, ...secX];
  let res = nelderMead(cost, x0, [0.03, 0.03, 0.01, 0.01, 0.01, 0.05, 0.2, 0.1, 0.3], { maxEval });
  if (!start) res = nelderMead(cost, res.x, [0.01, 0.01, 0.003, 0.003, 0.003, 0.02, 0.05, 0.03, 0.1], { maxEval });
  const P = unpack(res.x);
  project(P);
  let inliers = 0;
  for (let i = 0; i < n; i++) if (whorlDistance(r[i], h[i], P.E, logW, outer) < 3 * loss) inliers++;
  return {
    W,
    D: P.E.D,
    S: P.E.S,
    T: Math.abs(P.E.T),
    hand: P.E.T < 0 ? 1 : -1,
    axis: P.axis,
    apex: P.apex,
    ellipse: P.E,
    x: res.x.slice(5),
    loss: res.f,
    inliers: inliers / n,
    section: { r: Float64Array.from(r), h: Float64Array.from(h) },
  };
}
