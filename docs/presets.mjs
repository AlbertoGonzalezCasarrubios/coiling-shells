// Writes docs/PRESETS.md from the presets (js/model/presets.js) and their sources
// (js/model/provenance.js): `npm run presets`. tests/provenance.test.mjs checks
// that the file is up to date.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MODEL_DEFAULTS, ORNAMENT_PRESETS, PATTERN_PRESETS, PRESETS } from '../js/model/presets.js';
import { ORNAMENT_SOURCES, PATTERN_SOURCES, REFERENCES, SHAPE_SOURCES, sourceOf } from '../js/model/provenance.js';

const MARK = { measured: 'M', published: 'P', trait: 'T', eye: 'E' };
// With the two inclinations of the aperture (0 when a preset leaves them out: Raup's aperture)
const SHAPE_KEYS = ['W', 'D', 'T', 'S', 'turns', 'hand', 'mirror', 'apertureGamma', 'apertureDelta'];
const HEAD = { apertureGamma: 'Γ', apertureDelta: 'Δ' };
const value = (p, key) => p[key] ?? (key in HEAD ? 0 : undefined);

const fmt = (v) => (typeof v === 'number' ? String(v) : typeof v === 'boolean' ? (v ? 'yes' : 'no') : `\`${v}\``);
const cell = (v, s) => `${fmt(v)} ${MARK[s.kind]}`;
const row = (cells) => `| ${cells.join(' | ')} |`;
const what = (s) => [s.note, s.ref && `(${REFERENCES[s.ref].short})`].filter(Boolean).join(' ');

/**
 * The notes of a preset: the parameters whose source has the same note, together.
 * @param {string} label  the name of the preset
 * @param {[string, object][]} sources  [parameter, source] of every value the preset sets
 */
function notes(label, sources) {
  const groups = new Map();
  for (const [key, s] of sources) if (what(s)) groups.set(what(s), [...(groups.get(what(s)) ?? []), key]);
  return [...groups].map(
    ([text, keys]) =>
      `- ${label}, ${keys.length === sources.length ? 'all values' : keys.map((key) => HEAD[key] ?? key).join(', ')}: ${text}.`,
  );
}

/** The whole document. */
export function presetsDoc() {
  const L = [];
  L.push('# Where the presets come from', '');
  L.push(
    'Every value of every preset, and where it comes from. This file is written by `npm run presets` from',
    '[`js/model/presets.js`](../js/model/presets.js) and [`js/model/provenance.js`](../js/model/provenance.js);',
    'a test fails if a preset sets a value without a source or if this file is out of date.',
    '',
    'Each value is followed by the kind of its source:',
    '',
    '- **M**, measured on real specimens;',
    '- **P**, published: taken from a published model or program;',
    '- **T**, a trait of the real shell (for example sinistral, or planispiral);',
    '- **E**, chosen by eye so that the shell or the pattern looks like the real one.',
    '',
    'Values chosen by eye are illustrations of the real shells, not measurements of particular specimens;',
    '[VALIDATION.md](VALIDATION.md) compares the shape model with measured shells.',
    '',
  );

  // Shapes
  L.push('## Shapes', '');
  L.push(row(['Preset', ...SHAPE_KEYS.map((key) => HEAD[key] ?? key)]), row(['---', ...SHAPE_KEYS.map(() => '---')]));
  const shapeNotes = [];
  for (const [k, p] of Object.entries(PRESETS)) {
    const src = SHAPE_SOURCES[k];
    L.push(row([`\`${k}\``, ...SHAPE_KEYS.map((key) => cell(value(p, key), sourceOf(src, key)))]));
    shapeNotes.push(
      ...notes(
        `\`${k}\``,
        SHAPE_KEYS.map((key) => [key, sourceOf(src, key)]),
      ),
    );
  }
  L.push(
    '',
    '`hand` is 1 for dextral and −1 for sinistral shells; `mirror` adds the mirror valve of bivalves. Γ and Δ are the',
    'horizontal and vertical inclinations of the aperture, in radians (0 is the aperture of Raup’s model); the turn of',
    'the aperture in its plane, α, is 0 in every preset.',
    '',
  );
  if (shapeNotes.length) L.push('Notes:', '', ...shapeNotes, '');

  // Ornament
  L.push('## Ornamented shells', '');
  L.push(row(['Preset', 'Shape', 'Relief']), row(['---', '---', '---']));
  const ornNotes = [];
  for (const [k, p] of Object.entries(ORNAMENT_PRESETS)) {
    const src = ORNAMENT_SOURCES[k];
    const shape = !p.shape
      ? 'the current shape'
      : src.shapeFrom
        ? `the \`${src.shapeFrom}\` shape preset`
        : `${SHAPE_KEYS.filter((key) => !(key in HEAD))
            .map((key) => `${key} ${fmt(p.shape[key])}`)
            .join(', ')} ${MARK[src.shape.kind]}` +
          (src.aperture
            ? `; Γ ${fmt(value(p.shape, 'apertureGamma'))}, Δ ${fmt(value(p.shape, 'apertureDelta'))} ${MARK[src.aperture.kind]}`
            : '');
    const relief = Object.keys(p.orn).length
      ? `${Object.entries(p.orn)
          .map(([key, v]) => `${key} ${fmt(v)}`)
          .join(', ')} ${MARK[src.orn.kind]}`
      : 'none';
    L.push(row([`\`${k}\``, shape, relief]));
    if (src.shape?.note) ornNotes.push(`- \`${k}\`, shape: ${src.shape.note}.`);
    if (src.aperture && what(src.aperture)) ornNotes.push(`- \`${k}\`, Γ, Δ: ${what(src.aperture)}.`);
    if (src.orn?.note) ornNotes.push(`- \`${k}\`, relief: ${src.orn.note}.`);
  }
  L.push('');
  if (ornNotes.length) L.push('Notes:', '', ...ornNotes, '');

  // Patterns
  const patterns = {
    ...PATTERN_PRESETS,
    ...Object.fromEntries(Object.entries(MODEL_DEFAULTS).map(([k, v]) => [`MODEL_DEFAULTS.${k}`, v])),
  };
  const keys = [...new Set(Object.values(patterns).flatMap(Object.keys))];
  L.push('## Pigmentation patterns', '');
  L.push(
    'The species presets and, in the last two columns, the constants loaded when the model is changed in the',
    'advanced controls. A dash means that the preset keeps the default value of the app.',
    '',
  );
  const names = Object.keys(patterns);
  L.push(
    row(['Parameter', ...names.map((n) => `\`${n.replace('MODEL_DEFAULTS.', '')}\`${n.includes('.') ? ' (default)' : ''}`)]),
    row(['---', ...names.map(() => '---')]),
  );
  for (const key of keys)
    L.push(row([key, ...names.map((n) => (key in patterns[n] ? cell(patterns[n][key], sourceOf(PATTERN_SOURCES[n], key)) : '—'))]));
  L.push('');
  const patNotes = [];
  for (const n of names) {
    const label = `\`${n.replace('MODEL_DEFAULTS.', '')}\`${n.includes('.') ? ' (default)' : ''}`;
    patNotes.push(
      ...notes(
        label,
        Object.keys(patterns[n]).map((key) => [key, sourceOf(PATTERN_SOURCES[n], key)]),
      ),
    );
  }
  if (patNotes.length) L.push('Notes:', '', ...patNotes, '');

  L.push('## References', '', ...Object.values(REFERENCES).map((r) => `- ${r.full}`), '');
  return L.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('PRESETS.md', import.meta.url), presetsDoc());
  console.log('docs/PRESETS.md written');
}
