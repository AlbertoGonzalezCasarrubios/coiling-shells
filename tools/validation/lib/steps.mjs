// Steps of the measurement of a scan shared by measure.mjs and method-figures.mjs:
// sectors of azimuth for the bootstrap, a subset measured again, and W from the
// venter of a planispiral shell.
import { fitRaupSurface, fitSpiralMotion } from '../../../js/model/inverse.js';
import { median, nelderMead } from '../../../js/model/numeric.js';

/** Sectors of azimuth of the bootstrap. */
export const SECTORS = 24;

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Indices of the points in each sector of azimuth about the axis. */
export function sectors(points, axis, apex) {
  const ref = Math.abs(axis[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const c = [axis[1] * ref[2] - axis[2] * ref[1], axis[2] * ref[0] - axis[0] * ref[2], axis[0] * ref[1] - axis[1] * ref[0]];
  const e1 = c.map((x) => x / Math.hypot(...c));
  const e2 = [axis[1] * e1[2] - axis[2] * e1[1], axis[2] * e1[0] - axis[0] * e1[2], axis[0] * e1[1] - axis[1] * e1[0]];
  const out = Array.from({ length: SECTORS }, () => []);
  for (let i = 0; i < points.length / 3; i++) {
    const q = [points[3 * i] - apex[0], points[3 * i + 1] - apex[1], points[3 * i + 2] - apex[2]];
    let t = Math.atan2(dot(q, e2), dot(q, e1));
    if (t < 0) t += 2 * Math.PI;
    out[Math.min(SECTORS - 1, Math.floor((t / (2 * Math.PI)) * SECTORS))].push(i);
  }
  return out;
}

/**
 * W, D, T and S of a subset of the points, with the same estimator as the whole
 * shell (spiral motion, then axis, apex and ellipse together), started from the
 * solution of the whole shell so that every resample is fitted the same way.
 */
export function remeasure(points, normals, ids, whole) {
  const motion = fitSpiralMotion(points, normals, ids, whole);
  const sub = new Float64Array(ids.length * 3);
  ids.forEach((i, j) => sub.set(points.subarray(3 * i, 3 * i + 3), 3 * j));
  const fit = fitRaupSurface(sub, motion, { start: whole.x, maxEval: 1500 });
  return { W: fit.W, D: fit.D, S: fit.S, T: fit.T };
}

/**
 * W of a planispiral shell from the outline of its median plane: the outer edge (the
 * venter of the last whorl) is a logarithmic spiral r = r₀ e^{kθ} over one whorl,
 * and W = e^{2πk}. The centre is fitted with it. Also returns what the figures of
 * method-figures.mjs draw: the centre (cx, cy) and the points (P) in the plane, the
 * outermost distance in each of `bins` angles (rmax), the bin of the aperture (ap),
 * the direction of growth (dir) and the line ln r = a + k θ.
 */
export function venterSpiral(points, normal, centre) {
  const ref = Math.abs(normal[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const c = [normal[1] * ref[2] - normal[2] * ref[1], normal[2] * ref[0] - normal[0] * ref[2], normal[0] * ref[1] - normal[1] * ref[0]];
  const e1 = c.map((x) => x / Math.hypot(...c));
  const e2 = [normal[1] * e1[2] - normal[2] * e1[1], normal[2] * e1[0] - normal[0] * e1[2], normal[0] * e1[1] - normal[1] * e1[0]];
  const n = points.length / 3;
  const P = Array.from({ length: n }, (_, i) => {
    const q = [points[3 * i] - centre[0], points[3 * i + 1] - centre[1], points[3 * i + 2] - centre[2]];
    return [dot(q, e1), dot(q, e2)];
  });
  const BINS = 180;
  const envelope = (cx, cy) => {
    const rmax = new Float64Array(BINS);
    for (const [x, y] of P) {
      let t = Math.atan2(y - cy, x - cx);
      if (t < 0) t += 2 * Math.PI;
      const b = Math.min(BINS - 1, Math.floor((t / (2 * Math.PI)) * BINS));
      rmax[b] = Math.max(rmax[b], Math.hypot(x - cx, y - cy));
    }
    return rmax;
  };
  const fit = (cx, cy) => {
    const rmax = envelope(cx, cy);
    const ap = rmax.indexOf(Math.max(...rmax));
    let best = null;
    for (const dir of [1, -1]) {
      // From just past the aperture, in the direction of growth, round to the aperture
      const xs = [],
        ys = [];
      for (let j = 1; j <= BINS; j++) {
        const b = (((ap + dir * j) % BINS) + BINS) % BINS;
        if (rmax[b] > 0) (xs.push((2 * Math.PI * j) / BINS), ys.push(Math.log(rmax[b])));
      }
      const mx = xs.reduce((a, b) => a + b, 0) / xs.length,
        my = ys.reduce((a, b) => a + b, 0) / ys.length;
      let sxy = 0,
        sxx = 0;
      xs.forEach((x, i) => ((sxy += (x - mx) * (ys[i] - my)), (sxx += (x - mx) ** 2)));
      const k = sxy / sxx;
      const res = ys.map((y, i) => Math.abs(y - my - k * (xs[i] - mx)));
      const cost = median(res);
      if (k > 0 && (!best || cost < best.cost)) best = { k, cost, a: my - k * mx, dir, ap, rmax };
    }
    return best ?? { k: 0, cost: 1e9 };
  };
  const scale = Math.max(...P.map(([x, y]) => Math.hypot(x, y)));
  const opt = nelderMead(([cx, cy]) => fit(cx * scale, cy * scale).cost, [0, 0], [0.05, 0.05], { maxEval: 400 });
  const [cx, cy] = [opt.x[0] * scale, opt.x[1] * scale];
  const { k, cost, ...line } = fit(cx, cy);
  return { W: Math.exp(2 * Math.PI * k), residual: cost, k, ...line, cx, cy, P, bins: BINS };
}
