// Small numerical tools, without dependencies: a seeded random generator, the
// eigen-decomposition of small symmetric matrices, linear solves and the
// Nelder–Mead simplex method.

/** Seeded uniform random numbers in [0, 1) (mulberry32), so every run gives the same result. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Eigenvalues and eigenvectors of a symmetric matrix (cyclic Jacobi), sorted by
 * increasing eigenvalue. `vectors[k]` is the eigenvector of `values[k]`.
 * @param {number[][]} M
 */
export function symEigen(M) {
  const n = M.length;
  const A = M.map((r) => r.slice());
  /** @type {number[][]} */
  const V = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] ** 2;
    if (off < 1e-30) break;
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-300) continue;
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q]);
        const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
        const c = 1 / Math.sqrt(t * t + 1),
          s = t * c;
        for (let k = 0; k < n; k++) {
          const akp = A[k][p],
            akq = A[k][q];
          A[k][p] = c * akp - s * akq;
          A[k][q] = s * akp + c * akq;
        }
        for (let k = 0; k < n; k++) {
          const apk = A[p][k],
            aqk = A[q][k];
          A[p][k] = c * apk - s * aqk;
          A[q][k] = s * apk + c * aqk;
        }
        for (let k = 0; k < n; k++) {
          const vkp = V[k][p],
            vkq = V[k][q];
          V[k][p] = c * vkp - s * vkq;
          V[k][q] = s * vkp + c * vkq;
        }
      }
  }
  const order = A.map((r, i) => i).sort((i, j) => A[i][i] - A[j][j]);
  return { values: order.map((i) => A[i][i]), vectors: order.map((i) => V.map((r) => r[i])) };
}

/** Solves A x = b by Gaussian elimination with partial pivoting (small systems). */
export function solve(A, b) {
  const n = b.length;
  const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n];
    for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k];
    x[r] = s / M[r][r];
  }
  return x;
}

/**
 * Minimises f with the Nelder–Mead simplex method (standard coefficients).
 * @param {(x: number[]) => number} f
 * @param {number[]} x0  start
 * @param {number[]} step  initial size of the simplex along each coordinate
 */
export function nelderMead(f, x0, step, { maxEval = 4000, tol = 1e-10 } = {}) {
  const n = x0.length;
  let simplex = [x0, ...x0.map((_, i) => x0.map((v, j) => (i === j ? v + step[i] : v)))].map((x) => ({ x, f: f(x) }));
  let evals = n + 1;
  const comb = (a, b, t) => a.map((v, i) => v + t * (b[i] - v));
  while (evals < maxEval) {
    simplex.sort((a, b) => a.f - b.f);
    const best = simplex[0],
      worst = simplex[n];
    if (Math.abs(worst.f - best.f) <= tol * (Math.abs(best.f) + tol)) break;
    const centroid = new Array(n).fill(0);
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) centroid[i] += simplex[k].x[i] / n;
    const try_ = (t) => {
      const x = comb(centroid, worst.x, t);
      evals++;
      return { x, f: f(x) };
    };
    const r = try_(-1);
    if (r.f < best.f) {
      const e = try_(-2);
      simplex[n] = e.f < r.f ? e : r;
    } else if (r.f < simplex[n - 1].f) simplex[n] = r;
    else {
      const c = r.f < worst.f ? try_(-0.5) : try_(0.5);
      if (c.f < Math.min(r.f, worst.f)) simplex[n] = c;
      else {
        simplex = simplex.map((s, k) => (k === 0 ? s : { x: comb(best.x, s.x, 0.5), f: f(comb(best.x, s.x, 0.5)) }));
        evals += n;
      }
    }
  }
  simplex.sort((a, b) => a.f - b.f);
  return { x: simplex[0].x, f: simplex[0].f, evals };
}

/** Quantile of an array (linear interpolation). */
export function quantile(values, q) {
  const s = Float64Array.from(values).sort();
  const i = (s.length - 1) * q,
    lo = Math.floor(i);
  return lo + 1 < s.length ? s[lo] + (i - lo) * (s[lo + 1] - s[lo]) : s[lo];
}

export const median = (v) => quantile(v, 0.5);
