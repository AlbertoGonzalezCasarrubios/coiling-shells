// Tests for the printable mesh and the STL / 3MF writers (js/export3d.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inflateRawSync } from 'node:zlib';
import {
  buildPrintMesh,
  buildWireMesh,
  checkClosed,
  signedVolume,
  SPARSE_MESH_VERTICES,
  sparseMeshEdges,
  sparseMeshRows,
  sparsePrintMesh,
  squareRowsPerTurn,
  toSTL,
  to3MF,
} from '../js/export/export3d.js';
import { buildShell } from '../js/model/raup.js';
import { PRESETS, ORNAMENT_PRESETS } from '../js/model/presets.js';
import { insideColour, printColours } from '../js/export/print-colour.js';
import * as THREE from 'three';

const base = { W: 2.4, D: 0.08, T: 1.6, S: 1, turns: 4.5, hand: 1, mirror: false };

function assertPrintable(mesh, size, label) {
  assert.equal(checkClosed(mesh), 0, `${label}: closed and consistently oriented`);
  assert.ok(signedVolume(mesh) > 0, `${label}: outward-facing`);
  assert.ok(mesh.positions.every(Number.isFinite), `${label}: finite`);
  assert.ok(Math.abs(Math.max(...mesh.dims) - size) < 1e-3, `${label}: exact size`);
  let zMin = Infinity;
  for (let k = 2; k < mesh.positions.length; k += 3) zMin = Math.min(zMin, mesh.positions[k]);
  assert.ok(Math.abs(zMin) < 1e-3, `${label}: base at z = 0`);
}

test('every shape preset gives a closed, outward, correctly sized solid', () => {
  for (const [key, p] of Object.entries(PRESETS)) {
    assertPrintable(buildPrintMesh(p, { size: 80, wall: 1.2 }), 80, key);
  }
});

test('ornamented shells (ribs, cords, nodules, varices, spines, keel) give valid solids', () => {
  const ornaments = [
    { ribN: 16, ribH: 0.14, ribW: 0.3 },
    { cordN: 9, cordH: 0.07, cordW: 0.45 },
    { ribN: 22, ribH: 0.06, ribW: 0.3, cordN: 12, cordH: 0.06, cordW: 0.3 },
    { ribN: 14, ribH: 0.12, ribW: 0.5, cordN: 5, cordH: 0.1, cordW: 0.6, nodules: true },
    { ribN: 3, ribH: 0.4, ribW: 0.12, ribSkew: 0.6, cordN: 14, cordH: 0.4, cordW: 0.4 },
    { ribN: 12, ribH: 0.1, ribW: 0.4, spineN: 12, spineH: 0.55, spineW: 0.35, spinePos: 0.12, spineBoth: true },
    { keelH: 0.14, keelW: 0.08, cordN: 7, cordH: 0.04, ornGrowth: -0.8 },
  ];
  for (const key of ['caracol', 'turritella', 'nautilus']) {
    for (const o of ornaments) {
      assertPrintable(buildPrintMesh({ ...PRESETS[key], ...o }, { size: 80, wall: 1.2 }), 80, `${key} ${JSON.stringify(o)}`);
    }
  }
  for (const [key, p] of Object.entries(ORNAMENT_PRESETS)) {
    if (!p.shape) continue;
    assertPrintable(buildPrintMesh({ ...p.shape, ...p.orn }, { size: 80, wall: 1.2 }), 80, `ornament preset ${key}`);
  }
});

test('extreme parameters, walls and sizes still give valid solids', () => {
  const cases = [
    { W: 1.01, turns: 20 },
    { W: 10000, turns: 0.5 },
    { D: 0.9 },
    { T: 10 },
    { S: 0.5 },
    { S: 2 },
    { turns: 0.25 },
    { W: 1000, D: 0, T: 0.35, turns: 1, mirror: true },
    { hand: -1, mirror: true },
  ];
  for (const c of cases) {
    for (const [wall, size] of [
      [0.4, 30],
      [6, 250],
    ]) {
      assertPrintable(buildPrintMesh({ ...base, ...c }, { size, wall }), size, JSON.stringify({ ...c, wall, size }));
    }
  }
});

test('the wall thickness only changes the volume, not the outer shape', () => {
  const thin = buildPrintMesh(base, { size: 80, wall: 0.8 });
  const thick = buildPrintMesh(base, { size: 80, wall: 2 });
  assert.ok(signedVolume(thick) > 1.8 * signedVolume(thin));
  thin.dims.forEach((d, a) => assert.ok(Math.abs(d - thick.dims[a]) < 1e-3));
});

test('binary STL has the right header, triangle count and length', () => {
  const mesh = buildPrintMesh(base, { size: 80, wall: 1.2 });
  const stl = toSTL(mesh, 'test');
  const view = new DataView(stl.buffer);
  const n = mesh.indices.length / 3;
  assert.equal(view.getUint32(80, true), n);
  assert.equal(stl.length, 84 + 50 * n);
  assert.match(new TextDecoder().decode(stl.slice(0, 20)), /^Coiling Shells/);
});

/** Files of a ZIP package, with the compression method of each entry. */
function readZip(zip) {
  const dv = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  // End of central directory
  const eocd = zip.length - 22;
  assert.equal(dv.getUint32(eocd, true), 0x06054b50);
  const entries = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const files = {};
  const methods = new Set();
  for (let i = 0; i < entries; i++) {
    assert.equal(dv.getUint32(p, true), 0x02014b50);
    const method = dv.getUint16(p + 10, true);
    const csize = dv.getUint32(p + 20, true);
    const nameLen = dv.getUint16(p + 28, true);
    const local = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(zip.slice(p + 46, p + 46 + nameLen));
    const localName = dv.getUint16(local + 26, true);
    const data = zip.slice(local + 30 + localName, local + 30 + localName + csize);
    files[name] = new TextDecoder().decode(method === 8 ? inflateRawSync(data) : data);
    methods.add(method);
    p += 46 + nameLen;
  }
  return { files, methods };
}

test('3MF is a valid ZIP package with the model in millimetres', async () => {
  const mesh = buildPrintMesh(base, { size: 80, wall: 1.2 });
  const { files, methods } = readZip(await to3MF(mesh, 'Test shell'));
  assert.deepEqual([...methods], [8], 'compressed');
  assert.deepEqual(Object.keys(files).sort(), ['3D/3dmodel.model', '[Content_Types].xml', '_rels/.rels']);
  const model = files['3D/3dmodel.model'];
  assert.match(model, /unit="millimeter"/);
  assert.equal((model.match(/<vertex /g) || []).length, mesh.positions.length / 3);
  assert.equal((model.match(/<triangle /g) || []).length, mesh.indices.length / 3);
});

test('colour: every vertex knows where it comes from, and the 3MF stores the colours', async () => {
  // A record of 8 × 4 pixels: base colour, with the pigment in the columns 4–7
  const BASE = [240, 220, 190],
    PIG = [90, 40, 20],
    INNER = [250, 245, 240];
  const W = 8,
    H = 4;
  const pixels = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) pixels.set([...(x >= 4 ? PIG : BASE), 255], 4 * (y * W + x));
  const record = { width: W, height: H, pixels, base: BASE, pigment: PIG };
  const solid = buildPrintMesh(base, { size: 40, wall: 1.2 });
  const n = solid.positions.length / 3;
  assert.equal(solid.source.length, n);
  assert.equal(
    solid.inside.reduce((a, b) => a + b, 0),
    n / 2,
    'half the vertices on the inner wall',
  );
  assert.ok(solid.source.every((s) => s >= 0 && s < solid.surface.uvs.length / 2));
  const key = (c, v) => `${c[3 * v]},${c[3 * v + 1]},${c[3 * v + 2]}`;
  // For filaments: only the two colours of the pattern (and the inner colour given)
  const two = printColours(solid, solid.surface, { mode: 'two', colour: BASE, inner: BASE, pattern: record });
  const seen = new Set(Array.from({ length: n }, (_, v) => key(two, v)));
  assert.deepEqual([...seen].sort(), [BASE.join(), PIG.join()].sort());
  // Full colour: blends between them, and the inside colour inside
  const full = printColours(solid, solid.surface, { mode: 'full', colour: BASE, inner: INNER, pattern: record });
  assert.ok(new Set(Array.from({ length: n }, (_, v) => key(full, v))).size > 3, 'blended colours');
  for (let v = 0; v < n; v++) if (solid.inside[v]) assert.equal(key(full, v), INNER.join());
  // Without a pattern: the shell colour, darker with the growth bands
  const plain = printColours(solid, solid.surface, { mode: 'full', colour: BASE, inner: INNER });
  const banded = printColours(solid, solid.surface, { mode: 'full', colour: BASE, inner: INNER, bands: true });
  for (let v = 0; v < n; v++) if (!solid.inside[v]) assert.equal(key(plain, v), BASE.join());
  assert.ok(banded.some((c, k) => c < plain[k]));
  // Tubes: the source of each vertex is a point of the drawing
  const shell = buildShell({ ...base, grow: 1, segPerTurn: 48, segPhi: 24, size: 4 });
  const wire = buildWireMesh({ positions: shell.positions, segments: sparseMeshEdges(shell.grid, 2) }, { size: 40 });
  assert.equal(wire.source.length, wire.positions.length / 3);
  const tubeColours = printColours(wire, shell, { mode: 'two', colour: BASE, inner: BASE, pattern: record });
  assert.equal(tubeColours.length, wire.positions.length);
  // The 3MF: a colour group of the Materials extension, per vertex or per triangle
  for (const perTriangle of [false, true]) {
    const model = readZip(await to3MF(solid, 'Test', { colours: two, perTriangle })).files['3D/3dmodel.model'];
    assert.match(model, /xmlns:m="http:\/\/schemas.microsoft.com\/3dmanufacturing\/material\/2015\/02"/);
    assert.equal((model.match(/<m:color /g) || []).length, 2);
    assert.equal((model.match(/<triangle [^>]*pid="2"/g) || []).length, solid.indices.length / 3);
    assert.equal((model.match(/ p2="/g) || []).length, perTriangle ? 0 : solid.indices.length / 3);
  }
  const plainModel = readZip(await to3MF(solid, 'Test')).files['3D/3dmodel.model'];
  assert.doesNotMatch(plainModel, /colorgroup|pid=/);
});

test('without compression in the browser, the 3MF is stored uncompressed and still valid', async () => {
  const mesh = buildPrintMesh(base, { size: 40, wall: 1.2 });
  const original = globalThis.CompressionStream;
  for (const missing of [
    undefined,
    class {
      constructor() {
        throw new Error('not supported');
      }
    },
  ]) {
    globalThis.CompressionStream = missing;
    try {
      const { files, methods } = readZip(await to3MF(mesh, 'Test shell'));
      assert.deepEqual([...methods], [0], 'stored');
      assert.equal((files['3D/3dmodel.model'].match(/<triangle /g) || []).length, mesh.indices.length / 3);
    } finally {
      globalThis.CompressionStream = original;
    }
  }
});

test('the largest spine is measured in millimetres, only when there are spines', () => {
  assert.equal(buildPrintMesh(base, { size: 80 }).spine, null);
  const p = ORNAMENT_PRESETS.spinyAmmonite;
  const shape = { ...base, ...p.shape, ...p.orn };
  const small = buildPrintMesh(shape, { size: 40 }).spine;
  const large = buildPrintMesh(shape, { size: 80 }).spine;
  assert.ok(small.height > 0 && small.base > 0);
  // Twice the size, twice the spine
  assert.ok(Math.abs(large.height / small.height - 2) < 0.02);
  assert.ok(Math.abs(large.base / small.base - 2) < 0.02);
  // Longer spines are taller, not wider (the base only shrinks a little, because
  // the spines widen the outline and the whole shell is scaled down to fit)
  const tall = buildPrintMesh({ ...shape, spineH: 2 * shape.spineH }, { size: 80 }).spine;
  assert.ok(tall.height > 1.5 * large.height);
  assert.ok(tall.base <= large.base && tall.base > 0.9 * large.base);
});

test('the line drawing and the mesh as tubes: closed, outward, sized solids, one tube per line', () => {
  const shells = [
    ['snail', { ...base }],
    ['bivalve (mirror)', { ...PRESETS.almeja }],
    [
      'ribs, cords and spines',
      { ...base, ribN: 12, ribH: 0.1, ribW: 0.4, cordN: 7, cordH: 0.08, cordW: 0.4, spineN: 6, spineH: 0.5, spineW: 0.4 },
    ],
  ];
  for (const [label, p] of shells) {
    const shell = buildShell({ ...p, grow: 1, segPerTurn: 48, segPhi: 24, spiralLines: 8, ringsPerTurn: 12, size: 4 });
    for (const [kind, segments] of [
      ['lines', shell.lineIndices],
      ['mesh', sparseMeshEdges(shell.grid, 2)],
    ]) {
      for (const [size, diameter] of [
        [80, 1.2],
        [40, 0.6],
      ]) {
        const wire = buildWireMesh({ positions: shell.positions, segments }, { size, diameter });
        assert.ok(wire.tubes > 0, `${label} ${kind}: has tubes`);
        assertPrintable(wire, size, `${label} ${kind} ${size} mm, ${diameter} mm`);
      }
    }
  }
  // Without relief, the plain snail: one tube per spiral line and one per growth line
  const plain = buildShell({ ...base, grow: 1, segPerTurn: 48, segPhi: 24, spiralLines: 8, ringsPerTurn: 12, size: 4 });
  const wire = buildWireMesh({ positions: plain.positions, segments: plain.lineIndices }, { size: 80, diameter: 1.2 });
  assert.ok(wire.tubes <= 8 + 12 * 4.5 + 1, `at most one tube per line (${wire.tubes})`);
  // The sparse mesh: every other row and column of the grid and one diagonal per cell,
  // each edge once, all on the grid; and fewer, thinner tubes than the full mesh
  const grid = { rows: 11, cols: 9, copies: 1, count: 99 };
  const edges = sparseMeshEdges(grid, 2);
  const keys = new Set();
  for (let k = 0; k < edges.length; k += 2) keys.add(Math.min(edges[k], edges[k + 1]) * 1000 + Math.max(edges[k], edges[k + 1]));
  assert.equal(keys.size, edges.length / 2, 'each edge once');
  // 6 growth lines × 8 segments, 4 spiral lines × 10 segments, 5 × 4 cells × 2 steps of diagonal
  assert.equal(edges.length / 2, 6 * 8 + 4 * 10 + 5 * 4 * 2);
  const fine = buildShell({ ...base, grow: 1, segPerTurn: 48, segPhi: 48, size: 4 });
  const dense = buildWireMesh({ positions: fine.positions, segments: sparseMeshEdges(fine.grid, 2) }, { size: 80 });
  const sparse = buildWireMesh({ positions: fine.positions, segments: sparseMeshEdges(fine.grid, 6) }, { size: 80 });
  assertPrintable(sparse, 80, 'sparse mesh');
  assert.ok(sparse.indices.length < dense.indices.length / 2, 'a sparser mesh has fewer triangles');
  // Rows per whorl that make the cells about square, whatever the shape: at the aperture,
  // a cell is about as long along the spiral as it is wide around the aperture
  for (const [name, p] of Object.entries(PRESETS)) {
    for (const cells of [12, 4]) {
      const step = Math.ceil(48 / cells);
      const probe = buildShell({ ...p, grow: 1, segPhi: cells * step, segPerTurn: 2 * cells * step, size: 4 });
      const rows = squareRowsPerTurn(probe, 2 * cells * step, cells);
      const s = buildShell({ ...p, grow: 1, segPhi: cells, segPerTurn: rows, size: 4 });
      const { rows: n, cols } = s.grid;
      const P = s.positions;
      const d = (a, b) => Math.hypot(P[3 * a] - P[3 * b], P[3 * a + 1] - P[3 * b + 1], P[3 * a + 2] - P[3 * b + 2]);
      let around = 0,
        along = 0;
      for (let j = 0; j < cols - 1; j++) {
        const k = (n - 1) * cols + j;
        around += d(k, k + 1) / (cols - 1);
        along += d(k, k - cols) / (cols - 1);
      }
      if (rows > 2)
        assert.ok(
          along / around > 0.6 && along / around < 1.6,
          `${name}, ${cells} cells: cells about square (${(along / around).toFixed(2)})`,
        );
    }
  }
});

// The printable mesh as the export window builds it (live.gridAt is buildShell with the current shape)
const sparseOf = (p, cells) => sparsePrintMesh((q) => buildShell({ ...p, ...q, size: 4 }), cells, p);

test('sparse mesh rows: the vertex limit leaves normal shells alone and bounds tight coils', () => {
  // Every shape and ornamented preset: square cells, measured on the whole shell, as if there were no limit
  const shapes = [...Object.entries(PRESETS)];
  for (const [name, o] of Object.entries(ORNAMENT_PRESETS)) if (o.shape) shapes.push([name, { ...o.shape, ...o.orn }]);
  for (const [name, p] of shapes) {
    for (const cells of [24, 12, 3]) {
      const step = Math.ceil(48 / cells);
      const probeRows = Math.round(2 * cells * Math.max(1, Math.log10(p.W))) * step;
      const probe = buildShell({ ...p, grow: 1, segPhi: cells * step, segPerTurn: probeRows, size: 4 });
      assert.equal(sparseOf(p, cells).rows, squareRowsPerTurn(probe, probeRows, cells), `${name}, ${cells} cells: not limited`);
    }
  }
  // D = 0.9, N = 20 (also with the mirror valve and a fraction of a whorl), and W = 10⁴ with
  // N = 20: the fine grid stays within the limit, with at least 2 rows per whorl
  const tight = [];
  for (const W of [1.01, 1.1])
    for (const mirror of [false, true]) for (const turns of [20, 19.75]) tight.push({ W, mirror, turns, D: 0.9 });
  tight.push({ W: 1e4, mirror: false, turns: 20, D: 0 });
  for (const t of tight) {
    for (const cells of [24, 12, 3]) {
      const p = { ...base, T: 0, ...t };
      const mesh = sparseOf(p, cells);
      const label = `W ${t.W}, D ${t.D}, N ${t.turns}${t.mirror ? ', mirror' : ''}, ${cells} cells`;
      assert.ok(mesh.rows >= 2, `${label}: at least 2 rows per whorl (${mesh.rows})`);
      const { rows, cols, copies } = mesh.surface.grid;
      assert.equal(mesh.positions.length / 3, rows * cols * copies);
      assert.ok(rows * cols * copies <= SPARSE_MESH_VERTICES, `${label}: ${rows * cols * copies} vertices`);
    }
  }
  // The arithmetic: never fewer than 2 rows, never more than square
  assert.equal(sparseMeshRows(500, 24, 2, 20), Math.floor((SPARSE_MESH_VERTICES / 49 - 2) / (2 * 20)));
  assert.equal(sparseMeshRows(500, 24, 2, 20, 2), Math.floor((SPARSE_MESH_VERTICES / 98 - 2) / (2 * 20)), 'both valves');
  assert.equal(sparseMeshRows(50, 24, 2, 20), 50, 'square when under the limit');
  assert.equal(sparseMeshRows(5, 3, 16, 0.1), 5, 'few whorls: square');
  assert.equal(sparseMeshRows(100, 24, 2, 1e6), 2, 'floor of 2 rows');
});

test('insideColour: the colour mixed 55 % towards white in linear light, as THREE.Color.lerp', () => {
  assert.deepEqual(insideColour([0x5a, 0x28, 0x14]), [203, 197, 196]);
  const white = new THREE.Color('#ffffff');
  for (const hex of ['#5a2814', '#000000', '#ffffff', '#f0dcbe', '#ff0000', '#00ff80', '#808080', '#123456']) {
    const want = new THREE.Color(hex).lerp(white, 0.55).getHex(THREE.SRGBColorSpace);
    const got = insideColour([1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)));
    // ±1: both round to 8 bits, from slightly different float paths
    [want >> 16, (want >> 8) & 255, want & 255].forEach((w, k) => assert.ok(Math.abs(got[k] - w) <= 1, `${hex}[${k}]: ${got[k]} vs ${w}`));
  }
  assert.deepEqual(insideColour([255, 255, 255]), [255, 255, 255]);
});

test('colour: the pattern is read with v from the apex down and u around, bilinearly, ties to the base', () => {
  // Rows: 0 = apex in colour A, the others colour B; columns all the same
  const A = [200, 30, 30],
    B = [30, 30, 200];
  const W = 4,
    H = 8;
  const pixels = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) pixels.set([...(y === 0 ? A : B), 255], 4 * (y * W + x));
  const record = { width: W, height: H, pixels, base: B, pigment: A };
  const solid = buildPrintMesh(base, { size: 40, wall: 1.2 });
  const { uvs } = solid.surface;
  const colours = printColours(solid, solid.surface, { mode: 'full', colour: B, inner: B, pattern: record });
  const key = (v) => `${colours[3 * v]},${colours[3 * v + 1]},${colours[3 * v + 2]}`;
  let nApex = 0,
    nMouth = 0,
    zApex = 0,
    zMouth = 0;
  for (let v = 0; v < solid.source.length; v++) {
    if (solid.inside[v]) continue;
    const vv = uvs[2 * solid.source[v] + 1],
      z = solid.positions[3 * v + 2];
    if (vv < 0.05) {
      assert.equal(key(v), A.join(), 'near the apex: colour of row 0');
      nApex++;
      zApex += z;
    } else if (vv > 0.9) {
      assert.equal(key(v), B.join(), 'near the aperture: colour of the last rows');
      nMouth++;
      zMouth += z;
    }
  }
  assert.ok(nApex > 0 && nMouth > 0, 'vertices at both ends');
  // The apex is at the top of the print (z up), the aperture lower
  assert.ok(zApex / nApex > zMouth / nMouth, 'apex above the aperture');
  // Exact bilinear value with a 2 x 2 record (red channel: 0, 100 / 200, 40), one vertex
  const one = (u, v, rec, o = {}) =>
    printColours(
      { source: [0], inside: [0] },
      { uvs: [u, v], colors: [1, 1, 1] },
      { mode: 'full', colour: [0, 0, 0], inner: [0, 0, 0], pattern: rec, ...o },
    );
  const px = new Uint8Array([0, 0, 0, 255, 100, 0, 0, 255, 200, 0, 0, 255, 40, 0, 0, 255]);
  const rec2 = { width: 2, height: 2, pixels: px, base: [0, 0, 0], pigment: [255, 0, 0] };
  assert.equal(one(0.5, 0.5, rec2)[0], 85, 'centre: (0 + 100) / 2 and (200 + 40) / 2, averaged');
  assert.equal(one(0.375, 0.375, rec2)[0], 59, '(18.75 + 40)');
  assert.equal(one(0.25, 0.75, rec2)[0], 200, 'on the centre of pixel (0, 1)');
  assert.equal(one(0.75, 0.25, rec2)[0], 100, 'on the centre of pixel (1, 0)');
  assert.equal(one(0, 0.25, rec2)[0], 50, 'u wraps around: between columns 1 and 0');
  assert.equal(one(0.25, 0, rec2)[0], 0, 'v is clamped at the apex');
  assert.equal(one(0.25, 1, rec2)[0], 200, 'v is clamped at the aperture');
  // Two colours: equidistant goes to the base, nearer to the nearer
  const flat = (r) => ({ width: 1, height: 1, pixels: new Uint8Array([r, 0, 0, 255]), base: [90, 0, 0], pigment: [110, 0, 0] });
  assert.equal(one(0.5, 0.5, flat(100), { mode: 'two' })[0], 90, 'tie: base');
  assert.equal(one(0.5, 0.5, flat(101), { mode: 'two' })[0], 110);
  assert.equal(one(0.5, 0.5, flat(99), { mode: 'two' })[0], 90);
  // The inside takes the inner colour, not the pattern
  const inner = printColours(
    { source: [0], inside: [1] },
    { uvs: [0.5, 0.5], colors: [1, 1, 1] },
    { mode: 'full', colour: [0, 0, 0], inner: [7, 8, 9], pattern: rec2 },
  );
  assert.deepEqual([...inner], [7, 8, 9]);
});

test('3MF per triangle: the colour of the majority of its vertices', async () => {
  // Vertices 0, 1, 2, 3 and 4: colours A, A, B, B, C
  const A = [255, 0, 0],
    B = [0, 255, 0],
    C = [0, 0, 255];
  const colours = new Uint8Array([...A, ...A, ...B, ...B, ...C]);
  const positions = new Float32Array(15).map((_, k) => k);
  // [majority, indices]: every position of the odd one out, a repeated index, and three
  // different colours, which take the colour of the first vertex
  const cases = [
    ['A', [0, 1, 2]],
    ['A', [0, 2, 1]],
    ['A', [2, 0, 1]],
    ['B', [2, 3, 0]],
    ['B', [3, 0, 2]],
    ['B', [0, 2, 3]],
    ['A', [0, 0, 4]],
    ['A', [0, 2, 4]],
    ['B', [2, 4, 0]],
  ];
  const indices = new Uint32Array(cases.flatMap(([, ix]) => ix));
  const model = readZip(await to3MF({ positions, indices }, 'Test', { colours, perTriangle: true })).files['3D/3dmodel.model'];
  const group = [...model.matchAll(/<m:color color="#([0-9A-F]{6})"/g)].map((m) => m[1]);
  const hex = { A: 'FF0000', B: '00FF00' };
  const tris = [...model.matchAll(/<triangle [^>]*p1="(\d+)"/g)].map((m) => group[+m[1]]);
  assert.equal(tris.length, cases.length);
  cases.forEach(([m], k) => assert.equal(tris[k], hex[m], `triangle ${k}`));
});

test('sparse mesh edges with an incomplete band next to the apex', () => {
  // 10 rows, step 4: lines at rows 9, 5, 1 and the apex (0), so the first band is one row high
  const rows = 10,
    cols = 9,
    step = 4;
  const edges = sparseMeshEdges({ rows, cols, copies: 1, count: rows * cols }, step);
  const keys = new Set();
  for (let k = 0; k < edges.length; k += 2) {
    assert.ok(edges[k] < rows * cols && edges[k + 1] < rows * cols, 'inside the grid');
    keys.add(Math.min(edges[k], edges[k + 1]) * 1000 + Math.max(edges[k], edges[k + 1]));
  }
  assert.equal(keys.size, edges.length / 2, 'each edge once');
  // 4 growth lines × 8 segments, 2 spiral lines × 9 segments, 9 rows × 2 cells of diagonal
  assert.equal(edges.length / 2, 4 * 8 + 2 * 9 + 9 * 2);
});
