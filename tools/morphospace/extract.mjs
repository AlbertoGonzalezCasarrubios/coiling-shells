// Published measurements of Raup's parameters, for the regions of the morphospace
// (regions.mjs), and the inclinations of the aperture of the gastropods (presets.js).
// Both datasets are CC0; they are downloaded from Zenodo (mirrors of their Dryad
// records) into other/morphospace/, checked against their MD5 sums and written as CSV
// into tools/morphospace/data/.
//
//   node tools/morphospace/extract.mjs
//
// The gastropod table is a PDF: reading it needs pdftotext (Poppler).
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { inflateRawSync } from 'node:zlib';

const RAW = new URL('../../other/morphospace/', import.meta.url);
const DATA = new URL('data/', import.meta.url);

const SOURCES = {
  ammonoids: {
    url: 'https://zenodo.org/api/records/4937032/files/Ontogenetic_Conch_Parameter_Data.xlsx/content',
    file: 'walton-korn-2017.xlsx',
    md5: '0302022d2f622b73754cf0e66c54f2ac',
  },
  gastropods: {
    url: 'https://zenodo.org/api/records/4938068/files/Table_without_sp%20Supplementary%20Table.%201.pdf/content',
    file: 'noshita-et-al-2012-table-1.pdf',
    md5: '94046671ff6c4bf34f4abd68fafeab47',
  },
};

async function fetchRaw({ url, file, md5 }) {
  mkdirSync(RAW, { recursive: true });
  const path = new URL(file, RAW);
  if (!existsSync(path)) {
    const res = await fetch(url, { headers: { 'User-Agent': 'coiling-shells-morphospace/1.0' } });
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    writeFileSync(path, Buffer.from(await res.arrayBuffer()));
  }
  const bytes = readFileSync(path);
  const sum = createHash('md5').update(bytes).digest('hex');
  if (sum !== md5) throw new Error(`${file}: MD5 ${sum}, expected ${md5}`);
  return { bytes, path };
}

/** The files of a ZIP archive (an .xlsx), by name. */
function unzip(buf) {
  let eocd = buf.length - 22;
  while (buf.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = {};
  for (let i = 0; i < count; i++) {
    const method = buf.readUInt16LE(p + 10),
      size = buf.readUInt32LE(p + 20),
      nameLen = buf.readUInt16LE(p + 28),
      extra = buf.readUInt16LE(p + 30),
      comment = buf.readUInt16LE(p + 32),
      local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const data = buf.subarray(start, start + size);
    files[name] = (method === 8 ? inflateRawSync(data) : data).toString('utf8');
    p += 46 + nameLen + extra + comment;
  }
  return files;
}

const unescape = (s) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');

/** The sheets of a workbook, by name, as rows of cells keyed by column letter. */
function readXlsx(buf) {
  const files = unzip(buf);
  const shared = [...(files['xl/sharedStrings.xml'] ?? '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) =>
    unescape([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join('')),
  );
  const names = [...files['xl/workbook.xml'].matchAll(/<sheet [^>]*name="([^"]+)"/g)].map((m) => m[1]);
  const sheets = {};
  names.forEach((name, i) => {
    const xml = files[`xl/worksheets/sheet${i + 1}.xml`];
    sheets[name] = [...xml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map((row) => {
      const cells = {};
      for (const c of row[1].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const v = /<v>([\s\S]*?)<\/v>/.exec(c[3] ?? '')?.[1];
        if (v === undefined) continue;
        cells[c[1]] = /t="s"/.test(c[2]) ? shared[+v] : unescape(v);
      }
      return cells;
    });
  });
  return sheets;
}

const csv = (rows) =>
  rows.map((r) => r.map((v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v)).join(',')).join('\n') + '\n';

// Ammonoids: Walton & Korn (2017). For each species, the whorl expansion rate (WER) and
// the umbilical width index (uw/dm) at the largest diameter measured: the adult shell
const { bytes: xlsx } = await fetchRaw(SOURCES.ammonoids);
const book = readXlsx(xlsx);
const columns = (rows) => Object.keys(rows[0]).filter((k) => /^Whorl/.test(rows[0][k]));
const byName = (sheet) => new Map(book[sheet].slice(1).map((r) => [r.A, r]));
const dm = byName('dm'),
  uwi = byName('UWI'),
  wer = byName('WER');
const whorls = columns(book.dm);
const ammonoids = [['species', 'family', 'stage', 'period', 'diameter_mm', 'W', 'D']];
for (const [species, row] of dm) {
  const col = whorls.find(
    (k) => row[k] !== undefined && row[k] !== 'NA' && wer.get(species)?.[k] !== 'NA' && uwi.get(species)?.[k] !== 'NA',
  );
  if (!col) continue;
  const num = (v) => +(+v).toPrecision(5);
  ammonoids.push([species, row.B, row.D, row.E, num(row[col]), num(wer.get(species)[col]), num(uwi.get(species)[col])]);
}
writeFileSync(new URL('ammonoids-walton-korn-2017.csv', DATA), csv(ammonoids));
console.log(`ammonoids: ${ammonoids.length - 1} species`);

// Gastropods: Noshita, Asami & Ubukata (2012), Supplementary Table 1: one row per specimen
const { path: pdf } = await fetchRaw(SOURCES.gastropods);
const text = execFileSync('pdftotext', ['-layout', fileURLToPath(pdf), '-'], { encoding: 'utf8' });
const num = String.raw`(-?\d+\.\d+)`;
const line = new RegExp(
  String.raw`^\s+(\S.*?)\s{2,}(\S+)\s+([MFL])\s+` +
    Array(7)
      .fill(num)
      .join(String.raw`\s+`) +
    String.raw`\s*$`,
);
const habitat = { M: 'marine', F: 'freshwater', L: 'land' };
// with the two inclinations of the aperture, Δ (vertical) and Γ (horizontal), in radians
const gastropods = [['species', 'habitat', 'W', 'T', 'D', 'Delta', 'Gamma']];
for (const l of text.split('\n')) {
  const m = line.exec(l);
  if (m) gastropods.push([m[1], habitat[m[3]], +m[4], +m[5], +m[6], +m[7], +m[8]]);
}
writeFileSync(new URL('gastropods-noshita-et-al-2012.csv', DATA), csv(gastropods));
console.log(`gastropods: ${gastropods.length - 1} specimens, ${new Set(gastropods.slice(1).map((r) => r[0])).size} species`);
