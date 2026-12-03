// Preparing a scanned mesh for measurement: the separate pieces of a scene (several
// shells, a calibration cube, a stand), flat cut faces of sectioned shells and the
// two valves of a bivalve. Every step is automatic and reported, so that it can be
// checked on the images written by measure.mjs.
import { symEigen } from '../../../js/model/numeric.js';

/** Triangles with their centroid, unit normal and area. */
export function triangles({ positions: P, indices: I }) {
  const nt = I.length / 3;
  const c = new Float64Array(nt * 3),
    n = new Float64Array(nt * 3),
    area = new Float64Array(nt);
  for (let t = 0; t < nt; t++) {
    const [a, b, d] = [I[3 * t] * 3, I[3 * t + 1] * 3, I[3 * t + 2] * 3];
    const u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]];
    const v = [P[d] - P[a], P[d + 1] - P[a + 1], P[d + 2] - P[a + 2]];
    const x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...x);
    area[t] = l / 2;
    for (let k = 0; k < 3; k++) {
      c[3 * t + k] = (P[a + k] + P[b + k] + P[d + k]) / 3;
      n[3 * t + k] = l ? x[k] / l : 0;
    }
  }
  return { c, n, area, count: nt };
}

/** A mesh made of some of the triangles of another. */
export function subMesh(mesh, keep) {
  const idx = [];
  for (let t = 0; t < mesh.indices.length / 3; t++)
    if (keep[t]) idx.push(mesh.indices[3 * t], mesh.indices[3 * t + 1], mesh.indices[3 * t + 2]);
  return { positions: mesh.positions, indices: Uint32Array.from(idx) };
}

/** Diagonal of the bounding box of the triangles used by a mesh. */
export function sizeOf(mesh) {
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  for (const i of mesh.indices)
    for (let k = 0; k < 3; k++) {
      lo[k] = Math.min(lo[k], mesh.positions[3 * i + k]);
      hi[k] = Math.max(hi[k], mesh.positions[3 * i + k]);
    }
  return Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
}

/**
 * Connected pieces of the mesh, with vertices at the same place merged (scans often
 * repeat them along texture seams). Largest first, by area.
 * @returns {{ keep: Uint8Array, area: number }[]}
 */
export function components(mesh) {
  const { positions: P, indices: I } = mesh;
  const nv = P.length / 3,
    nt = I.length / 3;
  const tol = sizeOf(mesh) * 1e-6;
  const weld = new Uint32Array(nv);
  const seen = new Map();
  for (let v = 0; v < nv; v++) {
    const key = `${Math.round(P[3 * v] / tol)},${Math.round(P[3 * v + 1] / tol)},${Math.round(P[3 * v + 2] / tol)}`;
    if (!seen.has(key)) seen.set(key, v);
    weld[v] = seen.get(key);
  }
  const parent = Uint32Array.from({ length: nv }, (_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) x = parent[x] = parent[parent[x]];
    return x;
  };
  for (let t = 0; t < nt; t++) {
    const a = find(weld[I[3 * t]]);
    for (let k = 1; k < 3; k++) {
      const b = find(weld[I[3 * t + k]]);
      if (a !== b) parent[b] = a;
    }
  }
  const tri = triangles(mesh);
  const groups = new Map();
  for (let t = 0; t < nt; t++) {
    const root = find(weld[I[3 * t]]);
    if (!groups.has(root)) groups.set(root, { tris: [], area: 0 });
    const g = groups.get(root);
    g.tris.push(t);
    g.area += tri.area[t];
  }
  return [...groups.values()]
    .sort((a, b) => b.area - a.area)
    .map((g) => {
      const keep = new Uint8Array(nt);
      for (const t of g.tris) keep[t] = 1;
      return { keep, area: g.area };
    });
}

/** Share of the area of a piece whose normals point along its own three main axes (about 1 for a box). */
export function boxiness(mesh, keep) {
  const tri = triangles(mesh);
  let A = 0;
  const m = [0, 0, 0];
  for (let t = 0; t < tri.count; t++) if (keep[t]) ((A += tri.area[t]), [0, 1, 2].forEach((k) => (m[k] += tri.area[t] * tri.c[3 * t + k])));
  m.forEach((v, k) => (m[k] = v / A));
  const C = [0, 1, 2].map(() => [0, 0, 0]);
  for (let t = 0; t < tri.count; t++)
    if (keep[t])
      for (let a = 0; a < 3; a++)
        for (let b = 0; b < 3; b++) C[a][b] += (tri.area[t] * (tri.c[3 * t + a] - m[a]) * (tri.c[3 * t + b] - m[b])) / A;
  const axes = symEigen(C).vectors;
  let flat = 0;
  for (let t = 0; t < tri.count; t++) {
    if (!keep[t]) continue;
    const nn = [tri.n[3 * t], tri.n[3 * t + 1], tri.n[3 * t + 2]];
    if (axes.some((e) => Math.abs(e[0] * nn[0] + e[1] * nn[1] + e[2] * nn[2]) > 0.985)) flat += tri.area[t];
  }
  return flat / A;
}

/**
 * The largest flat face of a piece (RANSAC on triangles): a cut through a sectioned
 * shell. Returns the plane and the triangles on it, or null when no flat face holds
 * at least `minShare` of the area.
 */
export function flatFace(mesh, keep, { minShare = 0.08, rand = Math.random } = {}) {
  const tri = triangles(mesh);
  const ids = [];
  let A = 0;
  for (let t = 0; t < tri.count; t++) if (keep[t] && tri.area[t] > 0) (ids.push(t), (A += tri.area[t]));
  const size = sizeOf(subMesh(mesh, keep));
  let best = null;
  for (let trial = 0; trial < 400; trial++) {
    const t0 = ids[Math.floor(rand() * ids.length)];
    const n0 = [tri.n[3 * t0], tri.n[3 * t0 + 1], tri.n[3 * t0 + 2]];
    const d0 = n0[0] * tri.c[3 * t0] + n0[1] * tri.c[3 * t0 + 1] + n0[2] * tri.c[3 * t0 + 2];
    let area = 0;
    for (const t of ids) {
      const nn = tri.n[3 * t] * n0[0] + tri.n[3 * t + 1] * n0[1] + tri.n[3 * t + 2] * n0[2];
      const d = tri.c[3 * t] * n0[0] + tri.c[3 * t + 1] * n0[1] + tri.c[3 * t + 2] * n0[2] - d0;
      if (Math.abs(nn) > 0.99 && Math.abs(d) < 0.004 * size) area += tri.area[t];
    }
    if (!best || area > best.area) best = { normal: n0, offset: d0, area };
  }
  if (best.area < minShare * A) return null;
  const on = new Uint8Array(tri.count);
  for (const t of ids) {
    const nn = tri.n[3 * t] * best.normal[0] + tri.n[3 * t + 1] * best.normal[1] + tri.n[3 * t + 2] * best.normal[2];
    const d = tri.c[3 * t] * best.normal[0] + tri.c[3 * t + 1] * best.normal[1] + tri.c[3 * t + 2] * best.normal[2] - best.offset;
    // The face and a thin layer next to it (its rim, the walls cut through)
    if ((Math.abs(nn) > 0.95 && Math.abs(d) < 0.006 * size) || Math.abs(d) < 0.002 * size) on[t] = 1;
  }
  return { normal: best.normal, offset: best.offset, share: best.area / A, on };
}

/**
 * The two valves of a bivalve: the piece is cut by the plane, across one of its main
 * axes, that crosses the least surface (the commissure, or the hinge of open valves).
 */
export function splitValves(mesh, keep) {
  const tri = triangles(mesh);
  const ids = [];
  let A = 0;
  const m = [0, 0, 0];
  for (let t = 0; t < tri.count; t++)
    if (keep[t]) (ids.push(t), (A += tri.area[t]), [0, 1, 2].forEach((k) => (m[k] += tri.area[t] * tri.c[3 * t + k])));
  m.forEach((v, k) => (m[k] = v / A));
  const C = [0, 1, 2].map(() => [0, 0, 0]);
  for (const t of ids)
    for (let a = 0; a < 3; a++)
      for (let b = 0; b < 3; b++) C[a][b] += (tri.area[t] * (tri.c[3 * t + a] - m[a]) * (tri.c[3 * t + b] - m[b])) / A;
  let best = null;
  for (const e of symEigen(C).vectors) {
    const proj = ids.map((t) => (tri.c[3 * t] - m[0]) * e[0] + (tri.c[3 * t + 1] - m[1]) * e[1] + (tri.c[3 * t + 2] - m[2]) * e[2]);
    const sorted = [...proj].sort((a, b) => a - b);
    const span = sorted[sorted.length - 1] - sorted[0];
    for (let q = 0.3; q <= 0.7; q += 0.02) {
      const cut = sorted[Math.floor(q * sorted.length)];
      let band = 0;
      proj.forEach((p, j) => Math.abs(p - cut) < 0.02 * span && (band += tri.area[ids[j]]));
      if (!best || band < best.band) best = { e, cut, band, proj };
    }
  }
  const a = new Uint8Array(tri.count),
    b = new Uint8Array(tri.count);
  ids.forEach((t, j) => (best.proj[j] < best.cut ? (a[t] = 1) : (b[t] = 1)));
  return [a, b];
}
