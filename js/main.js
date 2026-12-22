import * as THREE from 'three';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { buildShell, lineCounts, alignToLines } from './model/raup.js';
import { $, fixSeamNormals, qsa } from './ui/util.js';
import {
  LANG_KEY,
  QUALITY,
  SHAPE_KEYS,
  APERTURE_KEYS,
  SHELL_SIZE,
  WELCOME_KEY,
  fromHash,
  hasHashShape,
  pickShape,
  setHashHooks,
  state,
  storage,
  writeHash,
} from './ui/state.js';
import {
  viewport,
  PALETTES,
  axis,
  axisMat,
  camera,
  controls,
  gizmo,
  gizmoAxes,
  ground,
  inner,
  lineMat,
  meshWire,
  meshWireMat,
  lines,
  occluder,
  renderer,
  scene,
  setPaletteInputs,
  shellGroup,
  solid,
} from './ui/scene.js';
import { initGuide, openWelcome, updateWelcomeText, welcomeDlg } from './ui/guide.js';
import {
  capturePointer,
  controlsByKey,
  createParam,
  markCustom,
  onShapeChange,
  setFill,
  initControls,
  syncPresence,
} from './ui/controls.js';
import { initPills } from './ui/pill.js';
import { VIEWS, orientChosen, orientTween, setOrient, stepOrient, stepTween, tween, updateGround, initViews } from './ui/views.js';
import {
  PATTERN_CELLS,
  PATTERN_ROWS,
  PIG_SIMPLE,
  applyShellMaterial,
  buildGallery,
  computePattern,
  computeThumbs,
  drawProfile,
  drawProfileOn,
  drawSpacetime,
  syncLinesNote,
  markPatternCustom,
  onGeometryForPattern,
  paintPattern,
  pattern,
  patternCanvas,
  patternHash,
  patternValues,
  pickPattern,
  pigControls,
  profileRow,
  recordImage,
  schedulePattern,
  selectPattern,
  setPatternOn,
  setSecondLabel,
  syncPatternControls,
  updateGalleryLabels,
  updatePatternMessage,
  initPigment,
} from './ui/pigment.js';
import {
  busy,
  chosenSize,
  defaultShellName,
  downloadImage,
  exportGLB,
  exportPDF,
  exportSTL,
  fileStem,
  openExport,
  renderViewImage,
  initExport,
} from './ui/export-dialog.js';
import {
  buildOrnPresetOptions,
  drawMech,
  onOrnamentChange,
  ornPresetKey,
  ornPresetSel,
  syncOrnamentControls,
  initOrnamentTab,
} from './ui/ornament-tab.js';
import { drawMorpho, drawMorphoOn, morphoOv, initMorphospace } from './ui/morphospace-chart.js';
import {
  formulaPanel,
  infoBody,
  infoDialog,
  openInfo,
  scheduleFormula,
  setFormulaOpen,
  setFormulaView,
  showInfoPage,
  initFormulas,
} from './ui/formulas.js';
import { noteChange, startUndo, undo, initUndo } from './ui/undo.js';
import { syncWizard, wizardDlg, initWizard } from './ui/wizard.js';
import { challengeDlg, initChallenge, relabelChallenge, renderChallengeSplit } from './ui/challenge.js';
import { ornamentResolution } from './model/ornament.js';
import { PRESETS, DEFAULT_PRESET } from './model/presets.js';
import { setLang, getLang, t, tPreset, applyStatic } from './i18n/i18n.js';

// Language: English by default; the visitor's choice is remembered for later visits
setLang(storage.get(LANG_KEY) ?? 'en');

setHashHooks({ patternHash: (q) => patternHash(q), lookHash: (q) => lookHash(q), noteChange: () => noteChange() });

// ---------------------------------------------------------------------------
// Mesh construction
// ---------------------------------------------------------------------------

let lastBuild = null;
// The mesh is rebuilt on the next frame when something has changed
let dirty = true;
/** Asks for the mesh to be rebuilt on the next frame (for the modules of js/ui/). */
function markDirty() {
  dirty = true;
  syncPresence();
}

/**
 * Builds a shell at the mesh resolution of its quality setting.
 * @param {typeof state} p shape, ornament and drawing settings (as in state)
 */
function buildAtQuality(p) {
  const q = QUALITY[p.quality];
  // With a high W almost the whole shell lies in the last fraction of a whorl
  // (bivalves): θ is refined so the mesh and the growth lines are not sparse.
  const boost = Math.max(1, Math.log10(p.W));
  // Ornament needs about six segments across each rib, cord and spine, within a vertex budget
  const res = ornamentResolution(p);
  const ringsPerTurn = Math.round(p.ringsPerTurn * boost);
  // The mesh is a multiple of the lines drawn, so they are all evenly spaced
  const lines = lineCounts({ ...p, ringsPerTurn });
  const segPhi = alignToLines(Math.min(256, Math.max(q.segPhi, res.phi)), lines.spiral, 256);
  const segPerTurn = alignToLines(
    Math.max(Math.round(q.segPerTurn * boost), Math.round(res.perTurn * boost)),
    lines.rings,
    Math.max(q.segPerTurn, Math.floor(500000 / (segPhi * Math.max(p.turns, 0.25)))),
  );
  return buildShell({ ...p, segPhi, segPerTurn, ringsPerTurn, size: SHELL_SIZE });
}

/** The surface of a built shell as a Three.js geometry (normals averaged across the seam). */
function surfaceGeometry(shell) {
  const meshGeo = new THREE.BufferGeometry();
  meshGeo.setAttribute('position', new THREE.BufferAttribute(shell.positions, 3));
  meshGeo.setAttribute('color', new THREE.BufferAttribute(shell.colors, 3));
  meshGeo.setAttribute('uv', new THREE.BufferAttribute(shell.uvs, 2));
  meshGeo.setIndex(new THREE.BufferAttribute(shell.indices, 1));
  meshGeo.computeVertexNormals();
  fixSeamNormals(meshGeo.attributes.normal.array, shell.grid);
  meshGeo.computeBoundingSphere();
  return meshGeo;
}

function rebuild() {
  const shell = buildAtQuality(state);
  lastBuild = shell;
  const meshGeo = surfaceGeometry(shell);

  // LineSegmentsGeometry needs explicit pairs of points
  const li = shell.lineIndices;
  const P = shell.positions;
  const segs = new Float32Array(li.length * 3);
  for (let k = 0; k < li.length; k++) {
    const s = li[k] * 3;
    segs[k * 3] = P[s];
    segs[k * 3 + 1] = P[s + 1];
    segs[k * 3 + 2] = P[s + 2];
  }
  const lineGeo = new LineSegmentsGeometry();
  if (segs.length) lineGeo.setPositions(segs);

  solid.geometry.dispose();
  lines.geometry.dispose();
  solid.geometry = meshGeo;
  occluder.geometry = meshGeo;
  inner.geometry = meshGeo;
  meshWire.geometry = meshGeo;
  lines.geometry = lineGeo;

  const { x, z, yTop, yBottom } = shell.axis;
  axis.geometry.dispose();
  axis.geometry = new LineGeometry().setPositions([x, yBottom - 0.4, z, x, yTop + 0.4, z]);
  axis.computeLineDistances();

  updateGround();

  writeHash();
  scheduleFormula();
  drawMorpho();
  onGeometryForPattern();
  drawSpacetime(); // its proportions depend on the shape
}

function applyMode() {
  const m = state.mode;
  solid.visible = m !== 'lines';
  inner.visible = solid.visible;
  // The mesh and the growth and spiral lines, each if chosen in Appearance
  meshWire.visible = m !== 'solid' && $('showMesh').checked;
  lines.visible = m !== 'solid' && $('showLines').checked && lines.geometry.attributes.instanceStart !== undefined;
  occluder.visible = m === 'lines' && $('hideHidden').checked;
  ground.visible = m !== 'lines';
  qsa('#mode button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
  syncLinesNote();
}

// Sidebar controls (ui/controls.js)
initControls({
  markDirty,
});

// Ornament tab (ui/ornament-tab.js)
initOrnamentTab({
  applyMode,
  applyShape,
  controlsByKey,
  createParam,
  markDirty,
});

// Grouped presets
const presetSel = $('preset');
function buildPresetOptions() {
  const value = presetSel.value;
  presetSel.innerHTML = '';
  const groups = {};
  for (const [key, p] of Object.entries(PRESETS)) {
    if (!groups[p.group]) {
      groups[p.group] = document.createElement('optgroup');
      groups[p.group].label = tPreset(p.group);
      presetSel.append(groups[p.group]);
    }
    groups[p.group].append(new Option(tPreset(key), key));
  }
  presetSel.add(new Option(t('preset.custom'), 'custom'));
  if (value) presetSel.value = value;
}
buildPresetOptions();

const matchingPreset = Object.keys(PRESETS).find((k) =>
  Object.entries(pickShape(PRESETS[k])).every(([key, v]) => (typeof v === 'boolean' ? state[key] === v : Math.abs(state[key] - v) < 1e-6)),
);
presetSel.value = matchingPreset || (hasHashShape ? 'custom' : DEFAULT_PRESET);

function setMirror(on) {
  state.mirror = on;
  $('mirror').setAttribute('aria-pressed', String(on));
}
setMirror(state.mirror);

/** Loads Raup's parameters of a shell (from a shape or an ornament preset). */
function applyShape(given) {
  // Shapes without an aperture orientation (the presets) have Raup's aperture
  const shape = pickShape(given);
  for (const k of ['W', 'D', 'T', 'S', 'turns']) controlsByKey[k].set(shape[k], { fitScale: true });
  for (const k of APERTURE_KEYS) controlsByKey[k].set(shape[k]);
  state.hand = shape.hand;
  $('hand').value = String(shape.hand);
  setMirror(shape.mirror);
  // Planispiral shells are shown with the plane of coiling upright, unless the user
  // has chosen the orientation (or rotates freely)
  if (state.orient !== 'free' && !orientChosen) setOrient(shape.T === 0 && !shape.mirror ? 'horizontal' : 'vertical');
  const match = Object.keys(PRESETS).find((k) => SHAPE_KEYS.every((key) => pickShape(PRESETS[k])[key] === shape[key]));
  presetSel.value = match ?? 'custom';
  dirty = true;
}

presetSel.addEventListener('change', () => {
  const p = PRESETS[presetSel.value];
  if (!p) return;
  applyShape(pickShape(p));
  ornPresetSel.value = ornPresetKey();
});

$('hand').value = String(state.hand);
$('hand').addEventListener('change', (e) => {
  state.hand = Number(e.target.value);
  markCustom();
  dirty = true;
});

$('mirror').addEventListener('click', () => {
  setMirror(!state.mirror);
  markCustom();
  dirty = true;
});

$('quality').addEventListener('change', (e) => {
  state.quality = e.target.value;
  dirty = true; // the rebuild rewrites the address
});

qsa('#mode button').forEach((btn) =>
  btn.addEventListener('click', () => {
    state.mode = btn.dataset.mode;
    applyMode();
    writeHash();
  }),
);

// Appearance: colours, mesh resolution, growth bands and axis. It travels in the
// address and each change is a step of the undo history. The colours enter the
// address once they have been chosen (or came in a link); until then each
// visitor sees the palette of their own light or dark theme.
let lookChosen = ['lc', 'sc', 'bg'].some((k) => fromHash.has(k));
function readLook() {
  return {
    line: $('lineColor').value,
    shell: $('shellColor').value,
    bg: $('bgColor').value,
    quality: state.quality,
    bands: $('bands').checked,
    axis: $('showAxis').checked,
    mesh: $('showMesh').checked,
    lines: $('showLines').checked,
  };
}
function applyColours({ line, shell, bg }) {
  setPaletteInputs({ line, shell, bg });
  lineMat.color.set(line);
  meshWireMat.color.set(line);
  applyShellMaterial();
  /** @type {THREE.Color} */ (scene.background).set(bg);
}
function setAxisVisible(on) {
  $('showAxis').checked = on;
  axis.visible = on;
  $('axis-params').hidden = !on; // the width control only appears when the axis is visible
}
function setMeshVisible(on) {
  $('showMesh').checked = on;
  $('mesh-params').hidden = !on;
  applyMode();
}
function setLinesVisible(on) {
  $('showLines').checked = on;
  $('vis-params').hidden = !on; // their number, width and opacity only appear with them
  applyMode();
}
/** Restores an appearance (undo, links). */
function applyLook(l) {
  const now = readLook();
  if (l.line !== now.line || l.shell !== now.shell || l.bg !== now.bg) {
    lookChosen = true;
    applyColours(l);
  }
  if (l.bands !== now.bands) {
    $('bands').checked = l.bands;
    applyShellMaterial();
  }
  if (l.axis !== now.axis) setAxisVisible(l.axis);
  if (l.mesh !== now.mesh) setMeshVisible(l.mesh);
  if (l.lines !== now.lines) setLinesVisible(l.lines);
  if (l.quality !== now.quality) {
    state.quality = l.quality;
    $('quality').value = l.quality;
    dirty = true;
  }
}
function lookHash(q) {
  if (lookChosen)
    for (const [k, id] of [
      ['lc', 'lineColor'],
      ['sc', 'shellColor'],
      ['bg', 'bgColor'],
    ])
      q.set(k, $(id).value.slice(1));
  if (state.quality !== 'medium') q.set('q', state.quality[0]);
  if (!$('bands').checked) q.set('bd', '0');
  if ($('showAxis').checked) q.set('ax', '1');
  // The mesh is drawn by default, the growth and spiral lines are not
  if (!$('showMesh').checked) q.set('mw', '0');
  if ($('showLines').checked) q.set('gl', '1');
}
/** The appearance carried by a link, applied on load. */
function lookFromHash() {
  const l = readLook();
  const hex = (k) => (/^[0-9a-f]{6}$/i.test(fromHash.get(k) ?? '') ? `#${fromHash.get(k).toLowerCase()}` : null);
  l.line = hex('lc') ?? l.line;
  l.shell = hex('sc') ?? l.shell;
  l.bg = hex('bg') ?? l.bg;
  l.quality = { l: 'low', m: 'medium', h: 'high' }[fromHash.get('q')] ?? l.quality;
  if (fromHash.has('bd')) l.bands = fromHash.get('bd') !== '0';
  if (fromHash.has('ax')) l.axis = fromHash.get('ax') === '1';
  if (fromHash.has('mw')) l.mesh = fromHash.get('mw') !== '0';
  if (fromHash.has('gl')) l.lines = fromHash.get('gl') === '1';
  applyLook(l);
}
const colourChosen = () => {
  lookChosen = true;
  writeHash();
};
$('lineColor').addEventListener('input', (e) => {
  lineMat.color.set(e.target.value);
  meshWireMat.color.set(e.target.value);
  colourChosen();
});
$('shellColor').addEventListener('input', () => {
  applyShellMaterial();
  colourChosen();
});
$('bgColor').addEventListener('input', (e) => {
  /** @type {THREE.Color} */ (scene.background).set(e.target.value);
  colourChosen();
});
$('hideHidden').addEventListener('change', applyMode);
qsa('[data-palette]').forEach((b) =>
  b.addEventListener('click', () => {
    applyColours(PALETTES[b.dataset.palette]);
    colourChosen();
  }),
);
$('bands').addEventListener('change', () => {
  applyShellMaterial();
  writeHash();
});
$('showAxis').addEventListener('change', (e) => {
  setAxisVisible(e.target.checked);
  writeHash();
});
$('showMesh').addEventListener('change', (e) => {
  setMeshVisible(e.target.checked);
  writeHash();
});
$('showLines').addEventListener('change', (e) => {
  setLinesVisible(e.target.checked);
  writeHash();
});
createParam({ key: 'axisWidth', min: 0.5, max: 6, step: 0.5, digits: 1 }, $('axis-params'), {
  compact: true,
  onChange: () => (axisMat.linewidth = state.axisWidth),
});
$('autoRotate').addEventListener('change', (e) => (controls.autoRotate = e.target.checked));

$('toggleFormula').addEventListener('click', () => setFormulaOpen(formulaPanel.hidden));
qsa('#eqView [data-eq]').forEach((b) => b.addEventListener('click', () => setFormulaView(b.dataset.eq)));
$('closeFormula').addEventListener('click', () => setFormulaOpen(false));
$('openInfo').addEventListener('click', () => openInfo());
qsa('.info-tabs [data-page]').forEach((b) => b.addEventListener('click', () => showInfoPage(b.dataset.page)));
$('closeInfo').addEventListener('click', () => infoDialog.close());
// Controls: a window of its own, apart from the explanations of the About window
const controlsDlg = $('controlsDlg');
$('openControls').addEventListener('click', () => controlsDlg.showModal());
$('closeControls').addEventListener('click', () => controlsDlg.close());
controlsDlg.addEventListener('click', (e) => {
  if (e.target === controlsDlg) controlsDlg.close(); // a click on the backdrop
});
infoDialog.addEventListener('click', (e) => {
  if (e.target === infoDialog) infoDialog.close(); // click on the backdrop
});

// ---------------------------------------------------------------------------
// Fullscreen and "shell only" mode
// ---------------------------------------------------------------------------

const fsSupported = !!(viewport.requestFullscreen || viewport.webkitRequestFullscreen);
/** @type {any} */
const prefixed = document; // webkit-prefixed fullscreen API of older Safari
const isFullscreen = () => !!(document.fullscreenElement || prefixed.webkitFullscreenElement);

function toggleFullscreen() {
  if (isFullscreen()) (document.exitFullscreen || prefixed.webkitExitFullscreen).call(document);
  else (viewport.requestFullscreen || viewport.webkitRequestFullscreen).call(viewport);
}

function updateFullscreenButton() {
  const on = isFullscreen();
  $('toggleFullscreen').setAttribute('aria-pressed', String(on));
  $('fsLabel').textContent = t(on ? 'tb.exitFullscreen' : 'tb.fullscreen');
  $('fsIcon').setAttribute('d', on ? 'M7 3v4H3M13 3v4h4M17 13h-4v4M3 13h4v4' : 'M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4');
}

const isClean = () => document.body.classList.contains('clean');
function setClean(on) {
  document.body.classList.toggle('clean', on);
  if (on) $('showInfo').focus({ preventScroll: true });
}

$('toggleFullscreen').hidden = !fsSupported; // e.g. Safari on iPhone
$('toggleFullscreen').addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', updateFullscreenButton);
document.addEventListener('webkitfullscreenchange', updateFullscreenButton);
$('hideInfo').addEventListener('click', () => setClean(true));
// The three lines: hide or show only the side panel, so the 3D view takes the whole width
function setSidebar(open) {
  document.body.classList.toggle('no-sidebar', !open);
  $('toggleSidebar').setAttribute('aria-expanded', String(open));
}
$('toggleSidebar').addEventListener('click', () => setSidebar(document.body.classList.contains('no-sidebar')));
$('showInfo').addEventListener('click', () => setClean(false));

window.addEventListener('keydown', (e) => {
  // In the challenge the shell is a game: no undo of the user's history, no shortcuts
  if (infoDialog.open || $('welcome').open || $('exportDlg').open || challengeDlg.open) return;
  // Ctrl+Z / ⌘Z undoes the last step (outside text boxes, which have their own undo)
  if (
    (e.ctrlKey || e.metaKey) &&
    !e.shiftKey &&
    !e.altKey &&
    e.key.toLowerCase() === 'z' &&
    !(e.target instanceof Element && e.target.closest('input[type=text], input[type=number], textarea'))
  ) {
    e.preventDefault();
    undo();
    if ($('wizard').open) syncWizard();
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey || $('wizard').open) return;
  if (e.target instanceof Element && e.target.closest('input, select, textarea')) return;
  const key = e.key.toLowerCase();
  if (key === 'f' && fsSupported) toggleFullscreen();
  else if (key === 'h') setClean(!isClean());
  else if (key === 'escape' && isClean() && !isFullscreen()) setClean(false);
  else return;
  e.preventDefault();
});

$('toggleAxes').addEventListener('click', (e) => {
  gizmo.visible = !gizmo.visible;
  e.currentTarget.setAttribute('aria-pressed', String(gizmo.visible));
});

// ---------------------------------------------------------------------------
// Growth animation: the aperture advances from the apex
// ---------------------------------------------------------------------------

let growAnim = null;

function updateGrowButton() {
  const on = !!growAnim;
  $('grow').setAttribute('aria-pressed', String(on));
  $('growLabel').textContent = t(on ? 'geo.stop' : 'geo.grow');
  $('growIcon').setAttribute('d', on ? 'M5 5h10v10H5z' : 'M6 4l10 6-10 6z');
}

function stopGrow() {
  growAnim = null;
  state.grow = 1;
  dirty = true;
  updateGrowButton();
}

$('grow').addEventListener('click', () => {
  if (growAnim) return stopGrow();
  growAnim = { t0: performance.now(), dur: Math.min(9000, 2500 + 600 * state.turns) };
  updateGrowButton();
});

function stepGrow(now) {
  const u = Math.min(1, (now - growAnim.t0) / growAnim.dur);
  // Blend of linear progress in θ and linear progress in size, so that both the
  // whorls near the apex and the last whorl (or a valve) are seen growing.
  const lnW = Math.log(Math.max(state.W, 1.0001));
  const s0 = Math.exp(-state.turns * lnW);
  const bySize = 1 + Math.log(s0 + (1 - s0) * u) / (state.turns * lnW);
  state.grow = Math.max(0.004, 0.5 * u + 0.5 * bySize);
  dirty = true;
  if (u >= 1) stopGrow();
}

// Views and orientation (ui/views.js)
initViews();
// Sliding indicators under the active button of every group (mode, views, orientation, tabs…)
initPills();

// Pigment tab (ui/pigment.js)
initPigment({
  applyMode,
  capturePointer,
  controlsByKey,
  createParam,
  setFill,
});

// The theory of the shape tab: Raup's page of the About window
$('raupTheory').addEventListener('click', () => openInfo('raup'));

// Shape | Ornament | Pigment tabs. Changing tab never changes the render mode the
// user chose; the pattern is chosen in the gallery.
function showTab(name) {
  // The tab buttons stay where they are: the panel keeps its scroll, and a shorter tab
  // is given the height that scroll needs (otherwise the panel scrolls back and the
  // buttons jump). On a phone the page scrolls instead of the panel.
  const sidebar = $('sidebar');
  const scroller = getComputedStyle(sidebar).overflowY === 'visible' ? document.scrollingElement : sidebar;
  const scroll = scroller.scrollTop;
  qsa('.tabs [data-tab]').forEach((b) => {
    const on = b.dataset.tab === name;
    b.setAttribute('aria-selected', String(on));
    b.tabIndex = on ? 0 : -1;
  });
  for (const tab of ['shape', 'pigment', 'ornament']) {
    $(`tab-${tab}`).hidden = name !== tab;
    $(`tab-${tab}`).style.minHeight = '';
  }
  // scrollHeight is never less than the height of the view: when the content is shorter
  // than the view the first pass falls short, and the next ones reach the exact height
  const panel = $(`tab-${name}`);
  for (let pass = 0; pass < 10; pass++) {
    const lack = scroll + scroller.clientHeight - scroller.scrollHeight;
    if (lack <= 0) break;
    panel.style.minHeight = `${panel.offsetHeight + lack}px`;
  }
  scroller.scrollTop = scroll;
  if (name === 'pigment') {
    computeThumbs();
    drawSpacetime();
  }
}
qsa('.tabs [data-tab]').forEach((b) => {
  b.addEventListener('click', () => showTab(b.dataset.tab));
  b.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const order = ['shape', 'ornament', 'pigment'];
    const i = order.indexOf(b.dataset.tab);
    const next = order[(i + (e.key === 'ArrowRight' ? 1 : order.length - 1)) % order.length];
    showTab(next);
    /** @type {HTMLElement} */ (document.querySelector(`.tabs [data-tab="${next}"]`)).focus();
  });
});

buildGallery();
syncPatternControls();
if (pattern.on) computePattern();

// ---------------------------------------------------------------------------
// Charts overlaid on the 3D view (off by default)
// ---------------------------------------------------------------------------

$('ovMorphoToggle').addEventListener('change', (e) => {
  $('ovMorpho').hidden = !e.target.checked;
  drawMorpho();
});
$('ovProfileToggle').addEventListener('change', (e) => {
  $('ovProfile').hidden = !e.target.checked;
  drawProfile();
});
// Toolbar menus (view, appearance, activities, help): one open at a time, closed by a click outside or Escape
const toolbarMenus = [$('viewMenu'), $('lookMenu'), $('activitiesMenu'), $('helpMenu')];
// The actions of the activities and help menus open a window: the menu closes behind them
for (const m of [$('activitiesMenu'), $('helpMenu')])
  m.querySelectorAll('.menu-item').forEach((b) => b.addEventListener('click', () => (m.open = false)));
document.addEventListener('pointerdown', (e) => {
  for (const m of toolbarMenus) if (m.open && !m.contains(e.target)) m.open = false;
});
for (const m of toolbarMenus) {
  m.addEventListener('toggle', () => {
    if (m.open) for (const o of toolbarMenus) if (o !== m) o.open = false;
  });
  m.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      m.open = false;
      m.querySelector('summary').focus();
    }
  });
}
new ResizeObserver(() => {
  if (!$('ovMorpho').hidden) drawMorphoOn(morphoOv);
  if (!$('ovProfile').hidden) drawProfile();
}).observe($('overlays'));

// Equations and About window (ui/formulas.js)
initFormulas({
  PATTERN_CELLS,
  pattern,
  live: { lastBuild: () => lastBuild },
});

// Morphospace chart (ui/morphospace-chart.js)
initMorphospace({
  capturePointer,
  controlsByKey,
  onShapeChange,
  presetSel,
});

// Export (ui/export-dialog.js)
initExport({
  PATTERN_CELLS,
  PATTERN_ROWS,
  VIEWS,
  drawProfileOn,
  pattern,
  patternCanvas,
  presetSel,
  recordImage,
  resize,
  live: {
    lastBuild: () => lastBuild,
    patternValues: () => patternValues,
    profileRow: () => profileRow,
    // The surface of the current shell at another mesh resolution (for the PDF)
    surfaceAt: (quality) => surfaceGeometry(buildAtQuality({ ...state, quality })),
    // The current shell with some settings changed (for the printable line models)
    shellAt: (p) => buildAtQuality({ ...state, ...p }),
    // The current shell on a given grid (for the sparse printable mesh)
    gridAt: (p) => buildShell({ ...state, ...p, size: SHELL_SIZE }),
  },
});

// Welcome guide (js/ui/guide.js)
initGuide({ openInfo, markSeen: () => storage.set(WELCOME_KEY, '1') });

// ---------------------------------------------------------------------------
// Language
// ---------------------------------------------------------------------------

function applyLanguage(lang) {
  setLang(lang);
  applyStatic();
  Object.values(controlsByKey).forEach((c) => c.relabel());
  buildPresetOptions();
  buildOrnPresetOptions();
  updateGrowButton();
  updateFullscreenButton();
  drawMorpho();
  qsa('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === getLang())));
  // applyStatic replaces the HTML with untypeset TeX
  qsa('.info-page', infoBody).forEach((el) => delete el.dataset.typeset);
  if (infoDialog.open) openInfo();
  updateGalleryLabels();
  updatePatternMessage();
  setSecondLabel();
  Object.values(pigControls).forEach((c) => c.relabel());
  relabelChallenge();
  drawSpacetime();
  if (!formulaPanel.hidden) setFormulaOpen(true);
  updateWelcomeText();
  if ($('mechDrawer').open) drawMech();
}

qsa('.lang button').forEach((b) =>
  b.addEventListener('click', () => {
    applyLanguage(b.dataset.lang);
    storage.set(LANG_KEY, b.dataset.lang);
  }),
);

// Shell creator (ui/wizard.js)
initWizard({
  PIG_SIMPLE,
  applyMode,
  busy,
  chosenSize,
  computePattern,
  controlsByKey,
  createParam,
  defaultShellName,
  downloadImage,
  exportGLB,
  exportPDF,
  exportSTL,
  fileStem,
  markPatternCustom,
  onOrnamentChange,
  onShapeChange,
  openExport,
  ornPresetSel,
  paintPattern,
  pattern,
  pickPattern,
  pigControls,
  presetSel,
  renderViewImage,
  resize,
  schedulePattern,
  selectPattern,
  setPatternOn,
  syncPatternControls,
});

// Challenge (ui/challenge.js)
initChallenge({
  PIG_SIMPLE,
  paintPattern,
  applyMode,
  computePattern,
  controlsByKey,
  createParam,
  markDirty,
  pattern,
  pigControls,
  resize,
  schedulePattern,
  selectPattern,
  setPatternOn,
  targetBuild: (p) => {
    const shell = buildAtQuality({ ...state, ...p });
    return { geometry: surfaceGeometry(shell), axis: shell.axis };
  },
});

// Undo (ui/undo.js)
initUndo({
  applyLook,
  applyMode,
  computePattern,
  controlsByKey,
  markDirty,
  pattern,
  presetSel,
  readLook,
  setMirror,
  setPatternOn,
  syncOrnamentControls,
  syncPatternControls,
});

// Render loop
// ---------------------------------------------------------------------------

function resize() {
  const { clientWidth: w, clientHeight: h } = viewport;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // On portrait screens the horizontal framing is preserved
  const fov = THREE.MathUtils.degToRad(35);
  camera.fov = camera.aspect >= 1 ? 35 : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(fov / 2) / camera.aspect));
  camera.updateProjectionMatrix();
  lineMat.resolution.set(w, h);
  axisMat.resolution.set(w, h);
  // Resizing empties the canvas: the shell is drawn again at once, before the page is
  // painted, so it never flickers (e.g. while the side panel folds away)
  if (loopStarted && !welcomeDlg.open) renderFrame();
}
let loopStarted = false;
new ResizeObserver(resize).observe(viewport);
new ResizeObserver(() => wizardDlg.open && resize()).observe($('wizView'));
new ResizeObserver(() => challengeDlg.open && resize()).observe($('chView'));
resize();

function renderFrame() {
  const { clientWidth: w, clientHeight: h } = viewport;
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, w, h);
  renderer.clear();
  // The challenge shows the target and the player's shell side by side, from the same camera
  if (challengeDlg.open) renderChallengeSplit(w, h);
  else renderer.render(scene, camera);

  if (gizmo.visible && !isClean()) {
    const s = gizmo.size;
    const x = w - s - 8;
    const y = w < 760 ? 56 : 8; // above the views bar on narrow screens
    gizmo.camera.position.copy(camera.position).sub(controls.target).setLength(4);
    gizmo.camera.quaternion.copy(camera.quaternion);
    gizmoAxes.quaternion.copy(shellGroup.quaternion);
    renderer.setScissorTest(true);
    renderer.setScissor(x, y, s, s);
    renderer.setViewport(x, y, s, s);
    renderer.clearDepth();
    renderer.render(gizmo.scene, gizmo.camera);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, w, h);
  }
}

applyLanguage(getLang());
lookFromHash();
applyMode();
setOrient(state.orient, { animate: false });
startUndo(); // undo history starts from the state the page opened with

loopStarted = true;
renderer.setAnimationLoop((now) => {
  // The guide covers the viewer, and the Theory and Controls windows cover it with a
  // blurred backdrop: drawing a frame under the blur makes the browser blur the page
  // again, which some browsers show as a flicker. The viewer resumes when they close
  if (welcomeDlg.open || infoDialog.open || controlsDlg.open) return;
  if (growAnim) stepGrow(now);
  if (dirty) {
    dirty = false;
    syncPresence(); // also for changes that did not go through markDirty (the opening state)
    rebuild();
    applyMode();
  }
  if (orientTween) stepOrient(now);
  if (tween) stepTween(now);
  else controls.update();
  renderFrame();
});

$('loading').hidden = true;

// First visit: open the guide, unless the page was opened from a shared link.
// Adding ?guide to the address always opens it (useful to show it to someone).
const forceGuide = new URLSearchParams(location.search).has('guide');
if (forceGuide || (!storage.get(WELCOME_KEY) && !hasHashShape && !fromHash.has('pg'))) openWelcome();
