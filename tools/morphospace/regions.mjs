// The regions of the W–D morphospace that real shells occupy, from published
// measurements (extract.mjs): a Gaussian kernel density estimate in (log10 W, D),
// one point per species, and its highest-density region holding 95 % of the species
// (Hyndman 1996). Writes js/model/morphospace-data.js and prints a summary.
//
//   node tools/morphospace/regions.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { quantile } from '../../js/model/numeric.js';

const LEVEL = 0.95;
const DATA = new URL('data/', import.meta.url);

/** Rows of a CSV file as objects (no quoted commas in these files but the species names). */
function readCsv(name) {
  const [head, ...lines] = readFileSync(new URL(name, DATA), 'utf8').trim().split('\n');
  const keys = head.split(',');
  return lines.map((l) => {
    const cells = l.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map((c) => c.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"'));
    return Object.fromEntries(keys.map((k, i) => [k, /^-?\d/.test(cells[i]) ? +cells[i] : cells[i]]));
  });
}

/** One point per species: the mean of its specimens in (log10 W, D). */
function bySpecies(rows) {
  const groups = new Map();
  for (const r of rows) {
    if (!groups.has(r.species)) groups.set(r.species, []);
    groups.get(r.species).push(r);
  }
  return [...groups.values()].map((g) => ({
    x: g.reduce((s, r) => s + Math.log10(r.W), 0) / g.length,
    y: g.reduce((s, r) => s + r.D, 0) / g.length,
    T: g.reduce((s, r) => s + (r.T ?? 0), 0) / g.length,
  }));
}

const spread = (v) => {
  const m = v.reduce((s, x) => s + x, 0) / v.length;
  const sd = Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1));
  return Math.min(sd, (quantile(v, 0.75) - quantile(v, 0.25)) / 1.349);
};

/** Contours of a gridded field at a level (marching squares), as closed loops of points. */
function contours(F, nx, ny, X, Y, level) {
  const segs = [];
  const at = (i, j) => F[j * nx + i];
  const lerp = (i0, j0, i1, j1) => {
    const a = at(i0, j0),
      b = at(i1, j1),
      t = (level - a) / (b - a);
    return [X(i0 + t * (i1 - i0)), Y(j0 + t * (j1 - j0))];
  };
  for (let j = 0; j < ny - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      // Corners counter-clockwise: (i,j), (i+1,j), (i+1,j+1), (i,j+1); edges between them
      const c = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)].map((v) => v >= level);
      const edges = [
        [i, j, i + 1, j],
        [i + 1, j, i + 1, j + 1],
        [i + 1, j + 1, i, j + 1],
        [i, j + 1, i, j],
      ];
      const crossing = [0, 1, 2, 3].filter((e) => c[e] !== c[(e + 1) % 4]);
      // Saddles (four crossings) are joined so that the high corners stay connected
      const pairs =
        crossing.length === 2
          ? [crossing]
          : crossing.length === 4
            ? c[0]
              ? [
                  [0, 1],
                  [2, 3],
                ]
              : [
                  [3, 0],
                  [1, 2],
                ]
            : [];
      for (const [e0, e1] of pairs) segs.push([lerp(...edges[e0]), lerp(...edges[e1])]);
    }
  // Join the segments into loops through their shared end points
  const key = ([x, y]) => `${x.toFixed(9)},${y.toFixed(9)}`;
  const ends = new Map();
  segs.forEach((s, k) => s.forEach((p) => (ends.has(key(p)) ? ends.get(key(p)).push(k) : ends.set(key(p), [k]))));
  const used = new Uint8Array(segs.length);
  const loops = [];
  for (let k = 0; k < segs.length; k++) {
    if (used[k]) continue;
    used[k] = 1;
    const loop = [segs[k][0], segs[k][1]];
    for (;;) {
      const next = ends.get(key(loop[loop.length - 1])).find((m) => !used[m]);
      if (next === undefined) break;
      used[next] = 1;
      const s = segs[next];
      loop.push(key(s[0]) === key(loop[loop.length - 1]) ? s[1] : s[0]);
    }
    loops.push(loop);
  }
  return loops;
}

const area = (poly) =>
  Math.abs(poly.reduce((s, [x, y], i) => s + x * poly[(i + 1) % poly.length][1] - poly[(i + 1) % poly.length][0] * y, 0)) / 2;

/** Douglas–Peucker simplification of a closed loop. */
function simplify(poly, tol) {
  const keep = new Uint8Array(poly.length);
  const rec = (a, b) => {
    let best = -1,
      far = tol;
    for (let i = a + 1; i < b; i++) {
      const [x0, y0] = poly[a],
        [x1, y1] = poly[b],
        [x, y] = poly[i];
      const d = Math.abs((x1 - x0) * (y0 - y) - (x0 - x) * (y1 - y0)) / (Math.hypot(x1 - x0, y1 - y0) || 1);
      if (d > far) [far, best] = [d, i];
    }
    if (best < 0) return;
    keep[best] = 1;
    rec(a, best);
    rec(best, b);
  };
  const mid = Math.floor(poly.length / 2);
  keep[0] = keep[mid] = 1;
  rec(0, mid);
  rec(mid, poly.length - 1);
  keep[poly.length - 1] = 1;
  return poly.filter((_, i) => keep[i]);
}

function inside(poly, x, y) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i],
      [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/** The highest-density region of the points, as the polygon of its largest part. */
function region(pts) {
  const n = pts.length;
  const hx = spread(pts.map((p) => p.x)) * n ** (-1 / 6),
    hy = spread(pts.map((p) => p.y)) * n ** (-1 / 6);
  const f = (x, y) => {
    let s = 0;
    for (const p of pts) s += Math.exp(-0.5 * (((x - p.x) / hx) ** 2 + ((y - p.y) / hy) ** 2));
    return s / (n * 2 * Math.PI * hx * hy);
  };
  const level = quantile(
    pts.map((p) => f(p.x, p.y)),
    1 - LEVEL,
  );
  const x0 = Math.min(...pts.map((p) => p.x)) - 3 * hx,
    x1 = Math.max(...pts.map((p) => p.x)) + 3 * hx;
  const y0 = Math.min(...pts.map((p) => p.y)) - 3 * hy,
    y1 = Math.max(...pts.map((p) => p.y)) + 3 * hy;
  const nx = 241,
    ny = 241;
  const X = (i) => x0 + ((x1 - x0) * i) / (nx - 1),
    Y = (j) => y0 + ((y1 - y0) * j) / (ny - 1);
  const F = new Float64Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[j * nx + i] = f(X(i), Y(j));
  const loops = contours(F, nx, ny, X, Y, level).sort((a, b) => area(b) - area(a));
  const poly = simplify(loops[0], 0.003).map(([x, y]) => [+x.toFixed(3), +y.toFixed(3)]);
  const share = pts.filter((p) => inside(poly, p.x, p.y)).length / n;
  return { poly, share, parts: loops.length, bandwidth: [hx, hy] };
}

const SETS = {
  gastropods: {
    file: 'gastropods-noshita-et-al-2012.csv',
    source: 'Noshita, Asami & Ubukata (2012), Supplementary Table 1',
  },
  ammonoids: {
    file: 'ammonoids-walton-korn-2017.csv',
    source: 'Walton & Korn (2017): whorl expansion rate and umbilical width index at the largest diameter',
  },
};
const out = {};
for (const [key, s] of Object.entries(SETS)) {
  const pts = bySpecies(readCsv(s.file));
  const r = region(pts);
  out[key] = { source: s.source, species: pts.length, level: LEVEL, poly: r.poly };
  const q = (v, p) => quantile(v, p).toFixed(2);
  console.log(
    `${key}: ${pts.length} species, bandwidth ${r.bandwidth.map((v) => v.toFixed(3)).join(', ')}, ${r.parts} part(s), ` +
      `${(100 * r.share).toFixed(1)} % of the species inside the largest; W ${q(
        pts.map((p) => 10 ** p.x),
        0.05,
      )}–${q(
        pts.map((p) => 10 ** p.x),
        0.95,
      )}, D ${q(
        pts.map((p) => p.y),
        0.05,
      )}–${q(
        pts.map((p) => p.y),
        0.95,
      )} (5–95 %), ${r.poly.length} vertices`,
  );
}

writeFileSync(
  new URL('../../js/model/morphospace-data.js', import.meta.url),
  `// Generated by tools/morphospace/regions.mjs from the measurements in
// tools/morphospace/data/: do not edit. The region of each group in (log10 W, D)
// holding ${100 * LEVEL} % of its species, from a kernel density estimate
// (docs/VALIDATION.md, Section 5).
export const DATA_REGIONS = ${JSON.stringify(out)};
`,
);

// Figure: the measured species, the regions and the contact curve D = 1/W
const W0 = 0,
  W1 = 1.2,
  D0 = -0.7,
  D1 = 1;
const PW = 640,
  PH = 420,
  L = 56,
  B = 44,
  R = 16,
  T = 16;
const sx = (x) => L + ((x - W0) / (W1 - W0)) * (PW - L - R),
  sy = (y) => T + ((D1 - y) / (D1 - D0)) * (PH - T - B);
const COLOR = { gastropods: '#3f7fbf', ammonoids: '#c77d2e' };
const path = (poly) => poly.map(([x, y], i) => `${i ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join('') + 'Z';
const parts = [];
parts.push(`<rect x="${L}" y="${T}" width="${PW - L - R}" height="${PH - T - B}" fill="none" stroke="#999"/>`);
parts.push(`<line x1="${L}" x2="${PW - R}" y1="${sy(0)}" y2="${sy(0)}" stroke="#bbb" stroke-dasharray="2 3"/>`);
const contact = [];
for (let x = Math.log10(1 / D1); x <= W1; x += 0.01)
  contact.push(`${contact.length ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(10 ** -x).toFixed(1)}`);
parts.push(`<path d="${contact.join('')}" fill="none" stroke="#555" stroke-dasharray="5 3"/>`);
parts.push(`<text x="${sx(0.12)}" y="${sy(0.8)}" font-size="11" fill="#555">D = 1/W</text>`);
for (const [key, s] of Object.entries(SETS)) {
  parts.push(`<path d="${path(out[key].poly)}" fill="${COLOR[key]}" fill-opacity="0.15" stroke="${COLOR[key]}"/>`);
  for (const p of bySpecies(readCsv(s.file)))
    if (p.x <= W1)
      parts.push(`<circle cx="${sx(p.x).toFixed(1)}" cy="${sy(p.y).toFixed(1)}" r="2" fill="${COLOR[key]}" fill-opacity="0.7"/>`);
}
for (const [w, label] of [
  [1, '1'],
  [1.5, '1.5'],
  [2, '2'],
  [3, '3'],
  [5, '5'],
  [10, '10'],
])
  parts.push(`<text x="${sx(Math.log10(w))}" y="${PH - B + 16}" text-anchor="middle" font-size="11">${label}</text>`);
for (const d of [-0.5, 0, 0.5, 1])
  parts.push(`<text x="${L - 6}" y="${sy(d) + 4}" text-anchor="end" font-size="11">${String(d).replace('-', '−')}</text>`);
parts.push(`<text x="${(L + PW - R) / 2}" y="${PH - 8}" text-anchor="middle" font-size="12">W (logarithmic scale)</text>`);
parts.push(
  `<text x="14" y="${(T + PH - B) / 2}" transform="rotate(-90 14 ${(T + PH - B) / 2})" text-anchor="middle" font-size="12">D</text>`,
);
parts.push(
  `<text x="${sx(0.62)}" y="${sy(-0.45)}" font-size="11" fill="${COLOR.gastropods}">Gastropods: ${out.gastropods.species} species (Noshita et al. 2012)</text>`,
  `<text x="${sx(0.62)}" y="${sy(-0.56)}" font-size="11" fill="${COLOR.ammonoids}">Ammonoids: ${out.ammonoids.species} species (Walton &amp; Korn 2017)</text>`,
  `<text x="${sx(0.62)}" y="${sy(-0.34)}" font-size="11" fill="#555">Regions: ${100 * LEVEL} % of the species of each group</text>`,
);
writeFileSync(
  new URL('../../docs/images/morphospace-regions.svg', import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW} ${PH}" width="${PW}" height="${PH}" font-family="sans-serif">\n<rect width="100%" height="100%" fill="#fff"/>\n${parts.join('\n')}\n</svg>\n`,
);
