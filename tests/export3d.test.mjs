// Tests for the printable mesh and the STL / 3MF writers (js/export3d.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inflateRawSync } from 'node:zlib';
import {
  buildPrintMesh,
  buildWireMesh,
  checkClosed,
  signedVolume,
  sparseMeshEdges,
  squareRowsPerTurn,
  toSTL,
  to3MF,
} from '../js/export/export3d.js';
import { buildShell } from '../js/model/raup.js';
import { PRESETS, ORNAMENT_PRESETS } from '../js/model/presets.js';
import { printColours } from '../js/export/print-colour.js';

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
