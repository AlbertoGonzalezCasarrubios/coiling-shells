// Turns tools/validation/results.json into the table of docs/VALIDATION.md
// (printed), a Bland–Altman figure and a figure of four axial sections
// (docs/images/validation-*.svg).
//
//   node tools/validation/report.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { MORPHO_REGIONS, inRegion } from '../../js/model/morphospace.js';
import { PRESETS } from '../../js/model/presets.js';

const { specimens } = JSON.parse(readFileSync(new URL('results.json', import.meta.url), 'utf8'));
const IMAGES = new URL('../../docs/images/', import.meta.url);
const MESHES = new URL('../../other/mallas/', import.meta.url);
const measured = specimens.filter((s) => s.W && s.determined);

const f = (v, d = 2) => (v === undefined || v === null ? '–' : v.toFixed(d));
// The region of each group (nautiloids have none: the ammonoid region is drawn from ammonoids)
const REGION = {
  ammonoids: 'ammonoids',
  cephalopods: 'ammonoids',
  gastropods: 'gastropods',
  bivalves: 'bivalves',
};

// Table
const rows = [
  '| Specimen | Group | W (95 % interval) | D | T | S | Coiling | W from the venter | Model–scan distance (RMS) | In its region |',
  '|---|---|---|---|---|---|---|---|---|---|',
];
for (const s of specimens) {
  const name = `*${s.taxon}*${s.piece ? ` (${s.piece})` : ''}, ${s.specimen}`;
  if (!s.W) {
    rows.push(`| ${name} | ${s.group} | ${s.excluded ? `not measured: ${s.excluded}` : `failed: ${s.failed}`} ||||||||`);
    continue;
  }
  if (!s.determined) {
    rows.push(`| ${name} | ${s.group} | not determined: W ${f(s.W)} (${f(s.ci95.W[0])}–${f(s.ci95.W[1])}) ||||||||`);
    continue;
  }
  const onlyW = s.onlyW;
  const region = MORPHO_REGIONS.find((r) => r.key === REGION[s.group]);
  // The regions drawn from data reach below D = 0, as measured shells do
  const inside = onlyW || !region ? '–' : region.tOk(s.T) && inRegion(region, s.W, s.D) ? 'yes' : 'no';
  // A value with its interval; D below 0 means a section that reaches across the axis,
  // drawn by Raup's model as D = 0
  const ci = (k) => `${f(s[k])} (${f(s.ci95[k][0])}–${f(s.ci95[k][1])})`;
  const dCell = s.D < 0 ? `≤ 0 (${f(s.D)})` : ci('D');
  rows.push(
    `| ${name} | ${s.group} | ${ci('W')} | ${onlyW ? '–' : dCell} | ${onlyW ? '–' : ci('T')} | ${onlyW ? '–' : ci('S')} | ${
      onlyW || s.T < 0.3 ? '–' : s.hand > 0 ? 'dextral' : 'sinistral'
    } | ${s.venterW ? f(s.venterW.W) : '–'} | ${onlyW ? '–' : `${f(100 * s.distances.scanToModel.rms, 1)} %`} | ${inside} |`,
  );
}
console.log(rows.join('\n'));

// Presets against the shells of the same kind
console.log('\nPresets and measured shells of the same kind:');
for (const [key, p] of Object.entries(PRESETS)) {
  const same = measured.filter((s) => s.preset === key && !s.onlyW);
  const sameW = measured.filter((s) => s.preset === key);
  if (!sameW.length) continue;
  console.log(
    `${key}: preset W ${p.W}, D ${p.D}, T ${p.T}, S ${p.S}; measured W ${sameW.map((s) => f(s.W)).join(', ')}; D ${same.map((s) => f(s.D)).join(', ')}; T ${same
      .map((s) => f(s.T))
      .join(', ')}; S ${same.map((s) => f(s.S)).join(', ')}`,
  );
}

/** Bland–Altman panel: percentage difference against the mean. */
function panel(x0, y0, w, h, pairs, title, unit = '%') {
  const pts = pairs.map(([a, b]) => [(a + b) / 2, (100 * (a - b)) / ((a + b) / 2)]);
  const d = pts.map((p) => p[1]);
  const mean = d.reduce((s, v) => s + v, 0) / d.length;
  const sd = Math.sqrt(d.reduce((s, v) => s + (v - mean) ** 2, 0) / Math.max(1, d.length - 1));
  const lo = mean - 1.96 * sd,
    hi = mean + 1.96 * sd;
  const xs = pts.map((p) => p[0]);
  const xmin = Math.min(...xs) * 0.9,
    xmax = Math.max(...xs) * 1.1;
  const lim = Math.max(10, ...d.map(Math.abs), Math.abs(lo), Math.abs(hi)) * 1.15;
  const X = (v) => x0 + 40 + ((v - xmin) / (xmax - xmin)) * (w - 60),
    Y = (v) => y0 + 25 + ((lim - v) / (2 * lim)) * (h - 55);
  const line = (v, dash, label) =>
    `<line x1="${X(xmin)}" x2="${X(xmax)}" y1="${Y(v)}" y2="${Y(v)}" stroke="#555" ${dash ? 'stroke-dasharray="4 3"' : ''}/><text x="${X(xmax) - 2}" y="${Y(v) - 3}" text-anchor="end" fill="#555">${label} ${v.toFixed(1)} ${unit}</text>`;
  return `<g font-size="11">
<text x="${x0 + 40}" y="${y0 + 14}" font-weight="bold">${title} (n = ${pts.length})</text>
<rect x="${X(xmin)}" y="${Y(lim)}" width="${X(xmax) - X(xmin)}" height="${Y(-lim) - Y(lim)}" fill="none" stroke="#ccc"/>
<line x1="${X(xmin)}" x2="${X(xmax)}" y1="${Y(0)}" y2="${Y(0)}" stroke="#ccc"/>
${line(mean, false, 'bias')}${line(lo, true, '−1.96 SD')}${line(hi, true, '+1.96 SD')}
${pts.map(([a, b]) => `<circle cx="${X(a)}" cy="${Y(b)}" r="3.5" fill="#2c6fbb" fill-opacity="0.75"/>`).join('')}
<text x="${x0 + w / 2}" y="${y0 + h - 4}" text-anchor="middle">mean of the two</text>
<text x="${x0 + 10}" y="${y0 + h / 2}" transform="rotate(-90 ${x0 + 10} ${y0 + h / 2})" text-anchor="middle">difference (% of mean)</text>
<text x="${X(xmin) - 3}" y="${Y(lim) + 10}" text-anchor="end">${lim.toFixed(0)}</text><text x="${X(xmin) - 3}" y="${Y(-lim)}" text-anchor="end">−${lim.toFixed(0)}</text>
</g>`;
}

const venter = measured.filter((s) => s.venterW && !s.onlyW).map((s) => [s.W, s.venterW.W]);
const venterAll = measured.filter((s) => s.venterW).map((s) => [s.W, s.venterW.W]);
const halves = measured.filter((s) => !s.onlyW && s.halves);
const W = 330,
  H = 250;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${2 * W} ${3 * H}" width="${2 * W}" height="${3 * H}" font-family="sans-serif">
<rect width="100%" height="100%" fill="#fff"/>
${panel(0, 0, W, H, venterAll, 'W: surface motion vs venter spiral')}
${panel(
  W,
  0,
  W,
  H,
  measured.filter((s) => s.halves).map((s) => [s.halves[0].W, s.halves[1].W]),
  'W: two halves of each shell',
)}
${panel(
  0,
  H,
  W,
  H,
  halves.map((s) => [s.halves[0].D + 1, s.halves[1].D + 1]),
  'D + 1: two halves',
)}
${panel(
  W,
  H,
  W,
  H,
  halves.map((s) => [s.halves[0].S, s.halves[1].S]),
  'S: two halves',
)}
${panel(
  0,
  2 * H,
  W,
  H,
  halves.filter((s) => s.T > 0.3).map((s) => [s.halves[0].T, s.halves[1].T]),
  'T: two halves (T > 0.3)',
)}
<text x="${W + 20}" y="${2 * H + 40}" font-size="12">Bland–Altman plots. Each point is one shell:</text>
<text x="${W + 20}" y="${2 * H + 58}" font-size="12">the difference between two measurements of it</text>
<text x="${W + 20}" y="${2 * H + 76}" font-size="12">against their mean. Halves: alternate sectors</text>
<text x="${W + 20}" y="${2 * H + 94}" font-size="12">of azimuth, measured independently.</text>
<text x="${W + 20}" y="${2 * H + 112}" font-size="12">D is shifted by 1 so that percentages are defined.</text>
</svg>
`;
writeFileSync(new URL('validation-bland-altman.svg', IMAGES), svg);
console.log(`\nW, surface vs venter: ${venter.length} shells with D, S, T, ${venterAll.length} in all`);

// Four axial sections, from scans that may be shared (CC0 or CC BY). Each panel has
// the proportions of its section, with the apex up, and the three wide shells the same
// height: two above, one below with the legend beside it, and the tall Terebra in a
// column of their whole height
const pick = ['nautilus-pri70573', 'biomphalaria-nhm', 'dactylioceras-pri76785', 'terebra-risd'];
const quantile = (v, q) => {
  const s = [...v].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.max(0, Math.round(q * (s.length - 1))))];
};
const sections = pick.map((id) => {
  const file = new URL(`${id}/section-1.json`, MESHES);
  if (!existsSync(file)) return null;
  const d = JSON.parse(readFileSync(file, 'utf8'));
  const E = d.ellipse;
  // Apex up: the largest whorl below the apex
  const up = E.H > 0 ? -1 : 1;
  const h = d.h.map((v) => up * v);
  const whorls = [];
  for (let j = 0; j >= -10; j--) {
    const f = d.W ** j;
    whorls.push({ x: E.R * f, y: up * E.H * f, rx: E.A * f, ry: E.B * f });
  }
  // The box: the scan (without its farthest points) and the last two whorls of the model,
  // on the side of the axis the scan is on
  const big = whorls.slice(0, 2);
  const x1 = Math.max(quantile(d.r, 0.995), ...big.map((e) => e.x + e.rx)) * 1.03;
  let y0 = Math.min(quantile(h, 0.003), ...big.map((e) => e.y - e.ry)),
    y1 = Math.max(quantile(h, 0.997), ...big.map((e) => e.y + e.ry));
  [y0, y1] = [y0 - 0.03 * (y1 - y0), y1 + 0.03 * (y1 - y0)];
  const s = specimens.find((x) => x.mesh === id);
  return { id, d, r: d.r, h, whorls, x1, y0, y1, aspect: x1 / (y1 - y0), taxon: s?.taxon ?? id };
});
if (sections.every(Boolean)) {
  const [nautilus, biomphalaria, dactylioceras, terebra] = sections;
  const GAP = 40,
    HEAD = 26,
    FOOT = 30,
    M = 22,
    LEFT_W = 860;
  // Two panels of one height filling the width, and a third of the same height below
  const h1 = (LEFT_W - GAP) / (nautilus.aspect + biomphalaria.aspect);
  const totalH = HEAD + h1 + FOOT + HEAD + h1;
  const h3 = totalH - HEAD;
  const row2 = M + HEAD + h1 + FOOT + HEAD;
  const boxes = [
    [nautilus, M, M + HEAD, nautilus.aspect * h1, h1],
    [biomphalaria, M + nautilus.aspect * h1 + GAP, M + HEAD, biomphalaria.aspect * h1, h1],
    [dactylioceras, M, row2, dactylioceras.aspect * h1, h1],
    [terebra, M + LEFT_W + GAP, M + HEAD, terebra.aspect * h3, h3],
  ];
  const width = M + LEFT_W + GAP + terebra.aspect * h3 + 70;
  const fmt = (v) => (v < 0 ? `−${f(-v)}` : f(v));
  const body = boxes.map(([p, ox, oy, w, ph]) => {
    const k = ph / (p.y1 - p.y0);
    const X = (x) => ox + x * k,
      Y = (y) => oy + (p.y1 - y) * k;
    let dots = '';
    for (let i = 0; i < p.r.length; i++)
      if (p.r[i] <= p.x1 && p.h[i] >= p.y0 && p.h[i] <= p.y1) dots += `M${X(p.r[i]).toFixed(1)} ${Y(p.h[i]).toFixed(1)}h0`;
    const ellipses = p.whorls
      .filter((e) => (e.rx + e.ry) * k > 3)
      .map(
        (e) => `<ellipse cx="${X(e.x).toFixed(1)}" cy="${Y(e.y).toFixed(1)}" rx="${(e.rx * k).toFixed(1)}" ry="${(e.ry * k).toFixed(1)}"/>`,
      )
      .join('');
    const tall = p === terebra;
    const params = `W ${f(p.d.W)} · D ${fmt(p.d.D)} · T ${f(p.d.T)} · S ${f(p.d.S)}`;
    return `<g>
<clipPath id="c-${p.id}"><rect x="${ox.toFixed(1)}" y="${oy.toFixed(1)}" width="${w.toFixed(1)}" height="${ph.toFixed(1)}"/></clipPath>
<text x="${ox.toFixed(1)}" y="${(oy - 9).toFixed(1)}" font-style="italic" font-size="14" fill="#1f2a30">${p.taxon}</text>
<line x1="${ox.toFixed(1)}" y1="${oy.toFixed(1)}" x2="${ox.toFixed(1)}" y2="${(oy + ph).toFixed(1)}" stroke="#7a868c" stroke-dasharray="5 4"/>
<g clip-path="url(#c-${p.id})">
<path d="${dots}" stroke="#8d969b" stroke-opacity="0.5" stroke-width="2.2" stroke-linecap="round"/>
<g fill="none" stroke="#b5432f" stroke-width="1.5">${ellipses}</g>
</g>
${
  tall
    ? `<text font-size="12" fill="#56626a">${params
        .split(' · ')
        .map((t, i) => `<tspan x="${(ox + w + 10).toFixed(1)}" y="${(oy + ph - 54 + 18 * i).toFixed(1)}">${t}</tspan>`)
        .join('')}</text>`
    : `<text x="${ox.toFixed(1)}" y="${(oy + ph + 19).toFixed(1)}" font-size="12" fill="#56626a">${params}</text>`
}
</g>`;
  });
  // The legend beside the third panel
  const lx = M + dactylioceras.aspect * h1 + 28,
    lw = M + LEFT_W - lx;
  const item = (i, mark, lines) =>
    `<g transform="translate(${lx.toFixed(1)} ${(row2 + 24 + [0, 92, 150][i]).toFixed(1)})">${mark}<text x="34" y="4">${lines
      .map((t, j) => `<tspan x="34" dy="${j ? 16 : 0}">${t}</tspan>`)
      .join('')}</text></g>`;
  const legend = [
    item(0, '<path d="M2 0h0M10 0h0M18 0h0" stroke="#8d969b" stroke-width="3" stroke-linecap="round"/>', [
      'the scan, each point',
      'taken along its spiral',
      'to one half-plane',
      'through the axis',
    ]),
    item(1, '<line x1="0" y1="0" x2="22" y2="0" stroke="#b5432f" stroke-width="1.5"/>', ["whorls of Raup's model", 'fitted to the scan']),
    item(2, '<line x1="0" y1="0" x2="22" y2="0" stroke="#7a868c" stroke-dasharray="5 4"/>', ['coiling axis']),
  ];
  if (lw < 170) throw new Error('No room for the legend of the sections');
  const H2 = Math.round(M + totalH + FOOT);
  writeFileSync(
    new URL('validation-sections.svg', IMAGES),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.round(width)} ${H2}" width="${Math.round(width)}" height="${H2}" font-family="Inter, Helvetica, Arial, sans-serif">
<rect width="100%" height="100%" fill="#fff"/>
${body.join('\n')}
<g font-size="12" fill="#56626a">${legend.join('')}</g>
</svg>
`,
  );
}
