// Meshes: reading binary glTF (GLB) files, sampling points on a surface and a
// k-d tree for nearest-neighbour queries.
import { readFileSync } from 'node:fs';
import { rng } from '../../../js/model/numeric.js';

const COMPONENTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const TYPED = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };

/** 4×4 column-major matrix product. */
function mul(a, b) {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
}

/** The local matrix of a glTF node (matrix, or translation · rotation · scale). */
function nodeMatrix(node) {
  if (node.matrix) return node.matrix;
  const [x, y, z, w] = node.rotation ?? [0, 0, 0, 1];
  const [sx, sy, sz] = node.scale ?? [1, 1, 1];
  const [tx, ty, tz] = node.translation ?? [0, 0, 0];
  return [
    (1 - 2 * (y * y + z * z)) * sx,
    2 * (x * y + z * w) * sx,
    2 * (x * z - y * w) * sx,
    0,
    2 * (x * y - z * w) * sy,
    (1 - 2 * (x * x + z * z)) * sy,
    2 * (y * z + x * w) * sy,
    0,
    2 * (x * z + y * w) * sz,
    2 * (y * z - x * w) * sz,
    (1 - 2 * (x * x + y * y)) * sz,
    0,
    tx,
    ty,
    tz,
    1,
  ];
}

/**
 * Reads the triangles of a GLB file, with the transforms of its nodes applied.
 * @returns {{ positions: Float64Array, indices: Uint32Array }}
 */
export function readGlb(path) {
  const buf = readFileSync(path);
  if (buf.toString('ascii', 0, 4) !== 'glTF') throw new Error(`${path} is not a binary glTF file`);
  let off = 12,
    gltf = null,
    bin = null;
  while (off < buf.length) {
    const len = buf.readUInt32LE(off),
      type = buf.readUInt32LE(off + 4);
    const chunk = buf.subarray(off + 8, off + 8 + len);
    if (type === 0x4e4f534a) gltf = JSON.parse(chunk.toString('utf8'));
    else if (type === 0x004e4942) bin = chunk;
    off += 8 + len;
  }
  const compressed = (gltf.extensionsUsed ?? []).filter((e) => /draco|meshopt|quantization/i.test(e));
  if (compressed.length) throw new Error(`compressed meshes are not supported: ${compressed}`);
  const accessor = (i) => {
    const a = gltf.accessors[i];
    const view = gltf.bufferViews[a.bufferView];
    const T = TYPED[a.componentType],
      comps = COMPONENTS[a.type];
    const start = bin.byteOffset + (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const stride = view.byteStride ?? comps * T.BYTES_PER_ELEMENT;
    const out = new Float64Array(a.count * comps);
    const dv = new DataView(bin.buffer);
    const get = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' }[
      a.componentType
    ];
    for (let k = 0; k < a.count; k++)
      for (let c = 0; c < comps; c++) out[k * comps + c] = dv[get](start + k * stride + c * T.BYTES_PER_ELEMENT, true);
    return out;
  };
  const pos = [],
    idx = [];
  let base = 0;
  const visit = (n, parent) => {
    const node = gltf.nodes[n];
    const m = mul(parent, nodeMatrix(node));
    if (node.mesh !== undefined)
      for (const prim of gltf.meshes[node.mesh].primitives) {
        if ((prim.mode ?? 4) !== 4) continue; // triangles only
        const p = accessor(prim.attributes.POSITION);
        const count = p.length / 3;
        for (let k = 0; k < count; k++) {
          const [x, y, z] = [p[3 * k], p[3 * k + 1], p[3 * k + 2]];
          pos.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]);
        }
        const ind = prim.indices !== undefined ? accessor(prim.indices) : Float64Array.from({ length: count }, (_, k) => k);
        for (const i of ind) idx.push(base + i);
        base += count;
      }
    for (const c of node.children ?? []) visit(c, m);
  };
  const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  for (const n of gltf.scenes[gltf.scene ?? 0].nodes) visit(n, I);
  return { positions: Float64Array.from(pos), indices: Uint32Array.from(idx) };
}

/**
 * Points sampled uniformly on the surface (with probability proportional to the
 * area of each triangle), with the unit normal of their triangle.
 * @param {{ positions: ArrayLike<number>, indices: ArrayLike<number> }} mesh
 */
export function samplePoints(mesh, count, seed = 1) {
  const { positions: P, indices: I } = mesh;
  const nt = I.length / 3;
  const cum = new Float64Array(nt);
  const normals = new Float64Array(nt * 3);
  let total = 0;
  for (let t = 0; t < nt; t++) {
    const [a, b, c] = [I[3 * t] * 3, I[3 * t + 1] * 3, I[3 * t + 2] * 3];
    const u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]];
    const v = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const area = Math.hypot(...n) / 2;
    total += area;
    cum[t] = total;
    if (area > 0) for (let k = 0; k < 3; k++) normals[3 * t + k] = n[k] / (2 * area);
  }
  const rand = rng(seed);
  const points = new Float64Array(count * 3),
    pnormals = new Float64Array(count * 3);
  for (let s = 0; s < count; s++) {
    const target = rand() * total;
    let lo = 0,
      hi = nt - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    let r1 = rand(),
      r2 = rand();
    if (r1 + r2 > 1) [r1, r2] = [1 - r1, 1 - r2];
    const [a, b, c] = [I[3 * lo] * 3, I[3 * lo + 1] * 3, I[3 * lo + 2] * 3];
    for (let k = 0; k < 3; k++) {
      points[3 * s + k] = P[a + k] + r1 * (P[b + k] - P[a + k]) + r2 * (P[c + k] - P[a + k]);
      pnormals[3 * s + k] = normals[3 * lo + k];
    }
  }
  return { points, normals: pnormals, area: total };
}

/** A k-d tree over 3D points, for nearest-neighbour distances. */
export class KdTree {
  constructor(points) {
    this.p = points;
    const n = points.length / 3;
    this.idx = Uint32Array.from({ length: n }, (_, i) => i);
    this.nodes = [];
    this.root = this.build(0, n, 0);
  }
  build(lo, hi, depth) {
    if (hi - lo <= 8) {
      this.nodes.push({ lo, hi, leaf: true });
      return this.nodes.length - 1;
    }
    const axis = depth % 3,
      mid = (lo + hi) >> 1;
    const sub = Array.from(this.idx.subarray(lo, hi)).sort((a, b) => this.p[3 * a + axis] - this.p[3 * b + axis]);
    this.idx.set(sub, lo);
    const node = { axis, split: this.p[3 * this.idx[mid] + axis], leaf: false };
    this.nodes.push(node);
    const id = this.nodes.length - 1;
    node.left = this.build(lo, mid, depth + 1);
    node.right = this.build(mid, hi, depth + 1);
    return id;
  }
  /** Index of the nearest point to (x, y, z) and its distance. */
  nearestIndex(x, y, z) {
    let best = Infinity,
      bi = -1;
    const p = this.p,
      q = [x, y, z];
    const visit = (id) => {
      const node = this.nodes[id];
      if (node.leaf) {
        for (let k = node.lo; k < node.hi; k++) {
          const i = 3 * this.idx[k];
          const d = (p[i] - x) ** 2 + (p[i + 1] - y) ** 2 + (p[i + 2] - z) ** 2;
          if (d < best) ((best = d), (bi = this.idx[k]));
        }
        return;
      }
      const diff = q[node.axis] - node.split;
      visit(diff < 0 ? node.left : node.right);
      if (diff * diff < best) visit(diff < 0 ? node.right : node.left);
    };
    visit(this.root);
    return { i: bi, d: Math.sqrt(best) };
  }
  /** Distance from (x, y, z) to the nearest point. */
  nearest(x, y, z) {
    return this.nearestIndex(x, y, z).d;
  }
}
