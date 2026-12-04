// The orientation of the aperture (js/model/raup.js): optional, and with its three
// values at 0 the shell is Raup's. The twist turns the generating curve in its plane;
// the tilt and the slope move only the rim of the aperture along the growth spirals.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { APERTURE_DEFAULTS, MAX_LIP_ADVANCE, buildShell } from '../js/model/raup.js';
import { buildPrintMesh, checkClosed, signedVolume } from '../js/export/export3d.js';

const SHAPE = { W: 2.4, D: 0.1, T: 1.6, S: 0.6, turns: 3, hand: 1, mirror: false };
const DRAW = { grow: 1, segPerTurn: 72, segPhi: 48, spiralLines: 0, ringsPerTurn: 0, size: 4 };
const build = (p) => buildShell({ ...SHAPE, ...DRAW, ...p });

/** Vertex (row, col) of a shell, with its distance from the axis, height and azimuth about it. */
function vertex(s, row, col) {
  const k = 3 * (row * s.grid.cols + col);
  const [x, y, z] = [s.positions[k] - s.axis.x, s.positions[k + 1], s.positions[k + 2] - s.axis.z];
  return { r: Math.hypot(x, z), y, azimuth: Math.atan2(z, x), p: [s.positions[k], s.positions[k + 1], s.positions[k + 2]] };
}

test("with the three values at 0 the shell is Raup's", () => {
  assert.deepEqual(APERTURE_DEFAULTS, { apertureTwist: 0, apertureTilt: 0, apertureSlope: 0 });
  assert.deepEqual(build(APERTURE_DEFAULTS).positions, build({}).positions);
});

test('the twist turns the aperture in its plane', () => {
  for (const twist of [-0.6, -0.2, 0.3, 0.7]) {
    const s = build({ apertureTwist: twist });
    // The last ring is the aperture: its main axis (the radial one, as S < 1) is turned by the twist
    const ring = Array.from({ length: s.grid.cols - 1 }, (_, j) => vertex(s, s.grid.rows - 1, j));
    const mr = ring.reduce((t, v) => t + v.r, 0) / ring.length,
      my = ring.reduce((t, v) => t + v.y, 0) / ring.length;
    let a = 0,
      b = 0,
      c = 0;
    for (const v of ring) {
      a += (v.r - mr) ** 2;
      b += (v.r - mr) * (v.y - my);
      c += (v.y - my) ** 2;
    }
    const angle = 0.5 * Math.atan2(2 * b, a - c);
    assert.ok(Math.abs(angle - twist) < 1e-3, `twist ${twist}: the aperture is turned by ${angle}`);
    // All of it in one plane through the axis
    for (const v of ring) assert.ok(Math.abs(v.azimuth - ring[0].azimuth) < 1e-6);
  }
});

test('the tilt puts the outer lip ahead of the inner one, and the slope the base ahead of the top', () => {
  const last = (s, col) => vertex(s, s.grid.rows - 1, col);
  const [outer, top, inner, base] = [0, 12, 24, 36]; // φ = 0, π/2, π, 3π/2 with 48 columns
  for (const t of [0.25, 0.6, 1]) {
    const s = build({ apertureTilt: t });
    // Azimuths grow with the growth of a dextral shell in this frame
    const advance = last(s, outer).azimuth - last(s, inner).azimuth;
    assert.ok(Math.abs(advance - MAX_LIP_ADVANCE * t) < 1e-6, `tilt ${t}: ${advance}`);
  }
  for (const k of [-1, 0.5]) {
    const s = build({ apertureSlope: k });
    const advance = last(s, base).azimuth - last(s, top).azimuth;
    assert.ok(Math.abs(advance - MAX_LIP_ADVANCE * k) < 1e-6, `slope ${k}: ${advance}`);
  }
});

test('the tilt and the slope change the rim of the aperture, not the surface', () => {
  // With the outer lip exactly 9 rows ahead (π/4 at 72 rows per whorl), each point of the
  // outer edge of the tilted shell is the point of the plain shell 9 rows further on:
  // the same surface, up to the scale and the centring of the normalisation
  const k = 9,
    s = build({ apertureTilt: k / 18 }),
    plain = build({});
  assert.equal(MAX_LIP_ADVANCE * (k / 18), (2 * Math.PI * k) / 72);
  const pairs = [];
  for (let i = 0; i + k < plain.grid.rows; i += 5) pairs.push([vertex(s, i, 0).p, vertex(plain, i + k, 0).p]);
  // Best scale and shift between the two sets of points
  const mean = (j) => [0, 1, 2].map((d) => pairs.reduce((t, p) => t + p[j][d], 0) / pairs.length);
  const [ma, mb] = [mean(0), mean(1)];
  const spread = (j, m) => Math.sqrt(pairs.reduce((t, p) => t + p[j].reduce((u, x, d) => u + (x - m[d]) ** 2, 0), 0));
  const scale = spread(1, mb) / spread(0, ma);
  for (const [a, b] of pairs) for (let d = 0; d < 3; d++) assert.ok(Math.abs((a[d] - ma[d]) * scale - (b[d] - mb[d])) < 1e-4);
});

test('turned and tilted apertures still give closed, outward printable solids', () => {
  for (const o of [
    { apertureTwist: 0.6 },
    { apertureTilt: 1 },
    { apertureSlope: -1, apertureTwist: -0.4 },
    { apertureTilt: 0.5, apertureSlope: 0.8 },
  ]) {
    const mesh = buildPrintMesh({ ...SHAPE, S: 1, ...o }, { size: 80, wall: 1.2 });
    assert.equal(checkClosed(mesh), 0, JSON.stringify(o));
    assert.ok(signedVolume(mesh) > 0, JSON.stringify(o));
  }
});
