/**
 * Measures of a pigmentation pattern: numbers that describe a space–time record of
 * the margin (one row per moment, one column per cell), so that two patterns can be
 * compared without looking at them (docs/VALIDATION.md, Section 6).
 *
 * All lengths are in cells and all times in rows. Rows before `from` (the start of
 * the record, the transient of the first whorls) are left out.
 *
 * Pure module (no Three.js): it can be tested in Node.
 */

/**
 * @typedef {object} PatternMeasures
 * @property {number} pigmented    share of the record above the threshold
 * @property {number} lines        pigmented stretches crossing the margin, per row
 * @property {number} lineWidth    mean width of a pigmented stretch along the margin (cells)
 * @property {number} switchOns    times a cell becomes pigmented, per cell and per 100 rows
 * @property {number} wavelength   wavelength of the strongest periodicity along the margin (cells)
 * @property {number} centroid     wavelength at the centre of mass of the power spectrum (cells)
 * @property {number} speed        typical speed of the pigmented fronts along the margin
 *   (cells per row; 0 for stripes parallel to the growth lines' normal, large for waves)
 * @property {number} enclosed     median area of the unpigmented regions enclosed by
 *   pigment (cells × rows; the white triangles of Oliva), 0 if none
 */

/**
 * @param {ArrayLike<number>} v  the record, row by row (rows × cols)
 * @param {number} rows
 * @param {number} cols
 * @param {{ threshold?: number, from?: number }} [opts]  threshold: pigment above it
 *   (0.5 by default); from: the first row measured (a quarter of the record by default)
 * @returns {PatternMeasures}
 */
export function measurePattern(v, rows, cols, { threshold = 0.5, from = Math.floor(rows / 4) } = {}) {
  const n = rows - from;
  const on = (r, k) => v[r * cols + k] > threshold;

  // Share, stretches across the margin and their width, switch-ons in time
  let pigmented = 0,
    stretches = 0,
    switchOns = 0;
  for (let r = from; r < rows; r++)
    for (let k = 0; k < cols; k++) {
      if (!on(r, k)) continue;
      pigmented++;
      if (!on(r, (k + cols - 1) % cols)) stretches++;
      if (r > from && !on(r - 1, k)) switchOns++;
    }
  // A row pigmented all along has one stretch, with no start
  for (let r = from; r < rows; r++) {
    let all = true;
    for (let k = 0; k < cols && all; k++) all = on(r, k);
    if (all) stretches++;
  }

  // Power spectrum along the margin, averaged over the rows (periodic margin)
  const half = Math.floor(cols / 2);
  const power = new Float64Array(half + 1);
  const cos = Float64Array.from({ length: cols }, (_, j) => Math.cos((2 * Math.PI * j) / cols));
  const sin = Float64Array.from({ length: cols }, (_, j) => Math.sin((2 * Math.PI * j) / cols));
  const row = new Float64Array(cols);
  for (let r = from; r < rows; r++) {
    let mean = 0;
    for (let k = 0; k < cols; k++) mean += v[r * cols + k] / cols;
    for (let k = 0; k < cols; k++) row[k] = v[r * cols + k] - mean;
    for (let f = 1; f <= half; f++) {
      let re = 0,
        im = 0;
      for (let k = 0; k < cols; k++) {
        const j = (f * k) % cols;
        re += row[k] * cos[j];
        im += row[k] * sin[j];
      }
      power[f] += re * re + im * im;
    }
  }
  let peak = 1,
    total = 0,
    moment = 0;
  for (let f = 1; f <= half; f++) {
    if (power[f] > power[peak]) peak = f;
    total += power[f];
    moment += f * power[f];
  }

  // Speed of the fronts: for a front moving along the margin, a(x, t) = g(x − ct),
  // ∂a/∂t = −c ∂a/∂x. The median of |∂a/∂t| / |∂a/∂x| where the front is steep.
  const ratios = [];
  const weights = [];
  for (let r = Math.max(from, 1); r < rows - 1; r++)
    for (let k = 0; k < cols; k++) {
      const gx = (v[r * cols + ((k + 1) % cols)] - v[r * cols + ((k + cols - 1) % cols)]) / 2;
      const gt = (v[(r + 1) * cols + k] - v[(r - 1) * cols + k]) / 2;
      const m = Math.hypot(gx, gt);
      if (m < 1e-6) continue;
      ratios.push(Math.abs(gx) > 1e-9 ? Math.min(1e3, Math.abs(gt / gx)) : 1e3);
      weights.push(m);
    }

  return {
    pigmented: pigmented / (n * cols),
    lines: stretches / n,
    lineWidth: stretches ? pigmented / stretches : 0,
    switchOns: (100 * switchOns) / (cols * Math.max(1, n - 1)),
    wavelength: total > 0 ? cols / peak : 0,
    centroid: total > 0 ? cols / (moment / total) : 0,
    speed: weightedMedian(ratios, weights),
    enclosed: enclosedArea(v, rows, cols, threshold, from),
  };
}

/** Median of values with weights (0 if there are none). */
function weightedMedian(values, weights) {
  if (!values.length) return 0;
  const order = values.map((_, i) => i).sort((i, j) => values[i] - values[j]);
  const half = weights.reduce((s, w) => s + w, 0) / 2;
  let acc = 0;
  for (const i of order) {
    acc += weights[i];
    if (acc >= half) return values[i];
  }
  return values[order[order.length - 1]];
}

/**
 * Median area of the unpigmented regions that pigment encloses: connected (4
 * neighbours, periodic along the margin) and touching neither the first nor the last
 * row measured.
 */
function enclosedArea(v, rows, cols, threshold, from) {
  const seen = new Uint8Array(rows * cols);
  const areas = [];
  const stack = [];
  for (let r0 = from; r0 < rows; r0++)
    for (let k0 = 0; k0 < cols; k0++) {
      const i0 = r0 * cols + k0;
      if (seen[i0] || v[i0] > threshold) continue;
      seen[i0] = 1;
      stack.push(i0);
      let area = 0,
        open = false;
      while (stack.length) {
        const i = stack.pop();
        area++;
        const r = Math.floor(i / cols),
          k = i % cols;
        if (r === from || r === rows - 1) open = true;
        for (const j of [
          r > from ? i - cols : -1,
          r < rows - 1 ? i + cols : -1,
          r * cols + ((k + 1) % cols),
          r * cols + ((k + cols - 1) % cols),
        ]) {
          if (j < 0 || seen[j] || v[j] > threshold) continue;
          seen[j] = 1;
          stack.push(j);
        }
      }
      if (!open) areas.push(area);
    }
  if (!areas.length) return 0;
  areas.sort((a, b) => a - b);
  return areas[Math.floor(areas.length / 2)];
}
