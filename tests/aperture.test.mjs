// The orientation of the aperture (js/model/raup.js): optional, and with its three
// angles at 0 the shell is Raup's. The twist α turns the ellipse in its plane; the
// inclinations Γ and Δ of Noshita, Asami & Ubukata (2012) take that plane out of the
// plane through the axis, and the inclined curve is swept along the spiral.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  APERTURE_DEFAULTS,
  PART_MARGIN,
  apertureBreaks,
  apertureFolds,
  apertureLimit,
  buildShell,
  unfoldedAperture,
  whorlGap,
} from '../js/model/raup.js';
import { ORNAMENT_PRESETS, PRESETS } from '../js/model/presets.js';
import { buildPrintMesh, checkClosed, signedVolume } from '../js/export/export3d.js';

const SHAPE = { W: 2.4, D: 0.1, T: 1.6, S: 0.6, turns: 3, hand: 1, mirror: false };
const DRAW = { grow: 1, segPerTurn: 72, segPhi: 48, spiralLines: 0, ringsPerTurn: 0, size: 4 };
const build = (p) => buildShell({ ...SHAPE, ...DRAW, ...p });
const [OUTER, TOP, INNER, BASE] = [0, 12, 24, 36]; // φ = 0, π/2, π, 3π/2 with 48 columns

/** A vertex of the last ring (the aperture), in a frame of the aperture: x away from the axis, y along the growth, z towards the apex. */
function apertureFrame(s) {
  const at = (j) => {
    const k = 3 * ((s.grid.rows - 1) * s.grid.cols + j);
    return [s.positions[k] - s.axis.x, s.positions[k + 1], s.positions[k + 2] - s.axis.z];
  };
  // The centre of the ring and the direction of growth there: θ = 0 lies along +x and,
  // in a dextral shell, the growth turns towards +z (raup.js)
  const ring = Array.from({ length: s.grid.cols - 1 }, (_, j) => at(j));
  const c = [0, 1, 2].map((d) => ring.reduce((t, p) => t + p[d], 0) / ring.length);
  return (j) => {
    const p = at(j);
    return [p[0] - c[0], p[2] - c[2], p[1] - c[1]];
  };
}

test("with the three angles at 0 the shell is Raup's", () => {
  assert.deepEqual(APERTURE_DEFAULTS, { apertureTwist: 0, apertureGamma: 0, apertureDelta: 0 });
  assert.deepEqual(build(APERTURE_DEFAULTS).positions, build({}).positions);
});

test('the twist turns the aperture in its plane, which stays a plane through the axis', () => {
  for (const twist of [-0.6, -0.2, 0.3, 0.7]) {
    const s = build({ apertureTwist: twist });
    const v = apertureFrame(s);
    const ring = Array.from({ length: s.grid.cols - 1 }, (_, j) => v(j));
    // The main axis (the radial one, as S < 1) is turned by the twist
    let a = 0,
      b = 0,
      c = 0;
    for (const [x, , z] of ring) {
      a += x * x;
      b += x * z;
      c += z * z;
    }
    const angle = 0.5 * Math.atan2(2 * b, a - c);
    assert.ok(Math.abs(angle - twist) < 1e-3, `twist ${twist}: the aperture is turned by ${angle}`);
    for (const p of ring) assert.ok(Math.abs(p[1]) < 1e-9, 'the aperture leaves the plane through the axis');
  }
});

test('the horizontal inclination Γ turns the aperture about the axis-parallel line through its centre', () => {
  for (const gamma of [-0.7, -0.3, 0.4]) {
    const v = apertureFrame(build({ apertureGamma: gamma }));
    // The radial diameter makes the angle Γ with the radius; Γ < 0 puts the outer lip behind
    const [o, i] = [v(OUTER), v(INNER)];
    const angle = Math.atan2(o[1] - i[1], o[0] - i[0]);
    assert.ok(Math.abs(angle - gamma) < 1e-6, `Γ ${gamma}: ${angle}`);
    assert.equal(Math.sign(o[1] - i[1]), Math.sign(gamma));
    // The axial diameter stays parallel to the axis
    const [t, b] = [v(TOP), v(BASE)];
    assert.ok(Math.abs(t[0] - b[0]) < 1e-9 && Math.abs(t[1] - b[1]) < 1e-9);
  }
});

test('the vertical inclination Δ leans the aperture about its radial diameter', () => {
  for (const delta of [-0.5, 0.2, 0.9]) {
    const v = apertureFrame(build({ apertureDelta: delta }));
    // The axial diameter makes the angle Δ with the axis; Δ > 0 puts the part near the apex ahead
    const [t, b] = [v(TOP), v(BASE)];
    const angle = Math.atan2(t[1] - b[1], t[2] - b[2]);
    assert.ok(Math.abs(angle - delta) < 1e-6, `Δ ${delta}: ${angle}`);
    // The radial diameter stays along the radius
    const [o, i] = [v(OUTER), v(INNER)];
    assert.ok(Math.abs(o[1] - i[1]) < 1e-9 && Math.abs(o[2] - i[2]) < 1e-9);
  }
});

test('a turned and inclined aperture is still a plane curve', () => {
  const s = build({ apertureTwist: 0.3, apertureGamma: -0.5, apertureDelta: 0.6 });
  const v = apertureFrame(s);
  const ring = Array.from({ length: s.grid.cols - 1 }, (_, j) => v(j));
  // The normal of the plane through three of its points: all the others lie on it
  const [p, q, r] = [ring[0], ring[16], ring[32]];
  const u = q.map((x, d) => x - p[d]),
    w = r.map((x, d) => x - p[d]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const len = Math.hypot(...n);
  // (the positions are single precision, on a shell of size 4)
  for (const x of ring) assert.ok(Math.abs(n.reduce((t, c, d) => t + c * (x[d] - p[d]), 0)) / len < 1e-5);
});

test('turned and inclined apertures still give closed, outward printable solids', () => {
  for (const o of [
    { apertureTwist: 0.6 },
    { apertureGamma: -0.7 },
    { apertureDelta: 0.5, apertureTwist: -0.4 },
    { apertureGamma: -0.4, apertureDelta: -0.4 },
  ]) {
    const mesh = buildPrintMesh({ ...SHAPE, S: 1, ...o }, { size: 80, wall: 1.2 });
    assert.equal(checkClosed(mesh), 0, JSON.stringify(o));
    assert.ok(signedVolume(mesh) > 0, JSON.stringify(o));
  }
});

test('the inclinations of the presets are those measured by Noshita, Asami & Ubukata (2012)', () => {
  const [head, ...lines] = readFileSync(new URL('../tools/morphospace/data/gastropods-noshita-et-al-2012.csv', import.meta.url), 'utf8')
    .trim()
    .split('\n');
  const keys = head.split(',');
  const rows = lines.map((l) => Object.fromEntries(l.split(',').map((v, i) => [keys[i], v])));
  // Each preset and the shells its values come from (the mean when there are two, to three
  // decimals), as in provenance.js
  const FROM = {
    caracol: ['Helix pomatia'],
    turritella: ['Turritella rubescens', 'Turritella fortilirata'],
    planorbis: ['Planorbarius corneus'],
    physa: ['Physa acuta'],
    epitonium: ['Epitonium scalare'],
    cancellaria: ['Cancellaria nodulifera', 'Cancellaria spengleriana'],
  };
  for (const [k, species] of Object.entries(FROM)) {
    const shape = PRESETS[k] ?? ORNAMENT_PRESETS[k].shape;
    const found = rows.filter((r) => species.includes(r.species));
    assert.equal(found.length, species.length, `${k}: ${species.join(', ')} not in the table`);
    const mean = (col) => found.reduce((t, r) => t + Number(r[col]), 0) / found.length;
    assert.ok(Math.abs(shape.apertureGamma - mean('Gamma')) <= 5e-4 + 1e-12, `${k}: Γ ${shape.apertureGamma} against ${mean('Gamma')}`);
    assert.ok(Math.abs(shape.apertureDelta - mean('Delta')) <= 5e-4 + 1e-12, `${k}: Δ ${shape.apertureDelta} against ${mean('Delta')}`);
  }
});

test("Raup's aperture never folds the surface, and no preset breaks the shell", () => {
  for (const W of [1.1, 1.5, 2.4, 5, 100])
    for (const D of [0, 0.1, 0.4, 0.8])
      for (const T of [0, 1, 4, 10]) for (const S of [0.5, 1, 2]) assert.equal(apertureFolds({ W, D, T, S, apertureTwist: 0.5 }), false);
  for (const p of [...Object.values(PRESETS), ...Object.values(ORNAMENT_PRESETS).flatMap((o) => (o.shape ? [o.shape] : []))])
    assert.equal(apertureBreaks(p), false, JSON.stringify(p));
});

test('an inclined aperture may not part whorls that touch, but whorls already apart may part further', () => {
  const snail = { W: 2.4, D: 0.08, T: 1.6, S: 1 };
  // With Raup's aperture the whorls of the garden snail overlap; leaned towards the
  // base, the aperture is shorter along the axis and they come apart
  assert.equal(whorlGap(snail), 0);
  const gaps = [0.524, 0.8, 1.1].map((d) => whorlGap({ ...snail, apertureGamma: -0.492, apertureDelta: d }));
  assert.ok(gaps[0] < gaps[1] && gaps[1] < gaps[2], gaps.join(' '));
  assert.ok(!apertureFolds({ ...snail, apertureDelta: 1.1 }) && apertureBreaks({ ...snail, apertureDelta: 1.1 }));
  const d = apertureLimit(snail, 'apertureDelta', 1.35);
  assert.ok(d > 0 && d < 1.35, `Δ ${d}`);
  assert.ok(Math.abs(whorlGap({ ...snail, apertureDelta: d }) - PART_MARGIN) < 1e-3, `gap at Δ ${d}`);
  // A clam: its whorls are already apart (the whorl before is tiny), so only folds count
  const clam = { W: 100, D: 0, T: 0.35, S: 1.1 };
  assert.ok(whorlGap(clam) > PART_MARGIN);
  assert.equal(apertureLimit(clam, 'apertureDelta', 1.35), 1.35);
});

test('an aperture inclined too far folds the surface, and the limits stop just before the shell breaks', () => {
  const snail = { W: 2.4, D: 0.08, T: 1.6, S: 1 };
  // Turned almost along the growth, the garden snail turns inside out
  assert.ok(apertureFolds({ ...snail, apertureGamma: -1.2 }));
  assert.ok(apertureFolds({ ...snail, apertureGamma: 1.5 }));
  assert.ok(!apertureFolds({ ...snail, apertureGamma: -0.492, apertureDelta: 0.524 }));
  for (const [key, v] of [
    ['apertureGamma', -1.5],
    ['apertureGamma', 1.5],
    ['apertureDelta', -1.5],
  ]) {
    const lim = apertureLimit(snail, key, v);
    assert.ok(Math.abs(lim) < Math.abs(v) && Math.sign(lim) === Math.sign(v), `${key} ${v}: ${lim}`);
    assert.ok(!apertureBreaks({ ...snail, [key]: lim }), `${key} ${lim} breaks`);
    assert.ok(apertureBreaks({ ...snail, [key]: lim + 0.01 * Math.sign(v) }), `${key} could go beyond ${lim}`);
  }
  // A value that does not break the shell is left as it is
  assert.equal(apertureLimit(snail, 'apertureGamma', -0.3), -0.3);
  // From an inclined aperture, the way goes from its current value
  const inclined = { ...snail, apertureGamma: -0.5, apertureDelta: 0.3 };
  assert.ok(!apertureBreaks(inclined));
  const g = apertureLimit(inclined, 'apertureGamma', -1.5);
  assert.ok(g < -0.5 && g > -1.5 && !apertureBreaks({ ...inclined, apertureGamma: g }), `Γ ${g}`);
  assert.ok(apertureBreaks({ ...inclined, apertureGamma: g - 0.01 }), `Γ could go beyond ${g}`);
  // After a change of shape, the inclinations are scaled down just enough
  const fit = unfoldedAperture({ ...snail, apertureGamma: -1.2, apertureDelta: -0.3 });
  assert.ok(!apertureBreaks({ ...snail, ...fit }));
  assert.ok(Math.abs(fit.apertureDelta / fit.apertureGamma - -0.3 / -1.2) < 1e-9);
  assert.ok(apertureBreaks({ ...snail, apertureGamma: fit.apertureGamma * 1.02, apertureDelta: fit.apertureDelta * 1.02 }));
});
