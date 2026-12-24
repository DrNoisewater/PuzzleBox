// Cuts a rectangle into interlocking pieces and builds one merged 3D mesh for all of them.
// World unit: one piece is about 1 x 1. The board is centred on (0,0), y points up.
import * as THREE from 'three';

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gridFor(n, aspect) {
  const c = Math.max(2, Math.round(Math.sqrt(n * aspect)));
  return [c, Math.max(2, Math.round(n / c))];
}

export const THICK = 0.17;

export function makeCut(cols, rows, aspect, seed, wrap, seg0) {   // wrap: the left and right edges meet, as on a tower
  const R = rng(seed), n = cols * rows;
  const cell = aspect * rows / cols;           // width / height of one cell
  const cw = Math.sqrt(cell), ch = 1 / cw, BW = cols * cw, BH = rows * ch;
  const seg = seg0 || (n <= 60 ? 12 : n <= 130 ? 9 : n <= 200 ? 7 : 5);
  const V = [];
  for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
    const edgeX = c === 0 || c === cols, edgeY = r === 0 || r === rows;
    V.push([c * cw - BW / 2 + (edgeX ? 0 : (R() - .5) * .1 * cw), r * ch - BH / 2 + (edgeY ? 0 : (R() - .5) * .1 * ch)]);
  }
  if (wrap) for (let r = 0; r <= rows; r++) { const a = V[r * (cols + 1)], y = r === 0 || r === rows ? 0 : (R() - .5) * .1 * ch; a[1] += y; V[r * (cols + 1) + cols] = [a[0] + BW, a[1]]; }
  const vert = (c, r) => V[r * (cols + 1) + c];
  const J = () => (R() - .5) * .075;

  // a knob edge from A to B; the last point is left out
  function edge(A, B, flat) {
    if (flat) return { pts: [A], sign: 0 };
    const sign = R() < .5 ? 1 : -1, t = .098 + (R() - .5) * .014;
    const a = J(), b = J(), c = J() * .7, d = J(), e = J();
    const dx = B[0] - A[0], dy = B[1] - A[1];
    const P = (l, w) => [A[0] + dx * l - dy * w * sign, A[1] + dy * l + dx * w * sign];
    const K = [[0, 0], [.2, a], [.5 + b + d, -t + c], [.5 - t + b, t + c],
      [.5 - 2 * t + b - d, 3 * t + c], [.5 + 2 * t + b - d, 3 * t + c], [.5 + t + b, t + c],
      [.5 + b + d, -t + c], [.8, e], [1, 0]].map(k => P(k[0], k[1]));
    const pts = [];
    for (const [i, m] of [[0, seg], [3, Math.round(seg * 1.7)], [6, seg]]) {
      const [p, q, r, s] = [K[i], K[i + 1], K[i + 2], K[i + 3]];
      for (let k = 0; k < m; k++) {
        const u = k / m, v = 1 - u, w0 = v * v * v, w1 = 3 * v * v * u, w2 = 3 * v * u * u, w3 = u * u * u;
        pts.push([p[0] * w0 + q[0] * w1 + r[0] * w2 + s[0] * w3, p[1] * w0 + q[1] * w1 + r[1] * w2 + s[1] * w3]);
      }
    }
    return { pts, sign };
  }
  const hE = [], vE = [];
  for (let r = 0; r <= rows; r++) for (let c = 0; c < cols; c++) hE.push(edge(vert(c, r), vert(c + 1, r), r === 0 || r === rows));
  for (let r = 0; r < rows; r++) for (let c = 0; c <= cols; c++) { const L = wrap && c === cols && vE[r * (cols + 1)]; vE.push(L ? { pts: L.pts.map(p => [p[0] + BW, p[1]]), sign: L.sign } : edge(vert(c, r), vert(c, r + 1), !wrap && (c === 0 || c === cols))); }
  const rev = (e, B) => [B, ...e.pts.slice(1).reverse()];

  const pieces = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const b = hE[r * cols + c], t = hE[(r + 1) * cols + c], l = vE[r * (cols + 1) + c], rt = vE[r * (cols + 1) + c + 1];
    const x = (c + .5) * cw - BW / 2, y = (r + .5) * ch - BH / 2;
    const out = [...b.pts, ...rt.pts, ...rev(t, vert(c + 1, r + 1)), ...rev(l, vert(c, r + 1))].map(p => [p[0] - x, p[1] - y]);
    // which sides stick out: bottom, right, top, left
    const tabs = [-b.sign, -rt.sign, t.sign, l.sign];
    const nb = [];
    if (c > 0) nb.push(r * cols + c - 1); if (c < cols - 1) nb.push(r * cols + c + 1);
    if (r > 0) nb.push((r - 1) * cols + c); if (r < rows - 1) nb.push((r + 1) * cols + c);
    if (wrap && cols > 2) { if (c === 0) nb.push(r * cols + cols - 1); if (c === cols - 1) nb.push(r * cols); }
    pieces.push({ x, y, c, r, out, tabs, nb, flat: (r === 0) + (r === rows - 1) + (c === 0) + (c === cols - 1) });
  }
  return { cols, rows, n, cw, ch, BW, BH, pieces, hE, vE, seed };
}

// Offset an outline inwards by d (outline runs counter-clockwise).
export function normals(o) {
  const n = o.length, N = new Array(n);
  for (let i = 0; i < n; i++) {
    const a = o[(i + n - 1) % n], b = o[i], c = o[(i + 1) % n];
    let x1 = b[1] - a[1], y1 = a[0] - b[0], x2 = c[1] - b[1], y2 = b[0] - c[0];
    const l1 = Math.hypot(x1, y1) || 1, l2 = Math.hypot(x2, y2) || 1;
    x1 /= l1; y1 /= l1; x2 /= l2; y2 /= l2;
    let x = x1 + x2, y = y1 + y2; const l = Math.hypot(x, y) || 1; x /= l; y /= l;
    const m = Math.min(1.5, 1 / Math.max(.35, x * x1 + y * y1));
    N[i] = [x, y, m];
  }
  return N;
}

export function buildGeometry(cut) {
  const bevel = .036, gap = .0045, rim = .085, H = THICK;
  // ring: [inset, z, normal-out, normal-up, cardboard?, rim glow]
  const rings = [
    [gap, 0, 1, 0, 1, .6], [gap, H - bevel, 1, 0, 1, .8],
    [gap, H - bevel, .92, .39, 0, 1], [gap + bevel * .3, H - bevel * .3, .7, .71, 0, 1], [gap + bevel, H, .12, .99, 0, .85],
    [gap + bevel + .012, H, 0, 1, 0, .74], [rim, H, 0, 1, 0, 0]];
  if (cut.n > 200) rings.splice(3, 1);                  // small pieces: one step fewer on the rounded edge
  const strips = cut.n > 200 ? [[0, 1], [2, 3], [3, 4], [4, 5]] : [[0, 1], [2, 3], [3, 4], [4, 5], [5, 6]];
  let nv = 0, ni = 0;
  for (const p of cut.pieces) { const k = p.out.length; nv += k * rings.length; ni += k * strips.length * 6 + (k - 2) * 3; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), info = new Float32Array(nv * 4);
  const idx = new Uint32Array(ni);
  let v = 0, q = 0;
  cut.pieces.forEach((p, id) => {
    const o = p.out, k = o.length, N = normals(o), base = v;
    const arc = [0]; for (let i = 1; i < k; i++) arc.push(arc[i - 1] + Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1]));
    const L = arc[k - 1] + Math.hypot(o[0][0] - o[k - 1][0], o[0][1] - o[k - 1][1]);
    // find an inner outline that fills cleanly; a wide inset can pinch shut at a narrow knob
    let tri, inner = rim;
    for (const d of [rim, .07, .058, .05]) {
      const ring = o.map((q, i) => new THREE.Vector2(q[0] - N[i][0] * d * N[i][2], q[1] - N[i][1] * d * N[i][2])); inner = d;
      tri = THREE.ShapeUtils.triangulateShape(ring, []); if (tri.length < k - 2) continue;
      let a = 0; for (const [x, y, z] of tri) a += Math.abs((ring[y].x - ring[x].x) * (ring[z].y - ring[x].y) - (ring[z].x - ring[x].x) * (ring[y].y - ring[x].y)) / 2;
      if (Math.abs(a - Math.abs(THREE.ShapeUtils.area(ring))) < .002) break;
    }
    rings.forEach(([dd, z, no, nu, side, rimv], ri) => {
      const d = ri === rings.length - 1 ? inner : dd;
      for (let i = 0; i < k; i++, v++) {
        const [nx, ny, m] = N[i], x = o[i][0] - nx * d * m, y = o[i][1] - ny * d * m;
                pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z;
        nor[v * 3] = nx * no; nor[v * 3 + 1] = ny * no; nor[v * 3 + 2] = nu;
        uv[v * 2] = (p.x + x + cut.BW / 2) / cut.BW; uv[v * 2 + 1] = (p.y + y + cut.BH / 2) / cut.BH;
        info[v * 4] = id; info[v * 4 + 1] = side; info[v * 4 + 2] = rimv; info[v * 4 + 3] = arc[i] / L;
      }
    });
    for (const [a, b] of strips) for (let i = 0; i < k; i++) {
      const j = (i + 1) % k, A = base + a * k, B = base + b * k;
      idx[q++] = A + i; idx[q++] = A + j; idx[q++] = B + j; idx[q++] = A + i; idx[q++] = B + j; idx[q++] = B + i;
    }
    const top = base + (rings.length - 1) * k;
    for (const t of tri) { idx[q++] = top + t[0]; idx[q++] = top + t[1]; idx[q++] = top + t[2]; }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('aUv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('aInfo', new THREE.BufferAttribute(info, 4));
  g.setIndex(new THREE.BufferAttribute(q === ni ? idx : idx.slice(0, q), 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  return g;
}

export function inside(out, x, y) {
  let c = false;
  for (let i = 0, j = out.length - 1; i < out.length; j = i++) {
    const a = out[i], b = out[j];
    if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
}

// Draw the cut lines on a 2D canvas (setup preview).
export function strokeCut(ctx, cut, w, h) {
  const sx = w / cut.BW, sy = h / cut.BH, X = p => (p[0] + cut.BW / 2) * sx, Y = p => h - (p[1] + cut.BH / 2) * sy;
  ctx.beginPath();
  const line = (e, end) => { if (!e.sign) return; e.pts.forEach((p, i) => i ? ctx.lineTo(X(p), Y(p)) : ctx.moveTo(X(p), Y(p))); ctx.lineTo(X(end), Y(end)); };
  const { cols, rows, hE, vE } = cut;
  for (let r = 1; r < rows; r++) for (let c = 0; c < cols; c++) line(hE[r * cols + c], c < cols - 1 ? hE[r * cols + c + 1].pts[0] : vE[Math.min(r, rows - 1) * (cols + 1) + cols].pts[0]);
  for (let r = 0; r < rows; r++) for (let c = 1; c < cols; c++) line(vE[r * (cols + 1) + c], r < rows - 1 ? vE[(r + 1) * (cols + 1) + c].pts[0] : hE[rows * cols + c].pts[0]);
  ctx.stroke();
}
