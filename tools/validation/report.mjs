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

// Four axial sections, from scans that may be shared (CC0 or CC BY)
const pick = ['nautilus-pri70573', 'dactylioceras-pri76785', 'biomphalaria-nhm', 'terebra-risd'];
const parts = pick
  .map((id, i) => {
    const file = new URL(`${id}/section-1.svg`, MESHES);
    if (!existsSync(file)) return '';
    const inner = readFileSync(file, 'utf8')
      .replace(/^<svg[^>]*>/, '')
      .replace(/<\/svg>\s*$/, '');
    return `<svg x="${(i % 2) * 460}" y="${Math.floor(i / 2) * 460}" width="460" height="460" viewBox="0 0 460 460">${inner}</svg>`;
  })
  .join('\n');
writeFileSync(
  new URL('validation-sections.svg', IMAGES),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 920" width="920" height="920" font-family="sans-serif">\n${parts}\n</svg>\n`,
);
