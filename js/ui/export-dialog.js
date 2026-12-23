/**
 * The export window and the image exports: the current view at any size (drawn
 * in tiles), the plate of standard views, the space–time record, PNG / JPEG /
 * TIFF encoding, the 3D files (STL, 3MF, GLB) and the PDF sheet (ui/pdf.js).
 */
import * as THREE from 'three';
import { buildPrintMesh, buildWireMesh, sparsePrintMesh, to3MF, toSTL } from '../export/export3d.js';
import { hexRgb, insideColour, printColours } from '../export/print-colour.js';
import { FIXED_SIZES, MAX_SIDE, encodeTIFF, fitFrame, plateLayout, slugify } from '../export/imagefile.js';
import { t, tPreset } from '../i18n/i18n.js';
import { hasOrnament } from '../model/ornament.js';
import { PRESETS } from '../model/presets.js';
import { formulaParts } from './formulas.js';
import { drawMorphoOn } from './morphospace-chart.js';
import { exportPDF as makePDF } from './pdf.js';
import { showPrintPreview } from './print-preview.js';
import {
  axis,
  axisMat,
  camera,
  ground,
  inner,
  lineMat,
  lines,
  meshWire,
  meshWireMat,
  occluder,
  renderer,
  scene,
  shellGroup,
  solid,
  solidMat,
  sun,
  viewport,
} from './scene.js';
import { pickOrnament, pickShape, state, writeHashNow } from './state.js';
import { $, f, formatW, luminance, qsa } from './util.js';

// Provided by main.js through init()
let PATTERN_CELLS, PATTERN_ROWS, VIEWS, drawProfileOn, pattern, patternCanvas, presetSel, recordImage, resize;
// Values that main.js reassigns, read through getters
let live;

// Export: dialog with image, plate of views, PDF, 3D printing and GLB
// ---------------------------------------------------------------------------

const exportDlg = $('exportDlg');

export function download(href, name) {
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  a.click();
}

function downloadBlob(data, type, name) {
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }));
  download(url, name);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Name typed by the user in the export dialog ("" if none). */
const customName = () => $('exName').value.trim();

export function fileStem() {
  const own = slugify(customName());
  if (own) return own;
  const preset = PRESETS[presetSel.value] ? `${presetSel.value}_` : '';
  return `shell_${preset}W${formatW(state.W)}_D${f(state.D, 3)}_T${f(state.T, 2)}_S${f(state.S, 2)}${state.mirror ? '_mirror' : ''}`;
}

/** Readable name of the current shell: the user's own name, the preset's name or "custom". */
function shellName() {
  return customName() || defaultShellName();
}
export const defaultShellName = () => (PRESETS[presetSel.value] ? tPreset(presetSel.value) : t('ex.customShell'));

/** Encodes a canvas in the format chosen in the export dialog and downloads it. */
export async function downloadImage(canvas, stem, fmt = 'png') {
  if (fmt === 'tiff') {
    const { width, height } = canvas;
    const rgba = canvas.getContext('2d').getImageData(0, 0, width, height).data;
    downloadBlob(await encodeTIFF(width, height, rgba), 'image/tiff', `${stem}.tif`);
    return;
  }
  let src = canvas;
  if (fmt === 'jpg') {
    // JPEG has no transparency: flatten onto white
    src = document.createElement('canvas');
    src.width = canvas.width;
    src.height = canvas.height;
    const ctx = src.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, src.width, src.height);
    ctx.drawImage(canvas, 0, 0);
  }
  const type = fmt === 'jpg' ? 'image/jpeg' : 'image/png';
  const blob = await new Promise((resolve, reject) =>
    src.toBlob((b) => (b ? resolve(b) : reject(new Error('encoding failed'))), type, 0.95),
  );
  downloadBlob(blob, type, `${stem}.${fmt}`);
}

/** Runs `fn` with the button in a "Preparing…" state and reports failures. */
export async function busy(btn, fn) {
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = t('ex.working');
  await new Promise((r) => setTimeout(r, 30)); // let the busy state paint
  try {
    await fn();
  } catch (err) {
    console.error(err);
    alert(t('ex.error'));
  } finally {
    btn.disabled = false;
    btn.textContent = label;
  }
}

// --- Image of the current view, at the chosen resolution -------------------

/**
 * Exports follow what the user sees: in "lines only" mode no colour is included
 * (no pattern and no pigmentation page), even if a pattern is selected in the
 * pigment tab.
 */
const colourShown = () => state.mode !== 'lines' && pattern.on && !!live.patternValues();

/** Runs `fn` with the coiling axis shown or hidden according to the export checkbox. */
function withExportAxis(fn) {
  const prev = axis.visible;
  axis.visible = $('exAxis').checked;
  try {
    return fn();
  } finally {
    axis.visible = prev;
  }
}

/**
 * Size in pixels chosen in one of the size menus: a multiple of the 3D view
 * (x1, x2, x4), the device screen, a fixed size (1920x1080…) or a custom one.
 */
export function chosenSize(value, customW, customH) {
  const { clientWidth: w, clientHeight: h } = viewport;
  let W, H;
  if (value.startsWith('x')) {
    const k = parseFloat(value.slice(1)) * renderer.getPixelRatio();
    [W, H] = [w * k, h * k];
  } else if (value === 'screen') {
    const dpr = window.devicePixelRatio || 1;
    [W, H] = [screen.width * dpr, screen.height * dpr];
  } else if (value === 'custom') {
    [W, H] = [parseFloat(customW) || 1920, parseFloat(customH) || 1080];
  } else {
    [W, H] = value.split('x').map(Number);
  }
  // Within the largest side, keeping the proportions
  const fit = Math.min(1, MAX_SIDE / Math.max(W, H));
  return { W: Math.max(16, Math.round(W * fit)), H: Math.max(16, Math.round(H * fit)) };
}

const viewImageSize = () => chosenSize($('exRes').value, $('exW').value, $('exH').value);

/** Size of the plate of views, or null for the standard 3 × 2 plate. */
const plateImageSize = () =>
  $('exPlateRes').value === 'std' ? null : chosenSize($('exPlateRes').value, $('exPlateW').value, $('exPlateH').value);

const PLATE_TILE = 900; // view size of the standard plate

function updateViewImageSize() {
  const { W, H } = viewImageSize();
  $('exResDims').textContent = `${W} × ${H} px`;
  $('exCustomRow').hidden = $('exRes').value !== 'custom';
  const p = plateImageSize();
  const labelH = $('exLabels').checked ? Math.round(PLATE_TILE * 0.1) : 0;
  const [pw, ph] = p ? [p.W, p.H] : [3 * PLATE_TILE, 2 * (PLATE_TILE + labelH)];
  $('exPlateDims').textContent = `${pw} × ${ph} px`;
  qsa('[data-plate-custom]').forEach((el) => (el.hidden = $('exPlateRes').value !== 'custom'));
}

/**
 * Renders the current view at any size. The image is drawn in tiles (pieces of
 * the same camera frustum), so it does not depend on how large a drawing buffer
 * the browser grants. A different aspect ratio widens or narrows the framing so
 * that everything seen on screen stays in the image.
 * @returns {HTMLCanvasElement}
 */
export function renderViewImage(W, H) {
  return withExportAxis(() => renderViewImageRaw(W, H));
}

function renderViewImageRaw(W, H) {
  const { clientHeight: h } = viewport;
  const frame = fitFrame(camera.fov, camera.aspect, W / H);
  const cam = camera.clone();
  cam.aspect = W / H;
  cam.fov = frame.fov;
  // Lines keep their width relative to the shell
  const lineScale = (frame.scale * H) / h;

  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d');
  const prevPR = renderer.getPixelRatio();
  const gl = renderer.getContext();
  const tile = Math.min(2048, ...gl.getParameter(gl.MAX_VIEWPORT_DIMS), gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
  renderer.setPixelRatio(1);
  renderer.setScissorTest(false);
  try {
    for (let y = 0; y < H; y += tile) {
      for (let x = 0; x < W; x += tile) {
        const tw = Math.min(tile, W - x),
          th = Math.min(tile, H - y);
        renderer.setSize(tw, th, false);
        renderer.setViewport(0, 0, tw, th);
        cam.setViewOffset(W, H, x, y, tw, th);
        lineMat.resolution.set(tw / lineScale, th / lineScale);
        axisMat.resolution.set(tw / lineScale, th / lineScale);
        renderer.clear();
        renderer.render(scene, cam);
        ctx.drawImage(renderer.domElement, 0, 0, tw, th, x, y, tw, th);
      }
    }
  } finally {
    renderer.setPixelRatio(prevPR);
    resize();
  }
  return out;
}

// --- Plate of standard views (orthographic projection) ---------------------

const PLATE_VIEWS = ['apertural', 'dorsal', 'apical', 'umbilical', 'profile', 'iso'];

/** Orthographic camera framed on the shell for one standard view. */
function plateCamera(name) {
  const dir = VIEWS[name]().normalize();
  const up =
    name === 'apical' || name === 'umbilical'
      ? new THREE.Vector3(0, 0, -state.hand) // the aperture ends up at the bottom
      : new THREE.Vector3(0, 1, 0); // the apex ends up at the top
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  cam.up.copy(up);
  cam.position.copy(dir).multiplyScalar(30);
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld();
  // Tight framing: vertices are projected onto the camera plane
  const P = solid.geometry.attributes.position.array;
  const inv = cam.matrixWorldInverse.elements;
  let x0 = Infinity,
    x1 = -Infinity,
    y0 = Infinity,
    y1 = -Infinity;
  for (let k = 0; k < P.length; k += 3) {
    const x = inv[0] * P[k] + inv[4] * P[k + 1] + inv[8] * P[k + 2] + inv[12];
    const y = inv[1] * P[k] + inv[5] * P[k + 1] + inv[9] * P[k + 2] + inv[13];
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  const half = (Math.max(x1 - x0, y1 - y0) / 2) * 1.08;
  const cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2;
  Object.assign(cam, { left: cx - half, right: cx + half, top: cy + half, bottom: cy - half });
  cam.updateProjectionMatrix();
  return { cam, dir, up };
}

/**
 * Draws the six views in a 3 × 2 grid.
 * @returns {HTMLCanvasElement}
 */
function renderPlate(opts) {
  return withExportAxis(() => renderPlateRaw(opts));
}

function renderPlateRaw({ tile = 640, background = '#ffffff', labels = true, width = 0, height = 0 } = {}) {
  const n = PLATE_VIEWS.length;
  // Standard plate: 3 × 2 views (or one row). At a given size, the grid that
  // gives the largest views, centred on the background.
  let cols = Math.min(3, n),
    rowsN = Math.ceil(n / cols),
    x0 = 0,
    y0 = 0;
  if (width && height && n === 6) {
    ({ cols, rows: rowsN, tile, x0, y0 } = plateLayout(width, height, labels ? 0.1 : 0));
  }
  const labelH = labels ? Math.round(tile * 0.1) : 0;
  const out = document.createElement('canvas');
  out.width = width || cols * tile;
  out.height = height || rowsN * (tile + labelH);
  const ctx = out.getContext('2d');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, out.width, out.height);

  const prev = {
    orient: shellGroup.quaternion.clone(),
    pr: renderer.getPixelRatio(),
    bg: /** @type {THREE.Color} */ (scene.background).clone(),
    ground: ground.visible,
    sun: sun.position.clone(),
    res: lineMat.resolution.clone(),
    axisRes: axisMat.resolution.clone(),
  };
  renderer.setPixelRatio(1);
  renderer.setSize(tile, tile, false);
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, tile, tile);
  scene.background = new THREE.Color(background);
  ground.visible = false;
  shellGroup.quaternion.identity(); // the views of the plate are defined in the model frame
  lineMat.resolution.set(720, 720); // line width similar to the screen
  axisMat.resolution.set(720, 720);

  const ink = luminance(background) > 0.5 ? '#1c2430' : '#e6e8eb';
  PLATE_VIEWS.forEach((name, k) => {
    const { cam, dir, up } = plateCamera(name);
    // Key light from the viewer's upper left, in every view
    const right = new THREE.Vector3().crossVectors(up, dir).normalize();
    sun.position.copy(dir).multiplyScalar(0.7).addScaledVector(up, 0.6).addScaledVector(right, -0.5).normalize().multiplyScalar(10);
    renderer.clear();
    renderer.render(scene, cam);
    const x = x0 + (k % cols) * tile;
    const y = y0 + Math.floor(k / cols) * (tile + labelH);
    ctx.drawImage(renderer.domElement, x, y);
    if (labels) {
      ctx.fillStyle = ink;
      ctx.font = `500 ${Math.round(labelH * 0.5)}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t(`view.${name}`), x + tile / 2, y + tile + labelH * 0.45);
    }
  });

  scene.background = prev.bg;
  ground.visible = prev.ground;
  shellGroup.quaternion.copy(prev.orient);
  sun.position.copy(prev.sun);
  lineMat.resolution.copy(prev.res);
  axisMat.resolution.copy(prev.axisRes);
  renderer.setPixelRatio(prev.pr);
  resize();
  return out;
}

const plateBackground = () => ($('exBg').value === 'current' ? $('bgColor').value : '#ffffff');

// The preview is drawn at the size it is shown, in device pixels (sharp on high-density
// screens), up to this width so that drawing it stays quick
const PREVIEW_MAX = 1800;
let previewWidth = 0;
function updatePlatePreview() {
  const img = $('exPlatePreview');
  const shown = img.getBoundingClientRect().width;
  const target = Math.min(PREVIEW_MAX, Math.round((shown || 660) * (window.devicePixelRatio || 1)));
  previewWidth = shown;
  const size = plateImageSize();
  const k = size ? target / Math.max(size.W, size.H) : 0;
  const c = renderPlate({
    tile: Math.round(target / 3),
    background: plateBackground(),
    labels: $('exLabels').checked,
    width: size ? Math.round(size.W * k) : 0,
    height: size ? Math.round(size.H * k) : 0,
  });
  img.src = c.toDataURL('image/png');
}

// --- 3D printing --------------------------------------------------------------

let printCache = { key: '', mesh: null };

function printOptions() {
  const size = THREE.MathUtils.clamp(parseFloat($('exSize').value) || 80, 20, 300);
  const wall = THREE.MathUtils.clamp(parseFloat($('exWall').value) || 1.2, 0.4, 6);
  const strut = THREE.MathUtils.clamp(parseFloat($('exStrut').value) || 1.2, 0.4, 5);
  const cells = parseInt($('exMeshCells').value, 10) || 12;
  const colour = /** @type {'none' | 'two' | 'full' | 'drawing'} */ ($('exPrintColour').value);
  return { size, wall, strut, cells, colour, model: /** @type {'solid' | 'lines' | 'mesh'} */ ($('exPrintModel').value) };
}

/**
 * The printable model: the solid with a wall, or the line drawing as tubes (the
 * growth and spiral lines with the numbers of Appearance, or a mesh of triangles
 * with the density chosen), always for the whole grown shell.
 */
function printMesh() {
  const { size, wall, strut, cells, model } = printOptions();
  const shape = { ...pickShape(state), ...(hasOrnament(state) ? pickOrnament(state) : {}) };
  const drawing =
    model === 'lines' ? { quality: state.quality, spiralLines: state.spiralLines, ringsPerTurn: state.ringsPerTurn } : { cells };
  const key = JSON.stringify(model === 'solid' ? { shape, size, wall } : { shape, size, strut, model, drawing });
  if (printCache.key !== key) {
    let mesh;
    if (model === 'solid') mesh = buildPrintMesh(shape, { size, wall });
    else {
      let drawn;
      if (model === 'lines') {
        const shell = live.shellAt({ grow: 1, ...drawing });
        drawn = { positions: shell.positions, segments: shell.lineIndices, surface: shell };
      } else drawn = sparsePrintMesh(live.gridAt, cells, state);
      mesh = {
        ...buildWireMesh(drawn, { size, diameter: strut }),
        spine: null,
        surface: { uvs: drawn.surface.uvs, colors: drawn.surface.colors },
      };
    }
    printCache = { key, mesh };
  }
  return printCache.mesh;
}
let colourCache = { key: '', mesh: null, colours: null };
// Counts the patterns painted (pigment.js): the record is read from patternCanvas,
// which changes only when a computation ends, after the settings that started it
let patternPaints = 0;
// ...and its two colours then: the settings may already hold those of the next one
let paintedColours = { base: '#000000', pigment: '#000000' };
/**
 * Colours of the printable model for the 3MF and the preview (js/export/print-colour.js),
 * or null without colour: the pattern if one is shown, otherwise the shell colour (with
 * the growth bands in full colour). The inner wall takes the inside colour of the 3D
 * view in full colour, and the shell colour for filaments, so that no third colour appears.
 */
function printMeshColours() {
  const { colour } = printOptions();
  if (colour === 'none') return null;
  const mesh = printMesh();
  // The line models in the colour of the lines and the mesh in Appearance
  if (colour === 'drawing') {
    const c = hexRgb($('lineColor').value);
    const key = `drawing ${$('lineColor').value}`;
    if (colourCache.mesh === mesh && colourCache.key === key) return colourCache.colours;
    const colours = new Uint8Array(mesh.positions.length);
    for (let k = 0; k < colours.length; k += 3) colours.set(c, k);
    colourCache = { key, mesh, colours };
    return colours;
  }
  const withPattern = pattern.on && !!live.patternValues();
  const key = JSON.stringify({
    colour,
    withPattern,
    pattern: withPattern ? patternPaints : null,
    shell: $('shellColor').value,
    bands: $('bands').checked,
  });
  if (colourCache.mesh === mesh && colourCache.key === key) return colourCache.colours;
  let record = null;
  if (withPattern) {
    const { width, height } = patternCanvas;
    const pixels = patternCanvas.getContext('2d').getImageData(0, 0, width, height).data;
    record = { width, height, pixels, base: hexRgb(paintedColours.base), pigment: hexRgb(paintedColours.pigment) };
  }
  const shell = hexRgb(withPattern ? paintedColours.base : $('shellColor').value);
  const inner = colour === 'two' ? shell : insideColour(shell);
  const colours = printColours(mesh, mesh.surface, { mode: colour, colour: shell, inner, bands: $('bands').checked, pattern: record });
  colourCache = { key, mesh, colours };
  return colours;
}

/** File name of the printable model: its size and, for the line models, which one. */
const printFile = (ext) => {
  const { size, model } = printOptions();
  return `${fileStem()}_${model === 'solid' ? '' : `${model}_`}${size}mm.${ext}`;
};
/** The wall for the solid, the line thickness for the line models. */
function syncPrintModel() {
  const solidModel = printOptions().model === 'solid';
  $('exWallField').hidden = !solidModel;
  $('exStrutField').hidden = solidModel;
  $('exMeshCellsField').hidden = printOptions().model !== 'mesh';
  // The colour of the lines only for the line models
  const drawing = /** @type {HTMLOptionElement} */ ($('exPrintColour').querySelector('[value="drawing"]'));
  drawing.disabled = solidModel;
  if (solidModel && $('exPrintColour').value === 'drawing') $('exPrintColour').value = 'none';
  updatePrintDims();
}

let dimsTimer = 0;
function updatePrintDims() {
  clearTimeout(dimsTimer);
  dimsTimer = setTimeout(() => {
    const model = printMesh();
    const { dims, spine } = model;
    const [x, y, z] = dims.map((d) => d.toFixed(0));
    $('exDims').textContent = t('ex.dims', x, y, z);
    // Only with spines: warn when the largest ones are narrow or slender
    const { wall } = printOptions();
    const thin = spine && spine.height > 0 && (spine.base < Math.max(2, 2 * wall) || spine.height > 2.5 * spine.base);
    $('exSpineWarn').hidden = !thin;
    if (thin) $('exSpineWarn').textContent = t('ex.spineWarn', spine.height.toFixed(1), spine.base.toFixed(1));
    // Last, so that the sizes are shown even if WebGL fails (too many contexts, context lost)
    const preview = { colours: printMeshColours(), perTriangle: printOptions().colour === 'two' };
    try {
      showPrintPreview($('exPrintPreview'), model, preview);
    } catch (err) {
      console.warn('print preview', err);
    }
  }, 120);
}

/** STL for 3D printing, with the size and wall of the export window. */
export function exportSTL() {
  downloadBlob(toSTL(printMesh(), shellName()), 'model/stl', printFile('stl'));
}

// --- GLB with colour ----------------------------------------------------------

export async function exportGLB() {
  const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
  const group = new THREE.Group();
  // The mesh, as the edges of its triangles, and the lines ("Lines" and "Both" modes), as in the view
  if (state.mode !== 'solid' && $('showMesh').checked) {
    const edges = new THREE.LineSegments(
      new THREE.WireframeGeometry(solid.geometry),
      new THREE.LineBasicMaterial({ color: meshWireMat.color.clone() }),
    );
    edges.name = `${shellName()} (mesh)`;
    group.add(edges);
  }
  if (state.mode !== 'solid' && $('showLines').checked && live.lastBuild().lineIndices.length) {
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(live.lastBuild().positions.slice(), 3));
    lg.setIndex(new THREE.BufferAttribute(live.lastBuild().lineIndices.slice(), 1));
    const segs = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: lineMat.color.clone() }));
    segs.name = `${shellName()} (lines)`;
    group.add(segs);
  }
  // In "lines only" mode the surface is not exported: no colour and no pattern
  if (state.mode === 'lines') {
    const data = await new GLTFExporter().parseAsync(group, { binary: true });
    downloadBlob(data, 'model/gltf-binary', `${fileStem()}_lines.glb`);
    return;
  }
  const mat = solidMat.clone();
  mat.side = THREE.DoubleSide;
  mat.polygonOffset = false;
  // In glTF the vertex colour always multiplies the texture: export it only when used
  const geo = solid.geometry.clone();
  if (!mat.vertexColors) geo.deleteAttribute('color');
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = shellName();
  group.add(mesh);
  const data = await new GLTFExporter().parseAsync(group, { binary: true });
  downloadBlob(data, 'model/gltf-binary', `${fileStem()}.glb`);
}

/** The drawing of the "Lines" mode in the 3D view: the mesh and the growth and spiral lines chosen in Appearance. */
const meshChosen = () => $('showMesh').checked;
const linesChosen = () => $('showLines').checked && live.lastBuild().lineIndices.length > 0;
/**
 * Draws with the line drawing chosen for the PDF (exPdfDrawing): the growth and
 * spiral lines (by default: in the small views of a sheet the mesh of medium or
 * high resolution fills them in), the mesh at a given resolution, or as in the
 * 3D view. The views are drawn at once, so the 3D view never shows the change.
 * @template T
 * @param {() => T} fn
 * @param {boolean} [drawn] whether the shell is drawn with lines (otherwise only solid)
 * @returns {T}
 */
function withPdfDrawing(fn, drawn = state.mode !== 'solid') {
  const how = $('exPdfDrawing').value;
  const surfaces = [solid, inner, occluder, meshWire];
  const prevGeo = surfaces.map((o) => o.geometry);
  const prevVis = [meshWire.visible, lines.visible];
  let geo = null;
  if (how === 'view') {
    meshWire.visible = drawn && meshChosen();
    lines.visible = drawn && linesChosen();
  } else if (how === 'lines') {
    meshWire.visible = false;
    lines.visible = drawn && live.lastBuild().lineIndices.length > 0;
  } else {
    meshWire.visible = drawn;
    lines.visible = false;
    // The whole surface at that resolution, so the hidden-line removal and the
    // solid of the Both mode match the mesh drawn
    if (how !== state.quality) {
      geo = live.surfaceAt(how);
      for (const o of surfaces) o.geometry = geo;
    }
  }
  try {
    return fn();
  } finally {
    surfaces.forEach((o, k) => (o.geometry = prevGeo[k]));
    [meshWire.visible, lines.visible] = prevVis;
    geo?.dispose();
  }
}
/**
 * The six views drawn with lines only, for the PDF next to the solid shell;
 * hidden lines are removed if they are in the 3D view.
 */
function renderLinesPlate(opts) {
  const prev = [solid.visible, inner.visible, occluder.visible];
  solid.visible = inner.visible = false;
  occluder.visible = $('hideHidden').checked;
  try {
    return withPdfDrawing(() => renderPlate(opts), true);
  } finally {
    [solid.visible, inner.visible, occluder.visible] = prev;
  }
}
/** The grid can be added: the shell is not shown as lines already. */
const gridAvailable = () => state.mode !== 'lines';
/** The line drawing of the PDF only matters if it has lines: in Lines or Both mode, or with the grid page. */
const syncPdfDrawing = () => ($('exPdfDrawingField').hidden = state.mode === 'solid' && !($('exGrid').checked && gridAvailable()));

let pdfContext;
export const exportPDF = () => makePDF(pdfContext());

/** Some views of the plate, in one row (for the pattern page). */
function renderPlateSubset(names, tile, background = '#ffffff') {
  const saved = PLATE_VIEWS.slice();
  PLATE_VIEWS.splice(0, PLATE_VIEWS.length, ...names);
  try {
    // With up to three views the plate is a single row, labels included
    return renderPlate({ tile, background, labels: true });
  } finally {
    PLATE_VIEWS.splice(0, PLATE_VIEWS.length, ...saved);
  }
}

// --- Dialog -------------------------------------------------------------------

export function openExport() {
  // By default the axis is exported if it is visible in the 3D view
  $('exAxis').checked = $('showAxis').checked;
  $('exLinesNote').hidden = state.mode !== 'lines';
  $('exGrid').disabled = !gridAvailable();
  syncPdfDrawing();
  syncPatternChoice();
  $('exName').placeholder = defaultShellName();
  fillFixedSizes();
  if (!exportDlg.open) exportDlg.showModal();
  updatePrintDims();
  updateViewImageSize();
  requestAnimationFrame(updatePlatePreview);
}

/** The pattern options, available once a pattern has been computed. */
function syncPatternChoice() {
  const ready = pattern.on && !!live.patternValues();
  $('exPatternCard').classList.toggle('disabled', !ready);
  $('exPattern').disabled = !ready;
  $('exPatternNone').hidden = ready;
}

/**
 * A new pattern has been painted (pigment.js, paintPattern) with these two colours:
 * the 3MF colours read it again, and with the window open its pattern options and
 * the preview follow it.
 * @param {string} base
 * @param {string} pigment
 */
export function patternPainted(base, pigment) {
  patternPaints++;
  paintedColours = { base, pigment };
  if (!exportDlg.open) return;
  syncPatternChoice();
  updatePrintDims();
}

/** Fixed sizes in the size menus (after "Your screen", which depends on the device). */
function fillFixedSizes() {
  const dpr = window.devicePixelRatio || 1;
  const sw = Math.round(screen.width * dpr),
    sh = Math.round(screen.height * dpr);
  for (const group of [$('exResFixed'), $('exPlateFixed')]) {
    group.querySelector('[value="screen"]').textContent = `${t('ex.res.screen')} · ${sw} × ${sh}`;
    if (group.children.length > 1) continue;
    for (const z of FIXED_SIZES) {
      const o = document.createElement('option');
      o.value = z.key;
      o.textContent = `${z.ratio} · ${z.w} × ${z.h}${z.label ? ` (${z.label})` : ''}`;
      group.append(o);
    }
  }
}

// ---------------------------------------------------------------------------

/** Connects this part of the interface to the rest of the app. */
export function initExport(ctx) {
  ({ PATTERN_CELLS, PATTERN_ROWS, VIEWS, drawProfileOn, pattern, patternCanvas, presetSel, recordImage, resize } = ctx);
  live = ctx.live;
  // --- PDF (js/ui/pdf.js) ------------------------------------------------------
  // The sheet reads the app through this context, built when the PDF is made
  pdfContext = () => ({
    state,
    pattern,
    lastBuild: live.lastBuild(),
    patternCanvas,
    profileRow: live.profileRow(),
    PATTERN_CELLS,
    PATTERN_ROWS,
    colourShown,
    drawMorphoOn,
    drawProfileOn,
    fileStem,
    formulaParts,
    renderPlate: (o) => withPdfDrawing(() => renderPlate(o)),
    renderPlateSubset: (names, tile, bg) => withPdfDrawing(() => renderPlateSubset(names, tile, bg)),
    renderLinesPlate,
    gridWanted: () => $('exGrid').checked && gridAvailable(),
    shellName,
    writeHashNow,
  });
  $('openExport').addEventListener('click', openExport);
  $('closeExport').addEventListener('click', () => exportDlg.close());
  exportDlg.addEventListener('click', (e) => {
    if (e.target === exportDlg) exportDlg.close();
  });
  $('exBg').addEventListener('change', updatePlatePreview);
  // Drawn again when the window changes size, once it stops changing
  let previewTimer = 0;
  new ResizeObserver(() => {
    if (!exportDlg.open || Math.abs($('exPlatePreview').getBoundingClientRect().width - previewWidth) < 2) return;
    clearTimeout(previewTimer);
    previewTimer = setTimeout(updatePlatePreview, 250);
  }).observe($('exPlatePreview'));
  $('exGrid').addEventListener('change', syncPdfDrawing);
  $('exAxis').addEventListener('change', updatePlatePreview);
  $('exLabels').addEventListener('change', () => {
    updateViewImageSize();
    updatePlatePreview();
  });
  for (const id of ['exSize', 'exWall', 'exStrut']) $(id).addEventListener('input', updatePrintDims);
  $('exPrintModel').addEventListener('change', syncPrintModel);
  $('exMeshCells').addEventListener('change', updatePrintDims);
  $('exPrintColour').addEventListener('change', updatePrintDims);

  $('exRes').addEventListener('change', updateViewImageSize);
  for (const id of ['exW', 'exH']) $(id).addEventListener('input', updateViewImageSize);
  $('exPlateRes').addEventListener('change', () => {
    updateViewImageSize();
    updatePlatePreview();
  });
  for (const id of ['exPlateW', 'exPlateH'])
    $(id).addEventListener('change', () => {
      updateViewImageSize();
      updatePlatePreview();
    });
  $('exPng').addEventListener('click', (e) =>
    busy(e.currentTarget, async () => {
      const { W, H } = viewImageSize();
      await downloadImage(renderViewImage(W, H), `${fileStem()}_${W}x${H}`, $('exFormat').value);
    }),
  );
  $('exPlate').addEventListener('click', (e) =>
    busy(e.currentTarget, async () => {
      const size = plateImageSize();
      const c = renderPlate({
        tile: PLATE_TILE,
        background: plateBackground(),
        labels: $('exLabels').checked,
        width: size?.W,
        height: size?.H,
      });
      await downloadImage(c, `${fileStem()}_views${size ? `_${size.W}x${size.H}` : ''}`, $('exPlateFormat').value);
    }),
  );
  $('exPdf').addEventListener('click', (e) => busy(e.currentTarget, exportPDF));
  $('exStl').addEventListener('click', (e) => busy(e.currentTarget, exportSTL));
  $('ex3mf').addEventListener('click', (e) =>
    busy(e.currentTarget, async () => {
      const colours = printMeshColours();
      downloadBlob(
        await to3MF(printMesh(), shellName(), { colours, perTriangle: printOptions().colour === 'two' }),
        'model/3mf',
        printFile('3mf'),
      );
    }),
  );
  $('exGlb').addEventListener('click', (e) => busy(e.currentTarget, exportGLB));
  $('exPattern').addEventListener('click', (e) => {
    if (!live.patternValues()) return;
    const own = slugify(customName());
    busy(e.currentTarget, () =>
      downloadImage(recordImage(), own ? `${own}_pattern` : `meinhardt_${pattern.preset}_seed${pattern.seed}`, $('exPatternFormat').value),
    );
  });
}
