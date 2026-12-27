// Spoilers: how this box opens is in here.
const W = 5.8, H = 3.4, D = 4.4, FOOT = [-2.25, -1.4, -1.6], WIND = [0, .15, -2.1], Z = 2.1, LID = [0, 1.62, -1.2], TOP = 1.35, TAU = Math.PI * 2;      // body from y -1.15 to TOP, 5.6 wide and 4.2 deep. LID is the hinge
export const TUNE = [0, 2, 1, 3, 2], PITCH = [0, 4, 7, 12], BELLS = [[-1.85, 2], [-.62, 0], [.68, 3], [1.85, 1]], NAME = ['lowest', 'low', 'high', 'highest'];      // BELLS: [x, how high it sounds], and a bigger bell sounds lower: radius SIZE
export const SIZE = [.56, .47, .39, .31];
const next = (n, k) => { const L = [...TUNE.slice(0, n), k]; for (let m = Math.min(L.length, TUNE.length); m > 0; m--) if (TUNE.slice(0, m).every((q, i) => q === L[L.length - m + i])) return m; return 0; };      // how much of the tune the last notes make

// ---- art: everything you see. Positions follow the parts below ----
const GOLD = '#e9bd5e', HINGE_Y = 1.62, BY = -.15, TUNE_Y = .925;                                   // BY: the row of bells; TUNE_Y: the five birds on their wires
const HUE = ['#c22748', '#2f67d8', '#f2b417', '#8e3fb4'];                                             // by pitch: rose, bluebell, sunflower, thistle
const oval = (rx, rz, cy = .1, n = 72) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * TAU) * rx, Math.sin(i / n * TAU) * rz + cy]);
const rrect = (w, d, r, y, n = 8) => { const L = []; for (const [cx, cz, a] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let k = 0; k <= n; k++) { const t = (a + k / n) * Math.PI / 2; L.push([cx * (w / 2 - r) + Math.cos(t) * r, y, cz * (d / 2 - r) + Math.sin(t) * r]); } return L; };
const flat = (m, y, z = 0) => { m.rotation.x = -Math.PI / 2; m.position.set(0, y, z); return m; };       // a front-facing plate laid on its back
const bead = (K, r, mat, at, n = 12) => K.mesh(new K.THREE.SphereGeometry(r, n, Math.round(n * .7)), mat, at);
const pearls = (K, pts, r, mat) => K.fuse(pts.map(p => bead(K, r, mat, p, 8)));
const along = (A, B, n) => Array.from({ length: n }, (_, i) => A.map((q, k) => q + (B[k] - q) * (i + .5) / n));
// ---- the painter's brushes
// every enamel is painted three times: its colors, where it's metal (gold under clear enamel shines, opaque paint doesn't) and its relief
let MODE = 'map';
const au = () => MODE === 'map' ? GOLD : '#fff', flatInk = () => MODE === 'metal' ? '#181818' : '#b0b0b0';
const guil = (K, g, w, h, { cx = 0, cy = 0, deep = '#030a34', mid = '#0c237c', hi = '#2058c0' } = {}) => {           // blue enamel over engine-turned gold
  if (MODE !== 'map') { g.fillStyle = MODE === 'metal' ? '#dcdcdc' : '#808080'; g.fillRect(-w / 2, -h / 2, w, h); return; }
  const R = Math.hypot(w, h), gr = g.createRadialGradient(cx, cy, 0, cx, cy, R * .62); gr.addColorStop(0, hi); gr.addColorStop(.55, mid); gr.addColorStop(1, deep); g.fillStyle = gr; g.fillRect(-w / 2, -h / 2, w, h);
  g.save(); for (let i = 0; i < 120; i++) { const a = i / 120 * TAU, c = i % 2 ? 'rgba(150,200,255,.17)' : 'rgba(0,6,40,.2)'; K.line(g, Array.from({ length: 40 }, (_, j) => { const r = .1 + j / 39 * R, q = a + Math.sin(r * 9) * .022; return [cx + Math.cos(q) * r, cy + Math.sin(q) * r]; }), c, .016); }
  for (let r = .24; r < R; r += .2) K.line(g, Array.from({ length: 181 }, (_, j) => { const a = j / 180 * TAU, q = r + .028 * Math.sin(a * 36); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }), 'rgba(190,220,255,.24)', .01); g.restore(); };
const isGold = c => c === GOLD || c === '#fff' || c === '#f0cc78';
const leaf = (K, g, x, y, a, l, w, fill) => {
  if (MODE === 'map' && !isGold(fill)) { K.leaf(g, x, y, l, a, fill, { wide: w / l * .72, line: '#d9b45a', lw: l * .022, vein: '#eaf6b0', seed: Math.round(x * 90 + y * 70 + 200), streaks: .7 }); return; }
  g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .4, w, l, 0); g.quadraticCurveTo(l * .5, -w, 0, 0); g.fillStyle = isGold(fill) ? au() : flatInk(); g.fill(); g.restore(); };
const bloom = (K, g, x, y, r, c, heart = '#ffd766', n = 6) => {      // a painted flower: shaded petals, a gold wire round each, a fleck of light
  if (c === '#fff') { K.dot(g, x, y, r, '#fff'); return; } if (MODE !== 'map') { K.dot(g, x, y, r * .96, flatInk()); K.dot(g, x, y, r * .2, MODE === 'high' ? '#fff' : '#181818'); return; }
  K.bloom(g, x, y, r * 1.05, c, { n, rows: r > .065 ? 2 : 1, eye: heart, line: '#ecc565', cup: .12, seed: Math.round(x * 80 + y * 60 + 300), turn: x * 3 });
  K.dot(g, x - r * .34, y + r * .42, r * .09, 'rgba(255,255,255,.75)'); };
const curl = (K, g, x, y, s, a, turn, color = au(), lw = .03) => { const P = []; let q = a, px = x, py = y; for (let i = 0; i < 46; i++) { P.push([px, py]); const l = s * .075 * (1 - i / 60); px += Math.cos(q) * l; py += Math.sin(q) * l; q += turn * (.02 + i * i * .00013); } K.line(g, P, color, lw); K.dot(g, px, py, lw * .9, color); for (let i = 6; i < 30; i += 8) leaf(K, g, ...P[i], a + turn * (i * .07 - 1.1), s * .26 * (1 - i / 50), s * .09, color); };
const spray = (K, g, x, y, s, a = 0, seed = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); curl(K, g, 0, 0, .6, .25, 1); curl(K, g, 0, 0, .6, Math.PI - .25, -1); for (const [u, v, q] of [[-.3, .14, 2.6], [.3, .14, .5], [-.14, -.14, 4.1], [.18, -.15, 5.3], [0, .26, 1.6]]) leaf(K, g, u * .4, v * .4, q, .28, .11, seed % 2 ? '#3f9a50' : '#2f8a68');
  bloom(K, g, 0, .03, .17, ['#f2efe6', '#e8688a', '#f0b53c'][seed % 3], seed % 3 === 2 ? '#8a3a1c' : '#ffd766'); bloom(K, g, -.26, -.03, .09, '#e8688a', '#fff2c4', 5); bloom(K, g, .27, -.04, .1, '#9cc4f4', '#ffd766', 5); g.restore(); };
const frame = (K, g, w, h, color, r = .14, inset = .06) => { K.poly(g, K.rect(w - inset * 2, h - inset * 2, 0, 0, r), null, color, .045); K.poly(g, K.rect(w - inset * 2 - .14, h - inset * 2 - .14, 0, 0, r), null, color, .014); };
const paintG = (K, w, h, bg, gild, o = {}) => { const m = K.paint(w, h, g => { bg?.(g); gild(g, GOLD, false); }, { gloss: 1, metal: g => gild(g, '#fff', true), ...o }); m.envMapIntensity = .6; m.roughness = .3; return m; };     // gild(g, colour, onlyGold): drawn twice, so the gold shines like gold
const enamel = (K, w, h, bg, gild, tex, { px = 250, ...o } = {}) => {
  const run = mode => g => { MODE = mode; if (mode === 'high') { g.fillStyle = '#808080'; g.fillRect(-w / 2, -h / 2, w, h); } bg?.(g); gild(g, au(), mode !== 'map'); MODE = 'map'; };
  const m = K.surface(w, h, { paint: run('map'), metal: run('metal'), high: run('high'), tex, depth: .014, fine: .009, puff: .012, gloss: .8, coat: 1, px, npx: 140, ...o }); m.metalness = .7; m.envMapIntensity = .7; m.emissiveMap = m.map; m.emissive = new K.THREE.Color('#ffffff'); m.emissiveIntensity = .1; return m; };
// a panel: thin, lying on a wall that faces `dir`
const wall = (K, w, h, mat, at, dir) => { const m = K.plate(K.rect(w, h), .02, mat, { bevel: 0 }); m.position.set(...at); m.rotation.y = Math.atan2(dir[0], dir[2]); return m; };

// ---- the four bells: each a flower of its own shape
const BELL = [   // [profile as (radius, height) in units of r, petals, how far the rim waves, how pointed, flare]
  { P: [[0, .92], [.3, .88], [.56, .7], [.68, .4], [.74, .02], [.82, -.3], [.98, -.55], [1, -.66]], n: 10, wave: .1, sharp: 1 },
  { P: [[0, 1], [.24, .96], [.45, .76], [.5, .4], [.52, 0], [.6, -.32], [.82, -.52], [1.06, -.62]], n: 8, wave: .26, sharp: 3 },
  { P: [[0, .8], [.38, .76], [.68, .55], [.8, .2], [.82, -.15], [.88, -.36], [.98, -.5]], n: 18, wave: .2, sharp: 4 },
  { P: [[0, .98], [.28, .92], [.56, .68], [.74, .28], [.76, -.04], [.62, -.3], [.7, -.46], [.9, -.66]], n: 13, wave: .5, sharp: 5 },
];
const bellMesh = (K, r, k) => {
  const B = BELL[k], T = K.THREE, seg = 80, P = B.P.map(p => new T.Vector2(Math.max(.001, p[0] * r * .93), p[1] * r * .86)), g = new T.LatheGeometry(P, seg), p = g.attributes.position, n = P.length, low = P[n - 1].y, high = P[0].y;
  for (let i = 0; i <= seg; i++) for (let j = 0; j < n; j++) { const q = i * n + j, t = Math.max(0, (j / (n - 1) - .55) / .45), a = i / seg * TAU, w = 1 - Math.abs(Math.sin(a * B.n / 2)) ** (1 / B.sharp) ; p.setY(q, p.getY(q) - B.wave * r * t * t * (w * 2 - .6) * .8); p.setX(q, p.getX(q) * (1 + B.wave * .35 * t * t * w)); p.setZ(q, p.getZ(q) * (1 + B.wave * .35 * t * t * w)); }
  g.computeVertexNormals(); const u = g.attributes.uv, W = TAU * r, H = r * 1.8; for (let i = 0; i <= seg; i++) for (let j = 0; j < n; j++) u.setXY(i * n + j, ((i / seg + .5) % 1 - .5) * W, (P[j].y - (high + low) / 2)); // 0 is the front
  for (let j = 0; j < n; j++) u.setX((seg / 2) * n + j, W / 2);
  const skin = K.paint(W, H, c => { const C = HUE[k], gr = c.createLinearGradient(0, -H / 2, 0, H / 2); gr.addColorStop(0, C); gr.addColorStop(1, ['#6e0d26', '#16307a', '#c46a00', '#4c1670'][k]); c.fillStyle = gr; c.fillRect(-W / 2, -H / 2, W, H);
    for (let i = -3; i <= 3; i++) { const x = i * r * .62; if (k === 0) { if (i % 2 === 0) { bloom(K, c, x, r * .05, r * .3, '#ff9ab0', '#ffd766', 5); leaf(K, c, x + r * .22, -r * .12, -.6, r * .34, r * .12, '#3c8a4a', '#bfe0a0'); leaf(K, c, x - r * .22, -r * .12, 3.7, r * .34, r * .12, '#3c8a4a', '#bfe0a0'); } else K.dot(c, x, r * .28, r * .07, '#ffd9de'); }
      else if (k === 1) { K.line(c, [[x * .55, r * .65], [x * .62, -r * .5]], 'rgba(200,230,255,.75)', r * .05); K.dot(c, x * .55 + r * .17, r * .05, r * .055, '#eaf6ff'); }
      else if (k === 2) { for (let j = 0; j < 3; j++) { leaf(K, c, x * .6, r * .55, -1.57 + (j - 1) * .24, r * .72, r * .09, '#ffd94a', '#a85a00'); } K.dot(c, x * .6, r * .5, r * .17, '#6b3208', '#3a1804', r * .04); }
      else { for (let j = -3; j <= 3; j++) K.line(c, [[x * .5 + j * r * .02, -r * .08], [x * .5 + j * r * .09, -r * .62]], j % 2 ? '#f3c9ff' : '#d58cf0', r * .035); for (const s of [-1, 1]) K.line(c, [[x * .5, r * .48 + s * r * .2], [x * .5 + r * .22, r * .3], [x * .5 - r * .02, r * .48 - s * r * .2]], '#5fae6a', r * .045); } }
    for (const y of [.66, -.52]) K.line(c, [[-W / 2, y * r], [W / 2, y * r]], GOLD, r * .045); }, { gloss: 1, px: 260 });
  skin.side = T.DoubleSide; const gold = K.metal('gold'), rim = P[n - 1], bellG = K.group(K.mesh(g, skin));
  const lip = Array.from({ length: 100 }, (_, i) => { const a = i / 100 * TAU, w = 1 - Math.abs(Math.sin(a * B.n / 2)) ** (1 / B.sharp), q = rim.x * (1 + B.wave * .35 * w); return [Math.sin(a) * q, rim.y - B.wave * r * (w * 2 - .6) * .8, Math.cos(a) * q]; });
  bellG.add(K.tube(lip, r * .034, gold, { closed: true, seg: 100 }), bead(K, r * .17, gold, [0, low - r * .08, r * .3]), K.lie(K.rod(r * .03, r * .5, gold, { at: [0, low + r * .12, r * .2], seg: 8 }), [0, 1, .3]));
  bellG.add(K.lathe([[0, -.04], [.2, -.02], [.19, .04], [.1, .08], [.07, .13], [0, .14]].map(q => [q[0] * r, q[1] * r + high]), gold, { seg: 20 }), K.hoop(r * .1, r * .035, gold, [0, high + r * .2, 0])); return bellG;
};

// ---- feet: a gold ball in a three-clawed grip, under a cap of leaves
const footMesh = (K, s = 1) => {
  const gold = K.metal('gold'), M = [K.lathe([[0, 0], [.27, 0], [.3, -.035], [.22, -.075], [.13, -.1], [.1, -.17], [0, -.19]], gold, { seg: 32 }), bead(K, .19, K.metal('gold', .1), [0, -.34, 0], 24)];
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, q = K.ball(1, gold, [Math.sin(a) * .22, -.075, Math.cos(a) * .22]); q.scale.set(.06, .025, .1); q.rotation.set(.5, a, 0, 'YXZ'); M.push(q); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5, P = [[.07, -.11], [.2, -.17], [.245, -.3], [.2, -.45], [.13, -.515]].map(([r, y]) => [Math.sin(a) * r, y, Math.cos(a) * r]); M.push(K.tube(P, .033, gold, { seg: 12 }), K.lie(K.lathe([[0, 0], [.036, 0], [.022, .04], [0, .09]], gold, { at: P[4], seg: 10 }), [-Math.sin(a), -.5, -Math.cos(a)])); }
  const G = K.group(K.fuse(M.filter((m, i) => i !== 1)), M[1]); G.scale.setScalar(s); return G;
};
const stem = (K, L) => { const gold = K.metal('gold'), G = K.group(K.rod(.038, L, gold, { at: [0, L / 2, 0], seg: 16 }), K.rod(.075, .05, gold, { at: [0, .03, 0], seg: 20 }), K.rod(.055, .04, gold, { at: [0, L * .45, 0], seg: 20 }), K.slab(.09, .12, .09, gold, { r: .012, at: [0, L - .05, 0] }), K.slab(.11, .075, .045, gold, { r: .01, at: [.075, L - .22, 0] }), K.slab(.08, .06, .045, gold, { r: .01, at: [.065, L - .36, 0] })); return G; };

// ---- the butterfly: built facing front, then turned to face the back
const wing = (K, pts, w, h, x, y, paint) => { const q = K.plate(pts, .035, K.paint(w, h, paint, { gloss: 1, px: 300 }), { side: K.metal('gold'), bevel: .006 }); q.position.set(x, y, 0); return q; };
const butterfly = K => {
  const gold = K.metal('gold'), G = new K.THREE.Group();
  for (const s of [-1, 1]) for (const up of [1, 0]) {
    const base = up ? [[.02, .04], [.14, .3], [.34, .46], [.54, .47], [.62, .36], [.56, .2], [.6, .08], [.42, 0], [.02, -.02]] : [[.02, -.02], [.4, -.02], [.5, -.16], [.44, -.34], [.3, -.42], [.2, -.34], [.1, -.3], [.02, -.1]];
    const pts = base.map(([a, b]) => [a * s, b]); if (s < 0) pts.reverse(); const cx = s * (up ? .32 : .25), cy = up ? .22 : -.2, loc = pts.map(([a, b]) => [a - cx, b - cy]);
    G.add(wing(K, loc, .66, .5, cx, cy, g => { const rg = g.createRadialGradient(-cx, -cy, 0, -cx, -cy, .66); rg.addColorStop(0, '#0c6f86'); rg.addColorStop(.45, '#19b0a8'); rg.addColorStop(.75, '#e8902a'); rg.addColorStop(1, '#b8223c'); g.fillStyle = rg; g.fillRect(-.33, -.25, .66, .5);
      for (const [a, b] of base) { K.line(g, [[-cx, -cy], [a * s * .95 - cx, b * .95 - cy]], GOLD, .014); K.dot(g, a * s * .86 - cx, b * .86 - cy, .028, '#fdf5df', '#3a1608', .008); } K.poly(g, loc, null, '#241016', .05); K.poly(g, loc, null, GOLD, .016); }));
    for (const [a, b, r, c] of up ? [[.4, .3, .065, '#c81e50'], [.26, .17, .04, '#2a6be0']] : [[.3, -.2, .05, '#2ea866']]) { G.add(bead(K, r, K.jewel(c), [a * s, b, .02], 20), K.hoop(r, .012, gold, [a * s, b, .028])); }
  }
  const body = K.lathe([[0, -.3], [.035, -.27], [.06, -.14], [.05, -.02], [.075, .06], [.065, .16], [.03, .19], [.058, .23], [.052, .28], [0, .31]], gold, { seg: 24 }); body.position.z = .02; G.add(body, ...[-1, 1].flatMap(s => [K.tube([[s * .02, .28, .02], [s * .08, .42, .04], [s * .18, .5, .03]], .009, gold, { seg: 16 }), bead(K, .022, K.jewel('#f4efe2'), [s * .18, .5, .03]), bead(K, .022, K.plain('#160a08', { rough: .1, coat: 1 }), [s * .035, .27, .06])]));
  G.rotation.y = Math.PI; G.position.set(WIND[0], WIND[1] - .02, WIND[2] - .165); const px = WIND[0] + .5, py = WIND[1] + .32, z = WIND[2] - .13;
  return K.group(G, K.tube([[WIND[0] + .03, WIND[1] + .03, z], [WIND[0] + .24, WIND[1] + .22, z], [px, py, z]], .03, gold, { seg: 16 }), K.face(K.plate({ c: [0, 0], r: .085 }, .06, gold), [0, 0, -1]).translateX(0));
};
const butterflyPart = K => { const G = butterfly(K), pin = G.children[2]; pin.position.set(WIND[0] + .5, WIND[1] + .32, WIND[2] - .13); pin.add(K.ball(.035, K.jewel('#c81e50'), [0, 0, .04])); return G; };

// ---- the singing bird, facing right. Stands on a round gold stage that comes up with her
const feathers = (K, g, w, h, base, edge, belly) => { const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, belly); gr.addColorStop(.45, base); gr.addColorStop(1, edge); g.fillStyle = gr; g.fillRect(-w / 2, -h / 2, w, h); const R = K.rng(11);
  for (let y = h / 2, j = 0; y > -h / 2; y -= h / 17, j++) for (let x = -w / 2 + (j % 2) * w / 56; x < w / 2; x += w / 28) { g.beginPath(); g.moveTo(x - w / 56, y); g.quadraticCurveTo(x, y - h / 9, x + w / 56, y); g.strokeStyle = 'rgba(80,0,6,.34)'; g.lineWidth = .007; g.stroke(); K.line(g, [[x, y - .008], [x + (R() - .5) * .02, y - h / 22]], 'rgba(255,190,150,.4)', .006); } };
const egg3 = (K, rx, ry, rz, mat, w, h, at) => { const g = new K.THREE.SphereGeometry(1, 36, 24); if (w) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) - .5) * w, (u.getY(i) - .5) * h); } const m = K.mesh(g, mat, at); m.scale.set(rx, ry, rz); return m; };
const quill = (K, l, w, t, mat) => K.plate([[0, w * .35], [l * .3, w * .6], [l * .7, w * .48], [l * .93, w * .25], [l, 0], [l * .92, -w * .25], [l * .65, -w * .48], [l * .25, -w * .45], [0, -w * .25]], t, mat, { bevel: t * .35 });
const songster = K => {
  const gold = K.metal('gold'), red = K.paint(2, 1, g => feathers(K, g, 2, 1, '#cf1f24', '#8c0a1a', '#ff7a45'), { gloss: .35, px: 500 }), F = ['#d3242a', '#a80f20', '#7a0818'].map(c => K.plain(c, { rough: .4, coat: .5 })), black = K.plain('#190d0c', { rough: .5 }), orange = K.plain('#f59a1e', { rough: .25, coat: 1 }), leg = K.plain('#8a5a3a', { rough: .5 });
  const body = egg3(K, .31, .235, .22, red, 2, 1, [-.02, .42, 0]); body.rotation.z = .55; const neck = egg3(K, .17, .2, .16, red, 2, 1, [.13, .58, 0]); neck.rotation.z = -.2;
  const head = egg3(K, .185, .175, .165, red, 2, 1, [.19, .73, 0]);
  const mask = [-1, 1].map(s => { const m = egg3(K, .085, .075, .05, black, 0, 0, [.31, .715, s * .085]); m.rotation.y = s * .5; return m; });
  const chin = egg3(K, .07, .07, .07, black, 0, 0, [.32, .675, 0]);
  const eyes = [-1, 1].flatMap(s => [bead(K, .037, gold, [.29, .755, s * .128]), bead(K, .032, K.plain('#050202', { rough: .04, coat: 1 }), [.295, .756, s * .142]), bead(K, .008, K.plain('#ffffff', { glow: .9 }), [.308, .77, s * .17])]);
  const crest = [[0, .02, .1, 1], [-.06, .012, .085, .85], [-.12, -.005, .07, .7]].map(([x, y, w, q], i) => { const m = quill(K, .25 * q, w, .06 - i * .012, F[i ? 1 : 0]); m.position.set(.18 + x, .85 + y, 0); m.rotation.z = 2.05 + i * .28; return m; });
  const upper = K.lie(K.lathe([[0, 0], [.072, 0], [.056, .055], [.03, .11], [0, .17]], orange, { seg: 24 }), [1, -.1, 0]); upper.position.set(.335, .72, 0); upper.scale.z = .85;
  const beak = new K.THREE.Group(); beak.name = 'beak'; beak.position.set(.34, .69, 0); const low = K.lie(K.lathe([[0, 0], [.048, 0], [.028, .055], [0, .12]], orange, { seg: 20 }), [1, -.22, 0]); beak.add(low);
  const wings = [['wingL', -1], ['wingR', 1]].map(([name, s]) => { const W = new K.THREE.Group(); W.name = name; W.position.set(.08, .55, s * .175);
    const lay = (l, w, mat, x, y, z, a) => { const q = quill(K, l, w, .022, mat); q.position.set(x, y, s * z); q.rotation.set(0, s * -.1, Math.PI + a); W.add(q); };
    for (let i = 0; i < 5; i++) lay(.5 - i * .045, .075, F[2], -.06, -.06 - i * .027, .04 + i * .002, .18 + i * .06); for (let i = 0; i < 4; i++) lay(.34 - i * .03, .085, F[1], -.02, -.015 - i * .036, .068, .24 + i * .1); for (let i = 0; i < 3; i++) lay(.17, .082, F[0], .02, 0 - i * .045, .09, .2 + i * .22);
    const sh = egg3(K, .14, .09, .05, F[0], 0, 0, [-.06, -.02, s * .055]); sh.rotation.z = .45; W.add(sh); return W; });
  const tail = new K.THREE.Group(); tail.name = 'tail'; tail.position.set(-.2, .34, 0); for (let i = -2; i <= 2; i++) { const q = quill(K, .5 - Math.abs(i) * .04, .11, .022, F[i % 2 ? 2 : 1]); q.rotation.set(0, i * .14, Math.PI - .42, 'YXZ'); q.position.set(0, -Math.abs(i) * .008, i * .028); tail.add(q); const rib = K.tube([[0, 0, 0], [-.42 + Math.abs(i) * .03, .187 - Math.abs(i) * .012, i * .06]], .006, gold, { seg: 4 }); rib.position.set(0, -Math.abs(i) * .008 + .012, i * .028); tail.add(rib); }
  const legs = [-1, 1].flatMap(s => [K.tube([[.0, .26, s * .08], [.05, .13, s * .095], [.04, .025, s * .1]], .02, leg, { seg: 10 }), ...[-.5, .15, .75].map(a => K.tube([[.04, .03, s * .1], [.04 + Math.cos(a) * .07, .035, s * .1 + Math.sin(a) * .07], [.04 + Math.cos(a) * .12, .012, s * .1 + Math.sin(a) * .12]], .013, leg, { seg: 8 })), K.tube([[.04, .03, s * .1], [-.06, .014, s * .1]], .013, leg, { seg: 4 })]);
  // the stage: a disc of enamel in a gold rim, on a turned stem that runs down into the box
  const R = .68, disc = K.plate({ c: [0, 0], r: R }, .07, paintG(K, R * 2, R * 2, g => guil(K, g, R * 2, R * 2, { hi: '#3aa58a', mid: '#14705e', deep: '#063c34' }), (g, c) => { K.dot(g, 0, 0, R - .04, null, c, .06); K.dot(g, 0, 0, R - .13, null, c, .012); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; curl(K, g, Math.cos(a) * .36, Math.sin(a) * .36, .24, a, 1, c, .016); } K.dot(g, 0, 0, .3, null, c, .02); }), { side: gold, bevel: .02, seg: 48 }); flat(disc, -.036);
  const rim = K.hoop(R - .012, .02, gold); rim.rotation.x = Math.PI / 2; rim.position.y = 0;
  return K.group(body, neck, head, mask, chin, eyes, crest, upper, beak, wings, tail, legs, disc, rim, K.lathe([[0, -1.05], [.2, -1.05], [.09, -.95], [.07, -.6], [.11, -.52], [.07, -.44], [.07, -.2], [.2, -.07], [0, -.06]], gold));
};

// ---- the oval lid: a garden at dawn, and a cage with its door open
const garden = (K, g, w, h) => {
  if (MODE === 'metal') { g.fillStyle = '#000'; g.fillRect(-w / 2, -h / 2, w, h); }
  const map = MODE === 'map', soft = (x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(' + c + ',' + a + ')'); q.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }, R = K.rng(21);
  if (map) {
    const sky = g.createLinearGradient(0, -.35, 0, h / 2); sky.addColorStop(0, '#ffe0a0'); sky.addColorStop(.25, '#f8ac96'); sky.addColorStop(.6, '#a9afdc'); sky.addColorStop(1, '#3f66ac'); g.fillStyle = sky; g.fillRect(-w / 2, -h / 2, w, h);
    for (let i = 0; i < 90; i++) { const x = (R() - .5) * w, y = -.1 + R() * 1.1, l = .12 + R() * .3; K.line(g, [[x - l, y], [x, y + .02], [x + l, y + .005]], i % 2 ? 'rgba(255,238,220,.13)' : 'rgba(80,100,170,.09)', .012 + R() * .02); }
    soft(-.62, 0, .85, '255,226,140', .95); soft(-.62, 0, .3, '255,255,235', 1); K.dot(g, -.62, 0, .15, '#fffbe2');
    for (let i = 0; i < 15; i++) K.line(g, [[-.62 + Math.cos(i * .22) * .26, Math.sin(i * .22) * .26], [-.62 + Math.cos(i * .22) * (.42 + i % 3 * .12), Math.sin(i * .22) * (.42 + i % 3 * .12)]], 'rgba(255,246,205,.4)', .01);
    for (const [x, y, s] of [[-.2, .68, 1.1], [.98, .5, .85], [-1.05, .4, .75]]) { for (let i = 0; i < 16; i++) { const u = (R() - .5) * .62 * s, v = R() * .09 * s - Math.abs(u) * .16; soft(x + u, y + v, (.07 + R() * .06) * s, '255,224,214', .75); soft(x + u - .02, y + v + .03, .04 * s, '255,250,240', .8); } }
    const hill = (y, a, f, ph, c, d) => { const P = Array.from({ length: 13 }, (_, i) => { const x = -w / 2 - .2 + i / 12 * (w + .4); return [x, y + Math.sin(x * f + ph) * a]; }); K.brush(g, [...P, [w / 2 + .2, -h / 2 - .2], [-w / 2 - .2, -h / 2 - .2]], c, { light: d, dir: [-.3, .95], streaks: 1.6, seed: ph + 3 }); };
    hill(-.06, .12, 2.6, 1, '#8c9cc8', '#e6c8d8'); hill(-.22, .09, 3.4, 4, '#6f9c8c', '#d4dca8'); hill(-.42, .065, 2.2, 0, '#4f8a4c', '#c4d878'); soft(.2, -.3, .7, '255,236,200', .35); hill(-.7, .045, 4, 2, '#2a5e36', '#7aa84c');
    // a winding path
    K.brush(g, [[-.56, -h / 2 - .1], [.08, -h / 2 - .1], [-.1, -.74], [-.02, -.6], [-.24, -.46], [-.34, -.4], [-.36, -.44], [-.28, -.52], [-.14, -.6], [-.34, -.72]], '#d9b184', { light: '#fbe8c0', dir: [0, 1] });
  }
  // the old tree, in blossom
  if (map) { K.brush(g, [[-1.3, -.66], [-1.21, -.62], [-1.2, -.2], [-1.24, .05], [-1.32, .38], [-1.27, .4], [-1.15, .1], [-.94, .28], [-.91, .25], [-1.1, .02], [-1.1, -.35], [-1.08, -.62], [-.98, -.68]], '#5e3a28', { light: '#c08a5a', dir: [-.9, .3], sharp: false }); for (let i = 0; i < 170; i++) { const a = R() * TAU, r = Math.sqrt(R()) * .46, x = -1.18 + Math.cos(a) * r, y = .42 + Math.sin(a) * r * .72; K.leaf(g, x, y, .13, R() * TAU, y > .48 ? '#7fae52' : y > .32 ? '#4f8a48' : '#2c5c38', { wide: .34, streaks: .25, seed: i }); } for (let i = 0; i < 22; i++) K.bloom(g, -1.18 + (R() - .5) * .78, .42 + (R() - .5) * .52, .03 + R() * .018, '#fbdbe6', { n: 5, seed: i, eye: '#e8a83a' }); }
  // the cage, empty, with its door swung open
  const cx = .42, base = -.55, cw = .44, top = .22, bar = (P, t = .03) => { if (MODE === 'map') { K.line(g, P.map(([x, y]) => [x + .012, y - .012]), 'rgba(40,20,5,.45)', t); K.line(g, P, '#7a4c0e', t); K.line(g, P, '#e8b84a', t * .55); K.line(g, P.map(([x, y]) => [x - t * .14, y + t * .1]), '#fff0b8', t * .18); } else K.line(g, P, '#fff', t * .8); };
  bar([[cx, base], [cx, -.82]], .08); bar([[cx - .2, -.83], [cx + .2, -.83]], .065);
  if (map) { g.save(); g.beginPath(); g.moveTo(cx - cw, base); g.lineTo(cx - cw, top); g.bezierCurveTo(cx - cw, .68, cx + cw, .68, cx + cw, top); g.lineTo(cx + cw, base); g.closePath(); g.clip(); soft(cx - .12, .14, .6, '255,248,224', .7); soft(cx + .4, -.1, .45, '60,30,60', .28); g.restore(); }
  for (const k of [-1, -.67, -.34, 0, .34, .67, 1]) { const P = [[cx + k * cw, base]]; for (let j = 0; j <= 10; j++) { const t = j / 10 * Math.PI / 2; P.push([cx + k * cw * Math.cos(t), top + Math.sin(t) * .345]); } bar(P, .028); }
  for (const y of [base, -.18, top]) bar([[cx - cw - .02, y], [cx + cw + .02, y]], .055);
  bar(Array.from({ length: 17 }, (_, i) => [cx + Math.cos(i / 16 * TAU) * .055, .625 + Math.sin(i / 16 * TAU) * .055]), .028); bar([[cx - .17, -.02], [cx + .17, -.02]], .035); for (const s of [-1, 1]) bar([[cx + s * .17, -.02], [cx + s * .12, .3]], .014);
  if (map) K.poly(g, [[cx - .13, base], [cx + .13, base], [cx + .13, -.06], [cx, .04], [cx - .13, -.06]], 'rgba(50,28,58,.82)');
  const door = [[cx + .13, base], [cx + .47, base - .1], [cx + .47, -.14], [cx + .13, -.06]]; if (map) K.poly(g, door, 'rgba(255,240,200,.45)'); bar([...door, door[0]], .032); for (let i = 1; i < 4; i++) bar([[cx + .13 + i * .085, base - i * .025], [cx + .13 + i * .085, -.06 - i * .02]], .014);
  if (!map) return;
  // two red feathers she left, flowers in the grass, and roses up the side
  K.leaf(g, .0, -.37, .27, .7, '#d8242c', { wide: .16, vein: '#ffd0a0' }); K.leaf(g, -.26, .2, .2, -.35, '#d8242c', { wide: .16, vein: '#ffd0a0' });
  for (let i = 0; i < 150; i++) { const x = (R() - .5) * w * .95, y = -.6 - R() * .4; if (x > -.45 && x < .02) continue; K.line(g, [[x, y - .08], [x + (R() - .5) * .04, y], [x + (R() - .5) * .1, y + .05 + R() * .05]], ['#8cb850', '#3f7f40', '#c4d870'][i % 3], .009); }
  for (let i = 0; i < 44; i++) { const x = (R() - .5) * w * .95, y = -.62 - R() * .34; if (x > -.45 && x < .02) continue; K.leaf(g, x, y, .13, R() * TAU, '#3f7f46', { wide: .34 }); K.bloom(g, x, y, .045 + R() * .048, ['#e8566f', '#fbf0e8', '#f2b53a', '#a866d0'][i % 4], { n: 5 + i % 2, seed: i, line: 'rgba(90,30,30,.4)' }); K.dot(g, x - .02, y + .025, .007, '#fff'); }
  for (let i = 0; i < 9; i++) { const x = 1.04 + R() * .36, y = -.64 + i * .115; K.line(g, [[x + .1, y - .14], [x, y]], '#3a6a30', .022); K.leaf(g, x, y, .2, 2.4 + R(), '#3f7f46', { wide: .34 }); if (i % 2 === 0) K.bloom(g, x - .08, y + .05, .1, i % 4 ? '#f58aa0' : '#d8364e', { n: 6, rows: 3, seed: i, eye: '#f2c04a' }); }
  soft(-.7, .1, 1.1, '255,214,150', .16);
};
const lidArt = K => {
  const gold = K.metal('gold'), rx = 1.56, rz = 1.1, y = HINGE_Y, z = -.1;
  const top = flat(K.plate(oval(rx - .03, rz - .03, 0), .08, enamel(K, rx * 2, rz * 2, g => garden(K, g, rx * 2, rz * 2), (g, c) => { K.poly(g, oval(rx - .09, rz - .09, 0), null, c, .12); K.poly(g, oval(rx - .2, rz - .2, 0), null, c, .02); }, null, { px: 360, npx: 180, puff: 0, depth: .008, coat: .5, gloss: .55 }), { side: gold, bevel: .02 }), y + .07, z); const paint = [].concat(top.material)[0]; paint.envMapIntensity = .35; paint.emissiveIntensity = .04;
  const under = K.plate(oval(rx - .05, rz - .05, 0), .04, paintG(K, rx * 2, rz * 2, g => { g.fillStyle = '#d9a94a'; g.fillRect(-2, -2, 4, 4); }, (g, c, only) => { if (only) { g.fillStyle = '#fff'; g.fillRect(-2, -2, 4, 4); return; } const d = '#8a5a14'; for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; K.line(g, [[Math.cos(a) * .52, Math.sin(a) * .4], [Math.cos(a) * 1.3, Math.sin(a) * .88]], i % 2 ? '#f7d98c' : '#a8741f', .016); } for (const k of [1, .91]) K.poly(g, oval((rx - .12) * k, (rz - .12) * k, 0), null, d, .022); g.fillStyle = '#e8bd62'; g.beginPath(); g.ellipse(0, 0, .56, .42, 0, 0, TAU); g.fill(); g.strokeStyle = d; g.lineWidth = .025; g.stroke(); curl(K, g, 0, -.26, .45, .5, 1, d, .026); curl(K, g, 0, -.26, .45, Math.PI - .5, -1, d, .026); bloom(K, g, 0, .08, .16, '#f4d58c', '#a8741f', 8); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; leaf(K, g, Math.cos(a) * 1.16, Math.sin(a) * .77, a + 1.9 + (i % 2) * .7, .2, .06, '#f0cc78', d); } }, { gloss: .8, relief: .5 }), { side: gold, bevel: .01 });
  under.rotation.x = Math.PI / 2; under.position.set(0, y + .015, z);
  const ring = K.tube(oval(rx - .035, rz - .035, 0, 90).map(([a, b]) => [a, y + .11, z + b]), .04, gold, { closed: true, seg: 120 });
  const beads = pearls(K, oval(rx - .12, rz - .12, 0, 56).map(([a, b]) => [a, y + .122, z + b]), .036, K.plain('#fbf6ea', { rough: .15, coat: 1 }));
  const knuckle = K.lie(K.rod(.055, .7, gold, { at: [0, y, LID[2]] }), [1, 0, 0]), lip = K.slab(.34, .06, .14, gold, { r: .025, at: [0, y + .05, z + rz] });
  return K.group(top, under, ring, beads, knuckle, lip);
};

// ---- the box itself
const birdsOnWires = K => {
  const w = 4.5, h = .82, wy = i => -.36 + i * .145;
  return paintG(K, w, h, g => { const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, '#fdeed0'); gr.addColorStop(1, '#fdf9ec'); g.fillStyle = gr; g.fillRect(-w / 2, -h / 2, w, h); for (let i = 0; i < 70; i++) { const a = i / 70 * Math.PI; K.line(g, [[0, -.6], [Math.cos(a) * 3, -.6 + Math.sin(a) * 3]], 'rgba(190,150,80,.14)', .012); }
    for (let i = 0; i < 4; i++) { K.line(g, [[-w / 2 + .3, wy(i)], [w / 2 - .3, wy(i)]], '#4a2c10', .028); for (const s of [-1, 1]) K.dot(g, s * (w / 2 - .2), wy(i), SIZE[i] * .135, HUE[i], '#4a2c10', .014); }
    TUNE.forEach((k, i) => { const x = -1.5 + i * .75, y = wy(k); g.save(); g.translate(x, y); const red = g.createRadialGradient(.04, .21, .01, 0, .1, .2); red.addColorStop(0, '#ff7a58'); red.addColorStop(.45, '#d3242a'); red.addColorStop(1, '#7e0614'); K.poly(g, [[-.07, .08], [-.27, .02], [-.25, .09], [-.06, .14]], '#8c0a1a', '#3a0408', .012); g.beginPath(); g.ellipse(0, .1, .125, .085, .3, 0, TAU); g.fillStyle = red; g.fill(); g.strokeStyle = '#3a0408'; g.lineWidth = .016; g.stroke(); K.dot(g, .09, .17, .068, red, '#3a0408', .016); K.line(g, [[-.07, .08], [.02, .05], [.08, .07]], 'rgba(255,190,150,.75)', .012); K.poly(g, [[.05, .22], [0, .29], [.11, .235]], '#d3242a', '#3a0408', .01); K.poly(g, [[.145, .19], [.235, .165], [.14, .13]], '#f59a1e', '#7a3a04', .01); K.dot(g, .105, .185, .017, '#100404'); K.dot(g, .1, .191, .006, '#fff'); leaf(K, g, .03, .11, 3.45, .15, .055, '#8c0a1a', '#ff9a70'); for (const s of [-.03, .05]) K.line(g, [[s, .045], [s, -.004]], '#4a2c10', .018); g.restore(); }); },
    (g, c) => K.poly(g, K.rect(w - .03, h - .03, 0, 0, .1), null, c, .03), { px: 330, gloss: .6 });
};
const sideArt = (K, w, h, seed, scene, tex) => enamel(K, w, h, g => { guil(K, g, w, h); g.save(); g.beginPath(); g.ellipse(0, .0, .98, .9, 0, 0, TAU); g.clip(); if (MODE !== 'map') { g.fillStyle = flatInk(); g.fillRect(-1, -1, 2, 2); g.restore(); return; } const gr = g.createLinearGradient(0, -.9, 0, .9); gr.addColorStop(0, '#f6dfb4'); gr.addColorStop(1, '#fdf6e4'); g.fillStyle = gr; g.fillRect(-1, -1, 2, 2); scene(g); g.restore(); }, (g, c) => { frame(K, g, w, h, c, .2, .1); K.poly(g, oval(.98, .9, 0), null, c, .075); K.poly(g, oval(1.07, .99, 0), null, c, .018); for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const x = sx * (w / 2 - .26), y = sy * (h / 2 - .26); curl(K, g, x, y, .5, sy < 0 ? 1.57 : -1.57, sx * sy, c, .026); curl(K, g, x, y, .42, sx < 0 ? 0 : Math.PI, -sx * sy, c, .026); K.dot(g, x, y, .055, c); } for (const sx of [-1, 1]) { spray(K, g, sx * (w / 2 - .34), 0, .62, sx * -1.57, seed + (sx > 0)); } }, tex);
const trophy = (K, g) => {      // a lyre, a horn, a flute and a sheet of music, tied with a ribbon
  const d = '#6b4210', y1 = '#e2ab3f'; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(0, .6); g.bezierCurveTo(q * .22, .86, q * .46, .4, q * .66, .46); g.strokeStyle = '#c22748'; g.lineWidth = .055; g.stroke(); }
  g.save(); g.translate(-.05, -.12); g.rotate(-.25); K.poly(g, K.rect(.72, .5, 0, 0, .02), '#fffdf4', '#9a7a48', .012); for (let i = 0; i < 5; i++) K.line(g, [[-.3, .14 - i * .06], [.3, .14 - i * .06]], '#8a7a60', .009); for (const [x, y] of [[-.22, .08], [-.08, -.04], [.08, .02], [.22, -.1]]) { K.dot(g, x, y, .032, '#22140a'); K.line(g, [[x + .028, y], [x + .028, y + .15]], '#22140a', .014); } g.restore();
  for (const s of [-1, 1]) { const P = [[s * .08, -.42], [s * .32, -.3], [s * .36, .0], [s * .2, .22], [s * .22, .42], [s * .34, .5]]; g.beginPath(); g.moveTo(...P[0]); g.bezierCurveTo(...P[1], ...P[2], ...P[3]); g.bezierCurveTo(...P[4], ...P[4], ...P[5]); g.strokeStyle = d; g.lineWidth = .1; g.stroke(); g.strokeStyle = y1; g.lineWidth = .06; g.stroke(); K.dot(g, s * .34, .5, .05, y1, d, .016); }
  K.line(g, [[-.24, .32], [.24, .32]], d, .07); K.line(g, [[-.24, .32], [.24, .32]], y1, .04); for (let i = -2; i <= 2; i++) K.line(g, [[i * .055, .32], [i * .04, -.38]], '#8a5a18', .012); K.poly(g, [[-.14, -.5], [.14, -.5], [.09, -.38], [-.09, -.38]], y1, d, .016);
  K.line(g, [[-.66, -.5], [.55, .34]], d, .09); K.line(g, [[-.66, -.5], [.55, .34]], '#c98a4a', .06); for (let i = 0; i < 5; i++) K.dot(g, -.4 + i * .14, -.32 + i * .097, .017, '#3a1c08');
  K.line(g, [[.64, -.5], [-.3, .16]], d, .075); K.line(g, [[.64, -.5], [-.3, .16]], y1, .048); K.poly(g, [[-.24, .08], [-.66, .26], [-.5, .5], [-.3, .2]], y1, d, .018); g.beginPath(); g.ellipse(-.58, .38, .09, .15, .95, 0, TAU); g.fillStyle = '#7a4a10'; g.fill();
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) leaf(K, g, s * (.18 + i * .09), -.68 + i * i * .009, s > 0 ? .9 : 2.25, .17, .055, i % 2 ? '#4a8a4a' : '#6aa860', '#2a5a2a'); bloom(K, g, 0, -.68, .11, '#c22748'); for (const s of [-1, 1]) K.line(g, [[s * .02, .6], [s * .18, .42], [s * .1, .3]], '#c22748', .045); bloom(K, g, 0, .62, .09, '#e8688a');
};
const nest = (K, g) => {
  const R = K.rng(5); K.line(g, [[-1, -.5], [-.3, -.36], [.4, -.4], [1, -.14]], '#6a4224', .13); K.line(g, [[.4, -.4], [.62, .14], [.86, .34]], '#6a4224', .06); K.line(g, [[-.5, -.4], [-.72, .08]], '#6a4224', .05);
  for (let i = 0; i < 34; i++) { const [x, y] = [[-.72, .2], [.74, .34], [.86, -.02], [-.8, -.3]][i % 4]; leaf(K, g, x + (R() - .5) * .3, y + (R() - .5) * .34, R() * TAU, .22, .085, i % 3 ? '#4f8f4c' : '#7fb060', '#cfe8a0'); }
  for (const [x, y, r] of [[-.62, .42, .12], [.6, .5, .1], [-.82, .02, .09], [.78, .08, .08], [.3, .66, .08]]) bloom(K, g, x, y, r, '#fbe0e8', '#f2b53a', 5);
  for (const [x, y] of [[-.19, -.06], [.19, -.06], [0, .02]]) { g.beginPath(); g.ellipse(x, y, .13, .18, -x, 0, TAU); { const q = g.createRadialGradient(x - .05, y + .07, .01, x, y, .2); q.addColorStop(0, '#e8fbf8'); q.addColorStop(.55, '#8fcaca'); q.addColorStop(1, '#3f7a86'); g.fillStyle = q; } g.fill(); g.strokeStyle = '#3f6a70'; g.lineWidth = .015; g.stroke(); K.dot(g, x - .04, y + .08, .03, '#eafcfc'); for (let i = 0; i < 6; i++) K.dot(g, x + (R() - .5) * .14, y + (R() - .5) * .2, .009, '#5a6a50'); }
  g.beginPath(); g.moveTo(-.52, -.04); g.quadraticCurveTo(-.4, -.52, 0, -.52); g.quadraticCurveTo(.4, -.52, .52, -.04); g.quadraticCurveTo(0, -.2, -.52, -.04); g.fillStyle = '#b07c34'; g.fill(); for (let i = 0; i < 130; i++) { const x = (R() - .5) * .86, y = -.12 - R() * .36; K.line(g, [[x - .14, y - (R() - .5) * .14], [x, y - .03], [x + .14, y + (R() - .5) * .14]], ['#6b4418', '#d9a75a', '#8c5f24'][i % 3], .012); }
  leaf(K, g, .42, -.22, -.9, .3, .07, '#d3242a', '#ffb08a');
};
const bodyArt = K => {
  const gold = K.metal('gold'), ename = K.plain('#0c1f6c', { rough: .2, coat: .8 }), pearl = K.plain('#fbf6ea', { rough: .15, coat: 1 }), velvet = K.felt('#8a1f36'), Y0 = -1.15, mid = (TOP + Y0) / 2;
  const plan = K.rect(5.6, 4.2, 0, 0, .42), hole = oval(1.47, 1.04);
  const G = K.group(flat(K.plate(plan, TOP - Y0, ename, { holes: [hole], bevel: .04 }), mid), flat(K.plate(K.rect(5.5, 4.1, 0, 0, .4), .05, ename, { bevel: .01 }), Y0 + .01));
  // the walls: the front with its bells and birds, the sun on the back, a trophy and a nest on the ends
  const fw = 4.76, fh = 2.36, cy = .1;
  G.add(wall(K, fw, fh, enamel(K, fw, fh, g => guil(K, g, fw, fh, { cy: BY - cy }), (g, c) => { frame(K, g, fw, fh, c, .12, .03); for (const [x, k] of BELLS) { K.dot(g, x, BY - cy, SIZE[k] + .11, null, c, .022); } for (const s of [-1, 1]) { curl(K, g, s * 2.28, -.95, .55, 1.57, s, c, .028); curl(K, g, s * 2.28, -.95, .5, s > 0 ? 3.14 : 0, -s, c, .028); curl(K, g, s * .5, -1, .6, s > 0 ? 0 : 3.14, s, c, .026); spray(K, g, s * 1.55, -.95, .52, 0, s + 2); curl(K, g, s * 2.25, .3, .45, 1.57, s, c, .022); curl(K, g, s * 2.25, .3, .45, -1.57, -s, c, .022); bloom(K, g, s * 2.25, .3, .085, '#f2efe6', '#e9b94a'); } }, K.TEX.sun(0, BY - cy, 110)), [0, cy, 2.102], [0, 0, 1]));
  G.add(wall(K, fw, fh, enamel(K, fw, fh, g => guil(K, g, fw, fh, { cy: WIND[1] - cy }), (g, c) => { frame(K, g, fw, fh, c, .16, .06); const y = WIND[1] - cy; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, r = i % 2 ? .86 : 1.06; K.poly(g, [[Math.cos(a - .05) * .5, y + Math.sin(a - .05) * .5], [Math.cos(a) * r, y + Math.sin(a) * r], [Math.cos(a + .05) * .5, y + Math.sin(a + .05) * .5]], c); } K.dot(g, 0, y, .52, null, c, .04); for (const s of [-1, 1]) { spray(K, g, s * 1.65, .05, 1.05, s * -1.57, s + 1); curl(K, g, s * 1.62, .62, .75, s > 0 ? 3.0 : .14, s, c, .026); curl(K, g, s * 1.62, -.55, .75, s > 0 ? -3 : -.14, -s, c, .026); spray(K, g, s * 1.1, -.93, .6, s * .2, s + 2); spray(K, g, s * 1.1, .93, .6, s * -.2 + Math.PI, s + 3); } }, K.TEX.sun(0, WIND[1] - cy, 130)), [0, cy, -2.102], [0, 0, -1]));
  const sw = 3.36; G.add(wall(K, sw, fh, sideArt(K, sw, fh, 1, g => trophy(K, g), K.TEX.sun(0, 0, 100)), [-2.802, cy, 0], [-1, 0, 0]), wall(K, sw, fh, sideArt(K, sw, fh, 2, g => nest(K, g), K.TEX.sun(0, -.2, 120)), [2.802, cy, 0], [1, 0, 0]));
  // the rounded corners: a climbing gold vine on each
  const L = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = [sx * 2.38, sz * 1.68], at = (t, r = .425) => [c[0] + sx * Math.cos(t) * r, c[1] + sz * Math.sin(t) * r]; for (const t of [0, Math.PI / 2]) { const [x, z] = at(t); L.push(K.rod(.035, 2.4, gold, { at: [x, cy, z], seg: 10 })); }
    const V = Array.from({ length: 40 }, (_, i) => { const t = i / 39, [x, z] = at(Math.PI / 4 + Math.sin(t * 15) * .38, .43); return [x, Y0 + .2 + t * 2.1, z]; }); L.push(K.tube(V, .018, gold, { seg: 60 })); for (let i = 3; i < 39; i += 5) { const q = bead(K, 1, gold, V[i]); q.scale.set(.05, .09, .05); q.rotation.z = (i % 2 ? .6 : -.6); L.push(q); } const [mx, mz] = at(Math.PI / 4, .46); G.add(bead(K, .085, K.jewel('#c81e50'), [mx, mid, mz], 20), K.face(K.hoop(.095, .022, gold, [mx, mid, mz]), [sx, 0, sz])); }
  G.add(K.fuse(L));
  // gold mouldings top and bottom, strung with pearls
  G.add(K.tube(rrect(5.6, 4.2, .42, TOP - .02), .07, gold, { closed: true, seg: 180 }), K.tube(rrect(5.62, 4.22, .43, Y0 + .02), .075, gold, { closed: true, seg: 180 }));
  const P = []; for (const y of [TOP - .02, Y0 + .02]) { const R = rrect(5.74, 4.34, .49, y, 6); for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / .15)); for (let k = 0; k < n; k++) P.push(a.map((q, j) => q + (b[j] - q) * k / n)); } } G.add(pearls(K, P, .037, pearl));
  // the front: the five birds on four wires, and a collar round each bell
  const pw = 4.5, ph = .82; G.add(wall(K, pw, ph, birdsOnWires(K), [0, TUNE_Y, 2.118], [0, 0, 1]), K.tube(K.rect(pw + .02, ph + .02, 0, TUNE_Y, .1).map(([x, y]) => [x, y, 2.13]), .032, gold, { closed: true, seg: 160 }));
  for (const [x, k] of BELLS) { const r = SIZE[k]; G.add(K.plate({ c: [0, 0], r: r + .04 }, .012, K.plain('#160c2c', { rough: .6 }), { at: [x, BY, 2.114], bevel: 0, seg: 40 }), K.hoop(r + .055, .036, gold, [x, BY, 2.125]), pearls(K, Array.from({ length: Math.round(r * 44) }, (_, i, A) => { const a = i / Math.round(r * 44) * TAU; return [x + Math.cos(a) * (r + .055), BY + Math.sin(a) * (r + .055), 2.158]; }), .016, pearl)); }
  G.add(K.plate(K.rect(.98, .3, 0, 0, .14), .03, gold, { at: [0, -.9, 2.11], holes: [K.rect(.82, .2, 0, 0, .09)] }), K.plate(K.rect(.84, .21, 0, 0, .09), .01, K.plain('#150a20'), { at: [0, -.9, 2.108] }));
  // behind the butterfly: an engraved plate, and the pin it swings on
  G.add(K.face(K.plate({ c: [0, 0], r: .34 }, .03, paintG(K, .68, .68, g => { g.fillStyle = '#dcae4c'; g.fillRect(-1, -1, 2, 2); }, (g, c, only) => { if (only) { g.fillStyle = '#fff'; g.fillRect(-1, -1, 2, 2); return; } const d = '#7a4e10'; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; K.line(g, [[Math.cos(a) * .17, Math.sin(a) * .17], [Math.cos(a) * .29, Math.sin(a) * .29]], d, .009); } for (const r of [.3, .155, .13]) K.dot(g, 0, 0, r, null, d, .014); for (let i = 0; i < 4; i++) leaf(K, g, Math.cos(i * 1.57) * .04, Math.sin(i * 1.57) * .04, i * 1.57, .1, .035, '#f4d58c', d); }, { relief: .6, px: 420 }), { side: gold }), [0, 0, -1]).translateOnAxis(new K.THREE.Vector3(0, 0, 1), 0), K.face(K.plate({ c: [0, 0], r: .05 }, .05, gold, { at: [WIND[0] + .5, WIND[1] + .32, -2.12] }), [0, 0, -1]));
  G.children.at(-2).position.set(WIND[0], WIND[1], -2.112);
  // the deck round the lid
  const dw = 5.5, dd = 4.1;
  G.add(flat(K.plate(K.rect(dw, dd, 0, 0, .4), .02, enamel(K, dw, dd, g => guil(K, g, dw, dd, { cy: .1 }), (g, c) => { frame(K, g, dw, dd, c, .34, .06); K.poly(g, oval(1.86, 1.4), null, c, .035); K.poly(g, oval(1.96, 1.5), null, c, .012);
    for (const sx of [-1, 1]) { for (const sy of [-1, 1]) spray(K, g, sx * 2.18, sy * 1.45, .95, -sx * sy * .75 + (sy > 0 ? Math.PI : 0), (sx > 0) + (sy > 0)); spray(K, g, sx * 2.3, .0, .6, sx * -1.57, sx + 2); curl(K, g, sx * .34, -1.62, .9, sx > 0 ? .1 : 3.04, sx, c, .03); curl(K, g, sx * .34, -1.62, .55, sx > 0 ? -.4 : 3.54, -sx, c, .025); } spray(K, g, 0, -1.62, .82, 0, 1); }, K.TEX.sun(0, .1, 150)), { holes: [hole], bevel: 0 }), TOP + .012));
  // the raised oval setting the lid shuts onto
  G.add(flat(K.plate(oval(1.55, 1.09), .24, gold, { holes: [oval(1.45, 1.01)], bevel: .03 }), TOP + .12), K.tube(oval(1.57, 1.11, -.1).map(([x, z]) => [x, TOP + .04, z]), .04, gold, { closed: true, seg: 120 }), pearls(K, oval(1.64, 1.18, -.1, 84).map(([x, z]) => [x, TOP + .055, z]), .037, pearl));
  for (const s of [-1, 1]) G.add(K.lie(K.rod(.05, .22, gold, { at: [s * .48, HINGE_Y, LID[2]] }), [1, 0, 0]), K.slab(.2, .26, .1, gold, { r: .03, at: [s * .48, HINGE_Y - .14, LID[2] - .02] }));
  // inside: a velvet well, and a pierced gold grille of leaves round the bird's stage
  const well = K.lathe([[1, .1], [1, TOP - .03]], velvet, { seg: 72 }); well.material = K.plain('#6e1430', { rough: .9 }); well.material.side = K.THREE.BackSide; well.scale.set(1.46, 1, 1.03); well.position.z = -.1;
  G.add(well, flat(K.plate(oval(1.46, 1.03), .04, velvet, { bevel: 0 }), .1));
  const holes = [{ c: [0, .1], r: .7 }]; for (let i = 0; i < 22; i++) { const a = (i + .5) / 22 * TAU, c = Math.cos(a), s = Math.sin(a), x0 = c * .77, y0 = s * .77, x1 = c * 1.34, y1 = s * .93, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, side = [.0, .25, .5, .75, 1].map(t => [t, Math.sin(t * Math.PI) * Math.min(.075, l * .22)]); holes.push([...side.map(([t, w]) => [x0 + dx * t + nx * w, y0 + dy * t + ny * w + .1]), ...side.slice(1, -1).reverse().map(([t, w]) => [x0 + dx * t - nx * w, y0 + dy * t - ny * w + .1])]); }
  G.add(flat(K.plate(oval(1.47, 1.04), .04, K.metal('gold', .3), { holes, bevel: .008 }), TOP - .03));
  const ribs = holes.slice(1).map(q => K.tube([[q[0][0], TOP - .006, -q[0][1]], [q[4][0], TOP - .006, -q[4][1]]], .008, gold, { seg: 2 })); const hr = K.hoop(.71, .025, gold, [0, TOP - .01, -.1]); hr.rotation.x = Math.PI / 2; G.add(K.fuse(ribs), hr);
  // the underside, engine-turned too
  const under = K.plate(K.rect(5.1, 3.7, 0, 0, .3), .02, enamel(K, 5.1, 3.7, g => guil(K, g, 5.1, 3.7), (g, c) => { frame(K, g, 5.1, 3.7, c, .28, .05); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; leaf(K, g, Math.cos(a) * .72, Math.sin(a) * .72, a + 1.9, .28, .08, c); } K.dot(g, 0, 0, .66, null, c, .03); spray(K, g, 0, 0, 1.15, 0, 0); for (const sx of [-1, 1]) for (const sy of [-1, 1]) { curl(K, g, sx * 1.55, sy * .85, .9, sx > 0 ? Math.PI : 0, -sx * sy, c, .03); curl(K, g, sx * 1.55, sy * .85, .6, sy > 0 ? -1.2 : 1.2, sx * sy, c, .025); } }, K.TEX.barley, { px: 170 }), { bevel: 0 }); under.rotation.x = Math.PI / 2; under.position.set(0, Y0 - .028, 0); G.add(under);
  // three of the feet; the fourth is its own part
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1]]) { const f = footMesh(K); f.position.set(x * 2.25, Y0 - .02, z * 1.6); G.add(f); }
  return G;
};
const art = {
  foot: K => { const f = footMesh(K, .94); f.position.set(FOOT[0], -1.224, FOOT[2]);    // a hair's gap under the moulding, at this foot only
     return K.group(f); },
  key: K => { const f = footMesh(K, .9), s = stem(K, 1.15); f.position.set(FOOT[0], -1.228, FOOT[2]); s.position.set(FOOT[0], -1.24, FOOT[2]); return K.group(f, s); },    // hidden inside the foot and the box, until it is in your hand
  butterfly: butterflyPart,
  wind: K => { const m = K.slab(.14, .14, .2, K.metal('steel'), { r: .012 }); m.position.set(...WIND); return K.group(m, K.face(K.hoop(.11, .025, K.metal('gold'), [WIND[0], WIND[1], WIND[2] - .03]), [0, 0, 1])); },
  wound: K => { const f = footMesh(K), s = stem(K, .62); f.rotation.x = Math.PI / 2; f.position.set(WIND[0], WIND[1], WIND[2] - .68); s.rotation.x = Math.PI / 2; s.position.set(WIND[0], WIND[1], WIND[2] - .7); return K.group(f, s); },
  play: K => { const gold = K.metal('gold'), y = -.9, z = 2.13, G = K.group(K.plate(K.rect(.76, .17, 0, 0, .085), .08, gold, { at: [0, y, z], bevel: .03 })), d = K.plain('#2a1505', { rough: .5 });
    for (const x of [-.27, -.22, .22, .27]) G.add(K.slab(.02, .11, .02, d, { r: .004, at: [x, y, z + .038] }));
    const note = K.group(K.ball(.032, d, [-.025, -.03, 0]), K.slab(.014, .12, .012, d, { r: .003, at: [.0, .025, 0] }), K.slab(.055, .022, .012, d, { r: .003, at: [.025, .075, 0] })); note.position.set(0, y - .01, z + .045); G.add(note); return G; },
  bell: (K, x, k) => { const b = bellMesh(K, SIZE[k], k); b.position.set(x, BY - SIZE[k] * .03, 2.14); b.scale.z = .42; return K.group(b); },
  lid: lidArt, bird: songster, body: bodyArt,
};
const bell = ([x, k]) => ({ name: `the ${NAME[k]} bell`, press: [0, 0, -1], by: .07, face: [0, 0, 1], of: 'metal', can: S => S.played === 1 && S.lid === 0, do: S => { S.tune = next(S.tune, k); },
  after: g => { g.snd.chime([PITCH[k]], 0, 1.3); if (!g.S.lid) g.cap(`The ${NAME[k]} bell.`); }, stuck: S => S.lid ? 'She’s singing. Let her.' : 'It gives a dull tap. Nothing inside is moving yet.', mesh: K => art.bell(K, x, k) });
export default {
  id: 'songbird', name: 'The singing bird box', tier: 5, level: 'First it sings, then you do', size: [W, H, D], yaw: -.45, heart: [0, 1.9, -.1], rise: 1.6,
  real: 'In the 1780s, watchmakers in Geneva worked out how to hide a singing bird in a gold box small enough for a pocket. A lid pops up, and a bird no bigger than a fingernail turns, flaps and sings. Then it lies down and the lid shuts over it. A few of them still sing today.',
  inside: 'A red bird the size of your thumb, who has been waiting to sing for a very long time.',
  uses: ['twist', 'use', 'press', 'shake'], teach: ['shake', 'feel', 'twist'],
  parts: {
    foot: { name: 'the back left foot', turn: [0, 1, 0], pivot: FOOT, by: TAU / 4, to: 3, face: [-.8, 0, -.6], of: 'metal', show: S => S.key === 0, lim: S => S.key === 0, mesh: K => art.foot(K), onto: (S, s, g) => { if (S.foot === 3) setTimeout(() => { if (g.running) { g.snd.pick(); g.ui.hand(g, 'key'); g.cap('The foot comes off, and it has a long thin stem with teeth. The box stands well enough on three.', 'hand'); } }, 60); } },
    key: { item: 'A gold key', name: 'the key', on: 'foot', found: () => false, stuck: () => '', fits: 'wind', when: S => S.fly === 1, fit: 'It fits, with a small tick.', nope: (S, id) => id === 'fly' ? 'The butterfly is in the way of something.' : 'It’s a key for winding, not for locks. It wants something small and square.', mesh: K => art.key(K), used: K => art.wound(K) },
    fly: { name: 'the butterfly on the back', turn: [0, 0, -1], pivot: [WIND[0] + .5, WIND[1] + .32, WIND[2]], by: 1.9, face: [0, 0, -1], of: 'metal', lim: S => S.key < 2, stuck: () => 'It can’t land there while the key is in.', mesh: K => art.butterfly(K) },
    wind: { name: 'the winding post', turn: [0, 0, -1], pivot: WIND, by: TAU / 4, to: 4, face: [0, 0, -1], of: 'metal', lim: S => S.key === 2 ? [S.wind, 4] : false, felt0: S => S.fly === 1, stuck: S => S.wind === 4 ? 'It’s wound as far as it goes.' : S.key === 2 ? 'It only winds one way.' : 'A small square post. Fingers can’t turn it.', onto: (S, s, g) => { if (S.wind === 4) g.cap('Wound up tight. Inside, something begins to hum.'); }, mesh: K => art.wind(K) },
    play: { name: 'the gold slide on the front', press: [0, 0, -1], by: .07, face: [0, 0, 1], of: 'metal', can: S => S.wind === 4 && S.lid === 0, do: S => { S.played = 1; S.tune = 0; }, after: g => { g.snd.chime(TUNE.map(k => PITCH[k]), .42, 1.2); g.cap(`It plays five notes: ${TUNE.map(k => NAME[k]).join(', ')}. Then it waits.`); }, stuck: S => S.lid ? 'She’s already singing.' : 'It clicks, and nothing follows. It has run down.', mesh: K => art.play(K) },
    ...Object.fromEntries(BELLS.map((b, i) => ['bell' + i, bell(b)])), played: {}, tune: {},
    lid: { name: 'the oval lid', turn: [-1, 0, 0], pivot: LID, by: 1.9, slow: 6, face: [0, 0, 1], of: 'metal', lim: () => false, stuck: S => S.lid ? 'It will shut by itself when she’s done. She isn’t done.' : 'There’s no catch to push. It opens from the inside.', mesh: K => art.lid(K) },
    // live() below lifts, turns and flaps her: the mesh is made standing at 0,0,0, with children named 'wingL', 'wingR', 'beak' and 'tail' if they should move
    bird: { name: 'the bird', secret: true, press: [0, -1, 0], by: .05, of: 'wood', show: S => S.lid === 1, can: S => S.lid === 1 && S.pet < 3, do: S => { S.pet++; }, after: g => { const n = g.S.pet; g.v.P.bird.out.userData.sing = g.snd.song(n + 3) + .3; g.cap(n < 3 ? ['', 'She leans into your finger.', 'She fluffs up, and shuffles about.'][n] : 'She looks very pleased with herself. There’s something beside her.', 'hand'); }, stuck: () => 'She tucks her head under her wing.', place() { }, mesh: K => art.bird(K) },
    pet: {}
  },
  then(S) { if (S.foot === 3 && S.key === 0) S.key = 1; if (S.tune === TUNE.length) S.lid = 1; },
  marks: [{ name: 'More than a foot', is: S => S.key >= 1 }, { name: 'Under the butterfly', is: S => S.fly === 1 }, { name: 'All wound up', is: S => S.wind === 4 }, { name: 'Five notes, then silence', is: S => S.played === 1 }, { name: 'She answers', is: S => S.lid === 1 }], open: S => S.lid === 1,
  knock: (p, n) => n[1] > .6 ? { hollow: true, say: 'Hollow. Something feathery stirs.' } : n[1] < -.6 ? { hollow: false, say: 'Solid, but the box wobbles. One foot isn’t quite tight.' } : n[2] > .6 ? { hollow: true, say: 'All the little bells shiver.' } : false,
  shaken: S => S.lid ? 'She holds on, and gives you a look.' : S.key ? 'Little bells shiver, and something feathery rustles.' : 'Little bells shiver. Underneath, one of the feet rattles in its socket.',
  live(S, dt, v, g) {
    const on = v.roomFor(S.lid, [W, 5, D], [0, .8, 0], dt), q = v.P.bird, o = q.out, u = o.userData, k = S.lid * Math.max(0, Math.min(1, (v.P.lid.v - .35) / .65)); u.t = (u.t || 0) + dt; if (S.lid && v.P.lid.v > .97 && !u.sang) { u.sang = 1; if (!g.save.replay || !g.done) u.sing = g.snd.song(0) + .4; else u.sing = 2; u.again = 2; }
    if (u.sing > 0) { u.sing -= dt; if (u.sing <= 0 && u.again > 0) { u.again--; u.sing = g.snd.song(u.again) + .5; } } const sing = u.sing > 0 ? 1 : 0; u.a = (u.a || 0) + (sing - (u.a || 0)) * (1 - Math.exp(-dt * 6)); const a = u.a, was = o.position.y; o.position.set(0, TOP - 1 + k * 1.05, -.1); o.rotation.y = Math.sin(u.t * 1.3) * .75 * a + .25; const find = n => o.getObjectByName(n), f = Math.sin(u.t * 26) * a;
    for (const [n, s] of [['wingL', 1], ['wingR', -1]]) { const w = find(n); if (w) w.rotation.x = s * (.15 * a + .4 * Math.max(0, f)); } const b = find('beak'); if (b) b.rotation.z = -.28 * a * (.5 + .5 * Math.sin(u.t * 34)); const t = find('tail'); if (t) t.rotation.z = .25 * a * Math.sin(u.t * 13); return on || a > .01 || Math.abs(was - o.position.y) > .0005;
  },
  body: K => art.body(K),
  cover: { yaw: -.5, pitch: .1, back: '#6b4a2f' }
};
