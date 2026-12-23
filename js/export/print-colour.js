/**
 * Colours of a printable model (export3d.js), one per vertex, from the surface it
 * was built from: as in the 3D view, or reduced to the two colours of a pigment
 * pattern for printing with two filaments. Pure module: it can be tested in Node.
 *
 * - With a pattern, the colour is that of the space–time record at the texture
 *   coordinates of the vertex (u around the aperture, repeated; v from the apex,
 *   0, to the aperture, 1), read bilinearly as the 3D view does.
 * - Without one, it is the colour of the shell, darkened by the growth bands if
 *   they are shown (the vertex colours of buildShell, which multiply the colour
 *   in linear light, as in Three.js).
 * - The inner wall of the solid takes the colour of the inside of the 3D view.
 */

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toSRGB = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
/** '#rrggbb' → [r, g, b], 0–255. */
export const hexRgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
/**
 * The inside of the 3D view: the colour mixed 55 % of the way to white, in linear
 * light, as THREE.Color.lerp does (pigment.js, applyShellMaterial).
 * @param {number[]} rgb  0–255
 */
export const insideColour = (rgb) => rgb.map((x) => Math.round(255 * toSRGB(toLinear(x / 255) + 0.55 * (1 - toLinear(x / 255)))));

/**
 * @param {{ source: ArrayLike<number>, inside?: ArrayLike<number> }} mesh  printable mesh
 * @param {{ uvs: ArrayLike<number>, colors: ArrayLike<number> }} surface  of the shell it was built from
 * @param {{ mode: 'full' | 'two', colour: number[], inner: number[], bands?: boolean,
 *   pattern?: { width: number, height: number, pixels: ArrayLike<number>, base: number[], pigment: number[] } | null }} o
 *   colour: of the shell (no pattern); inner: of the inside; pattern: the record as RGBA
 *   pixels, row 0 at the apex, with its two colours
 * @returns {Uint8Array}  r, g, b of each vertex
 */
export function printColours({ source, inside }, { uvs, colors }, { mode, colour, inner, bands = false, pattern = null }) {
  const n = source.length;
  const out = new Uint8Array(3 * n);
  const two = mode === 'two' && pattern;
  for (let v = 0; v < n; v++) {
    const s = source[v];
    let c;
    if (inside?.[v]) c = inner;
    else if (pattern) {
      c = sample(pattern, uvs[2 * s], uvs[2 * s + 1]);
      // Two colours: the nearer of the two (the record goes from one to the other)
      if (two) c = dist2(c, pattern.base) <= dist2(c, pattern.pigment) ? pattern.base : pattern.pigment;
    } else if (bands && mode === 'full') c = colour.map((x, k) => Math.round(255 * toSRGB(toLinear(x / 255) * colors[3 * s + k])));
    else c = colour;
    out[3 * v] = c[0];
    out[3 * v + 1] = c[1];
    out[3 * v + 2] = c[2];
  }
  return out;
}

const dist2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

/** Bilinear sample of the record: u repeats around the aperture, v is clamped. */
function sample({ width: W, height: H, pixels }, u, v) {
  const x = (((u * W - 0.5) % W) + W) % W,
    y = Math.min(H - 1, Math.max(0, v * H - 0.5));
  const x0 = Math.floor(x),
    y0 = Math.floor(y);
  const x1 = (x0 + 1) % W,
    y1 = Math.min(H - 1, y0 + 1);
  const fx = x - x0,
    fy = y - y0;
  const px = (xx, yy, k) => pixels[4 * (yy * W + xx) + k];
  return [0, 1, 2].map((k) =>
    Math.round((px(x0, y0, k) * (1 - fx) + px(x1, y0, k) * fx) * (1 - fy) + (px(x0, y1, k) * (1 - fx) + px(x1, y1, k) * fx) * fy),
  );
}
