// Validation of the shape model (docs/VALIDATION.md).
//
// 1. The parameters of the app are Raup's: W, D, T and S measured on the generated
//    mesh, as a palaeontologist would measure them on a shell sectioned along its
//    axis, give back the values the shell was built with.
// 2. Real shells: the 12 coiled specimens measured on photographs by
//    Contreras-Figueroa & Aragón (2023, Table 1), converted to Raup's parameters,
//    fall in the morphospace region of their group (but for three cephalopods), and Raup's elliptical aperture
//    reproduces the axial section of the cephalopods and bivalves.
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { APERTURE_DEFAULTS, buildShell } from '../js/model/raup.js';
import { MORPHO_REGIONS, inRegion } from '../js/model/morphospace.js';
import { PRESETS } from '../js/model/presets.js';

const PER_TURN = 96;

/** W, D, T and S measured on the mesh: the last ring (the aperture) and the ring one whorl before. */
function measure(p) {
  const s = buildShell({ ...p, grow: 1, segPhi: 64, segPerTurn: PER_TURN, spiralLines: 0, ringsPerTurn: 0, size: 4 });
  const { cols, rows } = s.grid;
  const ring = (i) => {
    let r0 = Infinity,
      r1 = -Infinity,
      y0 = Infinity,
      y1 = -Infinity;
    for (let j = 0; j < cols - 1; j++) {
      const k = (i * cols + j) * 3;
      const r = Math.hypot(s.positions[k] - s.axis.x, s.positions[k + 2] - s.axis.z);
      const y = s.positions[k + 1];
      [r0, r1, y0, y1] = [Math.min(r0, r), Math.max(r1, r), Math.min(y0, y), Math.max(y1, y)];
    }
    return { r0, r1, y0, y1, rc: (r0 + r1) / 2, yc: (y0 + y1) / 2 };
  };
  const now = ring(rows - 1),
    before = ring(rows - 1 - PER_TURN);
  return {
    W: (now.r1 - now.r0) / (before.r1 - before.r0), // size of the aperture after one whorl
    D: now.r0 / now.r1, // inner / outer distance of the aperture from the axis
    T: -(now.yc - before.yc) / (now.rc - before.rc), // descent along the axis per unit of radial growth
    S: (now.y1 - now.y0) / (now.r1 - now.r0), // axial / radial extent of the aperture
  };
}

test('W, D, T and S measured on the mesh are the parameters it was built with', () => {
  const shapes = [
    // Bivalves: one whorl, nothing to compare it with. The presets with an inclined aperture
    // are measured with Raup's, which W, D, T and S describe (an inclined aperture changes
    // the axial section: raup.js)
    ...Object.values(PRESETS)
      .filter((p) => p.W < 50)
      .map((p) => ({ ...p, ...APERTURE_DEFAULTS })),
    { W: 1.4, D: 0.25, T: 5, S: 0.7, turns: 6, hand: -1, mirror: false },
    { W: 6, D: 0.5, T: 0.4, S: 1.8, turns: 2.5, hand: 1, mirror: false },
  ];
  for (const p of shapes) {
    const m = measure(p);
    const label = `W ${p.W}, D ${p.D}, T ${p.T}, S ${p.S}`;
    assert.ok(Math.abs(m.W / p.W - 1) < 1e-4, `${label}: W measured ${m.W}`);
    assert.ok(Math.abs(m.D - p.D) < 1e-4, `${label}: D measured ${m.D}`);
    assert.ok(Math.abs(m.T - p.T) < 1e-3 * Math.max(1, p.T), `${label}: T measured ${m.T}`);
    assert.ok(Math.abs(m.S / p.S - 1) < 1e-3, `${label}: S measured ${m.S}`);
  }
});

// ---------------------------------------------------------------------------
// Real shells: Contreras-Figueroa & Aragón (2023), Table 1. Their model sweeps an
// ellipse (semi-axes a and 1) in the normal plane of the spiral e^{bt}(d sin t,
// d cos t, z), tilted by φ; ψ is left out. Two of their parameters convert exactly
// into Raup's: W = e^{2πb} and T = z/d (the height over the radius of the spiral of
// centres). D and S are read on the axial section of their surface, as Raup's are.
// ---------------------------------------------------------------------------

/** [name, b, d, z, a, φ, group] */
const SPECIMENS = [
  ['Asperiscala pacis', 0.0453, 0.7154, 5.8725, 0.8984, 0.07113, 'gastropods'],
  ['Acteon sullivanae', 0.0658, 0.4258, 2.6922, 0.4542, 0.2544, 'gastropods'],
  ['Lirularia pedroana', 0.0922, 0.9172, 2.2916, 0.9483, 0.1221, 'gastropods'],
  ['Brachysphingus mammilatus', 0.0882, 0.4036, 1.5551, 0.6203, 0.3001, 'gastropods'],
  ['Biplica obliqua', 0.105, 0.3316, 1.1754, 0.8274, 0.1196, 'gastropods'],
  ['Oregoniceras siskiyouense', 0.1377, 2.406, 0, 1.3921, 0, 'ammonoids'],
  ['Nautilus aff. N. cookanum', 0.1816, 0.9825, 0, 0.9036, 0, 'ammonoids'],
  ['Cleoniceras susukii', 0.1321, 3.3316, 0, 2.4234, 0, 'ammonoids'],
  ['Shasticrioceras patricki', 0.1009, 3.07951, 0, 1.6098, 0, 'ammonoids'],
  ['Cucullaea morani', 0.7364, 0.8726, 0, 0.7293, 0.193, 'bivalves'],
  ['Glycymerita banosensis', 0.7198, 0.8866, 0, 0.8567, 0.0193, 'bivalves'],
  ['Indogrammatodon vancouverensis', 0.8031, 0.6217, 0, 0.6003, 0.1924, 'bivalves'],
];

/** A point of their surface (their eqs. 2–8, ψ = 0). */
function cfPoint([, b, d, z, a, phi], t, th) {
  const e = Math.exp(b * t),
    s = Math.sin(t),
    c = Math.cos(t),
    q = Math.hypot(b, 1);
  const N = [(b * c - s) / q, (-b * s - c) / q, 0];
  const nb = Math.sqrt((b * b + 1) * ((b * b + 1) * d * d + b * b * z * z));
  const B = [(b * z * (b * s + c)) / nb, (b * z * (b * c - s)) / nb, (d * (b * b + 1)) / nb];
  const u = a * Math.sin(th) * Math.cos(phi) + Math.cos(th) * Math.sin(phi);
  const v = a * Math.sin(th) * Math.sin(phi) - Math.cos(th) * Math.cos(phi);
  return [e * (d * s + u * N[0] + v * B[0]), e * (d * c + u * N[1] + v * B[1]), e * (z + u * N[2] + v * B[2])];
}

/** Axial section of their surface in the half-plane x = 0, y > 0, as (r, z) points. */
function axialSection(sp) {
  const pts = [];
  for (let k = 0; k < 360; k++) {
    const th = (2 * Math.PI * k) / 360;
    const side = (t) => Math.sign(Math.atan2(cfPoint(sp, t, th)[0], cfPoint(sp, t, th)[1]));
    let lo = -Math.PI / 2,
      hi = Math.PI / 2;
    if (side(lo) === side(hi)) continue;
    for (let i = 0; i < 60; i++) {
      const m = (lo + hi) / 2;
      if (side(m) === side(lo)) lo = m;
      else hi = m;
    }
    const P = cfPoint(sp, lo, th);
    if (P[1] > 0) pts.push([P[1], P[2]]); // a part that crosses the axis is cut there, as in Raup's model
  }
  return pts;
}

/** Raup's parameters of a specimen, and how far its section is from Raup's ellipse with the same extents. */
function toRaup(sp) {
  const [, b, d, z] = sp;
  const pts = axialSection(sp);
  const rs = pts.map((p) => p[0]),
    zs = pts.map((p) => p[1]);
  const [r0, r1, z0, z1] = [Math.min(...rs), Math.max(...rs), Math.min(...zs), Math.max(...zs)];
  const [rc, ra, zc, za] = [(r0 + r1) / 2, (r1 - r0) / 2, (z0 + z1) / 2, (z1 - z0) / 2];
  let dev = 0;
  for (const [r, zz] of pts) dev = Math.max(dev, Math.abs(Math.hypot((r - rc) / ra, (zz - zc) / za) - 1));
  return { W: Math.exp(2 * Math.PI * b), T: z / d, D: r0 / r1, S: (z1 - z0) / (r1 - r0), dev };
}

test('the measured specimens of Contreras-Figueroa & Aragón (2023) fall in the region of their group, but for three cephalopods', () => {
  // Outside: the Nautilus, and two Cretaceous ammonites with a W above that of the
  // Palaeozoic to Jurassic species the ammonoid region is drawn from (docs/VALIDATION.md, Section 5)
  const outside = ['Nautilus aff. N. cookanum', 'Oregoniceras siskiyouense', 'Cleoniceras susukii'];
  for (const sp of SPECIMENS) {
    const { W, D, T } = toRaup(sp);
    const fits = MORPHO_REGIONS.filter((r) => r.tOk(T) && inRegion(r, W, Math.max(D, 0.002))).map((r) => r.key);
    const label = `${sp[0]} (W ${W.toFixed(2)}, D ${D.toFixed(2)}, T ${T.toFixed(2)}): ${fits}`;
    assert.equal(fits.includes(sp[6]), !outside.includes(sp[0]), label);
    if (outside.includes(sp[0]) && sp[0] !== outside[0]) assert.ok(W > 2.25, label);
  }
});

test("Raup's elliptical aperture reproduces the axial section of the measured cephalopods and bivalves", () => {
  for (const sp of SPECIMENS.filter((s) => s[6] !== 'gastropods')) {
    const { dev } = toRaup(sp);
    // Cephalopods: within 3 % of the size of the aperture; bivalves, whose aperture is tilted: within 12 %
    assert.ok(dev < (sp[6] === 'ammonoids' ? 0.03 : 0.12), `${sp[0]}: ${(dev * 100).toFixed(1)} %`);
  }
});

/**
 * How far a section is from the best ellipse turned in its plane by an angle (the
 * aperture twist of raup.js), with the extents of the section along the turned axes,
 * and that angle: searched every half degree.
 */
function turnedEllipse(pts) {
  let best = { dev: Infinity, angle: 0 };
  for (let k = -180; k <= 180; k++) {
    const angle = (k * Math.PI) / 360,
      c = Math.cos(angle),
      s = Math.sin(angle);
    const uv = pts.map(([r, z]) => [r * c + z * s, -r * s + z * c]);
    const us = uv.map((p) => p[0]),
      vs = uv.map((p) => p[1]);
    const [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
    const [uc, ua, vc, va] = [(u0 + u1) / 2, (u1 - u0) / 2, (v0 + v1) / 2, (v1 - v0) / 2];
    let dev = 0;
    for (const [u, v] of uv) dev = Math.max(dev, Math.abs(Math.hypot((u - uc) / ua, (v - vc) / va) - 1));
    if (dev < best.dev) best = { dev, angle };
  }
  return best;
}

test("an aperture turned in its plane reproduces the sections of the gastropods and bivalves better than Raup's", () => {
  const raup = [],
    turned = [];
  for (const sp of SPECIMENS.filter((x) => x[6] !== 'ammonoids')) {
    const { dev } = toRaup(sp);
    const t = turnedEllipse(axialSection(sp));
    assert.ok(t.dev <= dev + 1e-12, sp[0]);
    // Gastropods: within 21 % (from 4–32 % with Raup's ellipse); bivalves: within 3.5 % (from 2–12 %)
    assert.ok(t.dev < (sp[6] === 'gastropods' ? 0.21 : 0.035), `${sp[0]}: ${(100 * t.dev).toFixed(1)} %`);
    raup.push(dev);
    turned.push(t.dev);
  }
  // About half the distance, on average
  const mean = (v) => v.reduce((x, y) => x + y, 0) / v.length;
  assert.ok(mean(turned) < 0.6 * mean(raup), `${mean(turned)} against ${mean(raup)}`);
});

test('the Nautilus preset has the parameters measured on a 3D scan of Nautilus pompilius', () => {
  // tools/validation/results.json, written by tools/validation/measure.mjs (docs/VALIDATION.md, Section 3)
  const { specimens } = JSON.parse(readFileSync(new URL('../tools/validation/results.json', import.meta.url), 'utf8'));
  const scan = specimens.find((s) => s.mesh === 'nautilus-pri70573');
  assert.ok(scan.determined);
  // To the two decimals of the preset; a section that reaches the axis is drawn as D = 0
  for (const key of ['W', 'S']) assert.ok(Math.abs(PRESETS.nautilus[key] - scan[key]) < 0.005, `${key} ${scan[key]}`);
  assert.ok(scan.D <= 0 && PRESETS.nautilus.D === 0);
  assert.ok(scan.T < 0.05 && PRESETS.nautilus.T === 0);
  // and W agrees with the Nautilus measured on photographs by Contreras-Figueroa & Aragón
  const photo = toRaup(SPECIMENS.find((s) => s[0].startsWith('Nautilus')));
  assert.ok(Math.abs(PRESETS.nautilus.W / photo.W - 1) < 0.05);
});
