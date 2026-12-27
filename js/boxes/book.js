// Spoilers: how this box opens is in here.
const W = 4.8, H = 6.2, D = 2.3, BY = -2.7, BT = 3.1, CY = (BY + BT) / 2, BZ = .8, EDGE = 2.05;      // the book stands from BY to BT, BZ is half its thickness, EDGE is where the page edges are on the right
const RIDDLE = ['Begin where someone stopped before,', 'and make the broken moon complete.', 'One page is loose. One page, no more.', 'Then press me shut, and so we meet.'];
const whole = S => (S.moon % 8 + 8) % 8 === 0;

// ---- art: everything you see. Positions follow the parts below ----
const TAU = Math.PI * 2, MOON = '#f3efdc', LEATHER = '#6b1f27', DEEP = '#3d0d14', GOLD = '#e9bd5e', SILVER = '#dfe4ee', NIGHT = '#1c2448', INK = '#2a1508', PAPER = '#f1e3bd';
const SPINE = -2.21, RP = .55, MR = .36, MY = 1.1 - RP;      // the spine's face; the silver disc's radius; the moon sits on its rim, so half is on the disc and half on the leather
const BOT = -2.56, TOPP = 2.96, NX = 1.5, NB = -1.6, NT = 2, LZ = [-.66, -.32, -.18, .66];      // the page block: its bottom and top, the nook, and the three layers of leaves
const HY = -.25, HX = .05, CL = 4.31, CX = .075;      // the gold hand; the boards' width and middle

// little beads and rings, with few enough faces to use by the dozen
const bead = (K, r, m, at) => K.mesh(new K.THREE.SphereGeometry(r, 10, 8), m, at), link = (K, R, r, m, at) => K.mesh(new K.THREE.TorusGeometry(R, r, 6, 16), m, at);
const bake = (K, L) => { const M = new Map(), own = []; for (const m of L.flat(Infinity)) { if (Array.isArray(m.material)) own.push(m); else { if (!M.has(m.material)) M.set(m.material, []); M.get(m.material).push(m); } } return [...[...M.values()].map(q => K.fuse(q)), ...own]; };
const ell = (g, x, y, rx, ry, turn, fill, line, lw = .018) => { g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } };
const path = (g, d, line, lw = .018, fill) => { g.beginPath(); g.moveTo(d[0], d[1]); for (let i = 2; i + 5 < d.length; i += 6) g.bezierCurveTo(d[i], d[i + 1], d[i + 2], d[i + 3], d[i + 4], d[i + 5]); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } };

// leather, grained and rubbed, with the tooling pressed into it. gilt, blind and silver draw with the color they are handed, so the same strokes color the leather, lay the leaf and press the lines
const hide = (K, w, h, { gilt, blind, silver, raise, seed = 2 }) => K.surface(w, h, { px: 190, depth: .035, puff: .022, tex: K.TEX.leather, fine: .011, gloss: .4, coat: .3,
  paint: g => { g.fillStyle = LEATHER; g.fillRect(-w / 2, -h / 2, w, h); const R = K.rng(seed), A = w * h;
    for (let i = 0; i < A * 26; i++) { g.globalAlpha = .12; K.dot(g, (R() - .5) * w, (R() - .5) * h, .03 + R() * R() * .2, R() < .5 ? DEEP : '#94323a'); }
    for (let i = 0; i < A * 240; i++) { g.globalAlpha = .28; K.dot(g, (R() - .5) * w, (R() - .5) * h, .006 + R() * .009, R() < .6 ? DEEP : '#b04a4c'); }
    g.globalAlpha = 1; blind?.(g); gilt?.(g, GOLD); silver?.(g, SILVER, true); K.aged(g, w, h, { under: '#8f4038', dirt: '#1c0306', much: .5, cracks: .14, seed }); },
  metal: g => { gilt?.(g, '#fff'); silver?.(g, '#666'); },
  rough: g => { g.fillStyle = '#a8a8a8'; g.fillRect(-w / 2, -h / 2, w, h); gilt?.(g, '#383838'); silver?.(g, '#444'); },
  high: g => { g.fillStyle = '#999'; g.fillRect(-w / 2, -h / 2, w, h); raise?.(g); blind?.(g, '#222'); gilt?.(g, '#333'); silver?.(g, '#eee'); } });
const frame = (g, K, w, h, c, lw, x = 0, y = 0, r = .06) => K.poly(g, K.rect(w, h, x, y, r), null, c, lw);
const fleuron = (K, g, x, y, s, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); path(g, [0, 0, .1, .12, .26, .14, .42, 0, .26, -.14, .1, -.12, 0, 0], null, 0, c); for (const q of [-1, 1]) { path(g, [.02, 0, .0, q * .24, .2, q * .34, .26, q * .22, .3, q * .12, .18, q * .12, .17, q * .2], c, .035); ell(g, .06, q * .3, .045, .045, 0, c); } ell(g, .5, 0, .045, .045, 0, c); ell(g, .61, 0, .025, .025, 0, c); g.restore(); };
const blindFrame = (K, w, h) => (g, c) => { for (const [d, lw] of [[.16, .05], [.27, .016], [.52, .03]]) frame(g, K, w - d * 2, h - d * 2, c || 'rgba(24,3,7,.75)', lw); if (!c) frame(g, K, w - .39, h - .39, 'rgba(220,120,110,.25)', .012); };

// the moon, whole, around x, y (the disc draws its upper half, the spine its lower)
const moon = (K, g, x, y, c, ink) => {
  ell(g, x, y, MR, MR, 0, c); g.save(); g.translate(x, y);
  if (ink) { for (const s of [-1, 1]) { path(g, [s * .07, .1, s * .11, .055, s * .18, .055, s * .22, .1], ink, .032); for (const q of [-.03, 0, .03]) K.line(g, [[s * .145 + q, .065], [s * .145 + q * 1.5, .028]], ink, .012); } K.line(g, [[0, .08], [-.03, -.045], [.025, -.06]], ink, .022); path(g, [-.14, -.12, -.06, -.23, .08, -.23, .16, -.11], ink, .034); for (const s of [-1, 1]) ell(g, s * .23, -.07, .05, .03, 0, 'rgba(120,70,90,.45)'); ell(g, -.17, .23, .05, .04, 0, 'rgba(60,70,110,.3)'); ell(g, .2, -.22, .045, .04, 0, 'rgba(60,70,110,.3)'); }
  g.restore();
};
const halo = (K, g, x, y, c) => { K.dot(g, x, y, MR + .065, null, c, .024); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; K.dot(g, x + Math.cos(a) * (MR + .13), y + Math.sin(a) * (MR + .13), i % 2 ? .014 : .024, c); } };
// stars sit across the disc's rim, so they break too when it is turned
const rimStars = (K, g, cx, cy, c) => { for (const a of [-2.55, -.59]) { const x = cx + Math.cos(a) * RP, y = cy + Math.sin(a) * RP; K.poly(g, K.star(8, .13, .042).map(p => [p[0] + x, p[1] + y]), c); } };

const spineFace = K => { const h = 5.8, w = 1.6, Y = y => y - CY; return hide(K, w, h, { seed: 14, gilt: (g, c) => {
    for (const y of [2.98, 2.62, 2.2, 1.77, .06, -.3, -1.02, -1.4, -2.14, -2.5]) K.line(g, [[-w / 2, Y(y)], [w / 2, Y(y)]], c, .022);
    frame(g, K, 1.36, .28, c, .018, 0, Y(2.41), .04); K.words(g, 'NOCTURNES', 0, Y(2.41), .17, c, { weight: 700 });
    for (const y of [-.66, -1.77]) { fleuron(K, g, 0, Y(y), .52, Math.PI / 2, c); fleuron(K, g, 0, Y(y), .52, -Math.PI / 2, c); for (const s of [-1, 1]) { K.poly(g, K.star(4, .12, .035).map(p => [p[0] + s * .45, p[1] + Y(y)]), c); for (const q of [-1, 1]) K.dot(g, s * .62, Y(y) + q * .23, .028, c); } }
    rimStars(K, g, 0, Y(1.1), c); for (const [x, y, r] of [[-.55, .25, .075], [.6, .34, .05], [.55, .17, .03], [-.64, .5, .035]]) K.poly(g, K.star(4, r, r * .3).map(p => [p[0] + x, p[1] + Y(y)]), c);
  }, blind: (g, c) => { if (!c) ell(g, 0, Y(MY), MR + .19, MR + .19, 0, 'rgba(22,6,24,.55)'); K.dot(g, 0, Y(1.1), RP + .05, null, c || '#1c0408', .05); }, silver: (g, c, paint) => { moon(K, g, 0, Y(MY), paint ? MOON : c, paint ? NIGHT : null); halo(K, g, 0, Y(MY), c); } }); };
const disc = K => { const stars = (g, c) => { rimStars(K, g, 0, 0, c); for (const [x, y, r] of [[0, .3, .09], [-.24, .1, .05], [.26, .16, .045]]) K.poly(g, K.star(4, r, r * .3).map(p => [p[0] + x, p[1] + y]), c); };
  const silver = (g, c, paint) => { K.dot(g, 0, 0, .52, null, c, .045); moon(K, g, 0, -RP, paint ? MOON : c, paint ? NIGHT : null); halo(K, g, 0, -RP, c); stars(g, c); };
  return K.surface(1.1, 1.1, { px: 520, npx: 300, depth: .03, puff: .022, tex: K.TEX.brushed, fine: .002, coat: .5,
    paint: g => { g.fillStyle = NIGHT; g.fillRect(-1, -1, 2, 2); const R = K.rng(4); for (let i = 0; i < 40; i++) K.dot(g, (R() - .5) * 1.1, (R() - .5) * 1.1, .006 + R() * .008, '#9fb0e0'); silver(g, SILVER, true); },
    metal: g => { g.fillStyle = '#777'; g.fillRect(-1, -1, 2, 2); silver(g, '#666'); K.dot(g, 0, 0, .52, null, '#fff', .045); stars(g, '#fff'); },
    rough: g => { g.fillStyle = '#4a4a4a'; g.fillRect(-1, -1, 2, 2); silver(g, '#444'); },
    high: g => { g.fillStyle = '#666'; g.fillRect(-1, -1, 2, 2); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; K.line(g, [[Math.cos(a) * .455, Math.sin(a) * .455], [Math.cos(a) * .495, Math.sin(a) * .495]], '#222', .01); } silver(g, '#eee'); } }); };

// the leaves. Their edges are gilt, with every line where the same leaf would be on each face
const LEAVES = (() => { const L = []; let q = 91; const R = () => (q = q * 16807 % 2147483647) / 2147483647; for (let z = -.66; z < .66; z += .016 + R() * .034) L.push([z, .006 + R() * .011, R()]); return L; })();
const gilt = (K, z0, z1, along, len = 6, more) => { const d = z1 - z0, zc = (z0 + z1) / 2, up = along === 'right', w = up ? d : len, h = up ? len : d; const m = K.paint(w, h, g => { g.fillStyle = '#e6bf72'; g.fillRect(-w / 2, -h / 2, w, h); const R = K.rng(8);
    for (let i = 0; i < 90; i++) { g.globalAlpha = .1; ell(g, (R() - .5) * w, (R() - .5) * h, up ? .03 + R() * .1 : .1 + R() * .5, up ? .1 + R() * .5 : .02 + R() * .08, 0, R() < .5 ? '#fff0c4' : '#9a6a26'); }
    for (const [z, lw, t] of LEAVES) if (z > z0 - .01 && z < z1 + .01) { const q = zc - z; g.globalAlpha = .55 + t * .45; const pts = Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - .5) * len, b = q + Math.sin(a * 2.3 + t * 9) * .0035; return up ? [b, a] : [a, b]; }); K.line(g, pts, t < .76 ? '#63400f' : '#fff6d8', lw); }
    g.globalAlpha = 1; more?.(g, zc); }, { gloss: .5, relief: .9, px: up ? 250 : 200, metal: g => { g.fillStyle = '#b0b0b0'; g.fillRect(-w / 2, -h / 2, w, h); } }); m.roughness = .42; return m; };
const parchment = (K, w, h, seed) => K.paint(w, h, g => { g.fillStyle = PAPER; g.fillRect(-w / 2, -h / 2, w, h); const R = K.rng(seed); for (let i = 0; i < w * h * 40; i++) { g.globalAlpha = .1; K.dot(g, (R() - .5) * w, (R() - .5) * h, .01 + R() * .07, R() < .3 ? '#a87a3c' : '#fff8e2'); } g.globalAlpha = .55;
    for (let y = h / 2 - .22; y > -h / 2 + .14; y -= .105) for (let x = -w / 2 + .12; x < w / 2 - .14;) { const l = .03 + R() * .11; K.line(g, [[x, y], [x + l * .3, y + .012 * R()], [x + l * .65, y - .012 * R()], [Math.min(w / 2 - .12, x + l), y]], '#5a3a1c', .014); x += l + .04; }
    g.globalAlpha = 1; frame(g, K, w - .1, h - .1, '#a8432c', .012); }, { gloss: .12, px: 210 });
const marbled = (K, w, h, seed) => K.paint(w, h, g => { g.fillStyle = '#1d4a57'; g.fillRect(-w / 2, -h / 2, w, h); const R = K.rng(seed), C = ['#e9dcb4', '#b8402f', '#d79a35', '#2f7d7a', '#152a45', '#e9dcb4', '#7a2232'];
    for (let i = 0; i < w * h * 11; i++) { const x = (R() - .5) * w, y = (R() - .5) * h, r = .07 + R() * R() * .28; for (let k = 3; k > 0; k--) ell(g, x, y, r * k / 3, r * k / 3 * (.6 + R() * .5), R() * 3, C[R() * C.length | 0]); }
    // the comb dragged through the colors
    const c = g.canvas, t = g.getTransform(), copy = document.createElement('canvas'); copy.width = c.width; copy.height = c.height; copy.getContext('2d').drawImage(c, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (let x = 0; x < c.width; x += 3) g.drawImage(copy, x, 0, 3, c.height, x, Math.sin(x * .085) * 16 + Math.sin(x * .031) * 22, 3, c.height); g.restore(); g.setTransform(t);
  }, { gloss: .35, px: 190 });

// brass shoes on the free corners of a board, engraved; s is the face they sit on
const chased = K => K.once('chased', () => { const w = 4.6, h = 6.4, cut = (g, c) => { for (const q of [1, -1]) { const x = CX + CL / 2 - .06, y = (q > 0 ? BT : BY) - q * .06; g.save(); g.translate(x, y); g.scale(1, q); fleuron(K, g, -.02, -.02, .72, -2.36, c); K.line(g, [[-.56, -.01], [-.04, -.01], [-.04, -.56]], c, .014); g.restore(); } };
  return K.surface(w, h, { px: 170, npx: 140, depth: .022, puff: 0, tex: K.TEX.brushed, fine: .002, coat: .2, paint: g => { g.fillStyle = '#f4c870'; g.fillRect(-w / 2, -h / 2, w, h); cut(g, '#7a4e14'); }, metal: g => { g.fillStyle = '#fff'; g.fillRect(-w / 2, -h / 2, w, h); }, rough: g => { g.fillStyle = '#444'; g.fillRect(-w / 2, -h / 2, w, h); cut(g, '#999'); }, high: g => { g.fillStyle = '#fff'; g.fillRect(-w / 2, -h / 2, w, h); cut(g, '#000'); } }); });
const corners = (K, z, s) => { const brass = K.metal('brass', .33), face = chased(K), L = []; for (const q of [1, -1]) { const x = CX + CL / 2 + .02, y = q > 0 ? BT + .015 : BY - .015; const P = [[x, y], [x - .66, y], [x - .5, y - q * .12], [x - .3, y - q * .14], [x - .14, y - q * .3], [x - .12, y - q * .5], [x, y - q * .66]]; L.push(K.plate(q > 0 ? P.slice().reverse() : P, .05, face, { side: brass, at: [0, 0, z + s * .012], bevel: .012 })); for (const [a, b] of [[.13, .13], [.42, .075], [.075, .42]]) L.push(bead(K, .032, brass, [x - a, y - q * b, z + s * .042])); } return L; };
const palm = () => { const L = [], f = (x, y0, len, lean, w) => { const tx = x + Math.sin(lean) * len, ty = y0 + Math.cos(lean) * len, nx = Math.cos(lean) * w, ny = -Math.sin(lean) * w; L.push([x - nx, y0 - ny]); for (let k = 0; k <= 8; k++) { const a = Math.PI - k / 8 * Math.PI; L.push([tx + Math.cos(a) * nx + Math.sin(lean) * Math.sin(a) * w, ty + Math.cos(a) * ny + Math.cos(lean) * Math.sin(a) * w]); } L.push([x + nx, y0 + ny]); };
  L.push([-.14, -.31], [-.17, -.17], [-.27, -.1]); f(-.31, -.02, .17, -.95, .055); L.push([-.205, -.005]); f(-.165, .05, .2, -.15, .05); f(-.055, .07, .25, -.04, .052); f(.06, .07, .235, .06, .051); f(.165, .04, .175, .17, .047); L.push([.21, -.08], [.17, -.2], [.14, -.31]); return L; };
const hand = K => { const gold = K.metal('gold', .26), m = K.plate(palm(), .09, gold, { bevel: .032, at: [HX, HY - .02, BZ + .06] }), lines = K.metal('old', .4);
  const crease = pts => K.tube(pts.map(([x, y]) => [HX + x, HY - .02 + y, BZ + .107]), .008, lines, { seg: 20 });
  return K.group(m, crease([[-.19, -.06], [-.1, -.05], [-.04, -.13], [-.02, -.24]]), crease([[-.17, .0], [-.04, -.02], [.09, -.06], [.19, -.04]]), crease([[-.12, .045], [.02, .04], [.17, .02]]), bead(K, .028, K.jewel('#c8324a'), [HX + .04, HY - .14, BZ + .1])); };
const frontBoard = K => { const w = CL, h = 5.8, y0 = HY - CY, x0 = HX - CX; return hide(K, w, h, { seed: 3, gilt: (g, c) => {
    frame(g, K, w - .66, h - .66, c, .035); frame(g, K, w - .82, h - .82, c, .012);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) fleuron(K, g, sx * (w / 2 - .45), sy * (h / 2 - .45), .9, Math.atan2(-sy, -sx), c);
    K.words(g, 'THE NIGHT', 0, 2.02, .4, c, { weight: 700 }); K.words(g, 'ALMANAC', 0, 1.53, .48, c, { weight: 700 });
    K.line(g, [[-1.2, 1.17], [-.2, 1.17]], c, .018); K.line(g, [[.2, 1.17], [1.2, 1.17]], c, .018); K.poly(g, K.star(4, .11, .035).map(p => [p[0], p[1] + 1.17]), c);
    // the ring of rays around the hand
    K.dot(g, x0, y0, .6, null, c, .03); K.dot(g, x0, y0, .7, null, c, .012); for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, r = i % 2 ? .9 : 1.08; K.poly(g, [[x0 + Math.cos(a - .045) * .76, y0 + Math.sin(a - .045) * .76], [x0 + Math.cos(a) * r, y0 + Math.sin(a) * r], [x0 + Math.cos(a + .045) * .76, y0 + Math.sin(a + .045) * .76]], c); }
    for (const sx of [-1, 1]) { path(g, [0, -1.95, sx * .25, -1.7, sx * .7, -1.72, sx * .9, -1.98, sx * 1.02, -2.15, sx * .75, -2.24, sx * .7, -2.05], c, .026); for (let i = 1; i < 5; i++) ell(g, sx * (.16 * i), -1.84 + Math.sin(i * 1.5) * .09, .075, .03, sx * (i % 2 ? .7 : -.5), c); }
    K.dot(g, 0, -2.0, .07, c);
  }, blind: (g, c) => { blindFrame(K, w, h)(g, c); ell(g, x0, y0, .56, .56, 0, c || 'rgba(25,3,8,.55)'); if (!c) K.dot(g, x0, y0, .5, null, 'rgba(220,120,110,.25)', .02); }, raise: g => { K.poly(g, K.rect(w - 1.1, h - 1.1, 0, 0, .2), '#c4c4c4'); K.dot(g, x0, y0, 1.16, '#e4e4e4'); } }); };
const backBoard = K => { const w = CL, h = 5.8; return hide(K, w, h, { seed: 7, gilt: (g, c) => {
    frame(g, K, w - .44, h - .5, c, .03); frame(g, K, w - .6, h - .66, c, .012);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) K.poly(g, K.star(8, .12, .045).map(p => [p[0] + sx * (w / 2 - .46), p[1] + sy * (h / 2 - .52)]), c);
    // the riddle, four lines of it, each broken in two so it reads on a small screen
    RIDDLE.forEach((line, i) => { const t = line.split(' '), cut = [2, 3, 4, 3][i], y = 1.72 - i * 1.08; K.words(g, t.slice(0, cut).join(' '), 0, y + .2, .33, c, { weight: 700 }); K.words(g, t.slice(cut).join(' '), 0, y - .23, .33, c, { weight: 700 }); if (i < 3) { K.poly(g, K.star(4, .07, .022).map(p => [p[0], p[1] + y - .55]), c); for (const s of [-1, 1]) K.dot(g, s * .2, y - .55, .022, c); } });
    for (const s of [-1, 1]) { fleuron(K, g, 0, s * 2.37, .7, 0, c); fleuron(K, g, 0, s * 2.37, .7, Math.PI, c); }
  }, blind: blindFrame(K, w, h), raise: g => K.poly(g, K.rect(w - .72, h - .78, 0, 0, .1), '#c4c4c4') }); };

// two raised welts run round each board, under the gold
const welts = (K, z, m) => [[.33, .022], [.62, .03]].flatMap(([d, r]) => { const x = CL / 2 - d, y = (BT - BY) / 2 - d; return [-1, 1].flatMap(s => [K.slab(x * 2 + r * 2, r * 2, r * 1.5, m, { r: r * .72, at: [CX, CY + s * y, z] }), K.slab(r * 2, y * 2, r * 1.5, m, { r: r * .72, at: [CX + s * x, CY, z] })]); });

// a brass clasp: a hinge on the back board, a strap of leather round the leaves and a catch that hooks onto the front
const clasp = (K, y) => { const brass = K.metal('brass', .3), old = K.metal('old'), x = 2.3, L = [], strap = K.paint(1.5, .34, (g, w, h) => { g.fillStyle = '#7a3a1c'; g.fillRect(-w / 2, -h / 2, w, h); K.grain(g, w, h, DEEP, { n: 18, a: .4 }); for (const s of [-1, 1]) { K.line(g, [[-w / 2, s * .14], [w / 2, s * .14]], '#2a0e06', .022); for (let q = -w / 2; q < w / 2; q += .07) K.line(g, [[q, s * .11], [q + .04, s * .11]], '#f0d9a0', .014); } }, { gloss: .5, relief: .8, px: 300 });
  L.push(K.slab(.07, .34, 1.5, K.plain('#5a2412', { rough: .5 }), { r: .025, at: [x, y, .06], faces: { right: strap } }));
  L.push(K.rod(.065, .44, brass, { at: [2.27, y, -BZ + .03], seg: 16 }), ...[-1, 1].map(s => bead(K, .045, brass, [2.27, y + s * .24, -BZ + .03])), K.slab(.11, .42, .24, brass, { r: .03, at: [x, y, -.63] }));
  L.push(K.slab(.11, .42, .22, brass, { r: .03, at: [x, y, .73] }), K.slab(.56, .3, .06, brass, { r: .025, at: [2.08, y, BZ + .075] }), K.lie(K.rod(.11, .07, brass, { at: [1.82, y, BZ + .08], seg: 18 }), [0, 0, 1]), bead(K, .05, old, [1.82, y, BZ + .125]));
  for (const z of [-.63, .73]) for (const s of [-1, 1]) L.push(bead(K, .028, old, [x + .058, y + s * .13, z]));
  return K.group(bake(K, L)); };

const art = {
  ribbon: K => { const silk = K.paint(.46, 4, g => { g.fillStyle = '#b3223f'; g.fillRect(-1, -2, 2, 4); for (let x = -.23; x < .23; x += .022) K.line(g, [[x, -2], [x, 2]], x % .066 < .022 ? '#e35a70' : '#8a1530', .007); for (const s of [-1, 1]) K.line(g, [[s * .185, -2], [s * .185, 2]], GOLD, .022); }, { gloss: .75, px: 300 });
    // a flat band swept along the way the silk lies: up out of the leaves, over, and forward to its cut end
    const c = new K.THREE.CatmullRomCurve3([[.8, 2.15, .08], [.8, 2.75, .1], [.8, 3.19, .14], [.81, 3.38, .32], [.83, 3.37, .58], [.86, 3.24, .82], [.89, 3.17, 1.04], [.93, 3.17, 1.24]].map(p => new K.THREE.Vector3(...p))), n = 48, P = [], U = [], I = [];
    for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPointAt(t), wob = Math.sin(t * 9) * .012, tan = c.getTangentAt(t); for (let j = 0; j <= 8; j++) { const a = j / 8 - .5, cut = i === n ? (.5 - Math.abs(a)) * -.26 : 0; P.push(p.x + a * .42, p.y + wob * Math.cos(a * 6) + tan.y * cut, p.z + tan.z * cut); U.push(a * .42, t * 3 - 1.5); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) { const q = i * 9 + j; I.push(q, q + 1, q + 10, q, q + 10, q + 9); } const g = new K.THREE.BufferGeometry(); g.setAttribute('position', new K.THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new K.THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); silk.side = K.THREE.DoubleSide;
    const star = K.plate(K.star(8, .13, .052), .02, K.metal('gold'), { bevel: .006, at: [.875, 3.232, .93] }); star.rotation.x = -1.3;
    return K.group(K.mesh(g, silk), star); },
  moon: K => { const silver = K.metal('silver', .28), m = K.plate({ c: [0, 0], r: RP }, .07, disc(K), { side: silver, bevel: .008, seg: 48 }); K.face(m, [-1, 0, 0]); m.position.set(SPINE + .008, 1.1, 0);
    const rim = K.hoop(RP - .004, .014, silver, [SPINE - .03, 1.1, 0]); rim.rotation.y = Math.PI / 2; const grips = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * TAU; return bead(K, .016, silver, [SPINE - .022, 1.1 + Math.sin(a) * (RP + .012), Math.cos(a) * (RP + .012)]); }); return K.group(m, rim, K.fuse(grips)); },
  // the loose leaf is cut round the two straps, so it can slide between them
  page: K => { const x0 = -1.75, x1 = 2.11, y0 = -2.4, y1 = 2.8, nx = 1.66, S = [[x0, y0], [x1, y0]]; for (const y of [-1.3, 1.7]) S.push([x1, y - .24], [nx, y - .24], [nx, y + .24], [x1, y + .24]); S.push([x1, y1], [x0, y1]);
    const w = 4.4, h = 5.6, face = K.paint(w, h, g => { g.fillStyle = '#f6d99a'; g.fillRect(-3, -3, 6, 6); const R = K.rng(55); for (let i = 0; i < 500; i++) { g.globalAlpha = .12; K.dot(g, (R() - .5) * w, (R() - .5) * h, .01 + R() * .07, R() < .5 ? '#b9772c' : '#fff1c8'); } g.globalAlpha = 1;
      K.line(g, [[x1 - .5, -.95], [x1 - .5, 1.33]], '#a8432c', .014); K.words(g, 'You looked closely.', x1 - .34, .18, .215, '#4a1c10', { turn: Math.PI / 2, weight: 700 }); K.words(g, 'I hoped you would.', x1 - .12, .18, .19, '#7a2c18', { turn: Math.PI / 2 }); for (const y of [-1.0, 1.4]) K.poly(g, K.star(4, .09, .03).map(p => [p[0] + x1 - .24, p[1] + y]), '#a8432c'); for (const y of [2.3, -2.0]) fleuron(K, g, x1 - .46, y, .5, 0, '#a8432c'); }, { gloss: .2, px: 230 });
    return K.group(K.plate(S, .125, face, { side: K.plain('#eabd6e', { rough: .5 }), bevel: .012, at: [0, 0, -.25] })); },
  seal: K => hand(K),
  clasp,
  cover: K => { const edge = K.plain('#4a141c', { rough: .5 }), y = CY, z = BZ - .07, brass = K.metal('brass', .33);
    const board = K.slab(CL, BT - BY, .14, edge, { r: .05, at: [CX, y, z], faces: { front: frontBoard(K), back: marbled(K, CL, BT - BY, 6) } });
    const L = [...corners(K, BZ, 1), ...welts(K, BZ, K.plain('#63202a', { rough: .42, coat: .35 }))], ring = K.hoop(.52, .035, brass, [HX, HY, BZ + .012]); ring.scale.z = .7; L.push(ring); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; L.push(bead(K, .032, brass, [HX + Math.cos(a) * .52, HY + Math.sin(a) * .52, BZ + .03])); }
    // the paper label pasted down inside the board
    const label = K.slab(2.5, 1.5, .012, K.plain(PAPER), { r: .003, at: [.15, 1.3, z - .074], faces: { back: K.paint(2.5, 1.5, g => { g.fillStyle = PAPER; g.fillRect(-2, -1, 4, 2); frame(g, K, 2.32, 1.32, '#7a2232', .03); frame(g, K, 2.18, 1.18, '#7a2232', .01); K.words(g, 'This book belongs to', 0, .32, .17, INK); K.words(g, 'someone curious', 0, .02, .24, '#7a2232', { weight: 700 }); fleuron(K, g, 0, -.34, .5, 0, '#7a2232'); fleuron(K, g, 0, -.34, .5, Math.PI, '#7a2232'); }, { gloss: .15, px: 240 }) } });
    return K.group(board, label, bake(K, L)); },
  body: K => { const G = new K.THREE.Group(), L = [], y = CY, h = BT - BY, edge = K.plain('#4a141c', { rough: .5 }), brass = K.metal('brass', .33);
    // the back board, the spine and its raised bands
    G.add(K.slab(CL, h, .14, edge, { r: .05, at: [CX, y, -BZ + .07], faces: { back: backBoard(K) } }), K.slab(.18, h, BZ * 2, edge, { r: .07, seg: 3, at: [SPINE + .09, y, 0], faces: { left: spineFace(K) } }));
    const band = K.paint(1.6, .2, (g, w, hh) => { g.fillStyle = '#7d2630'; g.fillRect(-w / 2, -hh / 2, w, hh); K.grain(g, w, hh, DEEP, { n: 14, a: .35 }); for (const s of [-1, 1]) K.line(g, [[-w / 2, s * .045], [w / 2, s * .045]], GOLD, .016); for (let q = -.7; q <= .7; q += .14) K.dot(g, q, 0, .016, GOLD); }, { gloss: .5, px: 260, metal: (g, w) => { for (const s of [-1, 1]) K.line(g, [[-w / 2, s * .045], [w / 2, s * .045]], '#fff', .016); for (let q = -.7; q <= .7; q += .14) K.dot(g, q, 0, .016, '#fff'); } });
    for (const b of [2.8, 1.95, -.14, -1.21, -2.32]) G.add(K.slab(.1, .15, BZ * 2 - .03, edge, { r: .048, seg: 3, at: [SPINE - .02, b, 0], faces: { left: band } }));
    L.push(...corners(K, -BZ, -1), ...welts(K, -BZ, K.plain('#63202a', { rough: .42, coat: .35 })).slice(0, 4));
    // a silk headband at head and tail
    for (const b of [TOPP + .02, BOT - .02]) for (let i = 0; i < 16; i++) L.push(bead(K, .055, K.plain(i % 2 ? '#d9a63c' : '#2f6b63', { rough: .35, coat: 1 }), [-2.02, b, -.6 + i * .08]));
    // the leaves, in three layers: the loose one runs in the middle layer
    const [za, zb, zc, zd] = LZ, xl = SPINE + .14, xr = EDGE, cut = gilt(K, zc, zd, 'right', 4), cutT = gilt(K, zc, zd, 'top', 4);
    // the front leaves have been nibbled in a few places
    const nibbles = (g, zm) => { g.globalAlpha = 1; for (const [yy, zz] of [[-1.86, .44], [-2.33, .12], [2.35, .02]]) { const q = zm - zz, a = yy - (yy > 0 ? (NT + TOPP) / 2 : (BOT + NB) / 2); ell(g, q, a, .028, .033, .4, '#3a2008'); path(g, [q, a, q + .03, a - .07, q - .04, a - .09, q - .01, a - .15], 'rgba(70,40,8,.6)', .012); } };
    const layer = (z0, z1, more) => { const t = gilt(K, z0, z1, 'top'); return { right: gilt(K, z0, z1, 'right', 6, more), top: t, bottom: t }; };
    const back = layer(za, zb), front = layer(zc, zd, nibbles), mid = layer(zb, zc), paper = K.plain('#ead7a6', { rough: .7 });
    const block = (x0, x1, y0, y1, z0, z1, faces) => G.add(K.slab(x1 - x0, y1 - y0, z1 - z0, paper, { r: .012, at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], faces }));
    block(xl, xr, BOT, TOPP, za, zb, back);
    block(xl, xr, 2.805, TOPP, zb + .003, zc - .003, mid); block(xl, xr, BOT, -2.405, zb + .003, zc - .003, mid); block(xl, -1.755, -2.405, 2.805, zb, zc, {});
    block(xl, xr, NT, TOPP, zc, zd, { ...front, front: parchment(K, xr - xl, TOPP - NT, 1), bottom: cutT });
    block(xl, xr, BOT, NB, zc, zd, { ...front, front: parchment(K, xr - xl, NB - BOT, 2), top: cutT });
    block(xl, -NX, NB, NT, zc, zd, { front: parchment(K, -NX - xl, NT - NB, 3), right: cut });
    block(NX, xr, NB, NT, zc, zd, { right: front.right, front: parchment(K, xr - NX, NT - NB, 4), left: cut });
    // single leaves standing a little proud of the others, so the edges are made of pages
    const R = K.rng(33), leafy = K.plain('#d9ac5c', { rough: .38, metal: .55 }), pale = K.plain('#f2dfae', { rough: .55 });
    for (const [z0, z1] of [[za, zb], [zc, zd]]) for (let z = z0 + .025; z < z1 - .02; z += .045 + R() * .05) { const m = R() < .6 ? leafy : pale, o = .004 + R() * .016, a = BOT + .03 + R() * .12, b = TOPP - .03 - R() * .12;
      L.push(K.slab(o, b - a, .009, m, { r: .001, seg: 1, at: [xr + o / 2 - .002, (a + b) / 2, z] })); const l = xl + .08 + R() * .3, r = xr - .04 - R() * .25; L.push(K.slab(r - l, o, .009, m, { r: .001, seg: 1, at: [(l + r) / 2, TOPP + o / 2 - .002, z] })); }
    // the nook: lined with velvet, with a gold fillet round its mouth
    G.add(K.slab(NX * 2, NT - NB, .02, K.felt('#2c5a52'), { r: .004, at: [0, (NB + NT) / 2, zc + .01] }));
    const fil = K.metal('gold', .34); for (const yy of [NB, NT]) L.push(K.slab(NX * 2 + .1, .05, .03, fil, { r: .012, at: [0, yy, zd - .005] })); for (const x of [-NX, NX]) L.push(K.slab(.05, NT - NB + .1, .03, fil, { r: .012, at: [x, (NB + NT) / 2, zd - .005] }));
    // a letter, held behind a silk tape
    const env = K.paint(1.9, 1.2, (g, w, hh) => { g.fillStyle = '#f7ecd0'; g.fillRect(-w / 2, -hh / 2, w, hh); const R = K.rng(9); for (let i = 0; i < 160; i++) { g.globalAlpha = .12; K.dot(g, (R() - .5) * w, (R() - .5) * hh, .01 + R() * .05, '#a87a3c'); } g.globalAlpha = 1; K.line(g, [[-w / 2, hh / 2], [0, -.08], [w / 2, hh / 2]], '#c2a26c', .018); K.line(g, [[-w / 2, -hh / 2], [-.2, .04]], '#d5bc88', .012); K.line(g, [[w / 2, -hh / 2], [.2, .04]], '#d5bc88', .012); K.words(g, 'For you, one day', .02, -.36, .17, '#3c2a5a'); frame(g, K, w - .08, hh - .08, '#b8402f', .01); }, { gloss: .15, px: 270 });
    const letter = K.plate(K.rect(1.9, 1.2, 0, 0, .03), .045, env, { side: K.plain('#e4d3a8'), bevel: .008, at: [.42, 1.22, zc + .08] }); letter.rotation.z = -.08; G.add(letter);
    const wax = K.plain('#a81c28', { rough: .28, coat: 1 }), seal = K.lathe([[0, 0], [.19, 0], [.205, .025], [.17, .05], [.13, .04], [.12, .055], [0, .055]], wax, { seg: 22 }); K.lie(seal, [0, 0, 1]); seal.position.set(.41, 1.14, zc + .1); L.push(seal);
    L.push(K.plate(K.star(5, .075, .032), .02, wax, { bevel: .006, at: [.41, 1.14, zc + .162] }));
    const strip = K.slab(NX * 2, .14, .016, K.plain('#d9a63c', { rough: .35, coat: .8 }), { r: .006, at: [0, 1.32, zc + .12] }); strip.position.y = 1.55; strip.rotation.z = -.06; L.push(strip);
    for (const s of [-1, 1]) L.push(bead(K, .06, brass, [s * (NX - .09), 1.55 - s * .085, zc + .12]));
    // a pressed flower on its card
    const flowers = L.length;
    const card = K.paint(1.05, 1.45, (g, w, hh) => { g.fillStyle = '#efe0b8'; g.fillRect(-w / 2, -hh / 2, w, hh); frame(g, K, w - .1, hh - .1, '#7a6a3a', .01); K.words(g, 'midsummer', 0, -.6, .13, '#5a4a2a'); }, { gloss: .1, px: 260 });
    const slip = K.plate(K.rect(1.05, 1.45, 0, 0, .025), .03, card, { side: K.plain('#d9c696'), bevel: .006, at: [-.72, .2, zc + .055] }); slip.rotation.z = .12; G.add(slip);
    const stem = K.plain('#6c7a3a', { rough: .7 }), petal = K.plain('#8a5aa8', { rough: .55 }), petal2 = K.plain('#b07ac2', { rough: .55 }), zf = zc + .085;
    L.push(K.tube([[-.7, -.82, zf], [-.76, -.45, zf], [-.82, -.12, zf], [-.78, .12, zf]], .017, stem, { seg: 24 }), K.tube([[-.77, -.38, zf], [-.62, -.2, zf], [-.52, -.14, zf]], .011, stem, { seg: 12 }));
    for (const [fx, fy, r, n, o] of [[-.78, .16, .2, 6, 0], [-.5, -.1, .12, 5, .5]]) { for (let i = 0; i < n; i++) { const a = i / n * TAU + o, q = K.ball(1, i % 2 ? petal : petal2, [fx + Math.cos(a) * r * .65, fy + Math.sin(a) * r * .65, zf + .006 + (i % 2) * .006]); q.scale.set(r * .66, r * .36, .012); q.rotation.z = a; L.push(q); } const c = K.ball(1, K.plain('#e8b83a', { rough: .5 }), [fx, fy, zf + .02]); c.scale.set(r * .26, r * .26, .025); L.push(c); }
    for (const [lx, ly, a] of [[-.9, -.45, 2.6], [-.6, -.58, .5]]) { const q = K.ball(1, stem, [lx, ly, zf]); q.scale.set(.19, .065, .012); q.rotation.z = a; L.push(q); }
    const Q = new K.THREE.Group(); Q.add(...bake(K, L.splice(flowers))); Q.position.set(.06, .48, 0); G.add(Q);      // the flower, moved with its card
    // a second letter underneath, tied with string
    const under = K.plate(K.rect(1.5, .95, 0, 0, .03), .03, parchment(K, 1.5, .95, 21), { side: K.plain('#d9c696'), bevel: .005, at: [.62, .42, zc + .04] }); under.rotation.z = .16; G.add(under);
    const twine = K.plain('#a8322e', { rough: .6 }); L.push(K.tube([[-.12, .28, zc + .1], [.62, .42, zc + .112], [1.36, .56, zc + .08]], .012, twine, { seg: 16 }), K.tube([[.62, .9, zc + .09], [.66, .42, zc + .115], [.72, -.04, zc + .07]], .012, twine, { seg: 16 }), ...[-1, 1].map(s => K.tube([[.66, .42, zc + .12], [.66 + s * .12, .5, zc + .13], [.66 + s * .19, .4, zc + .12], [.66, .42, zc + .12]], .012, twine, { seg: 16 })));
    // a pocket watch hung up by its chain
    const gd = K.metal('gold', .24), wx = .82, wy = -.55, dial = K.paint(.54, .54, g => { g.fillStyle = '#fbf5e2'; g.fillRect(-1, -1, 2, 2); K.dot(g, 0, 0, .24, null, '#7a5a2a', .012); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; K.line(g, [[Math.cos(a) * .18, Math.sin(a) * .18], [Math.cos(a) * .22, Math.sin(a) * .22]], INK, i % 3 ? .009 : .022); } K.line(g, [[0, 0], [-.09, .08]], INK, .024); K.line(g, [[0, 0], [.02, .17]], INK, .012); K.dot(g, 0, 0, .025, INK); }, { gloss: .9, px: 420 });
    G.add(K.plate({ c: [0, 0], r: .25 }, .03, dial, { bevel: .004, at: [wx, wy, zc + .11] }));
    L.push(K.hoop(.275, .045, gd, [wx, wy, zc + .1]), K.lie(K.rod(.3, .05, gd, { at: [wx, wy, zc + .065] }), [0, 0, 1]), K.rod(.045, .09, gd, { at: [wx, wy + .34, zc + .1], seg: 14 }), K.hoop(.06, .014, gd, [wx, wy + .43, zc + .1]));
    for (let i = 0; i < 11; i++) { const t = i / 10, q = link(K, .045, .011, gd, [wx + .5 * t + Math.sin(t * 3.14) * .08, wy + .47 + .2 * t - Math.sin(t * 3.14) * .16, zc + .09]); q.rotation.y = i % 2 ? .9 : 0; q.rotation.z = .5; L.push(q); }
    L.push(bead(K, .05, brass, [wx + .5, wy + .67, zc + .08]));
    // an inkwell and a quill, on the floor of the nook
    const ink = K.plain('#141a3c', { rough: .06, coat: 1 }), ix = -1.04, iz = .24;
    L.push(K.lathe([[0, 0], [.24, 0], [.27, .06], [.26, .24], [.16, .31], [.1, .33], [.1, .38], [0, .38]], ink, { at: [ix, NB + .005, iz], seg: 24 }), K.lathe([[0, .36], [.13, .36], [.135, .41], [.1, .43], [0, .43]], brass, { at: [ix, NB + .005, iz], seg: 20 }), K.lathe([[0, 0], [.245, 0], [.28, .025], [.265, .05], [0, .05]], brass, { at: [ix, NB, iz], seg: 24 }));
    const vane = [[0, 0], [.08, .18], [.17, .42], [.2, .68], [.15, .92], [.0, 1.12], [-.04, .86], [-.02, .8], [-.11, .72], [-.13, .5], [-.07, .5], [-.11, .3]], feather = K.plate(vane, .014, K.plain('#e9e4f2', { rough: .55 }), { bevel: .003 }), quill = new K.THREE.Group(); feather.position.y = .42; quill.add(feather, K.tube([[0, 0, .012], [.012, .5, .014], [.05, 1.0, .012], [.01, 1.5, .01]], .016, K.plain('#c9a56a', { rough: .4 }), { seg: 20 })); quill.position.set(ix, NB + .38, iz); quill.rotation.z = .2; G.add(quill);
    // a sprig of lavender tied with thread
    const sprig = K.plain('#7c8a52', { rough: .8 }), bud = K.plain('#7e62b0', { rough: .6 });
    for (const [k, tx] of [-.16, -.02, .13].entries()) { const bx = -.33, by = NB + .09; L.push(K.tube([[bx - .3, by - .02, .12 + k * .03], [bx + .05, by + .01, .15 + k * .02], [bx + .42, by + .05 + tx * .5, .16 + k * .05]], .013, sprig, { seg: 10 })); for (let i = 0; i < 9; i++) L.push(bead(K, .03, bud, [bx + .26 + i * .034, by + .035 + tx * .5 * (i / 9 + .6) + (i % 2 ? .022 : -.018), .16 + k * .05 + (i % 3) * .012])); }
    const tie = link(K, .045, .012, twine, [-.4, NB + .09, .15]); tie.rotation.y = Math.PI / 2; L.push(tie);
    // the reading glasses, resting on the floor of the nook
    const rims = K.metal('gold', .22), lens = K.glass('#dff2ff', .3), gz = .3, gy = NB + .33;
    for (const s of [-1, 1]) { const x = .55 + s * .37; L.push(K.hoop(.29, .025, rims, [x, gy, gz])); G.add(K.mesh(new K.THREE.CircleGeometry(.29, 32), lens, [x, gy, gz]));
      L.push(K.tube([[x + s * .29, gy + .03, gz], [x + s * .39, gy + .02, gz - .1], [x + s * .36, gy - .1, gz - .36], [x + s * .24, gy - .24, gz - .4]], .018, rims, { seg: 20 })); }
    L.push(K.tube([[.47, gy + .09, gz], [.55, gy + .17, gz + .02], [.63, gy + .09, gz]], .02, rims, { seg: 12 }));
    // the stand: a moulded walnut base with a carved frieze, and two carved cheeks to lean on
    const wood = K.wood('#9a5c38', { gloss: .75 }), dark = K.wood('#6e3e24', { gloss: .75 });
    G.add(K.slab(4.5, .22, 2, dark, { r: .02, at: [0, -2.89, 0] }), K.molding(K.rect(4.48, 1.98, 0, 0, .06), K.profile('plinth', .15, .1), wood, { at: [0, -3.095, 0] }), K.molding(K.rect(4.48, 1.98, 0, 0, .06), K.profile('cornice', .12, .09), wood, { at: [0, -2.8, 0] }), K.molding(K.rect(4.5, 2), K.profile('bead', .02, .018), K.metal('old', .35), { at: [0, -2.822, 0] }), K.slab(4.6, .02, 2.1, K.felt('#2c5a52'), { r: .006, at: [0, -3.085, 0] }));
    const scroll = g => { const c = '#fff'; for (const s of [-1, 1]) { g.save(); g.scale(s, 1); for (let i = 0; i < 4; i++) { const x = .34 + i * .46; path(g, [x, -.03, x + .1, .1, x + .34, .08, x + .34, -.01, x + .34, -.07, x + .23, -.07, x + .23, -.01], c, .034); K.leaf(g, x + .3, .0, .2, .35, c, { light: c, dark: c, vein: '#999', wide: .28 }); } g.restore(); } K.bloom(g, 0, 0, .1, c, { n: 8, light: c, dark: '#bbb', eye: c }); };
    const gilded = (g, c = GOLD) => { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); for (let i = 0; i < 4; i++) { const x = .34 + i * .46; path(g, [x, -.03, x + .1, .1, x + .34, .08, x + .34, -.01, x + .34, -.07, x + .23, -.07, x + .23, -.01], c, .03); ell(g, x + .39, .025, .07, .026, .5, c); } g.restore(); } K.poly(g, K.star(8, .09, .04), c); K.line(g, [[-2.15, .082], [2.15, .082]], c, .01); };
    G.add(K.carving(4.4, .2, scroll, K.surface(4.4, .2, { paint: g => { g.fillStyle = '#6e3e24'; g.fillRect(-3, -1, 6, 2); K.grain(g, 4.4, .2, '#1c0a04', { n: 14, a: .4 }); gilded(g); }, metal: g => gilded(g, '#fff'), high: scroll, depth: .06, puff: .03, gloss: .65, coat: .5, px: 190 }), { depth: .06, puff: .03, px: 40, at: [0, -2.9, 1.001] }));
    // two scrolled brackets behind, for the book to lean on
    for (const s of [-1, 1]) { const P = [[-.3, -.34], [.3, -.34], [.3, -.26], [.14, -.2], [.06, -.06], [.1, .08], [.06, .2], [-.05, .25], [-.15, .19], [-.15, .08], [-.07, .05], [-.04, .11], [-.02, .05], [-.08, -.02], [-.18, -.02], [-.25, -.12], [-.22, -.24], [-.3, -.27]].map(([a, b]) => [a * s, b]), x = -s * 1.72;
      G.add(K.plate(s < 0 ? P.slice().reverse() : P, .13, dark, { at: [x, -2.36, -.95], bevel: .035 })); L.push(K.tube([[x + s * .2, -2.66, -1.03], [x + s * .12, -2.48, -1.03], [x - s * .02, -2.38, -1.03], [x + s * .01, -2.22, -1.03], [x - s * .07, -2.16, -1.03], [x - s * .09, -2.24, -1.03]], .018, K.metal('gold', .35), { seg: 30 }), bead(K, .04, brass, [x - s * .06, -2.25, -1.03])); }
    G.add(...bake(K, L)); return G; },
};
export { RIDDLE };
export default {
  id: 'book', name: 'The book that isn’t a book', tier: 3, level: 'Read the back first', size: [W, H, D], yaw: -.45, heart: [0, CY, 0],
  real: 'This one is our own. It borrows from two true things. People have hollowed out books to hide what mattered to them for as long as there have been books. And very old ones had clasps, because the pages liked to curl. To undo a clasp, you first squeezed the book shut.',
  inside: 'A pair of reading glasses, a pressed flower and a letter that was never sent. It was never much of a book.',
  uses: ['slide', 'twist', 'press'], teach: ['turn', 'twist', 'press'],
  parts: {
    ribbon: { name: 'the ribbon', slide: [0, 1, 0], by: .6, face: [0, 0, 1], of: 'wood', mesh: K => art.ribbon(K) },
    moon: { name: 'the silver moon', turn: [-1, 0, 0], pivot: [-2.24, 1.1, 0], round: 8, start: 3, face: [-1, 0, 0], of: 'metal', lim: S => S.ribbon === 1 && S.page === 0, tries: [0], feels: whole, felt: 'A softer click. The moon looks whole.',
      stuck: S => S.page ? 'It’s holding still now.' : 'It turns a hair, then pulls back. Something soft is wound round it, like a ribbon.', clue: 'Half a moon is on the spine. The other half is on the piece that turns.', mesh: K => art.moon(K) },
    page: { name: 'the loose page', slide: [1, 0, 0], by: .55, face: [1, 0, 0], of: 'wood', lim: S => whole(S) && S.ribbon === 1 && !S.snug, stuck: S => S.snug ? 'It has done its part.' : 'One page is loose, but something in the spine is pinching it.', mesh: K => art.page(K) },
    seal: { name: 'the gold hand', press: [0, 0, -1], by: .06, on: 'cover', face: [0, 0, 1], of: 'metal', can: S => S.page === 1 && S.cover === 0 && !S.snug, do: S => { S.snug = 1; }, after: g => g.cap('Squeezed shut, the clasps go slack.', 'hand'), stuck: S => S.snug ? 'The clasps are already loose.' : 'It gives a little, like a button. The pages push back.', mesh: K => art.seal(K) },
    snug: {},
    top: { name: 'the upper clasp', turn: [0, 1, 0], pivot: [2.24, 1.7, -BZ + .05], by: 1.5, face: [1, 0, 0], of: 'metal', lim: S => S.snug === 1 && S.cover === 0, stuck: S => S.cover ? '' : 'It’s stretched tight. If the book were squeezed a little more shut, it might let go.', mesh: K => art.clasp(K, 1.7) },
    low: { name: 'the lower clasp', turn: [0, 1, 0], pivot: [2.24, -1.3, -BZ + .05], by: 1.5, face: [1, 0, 0], of: 'metal', lim: S => S.snug === 1 && S.cover === 0, stuck: S => S.cover ? '' : 'It’s stretched tight. If the book were squeezed a little more shut, it might let go.', mesh: K => art.clasp(K, -1.3) },
    cover: { name: 'the cover', turn: [0, -1, 0], pivot: [-2.14, 0, BZ - .07], by: .55, to: 4, face: [0, 0, 1], of: 'wood', lim: S => S.top === 1 && S.low === 1, stuck: () => 'The clasps hold it shut.', mesh: K => art.cover(K) }
  },
  marks: [{ name: 'Where someone stopped', is: S => S.ribbon === 1 }, { name: 'The moon is whole', is: whole }, { name: 'One page, no more', is: S => S.page === 1 }, { name: 'Shut tight', is: S => S.snug === 1 }, { name: 'It isn’t a book', is: S => S.cover > 0 }], open: S => S.cover >= 3, opened: S => { S.cover = 4; },
  knock: (p, n) => Math.abs(n[2]) > .7 && p[1] > BY ? { hollow: true, say: 'That isn’t how paper sounds. It’s hollow in there.' } : p[1] < BY ? false : { hollow: false, say: 'Paper, packed tight.' },
  shaken: S => S.cover ? 'The glasses slide about.' : 'Something small slides about inside. Books don’t usually do that.',
  live(S, dt, v, g) { return v.roomFor(S.cover / 4, [8.2, H, 3.4], [-1.5, 0, .4], dt, g.act?.id === 'cover'); },
  body: K => art.body(K),
  cover: { yaw: -.5, pitch: .05, back: '#3f4f6b' }
};
