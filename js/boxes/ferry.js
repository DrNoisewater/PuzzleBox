// Spoilers: how this box opens is in here.
const W = 6.2, H = 4.8, D = 4.4, BANK = .75, WATER = .42, BX = 1.62, RZ = .15, FX = 2.42, DW = 4.4, DH = 1.25, DY = -1.35;      // BANK and WATER: how high they are. The boat goes from -BX/2 to BX/2 along z = RZ. Passengers stand at x = -FX or FX
const SPOT = { fox: -1.25, goose: 0, grain: 1.25 }, WHO = Object.keys(SPOT), side = S => S.boat ? 2 : 0, over = S => WHO.every(k => S[k] === 2);
const left = S => WHO.filter(k => S[k] === side(S)), trouble = S => { const L = left(S); return L.includes('goose') && (L.includes('fox') ? 'fox' : L.includes('grain') && 'grain'); };
const spot = (S, k, boat) => S[k] === 1 ? [boat + .3, WATER + .3, RZ] : [S[k] ? FX : -FX, BANK, SPOT[k]];

// ---- art: everything you see. Passengers are made standing at 0,0,0 and facing the river to their right (+x); live() below puts them in place ----
const TAU = Math.PI * 2, CREAM = '#f3e4bd', RED = '#b5402c', BLUE = '#2f5c86', GREEN = '#4f7a45', OCHER = '#e0a33c', INK = '#2a170d', TEAL = '#2c7f86';
const FRONT = 2.12, BACK = -2.2, LO = -2.05, WALL = 3.02, DZ = (FRONT + BACK) / 2, WY = (LO + WATER) / 2, WH = WATER - LO;      // the case: its front and back faces, its sides, and the painted walls between LO and WATER

// many small shapes, drawn as one mesh for each material
const bake = (K, L) => { const M = new Map(), own = []; for (const m of L.flat(Infinity)) { if (Array.isArray(m.material)) own.push(m); else { if (!M.has(m.material)) M.set(m.material, []); M.get(m.material).push(m); } } return [...[...M.values()].map(q => K.fuse(q)), ...own]; };
const gloss = (K, c, rough = .42) => K.plain(c, { rough, coat: .5 });
const blob = (K, m, at, s, turn) => { const q = K.mesh(new K.THREE.SphereGeometry(1, 16, 11), m, at); q.scale.set(...s); if (turn) q.rotation.set(...turn); return q; };
const taper = (K, pts, fat, m, seg = 24, sides = 12) => { const c = new K.THREE.CatmullRomCurve3(pts.map(p => new K.THREE.Vector3(...p))), g = new K.THREE.TubeGeometry(c, seg, 1, sides), p = g.attributes.position, v = new K.THREE.Vector3(); for (let i = 0, k = 0; i <= seg; i++) { const o = c.getPointAt(i / seg), r = fat(i / seg); for (let j = 0; j <= sides; j++, k++) { v.fromBufferAttribute(p, k).sub(o).multiplyScalar(r).add(o); p.setXYZ(k, v.x, v.y, v.z); } } return K.mesh(g, m); };
const cone = (K, m, r, h, at, dir) => K.lie(K.lathe([[0, 0], [r, 0], [r * .75, h * .35], [r * .3, h * .85], [0, h]], m, { at, seg: 16 }), dir);
const eye = (K, at, r = .028) => [blob(K, gloss(K, '#1a100a', .15), at, [r, r, r]), blob(K, K.plain('#ffffff', { glow: .6 }), [at[0] + r * .7, at[1] + r * .5, at[2] + Math.sign(at[2]) * r * .45], [r * .3, r * .3, r * .3])];

// ---- the carved toys
const fox = K => {
  const red = gloss(K, '#cf5a22'), deep = gloss(K, '#9c3a14'), white = gloss(K, '#f7ead0'), dark = gloss(K, '#2e1a12'), gold = gloss(K, '#f0b73a', .2), L = [];
  L.push(blob(K, red, [-.13, .22, 0], [.24, .21, .22]), blob(K, red, [0, .36, 0], [.18, .28, .17], [0, 0, -.32]), blob(K, white, [.09, .34, 0], [.13, .23, .135], [0, 0, -.28]));
  for (const s of [-1, 1]) L.push(taper(K, [[.1, .36, s * .09], [.19, .2, s * .1], [.2, .05, s * .1]], t => .056 - .016 * t, red, 8), blob(K, dark, [.23, .035, s * .1], [.075, .042, .056]), blob(K, red, [-.08, .2, s * .17], [.17, .15, .08], [0, 0, .5]), blob(K, dark, [.07, .035, s * .2], [.1, .04, .055]));
  L.push(blob(K, red, [.1, .66, 0], [.17, .155, .175]), blob(K, white, [.18, .615, 0], [.13, .09, .15]), taper(K, [[.18, .645, 0], [.3, .62, 0], [.42, .6, 0]], t => .092 - .068 * t, red, 10), taper(K, [[.18, .59, 0], [.3, .58, 0], [.4, .578, 0]], t => .066 - .05 * t, white, 10), blob(K, dark, [.425, .604, 0], [.036, .032, .034]));
  for (const s of [-1, 1]) L.push(cone(K, red, .09, .24, [.06, .74, s * .1], [-.15, 1, s * .32]), cone(K, dark, .046, .09, [.036, .87, s * .142], [-.15, 1, s * .32]), cone(K, white, .05, .15, [.11, .76, s * .1], [.02, 1, s * .3]),
    blob(K, gold, [.232, .7, s * .09], [.035, .026, .04], [s * .35, s * -.5, .3]), blob(K, dark, [.258, .703, s * .1], [.014, .022, .014]), K.tube([[.21, .735, s * .055], [.245, .742, s * .1], [.215, .72, s * .15]], .012, deep, { seg: 8 }), K.tube([[.4, .565, 0], [.34, .545, s * .055], [.27, .57, s * .085]], .007, dark, { seg: 8 }));
  // ruffs at the cheeks, so he reads from behind too
  for (const s of [-1, 1]) L.push(cone(K, white, .05, .14, [.11, .62, s * .12], [-.3, -.15, s]));
  const tail = [[-.28, .17, 0], [-.45, .14, .08], [-.45, .18, .19], [-.31, .28, .24], [-.2, .45, .2]], fat = t => .03 + .12 * Math.sin(Math.min(1, t * .9 + .12) * Math.PI) ** .8;
  L.push(taper(K, tail, t => t > .72 ? 0.001 : fat(t), red, 36), taper(K, tail, t => t < .7 ? .001 : fat(t) * 1.02, white, 36));
  return K.group(bake(K, L));
};
// a smooth body through rounded cross sections: [x, y, half height, half width]
const loft = (K, rows, m, seg = 20) => { const c = i => new K.THREE.CatmullRomCurve3(rows.map(r => new K.THREE.Vector3(r[0], r[i], 0))), A = c(1), B = c(2), C = c(3), n = 30, P = [], U = [], I = [];
  for (let i = 0; i <= n; i++) { const t = i / n, a = A.getPoint(t), h = Math.max(.001, B.getPoint(t).y), w = Math.max(.001, C.getPoint(t).y); for (let j = 0; j <= seg; j++) { const q = j / seg * TAU; P.push(a.x, a.y + Math.cos(q) * h, Math.sin(q) * w); U.push(t, j / seg); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) { const q = i * (seg + 1) + j; I.push(q, q + seg + 1, q + seg + 2, q, q + seg + 2, q + 1); } const g = new K.THREE.BufferGeometry(); g.setAttribute('position', new K.THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new K.THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return K.mesh(g, m); };
// one feather: a pointed oval lying from `from` to `to`, flat side out
const feather = (K, m, from, to, wide, thick = .014) => { const T = K.THREE, a = new T.Vector3(...from), b = new T.Vector3(...to), x = b.clone().sub(a), len = x.length(); x.normalize(); const out = new T.Vector3(0, .25, Math.sign(from[2] + to[2]) || 1), z = out.addScaledVector(x, -out.dot(x)).normalize(), y = z.clone().cross(x), q = K.mesh(new T.SphereGeometry(1, 10, 6), m, a.add(b).multiplyScalar(.5).toArray()); q.scale.set(len / 2, wide / 2, thick); q.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); return q; };
const goose = K => {
  const white = gloss(K, '#f7f2e6'), cream = gloss(K, '#e9e6dc'), grey = gloss(K, '#c3c8cd'), slate = gloss(K, '#99a1ab'), orange = gloss(K, '#ee8a1e', .3), blue = gloss(K, BLUE), L = [];
  // a full breast, a round back and a body that draws in to the tail
  L.push(loft(K, [[-.36, .44, .012, .016], [-.29, .42, .075, .09], [-.16, .375, .15, .175], [0, .355, .18, .215], [.13, .37, .175, .2], [.23, .4, .13, .145], [.28, .42, .015, .02]], white));
  // the neck in an S, the head and the beak
  L.push(taper(K, [[.12, .41, 0], [.25, .5, 0], [.25, .6, 0], [.18, .69, 0], [.17, .77, 0], [.22, .84, 0]], t => .12 - .07 * Math.min(1, t * 1.5), white, 30, 14), blob(K, white, [.25, .847, 0], [.1, .082, .08]));
  L.push(taper(K, [[.31, .853, 0], [.4, .835, 0], [.49, .8, 0]], t => .046 - .032 * t, orange, 8, 10), taper(K, [[.3, .815, 0], [.38, .8, 0], [.46, .785, 0]], t => .026 - .019 * t, orange, 6, 8), blob(K, orange, [.318, .85, 0], [.038, .044, .05]));
  for (const s of [-1, 1]) {
    L.push(...eye(K, [.285, .874, s * .07], .022), blob(K, gloss(K, '#8a3c08'), [.385, .852, s * .024], [.014, .006, .008]));
    // a folded wing: the shoulder, two rows of coverts, then the long flight feathers crossing over the rump
    const z = (x, y) => s * (.212 * Math.sqrt(Math.max(.05, 1 - ((x - .01) / .38) ** 2)) * Math.sqrt(Math.max(.2, 1 - ((y - .37) / .24) ** 2)) + .012);
    const F = (m, x0, y0, x1, y1, w, lift = 0) => L.push(feather(K, m, [x0, y0, z(x0, y0) + s * lift], [x1, y1, z(x1, y1) + s * lift], w));
    L.push(blob(K, cream, [.045, .405, s * .178], [.15, .105, .05], [s * -.12, s * .1, -.12]));
    for (const [y, k] of [[.455, 0], [.41, 1], [.362, 2]]) F(grey, -.03 - k * .012, y, -.27 - k * .012, y - .015 + k * .006, .07, .012);
    for (let i = 0; i < 4; i++) F(cream, .08 - i * .05, .47 - i * .004, -.07 - i * .055, .42 - i * .004, .062, .026);
    for (let i = 0; i < 3; i++) F(white, .1 - i * .055, .418, -.02 - i * .06, .36, .062, .03);
    for (let i = 0; i < 3; i++) F(slate, -.13, .435 - i * .033, -.44 + i * .03, .47 - i * .032, .042, .004 + i * .004);
  }
  // a short fanned tail
  for (let i = -2; i <= 2; i++) L.push(feather(K, i % 2 ? cream : white, [-.27, .43 - Math.abs(i) * .008, i * .028], [-.46 + Math.abs(i) * .025, .52 - Math.abs(i) * .02, i * .078], .085, .012));
  // legs and webbed feet, three toes each
  for (const s of [-1, 1]) { L.push(taper(K, [[-.035, .19, s * .085], [-.055, .11, s * .09], [-.02, .03, s * .095]], t => .032 - .012 * t, orange, 8, 8)); const web = K.plate([[-.06, -.02], [.11, -.085], [.085, -.035], [.13, 0], [.085, .035], [.11, .085], [-.06, .02]], .022, orange, { bevel: .007 }); K.face(web, [0, 1, 0]); web.position.set(.015, .016, s * .1); L.push(web); for (const a of [-.55, 0, .55]) L.push(taper(K, [[-.02, .026, s * .098], [.06, .022, s * .098 + Math.sin(a) * .06], [.12 - Math.abs(a) * .03, .016, s * .098 + Math.sin(a) * .13]], t => .014 - .008 * t, orange, 4, 6)); }
  const knot = K.mesh(new K.THREE.TorusGeometry(.074, .022, 10, 28), blue, [.205, .665, 0]); knot.rotation.set(Math.PI / 2, -.35, 0);
  L.push(knot, cone(K, blue, .05, .15, [.26, .66, .05], [.5, -1, .4]), cone(K, blue, .045, .12, [.27, .66, -.02], [.8, -1, -.2]));
  return K.group(bake(K, L));
};
const sackPaint = K => K.paint(2.1, 1, (g, w, h) => { g.fillStyle = '#c9a066'; g.fillRect(-w / 2, -h / 2, w, h); const R = K.rng(8); for (let i = -w / 2; i < w / 2; i += .028) K.line(g, [[i, -h / 2], [i + (R() - .5) * .03, h / 2]], 'rgba(110,70,30,.28)', .008); for (let j = -h / 2; j < h / 2; j += .028) K.line(g, [[-w / 2, j], [w / 2, j]], 'rgba(250,225,170,.3)', .009); K.line(g, [[-w / 2, -.12], [w / 2, -.12]], RED, .045); K.line(g, [[-w / 2, -.2], [w / 2, -.2]], BLUE, .022); }, { gloss: .12, relief: 1.2, px: 260 });
const wheat = (K, L, x, y, z, lx, lz) => { const straw = gloss(K, '#e8b84a', .5), ear = gloss(K, '#f2c75c', .45), tip = [x + lx, y + .3, z + lz]; L.push(K.tube([[x, y - .1, z], [x + lx * .4, y + .13, z + lz * .4], tip], .014, straw, { seg: 8 })); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) L.push(blob(K, ear, [tip[0] + s * .026, tip[1] + k * .045 - .07, tip[2] + s * .012], [.022, .045, .022], [0, 0, -s * .5 - lx])); L.push(blob(K, ear, [tip[0] + lx * .06, tip[1] + .12, tip[2]], [.022, .05, .022])); };
const sack = K => {
  const cloth = sackPaint(K), rope = gloss(K, '#7a4a24', .7), L = [];
  L.push(K.lathe([[0, 0], [.2, 0], [.29, .05], [.32, .17], [.29, .34], [.2, .45], [.11, .51], [.085, .545], [.12, .6], [.17, .66], [.15, .67], [.07, .6], [0, .58]], cloth, { wrap: true, seg: 40 }));
  for (const y of [.53, .558]) { const h = K.hoop(.096, .017, rope); h.rotation.x = Math.PI / 2; h.position.y = y; L.push(h); }
  L.push(K.tube([[.09, .55, .03], [.17, .5, .08], [.18, .39, .14]], .014, rope, { seg: 10 }), K.tube([[.09, .54, -.01], [.2, .48, 0], [.26, .39, .02]], .014, rope, { seg: 10 }));
  [[0, 0, 0, 0], [.06, .02, .14, .02], [-.07, .01, -.13, .04], [.01, -.06, .05, -.14], [-.02, .07, -.05, .15], [.05, -.04, .11, -.08]].forEach(([x, z, lx, lz], i) => wheat(K, L, x, .66 - (i ? .04 : 0), z, lx, lz));
  const patch = K.slab(.17, .16, .03, gloss(K, RED, .8), { r: .012, at: [.0, .23, .315] }); patch.rotation.z = .12; L.push(patch); for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) L.push(K.slab(.012, .045, .012, gloss(K, CREAM), { r: .003, at: [i * .034, .23 + s * .082 + i * .004, .334] }), K.slab(.045, .012, .012, gloss(K, CREAM), { r: .003, at: [s * .09, .23 + i * .032, .33] }));
  for (const [x, z] of [[.34, .12], [.31, .22], [.36, .02], [-.3, .2]]) L.push(blob(K, gloss(K, '#f2c75c'), [x, .02, z], [.04, .022, .022], [0, x * 7, 0]));
  return K.group(bake(K, L));
};

// ---- the boat: a shell lofted from cross-sections, with a floor, seats and the ferryman
const shell = (K, mat, beam, low, lift) => { const P = [], U = [], I = [], n = 30, m = 16; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, b = Math.max(.012, beam * (1 - Math.abs(t) ** 2.6) ** .62), top = .7 + .13 * t ** 4, bot = low + lift * Math.abs(t) ** 3; for (let j = 0; j <= m; j++) { const a = (j / m - .5) * Math.PI; P.push(t * .76, top - (top - bot) * Math.max(0, Math.cos(a)) ** .6, b * Math.sin(a)); U.push(t * .76, (j / m - .5) * 1.1); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = i * (m + 1) + j; I.push(q, q + m + 1, q + m + 2, q, q + m + 2, q + 1); } const g = new K.THREE.BufferGeometry(); g.setAttribute('position', new K.THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new K.THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); mat.side = K.THREE.DoubleSide; return K.mesh(g, mat); };
const rim = (K, m, beam, dy, r) => [-1, 1].map(s => K.tube(Array.from({ length: 17 }, (_, i) => { const t = i / 8 - 1; return [t * .76, .7 + .13 * t ** 4 + dy, s * Math.max(.012, beam * (1 - Math.abs(t) ** 2.6) ** .62)]; }), r, m, { seg: 40 }));
const boat = K => {
  const x0 = -BX / 2, oak = K.wood('#e2b070', { kind: 'walnut', gloss: .7 }), dark = gloss(K, '#5c2c16'), gold = gloss(K, OCHER, .3);
  const outer = shell(K, K.paint(1.6, 1.12, (g, w, h) => { g.fillStyle = '#a93a27'; g.fillRect(-w / 2, -h / 2, w, h); K.grain(g, w, h, INK, { n: 40, a: .2 }); for (const s of [-1, 1]) { g.fillStyle = CREAM; g.fillRect(-w / 2, s * .41 - .055, w, .11); for (let i = -7; i <= 7; i++) K.poly(g, [[i * .1 - .04, s * .41], [i * .1, s * .41 + .045], [i * .1 + .04, s * .41], [i * .1, s * .41 - .045]], BLUE); K.line(g, [[-w / 2, s * .32], [w / 2, s * .32]], OCHER, .022); K.line(g, [[-w / 2, s * .2], [w / 2, s * .2]], INK, .007); } }, { gloss: .75, px: 420 }), .41, .34, .14);
  const inner = shell(K, K.paint(1.6, 1.12, (g, w, h) => { g.fillStyle = '#b9824c'; g.fillRect(-w / 2, -h / 2, w, h); for (let j = -.5; j < .55; j += .1) K.line(g, [[-w / 2, j], [w / 2, j]], '#6a3f22', .012); K.grain(g, w, h, INK, { n: 40, a: .22 }); }, { gloss: .5 }), .35, .47, .1);
  const L = [...rim(K, oak, .385, .012, .034), ...rim(K, gold, .412, -.035, .011), K.slab(.62, .035, .56, oak, { r: .012, at: [.3, WATER + .275, 0] }), K.slab(.13, .045, .6, oak, { r: .012, at: [-.3, .66, 0] })];
  for (const s of [-1, 1]) L.push(taper(K, [[s * .72, .72, 0], [s * .78, .85, 0], [s * .73, .93, 0]], t => .045 - .02 * t, oak, 10), blob(K, gold, [s * .73, .94, 0], [.038, .038, .038]));
  // the ferryman
  const blue = gloss(K, BLUE), navy = gloss(K, '#1f3c5c'), skin = gloss(K, '#eab98c', .55), white = gloss(K, '#eee9dc'), hat = gloss(K, '#2c3f5c'), pole = K.wood('#c99a62', { up: true }), boot = gloss(K, '#33201a'), F = -.46;
  L.push(...[-1, 1].map(s => blob(K, boot, [F + .04, .52, s * .085], [.11, .07, .065])), K.lathe([[0, .52], [.17, .52], [.19, .56], [.155, .74], [.12, .9], [.14, .99], [.11, 1.05], [0, 1.07]], blue, { at: [F, 0, 0], seg: 24 }), K.lathe([[0, -.022], [.147, -.022], [.156, 0], [.147, .022], [0, .022]], boot, { at: [F, .78, 0], seg: 24 }), blob(K, gold, [F + .155, .78, 0], [.022, .03, .035]));
  for (const y of [.86, .93]) L.push(blob(K, gold, [F + .135, y, 0], [.018, .018, .018]));
  L.push(blob(K, skin, [F + .01, 1.17, 0], [.12, .125, .12]), blob(K, skin, [F + .135, 1.16, 0], [.038, .034, .032]), blob(K, white, [F + .065, 1.09, 0], [.095, .09, .11]), ...[-1, 1].map(s => blob(K, white, [F + .12, 1.125, s * .04], [.035, .022, .05], [s * .4, 0, 0])), ...eye(K, [F + .115, 1.2, .046], .016), ...eye(K, [F + .115, 1.2, -.046], .016));
  L.push(K.lathe([[0, 1.255], [.215, 1.245], [.225, 1.265], [.13, 1.28], [.115, 1.35], [.085, 1.4], [0, 1.41]], hat, { at: [F, 0, 0], seg: 28 }), K.lathe([[0, 1.28], [.133, 1.28], [.128, 1.31], [0, 1.31]], gloss(K, RED), { at: [F, 0, 0], seg: 28 }));
  // his satchel, on a strap across his back
  const leather = gloss(K, '#8a5428', .55); L.push(taper(K, [[F - .09, 1.02, -.1], [F - .175, .9, -.01], [F - .185, .76, .11], [F - .14, .68, .17]], () => .017, leather, 14, 6), K.slab(.08, .16, .18, leather, { r: .035, at: [F - .17, .66, .12] }), blob(K, gold, [F - .215, .68, .12], [.012, .022, .022]));
  L.push(K.rod(.022, 1.52, pole, { at: [F + .2, 1.0, .3], seg: 12 }));
  for (const [s, y] of [[1, .95], [-1, .84]]) L.push(taper(K, [[F, .99, s * .12], [F + .09, y - .05, s > 0 ? .25 : -.05], [F + .2, y, s > 0 ? .29 : .27]], t => .055 - .015 * t, navy, 12), blob(K, skin, [F + .2, y, .3], [.042, .045, .042]));
  const G = K.group(bake(K, L), outer, inner); G.position.set(x0, 0, RZ); return K.group(G);
};

// ---- painted pictures: folk painting on carved wood. The beasts are drawn apart from their grounds, so the same drawing can stand them off the board
const ell = (g, x, y, rx, ry, turn, fill, line, lw = .018) => { g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } };
const path = (g, d, fill, line, lw = .018) => { g.beginPath(); g.moveTo(d[0], d[1]); for (let i = 2; i + 5 < d.length; i += 6) g.bezierCurveTo(d[i], d[i + 1], d[i + 2], d[i + 3], d[i + 4], d[i + 5]); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } };
const oval = (x, y, rx, ry, turn = 0, n = 12) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = Math.cos(a) * rx, s = Math.sin(a) * ry; return [x + c * Math.cos(turn) - s * Math.sin(turn), y + c * Math.sin(turn) + s * Math.cos(turn)]; });
const br = (K, g, pts, color, o = {}) => K.brush(g, pts, color, { line: true, lw: .016, ...o });
const at = (g, x, y, s, dir, draw) => { g.save(); g.translate(x, y); g.scale(s * dir, s); draw(); g.restore(); };      // a beast about 1 tall, standing on x, y and looking right when dir is 1
const pFox = (K, g, x, y, s, dir = 1) => at(g, x, y, s, dir, () => { const red = '#d35a1f';
  br(K, g, [[-.18, .04], [-.42, .0], [-.62, .12], [-.68, .34], [-.62, .5], [-.48, .57], [-.5, .36], [-.42, .24], [-.24, .22], [-.12, .2]], red, { seed: 2 }); br(K, g, [[-.48, .58], [-.6, .52], [-.67, .4], [-.66, .3], [-.58, .36], [-.54, .34], [-.5, .42]], '#f6ead0', { seed: 3 });
  br(K, g, [[-.3, 0], [-.34, .22], [-.24, .4], [-.04, .48], [.04, .66], [.2, .66], [.3, .46], [.24, .22], [.2, .0], [.0, -.01]], red, { seed: 4 }); br(K, g, [[.1, .62], [.24, .52], [.24, .34], [.16, .08], [.08, .24], [.04, .44]], '#f8efd8', { line: null, seed: 5 });
  br(K, g, oval(-.14, .15, .18, .145), '#c24c18', { seed: 6 }); br(K, g, oval(-.04, .025, .12, .045), '#3a2016', { line: null }); br(K, g, oval(.21, .025, .09, .042), '#3a2016', { line: null }); K.line(g, [[.15, .42], [.2, .06]], INK, .024);
  br(K, g, [[-.04, .82], [-.04, 1.09], [.14, .92]], red, { sharp: 1 }); br(K, g, [[.13, .9], [.28, 1.08], [.31, .84]], red, { sharp: 1 }); K.poly(g, [[-.02, .93], [-.02, 1.05], [.07, .95]], '#3a1a10'); K.poly(g, [[.19, .95], [.265, 1.03], [.27, .91]], '#3a1a10');
  br(K, g, [[-.06, .76], [.0, .92], [.16, .97], [.3, .88], [.4, .74], [.6, .68], [.46, .57], [.22, .53], [.06, .58], [-.05, .66]], '#dd6422', { seed: 8 });
  br(K, g, [[.58, .675], [.42, .66], [.28, .69], [.2, .62], [.24, .54], [.42, .58]], '#f8efd8', { line: null, seed: 9 }); ell(g, .58, .685, .037, .031, 0, '#22100a'); ell(g, .57, .7, .01, .008, 0, '#fff');
  ell(g, .27, .795, .056, .037, -.35, '#f9c63c', INK, .012); ell(g, .297, .793, .015, .032, 0, INK); ell(g, .285, .808, .008, .008, 0, '#fff'); K.line(g, [[.17, .865], [.35, .828]], '#5a2408', .03); K.line(g, [[.52, .63], [.42, .605]], INK, .012); ell(g, .41, .565, .022, .043, .3, '#e8707a', INK, .008);
  for (const [a, b] of [[.3, .88], [-.02, .5], [-.24, .3]]) K.line(g, [[a, b], [a - .08, b - .04]], '#f39a54', .012);
});
const pGoose = (K, g, x, y, s, dir = 1, worry) => at(g, x, y, s, dir, () => {
  for (const q of [-.1, .08]) { K.line(g, [[q, .24], [q + .02, .03]], '#d9701a', .048); br(K, g, [[q - .05, 0], [q + .15, 0], [q + .02, .065]], '#f0901e', { sharp: 1, lw: .01 }); }
  br(K, g, [[-.52, .54], [-.3, .52], [-.1, .62], [.1, .56], [.16, .68], [.1, .8], [.15, .97], [.28, 1.04], [.39, .96], [.38, .83], [.28, .76], [.29, .64], [.37, .5], [.35, .33], [.18, .17], [-.1, .14], [-.3, .24], [-.42, .38]], '#fbf6e6', { dark: '#b9bfcb', light: '#ffffff', seed: 12, streaks: 1.4 });
  br(K, g, [[-.36, .44], [-.18, .57], [.04, .53], [.17, .43], [.04, .28], [-.16, .28]], '#d6dce2', { dark: '#8d97a6', lw: .012, seed: 13 }); for (const k of [0, 1, 2]) K.line(g, [[-.24 + k * .08, .42 - k * .02], [-.08 + k * .08, .33 - k * .01]], '#7d8694', .016);
  br(K, g, [[.36, .965], [.58, .875], [.36, .855]], '#f59020', { sharp: 1, lw: .012 }); K.line(g, [[.37, .905], [.53, .882]], '#8a3c08', .01); ell(g, .275, .945, .025, .029, 0, INK); ell(g, .284, .955, .008, .008, 0, '#fff');
  if (worry) K.line(g, [[.2, 1.0], [.31, .975]], INK, .018);
  br(K, g, [[.07, .73], [.2, .7], [.32, .72], [.29, .65], [.17, .63]], BLUE, { lw: .012 }); br(K, g, [[.22, .68], [.36, .54], [.31, .7]], BLUE, { sharp: 1, lw: .009 });
});
const pSack = (K, g, x, y, s) => at(g, x, y, s, 1, () => {
  for (let i = -3; i <= 3; i++) { const tx = i * .098, ty = 1.02 - Math.abs(i) * .05; K.line(g, [[i * .02, .66], [tx, ty]], '#a87818', .022); for (let k = 0; k < 4; k++) for (const q of [-1, 1]) br(K, g, oval(tx + q * .024 + i * k * .004, ty - .02 + k * .044, .022, .04, -q * .5 - i * .1, 8), '#f4bc3c', { lw: .007, streaks: .3 }); br(K, g, oval(tx + i * .016, ty + .17, .021, .044, -i * .1, 8), '#f9cc55', { lw: .007, streaks: .3 }); }
  br(K, g, [[-.1, .63], [-.32, .48], [-.45, .24], [-.38, .05], [-.16, -.02], [.16, -.02], [.38, .05], [.45, .24], [.32, .48], [.1, .63]], '#c89a58', { seed: 21, streaks: 1.6 }); br(K, g, [[-.1, .6], [-.21, .74], [-.06, .7], [.06, .71], [.21, .74], [.1, .6]], '#d8ad6c', { seed: 22 });
  K.line(g, [[-.39, .24], [.4, .24]], RED, .055); K.line(g, [[-.37, .145], [.38, .145]], BLUE, .028); K.line(g, [[-.12, .62], [.12, .62]], '#6a3a1a', .055); K.line(g, [[.04, .6], [.2, .46]], '#6a3a1a', .028); K.line(g, [[.02, .6], [.1, .43]], '#6a3a1a', .028);
  for (let i = -5; i <= 5; i++) K.line(g, [[i * .065, .3], [i * .075, .46]], 'rgba(90,50,20,.28)', .008);
});
// the worried moon, in its round of night sky
const pMoon = (K, g, x, y, r) => { g.save(); g.translate(x, y); g.scale(r, r);
  br(K, g, oval(0, 0, 1.3, 1.3, 0, 16), OCHER, { lw: .05 }); br(K, g, oval(0, 0, 1.13, 1.13, 0, 16), '#2a4470', { lw: .04, streaks: 1.5 });
  br(K, g, [[.15, .92], [-.45, .9], [-.9, .4], [-.93, -.2], [-.6, -.76], [.1, -.98], [.72, -.66], [.25, -.6], [-.1, -.3], [-.12, .12], [-.06, .55]], '#ffd45e', { lw: .045, light: '#fff0b0', dark: '#e0901e' });
  ell(g, -.46, .2, .09, .115, 0, INK); ell(g, -.43, .25, .032, .032, 0, '#fff'); K.line(g, [[-.7, .34], [-.56, .46], [-.28, .52]], INK, .085); path(g, [-.62, -.45, -.52, -.23, -.34, -.23, -.22, -.42], null, INK, .085);
  br(K, g, [[.34, .46], [.22, .18], [.22, .04], [.35, .0], [.48, .04], [.48, .18]], '#a8e0ee', { lw: .035 });
  for (const [a, b, c] of [[.62, -.22, .14], [.35, .8, .1], [.82, .36, .09]]) K.poly(g, K.star(4, c, c * .34).map(p => [p[0] + a, p[1] + b]), '#fff0b8'); g.restore(); };
const bloom = (K, g, x, y, r, a = RED, o = {}) => K.bloom(g, x, y, r, a, { n: 6, seed: Math.round(x * 31 + y * 17 + 99), line: 'rgba(42,23,13,.6)', ...o });
const leaf = (K, g, x, y, a, l, c = GREEN) => K.leaf(g, x, y, l, a, c, { line: 'rgba(42,23,13,.55)', lw: .008 });
const vine = (K, g, x0, x1, y, amp = .045) => { const n = Math.max(1, Math.round(Math.abs(x1 - x0) / .36)); K.line(g, Array.from({ length: n * 8 + 1 }, (_, i) => [x0 + (x1 - x0) * i / n / 8, y + Math.sin(i * Math.PI / 8) * amp]), '#3f6236', .03); for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .5) / n, s = i % 2 ? -1 : 1; leaf(K, g, x, y + s * amp, s * 1.2, .17); leaf(K, g, x + .1, y, -s * 1.0, .14, '#6f9a4a'); if (i % 2) bloom(K, g, x0 + (x1 - x0) * i / n, y, .09, i % 4 === 1 ? RED : BLUE); } };
const waves = (K, g, w, y0, y1, seed = 1) => { K.brush(g, K.rect(w, y1 - y0, 0, (y0 + y1) / 2), TEAL, { sharp: 1, streaks: 2 }); const R = K.rng(seed); for (let y = y1 - .08, j = 0; y > y0 + .02; y -= .12, j++) for (let x = -w / 2 + (j % 2) * .2; x < w / 2 + .2; x += .4) { path(g, [x - .18, y - .03, x - .08, y + .07, x + .06, y + .07, x + .12, y - .01], null, j % 2 ? '#a8dcd2' : '#14505e', .026); if (R() < .3) path(g, [x + .12, y - .01, x + .1, y - .05, x + .05, y - .04, x + .05, y], null, '#f0faf4', .02); } };
const ground = (K, g, w, h, c = CREAM, seed = 1) => K.brush(g, K.rect(w, h), c, { sharp: 1, streaks: 2.4, light: '#fdf3d6', dark: '#d9bb80', seed });
const meadow = (K, g, x0, x1, y, seed) => { const R = K.rng(seed); br(K, g, [[x0, y + .07], [x0 + (x1 - x0) * .25, y + .11], [x0 + (x1 - x0) * .5, y + .04], [x0 + (x1 - x0) * .75, y + .1], [x1, y + .06], [x1, y - .09], [x0 + (x1 - x0) * .5, y - .11], [x0, y - .09]], '#7da254', { lw: .012, streaks: .5 }); for (let i = 0; i < (x1 - x0) * 12; i++) { const x = x0 + .08 + R() * (x1 - x0 - .16), q = y - .07 + R() * .1; K.line(g, [[x - .025, q + .06], [x, q], [x + .025, q + .065]], R() < .5 ? '#46702f' : '#b9d272', .014); if (R() < .25) K.dot(g, x + .03, q + .05, .02, R() < .5 ? RED : '#fff6da'); } };
const woodgrain = (x, y) => .5 + .24 * Math.sin(Math.PI * (y * 31 + 1.3 * Math.sin(Math.PI * x) + .5 * Math.sin(Math.PI * (x * 3 + y * 4)))) + .16 * Math.sin(Math.PI * (y * 17 + .9 * Math.sin(Math.PI * x * 2)));
// a painted board standing a little proud of the wall: back() is its ground, figs() the things on it, which are also carved up out of the wood
const board = (K, w, h, back, figs, { much = .55, cracks = .45, seed = 5, px = 210, holes } = {}) => K.surface(w, h, { px, npx: 110, depth: .06, puff: .045, fine: .0022, tex: woodgrain, gloss: .78, coat: .75, max: 1300,
  paint: g => { back(g); figs(g); K.glaze(g, w, h, { seed }); K.aged(g, w, h, { under: '#8a5a32', much, cracks, seed }); },
  high: g => { g.fillStyle = '#4a4a4a'; g.fillRect(-w / 2, -h / 2, w, h); const c = g.canvas, q = document.createElement('canvas'); q.width = c.width; q.height = c.height; const u = q.getContext('2d', { willReadFrequently: true }); u.setTransform(g.getTransform()); u.lineJoin = u.lineCap = 'round'; figs(u); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .22; g.drawImage(q, 0, 0); u.setTransform(1, 0, 0, 1, 0, 0); u.globalCompositeOperation = 'source-in'; u.fillStyle = '#fff'; u.fillRect(0, 0, q.width, q.height); g.globalAlpha = .7; g.drawImage(q, 0, 0); g.restore(); } });

const LW = 3.9, LH = 2.08;
const leftPic = K => board(K, LW, LH, g => { ground(K, g, LW, LH, CREAM, 3); for (const s of [-1, 1]) K.poly(g, K.rect(LW - .1, LH / 2 - .09, 0, s * LH / 4, .05), null, RED, .022); K.line(g, [[-LW / 2, 0], [LW / 2, 0]], '#5a3018', .05); },
  g => { for (const pair of [0, 1]) { const f = (pair ? -LH / 2 : 0) + .15, y = f + .45; meadow(K, g, -1.86, 1.86, f - .02, 4 + pair);
    if (!pair) { pFox(K, g, -1.2, f, .84); pGoose(K, g, 1.2, f, .84, -1, true); } else { pGoose(K, g, -1.2, f, .84, 1); pSack(K, g, 1.22, f, .76); }
    pMoon(K, g, 0, y + .02, .29); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) K.dot(g, s * (.5 + i * .14), y + .08 - i * .025, .026, INK); } }, { much: .5, cracks: .35, seed: 6 });

const BW = 5.56, BH = 2.08;
const pBoat = (K, g, bx, by) => {
  K.line(g, [[bx - .8, by + 1.1], [bx - .4, by - .4]], '#5a3414', .07); K.line(g, [[bx - .8, by + 1.1], [bx - .4, by - .4]], '#a8743a', .035);
  br(K, g, [[bx - .84, by + .02], [bx - .9, by + .46], [bx - .8, by + .66], [bx - .64, by + .7], [bx - .48, by + .66], [bx - .4, by + .44], [bx - .46, by + .02]], BLUE, { seed: 31 }); br(K, g, oval(bx - .64, by + .82, .145, .145), '#eab98c'); br(K, g, [[bx - .76, by + .8], [bx - .74, by + .66], [bx - .62, by + .58], [bx - .48, by + .66], [bx - .48, by + .78], [bx - .6, by + .74]], '#f6f2e6', { dark: '#b9b6b0', lw: .012 }); K.dot(g, bx - .575, by + .855, .022, INK); K.dot(g, bx - .5, by + .815, .035, '#d8946c');
  br(K, g, oval(bx - .64, by + .93, .26, .055), '#22384f', { lw: .012 }); br(K, g, [[bx - .79, by + .94], [bx - .76, by + 1.14], [bx - .64, by + 1.18], [bx - .52, by + 1.14], [bx - .49, by + .94]], '#2c486a', { lw: .014 }); K.line(g, [[bx - .77, by + .98], [bx - .51, by + .98]], RED, .045); K.line(g, [[bx - .64, by + .52], [bx - .5, by + .36], [bx - .7, by + .3]], '#1f3c5c', .1); br(K, g, oval(bx - .7, by + .3, .055, .055, 0, 8), '#eab98c', { lw: .01 });
  pFox(K, g, bx + .42, by + .05, .72, 1);
  br(K, g, [[bx - 1.32, by + .32], [bx - 1.12, by - .14], [bx - .6, by - .34], [bx + .5, by - .34], [bx + 1.08, by - .18], [bx + 1.34, by + .34], [bx + .8, by + .1], [bx - .6, by + .09]], '#b23c28', { seed: 33, streaks: 2 }); K.line(g, [[bx - 1.12, by + .13], [bx - .5, by - .01], [bx + .5, by - .01], [bx + 1.13, by + .14]], CREAM, .08); for (let i = -4; i <= 4; i++) K.poly(g, K.star(4, .05, .022).map(p => [p[0] + bx + i * .2, p[1] + by - .17]), OCHER);
};
const pHouse = (K, g, x, roof, mill) => { br(K, g, mill ? [[x - .3, -.05], [x - .17, .55], [x + .17, .55], [x + .3, -.05]] : K.rect(.62, .46, x, .18), '#fbf0d2', { sharp: 1 }); br(K, g, mill ? [[x - .24, .52], [x, .82], [x + .24, .52]] : [[x - .42, .38], [x, .78], [x + .42, .38]], roof, { sharp: 1, seed: 40 }); br(K, g, K.rect(.14, .24, x - (mill ? 0 : .12), .08, .05), '#7a4420', { sharp: 1, lw: .012 }); if (!mill) { br(K, g, K.rect(.15, .14, x + .14, .22), '#ffd070', { sharp: 1, lw: .02 }); K.line(g, [[x + .14, .15], [x + .14, .29]], INK, .012); } else { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .5; br(K, g, [[x, .5], [x + Math.cos(a) * .5, .5 + Math.sin(a) * .5], [x + Math.cos(a + .36) * .46, .5 + Math.sin(a + .36) * .46]], '#d9a766', { sharp: 1, lw: .014, streaks: .4 }); } K.dot(g, x, .5, .05, INK); } };
const backPic = K => board(K, BW, BH, g => { K.brush(g, K.rect(BW, BH), '#f2dca2', { sharp: 1, streaks: 2.6, light: '#fbeabc', dark: '#c8d4c0', seed: 9 }); const sky = g.createLinearGradient(0, .1, 0, 1); sky.addColorStop(0, 'rgba(120,180,200,0)'); sky.addColorStop(1, 'rgba(110,172,200,.9)'); g.fillStyle = sky; g.fillRect(-BW / 2, 0, BW, BH / 2);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; K.line(g, [[.2 + Math.cos(a) * .25, .55 + Math.sin(a) * .25], [.2 + Math.cos(a) * .35, .55 + Math.sin(a) * .35]], '#d98a2a', .026); } br(K, g, oval(.2, .55, .2, .2), '#f7b23c', { line: '#c96a1c' });
    br(K, g, [[-BW / 2, -.1], [-2.0, .5], [-1.2, .12], [-.4, .06], [.3, -.06], [1.3, .44], [BW / 2, .12], [BW / 2, -.4], [-BW / 2, -.4]], '#93b268', { sharp: 1, seed: 11 }); g.save(); g.translate(0, 0); waves(K, g, BW, -1.04, -.2, 3); g.restore();
    br(K, g, [[-BW / 2, 0], [-2.2, .04], [-1.75, -.25], [-1.6, -.6], [-1.75, -.9], [-1.6, -BH / 2], [-BW / 2, -BH / 2]], '#6f9a4a', { sharp: 1, seed: 14 }); br(K, g, [[BW / 2, 0], [2.2, .04], [1.8, -.25], [1.65, -.6], [1.8, -.9], [1.65, -BH / 2], [BW / 2, -BH / 2]], '#6f9a4a', { sharp: 1, seed: 15 });
    for (const [x, y] of [[-1.2, .72], [1.35, .8]]) for (const [dx, r] of [[-.15, .1], [0, .15], [.16, .11]]) K.dot(g, x + dx, y, r, '#fdf6e2'); for (const [x, y] of [[.82, .72], [1.0, .62], [-.8, .62]]) { path(g, [x - .1, y, x - .05, y + .07, x, y + .02, x, y - .01], null, INK, .02); path(g, [x, y - .01, x, y + .02, x + .05, y + .07, x + .1, y], null, INK, .02); } K.poly(g, K.rect(BW - .1, BH - .1, 0, 0, .06), null, RED, .024); },
  g => { pHouse(K, g, -2.2, RED); pHouse(K, g, 2.22, BLUE, true);
    for (const [x, y] of [[-1.72, -.36], [1.82, -.4], [-2.45, -.6], [2.45, -.7], [-2.05, -.82], [2.1, -.85]]) { for (let i = -2; i <= 2; i++) leaf(K, g, x, y - .08, Math.PI / 2 - i * .34, .28); bloom(K, g, x + .14, y - .05, .09, x < 0 ? RED : BLUE); }
    pBoat(K, g, .08, -.5); for (let i = -3; i <= 3; i++) path(g, [i * .44 - .2, -.92, i * .44 - .08, -.82, i * .44 + .06, -.82, i * .44 + .16, -.92], null, '#e8f6f0', .03); }, { much: .5, seed: 8, px: 200 });

const RW = 3.9, RH = 2.08, RY = WY;      // the right panel and the height of its middle
const rightPic = K => board(K, RW, RH, g => { const y = v => v - RY; K.brush(g, K.rect(RW, RH), '#a9cdd0', { sharp: 1, streaks: 2.4, light: '#fbe9ba', dark: '#6fa4bc', dir: [0, -1], seed: 12 }); br(K, g, [[-RW / 2, -.45], [-1.3, .0], [-.6, -.45], [.2, -.55], [1.2, -.08], [RW / 2, -.42], [RW / 2, -.9], [-RW / 2, -.9]], '#97b76a', { sharp: 1, seed: 16 }); for (const [a, b] of [[-1.4, .66], [-.4, .82], [1.6, .82]]) for (const [dx, r] of [[-.16, .1], [0, .15], [.17, .11]]) K.dot(g, a + dx, b, r, '#fdf8ea'); waves(K, g, RW, -1.04, -.82, 5); K.poly(g, K.rect(RW - .1, RH - .1, 0, 0, .06), null, RED, .024); },
  g => { const x = z => -(z - DZ), y = v => v - RY;
    K.line(g, [[.75, -.8], [.7, -.3], [.82, .25]], '#6a3c1c', .17); K.line(g, [[.72, -.75], [.68, -.3], [.78, .2]], '#a8743c', .05); for (const [a, b, c, d] of [[.72, -.2, .2, .25], [.72, -.4, 1.35, -.1], [.78, .15, 1.45, .5], [.78, .2, .35, .62], [.8, .25, .95, .8]]) K.line(g, [[a, b], [(a + c) / 2, d + .02], [c, d]], '#6a3c1c', .065);
    const R = K.rng(17); for (let i = 0; i < 64; i++) { const a = R() * TAU, r = Math.sqrt(R()); leaf(K, g, .82 + Math.cos(a) * r * .85, .36 + Math.sin(a) * r * .5, R() * TAU, .24, R() < .5 ? GREEN : '#76a358'); } for (const [a, b] of [[.3, .55], [.9, .78], [1.4, .45], [.75, .33], [1.38, .05], [.24, .12], [1.06, .14]]) bloom(K, g, a, b, .12, '#f8e4d4');
    br(K, g, oval(.55, .68, .12, .085, .3), RED, { lw: .012 }); br(K, g, oval(.65, .755, .058, .058, 0, 8), RED, { lw: .012 }); K.poly(g, [[.7, .77], [.77, .75], [.7, .73]], OCHER); K.poly(g, [[.45, .68], [.34, .76], [.42, .63]], '#7a1c10'); K.dot(g, .665, .77, .012, INK);
    meadow(K, g, -1.93, 1.93, -.74, 8); for (const [a, b] of [[1.5, -.68], [-.02, -.68], [.32, -.72]]) { K.line(g, [[a, b], [a, b + .24]], '#3f6a35', .026); bloom(K, g, a, b + .28, .11); }
    const cx = x(.9), top = y(.2); br(K, g, [[cx - .62, top], [cx - .58, top + .3], [cx - .3, top + .48], [cx, top + .52], [cx + .3, top + .48], [cx + .58, top + .3], [cx + .62, top]], '#f3e4bd', { sharp: 1 }); bloom(K, g, cx, top + .2, .16); for (const s of [-1, 1]) { leaf(K, g, cx + s * .14, top + .17, s > 0 ? .1 : Math.PI - .1, .32); bloom(K, g, cx + s * .43, top + .11, .085, BLUE); }
  }, { much: .5, seed: 10 });
const flowerPic = K => board(K, 1.3, .56, g => ground(K, g, 1.3, .56, CREAM, 27), g => { vine(K, g, -.58, .58, 0, .09); bloom(K, g, 0, 0, .2, RED, { rows: 2 }); }, { seed: 4, px: 230 });
const stilePic = K => board(K, .56, 1.0, g => ground(K, g, .56, 1.0, CREAM, 28), g => { K.line(g, [[0, -.42], [.05, -.1], [0, .18]], '#3f6236', .045); for (const [y, a] of [[-.3, .7], [-.16, 2.5], [.0, .9]]) leaf(K, g, 0, y, a, .28); bloom(K, g, 0, .22, .2, RED, { rows: 2 }); bloom(K, g, .12, -.12, .1, BLUE); }, { seed: 6, px: 230 });
const FW = 4.1, FH = 1.0;
const drawerPic = K => board(K, FW, FH, g => { ground(K, g, FW, FH, '#f0dcae', 33); waves(K, g, FW, -.52, -.06, 9); br(K, g, [[-2.1, -.06], [-1.75, .1], [-1.4, -.06], [-1.05, .1], [-.7, -.06], [-.35, .1], [.0, -.06], [.35, .1], [.7, -.06], [1.05, .1], [1.4, -.06], [1.75, .1], [2.1, -.06], [2.1, -.2], [-2.1, -.2]], TEAL, { line: '#eefaf4', lw: .03, streaks: 1 }); },
  g => { vine(K, g, -1.92, -.42, .27); vine(K, g, 1.92, .42, .27); bloom(K, g, 0, .27, .15, RED, { rows: 2 });
    for (const s of [-1, 1]) for (const [x, y, k, c] of [[1.3, -.2, 1, s < 0 ? RED : OCHER], [.52, -.29, .7, s < 0 ? OCHER : RED]]) { g.save(); g.translate(s * x, y); g.scale(-s * k, k); br(K, g, [[-.3, 0], [-.52, .2], [-.46, 0], [-.52, -.2]], c, { sharp: 1 }); br(K, g, [[-.34, 0], [-.14, .2], [.14, .2], [.36, .0], [.14, -.2], [-.14, -.2]], c, { seed: 7 }); br(K, g, [[-.1, .17], [.06, .3], [.1, .17]], c, { sharp: 1, lw: .012 }); K.dot(g, .18, .04, .055, '#fff', INK, .012); K.dot(g, .195, .04, .026, INK); path(g, [.05, .15, -.02, .06, -.02, -.06, .05, -.15], null, INK, .018); for (const a of [-.1, -.21]) path(g, [a, .09, a - .07, .04, a - .07, -.04, a, -.09], null, CREAM, .022); g.restore(); K.dot(g, s * (x - .48 * k), y + .14, .03, null, '#eefaf4', .016); } }, { much: .6, seed: 11, px: 230 });
const under = K => K.paint(6.2, 4.45, (g, w, h) => { walnut(K, g, w, h, 21); K.brush(g, K.rect(5.3, 3.5, 0, 0, .08), CREAM, { sharp: 1, streaks: 2 }); vine(K, g, -2.4, 2.4, 1.45); vine(K, g, -2.4, 2.4, -1.45);
  br(K, g, oval(0, 0, 1.18, 1.18, 0, 20), TEAL, { lw: .03 }); K.dot(g, 0, 0, 1.06, null, CREAM, .025); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; br(K, g, [[Math.cos(a) * 1.18, Math.sin(a) * 1.18], [Math.cos(a + .2) * 1.45, Math.sin(a + .2) * 1.45], [Math.cos(a + .39) * 1.18, Math.sin(a + .39) * 1.18]], i % 2 ? RED : OCHER, { streaks: .3 }); }
  for (const s of [-1, 1]) { g.save(); g.scale(s, s); br(K, g, [[-.7, .2], [-.3, .7], [.3, .65], [.64, .38], [.34, .1], [-.3, .02]], OCHER); br(K, g, [[-.65, .2], [-.95, .48], [-.88, .18], [-.93, -.04]], RED, { sharp: 1 }); K.dot(g, .37, .45, .055, '#fff', INK, .014); K.dot(g, .39, .45, .026, INK); for (const [a, b] of [[-.25, .36], [-.02, .44], [-.04, .25]]) path(g, [a, b + .11, a + .12, b + .06, a + .12, b - .06, a, b - .1], null, RED, .025); g.restore(); }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { bloom(K, g, sx * 2.05, sy * .68, .3, RED, { rows: 2 }); leaf(K, g, sx * 2.05, sy * .68, sy * -1.2, .6); leaf(K, g, sx * 2.05, sy * .68, sx > 0 ? 3.1 : 0, .55); }
  K.aged(g, w, h, { under: '#7a4a28', much: .5, seed: 2 }); }, { gloss: .55, relief: .5, px: 170 });
const walnut = (K, g, w, h, seed) => { g.fillStyle = '#6e3d20'; g.fillRect(-w / 2, -h / 2, w, h); K.grain(g, w, h, '#2a1208', { n: Math.round(h * 34), a: .35, seed }); K.grain(g, w, h, '#c98a4a', { n: Math.round(h * 14), a: .22, seed: seed + 4 }); };
// a moulded frame standing round a board on a wall that faces `dir`, centered on `p`
const framed = (K, w, h, face, wood, p, turn, out = .11, up = .085) => { const G = new K.THREE.Group(); G.add(K.plate(K.rect(w, h), .03, face, { bevel: 0, side: wood, at: [0, 0, .004] })); G.add(K.molding(K.rect(w - .02, h - .02), K.profile('frame', out, up), wood, { front: true })); G.position.set(...p); G.rotation.y = turn; return G; };
const heron = (K, x, z) => { const grey = gloss(K, '#8fa3b5'), slate = gloss(K, '#46586c'), white = gloss(K, '#f1ede2'), leg = gloss(K, '#c9952e'), L = [];
  L.push(K.rod(.018, .5, leg, { at: [-.04, .6, 0], seg: 8 }), K.tube([[.05, .83, .03], [.14, .72, .04], [.05, .65, .04]], .017, leg, { seg: 8 }), blob(K, grey, [-.04, .94, 0], [.24, .13, .12], [0, 0, .35]), cone(K, slate, .08, .25, [-.2, .9, 0], [-1, -.45, 0]));
  for (const s of [-1, 1]) L.push(blob(K, slate, [-.1, .93, s * .1], [.19, .07, .03], [0, 0, .35]));
  L.push(taper(K, [[.12, 1.0, 0], [.24, 1.1, 0], [.14, 1.22, 0], [.16, 1.36, 0], [.22, 1.39, 0]], t => .055 - .027 * t, white, 24), blob(K, white, [.23, 1.39, 0], [.072, .052, .052]), cone(K, gloss(K, '#f0a028'), .03, .24, [.28, 1.385, 0], [1, -.18, 0]), K.tube([[.25, 1.43, 0], [.14, 1.45, 0], [.04, 1.4, 0]], .012, slate, { seg: 8 }), ...eye(K, [.255, 1.405, .047], .012), ...eye(K, [.255, 1.405, -.047], .012));
  const G = K.group(bake(K, L)); G.position.set(x, 0, z); return G; };
// ---- the riverside on top
const little = (K, m, at, s, turn) => { const q = K.mesh(new K.THREE.SphereGeometry(1, 8, 6), m, at); q.scale.set(...s); if (turn) q.rotation.set(...turn); return q; };
// the ground of a bank: flat where the passengers stand, rising gently between and behind, and shelving down into the river
const INNER = 1.67, smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const height = (x, z) => { const u = Math.abs(x), shore = smooth((u - INNER) / .34); let hill = 0; for (const [a, b, r, h] of [[3.02, -.64, .42, .13], [3.04, .66, .4, .11], [3.0, -1.7, .5, .1], [2.0, -1.72, .34, .06], [2.95, 1.9, .42, .09]]) hill += h * smooth(1 - Math.hypot(u - a, z - b) / r); return WATER - .03 + (BANK - .012 - WATER + .03) * shore + hill * shore + Math.sin(z * 7.3 + u * 3) * .008 * shore; };
const turf = (K, s) => { const w = 3.1 - INNER, d = 4.36; return K.paint(w, d, g => { g.fillStyle = '#6c9a3c'; g.fillRect(-w / 2, -d / 2, w, d); const R = K.rng(30 + s);
  for (let i = 0; i < 260; i++) { g.globalAlpha = .26; K.dot(g, (R() - .5) * w, (R() - .5) * d, .05 + R() * .16, ['#97bc4e', '#487628', '#b4c45a'][i % 3]); } g.globalAlpha = 1; for (let i = 0; i < 900; i++) { const x = (R() - .5) * w, y = (R() - .5) * d; K.line(g, [[x, y], [x + (R() - .5) * .04, y + .025 + R() * .045]], R() < .5 ? '#3d6628' : '#c2d874', .009); }
  // a sandy, pebbled edge by the water, and a trodden path between the stones
  const e = -s * w / 2; const q = g.createLinearGradient(e, 0, e + s * .42, 0); q.addColorStop(0, '#6e5836'); q.addColorStop(.45, '#c2a468'); q.addColorStop(.7, 'rgba(194,164,104,.5)'); q.addColorStop(1, 'rgba(194,164,104,0)'); g.fillStyle = q; g.fillRect(-w / 2, -d / 2, w, d);
  for (let i = 0; i < 190; i++) ell(g, e + s * (.02 + R() * R() * .34), (R() - .5) * d, .012 + R() * .022, .01 + R() * .016, R() * 3, ['#e3d2a8', '#8e7a58', '#b7a27a'][i % 3]);
  const cx = s * FX - s * (INNER + 3.1) / 2; g.globalAlpha = .75; K.line(g, [[cx, 1.6], [cx + s * .06, .65], [cx - s * .04, -.6], [cx + s * .03, -1.5]], '#b59262', .15); g.globalAlpha = 1; }, { gloss: .15, relief: .6, px: 240 }); };
const earth = (K, w, h, seed) => K.paint(w, h, g => { g.fillStyle = '#6e4526'; g.fillRect(-w / 2, -h / 2, w, h); const R = K.rng(seed); for (let y = -h / 2 + .05, j = 0; y < h / 2 - .02; y += .105, j++) for (let x = -w / 2 + (j % 2) * .08; x < w / 2; x += .15 + R() * .07) br(K, g, oval(x, y + (R() - .5) * .025, .055 + R() * .035, .038 + R() * .016, (R() - .5) * .5, 8), ['#c4a474', '#a08258', '#d6bc8e', '#877052'][R() * 4 | 0], { lw: .009, streaks: .2, line: '#3c2210' }); K.aged(g, w, h, { under: '#5a3a20', much: .2, cracks: .2 }); }, { gloss: .25, relief: 1.6, px: 220 });
const bankMesh = (K, s) => { const T = K.THREE, G = new T.Group(), z0 = -2.22, z1 = 2.14, xs = Array.from({ length: 19 }, (_, i) => INNER + (3.1 - INNER) * (i / 18) ** 1.15), nz = 52, mid = (INNER + 3.1) / 2;
  const sheet = (rows, cols, at, mat, flip) => { const P = [], U = [], I = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const [p, u] = at(i, j); P.push(...p); U.push(...u); } for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) { const q = j * cols + i; if (flip) I.push(q, q + 1, q + cols + 1, q, q + cols + 1, q + cols); else I.push(q, q + cols + 1, q + 1, q, q + cols, q + cols + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return K.mesh(g, mat); };
  G.add(sheet(nz + 1, xs.length, (i, j) => { const x = s * xs[i], z = z0 + (z1 - z0) * j / nz; return [[x, height(x, z), z], [x - s * mid, -(z - (z0 + z1) / 2)]]; }, turf(K, s), s < 0));
  const lo = WATER - .12, dirt = earth(K, 3.1 - INNER, .6, 3 + s), flank = earth(K, 4.4, .6, 9 + s); dirt.side = flank.side = T.DoubleSide;
  G.add(sheet(2, nz + 1, (i, j) => { const z = z0 + (z1 - z0) * i / nz, y = j ? height(s * 3.1, z) : lo; return [[s * 3.1, y, z], [-s * (z - (z0 + z1) / 2), y - .59]]; }, flank, s > 0));
  for (const [z, dir] of [[z1, 1], [z0, -1]]) G.add(sheet(2, xs.length, (i, j) => { const x = s * xs[i], y = j ? height(x, z) : lo; return [[x, y, z], [(x - s * mid) * dir, y - .59]]; }, dirt, (s > 0) !== (dir > 0)));
  // solid ground underneath, so there is no looking into the case from any side
  G.add(K.slab(3.06 - INNER - .02, .1, z1 - z0 - .06, K.plain('#4a2e18', { rough: .95 }), { r: .01, at: [s * (INNER + 3.06) / 2, WATER - .1, (z0 + z1) / 2] }));
  // roots, stones and hanging grass along the broken edge
  const R = K.rng(52 + s), L = [], stones = ['#b7aa92', '#8f8a80', '#cbbd9c'].map(c => gloss(K, c, .7)), root = K.wood('#8a6844', { gloss: .2 }), grass = ['#7fae3e', '#5c8c32'].map(c => gloss(K, c, .7));
  const edge = (at, len, out) => { for (let d = .05; d < len; d += .09 + R() * .09) { const [x, z] = at(d), top = height(x, z), r = .025 + R() * .04, q = K.mesh(new T.IcosahedronGeometry(1, 0), stones[R() * 3 | 0], [x, WATER - .03 + R() * Math.max(.02, top - WATER - .04), z]); q.scale.set(r, r * .75, r); q.rotation.set(R() * 3, R() * 6, 0); L.push(q);
      for (let k = 0; k < 2; k++) { const b = K.mesh(new T.ConeGeometry(.016, .08 + R() * .07, 3), grass[k], [x + out[0] * .012 + out[1] * k * .03, top - .025, z + out[1] * .012 + out[0] * k * .03]); b.rotation.set(Math.PI - out[1] * .35, 0, out[0] * .35); L.push(b); }
      if (R() < .3) { const w = (R() - .5) * .16; L.push(taper(K, [[x, top - .03, z], [x + out[0] * .045 + out[1] * w * .5, (top + lo) / 2 + .02, z + out[1] * .045 + out[0] * w * .5], [x + out[0] * .015 + out[1] * w, WATER - .09, z + out[1] * .015 + out[0] * w]], t => .022 * (1 - t) + .004, root, 6, 4)); } } };
  edge(d => [s * 3.1, z0 + d], z1 - z0, [s, 0]); for (const [z, dir] of [[z1, 1], [z0, -1]]) edge(d => [s * (INNER + .3 + d), z], 3.1 - INNER - .3, [0, dir]);
  G.add(...bake(K, L));
  return G; };
const pad = (K, x, z, r, turn) => { const pts = [[0, 0]]; for (let i = 0; i <= 26; i++) { const a = .28 + i / 26 * (TAU - .56); pts.push([Math.cos(a) * r, Math.sin(a) * r]); } const m = K.plate(pts, .03, K.paint(1, 1, g => { g.fillStyle = '#4f9246'; g.fillRect(-1, -1, 2, 2); K.dot(g, 0, 0, .5, null, '#2f6b34', .2); for (let i = 0; i < 11; i++) { const a = .5 + i / 11 * (TAU - .7); K.line(g, [[0, 0], [Math.cos(a) * .42, Math.sin(a) * .42]], '#a8d27a', .022); } K.dot(g, 0, 0, .05, '#c9e08a'); }, { gloss: .7, px: 200 }), { bevel: .008 }); K.face(m, [0, 1, 0]); m.rotateZ(turn); m.position.set(x, WATER + .012, z); return m; };
const lily = (K, x, z, c = '#fbeef0') => { const L = [], w = gloss(K, c), y = WATER + .055; for (const [n, r, tilt, h] of [[8, .13, .28, 0], [6, .085, .8, .025]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + h * 9, q = little(K, w, [x + Math.cos(a) * r * .7, y + h + Math.sin(tilt) * r * .5, z + Math.sin(a) * r * .7], [r * .75, .016, r * .34]); q.rotation.set(0, -a, tilt, 'YZX'); L.push(q); } L.push(little(K, gloss(K, '#f2b92e'), [x, y + .05, z], [.04, .035, .04])); return L; };
const reeds = (K, x, z, n, seed) => { const R = K.rng(seed), L = [], stem = gloss(K, '#5f8a3c', .55), head = gloss(K, '#7a4322', .7); for (let i = 0; i < n; i++) { const a = x + (R() - .5) * .28, b = z + (R() - .5) * .18, h = .3 + R() * .38, l = (R() - .5) * .14, cat = i % 3 === 0; L.push(taper(K, [[a, WATER - .05, b], [a + l * .3, WATER + h * .55, b], [a + l, WATER + h, b]], t => cat ? .014 : .024 * (1 - t) + .003, stem, 6, 5)); if (cat) L.push(K.rod(.035, .17, head, { at: [a + l, WATER + h + .07, b], seg: 8 }), K.rod(.007, .07, stem, { at: [a + l, WATER + h + .18, b], seg: 5 })); } return L; };
// stones, roots, tufts of grass, flowers and toadstools
const growth = K => { const T = K.THREE, L = [], R = K.rng(77), stones = ['#b7aa92', '#8f8a80', '#cbbd9c', '#9c8a6c'].map(c => gloss(K, c, .65)), blades = ['#7fae3e', '#5c8c32', '#a3c254'].map(c => gloss(K, c, .7)), root = K.wood('#7a5a3c', { gloss: .2 });
  const rock = (x, y, z, r, m) => { const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + .22 * Math.sin(v.x * 4.1 + x * 9) * Math.cos(v.z * 3.7 + z * 7)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); const q = K.mesh(g, m, [x, y, z]); q.scale.set(r, r * .62, r * (.8 + R() * .4)); q.rotation.y = R() * 6; return q; };
  const tuft = (x, z, s) => { const y = height(x, z); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + R(), h = (.09 + R() * .09) * s, o = .035 * s; const b = K.mesh(new T.ConeGeometry(.013 * s, h, 4), blades[i % 3], [x + Math.cos(a) * o, y + h * .42, z + Math.sin(a) * o]); b.rotation.set(Math.sin(a) * .42, 0, -Math.cos(a) * .42); L.push(b); } };
  for (const s of [-1, 1]) {
    for (let z = -2.1; z < 2.05; z += .14 + R() * .16) { if (z > -.3 && z < .6) continue; const x = s * (1.73 + R() * .09), r = .045 + R() * .06; L.push(rock(x, height(x, z) + r * .12, z, r, stones[R() * 4 | 0])); }
    for (const z of [-1.62, -.7, 1.1, 1.62]) { const o = R() * .1; L.push(taper(K, [[s * 1.99, height(1.99, z) - .02, z], [s * 1.83, height(1.83, z) + .045, z + o], [s * 1.7, WATER + .05, z + o * 1.5], [s * 1.62, WATER - .05, z + .05 + o]], t => .028 * (1 - t) + .005, root, 10, 6)); }
    for (let i = 0; i < 46; i++) { const x = s * (1.98 + R() * 1.06), z = -2.1 + R() * 4.15; if (Object.values(SPOT).some(q => Math.hypot(Math.abs(x) - FX, z - q) < .5) || Math.abs(z - RZ) < .35 && Math.abs(x) < 2.1) continue; tuft(x, z, .75 + R() * .5); }
    const petals = ['#fff5dc', '#f2bd2e', '#d9503c', '#8fa8e8', '#f095b0'].map(c => gloss(K, c, .6)), eye = gloss(K, '#e09418');
    for (let i = 0; i < 26; i++) { const x = s * (2.02 + R() * 1.0), z = -2.05 + R() * 4.05; if (Object.values(SPOT).some(q => Math.hypot(Math.abs(x) - FX, z - q) < .5)) continue; const y = height(x, z), h = .05 + R() * .06, m = petals[R() * 5 | 0]; L.push(K.mesh(new T.CylinderGeometry(.006, .006, h, 4), blades[1], [x, y + h / 2, z])); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; L.push(little(K, m, [x + Math.cos(a) * .028, y + h, z + Math.sin(a) * .028], [.025, .009, .025])); } L.push(little(K, eye, [x, y + h + .007, z], [.016, .014, .016])); }
  }
  const cap = gloss(K, '#c9361f', .35), white = gloss(K, '#f6ecd4', .5);
  for (const [x, z, s] of [[-2.98, -.52, 1], [-2.9, -.66, .7], [-3.0, .76, .8], [2.98, -.72, .9], [2.0, -1.7, .7], [2.95, .62, .75]]) { const y = height(x, z) - .01; L.push(K.mesh(new T.CylinderGeometry(.018 * s, .028 * s, .1 * s, 8), white, [x, y + .05 * s, z]), K.mesh(new T.SphereGeometry(.075 * s, 12, 6, 0, TAU, 0, Math.PI / 2), cap, [x, y + .085 * s, z])); for (let i = 0; i < 5; i++) { const a = i * 2.2, t = i ? .045 : 0; L.push(little(K, white, [x + Math.cos(a) * t * s, y + (.085 + Math.sqrt(.0056 - t * t)) * s, z + Math.sin(a) * t * s], [.013 * s, .008 * s, .013 * s])); } }
  return L; };
const willow = (K, x, z, s, seed) => { const R = K.rng(seed), y0 = height(x, z) - .02, bark = K.wood('#9a7450', { up: true, gloss: .2 }), greens = ['#93b84a', '#b4d066', '#769c3a'].map(c => gloss(K, c, .65)), L = [taper(K, [[x, y0, z], [x - .07 * s, y0 + .2 * s, z], [x + .02 * s, y0 + .4 * s, z], [x, y0 + .56 * s, z]], t => (.11 - .065 * t + .05 * Math.max(0, .2 - t) * 4) * s, bark, 10, 8)];
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + seed, ex = x + Math.cos(a) * .2 * s, ez = z + Math.sin(a) * .17 * s, ey = y0 + (.68 + .06 * (i % 2)) * s; L.push(taper(K, [[x, y0 + .34 * s, z], [(x + ex) / 2, ey - .12 * s, (z + ez) / 2], [ex, ey, ez]], t => (.045 - .03 * t) * s, bark, 6, 6)); }
  for (let i = 0; i < 22; i++) { const a = i * 2.39996, k = Math.sqrt((i + .5) / 22); L.push(little(K, greens[i % 3], [x + Math.cos(a) * .24 * k * s, y0 + (.84 - .14 * k * k) * s + (R() - .5) * .06, z + Math.sin(a) * .21 * k * s], [.09 * s, .06 * s, .08 * s])); }
  for (let i = 0; i < 74; i++) { const a = i * 2.39996, k = .5 + .5 * R(), r = .31 * k * s, top = y0 + (.88 - .2 * k) * s; L.push(taper(K, [[x + Math.cos(a) * r * .5, top, z + Math.sin(a) * r * .5], [x + Math.cos(a) * r, top - .03 * s, z + Math.sin(a) * r], [x + Math.cos(a) * r * 1.1, top - (.18 + R() * .1) * s, z + Math.sin(a) * r * 1.1], [x + Math.cos(a) * r * 1.12, y0 + (.16 + R() * .3) * s, z + Math.sin(a) * r * 1.12]], t => (.017 - .012 * t) * s, greens[i % 3], 7, 3)); } return L; };
const gable = (K, w, h, d, m, at) => K.plate([[-w / 2, 0], [w / 2, 0], [0, h]], d, m, { at, bevel: .006 });
const house = (K, x, z, w, wallC, roofC) => { const L = [], d = .44, h = .48, y0 = BANK - .03, wall = gloss(K, wallC, .7), beam = K.wood('#7a4a2c', { gloss: .3 }), trim = gloss(K, '#f6ecd4'), glow = K.plain('#ffc458', { glow: .9, rough: .4 }), blue = gloss(K, BLUE), zf = z + d / 2;
  L.push(K.slab(w + .05, .09, d + .05, gloss(K, '#9c8c70', .85), { r: .015, at: [x, y0 + .03, z] }), K.slab(w, h, d, wall, { r: .012, at: [x, y0 + h / 2 + .03, z] }));
  for (const a of [-1, 1]) for (const b of [-1, 1]) L.push(K.slab(.045, h, .045, beam, { r: .008, at: [x + a * (w / 2 - .012), y0 + h / 2 + .03, z + b * (d / 2 - .012)] })); for (const b of [-1, 1]) L.push(K.slab(w + .02, .04, .04, beam, { r: .008, at: [x, y0 + h + .01, z + b * (d / 2 - .004)] }));
  const brace = K.slab(.035, h * .95, .025, beam, { r: .006, at: [x + w * .02, y0 + h / 2 + .04, zf] }); brace.rotation.z = .12; L.push(brace);
  // the door, with a step
  const dx = x - w * .27; L.push(K.plate([[-.085, 0], [.085, 0], [.085, .2], [.05, .26], [0, .28], [-.05, .26], [-.085, .2]], .035, gloss(K, '#8a3a20'), { at: [dx, y0 + .06, zf + .012], bevel: .006 }), little(K, K.metal('brass'), [dx + .045, y0 + .18, zf + .035], [.014, .014, .014]), K.slab(.24, .045, .09, gloss(K, '#b3a58a', .8), { r: .012, at: [dx, y0 + .045, zf + .045] }));
  // a lit window with a sill, shutters and a box of flowers
  const wx = x + w * .22, wy = y0 + .31; L.push(K.slab(.19, .17, .02, glow, { r: .004, at: [wx, wy, zf + .004] }), K.slab(.014, .17, .028, trim, { r: .003, at: [wx, wy, zf + .012] }), K.slab(.19, .014, .028, trim, { r: .003, at: [wx, wy, zf + .012] }), ...[-1, 1].flatMap(q => [K.slab(.025, .2, .04, trim, { r: .006, at: [wx + q * .1, wy, zf + .014] }), K.slab(.07, .2, .022, blue, { r: .006, at: [wx + q * .147, wy, zf + .014] })]), K.slab(.23, .025, .04, trim, { r: .006, at: [wx, wy + .097, zf + .016] }), K.slab(.25, .035, .075, beam, { r: .008, at: [wx, wy - .11, zf + .03] }));
  for (let i = -3; i <= 3; i++) L.push(little(K, gloss(K, i % 2 ? RED : '#f08a8a'), [wx + i * .033, wy - .077, zf + .05], [.022, .022, .022]));
  const tiles = K.paint(w + .14, .52, (g, a, b) => { g.fillStyle = roofC; g.fillRect(-1, -1, 2, 2); const R = K.rng(w * 90 | 0); for (let j = 0; j < 6; j++) for (let i = -9; i < 10; i++) { const p = i * .1 + (j % 2) * .05, q = .26 - (j + 1) * .09; br(K, g, [[p - .048, q + .11], [p - .048, q + .02], [p, q - .015], [p + .048, q + .02], [p + .048, q + .11]], roofC, { sharp: 1, lw: .008, streaks: .2, line: 'rgba(40,12,6,.7)', seed: R() * 99 | 0 }); } }, { gloss: .5, relief: 1.4, px: 300 });
  const rise = .3, half = d / 2 + .08, len = Math.hypot(half, rise), a = Math.atan2(rise, half), top = y0 + h + .03;
  for (const s of [-1, 1]) { const q = K.slab(w + .14, .055, len, gloss(K, roofC), { r: .012, at: [x, top + rise / 2, z + s * half / 2], faces: { top: tiles } }); q.rotation.x = s * a; L.push(q); }
  for (const s of [-1, 1]) L.push(K.face(gable(K, d, rise - .03, .05, wall, [x + s * (w / 2 - .025), top - .01, z]), [1, 0, 0]), little(K, glow, [x + s * (w / 2 + .002), top + .1, z], [.012, .045, .045]), K.face(K.hoop(.047, .011, beam, [x + s * (w / 2 + .008), top + .1, z]), [1, 0, 0]));
  const ridge = K.rod(.032, w + .16, beam, { at: [x, top + rise + .012, z], seg: 8 }); K.lie(ridge, [1, 0, 0]); L.push(ridge);
  L.push(K.slab(.12, .32, .12, gloss(K, '#a9543a', .75), { r: .012, at: [x + w * .28, top + .22, z - .09] }), K.slab(.16, .045, .16, gloss(K, '#5a2c1c'), { r: .01, at: [x + w * .28, top + .39, z - .09] }));
  return L; };
const lantern = (K, x, z) => { const iron = K.metal('dark'), y = height(x, z) - .02; return [K.lathe([[0, 0], [.09, 0], [.08, .04], [.03, .07], [.022, .45], [.05, .48], [0, .48]], iron, { at: [x, y, z], seg: 12 }), K.slab(.13, .16, .13, K.plain('#ffc766', { glow: .9, rough: .3 }), { r: .02, at: [x, y + .57, z] }), ...[[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([a, b]) => K.rod(.009, .18, iron, { at: [x + a * .068, y + .57, z + b * .068], seg: 6 })), K.lathe([[0, .12], [.13, 0], [.1, -.01], [0, .02]], iron, { at: [x, y + .66, z], seg: 12 }), little(K, K.metal('brass'), [x, y + .79, z], [.022, .022, .022])]; };
const wheel = (K, x, y, z) => { const w = K.wood('#c08a56'), L = []; for (const dx of [-.065, .065]) { L.push(K.mesh(new K.THREE.TorusGeometry(.33, .022, 6, 32), w, [x + dx, y, z])); L.at(-1).rotation.y = Math.PI / 2; for (let i = 0; i < 4; i++) { const s = K.slab(.022, .64, .03, w, { r: .006, seg: 1, at: [x + dx, y, z] }); s.rotation.x = i * Math.PI / 4; L.push(s); } } for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, p = K.slab(.16, .035, .13, w, { r: .008, seg: 1, at: [x, y + Math.sin(a) * .34, z + Math.cos(a) * .34] }); p.rotation.x = -a; L.push(p); } const axle = K.rod(.045, .56, K.metal('dark'), { at: [x + .2, y, z], seg: 8 }); K.lie(axle, [1, 0, 0]); L.push(axle); return L; };
const waterTop = K => { const w = 3.5, h = 4.33, foamed = (g, soft) => { const R = K.rng(61); for (const s of [-1, 1]) for (let i = 0; i < 420; i++) { const z = (R() - .5) * h, x = s * (1.695 - R() * R() * .17 + Math.sin(z * 9) * .018); g.globalAlpha = .12 + R() * .4; K.dot(g, x, z, .008 + R() * .028, soft); } g.globalAlpha = 1; };
  return K.surface(w, h, { px: 260, npx: 90, depth: .001, fine: .022, puff: 0, gloss: .92, coat: 1, max: 1200, tex: (x, y) => .5 + .22 * Math.sin(Math.PI * (x * 2 + .6 * Math.sin(Math.PI * y * 3))) + .2 * Math.sin(Math.PI * (y * 5 + .5 * Math.sin(Math.PI * x * 2))) + .08 * Math.sin(Math.PI * (x * 9 + y * 7)),
    paint: g => { const q = g.createLinearGradient(-w / 2, 0, w / 2, 0); [[0, '#84c4ae'], [.1, '#3f9c98'], [.28, '#1b6a7e'], [.5, '#0d4560'], [.72, '#1b6a7e'], [.9, '#3f9c98'], [1, '#84c4ae']].forEach(([a, c]) => q.addColorStop(a, c)); g.fillStyle = q; g.fillRect(-w / 2, -h / 2, w, h); const R = K.rng(41);
      const soft = (x, y, rx, ry, c, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const f = g.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, c); f.addColorStop(1, c.slice(0, 7) + '00'); g.globalAlpha = a; g.fillStyle = f; K.dot(g, 0, 0, 1, f); g.restore(); };
      for (let i = 0; i < 90; i++) soft((R() - .5) * w * .8, (R() - .5) * h, .1 + R() * .22, .3 + R() * .5, R() < .5 ? '#083048' : '#52aca4', .35);
      for (let i = 0; i < 5; i++) { const x = (R() - .5) * 2.4, y = -.3 - R() * 1.6; g.globalAlpha = .5; path(g, [x - .15, y, x - .05, y + .08, x + .07, y + .06, x + .13, y, x + .07, y - .06, x - .05, y - .08, x - .15, y], '#072438'); K.poly(g, [[x - .14, y], [x - .24, y + .07], [x - .24, y - .07]], '#072438'); }
      for (let i = 0; i < 80; i++) { const x = (R() - .5) * w, y = (R() - .5) * h, l = .08 + R() * .18; g.globalAlpha = .18 + R() * .3; path(g, [x - l, y, x - l * .4, y - .05, x + l * .4, y - .05, x + l, y], null, '#e2f6ee', .01 + R() * .008); }
      for (const [x, z] of [[-.9, -1.55], [.55, 1.41], [-.75, 1.55], [1.25, -1.6], [-1.56, .98], [1.55, 1.85]]) for (const r of [.3, .42]) { g.globalAlpha = .4; ell(g, x, -(z + .04), r + .08, r, 0, null, '#d6f2ea', .012); }
      g.globalAlpha = 1; foamed(g, '#f4fcf6'); } }); };
const riverside = K => {
  const L = [], oak = K.wood('#d9a368', { gloss: .6 }), stones = ['#bcae92', '#a89a82', '#cabc9c'].map(c => gloss(K, c, .75)), R = K.rng(19);
  for (const s of [-1, 1]) {
    // a stepping place of fitted stones for each passenger
    for (const z of Object.values(SPOT)) { L.push(K.rod(.43, .07, gloss(K, '#8c7757', .9), { at: [s * FX, BANK - .034, z], seg: 24 })); for (let i = 0; i < 7; i++) { const a = i / 6 * TAU, r = i < 6 ? .27 : 0, q = K.plate(Array.from({ length: 7 }, (_, k) => { const t = k / 7 * TAU, f = (i < 6 ? .135 : .15) * (.86 + R() * .26); return [Math.cos(t) * f, Math.sin(t) * f]; }), .045, stones[(i + (s > 0 ? 1 : 0)) % 3], { bevel: .015 }); K.face(q, [0, 1, 0]); q.position.set(s * FX + Math.cos(a) * r, BANK - .018, z + Math.sin(a) * r); L.push(q); } }
    // a jetty on posts, for stepping down to the boat
    for (let i = 0; i < 5; i++) L.push(K.slab(.085, .045, .56 - (i % 2) * .04, oak, { r: .012, at: [s * (2.02 - i * .09), BANK - .06 - i * .006, RZ] }));
    for (const z of [-.25, .25]) L.push(K.rod(.035, .46, oak, { at: [s * 1.66, .56, RZ + z], seg: 10 }), little(K, gloss(K, RED), [s * 1.66, .8, RZ + z], [.045, .032, .045]));
  }
  L.push(...house(K, -2.55, -1.93, .76, '#f4e6c2', '#b04630'), ...house(K, 2.46, -1.93, .7, '#e9c98a', '#3f6480'), ...wheel(K, 1.68, .66, -1.9), ...lantern(K, 2.92, 1.88),
    ...willow(K, -1.94, -1.93, .78, 3), ...willow(K, -2.86, 1.86, .66, 4), ...willow(K, -2.0, 1.94, .46, 9), ...willow(K, 2.02, 1.92, .52, 12), ...growth(K));
  for (const [x, z, n, seed] of [[-1.55, -1.95, 9, 1], [-.2, -2.02, 11, 2], [1.35, -1.25, 7, 3], [1.55, 1.85, 9, 5], [-1.56, .98, 6, 6], [-1.56, -.72, 6, 7]]) L.push(...reeds(K, x, z, n, seed));
  L.push(pad(K, -.75, 1.55, .36, 2.4), pad(K, -1.22, 1.8, .24, .6), pad(K, 1.18, .98, .25, 4), pad(K, 1.25, -1.62, .34, 1.2), pad(K, .75, -1.85, .24, 5), ...lily(K, -.75, 1.55), ...lily(K, 1.25, -1.62, '#f6c3d0'), ...lily(K, 1.18, .98));
  return [...bake(K, L), heron(K, -.9, -1.55)];
};
const coin = (K, x, y, z) => { const c = K.metal('copper'), face = K.paint(.54, .54, g => { g.fillStyle = '#cf7d4c'; g.fillRect(-1, -1, 2, 2); K.dot(g, 0, 0, .235, null, '#8a4626', .022); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; K.dot(g, Math.cos(a) * .205, Math.sin(a) * .205, .008, '#8a4626'); } K.poly(g, [[-.14, -.02], [.14, -.02], [.09, -.09], [-.09, -.09]], '#7a3a1e'); K.line(g, [[0, -.02], [0, .14]], '#7a3a1e', .016); K.poly(g, [[.012, .13], [.11, .02], [.012, .02]], '#7a3a1e'); for (const s of [-.1, .05]) path(g, [s - .07, -.13, s - .03, -.1, s + .03, -.1, s + .06, -.13], null, '#7a3a1e', .014); }, { gloss: .8, relief: 1.5, px: 520, metal: g => { g.fillStyle = '#fff'; g.fillRect(-1, -1, 2, 2); } });
  face.roughness = .34; const m = K.plate({ c: [0, 0], r: .27 }, .06, face, { side: c, bevel: .014, seg: 36 }); K.face(m, [1, 0, 0]); m.position.set(x, y, z); return m; };
const PY = -.02;      // where the brass plate and its coin slot are
// engraved brass, rubbed bright where fingers have been
const plate = K => { const w = 2.6, h = .66, lines = (g, c) => { K.poly(g, K.rect(w - .1, h - .1, 0, 0, .07), null, c, .022); K.poly(g, K.rect(w - .18, h - .18, 0, 0, .04), null, c, .009); for (const [t, x] of [['ONE PENNY', -.7], ['TO CROSS', .7]]) { K.words(g, t, x, .055, .168, c, { weight: 800 }); path(g, [x - .34, -.14, x - .24, -.09, x - .12, -.19, x, -.14, x + .12, -.09, x + .24, -.19, x + .34, -.14], null, c, .02); } K.poly(g, K.rect(.19, .6, 0, 0, .095), null, c, .016); };
  const face = K.surface(w, h, { px: 640, npx: 380, depth: .018, puff: .004, tex: (x, y) => { const q = Math.sin(Math.floor(y * 170) * 127.1) * 43758.5; return q - Math.floor(q); }, fine: .00045, coat: .3, max: 1700,
    paint: g => { g.fillStyle = '#efc467'; g.fillRect(-2, -1, 4, 2); for (const [x, y, r] of [[-.55, .1, .5], [.6, -.08, .55], [0, 0, .28]]) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,240,180,.8)'); q.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = q; g.fillRect(-2, -1, 4, 2); } K.aged(g, w, h, { under: '#c99540', dirt: '#5a3406', much: .18, cracks: 0 }); lines(g, '#3a2002'); K.poly(g, K.rect(.09, .56, 0, 0, .045), '#100602'); },
    metal: g => { g.fillStyle = '#fff'; g.fillRect(-2, -1, 4, 2); K.poly(g, K.rect(.09, .56, 0, 0, .045), '#000'); }, rough: g => { g.fillStyle = '#505050'; g.fillRect(-2, -1, 4, 2); lines(g, '#aaa'); },
    high: g => { g.fillStyle = '#ddd'; g.fillRect(-2, -1, 4, 2); lines(g, '#000'); K.poly(g, K.rect(.09, .56, 0, 0, .045), '#000'); } });
  const brass = K.metal('brass', .26), m = K.plate(K.rect(w, h, 0, 0, .09), .08, face, { side: brass, bevel: .018, at: [0, PY, FRONT + .04] }); const rimmed = K.molding(K.rect(w - .03, h - .03, 0, 0, .085), K.profile('bead', .022, .032), brass, { front: true, at: [0, PY, FRONT + .078] });
  const screw = (x, y, a) => { const dome = K.mesh(new K.THREE.SphereGeometry(.048, 18, 6, 0, TAU, 0, Math.PI / 2), brass); dome.rotation.x = Math.PI / 2; dome.scale.y = .6; const slot = K.slab(.074, .014, .02, K.metal('dark'), { r: .004, seg: 1, at: [0, 0, .024] }); slot.rotation.z = a; const q = K.group(dome, slot); q.position.set(x, y, FRONT + .08); return q; };
  return K.group(m, rimmed, ...[-1, 1].flatMap(s => [-1, 1].map(q => screw(s * (w / 2 - .11), PY + q * (h / 2 - .11), s * .7 + q * .4)))); };
const art = {
  boat: K => { const G = boat(K), ripple = (o, op) => K.keep(new K.THREE.MeshBasicMaterial({ color: '#e8fff6', transparent: true, opacity: op, depthWrite: false, side: K.THREE.DoubleSide }));
    for (const [rx, rz, t, op] of [[.86, .47, .03, .38], [1.02, .6, .018, .2]]) { const m = K.mesh(new K.THREE.RingGeometry(1 - t / rz, 1, 56), ripple(0, op), [-BX / 2, WATER + .004, RZ]); m.rotation.x = -Math.PI / 2; m.scale.set(rx, rz, 1); m.castShadow = false; G.add(m); } return G; },
  fox, goose, grain: sack,
  gate: K => { const face = board(K, .9, .8, g => { K.brush(g, K.rect(.9, .8), RED, { sharp: 1, streaks: 3 }); for (const a of [-.15, .15]) K.line(g, [[a, -.4], [a, .4]], '#6a1f14', .016); K.poly(g, K.rect(.78, .68, 0, 0, .05), null, CREAM, .03); }, g => { for (let i = 0; i < 4; i++) leaf(K, g, 0, -.05, i * Math.PI / 2 + .79, .36); bloom(K, g, 0, -.05, .19, '#f6ead0', { rows: 2 }); for (const x of [-.3, .3]) for (const y of [-.25, .25]) K.dot(g, x, y, .032, OCHER, INK, .01); }, { much: .7, seed: 14, px: 340 });
    const m = K.plate(K.rect(.9, .8, 0, 0, .04), .08, face, { side: gloss(K, '#7a2416'), bevel: .02 }); K.face(m, [1, 0, 0]); m.position.set(WALL + .065, -.2, .9); return K.group(m, K.lie(K.lathe([[0, 0], [.07, 0], [.055, .03], [.028, .045], [.05, .08], [0, .1]], K.metal('brass'), { at: [WALL + .105, .07, .9], seg: 16 }), [1, 0, 0])); },
  penny: K => K.group(coin(K, W / 2 - .3, -.26, .9)), paid: K => K.group(coin(K, 0, PY, FRONT + .08)),
  post: plate,
  drawer: K => { const oak = K.wood('#e0ac72', { gloss: .35 }), y = DY - DH / 2 + .02, back = -.42, zf = D / 2 - .14, len = zf - back, zc = (zf + back) / 2, brass = K.metal('brass'), iw = DW - .12, front = D / 2 + .02;
    const G = K.group(K.slab(DW, DH, .16, K.wood('#8a5030'), { r: .05, at: [0, DY, D / 2 - .06] }), framed(K, FW, FH, drawerPic(K), K.wood('#b87a48', { gloss: .7 }), [0, DY, front - .004], 0, .085, .06), K.slab(iw, .08, len, oak, { r: .015, at: [0, y + .06, zc] }), ...[-1, 1].map(s => K.slab(.1, DH - .3, len, oak, { r: .025, at: [s * (iw / 2 - .05), y + .02 + (DH - .3) / 2, zc] })), K.slab(iw, DH - .3, .1, oak, { r: .025, at: [0, y + .02 + (DH - .3) / 2, back + .05] }), K.slab(iw - .2, .02, len - .1, K.felt('#5a2a1c'), { r: .004, at: [0, y + .108, zc] }),
      K.lie(K.lathe([[0, 0], [.13, 0], [.12, .025], [.05, .05], [.05, .08], [.1, .12], [.095, .17], [0, .19]], brass, { at: [0, DY - .12, front + .04] }), [0, 0, 1]));
    const L = [], bed = DY - .19;
    // a bed of straw and a checked cloth, raised so that everything on it can be seen
    L.push(K.slab(iw - .28, bed - y - .13, 1.95, K.wood('#8a6236', { gloss: .1 }), { r: .06, at: [0, (bed + y + .09) / 2, .72] }));
    const straw = gloss(K, '#e2bc62', .7), R = K.rng(5); for (let i = 0; i < 90; i++) { const q = K.mesh(new K.THREE.CylinderGeometry(.009, .006, .22 + R() * .2, 4), straw, [(R() - .5) * (iw - .72), bed + .01 + R() * .03, -.05 + R() * 1.65]); q.rotation.set(Math.PI / 2 + (R() - .5) * .25, 0, R() * 6.3); L.push(q); }
    const check = K.paint(2.5, 1.7, (g, w, h) => { g.fillStyle = '#e8dcc0'; g.fillRect(-2, -1, 4, 2); g.globalAlpha = .62; g.fillStyle = '#8f2a20'; for (let x = -w / 2; x < w / 2; x += .28) g.fillRect(x, -h / 2, .14, h); for (let q = -h / 2; q < h / 2; q += .28) g.fillRect(-w / 2, q, w, .14); g.globalAlpha = .3; for (let q = -h / 2; q < h / 2; q += .022) K.line(g, [[-w / 2, q], [w / 2, q]], '#5a3a20', .005); g.globalAlpha = 1; }, { gloss: .05, relief: .8 });
    const cloth = K.plate([[-1.25, -.7], [-.9, -.82], [.95, -.78], [1.25, -.55], [1.18, .7], [.7, .82], [-1.1, .76], [-1.3, .2]], .035, check, { bevel: .008 }); K.face(cloth, [0, 1, 0]); cloth.rotateZ(.06); cloth.position.set(-.42, bed + .05, .72); G.add(cloth);
    const top = bed + .07, crust = gloss(K, '#b9702c', .65), floury = gloss(K, '#f4d79a', .8);
    // a crusty loaf
    L.push(blob(K, crust, [-1.28, top + .26, .62], [.66, .3, .43], [0, .3, 0])); for (const k of [-1, 0, 1]) L.push(blob(K, floury, [-1.28 + k * .34, top + .535 - Math.abs(k) * .065, .62 - k * .106], [.055, .03, .26], [0, -.3, -k * .34]));
    // cheese
    const cheese = gloss(K, '#f4c44a', .5), rind = gloss(K, '#b9611c', .5), wedge = K.plate([[-.42, -.32], [.5, -.02], [-.42, .4]], .36, cheese, { bevel: .035 }); wedge.rotation.set(-Math.PI / 2, 0, -.35); wedge.position.set(-.3, top + .19, 1.05); L.push(wedge); for (const [x, z, r] of [[-.42, .98, .085], [-.18, 1.08, .055], [-.52, 1.2, .048], [-.02, 1.12, .038]]) L.push(blob(K, gloss(K, '#c08a24', .6), [x, top + .372, z], [r, .012, r]));
    const sl = K.slab(.075, .37, .76, rind, { r: .03, at: [-.7, top + .19, .89] }); sl.rotation.y = -.35; L.push(sl);
    // a red apple with its leaf
    L.push(blob(K, gloss(K, '#c02f22', .25), [.28, top + .22, .55], [.23, .215, .23]), K.rod(.014, .12, gloss(K, '#5a3418'), { at: [.29, top + .46, .55], seg: 6 }), blob(K, gloss(K, '#5f8c32'), [.37, top + .46, .55], [.1, .015, .05], [0, .4, .4]));
    // a folded blanket
    const wool = K.paint(1.2, 1.1, (g, a, b) => { g.fillStyle = '#e7d3a8'; g.fillRect(-1, -1, 2, 2); for (const [x, c, t] of [[-.42, BLUE, .16], [-.25, RED, .05], [0, BLUE, .05], [.25, RED, .05], [.42, BLUE, .16]]) K.line(g, [[x, -b / 2], [x, b / 2]], c, t); for (let j = -b / 2; j < b / 2; j += .035) K.line(g, [[-a / 2, j], [a / 2, j]], 'rgba(120,80,40,.3)', .01); }, { gloss: .05, relief: 1.8 });
    for (let i = 0; i < 3; i++) L.push(K.slab(1.18 - i * .05, .15, 1.08 - i * .06, wool, { r: .07, seg: 3, at: [1.38 + (i % 2) * .025, bed + .085 + i * .14, .7] }));
    for (let i = -6; i <= 6; i++) L.push(K.rod(.016, .15, gloss(K, CREAM, .9), { at: [1.38 + i * .085, bed + .06, 1.29], seg: 5 }));
    // the flute, laid across the blanket
    const fw = gloss(K, '#7a2c14', .3), fl = new K.THREE.Group(); fl.add(K.rod(.085, 1.5, fw, { seg: 16 }), ...[-.66, -.48, .72].map(q => K.rod(.096, .06, brass, { at: [0, q, 0], seg: 16 }))); for (let i = 0; i < 6; i++) fl.add(blob(K, gloss(K, '#140804'), [0, -.22 + i * .14, .08], [.028, .032, .012])); fl.rotation.set(-Math.PI / 2, 0, -.9); fl.position.set(1.2, bed + .5, .72); G.add(fl);
    // and a paper boat somebody folded on a slow day
    const paper = gloss(K, '#f7f3e6', .8), boatL = [[-.3, .12], [-.16, -.02], [.16, -.02], [.3, .12]]; const pb = new K.THREE.Group(); for (const s of [-1, 1]) { const q = K.plate(boatL, .012, paper, { bevel: 0, at: [0, 0, s * .06] }); q.rotation.x = s * .35; pb.add(q); } pb.add(K.plate([[-.14, .08], [.14, .08], [0, .31]], .012, paper, { bevel: 0 })); pb.position.set(.33, top + .02, 1.3); pb.rotation.y = -.3; G.add(pb);
    G.add(...bake(K, L)); return G; },
  body: K => {
    const wood = K.wood('#9a5c38', { gloss: .7 }), dark = K.wood('#7a4428', { gloss: .7 }), light = K.wood('#b87a48', { gloss: .7 }), inside = K.wood('#8a5a3a', { gloss: .2 }), brass = K.metal('old', .34), L = [], G = new K.THREE.Group(), T = .16, mid = [WALL * 2, FRONT - BACK];
    G.add(K.slab(T, WH, FRONT - BACK, wood, { r: .03, at: [-WALL + T / 2, WY, DZ] }), K.slab(WALL * 2, WH, T, wood, { r: .03, at: [0, WY, BACK + T / 2] }));
    G.add(framed(K, LW, LH, leftPic(K), light, [-WALL, WY, DZ], -Math.PI / 2), framed(K, BW, BH, backPic(K), light, [0, WY, BACK], Math.PI));
    // the right wall has a little doorway cut in it, and so does the board on it
    const hole = [K.rect(.8, .71, -(.9 - DZ), -.18 - WY)];
    const right = K.plate(K.rect(FRONT - BACK, WH), T, wood, { holes: hole, side: inside, bevel: .012 }); K.face(right, [1, 0, 0]); right.position.set(WALL - T / 2, WY, DZ); G.add(right);
    const pic = K.plate(K.rect(RW, RH), .02, rightPic(K), { holes: hole, side: inside, bevel: 0 }); K.face(pic, [1, 0, 0]); pic.position.set(WALL + .006, WY, DZ); G.add(pic);
    const fr = K.molding(K.rect(RW - .02, RH - .02), K.profile('frame', .11, .085), light, { front: true }); fr.rotation.y = Math.PI / 2; fr.position.set(WALL, WY, DZ); G.add(fr);
    const red = K.felt('#8f2f35'); L.push(...[[-.56, .02], [.2, .02]].map(([y, h]) => K.slab(.42, h, .84, red, { r: .004, at: [WALL - T - .2, y, .9] })), ...[.47, 1.33].map(z => K.slab(.42, .74, .02, red, { r: .004, at: [WALL - T - .2, -.18, z] })), K.slab(.02, .76, .86, red, { r: .004, at: [WALL - T - .4, -.18, .9] }));
    for (const z of [.37, 1.43]) L.push(K.slab(.07, 1.6, .075, dark, { r: .012, at: [WALL + .05, -.62, z] }));
    L.push(K.slab(.13, .07, 1.14, dark, { r: .02, at: [WALL + .06, -1.45, .9] }), K.slab(.13, .06, 1.14, dark, { r: .02, at: [WALL + .06, .255, .9] }));
    // the front: a rail above the drawer and a post at each side of it, each holding a painted board
    const rail = WATER - (DY + DH / 2) - .02, ry = WATER - rail / 2, side = WALL - DW / 2 - .02, sh = DY + DH / 2 + .02 - LO, flowers = flowerPic(K), stiles = stilePic(K);
    G.add(K.slab(WALL * 2, rail, T, wood, { r: .025, at: [0, ry, FRONT - T / 2] }));
    for (const s of [-1, 1]) { G.add(K.slab(side, sh, T, wood, { r: .025, at: [s * (WALL - side / 2), LO + sh / 2, FRONT - T / 2] }), framed(K, 1.3, .56, flowers, light, [s * 2.14, -.17, FRONT], 0, .075, .06), framed(K, .5, .96, stiles, light, [s * 2.62, -1.38, FRONT], 0, .07, .055)); }
    // the hollow the drawer slides in
    const cw = DW + .12, c0 = -.52, c1 = FRONT - T, cz = (c0 + c1) / 2, cy = DY;
    L.push(K.slab(cw, .06, c1 - c0, inside, { r: .01, at: [0, DY - DH / 2 - .02, cz] }), K.slab(cw, .05, c1 - c0, inside, { r: .01, at: [0, DY + DH / 2 + .05, cz] }), ...[-1, 1].map(s => K.slab(.06, DH + .1, c1 - c0, inside, { r: .01, at: [s * (cw / 2 + .01), cy, cz] })), K.slab(cw, DH + .1, .06, inside, { r: .01, at: [0, cy, c0] }));
    // a stepped plinth and a moulded cornice, mitred all round, turned corner posts and bracket feet
    G.add(K.molding(K.rect(...mid), K.profile('plinth', .15, .24), dark, { at: [0, LO - .2, DZ] }), K.molding(K.rect(...mid), K.profile('cornice', .1, .1), light, { at: [0, WATER - .095, DZ] }), K.molding(K.rect(mid[0] + .02, mid[1] + .02), K.profile('bead', .028, .035), brass, { at: [0, LO + .042, DZ] }));
    L.push(K.slab(6.06, .16, 4.34, dark, { r: .03, at: [0, LO - .1, DZ], faces: { bottom: under(K) } }));
    for (const x of [-WALL, WALL]) for (const z of [BACK, FRONT]) { const px = x - Math.sign(x) * .01, pz = z - Math.sign(z - DZ) * .01;
      L.push(K.lathe([[0, -1.2], [.13, -1.2], [.13, -1.09], [.085, -1.06], [.115, -1.0], [.115, -.95], [.075, -.89], [.095, -.55], [.105, -.2], [.08, .6], [.072, .9], [.115, .95], [.115, 1.0], [.08, 1.04], [.125, 1.09], [.125, 1.13], [0, 1.13]], wood, { at: [px, WY, pz], seg: 18 }));
      for (const [y, r] of [[-1.03, .1], [.99, .1]]) { const h = K.mesh(new K.THREE.TorusGeometry(r, .014, 8, 20), brass, [px, WY + y, pz]); h.rotation.x = Math.PI / 2; L.push(h); } }
    const foot = [[0, 0], [.62, 0], [.6, -.06], [.42, -.1], [.3, -.09], [.26, -.16], [.3, -.2], [.26, -.235], [.04, -.235], [0, -.2]], mirror = foot.map(([a, b]) => [-a, b]).reverse();
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * 3.12, z = sz > 0 ? FRONT + .08 : BACK - .08, f = sx > 0 ? mirror : foot;
      // one bracket along the front or back, one along the side
      L.push(K.plate(f, .13, dark, { at: [x, LO - .19, z - sz * .04], bevel: .03 })); const e = K.plate(sz > 0 ? foot : mirror, .13, dark, { bevel: .03 }); e.rotation.y = Math.PI / 2; e.position.set(x - sx * .04, LO - .19, z); L.push(e); }
    G.add(...bake(K, L));
    // the river and its banks
    G.add(K.slab(3.52, .08, 4.3, gloss(K, '#1d6a78', .15), { r: .008, at: [0, WATER - .04, DZ], faces: { top: waterTop(K) } }));
    for (const z of [FRONT + .012, BACK - .012]) G.add(K.slab(3.6, .1, .075, dark, { r: .02, at: [0, WATER - .035, z] }));
    for (const s of [-1, 1]) G.add(bankMesh(K, s));
    G.add(...riverside(K)); return G; },
};
const says = { fox: 'the fox', goose: 'the goose', grain: 'the sack of grain' };
const rider = k => ({ name: says[k], press: [0, 1, 0], by: .1, face: [0, 0, 1], of: 'wood', place(o, v, S) { const u = o.userData; if (!u.at) { u.at = spot(S, k, (S.boat - .5) * BX); u.s = S[k]; u.t = 1; o.position.set(...u.at); } },
  can: S => S[k] === 1 || S[k] === side(S) && !WHO.some(q => S[q] === 1), do: S => { S[k] = S[k] === 1 ? side(S) : 1; }, stuck: S => S[k] !== side(S) ? 'The boat is on the other bank.' : 'There’s only room for one beside the ferryman.', mesh: K => art[k](K) });
export default {
  id: 'ferry', name: 'The ferryman’s box', tier: 4, level: 'Room for one passenger', size: [W, H, D], yaw: -.3, heart: [0, DY + .4, D / 2 + .4],
  real: 'The box is our own, but the riddle on it is more than eleven hundred years old. It’s in a book of puzzles “to sharpen the young”, probably written by Alcuin of York, a teacher at the court of Charlemagne. He told it with a wolf, a goat and a cabbage.',
  inside: 'Bread, cheese, a flute and a blanket: everything a ferryman needs for a long day.',
  uses: ['press', 'slide', 'use'], teach: ['press', 'slide'],
  parts: {
    boat: { name: 'the boat', slide: [1, 0, 0], by: BX, slow: 5, face: [0, 0, 1], lim: S => !trouble(S), stuck: S => trouble(S) === 'fox' ? 'The ferryman won’t go. Look at how the fox is watching the goose.' : trouble(S) ? 'The ferryman won’t go. That goose would have the grain eaten in a minute.' : '', mesh: K => art.boat(K) },
    fox: rider('fox'), goose: rider('goose'), grain: rider('grain'),
    gate: { name: 'the little door on the right', slide: [0, -1, 0], by: .72, slow: 5, face: [1, 0, 0], lim: () => false, stuck: S => S.gate ? 'It stays open.' : 'It’s held from above, as if the whole bank had to sink before it could move.', mesh: K => art.gate(K) },
    penny: { item: 'An old penny', name: 'the penny', face: [1, 0, 0], found: S => S.gate === 1, stuck: () => '', fits: 'post', fit: 'It drops, rolls a long way, and something lets go.', nope: () => 'Nobody there is asking for money.', mesh: K => art.penny(K), used: K => art.paid(K) },
    post: { name: 'the ferryman’s brass plate', face: [0, 0, 1], mesh: K => art.post(K) },
    drawer: { name: 'the drawer', slide: [0, 0, 1], by: .7, to: 3, face: [0, 0, 1], lim: S => S.penny === 2, stuck: S => S.gate ? 'Still shut. The brass plate above it says what it’s waiting for.' : 'It doesn’t budge. There’s work to do first, by the look of the river.', mesh: K => art.drawer(K) }
  },
  then(S) { if (over(S) && S.boat === 1) S.gate = 1; },
  marks: [{ name: 'The first crossing', is: S => S.boat === 1 }, { name: 'There and back again', is: S => S.goose === 1 && S.boat === 1 && (S.fox === 2 || S.grain === 2) }, { name: 'All across, nobody eaten', is: S => S.gate === 1 }, { name: 'A penny for the ferry', is: S => S.penny >= 1 }, { name: 'Paid in full', is: S => S.penny === 2 }], open: S => S.drawer >= 3,
  knock: (p, n) => n[2] > .7 && p[1] < -.6 ? { hollow: true, say: 'Hollow. There’s a drawer behind it.' } : n[0] > .7 && p[1] > -.8 && p[2] > .3 ? { hollow: true, say: 'Hollow, just here. Something small and metal jumped.' } : false,
  shaken: S => S.penny === 0 ? 'A coin rattles somewhere under the right bank. Everyone on top holds on tight.' : 'Everyone on top holds on tight.',
  live(S, dt, v) {                                      // passengers hop between the bank and the boat, and ride along in it
    let on = false; const boat = (v.P.boat.v - .5) * BX; for (const k of WHO) { const o = v.P[k].out, u = o.userData; if (!u.at) continue; if (u.s !== S[k]) { u.s = S[k]; u.from = o.position.toArray(); u.t = 0; } const [x, y, z] = spot(S, k, boat); if (u.t < 1) { u.t = Math.min(1, u.t + dt * 2.6); const e = u.t * u.t * (3 - 2 * u.t), f = u.from; o.position.set(f[0] + (x - f[0]) * e, f[1] + (y - f[1]) * e + Math.sin(u.t * Math.PI) * .75, f[2] + (z - f[2]) * e); on = true; } else if (Math.abs(o.position.x - x) > .0005) { o.position.set(x, y, z); on = true; } } return on;
  },
  body: K => art.body(K),
  cover: { yaw: -.42, pitch: .1, back: '#5a7f8a' }
};
