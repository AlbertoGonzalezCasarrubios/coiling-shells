// The inverse problem: Raup's parameters W, D, T and S measured on a shell, from a
// cloud of points on its surface (a 3D scan) or from the outlines of its whorls on
// a section along the coiling axis (a cut shell, a CT slice, a drawing). Every fit
// is gradient-free (an eigenvalue problem and the Nelder–Mead simplex method).
// Pure module, without Three.js: tools/validation/ uses it on real scans and
// tests/inverse.test.mjs on shells of known parameters (docs/VALIDATION.md,
// Sections 3 and 4).
//
// Point clouds (fitPointCloud):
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
//
// Axial sections (fitAxialSection): the same family of ellipses, seen on the two
// sides of the axis half a whorl apart, is fitted to the outlines together with
// the axis and W. With W free, a family of whorls piled up close to W = 1 would
// pass near any point, so the distance is measured both ways: from the outlines to
// the model and from the visible part of the model to the outlines.
import { median, nelderMead, solve, symEigen } from './numeric.js';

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
      // along the ribs, lowering W (tests/inverse.test.mjs)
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

/**
 * Unknowns of the section → the ellipse of the largest whorl: centre (R, H), semi-axes
 * A (radial) and B (axial), and the least and greatest distance of its points from the
 * apex (lo, hi), which tell on which whorls of the family a point can lie.
 */
function ellipse(/** @type {number[]} */ [logOuter, atanhD, logS, T]) {
  const outer = Math.exp(logOuter),
    D = Math.tanh(atanhD);
  const R = (outer * (1 + D)) / 2,
    A = (outer * (1 - D)) / 2;
  const B = Math.exp(logS) * A,
    H = -T * R;
  let lo = Infinity,
    hi = 0;
  for (let i = 0; i < 64; i++) {
    const d = Math.hypot(R + A * Math.cos((Math.PI * i) / 32), H + B * Math.sin((Math.PI * i) / 32));
    lo = Math.min(lo, d);
    hi = Math.max(hi, d);
  }
  // The apex inside the ellipse (a section across the axis): points near it can lie on any whorl
  if ((R / A) ** 2 + (H / B) ** 2 < 1) lo = 0;
  return { R, A, B, H, D, S: Math.exp(logS), T, lo: Math.max(lo, hi * 1e-3), hi };
}

/**
 * Distance of a point of the half-plane to the nearest whorl of the family (the
 * whorl k is W^k times the largest one, k ≤ kMax), divided by `unit`. The distance
 * is in units of the whorl it is measured to, or, with `absolute`, in those of the
 * largest whorl. W must be known: with W free, a family of whorls piled up close to
 * W = 1 would pass near any point.
 *
 * Which whorls are tried: by default (scans) the one whose size matches the point's
 * distance from the apex and its two neighbours. This keeps each point on its own
 * whorl, so that on a tall spire a tall ellipse cannot cover several whorls at once
 * (S would run to its bound); the inner side of an involute whorl, close to the apex,
 * is then left to the robust loss. With `wide` (sections, where the distance from the
 * model to the outlines rules that out) every whorl whose distances from the apex
 * include the point's, and one more on each side (at most 12).
 */
function whorlDistance(r, h, E, logW, unit, { kMax = 0, absolute = false, wide = false } = {}) {
  const dist = Math.hypot(r, h);
  let k0, k1;
  if (wide) {
    k1 = Math.min(kMax, Math.ceil(Math.log(dist / E.lo) / logW) + 1);
    // A point beyond the largest whorl is measured to it
    k0 = Math.min(k1, Math.max(k1 - 12, Math.floor(Math.log(dist / E.hi) / logW) - 1));
  } else {
    const k = Math.min(kMax, Math.round(Math.log(dist / Math.hypot(E.R, E.H)) / logW));
    [k0, k1] = [k - 1, Math.min(kMax, k + 1)];
  }
  if (!(Math.abs(k0) < 1e6 && Math.abs(k1) < 1e6)) return Infinity; // a degenerate ellipse or W
  let best = Infinity;
  for (let k = k0; k <= k1; k++) {
    const s = Math.exp(k * logW);
    const u = r / s - E.R,
      v = h / s - E.H;
    const t = Math.hypot(u / E.A, v / E.B);
    const grad = Math.hypot(u / (E.A * E.A), v / (E.B * E.B)) / (t + 1e-12);
    const d = ((Math.abs(t - 1) / (grad + 1e-12)) * (absolute ? s : 1)) / unit;
    if (d < best) best = d;
  }
  return best;
}

/**
 * Raup's ellipse fitted to the points of the half-plane, with W known.
 * @param {Float64Array} r
 * @param {Float64Array} h
 * @param {number} W
 * @param {{ loss?: number, start?: number[] }} [opts]
 */
function fitGeneratingCurve(r, h, W, { loss = 0.03, start } = {}) {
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
 * @param {{ loss?: number, maxEval?: number, start?: number[] }} [opts]  start: the unknowns
 *   of the ellipse to start from (resampling)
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
  const secX = start ?? fitGeneratingCurve(r, h, W, { loss }).x;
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

/**
 * Raup's parameters of a shell from points on its surface and their normals (a
 * scan): the spiral motion gives the axis, the apex and W, and the surface fit the
 * generating ellipse. The coiling direction (`hand`) is +1 dextral, −1 sinistral.
 * @param {Float64Array} points  x, y, z
 * @param {Float64Array} normals  unit normals
 */
export function fitPointCloud(points, normals, { maxEval = 5000 } = {}) {
  const motion = fitSpiralMotion(points, normals);
  return { ...fitRaupSurface(points, motion, { maxEval }), consensus: motion.consensus };
}

// ---------------------------------------------------------------------------
// Axial sections
// ---------------------------------------------------------------------------

/**
 * The outlines of the whorls of Raup's shell on a cut along its coiling axis, as
 * they are seen on a sectioned shell: on each side of the axis one ellipse every
 * whorl, the two sides half a whorl apart; where a whorl overlaps the one before,
 * the part inside it is not there (the later whorl rests on the earlier one).
 * With `offset` the cut misses the axis by that distance (in units of the
 * outer radius of the last whorl), as a real cut can.
 * Coordinates (u across the axis, v along it), apex at the origin, the last whorl
 * at u > 0 with its outer edge at u = 1.
 * @param {{ W: number, D: number, T: number, S: number, turns: number }} p
 * @param {{ samples?: number, offset?: number, whorls?: number }} [opts]
 *   samples: points on the outline of the last whorl (fewer on smaller ones, by length);
 *   whorls: only the outer whorls, as many as given (a broken or unresolved apex)
 * @returns {Float64Array} u, v pairs
 */
export function axialSection(p, { samples = 160, offset = 0, whorls = Infinity } = {}) {
  const { W, D, T, S } = p;
  const rc = (1 + D) / 2,
    a = (1 - D) / 2,
    b = S * a,
    k = Math.log(W) / (2 * Math.PI);
  const out = [];
  const halves = Math.floor(2 * Math.min(p.turns, whorls));
  for (let j = 0; j <= halves; j++) {
    const n = Math.max(12, Math.round(samples * W ** (-j / 2)));
    for (let i = 0; i < n; i++) {
      const phi = (2 * Math.PI * i) / n;
      const rho = rc + a * Math.cos(phi);
      // The turn θ near −jπ at which the generating curve crosses the cut y = offset
      let th = -j * Math.PI;
      for (let it = 0; it < 30 && offset; it++) {
        const g = Math.exp(k * th);
        const f = g * rho * Math.sin(th) - offset;
        th -= f / (g * rho * (k * Math.sin(th) + Math.cos(th)));
      }
      // A small whorl that the cut misses
      if (!(Math.abs(th + j * Math.PI) < Math.PI / 3) || Math.abs(Math.exp(k * th) * rho * Math.sin(th) - offset) > 1e-9) continue;
      const g = Math.exp(k * th);
      const x = g * rho * Math.cos(th),
        z = g * (-T * rc + b * Math.sin(phi));
      // Hidden inside the whorl one turn earlier (in its own meridian half-plane)
      const g0 = g / W;
      const r = Math.hypot(x, offset);
      if (((r / g0 - rc) / a) ** 2 + ((z / g0 + T * rc) / b) ** 2 < 1) continue;
      out.push(x, z);
    }
  }
  return Float64Array.from(out);
}

/**
 * Nearest-point queries on a fixed set of 2D points (a uniform grid of buckets).
 * `gap` is the distance to the curve the points were traced along rather than to
 * the nearest point: less half the spacing of the points there.
 */
class Grid2D {
  constructor(points, cell) {
    this.p = points;
    this.c = cell;
    const n = points.length / 2;
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    for (let i = 0; i < n; i++) {
      x0 = Math.min(x0, points[2 * i]);
      x1 = Math.max(x1, points[2 * i]);
      y0 = Math.min(y0, points[2 * i + 1]);
      y1 = Math.max(y1, points[2 * i + 1]);
    }
    this.x0 = x0;
    this.y0 = y0;
    this.nx = Math.floor((x1 - x0) / cell) + 1;
    this.ny = Math.floor((y1 - y0) / cell) + 1;
    const count = new Uint32Array(this.nx * this.ny + 1);
    const cellOf = (i) => Math.floor((points[2 * i + 1] - y0) / cell) * this.nx + Math.floor((points[2 * i] - x0) / cell);
    for (let i = 0; i < n; i++) count[cellOf(i) + 1]++;
    for (let c = 0; c < this.nx * this.ny; c++) count[c + 1] += count[c];
    this.start = count.slice();
    this.items = new Uint32Array(n);
    for (let i = 0; i < n; i++) this.items[count[cellOf(i)]++] = i;
    this.last = -1;
    // Half the distance from each point to its nearest neighbour
    this.half = new Float64Array(n);
    for (let i = 0; i < n; i++) this.half[i] = this.nearest(points[2 * i], points[2 * i + 1], 10 * cell, i) / 2;
  }

  /** Distance to the curve through the points, or `cap` if it is farther. */
  gap(x, y, cap) {
    const d = this.nearest(x, y, cap);
    return d < cap ? Math.max(0, d - this.half[this.last]) : cap;
  }

  /** Distance to the nearest point (other than `skip`), or `cap` if none is closer; its index in `last`. */
  nearest(x, y, cap, skip = -1) {
    const { c, nx, ny, x0, y0, p } = this;
    const cx = Math.floor((x - x0) / c),
      cy = Math.floor((y - y0) / c);
    const R = Math.ceil(cap / c) + 1;
    if (cx < -R || cy < -R || cx >= nx + R || cy >= ny + R) return cap;
    const ix = Math.min(nx - 1, Math.max(0, cx)),
      iy = Math.min(ny - 1, Math.max(0, cy));
    let best = cap * cap;
    for (let ring = 0; ring <= R; ring++) {
      if ((ring - 1) * c > 0 && ((ring - 1) * c) ** 2 > best) break;
      for (let gy = iy - ring; gy <= iy + ring; gy++) {
        if (gy < 0 || gy >= ny) continue;
        const edge = gy === iy - ring || gy === iy + ring;
        for (let gx = ix - ring; gx <= ix + ring; gx += edge ? 1 : 2 * ring) {
          if (gx >= 0 && gx < nx) {
            const cell = gy * nx + gx;
            for (let s = this.start[cell]; s < this.start[cell + 1]; s++) {
              const i = this.items[s];
              const d2 = (p[2 * i] - x) ** 2 + (p[2 * i + 1] - y) ** 2;
              if (d2 < best && i !== skip) [best, this.last] = [d2, i];
            }
          }
          if (!ring) break;
        }
      }
    }
    return Math.sqrt(best);
  }
}

/**
 * The noise of traced outlines: the median spread of the points across the line
 * fitted to their neighbours (within 0.04 of the size of the section).
 * @param {Float64Array} q  points (u, v), centred, of unit size
 */
function outlineNoise(q, n) {
  const every = Math.max(1, Math.floor(n / 400));
  const spread = [];
  for (let i = 0; i < n; i += every) {
    let c = 0,
      mx = 0,
      my = 0;
    const near = [];
    for (let j = 0; j < n; j++)
      if (Math.hypot(q[2 * j] - q[2 * i], q[2 * j + 1] - q[2 * i + 1]) < 0.04) (near.push(j), (mx += q[2 * j]), (my += q[2 * j + 1]), c++);
    if (c < 6) continue;
    mx /= c;
    my /= c;
    let a = 0,
      b = 0,
      d = 0;
    for (const j of near) {
      const x = q[2 * j] - mx,
        y = q[2 * j + 1] - my;
      a += (x * x) / c;
      b += (x * y) / c;
      d += (y * y) / c;
    }
    // The smaller eigenvalue of the 2 × 2 covariance
    spread.push(Math.sqrt(Math.max(0, (a + d) / 2 - Math.hypot((a - d) / 2, b))));
  }
  return spread.length ? median(spread) : 0;
}

/**
 * Starting values for a section, from its self-similarity: the whorls on one side
 * of the axis are each W times the one before, about the apex, and the two sides are
 * mirror images across the axis, √W apart. The apex and W that best superimpose the
 * points on themselves shrunk about the apex (a grid, then Nelder–Mead; W is the
 * smallest such ratio, as W², W³… do as well), and then the
 * direction of the axis across which the points reflected and shrunk by √W fall on
 * themselves. A few of the best are returned.
 * @param {Float64Array} q  points (u, v), centred, of unit size
 * @param {Grid2D} grid  nearest-point queries on them
 * @param {number} n
 */
function selfSimilarStarts(q, grid, n, noise) {
  // At most 300 points; a tolerance of the size of the grid of apexes, finer when refining
  // (but not finer than the noise of the outlines allows)
  const every = Math.max(1, Math.floor(n / 300));
  const ids = Array.from({ length: Math.floor(n / every) }, (_, i) => i * every);
  const fine = Math.max(0.015, 3 * noise);
  let tol = 0.05;
  const near = (x, y) => Math.log1p((grid.nearest(x, y, 6 * tol) / tol) ** 2);
  // Shrinking about the apex by 1/W: every whorl but the first falls on the one before.
  // Points that hardly move would match themselves, and points taken close to the apex
  // would match whatever lies there (with a large W, everything)
  const shrink = (/** @type {number[]} */ [ax, ay, lw]) => {
    const W = 1 + Math.exp(lw);
    if (W < 1.05 || W > 1e4) return 1e9;
    let s = 0,
      used = 0;
    for (const i of ids) {
      const dx = q[2 * i] - ax,
        dy = q[2 * i + 1] - ay;
      const d = Math.hypot(dx, dy);
      if (d * (1 - 1 / W) < 3 * fine || d / W < 0.1) continue;
      s += near(ax + dx / W, ay + dy / W);
      used++;
    }
    return used < 0.4 * ids.length ? 1e9 : s / used;
  };
  // The apex can lie outside the points when the first whorls are missing
  const coarse = [];
  for (let ax = -1.5; ax <= 1.501; ax += 0.05)
    for (let ay = -1.5; ay <= 1.501; ay += 0.05)
      for (const W of [1.1, 1.2, 1.35, 1.5, 1.75, 2, 2.5, 3, 4, 6, 10]) {
        /** @type {number[]} */
        const x = [ax, ay, Math.log(W - 1)];
        coarse.push({ x, f: shrink(x) });
      }
  coarse.sort((a, b) => a.f - b.f);
  // The best few, at least 0.15 apart (apex) or 25 % (W), refined with a finer tolerance
  const picked = [];
  for (const g of coarse) {
    if (picked.length === 6) break;
    if (picked.some((p) => Math.hypot(p.x[0] - g.x[0], p.x[1] - g.x[1]) < 0.15 && Math.abs(p.x[2] - g.x[2]) < 0.25)) continue;
    picked.push(g);
  }
  const refine = (x) => {
    for (const t of [0.05, fine]) {
      tol = t;
      x = nelderMead(shrink, x, [0.03, 0.03, 0.1], { maxEval: 200 }).x;
    }
    return { x, f: shrink(x) };
  };
  const refined = [];
  for (const g of picked) {
    let r = refine(g.x);
    // Two, three… whorls at once superimpose the points as well as one: the smallest
    // root of W that still does is the W of one whorl
    const W = 1 + Math.exp(r.x[2]);
    for (let k = 12; k >= 2; k--) {
      const x = [r.x[0], r.x[1], Math.log(W ** (1 / k) - 1)];
      if (W ** (1 / k) >= 1.05 && shrink(x) <= 2 * r.f + 0.05) {
        r = refine(x);
        break;
      }
    }
    if (!refined.some((o) => Math.hypot(o.x[0] - r.x[0], o.x[1] - r.x[1]) < 0.05 && Math.abs(o.x[2] - r.x[2]) < 0.1)) refined.push(r);
  }
  refined.sort((a, b) => a.f - b.f);
  tol = fine;
  return refined.slice(0, 3).map(({ x: [ax, ay, lw] }) => {
    const W = 1 + Math.exp(lw),
      h = 1 / Math.sqrt(W);
    // Reflection across the axis through the apex at angle α, and shrinking by √W
    let alpha = 0,
      bestF = Infinity;
    for (let k = 0; k < 90; k++) {
      const a = (Math.PI * k) / 90;
      const c = Math.cos(2 * a),
        s = Math.sin(2 * a);
      let f = 0;
      for (const i of ids) {
        const dx = q[2 * i] - ax,
          dy = q[2 * i + 1] - ay;
        f += near(ax + h * (c * dx + s * dy), ay + h * (s * dx - c * dy));
      }
      if (f < bestF) [alpha, bestF] = [a, f];
    }
    return { apex: [ax, ay], W, alpha };
  });
}

/**
 * Raup's parameters from the outlines of the whorls on a section along the coiling
 * axis: points traced on both sides of the axis, in any position, orientation and
 * units. The axis, the apex, W and the generating ellipse are fitted together
 * (Nelder–Mead from several starts). A single section does not tell a dextral shell
 * from a sinistral one, so T is returned without sign.
 * @param {Float64Array | number[]} points  u, v pairs
 * @param {{ loss?: number, maxEval?: number }} [opts]  loss: scale of the robust loss,
 *   as a fraction of the size of the section
 * @returns {{ W: number, D: number, T: number, S: number, axis: number[], apex: number[],
 *   rms: number, inliers: number, cost: number }}  axis: unit direction in the plane of
 *   the points, towards the apex; rms: distance of the outlines to the model, relative to
 *   the size of the section (the largest distance from its centre)
 */
export function fitAxialSection(points, { loss = 0.01, maxEval = 4000 } = {}) {
  const n = points.length / 2;
  // Centred and scaled to unit size
  const m = [0, 0];
  for (let i = 0; i < n; i++) ((m[0] += points[2 * i] / n), (m[1] += points[2 * i + 1] / n));
  let L = 0;
  for (let i = 0; i < n; i++) L = Math.max(L, Math.hypot(points[2 * i] - m[0], points[2 * i + 1] - m[1]));
  const q = new Float64Array(2 * n);
  for (let i = 0; i < 2 * n; i++) q[i] = (points[i] - m[i % 2]) / L;
  const grid = new Grid2D(q, 0.02);
  // The loss is not made narrower than the noise of the outlines
  const noise = outlineNoise(q, n);
  loss = Math.max(loss, 2 * noise);
  // Graduated: wide basins first (a loss of 8 % of the size), then the given loss
  let scale = loss;
  const rho = (d) => Math.log1p((d / scale) ** 2);
  const PHI = 48;
  const cosP = Float64Array.from({ length: PHI }, (_, i) => Math.cos((2 * Math.PI * i) / PHI));
  const sinP = Float64Array.from({ length: PHI }, (_, i) => Math.sin((2 * Math.PI * i) / PHI));

  /** Unknowns: axis angle, apex (2), log(W − 1), and the ellipse (log outer, atanh D, log S, T). */
  const unpack = (x) => ({ e: [Math.cos(x[0]), Math.sin(x[0])], apex: [x[1], x[2]], W: 1 + Math.exp(x[3]), E: ellipse(x.slice(4)) });
  const evaluate = (x, detail = false) => {
    const { e, apex, W, E } = unpack(x);
    if (E.S < 0.1 || E.S > 10 || E.D < -0.5 || E.D > 0.95 || Math.abs(E.T) > 30 || W < 1.01 || W > 1e4) return { cost: 1e9 };
    const logW = Math.log(W),
      half = Math.sqrt(W);
    const nn = [-e[1], e[0]];
    // From the outlines to the model; the side u < 0 is half a whorl earlier
    let s1 = 0,
      sq = 0,
      ok = 0;
    const range = [
      [Infinity, 0],
      [Infinity, 0],
    ];
    for (let i = 0; i < n; i++) {
      const du = q[2 * i] - apex[0],
        dv = q[2 * i + 1] - apex[1];
      const u = du * nn[0] + dv * nn[1],
        z = du * e[0] + dv * e[1];
      const side = u >= 0 ? 0 : 1;
      const f = side ? half : 1;
      const d = whorlDistance(Math.abs(u) * f, z * f, E, logW, f, { kMax: Infinity, absolute: true, wide: true });
      s1 += rho(d);
      if (detail) ((sq += d * d), d < 3 * loss && ok++);
      const dist = Math.hypot(u, z);
      range[side][0] = Math.min(range[side][0], dist);
      range[side][1] = Math.max(range[side][1], dist);
    }
    // From the visible part of the model to the outlines: the whorls whose centre
    // lies within the distances from the apex covered by the outlines of each side
    const C = Math.hypot(E.R, E.H);
    const visible = [];
    for (let j = 0; j < PHI; j++) {
      const r = E.R + E.A * cosP[j],
        h = E.H + E.B * sinP[j];
      if (((W * r - E.R) / E.A) ** 2 + ((W * h - E.H) / E.B) ** 2 >= 1) visible.push(j);
    }
    let s2 = 0,
      w2 = 0,
      copies = 0;
    for (const side of [0, 1]) {
      const [lo, hi] = range[side];
      if (!(hi > 0)) continue;
      const F = side ? 1 / half : 1;
      const k0 = Math.ceil(Math.log(lo / (C * F)) / logW),
        k1 = Math.floor(Math.log(hi / (C * F)) / logW);
      copies += Math.max(0, k1 - k0 + 1);
      if (copies > 80) return { cost: 1e9 };
      for (let k = k0; k <= k1; k++) {
        const g = F * Math.exp(k * logW);
        for (const j of visible) {
          const u = (side ? -g : g) * (E.R + E.A * cosP[j]),
            z = g * (E.H + E.B * sinP[j]);
          const px = apex[0] + u * nn[0] + z * e[0],
            py = apex[1] + u * nn[1] + z * e[1];
          s2 += g * rho(grid.gap(px, py, 20 * scale));
          w2 += g;
        }
      }
    }
    const cost = s1 / n + (w2 ? s2 / w2 : 0);
    return detail ? { cost, rms: Math.sqrt(sq / n), inliers: ok / n } : { cost };
  };
  const cost = (x) => evaluate(x).cost;

  const starts = selfSimilarStarts(q, grid, n, noise).flatMap(({ apex, W, alpha }) => {
    // The size of the largest whorl: the farthest point from the apex, which is put on
    // the side u ≥ 0 (the other side is half a whorl earlier)
    let far = 0,
      side = 0;
    for (let i = 0; i < n; i++) {
      const d = Math.hypot(q[2 * i] - apex[0], q[2 * i + 1] - apex[1]);
      if (d > far) [far, side] = [d, -Math.sin(alpha) * (q[2 * i] - apex[0]) + Math.cos(alpha) * (q[2 * i + 1] - apex[1])];
    }
    if (side < 0) alpha += Math.PI;
    // W and, in case two whorls were taken for one, √W
    return [W, Math.sqrt(W)]
      .filter((w) => w > 1.05)
      .flatMap((w) =>
        [-3, 0, 3].map((T) => [alpha, apex[0], apex[1], Math.log(w - 1), Math.log(far / Math.max(1, Math.abs(T))), Math.atanh(0.1), 0, T]),
      );
  });
  const step = [0.15, 0.1, 0.1, 0.3, 0.2, 0.3, 0.3, 1];
  const losses = [0.08, 0.03, loss].filter((l, i, all) => l >= loss && all.indexOf(l) === i);
  // Every start through the graduated losses briefly, then the best three in full
  const tried = starts
    .map((x0) => {
      let x = x0;
      for (const l of losses) {
        scale = l;
        x = nelderMead(
          cost,
          x,
          step.map((s) => s / 2),
          { maxEval: 300 },
        ).x;
      }
      return { x, f: cost(x) };
    })
    .sort((a, b) => a.f - b.f);
  let best = null;
  for (const t of tried.slice(0, 3)) {
    let res = nelderMead(
      cost,
      t.x,
      step.map((s) => s / 5),
      { maxEval },
    );
    res = nelderMead(
      cost,
      res.x,
      step.map((s) => s / 20),
      { maxEval },
    );
    if (!best || res.f < best.f) best = res;
  }
  const { e, apex, W, E } = unpack(best.x);
  const detail = evaluate(best.x, true);
  // The axis points from the shell towards the apex when T > 0
  const sign = E.T < 0 ? -1 : 1;
  return {
    W,
    D: E.D,
    S: E.S,
    T: Math.abs(E.T),
    axis: [sign * e[0], sign * e[1]],
    apex: [m[0] + L * apex[0], m[1] + L * apex[1]],
    rms: detail.rms,
    inliers: detail.inliers,
    cost: best.f,
  };
}
