// The workshop for puzzle boxes: wood, brass, inlay and glass, and the shapes they are cut into.
// Everything is in box units (a box is about 6 across), and every flat face carries its own size as its texture position,
// so wood grain keeps one scale and a painted face lines up with the shape it is on: 0,0 is its middle, x right, y up.
import * as THREE from 'three';
import { rng } from './cut.js';

const TAU = Math.PI * 2, V2 = (x, y) => new THREE.Vector2(x, y);
export const WOODS = { honey: '#d9a866', maple: '#ecd3a4', cherry: '#a8532f', walnut: '#6b4229', dark: '#3a2118', olive: '#8d8a4a', rose: '#7a2f2a', green: '#5f7f5a', grey: '#8f8a7c', cream: '#f3e6c8', black: '#201512' };

export class Workshop {
  constructor(tex, r) { this.tex = tex; this.max = Math.min(8, r.capabilities.getMaxAnisotropy()); this.M = new Map(); this.bin = []; this.THREE = THREE; this.rng = rng; }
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
    const s = Math.min(px, max / Math.max(w, h)), mk = d => { const c = document.createElement('canvas'); c.width = Math.max(8, Math.round(w * s)); c.height = Math.max(8, Math.round(h * s)); const g = c.getContext('2d'); g.setTransform(c.width / w, 0, 0, -c.height / h, c.width / 2, c.height / 2); g.lineJoin = g.lineCap = 'round'; d(g); return c; };
    const tex = (c, srgb) => { const t = this.keep(new THREE.CanvasTexture(c)); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = this.max; t.repeat.set(1 / w, 1 / h); t.offset.set(.5, .5); return t; };
    const c = mk(g => { if (base) { g.fillStyle = base; g.fillRect(-w / 2, -h / 2, w, h); } draw(g, w, h); }), map = tex(c, true), o = { map, roughness: .66 - gloss * .34, clearcoat: gloss * .8, clearcoatRoughness: .25, envMapIntensity: 1 };
    if (relief) { o.bumpMap = map; o.bumpScale = relief; } if (metal) { const t = tex(mk(g => { g.fillStyle = '#000'; g.fillRect(-w / 2, -h / 2, w, h); metal(g, w, h); })); o.metalnessMap = t; o.metalness = 1; }
    return this.keep(new THREE.MeshPhysicalMaterial(o));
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
