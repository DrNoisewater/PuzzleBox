// The workshop for puzzle boxes: wood, brass, inlay and glass, and the shapes they are cut into.
// Everything is in box units (a box is about 6 across), and every flat face carries its own size as its texture position,
// so wood grain keeps one scale and a painted face lines up with the shape it is on: 0,0 is its middle, x right, y up.
import * as THREE from 'three';
import { rng } from './cut.js';

const TAU = Math.PI * 2, V2 = (x, y) => new THREE.Vector2(x, y);
export const WOODS = { honey: '#d9a866', maple: '#ecd3a4', cherry: '#a8532f', walnut: '#6b4229', dark: '#3a2118', olive: '#8d8a4a', rose: '#7a2f2a', green: '#5f7f5a', grey: '#8f8a7c', cream: '#f3e6c8', black: '#201512' };

// fine patterns for surface({ tex }): engine-turned gold under enamel (wave, barley, or sun(x, y, rays) spreading from a point), leather, hammered iron, brushed metal, cloth. All but sun repeat every 2 units without a seam
const PI = Math.PI, hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }, noise = (x, y, sx, sy) => { const X = x * sx, Y = y * sy, f = (i, j) => hash((i % (sx * 2) + sx * 2) % (sx * 2), (j % (sy * 2) + sy * 2) % (sy * 2)), i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (f(i, j) * (1 - a) + f(i + 1, j) * a) * (1 - b) + (f(i, j + 1) * (1 - a) + f(i + 1, j + 1) * a) * b; };
export const TEX = {
  wave: (x, y) => .5 + .5 * Math.sin((y + Math.sin(x * PI * 5) * .035) * PI * 30), barley: (x, y) => Math.abs(Math.sin(x * PI * 8 + Math.sin(y * PI * 8) * .9) * Math.cos(y * PI * 8)), sun: (cx = 0, cy = 0, n = 90) => Object.assign((x, y) => { const a = Math.atan2(y - cy, x - cx), d = Math.hypot(x - cx, y - cy); return .5 + .5 * Math.sin(a * n + Math.sin(d * 22) * 2.4); }, { whole: true }),
  leather: (x, y) => { let m = 9; const s = 14, X = x * s, Y = y * s, i = Math.floor(X), j = Math.floor(Y); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const p = (i + a + s * 4) % (s * 2), q = (j + b + s * 4) % (s * 2); m = Math.min(m, Math.hypot(i + a + hash(p, q) - X, j + b + hash(q + 91, p) - Y)); } return 1 - Math.min(1, m) ** 1.6; },
  hammered: (x, y) => noise(x, y, 5, 5) * .75 + noise(x, y, 23, 23) * .25, brushed: (x, y) => noise(x, y, 3, 110), cloth: (x, y) => .5 + .25 * Math.sin(x * PI * 48) + .25 * Math.sin(y * PI * 48)
};

export class Workshop {
  constructor(tex, r) { this.tex = tex; this.max = Math.min(8, r.capabilities.getMaxAnisotropy()); this.M = new Map(); this.bin = []; this.THREE = THREE; this.rng = rng; this.TEX = TEX; }
  keep(x) { this.bin.push(x); return x; }
  dispose() { for (const x of this.bin) x.dispose(); this.bin = []; this.M.clear(); }
  once(k, make) { if (!this.M.has(k)) this.M.set(k, make()); return this.M.get(k); }

  // ---- what things are made of ---------------------------------------------
  wood(tint = '#ffffff', { kind = 'walnut', up = false, gloss = .5, scale = 1 } = {}) {         // tint multiplies the photo of the wood; up: the grain runs up and down
    return this.once(['wood', tint, kind, up, gloss, scale].join(), () => {
      const t = this.keep(this.tex[kind].clone()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.16 / scale, .32 / scale); if (up) t.rotation = Math.PI / 2; t.needsUpdate = true;
      const m = this.keep(new THREE.MeshPhysicalMaterial({ map: t, color: tint, roughness: .62 - gloss * .3, bumpMap: t, bumpScale: .6, clearcoat: gloss * .7, clearcoatRoughness: .28, envMapIntensity: .95 })); m.userData.grain = 1; return m;
    });
  }
  metal(kind = 'brass', rough) {
    const [c, r] = { brass: ['#d8a548', .27], old: ['#a9793a', .42], gold: ['#ffcf6b', .18], copper: ['#c9764a', .3], iron: ['#5a5654', .5], steel: ['#c9ccd2', .22], silver: ['#e6e8ee', .2], dark: ['#3b3230', .45] }[kind];
    return this.once('metal' + kind + rough, () => this.keep(new THREE.MeshStandardMaterial({ color: c, metalness: 1, roughness: rough ?? r, envMapIntensity: 1.25 })));
  }
  plain(color, { rough = .7, metal = 0, glow = 0, coat = 0 } = {}) { return this.once(['plain', color, rough, metal, glow, coat].join(), () => this.keep(new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: metal, clearcoat: coat, clearcoatRoughness: .15, emissive: color, emissiveIntensity: glow }))); }
  felt(color = '#7a2038') { return this.once('felt' + color, () => { const t = this.keep(this.tex.felt.clone()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.35, .35); t.needsUpdate = true; return this.keep(new THREE.MeshStandardMaterial({ map: t, color, roughness: 1, envMapIntensity: .8 })); }); }
  glass(tint = '#eaf6ff', a = .16) { return this.once('glass' + tint + a, () => { const m = this.keep(new THREE.MeshPhysicalMaterial({ color: tint, roughness: .05, metalness: 0, transparent: true, opacity: a, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.6, depthWrite: false })); m.userData.clear = 1; return m; }); }
  jewel(color) { return this.once('jewel' + color, () => this.keep(new THREE.MeshPhysicalMaterial({ color, roughness: .06, metalness: .1, clearcoat: 1, clearcoatRoughness: .03, emissive: color, emissiveIntensity: .22, envMapIntensity: 1.8 }))); }
  // a painted face, w by h in box units. draw(g) uses the same units, 0,0 in the middle and y up.
  // max: the longest side in pixels. gloss 0 to 1; relief > 0 makes dark lines look carved; metal(g) paints white wherever the face is metal.
  paint(w, h, draw, { gloss = .55, relief = 0, metal, px = 190, base, max = 1500 } = {}) {
    const s = Math.min(px, max / Math.max(w, h)), mk = d => { const c = document.createElement('canvas'); c.width = Math.max(8, Math.round(w * s)); c.height = Math.max(8, Math.round(h * s)); const g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(c.width / w, 0, 0, -c.height / h, c.width / 2, c.height / 2); g.lineJoin = g.lineCap = 'round'; d(g); return c; };
    const tex = (c, srgb) => { const t = this.keep(new THREE.CanvasTexture(c)); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = this.max; t.repeat.set(1 / w, 1 / h); t.offset.set(.5, .5); return t; };
    const c = mk(g => { if (base) { g.fillStyle = base; g.fillRect(-w / 2, -h / 2, w, h); } draw(g, w, h); }), map = tex(c, true), o = { map, roughness: .66 - gloss * .34, clearcoat: gloss * .8, clearcoatRoughness: .25, envMapIntensity: 1 };
    if (relief) { o.bumpMap = map; o.bumpScale = relief; } if (metal) { const t = tex(mk(g => { g.fillStyle = '#000'; g.fillRect(-w / 2, -h / 2, w, h); metal(g, w, h); })); o.metalnessMap = t; o.metalness = 1; }
    return this.keep(new THREE.MeshPhysicalMaterial(o));
  }

  // a finer surface than paint(): everything in the same box units, 0,0 in the middle, y up. Drawings are functions of g, all optional:
  //   paint  the colors                     high   how high it is: black low, white high. `puff` rounds the edges over that distance, as if carved; 0 keeps them crisp, as if engraved
  //   metal  white where it is metal        rough  white where it is dull, black where it shines (else `gloss`)
  //   tex    (x, y) => 0..1, a fine pattern added to the height by `fine` box units: see TEX below
  // depth: how high white stands above black, in box units. coat: a layer of clear varnish on top, 0 to 1
  surface(w, h, { paint, high, metal, rough, tex, base = '#ffffff', depth = .05, fine = .012, puff = .05, gloss = .5, coat = .4, px = 170, npx = 130, max = 1400 } = {}) {
    const mk = (d, q, lim) => { const s = Math.min(q, lim / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(8, Math.round(w * s)); c.height = Math.max(8, Math.round(h * s)); const g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(c.width / w, 0, 0, -c.height / h, c.width / 2, c.height / 2); g.lineJoin = g.lineCap = 'round'; d(g); return c; };
    const on = (c, srgb) => { const t = this.keep(new THREE.CanvasTexture(c)); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = this.max; t.repeat.set(1 / w, 1 / h); t.offset.set(.5, .5); return t; }, black = d => g => { g.fillStyle = '#000'; g.fillRect(-w / 2, -h / 2, w, h); d?.(g, w, h); };
    const o = { roughness: .75 - gloss * .5, clearcoat: coat, clearcoatRoughness: .12, envMapIntensity: 1.05, color: paint ? '#ffffff' : base }; if (paint) o.map = on(mk(g => { g.fillStyle = base; g.fillRect(-w / 2, -h / 2, w, h); paint(g, w, h); }, px, max), true);
    if (metal) { o.metalnessMap = on(mk(black(metal), px * .7, max)); o.metalness = 1; } if (rough) { o.roughnessMap = on(mk(black(rough), px * .7, max)); o.roughness = 1; }
    if (high || tex) { const c = mk(black(high), npx, max * .75), W = c.width, H = c.height, F = this.heights(c, puff * W / w), g = c.getContext('2d'), I = g.createImageData(W, H), k = W / w, tx = tex && !tex.whole && this.tile(tex, k); for (let i = 0; i < F.length; i++) F[i] = F[i] * depth + (tx ? tx[(i / W | 0) % tx.n * tx.n + i % W % tx.n] : tex ? tex((i % W + .5) / k - w / 2, h / 2 - ((i / W | 0) + .5) / k) : 0) * fine;
      for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const dx = (F[x < W - 1 ? i + 1 : i] - F[x ? i - 1 : i]) * k / 2, dy = (F[y ? i - W : i] - F[y < H - 1 ? i + W : i]) * k / 2, l = 1 / Math.sqrt(dx * dx + dy * dy + 1); I.data[i * 4] = 127.5 - dx * l * 127.5; I.data[i * 4 + 1] = 127.5 - dy * l * 127.5; I.data[i * 4 + 2] = 127.5 + l * 127.5; I.data[i * 4 + 3] = 255; } g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(I, 0, 0); o.normalMap = on(c); }
    return this.keep(new THREE.MeshPhysicalMaterial(o));
  }
  tile(f, k) { const n = Math.round(k * 2); return this.once('tile' + f + n, () => { const T = new Float32Array(n * n); T.n = n; for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) T[i] = f(x / n * 2, 2 - y / n * 2); return T; }); }
  heights(c, r) {                                        // the red of a drawing as heights, 0 to 1, rounded off over r pixels from every edge
    const W = c.width, H = c.height, D = c.getContext('2d').getImageData(0, 0, W, H).data, F = new Float32Array(W * H); for (let i = 0; i < F.length; i++) F[i] = D[i * 4] / 255; r = Math.round(r); if (r < 1) return F; let A = F.slice(), B = new Float32Array(F.length);
    const run = (n, m, sa, sb) => { for (let j = 0; j < m; j++) { let t = 0; const at = i => A[j * sb + Math.max(0, Math.min(n - 1, i)) * sa]; for (let i = -r; i <= r; i++) t += at(i); for (let i = 0; i < n; i++) { B[j * sb + i * sa] = t / (r * 2 + 1); t += at(i + r + 1) - at(i - r); } } [A, B] = [B, A]; }; for (let k = 0; k < 2; k++) { run(W, H, 1, W); run(H, W, W, 1); }
    let M = F.slice(), T = new Float32Array(F.length); for (const d of [1, W, 1, W]) { for (let i = 0; i < M.length; i++) T[i] = Math.max(M[i], M[i - d] || 0, M[i + d] || 0); [M, T] = [T, M]; }      // the height just inside, so a soft edge doesn't turn into a ridge
    for (let i = 0; i < F.length; i++) F[i] = M[i] ? F[i] * Math.sqrt(Math.max(0, Math.min(1, (A[i] / M[i] - .45) / .55))) : 0; return F;
  }

  // ---- shapes ---------------------------------------------------------------
  mesh(geo, mat, at) { const m = new THREE.Mesh(this.keep(geo), mat); if (at) m.position.set(...at); const L = [].concat(mat); m.castShadow = !L.some(q => q.userData.clear); m.receiveShadow = true; return m; }
  // many small shapes of one material drawn as one, which is much lighter on a phone
  fuse(...L) {
    const P = [], N = [], U = [], I = [], a = new THREE.Vector3(), n = new THREE.Matrix3(); L = L.flat(Infinity); for (const m of L) { m.updateMatrix(); n.getNormalMatrix(m.matrix); const g = m.geometry, p = g.attributes.position, q = g.attributes.normal, u = g.attributes.uv, k = P.length / 3; for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i).applyMatrix4(m.matrix); P.push(a.x, a.y, a.z); a.fromBufferAttribute(q, i).applyMatrix3(n).normalize(); N.push(a.x, a.y, a.z); U.push(u.getX(i), u.getY(i)); } if (g.index) for (const i of g.index.array) I.push(i + k); else for (let i = 0; i < p.count; i++) I.push(i + k); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return this.mesh(g, L[0].material);
  }
  group(...L) { const g = new THREE.Group(); g.add(...L.flat(Infinity).filter(Boolean)); return g; }
  // a board or block with soft edges. faces: { front, back, left, right, top, bottom } gives some sides their own material
  slab(w, h, d, mat, { r = .05, at, faces = {}, seg = 2 } = {}) {
    r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); const H = [w / 2, h / 2, d / 2], P = [], N = [], U = [], I = [], geo = new THREE.BufferGeometry(), mats = [mat], ang = Array.from({ length: seg + 1 }, (_, k) => Math.tan(k / seg * Math.PI / 4)), ox = Math.random() * 9, oy = Math.random() * 9;
    // [name, normal axis, sign, u axis, u sign, v axis, v sign]
    for (const [name, n, s, a, sa, b, sb] of [['right', 0, 1, 2, -1, 1, 1], ['left', 0, -1, 2, 1, 1, 1], ['top', 1, 1, 0, 1, 2, -1], ['bottom', 1, -1, 0, 1, 2, 1], ['front', 2, 1, 0, 1, 1, 1], ['back', 2, -1, 0, -1, 1, 1]]) {
      const line = e => [...ang.map(t => -(e - r) - r * t).reverse(), ...ang.map(t => e - r + r * t)], A = line(H[a]), B = line(H[b]), base = P.length / 3, start = I.length, fm = faces[name] || mat, grain = fm.userData.grain;
      for (const y of B) for (const x of A) { const p = [0, 0, 0]; p[a] = x * sa; p[b] = y * sb; p[n] = H[n] * s; const c = p.map((q, k) => Math.max(-(H[k] - r), Math.min(H[k] - r, q))), v = p.map((q, k) => q - c[k]), l = Math.hypot(...v) || 1; P.push(...c.map((q, k) => q + v[k] / l * r)); N.push(...v.map(q => q / l)); U.push(x + (grain ? ox : 0), y + (grain ? oy + n * 3.1 : 0)); }
      const m = A.length; for (let j = 0; j < B.length - 1; j++) for (let i = 0; i < m - 1; i++) { const q = base + j * m + i; I.push(q, q + 1, q + m + 1, q, q + m + 1, q + m); }
      let k = mats.indexOf(fm); if (k < 0) k = mats.push(fm) - 1; geo.addGroup(start, I.length - start, k);
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I); return this.mesh(geo, mats.length > 1 ? mats : mat, at);
  }
  // a flat shape with holes, given a thickness; it faces front (+z) with its middle at `at`. shape and holes: lists of [x, y], or {c:[x,y], r} for round
  plate(shape, depth, mat, { holes = [], bevel = .025, at, side, seg = 24 } = {}) {
    const path = (q, S) => { if (Array.isArray(q)) { S.setFromPoints(q.map(p => V2(...p))); } else S.absarc(q.c[0], q.c[1], q.r, 0, TAU); return S; }, S = path(shape, new THREE.Shape()); for (const q of holes) S.holes.push(path(q, new THREE.Path()));
    const b = Math.min(bevel, depth / 3), g = new THREE.ExtrudeGeometry(S, { depth: depth - b * 2, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: seg }); g.translate(0, 0, -depth / 2 + b); return this.mesh(g, side ? [mat, side] : mat, at);
  }
  // a molding: the profile [[out, up], ...] carried right round a closed outline [[x, y], ...] (counterclockwise), with true mitered corners. Rounded outlines come out smooth.
  // It lies flat, up being up (a cornice, a plinth, the lip of a lid), and outline y is then toward the back. `front` stands it up instead: a picture frame facing the player
  molding(path, prof, mat, { front, at } = {}) {
    const n = path.length, P = [], N = [], U = [], I = [], un = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, D = path.map((p, i) => un(p, path[(i + 1) % n])), soft = (a, b) => a[0] * b[0] + a[1] * b[1] > .8, mid = (a, b) => { const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
    const E = prof.slice(1).map((p, i) => { const [x, y] = un(prof[i], p); return [y, -x]; }), put = (p, d, out, q, e, u, v, m) => { const s = [d[1], -d[0]], x = p[0] + m[0] * out, y = p[1] + m[1] * out; P.push(...front ? [x, y, q] : [x, q, -y]); N.push(...front ? [s[0] * e[0], s[1] * e[0], e[1]] : [s[0] * e[0], e[1], -s[1] * e[0]]); U.push(u, v); };
    const M = path.map((p, i) => { const a = D[(i + n - 1) % n], b = D[i], x = a[1] + b[1], y = -a[0] - b[0], k = 1 + a[0] * b[0] + a[1] * b[1]; return [x / k, y / k]; }); let u = 0;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, L = Math.hypot(path[j][0] - path[i][0], path[j][1] - path[i][1]), da = soft(D[(i + n - 1) % n], D[i]) ? mid(D[(i + n - 1) % n], D[i]) : D[i], db = soft(D[i], D[j]) ? mid(D[i], D[j]) : D[i]; let v = 0; for (let k = 0; k < E.length; k++) { const l = Math.hypot(prof[k + 1][0] - prof[k][0], prof[k + 1][1] - prof[k][1]), e0 = k && soft(E[k - 1], E[k]) ? mid(E[k - 1], E[k]) : E[k], e1 = k < E.length - 1 && soft(E[k], E[k + 1]) ? mid(E[k], E[k + 1]) : E[k], b = P.length / 3; put(path[i], da, ...prof[k], e0, u, v, M[i]); put(path[j], db, ...prof[k], e0, u + L, v, M[j]); put(path[j], db, ...prof[k + 1], e1, u + L, v + l, M[j]); put(path[i], da, ...prof[k + 1], e1, u, v + l, M[i]); I.push(b, b + 1, b + 2, b, b + 2, b + 3); v += l; } u += L; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return this.mesh(g, mat, at);
  }
  // ready profiles for molding(), `out` wide and `up` high, starting at the bottom against the wall: cornice (widest at the top), plinth (widest at the bottom), bead, frame (for front: a picture frame standing `up` off the wall)
  profile(kind, out, up) { const arc = (cx, cy, rx, ry, a, b, n = 7) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; }), C = [[0, 0], [.12, 0], [.12, .12], ...arc(.62, .12, .5, .42, 1, .5), ...arc(.62, .74, .3, .2, -.5, 0), [.92, .78], [1, .78], [1, 1], [0, 1]], L = { cornice: C, plinth: C.map(([x, y]) => [x, 1 - y]).reverse(), bead: [[0, 0], ...arc(0, .5, 1, .5, -.5, .5, 10), [0, 1]], frame: [[1, 0], [1, .55], ...arc(.75, .55, .25, .45, 0, 1, 8), [.42, .5], ...arc(.2, .5, .22, .28, 0, -.5, 5), [0, .22], [0, 0]] }; return L[kind].map(([x, y]) => [x * out, y * up]); }
  // a carving standing off a flat board, w by h, facing front. high(g) draws it as in surface(); mat should be a surface() of the same w and h with the same `high`, so its shading matches. Only its outline is cut in the round, so it stays light
  carving(w, h, high, mat, { depth = .08, puff = .06, px = 26, at } = {}) {
    const nx = Math.min(180, Math.ceil(w * px)), ny = Math.min(180, Math.ceil(h * px)), c = document.createElement('canvas'); c.width = (nx + 1) * 2; c.height = (ny + 1) * 2; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.setTransform(c.width / w, 0, 0, -c.height / h, c.width / 2, c.height / 2); g.lineJoin = g.lineCap = 'round'; high(g, w, h); const F = this.heights(c, puff * c.width / w), o = new THREE.PlaneGeometry(w, h, nx, ny), p = o.attributes.position, u = o.attributes.uv;
    for (let i = 0; i < p.count; i++) { const x = i % (nx + 1), y = i / (nx + 1) | 0; p.setZ(i, F[(y * 2 + 1) * c.width + x * 2 + 1] * depth); u.setXY(i, p.getX(i), p.getY(i)); } return this.mesh(o, mat, at);
  }
  rect(w, h, x = 0, y = 0, r = 0) { if (!r) return [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]]; const L = []; for (const [cx, cy, a] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let k = 0; k <= 6; k++) { const t = (a + k / 6) * Math.PI / 2; L.push([x + cx * (w / 2 - r) + Math.cos(t) * r, y + cy * (h / 2 - r) + Math.sin(t) * r]); } return L; }
  // turned on a lathe: [[radius, height], ...] from bottom to top, round the up axis
  // wrap: a painted or wooden skin in box units. 0,0 is the front, halfway along the profile; x runs right round (2 pi times the widest radius, or times `wrap`), y follows the profile
  lathe(prof, mat, { at, seg = 48, wrap } = {}) {
    const P = prof.map(p => V2(Math.max(p[0], .0001), p[1])), g = new THREE.LatheGeometry(P, seg, wrap ? -Math.PI : 0); if (wrap) { const w = TAU * (wrap === true ? Math.max(...P.map(p => p.x)) : wrap), d = [0]; for (let i = 1; i < P.length; i++) d.push(d[i - 1] + P[i].distanceTo(P[i - 1])); const u = g.attributes.uv; for (let i = 0, k = 0; i <= seg; i++) for (let j = 0; j < P.length; j++, k++) u.setXY(k, (i / seg - .5) * w, d[j] - d.at(-1) / 2); }
    return this.mesh(g, mat, at);
  }
  rod(r, h, mat, { at, soft = Math.min(.04, r * .3), seg = 40 } = {}) { const a = h / 2; return this.lathe([[0, -a], [r - soft, -a], [r - soft * .3, -a + soft * .3], [r, -a + soft], [r, a - soft], [r - soft * .3, a - soft * .3], [r - soft, a], [0, a]], mat, { at, seg }); }     // a cylinder standing up
  ball(r, mat, at) { return this.mesh(new THREE.SphereGeometry(r, 32, 24), mat, at); }
  hoop(R, r, mat, at) { return this.mesh(new THREE.TorusGeometry(R, r, 14, 56), mat, at); }                    // a ring facing front
  tube(pts, r, mat, { closed = false, seg = 60 } = {}) { return this.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed), seg, r, 10, closed), mat); }
  face(m, dir) { m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...dir).normalize()); return m; }       // point a front-facing thing another way
  lie(m, dir) { m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize()); return m; }        // point a standing rod or lathe piece another way
  gear(teeth, r, depth, mat, { hole = r * .2, at, spokes = 0 } = {}) { const L = []; for (let i = 0; i < teeth; i++) for (const [t, q] of [[0, .86], [.22, 1], [.5, 1], [.72, .86]]) { const a = (i + t) / teeth * TAU; L.push([Math.cos(a) * r * q, Math.sin(a) * r * q]); } const H = [{ c: [0, 0], r: hole }]; for (let i = 0; i < spokes; i++) { const a = i / spokes * TAU; H.push({ c: [Math.cos(a) * r * .55, Math.sin(a) * r * .55], r: r * Math.min(.2, 1.35 / spokes) }); } return this.plate(L, depth, mat, { holes: H, at, bevel: .02 }); }
  star(n, R, r) { return Array.from({ length: n * 2 }, (_, i) => { const a = i / n * Math.PI + Math.PI / 2, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; }); }
  screw(r, mat, at) { return this.group(this.plate({ c: [0, 0], r }, .07, mat, { bevel: .03 }), this.slab(r * 1.3, r * .24, .03, this.metal('dark'), { r: .004, at: [0, 0, .03] })).translateX(at?.[0] || 0).translateY(at?.[1] || 0).translateZ(at?.[2] || 0); }
  keyhole(r, x = 0, y = 0) { const L = []; for (let k = 0; k <= 20; k++) { const t = -Math.PI / 2 + .42 + k / 20 * (TAU - .84); L.push([x + Math.cos(t) * r, y + Math.sin(t) * r]); } L.push([x - r * .62, y - r * 2.5], [x + r * .62, y - r * 2.5]); return L; }
  // a key lying along z, its teeth toward -z, about `len` long
  key(len, mat, { teeth = 2, style = 'heart' } = {}) {
    const r = len * .045, G = this.group(this.lie(this.rod(r, len * .74, mat, { at: [0, 0, -len * .13] }), [0, 0, 1]), this.lie(this.lathe([[0, -.03], [r * 1.9, -.03], [r * 2.1, 0], [r * 1.9, .03], [0, .03]], mat, { at: [0, 0, len * .17] }), [0, 0, 1])); for (let i = 0; i < teeth; i++) G.add(this.slab(r * 1.1, len * (.13 - .035 * (i % 2)), len * .06, mat, { r: .01, at: [0, -len * .07, -len * (.46 - i * .1)] }));
    const bow = style === 'heart' ? [[-.1, .33], [.1, .33], [0, .45]] : style === 'round' ? [[0, .35]] : [[-.09, .3], [.09, .3], [-.09, .44], [.09, .44]]; for (const [x, z] of bow) { const h = this.hoop(len * (style === 'round' ? .13 : .075), r * .9, mat, [0, x * len, z * len]); h.rotation.y = Math.PI / 2; G.add(h); } return G;
  }
  feet(w, d, y, mat, r = .28) { return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => this.lathe([[r * .55, 0], [r * .9, .05], [r, .16], [r * .8, .27], [r * .62, .32]], mat, { at: [a * w, y, b * d] })); }

  // ---- painting -------------------------------------------------------------
  poly(g, pts, fill, line, lw = .02) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } }
  dot(g, x, y, r, fill, line, lw = .02) { g.beginPath(); g.arc(x, y, r, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } }
  line(g, pts, color, lw = .03) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.strokeStyle = color; g.lineWidth = lw; g.stroke(); }
  smooth(g, pts) { const n = pts.length, m = i => { const a = pts[(i + n) % n], b = pts[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }; g.beginPath(); g.moveTo(...m(-1)); for (let i = 0; i < n; i++) g.quadraticCurveTo(...pts[i], ...m(i)); g.closePath(); }
  // a shape painted by hand: a smooth outline filled with shaded color, streaked by the brush, darker at one edge and lit at the other. dir: where the light comes from. line: true gives it a contour in its own darker shade, heavy on the shadow side and thin in the light, as a brush leaves it; a color gives an even one
  brush(g, pts, color, { light, dark, line, lw = .012, dir = [-.5, .8], streaks = 1, seed = 1, sharp } = {}) {
    const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.hypot(x1 - x0, y1 - y0) / 2, C = new THREE.Color(color), hex = c => '#' + c.getHexString(), L = light || hex(C.clone().lerp(new THREE.Color('#fff3d0'), .5)), K = dark || hex(C.clone().lerp(new THREE.Color('#1c1030'), .52)), ink = hex(C.clone().lerp(new THREE.Color('#1a0c10'), .78)), out = () => { if (sharp) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); } else this.smooth(g, pts); }, R = rng(seed + Math.round(cx * 97 + cy * 61 + 900));
    if (line === true) { g.save(); g.translate(-dir[0] * lw * .7, -dir[1] * lw * .7); out(); g.strokeStyle = ink; g.lineWidth = lw * 1.5; g.stroke(); g.restore(); }
    g.save(); out(); const q = g.createLinearGradient(cx + dir[0] * r, cy + dir[1] * r, cx - dir[0] * r, cy - dir[1] * r); q.addColorStop(0, L); q.addColorStop(.45, color); q.addColorStop(1, K); g.fillStyle = q; g.fill(); g.clip(); const n = Math.min(90, Math.round((14 + r * 40) * streaks));
    for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, l = r * (.15 + R() * .4), t = Math.atan2(-dir[0], dir[1]) + (R() - .5) * .7, up = ((x - cx) * dir[0] + (y - cy) * dir[1]) / r; g.globalAlpha = .1 + R() * .16; g.strokeStyle = R() < .5 + up * .5 ? L : K; g.lineWidth = r * (.02 + R() * .07); g.beginPath(); g.moveTo(x - Math.cos(t) * l, y - Math.sin(t) * l); g.quadraticCurveTo(x + dir[0] * l * .2, y + dir[1] * l * .2, x + Math.cos(t) * l, y + Math.sin(t) * l); g.stroke(); }
    g.globalAlpha = .4; g.strokeStyle = K; g.lineWidth = r * .1; g.translate(dir[0] * r * .05, dir[1] * r * .05); out(); g.stroke(); g.restore(); if (line) { g.save(); out(); if (line === true) g.globalAlpha = .55; g.strokeStyle = line === true ? ink : line; g.lineWidth = line === true ? lw * .45 : lw; g.stroke(); g.restore(); }
  }
  leaf(g, x, y, len, turn, color, o = {}) { const c = Math.cos(turn), s = Math.sin(turn), at = (a, b) => [x + (c * a - s * b) * len, y + (s * a + c * b) * len], w = o.wide || .24; this.brush(g, [at(0, 0), at(.25, w), at(.6, w * .9), at(1, 0), at(1, 0), at(.6, -w * .75), at(.25, -w)], color, o); g.save(); g.globalAlpha = .55; this.line(g, [at(.04, 0), at(.45, .03), at(.9, 0)], o.vein || '#f3e6b0', len * .025); g.restore(); }
  // a flower seen from the front: n petals in `rows` rings, each petal shaded on its own. cup: how far each petal is notched at its tip
  bloom(g, x, y, r, color, { n = 5, rows = 1, eye = '#e8b53a', seed = 1, turn = 0, cup = .1, wide = 1, line, light, dark } = {}) {
    for (let k = 0; k < rows; k++) { const q = r * (1 - k * .3), m = n + (rows > 1 ? k % 2 : 0); for (let i = 0; i < m; i++) { const t = turn + (i + k * .5) / m * TAU, c = Math.cos(t), s = Math.sin(t), w = Math.PI / m * wide * .92, at = (a, b) => [x + (c * a - s * b) * q, y + (s * a + c * b) * q]; this.brush(g, [at(.12, 0), at(.5, -w * .55), at(.93, -w * .55), at(1.04 - cup, 0), at(.93, w * .55), at(.5, w * .55)], color, { light, dark, line, lw: r * .03, dir: [-.45, .85], seed: seed + i + k * 9 }); g.save(); g.globalAlpha = .4; for (const b of [-.12, .1]) this.line(g, [at(.2, b * .5), at(.62, b)], dark || '#2a1230', r * .025); g.restore(); } }
    this.dot(g, x, y, r * .23, '#3a2210'); this.dot(g, x, y, r * .2, eye); const R = rng(seed + 5); for (let i = 0; i < 14; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r * .17; this.dot(g, x + Math.cos(a) * d, y + Math.sin(a) * d, r * .026, i % 2 ? '#fff0b0' : '#8a5518'); }
  }
  // one last glaze over a finished picture, so everything in it stands in the same light: warm from the upper left, cool in the far corner, with the marks of a wide brush
  glaze(g, w, h, { warm = '255,226,160', cool = '30,14,50', a = .3, seed = 7 } = {}) {
    const R = rng(seed), q = g.createRadialGradient(-w * .28, h * .3, 0, -w * .1, h * .1, Math.hypot(w, h) * .62); g.save(); q.addColorStop(0, `rgba(${warm},${a})`); q.addColorStop(.42, `rgba(${warm},${a * .15})`); q.addColorStop(.55, `rgba(${cool},0)`); q.addColorStop(1, `rgba(${cool},${a * 1.1})`); g.fillStyle = q; g.fillRect(-w / 2, -h / 2, w, h);
    for (let i = 0; i < Math.min(700, w * h * 90); i++) { const x = (R() - .5) * w, y = (R() - .5) * h, l = .05 + R() * .16, t = .5 + (R() - .5) * .8; g.strokeStyle = R() < .5 ? 'rgba(255,240,205,.1)' : 'rgba(40,20,40,.08)'; g.lineWidth = .008 + R() * .022; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(t) * l * .5, y + Math.sin(t) * l * .5 + .012, x + Math.cos(t) * l, y + Math.sin(t) * l); g.stroke(); } g.restore();
  }
  // years of handling, drawn last over a painted face: dirt in the corners, fine cracks, and paint chipped back to `under` along the edges. much: 0 to 1
  aged(g, w, h, { under = '#7a5230', much = .5, cracks = .5, dirt = '#2a1608', seed = 3 } = {}) {
    const R = rng(seed), m = Math.min(w, h); g.save(); for (const [x0, y0, x1, y1] of [[-w / 2, 0, -w / 2 + m * .3, 0], [w / 2, 0, w / 2 - m * .3, 0], [0, -h / 2, 0, -h / 2 + m * .3], [0, h / 2, 0, h / 2 - m * .3]]) { const q = g.createLinearGradient(x0, y0, x1, y1), c = new THREE.Color(dirt), k = a => `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`; q.addColorStop(0, k(.42 * much + .06)); q.addColorStop(.35, k(.14 * much)); q.addColorStop(1, k(0)); g.fillStyle = q; g.fillRect(-w / 2, -h / 2, w, h); }
    g.strokeStyle = dirt; for (let i = 0; i < w * h * 9 * cracks; i++) { let x = (R() - .5) * w, y = (R() - .5) * h, a = R() * TAU; g.globalAlpha = .1 + R() * .16; g.lineWidth = .004 + R() * .005; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { a += (R() - .5) * 1.3; x += Math.cos(a) * .06; y += Math.sin(a) * .06; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < (w + h) * 9 * much; i++) { const side = R() < w / (w + h), e = R() < .5 ? -1 : 1, t = R() < .35 ? (R() < .5 ? -.5 : .5) * (1 - R() * .12) : R() - .5, d = R() * R() * m * .045, x = side ? t * w : e * (w / 2 - d), y = side ? e * (h / 2 - d) : t * h, s = .012 + R() * R() * .05; const P = Array.from({ length: 7 }, (_, k) => { const a = k / 7 * TAU, q = s * (.5 + R() * .8); return [x + Math.cos(a) * q * (side ? 1.9 : 1), y + Math.sin(a) * q * (side ? 1 : 1.9)]; }); g.globalAlpha = .85; this.poly(g, P, under); g.globalAlpha = .5; this.line(g, P.slice(3, 7), dirt, .006); } g.restore();
  }
  words(g, t, x, y, size, color, { font = 'Georgia, serif', weight = 600, align = 'center', turn = 0 } = {}) { g.save(); g.translate(x, y); g.rotate(turn); g.scale(size / 100, -size / 100); g.fillStyle = color; g.font = `${weight} 100px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(t, 0, 0); g.restore(); }
  grain(g, w, h, color, { a = .16, n = 60, seed = 3, up = false } = {}) { const R = rng(seed), L = up ? h : w, T = up ? w : h; g.save(); g.globalAlpha = a; g.strokeStyle = color; for (let i = 0; i < n; i++) { const y = (R() - .5) * T, k = (R() - .5) * .3; g.lineWidth = .006 + R() * .018; g.beginPath(); for (let j = 0; j <= 8; j++) { const x = (j / 8 - .5) * L, q = y + Math.sin(j * .9 + i) * .03 + k * (j / 8 - .5); up ? g.lineTo(q, x) : g.lineTo(x, q); } g.stroke(); } g.restore(); }
  border(g, w, h, t, a, b, n = 0) { g.save(); g.lineWidth = t; g.strokeStyle = a; g.strokeRect(-w / 2 + t / 2, -h / 2 + t / 2, w - t, h - t); if (n) { const cell = t * .8; g.fillStyle = b; for (const [L, up] of [[w, 0], [h, 1]]) { const k = Math.round(L / cell / 2) * 2; for (let i = 0; i < k; i++) if (i % 2) for (const s of [-1, 1]) { const x = -L / 2 + (i + .5) * L / k, y = s * ((up ? w : h) / 2 - t / 2); g.save(); g.translate(up ? y : x, up ? x : y); g.rotate(Math.PI / 4); g.fillRect(-t * .22, -t * .22, t * .44, t * .44); g.restore(); } } } else if (b) { g.lineWidth = t * .18; g.strokeStyle = b; for (const k of [.12, .88]) g.strokeRect(-w / 2 + t * k, -h / 2 + t * k, w - t * k * 2, h - t * k * 2); } g.restore(); }
  burl(g, w, h, { base = '#a85c2c', dark = '#4a1f0e', light = '#d98d4a', n = 1, seed = 5 } = {}) {            // burl wood: swirling grain full of little eyes
    const R = rng(seed), A = w * h; g.save(); g.fillStyle = base; g.fillRect(-w / 2, -h / 2, w, h); const E = Array.from({ length: Math.round(A * 3.2 * n) }, () => [(R() - .5) * w, (R() - .5) * h, .03 + R() * R() * .13]);
    for (let i = 0; i < A * 5; i++) { g.globalAlpha = .1; this.dot(g, (R() - .5) * w, (R() - .5) * h, .1 + R() * .4, R() < .5 ? light : dark); } g.globalAlpha = .3; for (let i = 0; i < A * 16; i++) { let x = (R() - .5) * w, y = (R() - .5) * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { let vx = .06, vy = .02; for (const e of E) { const dx = x - e[0], dy = y - e[1], d = dx * dx + dy * dy + .004; if (d < .16) { vx += -dy * e[2] * .035 / d; vy += dx * e[2] * .035 / d; } } const l = Math.hypot(vx, vy) || 1; x += vx / l * .06; y += vy / l * .06; g.lineTo(x, y); } g.lineWidth = .008 + R() * .014; g.strokeStyle = R() < .62 ? dark : light; g.stroke(); }
    for (const [x, y, r] of E) { g.globalAlpha = .55; for (let k = 3; k > 0; k--) this.dot(g, x, y, r * k * .33, null, k % 2 ? dark : light, .01); g.globalAlpha = .85; this.dot(g, x, y, r * .22, dark); } g.restore();
  }
  // yosegi: the wood mosaics of Hakone. s is the size of one tile; C a list of woods, light to dark
  yosegi(g, w, h, name, s, C) {
    const [a, b, c, d = C[0], e = C[1]] = C, X = w / 2 + s * 2, Y = h / 2 + s * 2, P = (pts, f) => this.poly(g, pts, f, f, .006); g.save(); g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip(); g.fillStyle = a; g.fillRect(-w / 2, -h / 2, w, h);
    const each = (dx, dy, f) => { let j = 0; for (let y = -Math.ceil(Y / dy) * dy; y <= Y; y += dy, j++) { let i = 0; for (let x = -Math.ceil(X / dx) * dx; x <= X; x += dx, i++) f(x, y, i, j); } };
    if (name === 'checks') each(s, s, (x, y, i, j) => { P(this.rect(s, s, x, y), [a, b, c][(i + j * 2) % 3]); P(this.rect(s * .44, s * .44, x, y), [c, a, d][(i + j * 2) % 3]); });
    else if (name === 'triangles') each(s, s * .866, (x, y, i, j) => { const o = j % 2 ? s / 2 : 0; P([[x + o - s / 2, y], [x + o + s / 2, y], [x + o, y + s * .866]], [b, c, d][(i + j) % 3]); });
    else if (name === 'boxes') { const r = s * .577; each(s, r * 1.5, (x, y, i, j) => { x += j % 2 ? s / 2 : 0; const p = k => [x + Math.sin(k * TAU / 6) * r, y + Math.cos(k * TAU / 6) * r]; P([[x, y], p(5), p(0), p(1)], a); P([[x, y], p(1), p(2), p(3)], b); P([[x, y], p(3), p(4), p(5)], c); }); }
    else if (name === 'hemp') { const r = s * .577; each(s, r * 1.5, (x, y, i, j) => { x += j % 2 ? s / 2 : 0; for (let k = 0; k < 6; k++) { const q = t => [x + Math.sin(t * TAU / 6) * r, y + Math.cos(t * TAU / 6) * r], m = [(x + q(k)[0] + q(k + 1)[0]) / 3, (y + q(k)[1] + q(k + 1)[1]) / 3]; P([[x, y], q(k), m], k % 2 ? b : c); P([[x, y], m, q(k + 1)], k % 2 ? a : d); P([q(k), q(k + 1), m], e); } }); }
    else if (name === 'waves') each(s, s * .28, (x, y, i, j) => { x += j % 2 ? s / 2 : 0; y = -y; [[.5, c], [.41, a], [.32, b], [.22, a], [.12, c]].forEach(([r, f]) => this.dot(g, x, y, s * r, f)); });
    else if (name === 'arrows') each(s, s, (x, y, i, j) => { P([[x - s / 2, y - s / 2], [x, y], [x, y + s], [x - s / 2, y + s / 2]], [b, a, c][j % 3]); P([[x + s / 2, y - s / 2], [x, y], [x, y + s], [x + s / 2, y + s / 2]], [c, d, b][j % 3]); });
    else if (name === 'stars') each(s, s, (x, y, i, j) => { P(this.rect(s, s, x, y), (i + j) % 2 ? b : c); P(this.star(8, s * .47, s * .25).map(q => [q[0] + x, q[1] + y]), (i + j) % 2 ? c : a); P(this.star(4, s * .24, s * .1).map(q => [q[0] + x, q[1] + y]), d); });
    else if (name === 'weave') each(s, s, (x, y, i, j) => { const u = (i + j) % 2; for (let k = 0; k < 3; k++) P(u ? this.rect(s, s / 3, x, y + (k - 1) * s / 3) : this.rect(s / 3, s, x + (k - 1) * s / 3, y), [b, a, c][k]); });
    g.restore(); this.grain(g, w, h, '#2a120a', { a: .1, n: Math.round(h * 26) });
  }
}
