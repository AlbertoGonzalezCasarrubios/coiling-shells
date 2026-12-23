/**
 * Printable mesh: turns Raup's surface (which has no thickness) into a closed
 * solid with a real wall thickness, in millimetres, or its line drawing into
 * tubes (buildWireMesh), and writes it as STL or 3MF.
 *
 * - The wall is built inwards: each vertex of the outer surface is offset along
 *   the normal. The thickness of each ring is capped at a fraction of the tube
 *   radius, so the tube is solid near the apex.
 * - The tube is closed with a ring at the aperture and another at the apex.
 * - Print coordinates: z = coiling axis pointing up (apex up, as in the
 *   equation), base at z = 0, centred in x and y.
 *
 * Pure module (no Three.js): it can be tested in Node.
 */
import { buildShell } from '../model/raup.js';
import { ornamentResolution } from '../model/ornament.js';

// Print resolution: fine but bounded (about 350,000 triangles at most)
const PRINT_QUALITY = { segPerTurn: 160, segPhi: 96, maxRows: 900 };
// Stretch of tube next to each end where the inner wall is clipped (see below)
const END_WINDOW = Math.PI / 3;

/**
 * @param {import('../model/raup.js').ShellShape & import('../model/ornament.js').OrnamentParams} shape
 *   Raup's parameters and, optionally, the ornament
 * @param {{ size?: number, wall?: number }} [opt]  size: largest dimension (mm); wall: thickness (mm)
 * @returns {{ positions: Float32Array, indices: Uint32Array, dims: number[],
 *   spine: { height: number, base: number } | null, source: Int32Array, inside: Uint8Array,
 *   surface: { uvs: Float32Array, colors: Float32Array } }}  spine: largest spine in mm (see
 *   buildShell); source: the vertex of the surface each vertex comes from, inside: 1 on the
 *   inner wall, surface: the texture coordinates and colours of the surface (for printColours)
 */
export function buildPrintMesh(shape, { size = 80, wall = 1.2 } = {}) {
  const boost = Math.max(1, Math.log10(Math.max(shape.W, 1)));
  const res = ornamentResolution(shape);
  const shell = buildShell({
    ...shape,
    grow: 1,
    // Ornament needs about six segments across each rib, cord and spine
    segPhi: Math.min(256, Math.max(PRINT_QUALITY.segPhi, res.phi)),
    segPerTurn: Math.min(
      Math.max(Math.round(PRINT_QUALITY.segPerTurn * boost), res.perTurn),
      Math.floor((PRINT_QUALITY.maxRows * (res.perTurn ? 2 : 1)) / Math.max(shape.turns, 0.25)),
    ),
    spiralLines: 0,
    ringsPerTurn: 0,
    size,
  });
  const { rows, cols, copies, count } = shell.grid;
  const U = cols - 1; // without the repeated seam column
  const P = shell.positions;

  // Three.js (X, Y = z, Z = −y)  →  print (x, y, z) with z up
  const src = (c, i, j) => {
    const k = (c * count + i * cols + j) * 3;
    return [P[k], -P[k + 2], P[k + 1]];
  };

  const nPer = rows * U;
  const pos = new Float32Array(copies * nPer * 2 * 3);
  const source = new Int32Array(copies * nPer * 2),
    inside = new Uint8Array(copies * nPer * 2);
  const tris = [];
  const outer = (c, i, j) => c * nPer * 2 + i * U + ((j + U) % U);
  const inner = (c, i, j) => outer(c, i, j) + nPer;

  for (let c = 0; c < copies; c++) {
    const O = [];
    for (let i = 0; i < rows; i++) {
      const ring = [];
      for (let j = 0; j < U; j++) ring.push(src(c, i, j));
      O.push(ring);
    }
    // Outward normals and thickness per ring
    for (let i = 0; i < rows; i++) {
      const ring = O[i];
      const ctr = [0, 0, 0];
      for (const p of ring) {
        ctr[0] += p[0] / U;
        ctr[1] += p[1] / U;
        ctr[2] += p[2] / U;
      }
      let minR = Infinity;
      for (const p of ring) minR = Math.min(minR, Math.hypot(p[0] - ctr[0], p[1] - ctr[1], p[2] - ctr[2]));
      const t = Math.min(wall, 0.45 * minR);
      const prev = O[Math.max(0, i - 1)],
        next = O[Math.min(rows - 1, i + 1)];
      // Normal of the ring plane (Newell's method), only at the ends
      let planeN = null;
      if (i === 0 || i === rows - 1) {
        const nn = [0, 0, 0];
        for (let j = 0; j < U; j++) {
          const p = ring[j],
            q = ring[(j + 1) % U];
          nn[0] += (p[1] - q[1]) * (p[2] + q[2]);
          nn[1] += (p[2] - q[2]) * (p[0] + q[0]);
          nn[2] += (p[0] - q[0]) * (p[1] + q[1]);
        }
        planeN = norm(nn);
        if (!planeN[0] && !planeN[1] && !planeN[2]) planeN = null;
      }
      for (let j = 0; j < U; j++) {
        const p = ring[j];
        const dT = sub(next[j], prev[j]);
        const dP = sub(ring[(j + 1) % U], ring[(j - 1 + U) % U]);
        let n = norm(cross(dT, dP));
        const away = sub(p, ctr);
        if (dot(n, away) < 0) n = [-n[0], -n[1], -n[2]];
        if (!Number.isFinite(n[0]) || (n[0] === 0 && n[1] === 0 && n[2] === 0)) n = norm(away);
        // At the end rings the wall is offset within the plane of the ring, so the
        // lip of the aperture and the cap at the apex are flat and the inner wall
        // does not stick out past the edge (the tube widens as it grows)
        if (planeN) {
          const along = dot(n, planeN);
          const inPlane = norm([n[0] - along * planeN[0], n[1] - along * planeN[1], n[2] - along * planeN[2]]);
          if (inPlane[0] || inPlane[1] || inPlane[2]) n = inPlane;
        }
        source[outer(c, i, j)] = source[inner(c, i, j)] = c * count + i * cols + j;
        inside[inner(c, i, j)] = 1;
        const o = outer(c, i, j) * 3,
          q = inner(c, i, j) * 3;
        pos[o] = p[0];
        pos[o + 1] = p[1];
        pos[o + 2] = p[2];
        pos[q] = p[0] - n[0] * t;
        pos[q + 1] = p[1] - n[1] * t;
        pos[q + 2] = p[2] - n[2] * t;
      }
    }

    // Because the tube widens, near the ends the inner wall would cross the planes
    // of the apex and of the aperture: it is clipped against them so it does not
    // stick out. Only in the stretch of tube closest to each end (END_WINDOW
    // radians): those planes contain the coiling axis and cut through the other
    // whorls, which must not be touched.
    const centroid = (ring) => [0, 1, 2].map((a) => ring.reduce((s, p) => s + p[a], 0) / U);
    const newell = (ring) => {
      const nn = [0, 0, 0];
      for (let j = 0; j < U; j++) {
        const p = ring[j],
          q = ring[(j + 1) % U];
        nn[0] += (p[1] - q[1]) * (p[2] + q[2]);
        nn[1] += (p[2] - q[2]) * (p[0] + q[0]);
        nn[2] += (p[0] - q[0]) * (p[1] + q[1]);
      }
      return norm(nn);
    };
    if (rows > 2) {
      const near = Math.min(rows - 1, Math.ceil(END_WINDOW / ((2 * Math.PI * Math.max(shape.turns, 0.01)) / (rows - 1))));
      for (const [end, inside, from, to] of [
        [0, 1, 0, near],
        [rows - 1, rows - 2, rows - 1 - near, rows - 1],
      ]) {
        const c0 = centroid(O[end]);
        let pn = newell(O[end]);
        if (!pn[0] && !pn[1] && !pn[2]) continue;
        // The normal points out of the solid (away from the neighbouring ring)
        if (dot(pn, sub(centroid(O[inside]), c0)) > 0) pn = pn.map((v) => -v);
        for (let i = from; i <= to; i++) {
          for (let j = 0; j < U; j++) {
            const q = inner(c, i, j) * 3;
            const d = (pos[q] - c0[0]) * pn[0] + (pos[q + 1] - c0[1]) * pn[1] + (pos[q + 2] - c0[2]) * pn[2];
            if (d > 0) {
              pos[q] -= d * pn[0];
              pos[q + 1] -= d * pn[1];
              pos[q + 2] -= d * pn[2];
            }
          }
        }
      }
    }

    // Faces with a consistent orientation by construction: every edge is shared
    // by two triangles traversing it in opposite directions, also where the outer
    // wall, the inner wall and the rings at the aperture and the apex meet.
    const start = tris.length;
    for (let i = 0; i < rows - 1; i++) {
      for (let j = 0; j < U; j++) {
        tris.push(outer(c, i, j), outer(c, i + 1, j), outer(c, i, j + 1));
        tris.push(outer(c, i, j + 1), outer(c, i + 1, j), outer(c, i + 1, j + 1));
        tris.push(inner(c, i, j), inner(c, i, j + 1), inner(c, i + 1, j));
        tris.push(inner(c, i, j + 1), inner(c, i + 1, j + 1), inner(c, i + 1, j));
      }
    }
    const last = rows - 1;
    for (let j = 0; j < U; j++) {
      // aperture
      tris.push(outer(c, last, j + 1), outer(c, last, j), inner(c, last, j));
      tris.push(outer(c, last, j + 1), inner(c, last, j), inner(c, last, j + 1));
      // apex
      tris.push(outer(c, 0, j), outer(c, 0, j + 1), inner(c, 0, j + 1));
      tris.push(outer(c, 0, j), inner(c, 0, j + 1), inner(c, 0, j));
    }
    // If the faces point inwards (it depends on the handedness and the reflection), flip them all
    const part = { positions: pos, indices: tris.slice(start) };
    if (signedVolume(part) < 0) {
      for (let k = start; k < tris.length; k += 3) {
        const tmp = tris[k + 1];
        tris[k + 1] = tris[k + 2];
        tris[k + 2] = tmp;
      }
    }
  }

  // Base at z = 0, centred in x and y
  let min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity];
  for (let k = 0; k < pos.length; k += 3) {
    for (let a = 0; a < 3; a++) {
      if (pos[k + a] < min[a]) min[a] = pos[k + a];
      if (pos[k + a] > max[a]) max[a] = pos[k + a];
    }
  }
  // With very thick walls on strongly curved surfaces the inner wall can stick out
  // slightly from the outer one: the mesh is rescaled so that its largest
  // dimension is exactly the requested size
  const fit = size / Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]);
  const off = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, min[2]];
  for (let k = 0; k < pos.length; k += 3) for (let a = 0; a < 3; a++) pos[k + a] = (pos[k + a] - off[a]) * fit;

  return {
    positions: pos,
    indices: new Uint32Array(tris),
    dims: [0, 1, 2].map((a) => (max[a] - min[a]) * fit),
    // Largest spine in millimetres (to warn when spines are too thin to print)
    spine: shell.spine && { height: shell.spine.height * fit, base: shell.spine.base * fit },
    source,
    inside,
    surface: { uvs: shell.uvs, colors: shell.colors },
  };
}

/**
 * Rows per whorl that make the cells of a mesh with `cells` cells around the aperture
 * about as long as they are wide. The shell is self-similar, so the ratio is the
 * same everywhere and is measured at the aperture: its length against how far it
 * moves along the spiral in one whorl.
 * @param {{ positions: ArrayLike<number>, grid: { rows: number, cols: number } }} shell
 * @param {number} segPerTurn  rows per whorl of that shell's grid
 * @param {number} cells
 */
export function squareRowsPerTurn({ positions: P, grid: { rows, cols } }, segPerTurn, cells) {
  const at = (i, j) => 3 * (i * cols + j);
  const dist = (a, b) => Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]);
  const last = rows - 1;
  let around = 0,
    along = 0;
  for (let j = 0; j < cols - 1; j++) {
    around += dist(at(last, j), at(last, j + 1));
    along += dist(at(last, j), at(last - 1, j));
  }
  along /= cols - 1;
  return Math.max(2, Math.round((cells * along * segPerTurn) / (around || 1)));
}

/** Vertices of the fine grid a printable mesh is drawn on, at most (both valves together). */
export const SPARSE_MESH_VERTICES = 200000;

/**
 * Rows per whorl of a printable mesh: as many as make its cells about square, but
 * no more than keep the fine grid it is drawn on within SPARSE_MESH_VERTICES. Tight
 * coils with many whorls (D near 1, N up to 20) would otherwise need a million
 * vertices and millions of triangles; there the cells come out longer than wide.
 * @param {number} square  rows per whorl for square cells (squareRowsPerTurn)
 * @param {number} cells  cells around the aperture
 * @param {number} step  fine cells in each cell
 * @param {number} turns  whorls of the shell
 * @param {number} [copies]  valves built (2 with the mirror valve)
 */
export function sparseMeshRows(square, cells, step, turns, copies = 1) {
  // Rows of the fine grid that fit, less two for the apex row and the rounding of N
  const budget = Math.floor((SPARSE_MESH_VERTICES / (copies * (cells * step + 1)) - 2) / (step * Math.max(turns, 0.25)));
  return Math.max(2, Math.min(square, budget));
}

/**
 * The drawing of a printable mesh with `cells` cells around the aperture, for
 * buildWireMesh: a grid with about square cells (within SPARSE_MESH_VERTICES), each
 * drawn over `step` cells of a finer grid so that the tubes follow the surface.
 * The proportions of the cells are measured on a probe of at most one whorl, as the
 * shell is self-similar.
 * @param {(p: object) => { positions: Float32Array, uvs: Float32Array, colors: Float32Array,
 *   grid: { rows: number, cols: number, copies: number, count: number } }} gridAt
 *   builds the shell with some settings changed (buildShell with the current shape)
 * @param {number} cells
 * @param {{ W: number, turns: number, mirror?: boolean }} shape
 */
export function sparsePrintMesh(gridAt, cells, { W, turns, mirror = false }) {
  const step = Math.ceil(48 / cells);
  const probeRows = Math.round(2 * cells * Math.max(1, Math.log10(W))) * step;
  const probe = gridAt({ grow: 1, turns: Math.min(turns, 1), segPhi: cells * step, segPerTurn: probeRows });
  const rows = sparseMeshRows(squareRowsPerTurn(probe, probeRows, cells), cells, step, turns, mirror ? 2 : 1);
  const shell = gridAt({ grow: 1, segPhi: cells * step, segPerTurn: rows * step });
  return { positions: shell.positions, segments: sparseMeshEdges(shell.grid, step), surface: shell, rows };
}

/**
 * A sparser mesh drawn on a finer grid: every `step`-th growth line (counted from
 * the aperture, plus the apex) and every `step`-th spiral line, and one diagonal
 * across each cell, as in the triangles of the surface. The lines follow the fine
 * grid, so they lie on the surface and keep its curvature.
 * @param {{ rows: number, cols: number, copies: number, count: number }} grid
 *   the grid of a built shell (cols − 1 a multiple of `step`)
 * @param {number} step  fine cells in each cell of the sparse mesh
 * @returns {Uint32Array}  pairs of vertex indices
 */
export function sparseMeshEdges({ rows, cols, copies, count }, step) {
  const segPhi = cols - 1,
    last = rows - 1;
  const lineRows = [];
  for (let i = last; i > 0; i -= step) lineRows.push(i);
  lineRows.push(0);
  lineRows.reverse();
  const out = [];
  for (let c = 0; c < copies; c++) {
    const v = (i, j) => c * count + i * cols + (j % segPhi);
    for (const i of lineRows) for (let j = 0; j < segPhi; j++) out.push(v(i, j), v(i, j + 1));
    for (let j = 0; j < segPhi; j += step) for (let i = 0; i < last; i++) out.push(v(i, j), v(i + 1, j));
    // Diagonals from (row a, column j + step) to (row b, column j); near the apex the
    // first cell can be lower than it is wide
    for (let m = 0; m + 1 < lineRows.length; m++) {
      const a = lineRows[m],
        d = lineRows[m + 1] - a;
      for (let j = 0; j < segPhi; j += step)
        for (let t = 0; t < d; t++)
          out.push(v(a + t, j + step - Math.round((t * step) / d)), v(a + t + 1, j + step - Math.round(((t + 1) * step) / d)));
    }
  }
  return new Uint32Array(out);
}

/**
 * Printable wire model: every line of a drawing (the growth and spiral lines, or
 * the edges of the mesh) becomes a tube of the given diameter, in millimetres.
 *
 * - Segments that continue one another (turning less than 45° where they meet)
 *   are joined into one tube, so a line is a single smooth tube and only crossing
 *   lines overlap. Each tube is a closed, outward-facing solid; where tubes cross
 *   they overlap, and slicers merge overlapping volumes.
 * - Points closer than the radius are merged along each tube: near the apex,
 *   where the lines are closer than the tubes are wide, the tubes fuse into a solid
 *   tip instead of folding over themselves.
 * - The frame of each tube is carried along it (parallel transport), and closed
 *   lines (growth lines) spread its twist along the loop so they close smoothly.
 * - Print coordinates as in buildPrintMesh: z = coiling axis, base at z = 0,
 *   centred in x and y, the largest dimension equal to `size`.
 * @param {{ positions: ArrayLike<number>, segments: ArrayLike<number> }} drawing
 *   points in the frame of the 3D view (y up) and pairs of indices into them
 * @param {{ size?: number, diameter?: number, sides?: number }} [opt]
 * @returns {{ positions: Float32Array, indices: Uint32Array, dims: number[], tubes: number, source: Int32Array }}
 *   source: the point of the drawing each vertex comes from (for printColours)
 */
export function buildWireMesh({ positions: P, segments }, { size = 80, diameter = 1.2, sides = 8 } = {}) {
  // Points used, in print coordinates (Three.js (X, Y, Z) → (X, −Z, Y)), scaled so
  // that the centre lines leave room for the tubes within the size
  const used = new Set(Array.from(segments));
  let lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  const at = (i) => [P[i * 3], -P[i * 3 + 2], P[i * 3 + 1]];
  for (const i of used) {
    const p = at(i);
    for (let a = 0; a < 3; a++) {
      lo[a] = Math.min(lo[a], p[a]);
      hi[a] = Math.max(hi[a], p[a]);
    }
  }
  const extent = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) || 1;
  const scale = Math.max(size - diameter, size * 0.5) / extent;
  const r = diameter / 2;

  // Weld points at the same place (the seam of the surface and its repeated column)
  const eps = 1e-4;
  const ids = new Map(),
    pts = [],
    first = [];
  const weld = new Map();
  for (const i of used) {
    const p = at(i).map((v) => v * scale);
    const key = p.map((v) => Math.round(v / eps)).join(',');
    if (!ids.has(key)) {
      ids.set(key, pts.length);
      pts.push(p);
      first.push(i);
    }
    weld.set(i, ids.get(key));
  }
  // Unique edges between different points, and the edges at each point
  const edges = [];
  const seen = new Set();
  for (let k = 0; k < segments.length; k += 2) {
    let a = weld.get(segments[k]),
      b = weld.get(segments[k + 1]);
    if (a === b) continue;
    if (a > b) [a, b] = [b, a];
    const key = a * 2 ** 26 + b;
    if (seen.has(key)) continue;
    seen.add(key);
    edges.push([a, b]);
  }
  const at2 = pts.map(() => []);
  edges.forEach(([a, b], e) => {
    at2[a].push(e);
    at2[b].push(e);
  });

  // Chains of edges that continue one another
  const usedEdge = new Uint8Array(edges.length);
  const other = (e, v) => (edges[e][0] === v ? edges[e][1] : edges[e][0]);
  const dir = (a, b) => norm(sub(pts[b], pts[a]));
  const extend = (line) => {
    for (;;) {
      const n = line.length;
      const v = line[n - 1],
        d = dir(line[n - 2], v);
      let best = -1,
        bestDot = 0.7; // at most 45° of turn
      for (const e of at2[v]) {
        if (usedEdge[e]) continue;
        const c = dot(d, dir(v, other(e, v)));
        if (c > bestDot) {
          bestDot = c;
          best = e;
        }
      }
      if (best < 0) return false;
      usedEdge[best] = 1;
      const w = other(best, v);
      if (w === line[0]) return true; // closed
      line.push(w);
    }
  };
  const lines = [];
  for (let e = 0; e < edges.length; e++) {
    if (usedEdge[e]) continue;
    usedEdge[e] = 1;
    const line = [edges[e][0], edges[e][1]];
    let closed = extend(line);
    if (!closed) {
      line.reverse();
      closed = extend(line);
    }
    lines.push({ pts: line.map((v) => pts[v]), src: line.map((v) => first[v]), closed });
  }

  const pos = [],
    tris = [],
    src = [];
  let tubes = 0;
  const minStep = r;
  for (const line of lines) {
    // Points closer than the radius are merged (the ends are kept)
    const q = [line.pts[0]],
      qs = [line.src[0]];
    for (let k = 1; k < line.pts.length; k++) {
      const last = k === line.pts.length - 1 && !line.closed;
      if (Math.hypot(...sub(line.pts[k], q[q.length - 1])) >= minStep) (q.push(line.pts[k]), qs.push(line.src[k]));
      else if (last && q.length > 1) ((q[q.length - 1] = line.pts[k]), (qs[qs.length - 1] = line.src[k]));
    }
    let closed = line.closed;
    if (closed && q.length > 3 && Math.hypot(...sub(q[q.length - 1], q[0])) < minStep) (q.pop(), qs.pop());
    if (closed && q.length < 3) closed = false;
    if (q.length < 2) continue;
    const m = q.length;
    // Tangents (the direction between neighbours) and frames carried along
    const T = q.map((_, k) => {
      const a = closed ? q[(k - 1 + m) % m] : q[Math.max(0, k - 1)];
      const b = closed ? q[(k + 1) % m] : q[Math.min(m - 1, k + 1)];
      return norm(sub(b, a));
    });
    if (T.some((t) => !Number.isFinite(t[0]))) continue;
    const perp = (t) => norm(Math.abs(t[0]) < 0.9 ? cross(t, [1, 0, 0]) : cross(t, [0, 1, 0]));
    const transport = (n, t) => {
      const v = norm(
        sub(
          n,
          t.map((x) => x * dot(n, t)),
        ),
      );
      return Number.isFinite(v[0]) && (v[0] || v[1] || v[2]) ? v : perp(t);
    };
    const N = [perp(T[0])];
    for (let k = 1; k < m; k++) N.push(transport(N[k - 1], T[k]));
    let twist = 0;
    if (closed) {
      const back = transport(N[m - 1], T[0]);
      twist = Math.atan2(dot(cross(N[0], back), T[0]), dot(N[0], back));
    }
    const base = pos.length / 3;
    for (let k = 0; k < m; k++) {
      const B = cross(T[k], N[k]);
      const w = closed ? (-twist * k) / m : 0;
      for (let j = 0; j < sides; j++) {
        const a = (2 * Math.PI * j) / sides + w;
        const c = Math.cos(a) * r,
          s = Math.sin(a) * r;
        pos.push(q[k][0] + c * N[k][0] + s * B[0], q[k][1] + c * N[k][1] + s * B[1], q[k][2] + c * N[k][2] + s * B[2]);
        src.push(qs[k]);
      }
    }
    const v = (k, j) => base + (k % m) * sides + (j % sides);
    for (let k = 0; k < (closed ? m : m - 1); k++) {
      for (let j = 0; j < sides; j++) {
        tris.push(v(k, j), v(k, j + 1), v(k + 1, j));
        tris.push(v(k, j + 1), v(k + 1, j + 1), v(k + 1, j));
      }
    }
    if (!closed) {
      // Flat caps at both ends
      const c0 = pos.length / 3;
      pos.push(...q[0]);
      src.push(qs[0]);
      const c1 = pos.length / 3;
      pos.push(...q[m - 1]);
      src.push(qs[m - 1]);
      for (let j = 0; j < sides; j++) {
        tris.push(c0, v(0, j + 1), v(0, j));
        tris.push(c1, v(m - 1, j), v(m - 1, j + 1));
      }
    }
    tubes++;
  }

  // Base at z = 0, centred in x and y, the largest dimension exactly the size
  const out = new Float32Array(pos);
  lo = [Infinity, Infinity, Infinity];
  hi = [-Infinity, -Infinity, -Infinity];
  for (let k = 0; k < out.length; k += 3) {
    for (let a = 0; a < 3; a++) {
      lo[a] = Math.min(lo[a], out[k + a]);
      hi[a] = Math.max(hi[a], out[k + a]);
    }
  }
  const fit = size / Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
  const off = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]];
  for (let k = 0; k < out.length; k += 3) for (let a = 0; a < 3; a++) out[k + a] = (out[k + a] - off[a]) * fit;
  return {
    positions: out,
    indices: new Uint32Array(tris),
    dims: [0, 1, 2].map((a) => (hi[a] - lo[a]) * fit),
    tubes,
    source: Int32Array.from(src),
  };
}

/**
 * Checks that the mesh is closed and consistently oriented: every directed edge
 * appears exactly once and its reverse appears exactly once.
 * @returns {number} number of offending edges (0 for a valid mesh)
 */
export function checkClosed({ indices }) {
  const edges = new Map();
  for (let t = 0; t < indices.length; t += 3) {
    for (let e = 0; e < 3; e++) {
      const a = indices[t + e],
        b = indices[t + ((e + 1) % 3)];
      const key = `${a},${b}`;
      edges.set(key, (edges.get(key) || 0) + 1);
    }
  }
  let bad = 0;
  for (const [key, n] of edges) {
    const [a, b] = key.split(',');
    if (n !== 1 || edges.get(`${b},${a}`) !== 1) bad++;
  }
  return bad;
}

/** Signed volume (mm³): positive if the faces point outwards. */
export function signedVolume({ positions: p, indices: ix }) {
  let v = 0;
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t] * 3,
      b = ix[t + 1] * 3,
      c = ix[t + 2] * 3;
    v +=
      p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) -
      p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) +
      p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]);
  }
  return v / 6;
}

/** Binary STL. */
export function toSTL({ positions: p, indices: ix }, name = 'shell') {
  const n = ix.length / 3;
  const buf = new ArrayBuffer(84 + n * 50);
  const dv = new DataView(buf);
  const header = `Coiling Shells: ${name}`.slice(0, 79);
  for (let i = 0; i < header.length; i++) dv.setUint8(i, header.charCodeAt(i) & 0x7f);
  dv.setUint32(80, n, true);
  let o = 84;
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t] * 3,
      b = ix[t + 1] * 3,
      c = ix[t + 2] * 3;
    const nrm = norm(
      cross([p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]], [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]]),
    );
    for (const x of [
      ...nrm.map((v) => (Number.isFinite(v) ? v : 0)),
      p[a],
      p[a + 1],
      p[a + 2],
      p[b],
      p[b + 1],
      p[b + 2],
      p[c],
      p[c + 1],
      p[c + 2],
    ]) {
      dv.setFloat32(o, x, true);
      o += 4;
    }
    o += 2; // attribute byte count
  }
  return new Uint8Array(buf);
}

/**
 * 3MF (a ZIP package with the model in millimetres). Asynchronous: the model
 * is compressed when the runtime supports CompressionStream.
 *
 * With colours (printColours), they are written as a colour group of the 3MF
 * Materials and Properties extension: one colour per vertex, blended across each
 * triangle (full colour), or one colour per triangle (`perTriangle`, the colour
 * of most of its vertices), so that each triangle can be given a filament.
 * @param {{ positions: ArrayLike<number>, indices: ArrayLike<number> }} mesh
 * @param {string} [name]
 * @param {{ colours?: Uint8Array | null, perTriangle?: boolean }} [opt]  colours: r, g, b of each vertex
 */
export async function to3MF({ positions: p, indices: ix }, name = 'Shell', { colours = null, perTriangle = false } = {}) {
  const v = [];
  for (let k = 0; k < p.length; k += 3) v.push(`<vertex x="${r(p[k])}" y="${r(p[k + 1])}" z="${r(p[k + 2])}"/>`);
  // Colour of each vertex as an index into the colour group
  let group = '',
    props = '';
  const ci = colours && new Int32Array(p.length / 3);
  if (colours) {
    const index = new Map(),
      list = [];
    for (let k = 0; k < ci.length; k++) {
      const key = (colours[3 * k] << 16) | (colours[3 * k + 1] << 8) | colours[3 * k + 2];
      if (!index.has(key)) {
        index.set(key, list.length);
        list.push(key);
      }
      ci[k] = index.get(key);
    }
    group = `<m:colorgroup id="2">${list.map((key) => `<m:color color="#${key.toString(16).padStart(6, '0').toUpperCase()}"/>`).join('')}</m:colorgroup>`;
    props = ' pid="2" pindex="0"';
  }
  const t = [];
  for (let k = 0; k < ix.length; k += 3) {
    const [a, b, c] = [ix[k], ix[k + 1], ix[k + 2]];
    let attr = '';
    if (ci && perTriangle) {
      const most = ci[b] === ci[c] ? ci[b] : ci[a];
      attr = ` pid="2" p1="${most}"`;
    } else if (ci) attr = ` pid="2" p1="${ci[a]}" p2="${ci[b]}" p3="${ci[c]}"`;
    t.push(`<triangle v1="${a}" v2="${b}" v3="${c}"${attr}/>`);
  }
  const esc = (s) => s.replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]);
  const model = `<?xml version="1.0" encoding="UTF-8"?>
<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"${colours ? ' xmlns:m="http://schemas.microsoft.com/3dmanufacturing/material/2015/02"' : ''}>
<metadata name="Title">${esc(name)}</metadata>
<metadata name="Application">Coiling Shells: Form and Colour</metadata>
<resources>${group}<object id="1" type="model" name="${esc(name)}"${props}><mesh>
<vertices>${v.join('')}</vertices>
<triangles>${t.join('')}</triangles>
</mesh></object></resources>
<build><item objectid="1"/></build>
</model>`;
  const types = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>`;
  const rels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>`;
  return zip([
    ['[Content_Types].xml', types],
    ['_rels/.rels', rels],
    ['3D/3dmodel.model', model],
  ]);
}

const r = (x) => +x.toFixed(4);

// ---------------------------------------------------------------------------
// Minimal ZIP writer (deflate via CompressionStream when available, otherwise stored)
// ---------------------------------------------------------------------------

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

async function deflateRaw(data) {
  if (typeof CompressionStream === 'undefined') return null;
  try {
    const stream = new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  } catch {
    return null;
  }
}

export async function zip(files) {
  const enc = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  for (const [name, content] of files) {
    const nameB = enc.encode(name);
    const data = typeof content === 'string' ? enc.encode(content) : content;
    const crc = crc32(data);
    const packed = await deflateRaw(data);
    const method = packed ? 8 : 0;
    const body = packed || data;
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(8, method, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, body.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, nameB.length, true);
    parts.push(new Uint8Array(local.buffer), nameB, body);

    const cd = new DataView(new ArrayBuffer(46));
    cd.setUint32(0, 0x02014b50, true);
    cd.setUint16(4, 20, true);
    cd.setUint16(6, 20, true);
    cd.setUint16(10, method, true);
    cd.setUint32(16, crc, true);
    cd.setUint32(20, body.length, true);
    cd.setUint32(24, data.length, true);
    cd.setUint16(28, nameB.length, true);
    cd.setUint32(42, offset, true);
    central.push(new Uint8Array(cd.buffer), nameB);
    offset += 30 + nameB.length + body.length;
  }
  const cdSize = central.reduce((s, b) => s + b.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, cdSize, true);
  end.setUint32(16, offset, true);
  const all = [...parts, ...central, new Uint8Array(end.buffer)];
  const out = new Uint8Array(all.reduce((s, b) => s + b.length, 0));
  let o = 0;
  for (const b of all) {
    out.set(b, o);
    o += b.length;
  }
  return out;
}

// ---------------------------------------------------------------------------

function sub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function norm(a) {
  const l = Math.hypot(a[0], a[1], a[2]);
  return l ? [a[0] / l, a[1] / l, a[2] / l] : [0, 0, 0];
}
