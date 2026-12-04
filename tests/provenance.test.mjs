// Every value of every preset has a source (js/model/provenance.js), and
// docs/PRESETS.md, written from them, is up to date.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MODEL_DEFAULTS, ORNAMENT_PRESETS, PATTERN_PRESETS, PRESETS } from '../js/model/presets.js';
import { ORNAMENT_SOURCES, PATTERN_SOURCES, REFERENCES, SHAPE_SOURCES, sourceOf } from '../js/model/provenance.js';
import { presetsDoc } from '../docs/presets.mjs';

const SHAPE_KEYS = ['W', 'D', 'T', 'S', 'turns', 'hand', 'mirror', 'apertureGamma', 'apertureDelta'];
const INCLINATIONS = ['apertureGamma', 'apertureDelta'];
/** A value of a shape; the inclinations are 0 (Raup's aperture) when left out. */
const value = (p, key) => p[key] ?? (INCLINATIONS.includes(key) ? 0 : undefined);

/** A source is valid: a known kind, and a reference (with what was taken from it) when it is measured or published. */
function checkSource(s, where) {
  assert.ok(s, `${where}: no source`);
  assert.ok(['measured', 'published', 'trait', 'eye'].includes(s.kind), `${where}: unknown kind ${s.kind}`);
  if (s.ref !== undefined) assert.ok(s.ref in REFERENCES, `${where}: unknown reference ${s.ref}`);
  if (s.kind === 'measured' || s.kind === 'published') {
    assert.ok(s.ref, `${where}: a ${s.kind} value needs a reference`);
    assert.ok(s.note, `${where}: a ${s.kind} value needs a note saying what was taken from the reference`);
  }
}

/** Each preset has sources, and the sources name only presets and parameters that exist. */
function sameKeys(presets, sources, what) {
  assert.deepEqual(Object.keys(sources).sort(), Object.keys(presets).sort(), `${what}: presets and sources differ`);
}

test('every value of the shape presets has a source', () => {
  sameKeys(PRESETS, SHAPE_SOURCES, 'shape');
  for (const [k, src] of Object.entries(SHAPE_SOURCES)) {
    for (const key of SHAPE_KEYS) checkSource(sourceOf(src, key), `${k}.${key}`);
    for (const key of Object.keys(src)) if (key !== 'default') assert.ok(SHAPE_KEYS.includes(key), `${k}: no parameter ${key}`);
  }
});

test('every ornament preset has a source for its shape and its relief', () => {
  sameKeys(ORNAMENT_PRESETS, ORNAMENT_SOURCES, 'ornament');
  for (const [k, p] of Object.entries(ORNAMENT_PRESETS)) {
    const src = ORNAMENT_SOURCES[k];
    if (p.shape && src.shapeFrom) {
      // It reuses a shape preset, whose values have their own sources
      const shape = PRESETS[src.shapeFrom];
      assert.ok(shape, `${k}: no shape preset ${src.shapeFrom}`);
      for (const key of SHAPE_KEYS) assert.equal(value(p.shape, key), value(shape, key), `${k}.${key} is not that of ${src.shapeFrom}`);
      assert.ok(!src.aperture, `${k}: the inclinations are those of ${src.shapeFrom}`);
    } else if (p.shape) {
      checkSource(src.shape, `${k}.shape`);
      // Inclinations need their own source; one without them may say why (Raup's aperture)
      if (INCLINATIONS.some((key) => value(p.shape, key))) checkSource(src.aperture, `${k}.aperture`);
      else if (src.aperture) assert.equal(src.aperture.kind, 'eye', `${k}: a measured aperture but no inclinations`);
    } else assert.ok(!src.shape && !src.shapeFrom, `${k} sets no shape`);
    if (Object.keys(p.orn).length) checkSource(src.orn, `${k}.orn`);
  }
});

test('every value of the pattern presets and of the model defaults has a source', () => {
  const patterns = {
    ...PATTERN_PRESETS,
    ...Object.fromEntries(Object.entries(MODEL_DEFAULTS).map(([k, v]) => [`MODEL_DEFAULTS.${k}`, v])),
  };
  sameKeys(patterns, PATTERN_SOURCES, 'pattern');
  for (const [k, p] of Object.entries(patterns)) {
    const src = PATTERN_SOURCES[k];
    for (const key of Object.keys(p)) checkSource(sourceOf(src, key), `${k}.${key}`);
    for (const key of Object.keys(src)) if (key !== 'default') assert.ok(key in p, `${k}: no parameter ${key}`);
  }
});

test('docs/PRESETS.md is up to date (npm run presets)', () => {
  assert.equal(readFileSync(new URL('../docs/PRESETS.md', import.meta.url), 'utf8'), presetsDoc());
});
