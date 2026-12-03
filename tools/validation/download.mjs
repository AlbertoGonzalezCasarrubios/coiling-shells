// Downloads the 3D models of real shells listed in meshes.json into other/mallas/<id>/,
// which is not versioned, with a source.json beside each one: where it comes from, its
// licence and author as the source states them today, and the SHA-256 of the file.
//
//   node tools/validation/download.mjs              every mesh except the large ones
//   node tools/validation/download.mjs --large      the large ones too
//   node tools/validation/download.mjs <id> ...     only these
//
// Credentials, one line each, never versioned:
//   other/.sketchfab-token     Sketchfab API token (sketchfab.com/settings/password)
//   other/.morphosource-token  MorphoSource API key (your MorphoSource profile)
// Downloading from MorphoSource accepts its terms of use for each file.
import { createHash } from 'node:crypto';
import { createWriteStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const ROOT = new URL('../../', import.meta.url);
const OUT = new URL('other/mallas/', ROOT);
const { meshes } = JSON.parse(readFileSync(new URL('meshes.json', import.meta.url), 'utf8'));

const token = (name) => {
  const file = new URL(`other/.${name}-token`, ROOT);
  return existsSync(file) ? readFileSync(file, 'utf8').trim() : null;
};

// What the data will be used for, as MorphoSource asks (at least 50 characters)
const USE =
  'Research and teaching: measuring the coiling parameters of real shells on 3D meshes to validate an open-source educational model of shell form (Raup 1966). Only derived measurements are published; the meshes are not redistributed.';

async function json(url, init) {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

/** Streams a URL to a file and returns its size and SHA-256. */
async function save(url, headers, dir, fallbackName) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} downloading ${fallbackName}`);
  const cd = res.headers.get('content-disposition') ?? '';
  const name = (/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(cd)?.[1] ?? fallbackName).replace(/[^\w.-]/g, '_');
  const hash = createHash('sha256');
  let bytes = 0;
  const count = new Transform({
    transform(chunk, _, done) {
      hash.update(chunk);
      bytes += chunk.length;
      done(null, chunk);
    },
  });
  await pipeline(Readable.fromWeb(res.body), count, createWriteStream(new URL(name, dir)));
  return { file: name, bytes, sha256: hash.digest('hex') };
}

async function sketchfab(m, dir) {
  const key = token('sketchfab');
  if (!key) throw new Error('no Sketchfab token in other/.sketchfab-token');
  const meta = await json(`https://api.sketchfab.com/v3/models/${m.uid}`);
  const links = await json(`https://api.sketchfab.com/v3/models/${m.uid}/download`, { headers: { Authorization: `Token ${key}` } });
  // A single binary glTF if Sketchfab offers it, otherwise the glTF archive
  const [format, link] = links.glb ? ['glb', links.glb] : ['gltf', links.gltf];
  const file = await save(link.url, {}, dir, `${m.id}.${format === 'glb' ? 'glb' : 'zip'}`);
  return {
    url: `https://sketchfab.com/3d-models/${m.uid}`,
    title: meta.name,
    author: meta.user?.displayName,
    licence: meta.license?.label ?? meta.license,
    format,
    ...file,
  };
}

async function morphosource(m, dir) {
  const key = token('morphosource');
  if (!key) throw new Error('no MorphoSource API key in other/.morphosource-token');
  const meta = (await json(`https://www.morphosource.org/api/media/${m.uid}`)).response.media;
  const first = (k) => meta[k]?.[0] ?? null;
  const res = await json(`https://www.morphosource.org/api/download/${m.uid}`, {
    method: 'POST',
    headers: { Authorization: key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ use_statement: USE, use_categories: ['Research'], agreements_accepted: true }),
  });
  const url = res.response.media.download_url[0];
  const file = await save(url, { Authorization: key }, dir, `${m.id}.zip`);
  return {
    url: `https://www.morphosource.org/concern/media/${m.uid}`,
    ark: first('ark'),
    title: first('title'),
    specimen: first('physical_object_title'),
    institution: first('physical_object_organization'),
    licence: first('license') ?? first('copyright_statement'),
    commercialUse: first('permits_commercial_use'),
    modality: first('modality'),
    useStatement: USE,
    ...file,
  };
}

const args = process.argv.slice(2);
const large = args.includes('--large');
const ids = args.filter((a) => !a.startsWith('--'));
const todo = meshes.filter((m) => (ids.length ? ids.includes(m.id) : large || !m.large));
let failed = 0;
for (const m of todo) {
  const dir = new URL(`${m.id}/`, OUT);
  if (existsSync(new URL('source.json', dir))) {
    console.log(`= ${m.id} (already downloaded)`);
    continue;
  }
  mkdirSync(dir, { recursive: true });
  try {
    const got = await (m.source === 'sketchfab' ? sketchfab(m, dir) : morphosource(m, dir));
    const source = { ...m, ...got, downloaded: new Date().toISOString() };
    writeFileSync(new URL('source.json', dir), `${JSON.stringify(source, null, 2)}\n`);
    console.log(`✓ ${m.id}: ${got.file}, ${(got.bytes / 1e6).toFixed(1)} MB, ${got.licence}`);
  } catch (e) {
    failed++;
    console.log(`✗ ${m.id}: ${e.message}`);
  }
}
console.log(`${todo.length - failed} of ${todo.length} meshes in other/mallas/`);
process.exitCode = failed ? 1 : 0;
