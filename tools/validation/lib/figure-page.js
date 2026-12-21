// Draws the figures of the method of docs/VALIDATION.md in a browser page, from the
// data of method-figures.mjs (window.DATA): the scans as dense samples of their
// surface, the points of the measurement and the fitted model. Loaded as a classic
// script; window.drawFigure(name) draws one figure in #out.
const C = {
  ink: '#191919',
  ink2: '#666666',
  blue: '#257de0',
  orange: '#f47230',
  red: '#c0392b',
  grey: '#9a9a9a',
  ramp: ['#9dc8f7', '#6aabf1', '#338ced', '#2370cd', '#1757ac', '#0e3d7e'],
};
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit3 = (a) => a.map((x) => x / Math.hypot(...a));

/** A view: towards-viewer direction d and screen up, from the frame of the fit. */
function makeView(D, { along = 0, elev = 0, az = 0, apexUp = false, roll = 0 }) {
  const e = D.fit.axis,
    { e1, e2 } = D.fit.frame;
  let up0, d;
  if (apexUp) {
    // Which way the shell lies from the apex along the axis
    let s = 0;
    for (let i = 0; i < D.points.length / 3; i++)
      s += dot3([D.points[3 * i] - D.fit.apex[0], D.points[3 * i + 1] - D.fit.apex[1], D.points[3 * i + 2] - D.fit.apex[2]], e);
    const upAxis = s > 0 ? e.map((x) => -x) : e;
    const horiz = e1.map((x, k) => Math.cos(az) * x + Math.sin(az) * e2[k]);
    d = unit3(horiz.map((x, k) => Math.cos(elev) * x + Math.sin(elev) * upAxis[k]));
    up0 = upAxis;
  } else {
    // Planispiral: looking along the axis, tilted by `along`
    const side = e1.map((x, k) => Math.cos(az) * x + Math.sin(az) * e2[k]);
    d = unit3(e.map((x, k) => Math.cos(along) * x + Math.sin(along) * side[k]));
    const o = e2.map((x, k) => Math.cos(roll) * x - Math.sin(roll) * e1[k]);
    up0 = o;
  }
  const right = unit3(cross3(up0, d));
  const up = cross3(d, right);
  return { d, right, up };
}

/** Projects 3D points (flat array) with a view; returns [x, y, depth] arrays. */
function project(P, view) {
  const n = P.length / 3;
  const x = new Float64Array(n),
    y = new Float64Array(n),
    z = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const p = [P[3 * i], P[3 * i + 1], P[3 * i + 2]];
    x[i] = dot3(p, view.right);
    y[i] = dot3(p, view.up);
    z[i] = dot3(p, view.d);
  }
  return { x, y, z };
}

/** A canvas of CSS size w × h, drawn at three times that resolution. */
function canvas(parent, w, h) {
  const c = document.createElement('canvas');
  const s = 3;
  c.width = w * s;
  c.height = h * s;
  c.style.width = w + 'px';
  c.style.height = h + 'px';
  parent.appendChild(c);
  const ctx = c.getContext('2d');
  ctx.scale(s, s);
  return ctx;
}
/** Scale and offset that fit the points (xs, ys) in a w × h box. */
function fitBox(xs, ys, w, h, pad = 12) {
  let x0 = Infinity,
    x1 = -Infinity,
    y0 = Infinity,
    y1 = -Infinity;
  for (let i = 0; i < xs.length; i++) {
    x0 = Math.min(x0, xs[i]);
    x1 = Math.max(x1, xs[i]);
    y0 = Math.min(y0, ys[i]);
    y1 = Math.max(y1, ys[i]);
  }
  const s = Math.min((w - 2 * pad) / (x1 - x0), (h - 2 * pad) / (y1 - y0));
  const ox = (w - s * (x1 - x0)) / 2 - s * x0,
    oy = (h - s * (y1 - y0)) / 2 + s * y1;
  return { X: (v) => ox + s * v, Y: (v) => oy - s * v, s };
}

/** Points drawn back to front; color(i) gives the fill, or nothing to leave a point out. */
function cloud(ctx, pr, T, { radius = 1, color, order }) {
  const n = pr.x.length;
  const idx = order ?? Array.from({ length: n }, (_, i) => i).sort((a, b) => pr.z[a] - pr.z[b]);
  for (const i of idx) {
    const c = color(i);
    if (!c) continue;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(T.X(pr.x[i]), T.Y(pr.y[i]), radius, 0, 2 * Math.PI);
    ctx.fill();
  }
}

/** Which points of a sample are on the side of the surface facing the viewer: a depth
 * buffer of the dense sample of the scan, and a tolerance of 1.5 % of the size. */
function visibleMask(D, view, T, w, h, pts) {
  const dpr = project(D.dense.points, view);
  const zb = new Float64Array(w * h).fill(-Infinity);
  for (let i = 0; i < dpr.x.length; i++) {
    const X = T.X(dpr.x[i]),
      Y = T.Y(dpr.y[i]);
    for (let a = Math.floor(X - 1.5); a <= X + 1.5; a++)
      for (let b = Math.floor(Y - 1.5); b <= Y + 1.5; b++) {
        if (a < 0 || b < 0 || a >= w || b >= h) continue;
        const k = b * w + a;
        if (dpr.z[i] > zb[k]) zb[k] = dpr.z[i];
      }
  }
  const pr = project(pts, view);
  const tol = 0.015 * D.size;
  return Array.from(pr.x, (_, i) => {
    const a = Math.round(T.X(pr.x[i])),
      b = Math.round(T.Y(pr.y[i]));
    if (a < 0 || b < 0 || a >= w || b >= h) return true;
    return pr.z[i] >= zb[b * w + a] - tol;
  });
}

/** Grey level of a point from its normal (two-sided Lambert, light from upper left front). */
function shadeOf(N, i, view) {
  const L = unit3(view.d.map((x, k) => 0.6 * x + 0.55 * view.up[k] - 0.55 * view.right[k]));
  const nn = [N[3 * i], N[3 * i + 1], N[3 * i + 2]];
  const l = Math.abs(dot3(nn, L));
  return 0.25 + 0.75 * l;
}
const greyRGB = (v, base = [255, 255, 255]) => `rgb(${base.map((c) => Math.round(c * v)).join(',')})`;

function rampColor(t) {
  const r = C.ramp;
  const u = Math.max(0, Math.min(1, t)) * (r.length - 1);
  const i = Math.min(r.length - 2, Math.floor(u));
  const a = hex(r[i]),
    b = hex(r[i + 1]),
    f = u - i;
  return `rgb(${a.map((v, k) => Math.round(v + f * (b[k] - v))).join(',')})`;
}
const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));

function arrow(ctx, x0, y0, x1, y1, color, width = 1.2, head = 4) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  const a = Math.atan2(y1 - y0, x1 - x0);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - head * Math.cos(a - 0.45), y1 - head * Math.sin(a - 0.45));
  ctx.lineTo(x1 - head * Math.cos(a + 0.45), y1 - head * Math.sin(a + 0.45));
  ctx.closePath();
  ctx.fill();
}

function panel(root, letter, title, w, h) {
  const div = document.createElement('div');
  div.className = 'panel';
  div.style.width = w + 'px';
  div.innerHTML = `<div class="ttl"><b>${letter}</b> ${title}</div>`;
  root.appendChild(div);
  const ctx = canvas(div, w, h);
  return { div, ctx };
}
function note(div, html) {
  const p = document.createElement('div');
  p.className = 'note';
  p.innerHTML = html;
  div.appendChild(p);
}

// --- Panels --------------------------------------------------------------------

/** The scan, faint, under the coloured points. */
function underlay(ctx, D, view, T) {
  const pr = project(D.dense.points, view);
  cloud(ctx, pr, T, { radius: 0.9, color: (i) => greyRGB(0.86 + 0.12 * shadeOf(D.dense.normals, i, view), [238, 238, 238]) });
}

/** The scan: a dense sample of its surface, shaded. */
function panelScan(root, D, view, letter, w, h, title = 'The scan') {
  const { div, ctx } = panel(root, letter, title, w, h);
  const pr = project(D.dense.points, view);
  const T = fitBox(pr.x, pr.y, w, h);
  cloud(ctx, pr, T, { radius: 0.9, color: (i) => greyRGB(shadeOf(D.dense.normals, i, view), [235, 228, 215]) });
  return { div, T };
}

/** The 6 000 points, the motion that fits them, and Tukey's weights. */
function panelMotion(root, D, view, letter, w, h, T0) {
  const { div, ctx } = panel(root, letter, 'Spiral motion: axis, apex, W', w, h);
  const pr = project(D.points, view);
  const dpr = project(D.dense.points, view);
  const T = T0 ?? fitBox(dpr.x, dpr.y, w, h);
  underlay(ctx, D, view, T);
  const vis = visibleMask(D, view, T, w, h, D.points);
  cloud(ctx, pr, T, { radius: 1.5, color: (i) => vis[i] && (D.weight[i] > 0 ? C.blue : C.orange) });
  // Axis through the apex
  const a = D.fit.apex,
    e = D.fit.axis;
  const L = D.size * 0.75;
  const pa = project([a[0] - L * e[0], a[1] - L * e[1], a[2] - L * e[2], a[0] + L * e[0], a[1] + L * e[1], a[2] + L * e[2], ...a], view);
  ctx.save();
  ctx.setLineDash([5, 3]);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(T.X(pa.x[0]), T.Y(pa.y[0]));
  ctx.lineTo(T.X(pa.x[1]), T.Y(pa.y[1]));
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.arc(T.X(pa.x[2]), T.Y(pa.y[2]), 3.2, 0, 2 * Math.PI);
  ctx.fill();
  // Velocity of the motion at a few points facing the viewer (tangent to the surface)
  // one per cell of 48 px, among visible points that follow the motion well
  const cells = new Map();
  for (let i = 0; i < D.points.length / 3; i++) {
    if (!vis[i] || D.weight[i] < 0.8) continue;
    const key = Math.floor(T.X(pr.x[i]) / 48) + ',' + Math.floor(T.Y(pr.y[i]) / 48);
    const off = Math.hypot((T.X(pr.x[i]) % 48) - 24, (T.Y(pr.y[i]) % 48) - 24);
    if (!cells.has(key) || off < cells.get(key).off) cells.set(key, { i, off });
  }
  const pick = [...cells.values()].map((c) => c.i);
  for (const i of pick) {
    const v = [D.vel[3 * i], D.vel[3 * i + 1], D.vel[3 * i + 2]];
    const len = Math.hypot(...v);
    const k = (0.07 * D.size) / len;
    const q = project(
      [
        D.points[3 * i],
        D.points[3 * i + 1],
        D.points[3 * i + 2],
        D.points[3 * i] + k * v[0],
        D.points[3 * i + 1] + k * v[1],
        D.points[3 * i + 2] + k * v[2],
      ],
      view,
    );
    if (Math.hypot(T.X(q.x[1]) - T.X(q.x[0]), T.Y(q.y[1]) - T.Y(q.y[0])) < 6) continue;
    arrow(ctx, T.X(q.x[0]), T.Y(q.y[0]), T.X(q.x[1]), T.Y(q.y[1]), C.ink, 1.1, 4);
  }
  return { div, T };
}

/** Every point taken to one half-plane, with the fitted whorls. */
function panelSection(root, D, letter, w, h) {
  const { div, ctx } = panel(root, letter, 'All points in one half-plane', w, h);
  const { r, h: hh } = D.section;
  const E = D.fit.ellipse;
  // Apex up: the larger whorls below it
  const sorted = [...hh].sort((a, b) => a - b);
  const sgn = sorted[Math.floor(sorted.length / 2)] > 0 ? -1 : 1;
  const xs = [],
    ys = [];
  for (let i = 0; i < r.length; i++) (xs.push(r[i]), ys.push(sgn * hh[i]));
  const T = fitBox([...xs, 0, E.R + E.A], [...ys, sgn * (E.H + E.B), sgn * (E.H - E.B)], w, h, 18);
  // Axis
  ctx.save();
  ctx.setLineDash([5, 3]);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(T.X(0), 4);
  ctx.lineTo(T.X(0), h - 4);
  ctx.stroke();
  ctx.restore();
  for (let i = 0; i < xs.length; i++) {
    ctx.fillStyle = 'rgba(110,110,110,0.55)';
    ctx.beginPath();
    ctx.arc(T.X(xs[i]), T.Y(ys[i]), 0.9, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 1.6;
  for (let k = 0; k >= -12; k--) {
    const s = D.fit.W ** k;
    if (E.A * s * T.s < 1.5) break;
    ctx.beginPath();
    ctx.ellipse(T.X(E.R * s), T.Y(sgn * E.H * s), E.A * s * T.s, E.B * s * T.s, 0, 0, 2 * Math.PI);
    ctx.stroke();
  }
  return { div, T, ctx };
}

/** Raup's shell aligned on the scan: distance of each scan point to it. */
function panelDistance(root, D, view, letter, w, h, T0, max = 0.04) {
  const { div, ctx } = panel(root, letter, 'Raup’s shell against the scan', w, h);
  const pr = project(D.points, view);
  const dpr = project(D.dense.points, view);
  const T = T0 ?? fitBox(dpr.x, dpr.y, w, h);
  underlay(ctx, D, view, T);
  const vis = visibleMask(D, view, T, w, h, D.points);
  cloud(ctx, pr, T, { radius: 1.5, color: (i) => vis[i] && rampColor(D.dist[i] / max) });
  // Colour bar
  const bx = w - 112,
    by = h - 16;
  for (let k = 0; k < 90; k++) {
    ctx.fillStyle = rampColor(k / 89);
    ctx.fillRect(bx + k, by, 1.2, 7);
  }
  ctx.fillStyle = C.ink2;
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('0', bx, by - 3);
  ctx.fillText(`≥ ${Math.round(max * 100)} % of size`, bx + 70, by - 3);
  return { div, T };
}

/** The 24 sectors of azimuth, alternately in the two halves. */
function panelSectors(root, D, view, letter, w, h, T0) {
  const { div, ctx } = panel(root, letter, '24 sectors of azimuth, two halves', w, h);
  const pr = project(D.points, view);
  const dpr = project(D.dense.points, view);
  const T = T0 ?? fitBox(dpr.x, dpr.y, w, h);
  underlay(ctx, D, view, T);
  const vis = visibleMask(D, view, T, w, h, D.points);
  cloud(ctx, pr, T, { radius: 1.5, color: (i) => vis[i] && (D.sector[i] % 2 ? C.orange : C.blue) });
  return { div, T };
}

/** Bootstrap values of W, the whole fit, the halves. */
function panelBoot(root, D, letter, w, h) {
  const { div, ctx } = panel(root, letter, 'W: 40 resamples of sectors', w, h);
  const vals = D.boot.runs.map((b) => b.W).sort((a, b) => a - b);
  const q = (p) => {
    const u = p * (vals.length - 1),
      i = Math.floor(u);
    return vals[i] + (u - i) * ((vals[i + 1] ?? vals[i]) - vals[i]);
  };
  const lo = Math.min(...vals, ...D.boot.halves.map((x) => x.W), D.fit.W),
    hi = Math.max(...vals, ...D.boot.halves.map((x) => x.W), D.fit.W);
  const pad = (hi - lo) * 0.12;
  const X = (v) => 30 + ((v - lo + pad) / (hi - lo + 2 * pad)) * (w - 60);
  const y0 = h * 0.55;
  ctx.font = '11px sans-serif';
  ctx.fillStyle = C.ink2;
  // Axis
  ctx.strokeStyle = '#bbb';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(30, h - 30);
  ctx.lineTo(w - 30, h - 30);
  ctx.stroke();
  const step = niceStep((hi - lo + 2 * pad) / 4);
  ctx.textAlign = 'center';
  for (let v = Math.ceil((lo - pad) / step) * step; v <= hi + pad; v += step) {
    ctx.beginPath();
    ctx.moveTo(X(v), h - 30);
    ctx.lineTo(X(v), h - 26);
    ctx.stroke();
    ctx.fillText(v.toFixed(2), X(v), h - 14);
  }
  // Dots, stacked where they overlap
  const placed = [];
  for (const v of vals) {
    let row = 0;
    while (placed.some((p) => p.row === row && Math.abs(p.x - X(v)) < 8.5)) row++;
    placed.push({ x: X(v), row });
    ctx.fillStyle = C.blue;
    ctx.beginPath();
    ctx.arc(X(v), y0 - row * 8.5, 3.6, 0, 2 * Math.PI);
    ctx.fill();
  }
  // 95 % interval
  const [a, b] = [q(0.025), q(0.975)];
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  const yi = y0 + 16;
  ctx.beginPath();
  ctx.moveTo(X(a), yi);
  ctx.lineTo(X(b), yi);
  ctx.moveTo(X(a), yi - 4);
  ctx.lineTo(X(a), yi + 4);
  ctx.moveTo(X(b), yi - 4);
  ctx.lineTo(X(b), yi + 4);
  ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'left';
  ctx.fillText(`95 % interval ${a.toFixed(2)}–${b.toFixed(2)}`, X(b) + 6 > w - 140 ? X(a) : X(b) + 6, yi + (X(b) + 6 > w - 140 ? 16 : 4));
  // Whole shell and halves
  const yw = y0 + 44;
  ctx.fillStyle = C.red;
  diamond(ctx, X(D.fit.W), yw, 5);
  ctx.fillStyle = C.orange;
  for (const hv of D.boot.halves) {
    ctx.beginPath();
    ctx.rect(X(hv.W) - 3.5, yw - 3.5, 7, 7);
    ctx.fill();
  }
  note(
    div,
    `<span style="color:${C.blue}">●</span> resample &nbsp; <span style="color:${C.red}">◆</span> whole shell (${D.fit.W.toFixed(2)}) &nbsp; <span style="color:${C.orange}">■</span> two halves (${D.boot.halves.map((x) => x.W.toFixed(2)).join(', ')})`,
  );
  return { div };
}
function diamond(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r, y);
  ctx.closePath();
  ctx.fill();
}
function niceStep(raw) {
  const p = 10 ** Math.floor(Math.log10(raw));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= raw) return m * p;
  return 10 * p;
}

/** The venter: points near the median plane and the logarithmic spiral of the outer edge. */
function panelVenter(root, D, letter, w, h, { mirror = false } = {}) {
  const { div, ctx } = panel(root, letter, 'Second method: the venter is a logarithmic spiral', w, h);
  const V = D.venter;
  const sx = mirror ? -1 : 1;
  const xs = V.P.map((p) => sx * (p[0] - V.cx)),
    ys = V.P.map((p) => p[1] - V.cy);
  const T = fitBox([...xs, 0], [...ys, 0], w, h, 16);
  for (let i = 0; i < xs.length; i++) {
    ctx.fillStyle = 'rgba(110,110,110,0.6)';
    ctx.beginPath();
    ctx.arc(T.X(xs[i]), T.Y(ys[i]), 0.8, 0, 2 * Math.PI);
    ctx.fill();
  }
  // Envelope used by the fit (outermost point in each of 180 bins of angle)
  ctx.fillStyle = C.blue;
  for (let b = 0; b < V.bins; b++) {
    if (!(V.rmax[b] > 0)) continue;
    const t = ((b + 0.5) / V.bins) * 2 * Math.PI;
    ctx.beginPath();
    ctx.arc(T.X(sx * V.rmax[b] * Math.cos(t)), T.Y(V.rmax[b] * Math.sin(t)), 1.8, 0, 2 * Math.PI);
    ctx.fill();
  }
  // Fitted spiral over the last whorl
  const pt = (j) => {
    const t = ((V.ap + V.dir * j + 0.5) / V.bins) * 2 * Math.PI;
    const r = Math.exp(V.a + (V.k * 2 * Math.PI * j) / V.bins);
    return [T.X(sx * r * Math.cos(t)), T.Y(r * Math.sin(t))];
  };
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let j = 1; j <= V.bins; j += 0.5) ctx.lineTo(...pt(j));
  ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.arc(T.X(0), T.Y(0), 2.5, 0, 2 * Math.PI);
  ctx.fill();
  return { div, T };
}

/** log r of the envelope against the angle turned: a straight line of slope ln W / 2π. */
function panelVenterLog(root, D, letter, w, h) {
  const { div, ctx } = panel(root, letter, 'Outer edge: log r against angle', w, h);
  const V = D.venter;
  const xs = [],
    ys = [];
  for (let j = 1; j <= V.bins; j++) {
    const b = (((V.ap + V.dir * j) % V.bins) + V.bins) % V.bins;
    if (V.rmax[b] > 0) (xs.push(360 * (j / V.bins)), ys.push(Math.log(V.rmax[b])));
  }
  const y0 = Math.min(...ys),
    y1 = Math.max(...ys);
  const L = 44,
    B = 34;
  const X = (v) => L + (v / 360) * (w - L - 14),
    Y = (v) => h - B - ((v - y0) / (y1 - y0 || 1)) * (h - B - 14);
  ctx.strokeStyle = '#bbb';
  ctx.lineWidth = 1;
  ctx.strokeRect(L, 8, w - L - 14, h - B - 8);
  ctx.fillStyle = C.ink2;
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'center';
  for (const v of [0, 90, 180, 270, 360]) ctx.fillText(`${v}°`, X(v), h - B + 14);
  ctx.fillText('angle along the last whorl (360° = aperture)', L + (w - L - 14) / 2, h - 4);
  ctx.save();
  ctx.translate(12, (h - B) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('ln r', 0, 0);
  ctx.restore();
  ctx.fillStyle = C.blue;
  xs.forEach((x, i) => {
    ctx.beginPath();
    ctx.arc(X(x), Y(ys[i]), 2, 0, 2 * Math.PI);
    ctx.fill();
  });
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(X(0), Y(V.a));
  ctx.lineTo(X(360), Y(V.a + V.k * 2 * Math.PI));
  ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'left';
  ctx.fillText(`slope ln W / 360°: W = ${V.W.toFixed(2)}`, L + 8, 24);
  return { div };
}

/** Raup's shell built with the measured values, aligned on the scan, in the same view. */
function panelModel(root, D, view, letter, w, h, T) {
  const { div, ctx } = panel(root, letter, 'Raup’s shell with the measured values', w, h);
  const P = D.modelMesh.positions,
    I = D.modelMesh.indices;
  const pr = project(P, view);
  const L = unit3(view.d.map((x, k) => 0.6 * x + 0.55 * view.up[k] - 0.55 * view.right[k]));
  const tris = [];
  for (let t = 0; t < I.length; t += 3) {
    const [a, b, c] = [I[t], I[t + 1], I[t + 2]];
    const u = [0, 1, 2].map((k) => P[3 * b + k] - P[3 * a + k]),
      v = [0, 1, 2].map((k) => P[3 * c + k] - P[3 * a + k]);
    const nrm = cross3(u, v),
      len = Math.hypot(...nrm);
    if (!(len > 0)) continue;
    tris.push({ a, b, c, z: (pr.z[a] + pr.z[b] + pr.z[c]) / 3, l: Math.abs(dot3(nrm, L)) / len });
  }
  tris.sort((p, q) => p.z - q.z);
  for (const t of tris) {
    const g = 0.3 + 0.7 * t.l;
    const col = `rgb(${Math.round(225 * g + 20)},${Math.round(150 * g + 10)},${Math.round(130 * g + 8)})`;
    ctx.fillStyle = col;
    ctx.strokeStyle = col;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(T.X(pr.x[t.a]), T.Y(pr.y[t.a]));
    ctx.lineTo(T.X(pr.x[t.b]), T.Y(pr.y[t.b]));
    ctx.lineTo(T.X(pr.x[t.c]), T.Y(pr.y[t.c]));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  return { div, T };
}

// --- Figures -------------------------------------------------------------------

const DACTY = 'dactylioceras-pri76785',
  TROCHUS = 'trochus-ffish';
// Views: the ammonite tilted from its axis, the snail from the side with the apex up
const VIEWS = { [DACTY]: { along: 0.35, az: 0.6 }, [TROCHUS]: { apexUp: true, elev: 0.3, az: 0.5 } };
const NAMES = {
  [DACTY]: '<i>Dactylioceras commune</i>, PRI 76785 (CC0): planispiral',
  [TROCHUS]: '<i>Trochus niloticus</i>, ffish.asia (CC0): trochospiral',
};

function figure() {
  document.getElementById('out')?.remove();
  const root = document.createElement('div');
  root.className = 'fig';
  root.id = 'out';
  document.body.appendChild(root);
  return root;
}
function row(root) {
  const r = document.createElement('div');
  r.className = 'row';
  root.appendChild(r);
  return r;
}
const values = (D) => `W ${D.fit.W.toFixed(2)}, D ${D.fit.D.toFixed(2)}, T ${D.fit.T.toFixed(2)}, S ${D.fit.S.toFixed(2)}`;

const FIGURES = {
  /** Steps 2, 3 and 6 on two shells. */
  method() {
    const root = figure();
    const W = 240,
      H = 240;
    let n = 0;
    const L = () => 'abcdefgh'[n++];
    for (const id of [DACTY, TROCHUS]) {
      const D = window.DATA[id];
      root.insertAdjacentHTML('beforeend', `<div class="rowlabel">${NAMES[id]} — ${values(D)}</div>`);
      const r = row(root);
      const v = makeView(D, VIEWS[id]);
      const a = panelScan(r, D, v, L(), W, H);
      panelMotion(r, D, v, L(), W, H, a.T);
      panelSection(r, D, L(), 230, H);
      panelDistance(r, D, v, L(), W, H, a.T);
    }
    root.insertAdjacentHTML(
      'beforeend',
      `<div class="legend">Spiral motion: <span style="color:${C.blue}">●</span> points that follow it &nbsp; <span style="color:${C.orange}">●</span> points left out by Tukey’s weights &nbsp; ● apex &nbsp; dashed: axis &nbsp; arrows: velocity of the motion, tangent to the surface. Half-plane: grey, the points with their turn and scaling undone; <span style="color:${C.red}">red</span>, the whorls of Raup’s ellipse fitted to them, each W times the previous one. Against the scan: distance from each point of the scan to Raup’s shell built with the measured values and aligned on it.</div>`,
    );
  },
  /** Step 4: sectors, resamples and halves. */
  uncertainty() {
    const root = figure();
    const r = row(root);
    let n = 0;
    const L = () => 'abcd'[n++];
    for (const [id, name] of [
      [DACTY, '<i>Dactylioceras</i>'],
      [TROCHUS, '<i>Trochus</i>'],
    ]) {
      const D = window.DATA[id];
      const p = panelSectors(r, D, makeView(D, {}), L(), 220, 220);
      p.div.querySelector('.ttl').innerHTML += ` (${name}, seen along the axis)`;
      panelBoot(r, D, L(), 290, 220);
    }
  },
  /** Step 5: W from the venter. */
  venter() {
    const D = window.DATA[DACTY];
    const root = figure();
    root.insertAdjacentHTML('beforeend', '<div class="rowlabel"><i>Dactylioceras commune</i>, PRI 76785 (CC0)</div>');
    const r = row(root);
    panelVenter(r, D, 'a', 300, 300);
    panelVenterLog(r, D, 'b', 320, 300);
    root.insertAdjacentHTML(
      'beforeend',
      `<div class="legend">a: grey, points of the scan within 1 % of its size of the median plane; <span style="color:${C.blue}">blue</span>, the outermost point in each of 180 angles about the centre; <span style="color:${C.red}">red</span>, the logarithmic spiral fitted to them over the last whorl. Surface motion: W ${D.fit.W.toFixed(2)}; venter: W ${D.venter.W.toFixed(2)}.</div>`,
    );
  },
  /** Step 6: the scan and Raup's shell side by side. */
  'scan-model'() {
    const root = figure();
    const r = row(root);
    const W = 230,
      H = 230;
    let n = 0;
    const L = () => 'abcdef'[n++];
    for (const id of [DACTY, TROCHUS]) {
      const D = window.DATA[id];
      const v = makeView(D, VIEWS[id]);
      const a = panelScan(r, D, v, L(), W, H);
      panelModel(r, D, v, L(), W, H, a.T);
      const d = panelDistance(r, D, v, L(), W, H, a.T);
      d.div.querySelector('.ttl').innerHTML = `<b>${'abcdef'[n - 1]}</b> Distance, RMS ${(100 * D.rms).toFixed(1)} % of size`;
    }
    root.insertAdjacentHTML(
      'beforeend',
      '<div class="legend"><i>Dactylioceras commune</i> PRI 76785 (CC0), a–c; <i>Trochus niloticus</i>, ffish.asia (CC0), d–f. b, e: Raup’s shell built by the app with the measured W, D, T and S, aligned on the scan by a similarity; c, f: distance from each point of the scan to it.</div>',
    );
  },
};

window.drawFigure = (name) => FIGURES[name]();
