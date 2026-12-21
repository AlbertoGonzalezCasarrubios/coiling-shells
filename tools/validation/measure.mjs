// Measures Raup's parameters on the 3D models of real shells downloaded by
// download.mjs, and compares each shell with the one Raup's model builds from
// them. Writes tools/validation/results.json and, for each shell, a drawing of
// its axial section with the fitted whorls (other/mallas/<id>/section-*.svg).
//
//   node tools/validation/measure.mjs            every mesh in other/mallas/
//   node tools/validation/measure.mjs <id> ...   only these
//
// Steps, for each mesh (docs/VALIDATION.md explains them):
//  1. pieces: the separate pieces of the scene; boxes (calibration cubes) and small
//     fragments are dropped, and every remaining piece is measured as a shell;
//     bivalves scanned with both valves are cut into two;
//  2. a flat cut face (sectioned shells) is taken out of the surface;
//  3. W, the axis and the apex from the spiral motion, then D, S and T from the axial
//     section (js/model/inverse.js);
//  4. 95 % intervals by a bootstrap over sectors of azimuth, and the agreement of
//     two independent halves (alternate sectors);
//  5. for planispiral shells, W measured again by an independent method: the outline
//     of the shell in its median plane (the venter) is a logarithmic spiral;
//  6. Raup's shell built with the measured values, aligned and compared (lib/compare.mjs).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { readGlb, samplePoints } from './lib/mesh.mjs';
import { boxiness, components, flatFace, sizeOf, splitValves, subMesh } from './lib/prepare.mjs';
import { fitRaupSurface, fitSpiralMotion } from '../../js/model/inverse.js';
import { compareWithModel } from './lib/compare.mjs';
import { SECTORS, remeasure, sectors, venterSpiral } from './lib/steps.mjs';
import { quantile, rng } from '../../js/model/numeric.js';

const DIR = new URL('../../other/mallas/', import.meta.url);
const OUT = new URL('results.json', import.meta.url);
const { meshes } = JSON.parse(readFileSync(new URL('meshes.json', import.meta.url), 'utf8'));
const POINTS = 6000,
  BOOT = 40;

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The axial section with the fitted whorls, as SVG. */
function sectionSvg(fit, title) {
  const { r, h } = fit.section;
  const E = fit.ellipse;
  const pts = [];
  const ext = Math.max(quantile(r, 0.995), ...[0, -1, -2].map((k) => (E.R + E.A) * fit.W ** k)) * 1.1;
  const hs = Math.max(quantile(h.map(Math.abs), 0.995), Math.abs(E.H) + E.B) * 1.1;
  const S = 400 / Math.max(ext, 2 * hs);
  const X = (x) => 20 + x * S,
    Y = (y) => 220 - y * S;
  for (let i = 0; i < r.length; i += 2) pts.push(`<circle cx="${X(r[i]).toFixed(1)}" cy="${Y(h[i]).toFixed(1)}" r="1" fill="#777"/>`);
  const curves = [];
  for (let k = 0; k >= -6; k--) {
    const s = fit.W ** k;
    if ((E.R + E.A) * s * S < 2) break;
    curves.push(
      `<ellipse cx="${X(E.R * s).toFixed(1)}" cy="${Y(E.H * s).toFixed(1)}" rx="${(E.A * s * S).toFixed(1)}" ry="${(E.B * s * S).toFixed(1)}" fill="none" stroke="#c0392b" stroke-width="1.2"/>`,
    );
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 460" width="460" height="460" font-family="sans-serif" font-size="12">
<rect width="100%" height="100%" fill="#fff"/><line x1="20" y1="0" x2="20" y2="460" stroke="#000" stroke-dasharray="4 3"/>
${pts.join('\n')}
${curves.join('\n')}
<text x="30" y="440">${title}: W ${fit.W.toFixed(2)}, D ${fit.D.toFixed(2)}, T ${fit.T.toFixed(2)}, S ${fit.S.toFixed(2)}</text>
<text x="30" y="16">axis (dashed); grey: scan; red: Raup's whorls</text></svg>`;
}

/** Everything for one piece of a scan. */
function measurePiece(mesh, label, seed, cut) {
  const size = sizeOf(mesh);
  const report = { size };
  // Flat cut face
  const face = flatFace(mesh, new Uint8Array(mesh.indices.length / 3).fill(1), { rand: rng(seed) });
  let surface = mesh;
  if (face) {
    report.cutFace = { share: face.share };
    const keep = face.on.map((v) => 1 - v);
    surface = subMesh(mesh, keep);
  }
  const { points, normals } = samplePoints(surface, POINTS, seed);
  const motion = fitSpiralMotion(points, normals);
  const fit = fitRaupSurface(points, motion);
  Object.assign(report, {
    W: fit.W,
    D: fit.D,
    T: fit.T,
    S: fit.S,
    hand: fit.hand,
    inliers: fit.inliers,
    angularResidual: motion.residual,
  });
  // Bootstrap over sectors of azimuth (neighbouring points are not independent)
  const sec = sectors(points, fit.axis, fit.apex);
  const rand = rng(seed + 7);
  const boot = { W: [], D: [], T: [], S: [] };
  for (let b = 0; b < BOOT; b++) {
    const ids = [];
    for (let s = 0; s < SECTORS; s++) ids.push(...sec[Math.floor(rand() * SECTORS)]);
    const sub = ids.filter((_, j) => j % 2 === 0);
    try {
      const q = remeasure(points, normals, Uint32Array.from(sub), fit);
      for (const k of Object.keys(boot)) boot[k].push(q[k]);
    } catch {
      /* a degenerate resample: skipped */
    }
  }
  report.ci95 = Object.fromEntries(Object.entries(boot).map(([k, v]) => [k, [quantile(v, 0.025), quantile(v, 0.975)]]));
  report.bootstrapRuns = boot.W.length;
  // One rule for every shell (chosen after a first run, see docs/VALIDATION.md): a measurement whose 95 % interval for W
  // spans more than a factor 1.5, or whose surface does not follow a spiral motion
  // (median angle above 0.3 rad), is not determined
  const [wlo, whi] = report.ci95.W;
  report.determined = whi / wlo <= 1.5 && motion.residual <= 0.3;
  // Two halves: alternate sectors (each starts from the weights of the whole fit,
  // as the resamples do)
  const halves = [0, 1].map((par) => {
    const ids = sec.filter((_, s) => s % 2 === par).flat();
    return remeasure(points, normals, Uint32Array.from(ids), fit);
  });
  report.halves = halves;
  // W again, from the venter: the outer outline of the points near the median plane
  // (the plane through the apex perpendicular to the axis), for planispiral shells
  if (fit.T < 0.3 || cut === 'median') {
    const dense = samplePoints(mesh, 40000, seed + 3).points;
    const near = [];
    for (let i = 0; i < dense.length / 3; i++) {
      const q = [dense[3 * i] - fit.apex[0], dense[3 * i + 1] - fit.apex[1], dense[3 * i + 2] - fit.apex[2]];
      if (Math.abs(dot(q, fit.axis)) < 0.01 * size) near.push(dense[3 * i], dense[3 * i + 1], dense[3 * i + 2]);
    }
    if (near.length > 300) {
      const { W, residual } = venterSpiral(Float64Array.from(near), fit.axis, fit.apex);
      report.venterW = { W, residual, points: near.length / 3 };
    }
  }
  // A shell cut through its median plane holds half of each generating curve: D, S
  // and T cannot be measured on it
  if (cut === 'median') report.onlyW = true;
  // Raup's shell with these values
  const apexDist = [];
  for (let i = 0; i < points.length / 3; i++)
    apexDist.push(Math.hypot(points[3 * i] - fit.apex[0], points[3 * i + 1] - fit.apex[1], points[3 * i + 2] - fit.apex[2]));
  const turns = Math.min(12, Math.max(1, Math.log(quantile(apexDist, 0.99) / quantile(apexDist, 0.01)) / Math.log(fit.W)));
  report.turns = turns;
  const cmp = compareWithModel({ points, normals }, fit, turns, size);
  report.distances = { scanToModel: cmp.scanToModel, modelToScan: cmp.modelToScan, hausdorff: cmp.hausdorff };
  report.svg = sectionSvg(fit, label);
  return report;
}

const only = process.argv.slice(2);
const previous = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { specimens: [] };
const results = previous.specimens.filter((r) => only.length && !only.includes(r.mesh));
for (const m of meshes) {
  if (only.length && !only.includes(m.id)) continue;
  const dir = new URL(`${m.id}/`, DIR);
  if (!existsSync(new URL('source.json', dir))) continue;
  const src = JSON.parse(readFileSync(new URL('source.json', dir), 'utf8'));
  const base = {
    mesh: m.id,
    taxon: m.taxon,
    specimen: m.specimen,
    group: m.group,
    preset: m.preset,
    licence: src.licence,
    url: src.url,
    sha256: src.sha256,
  };
  if (m.exclude) {
    results.push({ ...base, excluded: m.exclude });
    console.log(`– ${m.id}: excluded (${m.exclude})`);
    continue;
  }
  if (!src.file.endsWith('.glb')) {
    results.push({ ...base, excluded: `not a GLB file (${src.file}); not measured yet` });
    continue;
  }
  const t0 = Date.now();
  const mesh = readGlb(new URL(src.file, dir));
  // Pieces: drop boxes and fragments; every other piece is a shell
  const pieces = components(mesh);
  const total = pieces[0].area;
  const shells = pieces.filter((p) => p.area > 0.15 * total && boxiness(mesh, p.keep) < 0.8);
  const dropped = pieces.length - shells.length;
  const parts =
    m.valves === 2
      ? splitValves(mesh, shells[0].keep).map((keep, i) => ({ keep, label: `valve ${i + 1}` }))
      : shells.map((p, i) => ({ keep: p.keep, label: shells.length > 1 ? `shell ${i + 1}` : '' }));
  parts.forEach((part, i) => {
    const label = `${m.taxon}${part.label ? ` (${part.label})` : ''}`;
    try {
      const rep = measurePiece(subMesh(mesh, part.keep), label, 11 + i, m.cut);
      writeFileSync(new URL(`section-${i + 1}.svg`, dir), rep.svg);
      delete rep.svg;
      results.push({ ...base, piece: part.label || null, droppedPieces: dropped, ...rep });
      console.log(
        `✓ ${m.id}${part.label ? ` ${part.label}` : ''}: W ${rep.W.toFixed(3)} [${rep.ci95.W.map((v) => v.toFixed(2)).join('–')}]  D ${rep.D.toFixed(3)}  T ${rep.T.toFixed(2)}  S ${rep.S.toFixed(2)}  hand ${rep.hand}  inliers ${rep.inliers.toFixed(2)}  scan→model RMS ${(100 * rep.distances.scanToModel.rms).toFixed(1)} %${rep.venterW ? `  W(venter) ${rep.venterW.W.toFixed(3)}` : ''}${rep.onlyW ? '  (only W)' : ''}${rep.determined ? '' : '  NOT DETERMINED'}  ${((Date.now() - t0) / 1000).toFixed(0)} s`,
      );
    } catch (e) {
      results.push({ ...base, piece: part.label || null, failed: e.message });
      console.log(`✗ ${m.id} ${part.label}: ${e.message}`);
    }
  });
}
results.sort((a, b) => meshes.findIndex((m) => m.id === a.mesh) - meshes.findIndex((m) => m.id === b.mesh));
writeFileSync(
  OUT,
  `${JSON.stringify({ about: 'Written by tools/validation/measure.mjs. Distances are relative to the diagonal of the bounding box of each shell.', specimens: results }, (k, v) => (typeof v === 'number' ? Number(v.toPrecision(5)) : v), 2)}\n`,
);
