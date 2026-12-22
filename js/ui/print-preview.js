/**
 * Preview of the model to print in the export window: the same mesh as the STL,
 * standing on a print bed with a 10 mm grid. It turns slowly; it can be turned by
 * dragging and zoomed with the wheel. It draws only while its dialog is open.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/** @type {null | { renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, controls: OrbitControls, mesh: THREE.Mesh, bed: THREE.GridHelper | null }} */
let view = null;

function setup(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const scene = new THREE.Scene();
  // Print coordinates: z up, the base at z = 0
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 5000);
  camera.up.set(0, 0, 1);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.2;
  // It stops turning by itself once the user turns it
  controls.addEventListener('start', () => (controls.autoRotate = false));
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8070, 1.4));
  const light = new THREE.DirectionalLight(0xffffff, 1.6);
  light.position.set(-0.6, 0.8, 1);
  camera.add(light);
  scene.add(camera);
  const material = new THREE.MeshStandardMaterial({ color: 0xd9c9ae, roughness: 0.7, metalness: 0, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
  scene.add(mesh);
  return { renderer, scene, camera, controls, mesh, bed: null };
}

function draw() {
  const { renderer, scene, camera, controls } = view;
  const canvas = renderer.domElement;
  // Stop when the dialog closes; showPrintPreview starts it again
  if (!canvas.closest('dialog')?.open) {
    renderer.setAnimationLoop(null);
    return;
  }
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  const size = renderer.getSize(new THREE.Vector2());
  if (size.x !== w || size.y !== h) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  controls.update();
  renderer.render(scene, camera);
}

/**
 * Shows a printable mesh (print coordinates, millimetres).
 * With colours (one per vertex, sRGB 0–255), they are shown as the 3MF stores them:
 * blended across each triangle, or one per triangle (`perTriangle`, the colour of
 * most of its vertices).
 * @param {HTMLCanvasElement} canvas
 * @param {{ positions: ArrayLike<number>, indices: ArrayLike<number>, dims: number[] }} model
 * @param {{ colours?: Uint8Array | null, perTriangle?: boolean }} [opt]
 */
export function showPrintPreview(canvas, { positions, indices, dims }, { colours = null, perTriangle = false } = {}) {
  view ??= setup(canvas);
  const { mesh, scene, camera, controls, renderer } = view;
  let geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(positions), 3));
  geometry.setIndex(new THREE.BufferAttribute(Uint32Array.from(indices), 1));
  geometry.computeVertexNormals();
  const material = /** @type {THREE.MeshStandardMaterial} */ (mesh.material);
  if (colours) {
    const c = new THREE.Color();
    const linear = (v) => c.setRGB(colours[3 * v] / 255, colours[3 * v + 1] / 255, colours[3 * v + 2] / 255, THREE.SRGBColorSpace);
    const key = (v) => (colours[3 * v] << 16) | (colours[3 * v + 1] << 8) | colours[3 * v + 2];
    let col;
    if (perTriangle) {
      // One colour per triangle: each triangle gets its own vertices
      col = new Float32Array(indices.length * 3);
      for (let k = 0; k < indices.length; k += 3) {
        const [a, b, d] = [indices[k], indices[k + 1], indices[k + 2]];
        linear(key(b) === key(d) ? b : a);
        for (let m = 0; m < 3; m++) col.set([c.r, c.g, c.b], 3 * (k + m));
      }
      geometry = geometry.toNonIndexed();
    } else {
      col = new Float32Array(colours.length);
      for (let v = 0; v < colours.length / 3; v++) {
        linear(v);
        col.set([c.r, c.g, c.b], 3 * v);
      }
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
    material.color.set(0xffffff);
  } else material.color.set(0xd9c9ae);
  if (material.vertexColors !== !!colours) {
    material.vertexColors = !!colours;
    material.needsUpdate = true;
  }
  mesh.geometry.dispose();
  mesh.geometry = geometry;
  // Print bed: a grid of 10 mm squares a little wider than the model
  const side = Math.max(20, Math.ceil((1.3 * Math.max(dims[0], dims[1])) / 10) * 10);
  if (view.bed?.userData.side !== side) {
    if (view.bed) {
      scene.remove(view.bed);
      view.bed.geometry.dispose();
    }
    view.bed = new THREE.GridHelper(side, side / 10, 0xa59c8e, 0xcfc8bd);
    view.bed.rotation.x = Math.PI / 2;
    view.bed.userData.side = side;
    scene.add(view.bed);
  }
  // Framed whole, keeping the direction it is seen from
  const target = new THREE.Vector3(0, 0, dims[2] / 2);
  const radius = 0.5 * Math.hypot(...dims);
  const dir =
    camera.position.lengthSq() > 0
      ? camera.position.clone().sub(controls.target).normalize()
      : new THREE.Vector3(0.75, -0.9, 0.55).normalize();
  const dist = (1.0 * radius) / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2));
  controls.target.copy(target);
  camera.position.copy(target).addScaledVector(dir, dist);
  camera.near = dist / 50;
  camera.far = dist * 10;
  camera.updateProjectionMatrix();
  controls.minDistance = dist / 4;
  controls.maxDistance = dist * 3;
  renderer.setAnimationLoop(draw);
}
