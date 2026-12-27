// Turns a building into curved jigsaw pieces.
// A building is a list of parts. Each part is a closed outline (round, eight-sided, square...) pushed along a side profile,
// with a painter that draws its surface flat. The flat sheet is cut like a jigsaw, then wrapped back onto the shape.
import * as THREE from 'three';
import { makeCut, normals, rng } from './cut.js';

export const T = .115;                                  // thickness of a piece
const TAU = Math.PI * 2;

// ---- outlines and profiles ------------------------------------------------
function closed(pts) {                                  // closed line -> point at fraction t, starting at the front centre and going right
  const L = [0]; for (let i = 1; i <= pts.length; i++) { const a = pts[i - 1], b = pts[i % pts.length]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const len = L[pts.length]; return { len, at(t) { t = (t % 1 + 1) % 1 * len; let lo = 0, hi = pts.length; while (hi - lo > 1) { const m = lo + hi >> 1; L[m] <= t ? lo = m : hi = m; } const a = pts[lo], b = pts[hi % pts.length], f = (t - L[lo]) / (L[hi] - L[lo] || 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; } };
}
export function outline(V, r) {                         // any corner points (front first, going right), with every corner rounded a little
  const o = [[0, V[0][1]]]; V.forEach((p, i) => { const a = V[(i + V.length - 1) % V.length], b = V[(i + 1) % V.length], da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]), A = [p[0] + (a[0] - p[0]) * r / da, p[1] + (a[1] - p[1]) * r / da], B = [p[0] + (b[0] - p[0]) * r / db, p[1] + (b[1] - p[1]) * r / db]; for (let k = 0; k <= 6; k++) { const t = k / 6, s = 1 - t; o.push([A[0] * s * s + p[0] * 2 * s * t + B[0] * t * t, A[1] * s * s + p[1] * 2 * s * t + B[1] * t * t]); } }); return closed(o);
}
export const round = { len: TAU, at: t => [Math.sin(t * TAU), Math.cos(t * TAU)] };
export const poly = (n, r = .1) => { const R = 1 / Math.cos(Math.PI / n); return outline(Array.from({ length: n }, (_, i) => [R * Math.sin((i + .5) * TAU / n), R * Math.cos((i + .5) * TAU / n)]), r); };
export const rect = (hw, hd, r = .08) => outline([[hw, hd], [hw, -hd], [-hw, -hd], [-hw, hd]], r);
function profile(pts, smooth) {                         // [radius, height] or [x scale, z scale, height]
  const P = pts.map(p => p.length === 2 ? [p[0], p[0], p[1]] : p), D = []; const n = P.length - 1, S = smooth ? 24 : 6;
  for (let i = 0; i < n; i++) for (let k = 0; k < S; k++) { const t = k / S; if (!smooth) { D.push(P[i].map((v, j) => v + (P[i + 1][j] - v) * t)); continue; } const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; D.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); }
  D.push(P[n]); const L = [0]; for (let i = 1; i < D.length; i++) L.push(L[i - 1] + Math.hypot(Math.max(Math.abs(D[i][0] - D[i - 1][0]), Math.abs(D[i][1] - D[i - 1][1])), D[i][2] - D[i - 1][2]));
  const H = L[L.length - 1]; return { H, max: Math.max(...D.map(d => Math.max(d[0], d[1]))), at(v) { v = Math.max(0, Math.min(H, v)); let lo = 0, hi = D.length - 1; while (hi - lo > 1) { const m = lo + hi >> 1; L[m] <= v ? lo = m : hi = m; } const f = (v - L[lo]) / (L[hi] - L[lo] || 1); return D[lo].map((x, j) => x + (D[hi][j] - x) * f); } };
}

// ---- a part's surface -----------------------------------------------------
// Extras for figures: form(t, s, x, y, z) moves any point anywhere, fine: 5 uses a mesh five times as dense, thin: .5 makes the pieces half as thick, sharp: 2 paints twice as finely.
export function surface(p, k) {
  const pr = profile(p.prof, p.smooth), W = p.cross.len * pr.max * k, H = pr.H * k, cs = Math.cos(p.rot || 0), sn = Math.sin(p.rot || 0), [ax, az] = p.at || [0, 0];
  const tn = p.turn || 0, tt = u => ((u / W + tn) % 1 + 1) % 1;                 // turn: start the cut somewhere other than the front centre
  const base = (u, v) => { const [X, Z] = p.cross.at(u / W + tn), [rx, rz, h] = pr.at(v / k), y0 = p.lift ? h + p.lift(tt(u), v / H) : h, [x, y, z] = p.form ? p.form(tt(u), v / H, X * rx, y0, Z * rz) : [X * rx, y0, Z * rz]; return [(ax + x * cs + z * sn) * k, y * k, (az - x * sn + z * cs) * k]; };
  const nrm = (f, u, v, e = .012) => { const a = f(u - e, v), b = f(u + e, v), v0 = Math.max(0, v - e), v1 = Math.min(H, v + e), c = f(u, v0), d = f(u, v1), ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - c[0], wy = d[1] - c[1], wz = d[2] - c[2]; let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; const l = Math.hypot(x, y, z) || 1; const lu = Math.hypot(ux, uy, uz) || 1, lv = Math.hypot(wx, wy, wz) || 1; return { n: [x / l, y / l, z / l], u: [ux / lu, uy / lu, uz / lu], v: [wx / lv, wy / lv, wz / lv] }; };
  const S = p.bump ? (u, v) => { const b = base(u, v), n = nrm(base, u, v).n, d = p.bump(tt(u), v / H) * k; return [b[0] + n[0] * d, b[1] + n[1] * d, b[2] + n[2] * d]; } : base;
  return { W, H, k, S, frame: (u, v, e) => nrm(S, u, v, e), face: (u, v) => nrm(S, u, v, p.form ? .25 : .012), base };      // face: which way a spot points, ignoring a figure's folds
}

// ---- cutting --------------------------------------------------------------
function clipBox(poly, x0, x1, y0, y1) {
  for (const [ax, lim, s] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]]) { const o = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], da = (a[ax] - lim) * s, db = (b[ax] - lim) * s; if (da >= 0) o.push(a); if (da >= 0 !== db >= 0) { const f = da / (da - db); o.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } } poly = o; if (poly.length < 3) return []; } return poly;
}
const gridOf = (p, k) => { const pr = profile(p.prof, p.smooth), W = p.cross.len * pr.max * k, H = pr.H * k; return [Math.max(p.minC || 3, Math.round(W * (p.fill || 1))), Math.max(p.minR || 1, Math.round(H))]; };
export function countOf(model, k) { return model.parts.reduce((s, p) => { const [c, r] = gridOf(p, k); return s + c * r; }, 0); }
export function scaleFor(model, target) { target = Math.max(target, countOf(model, .1)); let lo = .1, hi = 3; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; countOf(model, m) <= target ? lo = m : hi = m; } return lo; }

export function buildSolid(model, target, seed) {
  const k = scaleFor(model, target), pieces = [], parts = [], M = .4;
  // lay every part out on one picture sheet
  const AW = 4096, AH = 2048, list = model.parts.map((p, i) => ({ p, i, sf: surface(p, k) })).sort((a, b) => b.sf.H * (b.p.sharp || 1) - a.sf.H * (a.p.sharp || 1)); let ppu = 400;
  for (;; ppu *= .97) { let x = 0, y = 0, h = 0, ok = true; for (const L of list) { L.ppu = ppu * (L.p.sharp || 1); const w = Math.ceil((L.sf.W + 2 * M) * L.ppu) + 6, t = Math.ceil(L.sf.H * L.ppu) + 8; if (w > AW) { ok = false; break; } if (x + w > AW) { x = 0; y += h; h = 0; } if (y + t > AH) { ok = false; break; } L.x = x + 3; L.y = y + 4; x += w; h = Math.max(h, t); } if (ok) break; }
  const cv = () => { const c = document.createElement('canvas'); return c; }, C = cv(), Q = cv(); C.width = AW; C.height = AH; Q.width = AW / 2; Q.height = AH / 2; const plain = { willReadFrequently: true }, cx = C.getContext('2d', plain), qx = Q.getContext('2d', plain);      // plain: painted by the processor. Tens of thousands of small strokes choke the graphics side, and the page then stands still for it
  cx.fillStyle = '#caa'; cx.fillRect(0, 0, AW, AH); qx.fillStyle = '#000'; qx.fillRect(0, 0, AW, AH);
  for (const L of list) { const { p, sf, ppu } = L, s = ppu * k, W = sf.W / k, H = sf.H / k; for (const [g, f] of [[cx, 1], [qx, .5]]) { g.save(); g.beginPath(); g.rect((L.x - 2) * f, (L.y - 3) * f, ((sf.W + 2 * M) * ppu + 4) * f, (sf.H * ppu + 6) * f); g.clip(); }
    for (const q of [-1, 0, 1, 2]) { const o = q - (p.turn || 0); if ((o + 1) * sf.W < -M - .1 || o * sf.W > sf.W + M + .1) continue; cx.setTransform(s, 0, 0, -s, L.x + (M + o * sf.W) * ppu, L.y + sf.H * ppu); qx.setTransform(s / 2, 0, 0, -s / 2, (L.x + (M + o * sf.W) * ppu) / 2, (L.y + sf.H * ppu) / 2); for (const g of [cx, qx]) { g.save(); g.beginPath(); g.rect(-1 / s, -.1, W + 2 / s, H + .2); g.clip(); } p.paint({ c: cx, m: qx, W, H, R: rng(L.i * 31 + 5) }); cx.restore(); qx.restore(); } cx.restore(); qx.restore(); }
  const uvOf = (L, u, v) => [(L.x + (u + M) * L.ppu) / AW, 1 - (L.y + (L.sf.H - v) * L.ppu) / AH];

  const pos = [], nor = [], uv = [], info = [], idx = [], lines = [];
  const bevel = .032, gap = .006, rings = [[gap, 0, 1, 0, 1, .6], [gap, T - bevel, 1, 0, 1, .8], [gap, T - bevel, .92, .39, 0, 1], [gap + bevel * .4, T - bevel * .28, .66, .75, 0, 1], [gap + bevel, T, .1, .995, 0, .85], [.085, T, 0, 1, 0, 0]], strips = [[0, 1], [2, 3], [3, 4], [4, 5]];
  list.sort((a, b) => a.i - b.i);
  for (const L of list) {
    const { p, sf } = L, fine = p.fine || 1, th = p.thin || 1, [cols, rows] = gridOf(p, k), cut = makeCut(cols, rows, sf.W / sf.H, seed + L.i * 101, true, 6), sc = sf.W / cut.BW, first = pieces.length, U = x => (x / cut.BW + .5) * sf.W, V = y => (y / cut.BH + .5) * sf.H; const part = { ...p, sf, L, first, n: cut.pieces.length, cols, rows, l0: lines.length }; parts.push(part);
    for (const q of cut.pieces) {
      const id = pieces.length, u0 = U(q.x), v0 = V(q.y), f = sf.face(u0, v0), o0 = sf.S(u0, v0), N = f.n, X = f.u, dot = X[0] * f.v[0] + X[1] * f.v[1] + X[2] * f.v[2]; let Y = [N[1] * X[2] - N[2] * X[1], N[2] * X[0] - N[0] * X[2], N[0] * X[1] - N[1] * X[0]]; const org = [o0[0] - N[0] * T, o0[1] - N[1] * T, o0[2] - N[2] * T];
      const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...X), new THREE.Vector3(...Y), new THREE.Vector3(...N)), quat = new THREE.Quaternion().setFromRotationMatrix(m);
      const put = (x, y, z, nx, ny, no, nu, side, rimv, arc) => {     // x, y on the flat sheet; nx, ny point out of the piece's edge
        const u = U(q.x + x), v = Math.max(0, Math.min(sf.H, V(q.y + y))), P = sf.S(u, v), F = sf.frame(u, v), a = P[0] - F.n[0] * (T - z) * th - org[0], b = P[1] - F.n[1] * (T - z) * th - org[1], c = P[2] - F.n[2] * (T - z) * th - org[2];
        let gx = F.u[0] * nx + F.v[0] * ny, gy = F.u[1] * nx + F.v[1] * ny, gz = F.u[2] * nx + F.v[2] * ny; const w = [gx * no + F.n[0] * nu, gy * no + F.n[1] * nu, gz * no + F.n[2] * nu], l = Math.hypot(...w) || 1;
        pos.push(a * X[0] + b * X[1] + c * X[2], a * Y[0] + b * Y[1] + c * Y[2], a * N[0] + b * N[1] + c * N[2]); nor.push((w[0] * X[0] + w[1] * X[1] + w[2] * X[2]) / l, (w[0] * Y[0] + w[1] * Y[1] + w[2] * Y[2]) / l, (w[0] * N[0] + w[1] * N[1] + w[2] * N[2]) / l); uv.push(...uvOf(L, u, v)); info.push(id, side, rimv, arc); return [a + org[0], b + org[1], c + org[2]];
      };
      // extra points along straight edges so they follow the curve
      const o = []; q.out.forEach((a, i) => { const b = q.out[(i + 1) % q.out.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * sc * fine / .14)); for (let j = 0; j < n; j++) o.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); });
      const K = o.length, NN = normals(o), arc = [0]; for (let i = 1; i < K; i++) arc.push(arc[i - 1] + Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1])); const AL = arc[K - 1] + Math.hypot(o[0][0] - o[K - 1][0], o[0][1] - o[K - 1][1]), base = pos.length / 3, ring3 = [], ringIn = []; let inner;
      rings.forEach(([d, z, no, nu, side, rimv], ri) => { const pts = []; for (let i = 0; i < K; i++) { const [nx, ny, mi] = NN[i], x = o[i][0] - nx * d * mi, y = o[i][1] - ny * d * mi; pts.push([x, y]); const w = put(x, y, z, nx, ny, no, nu, side, rimv, arc[i] / AL); if (ri === 2) ring3.push(w); if (ri === 5) ringIn.push(w); } inner = pts; });
      for (const [a, b] of strips) for (let i = 0; i < K; i++) { const j = (i + 1) % K, A = base + a * K, B = base + b * K; idx.push(A + i, A + j, B + j, A + i, B + j, B + i); }
      // fill the middle on a fine grid so it bends with the surface
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const [x, y] of inner) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const st = .17 / sc / fine;
      for (let x = x0; x < x1; x += st) for (let y = y0; y < y1; y += st) { const c = clipBox(inner, x, x + st, y, y + st); if (c.length < 3) continue; const cc = c.filter((a, i) => { const b = c[(i + 1) % c.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-6; }); if (cc.length < 3) continue; const s0 = pos.length / 3; for (const a of cc) put(a[0], a[1], T, 0, 0, 0, 1, 0, 0, 0); const tri = cc.length === 4 && Math.abs(THREE.ShapeUtils.area(cc.map(a => new THREE.Vector2(...a))) - st * st) < 1e-7 ? [[0, 1, 2], [0, 2, 3]] : THREE.ShapeUtils.triangulateShape(cc.map(a => new THREE.Vector2(...a)), []); for (const t of tri) idx.push(s0 + t[0], s0 + t[1], s0 + t[2]); }
      for (let i = 0; i < K; i++) { const j = (i + 1) % K, A = ring3[i], B = ring3[j], n = .35; lines.push(...A, ...B); }
      pieces.push({ ...q, x: org[0], y: org[1], z: org[2], org, quat, N, u0, v0, part: parts.length - 1, flat: 0, nb: q.nb.map(j => j + first), ring3, ringIn, sheet: [uvOf(L, u0, v0), L.ppu / AW, L.ppu / AH] });
    }
  }
  const g = new THREE.BufferGeometry(), att = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s)); att('position', pos, 3); att('normal', nor, 3); att('aUv', uv, 2); att('aInfo', info, 4); g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  parts.forEach((p, i) => { p.lines = new THREE.BufferGeometry(); p.lines.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lines.slice(p.l0, parts[i + 1]?.l0)), 3)); });

  // the plain model underneath, and an invisible coarse copy for finding what is under your finger
  const mesh = (part, nu, nv, off) => { const P = [], N = [], UV = [], I = [], q = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu * part.sf.W, v = j / nv * part.sf.H, s = part.sf.S(u, v), f = part.sf.frame(u, v, part.form && .07).n; P.push(s[0] - f[0] * off, s[1] - f[1] * off, s[2] - f[2] * off); N.push(...f); UV.push(...(off ? uvOf(part.L, u, v) : [i / nu, j / nv])); if (i < nu && j < nv) { const a = j * (nu + 1) + i; I.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1); } } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); b.setIndex(I); return b; };
  parts.forEach(p => { const f = p.fine || 1; p.core = mesh(p, Math.min(160, Math.max(40, Math.ceil(p.sf.W * f / .12))), Math.min(80, Math.max(6, Math.ceil(p.sf.H * f / .12))), T * (p.thin || 1)); p.probe = mesh(p, Math.max(20, Math.ceil(p.sf.W * Math.sqrt(f) / .45)), Math.max(4, Math.ceil(p.sf.H * Math.sqrt(f) / .3)), 0); });
  return { n: pieces.length, pieces, parts, k, geo: g, sheet: C, mat: Q, cols: 1, rows: pieces.length, cw: 1, ch: 1, BW: model.wide * k, BH: model.tall * k, OW: (model.open?.wide || model.wide) * k, OH: (model.open?.tall || model.tall) * k, model };
}
