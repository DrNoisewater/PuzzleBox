// Spoilers: how this box opens is in here.
const W = 4.4, H = 6.8, D = 4.4, N = 5, TAU = Math.PI * 2, YA = -.45, YB = .45, YC = 1.4, YT = 2.95, HINGE = .5;      // the rings: the lower from YA to YB, the middle to YC, the upper to YT. The petals fold out from HINGE
export const R = y => 1.8 * Math.sqrt(Math.max(0, 1 - ((y - .15) / (y > .15 ? 2.9 : 2.1)) ** 2));      // how wide the egg is at height y
const mod = n => (n % N + N) % N, same = S => mod(S.a) === mod(S.b), whole = S => same(S) && mod(S.a) === 0 && mod(S.c) === 0 && S.ruby === 2;

// ---- art: everything you see. Column i (0 to 4) is centered on angle i * TAU / 5 from the front, going right ----
// Each column is one painting from root to bloom, wrapped round the egg and cut by the seams. Every flower crosses every seam at its own place, so a ring that's out of turn shows.
const Y0 = -1.9, GOLD = '#ecc264', CW = TAU * 1.8 / N, SET_Y = 1.74;
const ARC = (() => { const L = [0]; for (let i = 1; i <= 240; i++) { const a = Y0 + (i - 1) * (YT - Y0) / 240, b = a + (YT - Y0) / 240; L.push(L[i - 1] + Math.hypot(b - a, R(b) - R(a))); } return L; })(), SL = ARC[240];
const sOf = y => { const q = Math.max(0, Math.min(239.999, (y - Y0) / (YT - Y0) * 240)), i = q | 0; return ARC[i] + (ARC[i + 1] - ARC[i]) * (q - i) - SL / 2; };     // where height y falls on the painting
const bead = (K, r, mat, at, n = 8) => K.mesh(new K.THREE.SphereGeometry(r, n, Math.max(5, Math.round(n * .7))), mat, at);
const polar = (phi, y, d = 0) => [Math.sin(phi) * (R(y) + d), y, Math.cos(phi) * (R(y) + d)];
const out = (m, phi, y, d = 0) => { m.position.set(...polar(phi, y, d)); const k = (R(y + .01) - R(y - .01)) / .02, n = m.position.clone().set(Math.sin(phi), -k, Math.cos(phi)).normalize(); m.quaternion.setFromUnitVectors(n.clone().set(0, 0, 1), n); return m; };     // flat against the shell, facing out
//                  poppy      sunflower   lily       iris       violets
const BG = [['#fff6e6', '#e8cda8'], ['#2a5ac0', '#0a1a54'], ['#1f9a6a', '#063a28'], ['#ffd470', '#d0821a'], ['#e6d2f6', '#a884cc']];
const AT = [[-.46, .25, -.36], [.24, -.48, .4], [.48, 0, -.46], [-.24, .46, -.18], [0, -.24, .2]];     // where each stem crosses the three seams
// The painting is made three times over: its colors, where it's metal (gold under clear enamel shines, opaque paint doesn't) and its relief.
let MODE = 'map';
const ink = c => MODE === 'map' ? c : MODE === 'metal' ? '#242424' : '#a0a0a0', au = () => MODE === 'map' ? GOLD : '#fff';
const wash = (g, x0, y0, x1, y1, C) => { if (MODE !== 'map') return ink(); const gr = g.createLinearGradient(x0, y0, x1, y1); C.forEach((c, i) => gr.addColorStop(i / (C.length - 1), c)); return gr; };
const glow = (g, x, y, r, c, a) => { if (MODE !== 'map') return; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + c + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
const hair = (g, P, c, w) => { if (MODE !== 'map') return; g.beginPath(); g.moveTo(P[0], P[1]); g.quadraticCurveTo(P[2], P[3], P[4], P[5]); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const gline = (g, P, w) => { g.beginPath(); g.moveTo(P[0], P[1]); g.quadraticCurveTo(P[2], P[3], P[4], P[5]); g.strokeStyle = au(); g.lineWidth = w; g.stroke(); };
// a shape painted like a miniature: a graded wash, a shadow round the edge, fine brush strokes from the root, a highlight and a gold wire round it
const lay = (g, path, C, l, w, { fan = 7, dark = '40,0,10', gleam = .55, line = .012 } = {}) => {
  g.beginPath(); path(); g.fillStyle = wash(g, 0, 0, l, 0, C); g.fill();
  if (MODE === 'map') { g.save(); g.clip(); g.strokeStyle = 'rgba(' + dark + ',.26)'; g.lineWidth = w * .34; g.stroke(); glow(g, 0, 0, l * .62, dark, .5);
    for (let i = -fan; i <= fan; i++) { const k = i / fan; hair(g, [l * .06, k * w * .1, l * .45, k * w * .8, l * (.95 - Math.abs(k) * .12), k * w * .66], i % 2 ? 'rgba(' + dark + ',.3)' : 'rgba(255,250,235,.34)', .0055); }
    glow(g, l * .68, w * .32, w * .85, '255,252,240', gleam); glow(g, l * .9, -w * .1, w * .45, '255,252,240', gleam * .5); g.restore(); }
  g.beginPath(); path(); g.strokeStyle = au(); g.lineWidth = line; g.stroke();
};
const petalP = (g, a, l, w, C, tip = 0, o) => { g.save(); g.rotate(a); lay(g, () => { g.moveTo(0, 0); g.bezierCurveTo(l * .15, w * .7, l * (.75 - tip * .3), w * (1.15 - tip * .4), l, 0); g.bezierCurveTo(l * (.75 - tip * .3), -w * (1.15 - tip * .4), l * .15, -w * .7, 0, 0); }, C, l, w, o); g.restore(); };
const leafP = (g, x, y, a, l, w, [deep, mid, light]) => { g.save(); g.translate(x, y); g.rotate(a);
  const half = s => () => { g.moveTo(0, 0); g.bezierCurveTo(l * .2, s * w * 1.3, l * .65, s * w, l, 0); g.quadraticCurveTo(l * .5, s * w * .14, 0, 0); };
  g.beginPath(); half(1)(); g.fillStyle = wash(g, 0, w, l, 0, [deep, mid, light]); g.fill(); g.beginPath(); half(-1)(); g.fillStyle = wash(g, 0, -w, l, 0, [deep, deep, mid]); g.fill();
  if (MODE === 'map') { for (let k = 1; k < 8; k++) { const x0 = l * k / 9; for (const s of [-1, 1]) hair(g, [x0, s * w * .08, x0 + l * .09, s * w * .3, x0 + l * .15, s * w * .78 * Math.sin(Math.min(1, k / 9 + .2) * Math.PI) ** .6], s > 0 ? 'rgba(240,255,210,.45)' : 'rgba(190,235,170,.25)', .006); } glow(g, l * .6, w * .4, w * .9, '245,255,200', .4); }
  gline(g, [l * .02, 0, l * .5, w * .16, l * .9, 0], .011); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .2, w * 1.3, l * .65, w, l, 0); g.bezierCurveTo(l * .65, -w, l * .2, -w * 1.3, 0, 0); g.strokeStyle = au(); g.lineWidth = .012; g.stroke(); g.restore(); };
const pip = (g, x, y, r, c, hi = '255,240,200') => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = ink(c); g.fill(); glow(g, x - r * .3, y + r * .35, r, hi, .85); };
const BLOOM = [
  (K, g) => {        // a poppy: four great crinkled petals and a black heart
    const big = (a, C) => { g.save(); g.rotate(a); lay(g, () => { g.moveTo(0, 0); g.bezierCurveTo(.1, .4, .5, .46, .5, .16); g.quadraticCurveTo(.6, .08, .53, 0); g.quadraticCurveTo(.59, -.09, .48, -.18); g.bezierCurveTo(.48, -.45, .1, -.4, 0, 0); }, C, .55, .36, { fan: 11, gleam: .5 }); for (const q of [-.42, -.14, .16, .44]) hair(g, [.14 * Math.cos(q), .14 * Math.sin(q), .34, .3 * q, .48 * Math.cos(q * .7), .48 * Math.sin(q * .7)], 'rgba(110,0,14,.5)', .012); g.restore(); };
    big(.86, ['#3a0208', '#9c0c16', '#e83a26']); big(2.42, ['#3a0208', '#a40e18', '#ee4a2c']); big(-.7, ['#46040a', '#d41a1a', '#ff7a42']); big(-2.34, ['#46040a', '#c8161a', '#ff6c3a']); glow(g, 0, 0, .24, '20,0,8', .95);
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, q = .15 + (i % 3) * .025; hair(g, [0, 0, Math.cos(a + .2) * q * .6, Math.sin(a + .2) * q * .6, Math.cos(a) * q, Math.sin(a) * q], '#1c0810', .009); pip(g, Math.cos(a) * q, Math.sin(a) * q, .018, '#20101c', '190,170,230'); }
    pip(g, 0, 0, .085, '#55682a', '230,250,160'); for (let i = 0; i < 8; i++) gline(g, [0, 0, Math.cos(i * .785) * .04, Math.sin(i * .785) * .04, Math.cos(i * .785) * .07, Math.sin(i * .785) * .07], .009);
  },
  (K, g) => {        // a sunflower: two rings of narrow rays round a wide seed head
    for (let i = 0; i < 17; i++) petalP(g, i / 17 * TAU, .55, .08, ['#8a3a00', '#e07a06', '#ffc21c'], .6, { dark: '90,30,0', fan: 3, line: .009 });
    for (let i = 0; i < 17; i++) petalP(g, (i + .5) / 17 * TAU, .47, .075, ['#b25800', '#ffb612', '#fff06a'], .6, { dark: '130,60,0', fan: 3, line: .009 });
    pip(g, 0, 0, .23, '#4a2006', '220,150,60'); for (let i = 1; i < 110; i++) { const a = i * 2.39996, r = .0205 * Math.sqrt(i); pip(g, Math.cos(a) * r, Math.sin(a) * r, .013, r < .09 ? '#5a6a18' : i % 3 ? '#8a4a10' : '#2a1204'); } g.beginPath(); g.arc(0, 0, .23, 0, TAU); g.strokeStyle = au(); g.lineWidth = .016; g.stroke();
  },
  (K, g) => {        // a white lily: six long points, curling, with golden stamens
    for (const [i, a] of [[0, 2.62], [1, .52], [2, -1.57], [3, 1.57], [4, 3.67], [5, -.52]]) { petalP(g, a, i < 3 ? .52 : .59, i < 3 ? .12 : .17, i < 3 ? ['#8fae5a', '#e8eee0', '#d4dcd8'] : ['#a8c85a', '#ffffff', '#eef2f4'], 1, { dark: '60,90,70', gleam: .8 }); g.save(); g.rotate(a); hair(g, [.04, 0, .2, .02, .44, 0], '#b4d474', .024); for (const [x, y] of [[.13, .04], [.17, -.05], [.22, .035], [.27, -.03], [.2, .065]]) pip(g, x, y, .009, '#c2486a'); g.restore(); }
    for (let i = 0; i < 6; i++) { const a = 1.57 + (i - 2.5) * .34, p = [Math.cos(a) * .32, Math.sin(a) * .32]; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(p[0] * .5 - .03, p[1] * .55, ...p); g.strokeStyle = ink('#8aa850'); g.lineWidth = .016; g.stroke(); g.save(); g.translate(...p); g.rotate(a); g.beginPath(); g.ellipse(0, 0, .024, .056, 0, 0, TAU); g.fillStyle = ink('#d87a08'); g.fill(); glow(g, -.008, .02, .04, '255,230,150', .9); g.restore(); } pip(g, 0, 0, .045, '#9ab848');
  },
  (K, g) => {        // a blue iris: three petals standing, three falling
    const P = (pts, C, l, w, rot) => { g.save(); g.rotate(rot); const c = Math.cos(-rot), s = Math.sin(-rot), Q = pts.map(([x, y]) => [x * c - y * s, x * s + y * c]); lay(g, () => { g.moveTo(...Q[0]); for (let i = 1; i < Q.length; i += 3) g.bezierCurveTo(...Q[i], ...Q[i + 1], ...Q[i + 2]); }, C, l, w, { dark: '8,6,60', fan: 9 }); g.restore(); };
    for (const s of [-1, 1]) P([[0, 0], [s * .1, .04], [s * .42, .14], [s * .36, .36], [s * .3, .5], [s * .02, .3], [0, 0]], ['#1c2478', '#3f55c8', '#a8b8ff'], .5, .22, s > 0 ? .75 : 2.39);
    P([[0, 0], [-.3, .18], [-.2, .52], [.01, .56], [.22, .52], [.3, .18], [0, 0]], ['#232c90', '#5a78e8', '#cfd8ff'], .56, .26, 1.57);
    for (const s of [-1, 1]) P([[0, .02], [s * .2, .12], [s * .56, .08], [s * .54, -.2], [s * .52, -.4], [s * .2, -.2], [0, .02]], ['#0c1050', '#2a37a8', '#7484ea'], .56, .24, s > 0 ? -.33 : 3.47);
    P([[0, .02], [-.18, -.06], [-.24, -.42], [0, -.5], [.24, -.42], [.18, -.06], [0, .02]], ['#101458', '#3347c0', '#8c9cf4'], .5, .23, -1.57);
    for (const [x, y] of [[0, -.3], [-.36, -.12], [.36, -.12]]) { glow(g, x * .6, y * .6, .12, '255,250,210', .9); gline(g, [x * .1, y * .1, x * .5, y * .5 + .02, x * .9, y * .9], .022); for (let k = 2; k < 8; k++) for (const q of [-1, 1]) pip(g, x * k / 10 + q * .022, y * k / 10, .008, '#ffc41e'); for (const q of [-.5, .5]) hair(g, [x * .2, y * .2, x * .6 + q * y * .3, y * .6 - q * x * .3, x * 1.15 + q * y * .2, y * 1.15 - q * x * .2], 'rgba(230,236,255,.75)', .008); }
  },
  (K, g) => {        // violets: three little faces, five petals each
    for (const [x, y, s, q] of [[-.25, .14, .84, .4], [.25, .1, .86, -.45], [0, -.15, 1.04, 0]]) { g.save(); g.translate(x, y); g.rotate(q); g.scale(s, s); glow(g, 0, 0, .32, '30,0,60', .4);
      for (const [a, l, C] of [[2.05, .28, ['#22044a', '#5a14a0', '#a868e0']], [1.09, .28, ['#22044a', '#5a14a0', '#b478ea']], [3.35, .25, ['#2c0660', '#7a2cc0', '#c494f2']], [-.21, .25, ['#2c0660', '#7a2cc0', '#c494f2']], [-1.57, .31, ['#f4e0a0', '#9a48d8', '#c8a0f4']]]) petalP(g, a, l, .12, C, 0, { dark: '20,0,50', fan: 5, line: .009 });
      for (const a of [-1.57, -1.02, -2.12, -.72, -2.42]) hair(g, [0, 0, Math.cos(a) * .09, Math.sin(a) * .09, Math.cos(a) * .18, Math.sin(a) * .18], '#2a0a58', .009); glow(g, 0, -.03, .09, '255,255,255', .8); pip(g, 0, 0, .048, '#f2a010'); gline(g, [-.03, .02, 0, .065, .03, .02], .012); g.restore(); }
  },
];
// engine turning: rays from the flower and wavy rings across them, cut into the gold under the enamel
const turned = (g, i, c) => {
  const R2 = CW + SL;
  for (let k = 0; k < 132; k++) { const a = k / 132 * TAU; g.beginPath(); for (let j = 0; j < 36; j++) { const r = .12 + j * .12, q = a + Math.sin(r * (i % 2 ? 9 : 6.5)) * (i % 2 ? .02 : .035); const x = c[0] + Math.cos(q) * r, y = c[1] + Math.sin(q) * r; j ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokeStyle = k % 2 ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.16)'; g.lineWidth = .017; g.stroke(); }
  for (let r = .5; r < R2; r += .26) { g.beginPath(); for (let j = 0; j <= 240; j++) { const a = j / 240 * TAU, q = r + Math.sin(a * 30 + r * 9) * .035; const x = c[0] + Math.cos(a) * q, y = c[1] + Math.sin(a) * q; j ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = .012; g.stroke(); }
};
const GREEN = [['#123c14', '#3a8a30', '#a8d860'], ['#143f0c', '#46961c', '#c4e458'], ['#2c5410', '#8cbc46', '#e4f4a0'], ['#0c3428', '#2c7a54', '#90d0a0'], ['#10381c', '#347c4a', '#9cd080']];
const paintColumn = (K, g, i, mode) => {
  MODE = mode; const map = mode === 'map', stemX = AT[i], R2 = K.rng(31 + i), G3 = GREEN[i], C = [0, sOf(2.3)];
  const at = (x, y, f, k = 1) => { g.save(); g.translate(x, sOf(y)); g.scale(1.8 / R(y) * k, k); f(); g.restore(); };
  // the ground: colored enamel, deeper toward the ends, with the turning showing through it
  if (map) { const gr = g.createLinearGradient(0, -SL / 2, 0, SL / 2); [BG[i][1], BG[i][0], BG[i][0], BG[i][1]].forEach((c, k) => gr.addColorStop([0, .4, .75, 1][k], c)); g.fillStyle = gr; }
  else g.fillStyle = mode === 'metal' ? ['#8c8c8c', '#c8c8c8', '#b8b8b8', '#a8a8a8', '#929292'][i] : '#808080';
  g.fillRect(-CW / 2, -SL / 2, CW, SL); turned(g, i, C);
  if (map) { glow(g, C[0], C[1], .95, '255,255,240', i === 0 || i === 4 ? .5 : .24); for (const s of [-1, 1]) { const gr = g.createLinearGradient(s * CW / 2, 0, s * (CW / 2 - .34), 0); gr.addColorStop(0, 'rgba(0,0,20,.28)'); gr.addColorStop(1, 'rgba(0,0,20,0)'); g.fillStyle = gr; g.fillRect(Math.min(s * CW / 2, s * (CW / 2 - .34)), -SL / 2, .34, SL); } }
  // gold dust and a gold wire inside each column's edges
  for (let k = 0; k < 60; k++) { const x = (R2() - .5) * CW * .84, y = -1.3 + R2() * 4, r = .026 + R2() * .034; at(x, y, () => { K.poly(g, K.star(4, r, r * .22), au()); }); }
  for (const s of [-1, 1]) { g.strokeStyle = au(); g.lineWidth = .02; g.beginPath(); g.moveTo(s * (CW / 2 - .1), -SL / 2); g.lineTo(s * (CW / 2 - .1), SL / 2); g.stroke(); }
  // the stem, root to bloom, crossing each seam at its own place
  const way = [[0, -1.62], [stemX[0] * .75, -1.0], [stemX[0], YA], [(stemX[0] + stemX[1]) / 2 + (i % 2 ? .16 : -.16), 0], [stemX[1], YB], [(stemX[1] + stemX[2]) / 2 + (i % 2 ? -.18 : .18), .92], [stemX[2], YC], [i === 0 ? -.56 : stemX[2] * .7, SET_Y], [i === 0 ? -.34 : stemX[2] * .2, 2.05], [0, 2.3]];
  const P = way.map(([x, y]) => [x, sOf(y)]), path = (dx = 0) => { g.beginPath(); g.moveTo(P[0][0] + dx, P[0][1]); for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k], m = (b[1] - a[1]) * .5; g.bezierCurveTo(a[0] + dx, a[1] + m, b[0] + dx, b[1] - m, b[0] + dx, b[1]); } };
  for (const [w, c, dx] of [[.155, au(), 0], [.115, ink(G3[0]), 0], [.066, ink(G3[1]), -.01], [.022, ink(G3[2]), -.024]]) { path(dx); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
  for (const s of [-1, 1]) for (const [a, l] of [[.35, .62], [.95, .48], [.66, .4]]) leafP(g, 0, sOf(-1.6), s > 0 ? 1.57 - a : 1.57 + a, l * (i === 2 || i === 3 ? 1.15 : .9), i === 1 || i === 4 ? .12 : .062, G3);
  const lf = (x, y, a, l, w) => at(x, y, () => leafP(g, 0, 0, a, l, w, G3));
  const stalk = (P, w = .035) => { gline(g, P, w + .022); g.beginPath(); g.moveTo(P[0], P[1]); g.quadraticCurveTo(P[2], P[3], P[4], P[5]); g.strokeStyle = ink(G3[1]); g.lineWidth = w; g.stroke(); };
  // each flower's own leaves and buds, mostly on the middle ring
  const mid = (stemX[1] + stemX[2]) / 2 + (i % 2 ? -.18 : .18), low = (stemX[0] + stemX[1]) / 2 + (i % 2 ? .16 : -.16), side = mid > 0 ? -1 : 1;
  if (i === 0) { for (const [x, y, a] of [[mid, .9, .5], [mid, .72, 2.6], [low, -.02, .7], [low, -.1, 2.5]]) for (let k = 0; k < 4; k++) lf(x + Math.cos(a) * k * .09, y + Math.sin(a) * k * .09, a + (k % 2 ? .65 : -.65) * (k < 3), .25 - k * .025, .048);
    at(mid, 1.0, () => { stalk([0, -.12, side * .2, 0, side * .3, .22]); g.save(); g.translate(side * .32, .32); g.rotate(-side * .35); petalP(g, -1.9, .1, .07, ['#4a0208', '#c8161a', '#ff6c3a']); g.beginPath(); g.ellipse(0, 0, .085, .125, 0, 0, TAU); g.fillStyle = wash(g, -.09, -.1, .09, .1, G3); g.fill(); g.strokeStyle = au(); g.lineWidth = .012; g.stroke(); hair(g, [0, -.12, .05, 0, 0, .12], '#e8403a', .025); g.restore(); }); }
  if (i === 1) { for (const [x, y, a] of [[mid, .88, .35], [mid, .7, 2.75], [low, .0, 2.6], [low, .06, .5]]) lf(x, y, a, a === .5 ? .4 : .58, a === .5 ? .18 : .27);
    at(mid, 1.06, () => { stalk([0, -.14, side * .14, 0, side * .24, .18]); g.save(); g.translate(side * .24, .2); for (let k = 0; k < 7; k++) petalP(g, .4 + k * .39, .17, .04, ['#8a3a00', '#f29a0e', '#ffe04a'], .5, { fan: 2 }); pip(g, 0, 0, .075, '#3f7a1c', '220,250,140'); for (let k = 0; k < 5; k++) petalP(g, -1.57 + (k - 2) * .5, .12, .035, G3, .6, { fan: 1 }); g.restore(); }); }
  if (i === 2) { for (const [x, y, a, l] of [[mid, .75, 1.0, .74], [mid, .85, 2.2, .68], [low, -.1, 1.15, .62], [low, .05, 2.0, .54], [stemX[2], 1.45, .9, .44]]) lf(x, y, a, l, .088);
    at(mid, 1.02, () => { stalk([0, -.12, side * .16, .04, side * .2, .24]); g.save(); g.translate(side * .2, .24); for (const q of [-.14, .14, 0]) petalP(g, 1.57 + q - side * .15, q ? .3 : .34, .075, ['#8ab04a', '#f4f8ea', '#ffffff'], 1, { dark: '50,90,60', fan: 3 }); g.restore(); }); }
  if (i === 3) { for (const [x, y, a, l] of [[low, -.35, 1.45, 1.35], [mid, .4, 1.85, 1.2], [mid, .55, 1.28, 1.05], [low, -.3, 1.85, .9]]) lf(x, y, a, l, .078);
    at(mid, 1.15, () => { stalk([0, -.16, side * .2, 0, side * .26, .2]); g.save(); g.translate(side * .26, .2); for (const q of [-.17, .17, 0]) petalP(g, 1.57 + q, q ? .3 : .38, .07, ['#101458', '#3347c0', '#a8b8ff'], 1, { dark: '8,6,60', fan: 3 }); for (const q of [-.6, .6]) petalP(g, 1.57 + q, .16, .045, G3, .8, { fan: 1 }); g.restore(); }); }
  if (i === 4) { const heart = (a, s) => { g.save(); g.rotate(a); g.scale(s, s); lay(g, () => { g.moveTo(0, 0); g.bezierCurveTo(-.14, .3, .36, .26, .4, 0); g.bezierCurveTo(.36, -.26, -.14, -.3, 0, 0); }, G3, .4, .2, { dark: '0,30,10', fan: 0, gleam: .4 }); for (const q of [-.75, -.38, 0, .38, .75]) gline(g, [.03, 0, .16 * Math.cos(q), .2 * Math.sin(q), .3 * Math.cos(q), .24 * Math.sin(q)], .007); g.restore(); };
    for (const [x, y, a] of [[mid, .9, .55], [mid, .68, 2.5], [low, .08, .3], [low, -.12, 2.8], [stemX[2], 1.3, 2.3], [mid, .92, 2.1]]) at(x, y, () => { const c = Math.cos(a), s = Math.sin(a); stalk([0, 0, c * .1, s * .06, c * .16, s * .15], .022); g.translate(c * .16, s * .15); heart(a, .92); });
    at(mid, 1.12, () => { stalk([0, -.2, side * .24, -.05, side * .28, .14], .022); g.save(); g.translate(side * .28, .12); g.scale(.55, .55); for (const [a, l] of [[2.05, .28], [1.09, .28], [3.35, .25], [-.21, .25], [-1.57, .31]]) petalP(g, a, l, .12, ['#22044a', '#7a2cc0', '#c494f2'], 0, { dark: '20,0,50' }); pip(g, 0, 0, .06, '#f2a010'); g.restore(); }); }
  at(0, 2.3, () => { glow(g, .03, -.05, .72, '0,0,20', .34); BLOOM[i](K, g); });
  MODE = 'map';
};
// translucent enamel: gold where it shows through, opaque paint where the flowers are, engine turning and raised gold wire under clear glass
const skin = (K, i) => K.once('eggcol' + i, () => { const T = K.THREE, TX = K.TEX, at = mode => g => paintColumn(K, g, i, mode), tex = [TX.sun(0, sOf(2.3), 100), TX.sun(0, sOf(2.3), 130), TX.sun(0, sOf(2.3), 84), TX.wave, TX.barley][i];
  const m = K.surface(CW, SL, { paint: at('map'), metal: at('metal'), high: at('bump'), tex, depth: .016, fine: .011, puff: 0, gloss: .8, coat: 1, px: 250, npx: 150, max: 1500 }); MODE = 'map';
  m.metalness = .78; m.envMapIntensity = .75; m.emissiveMap = m.map; m.emissive = new T.Color('#ffffff'); m.emissiveIntensity = .07; m.side = T.DoubleSide; return m; });
const nacre = K => K.once('nacre', () => { const w = CW, h = SL, m = K.paint(w, h, g => { const gr = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); ['#fdf3ee', '#e6f0f4', '#f8e6ee', '#eef6e4', '#f4ecfa', '#fdf1dc'].forEach((c, i) => gr.addColorStop(i / 5, c)); g.fillStyle = gr; g.fillRect(-w / 2, -h / 2, w, h); const r = K.rng(4); for (let i = 0; i < 90; i++) K.line(g, Array.from({ length: 12 }, (_, j) => [-w / 2 + j / 11 * w, -h / 2 + i * h / 90 + Math.sin(j * .8 + i * .4) * .07 + r() * .02]), ['rgba(150,190,220,.25)', 'rgba(230,160,200,.22)', 'rgba(255,255,255,.7)'][i % 3], .02 + r() * .03);
  const C = sOf(1.6); for (const s of [-1, 1]) { K.line(g, Array.from({ length: 60 }, (_, k) => { const t = k / 59; return [s * (.08 + .4 * Math.sin(t * 3) * (1 - t * .5)), C - .9 + t * 1.9]; }), '#cf9a36', .026); for (let k = 0; k < 7; k++) leafP(g, s * (.08 + .4 * Math.sin((k + 1) / 8 * 3) * (1 - (k + 1) / 16)), C - .9 + (k + 1) / 8 * 1.9, s > 0 ? .5 : 2.64, .2, .055, ['#a8741f', '#e3b04a', '#fbe2a0']); } K.poly(g, K.star(8, .13, .05).map(p => [p[0], p[1] + C + 1.05]), '#cf9a36'); }, { gloss: .6, px: 200 }); m.side = K.THREE.DoubleSide; m.envMapIntensity = .35; m.color.set('#b4a8ae'); return m; });
// one piece of the shell: enamel outside, mother-of-pearl inside, and gold round its edges to give it thickness
const piece = (K, i, y0, y1) => {
  const T = K.THREE, c = i * TAU / N, da = TAU / N - .022, gold = K.metal('gold'), a = y0 + .022, b = y1 - .022, n = Math.ceil((b - a) * 12) + 2;
  const shell = (d, mat) => { const pts = Array.from({ length: n }, (_, k) => { const y = a + (b - a) * k / (n - 1); return new T.Vector2(Math.max(.02, R(y) - d), y); }), g = new T.LatheGeometry(pts, 16, c - da / 2, da), u = g.attributes.uv; for (let q = 0; q <= 16; q++) for (let j = 0; j < n; j++) u.setXY(q * n + j, (q / 16 - .5) * da / (TAU / N) * CW, sOf(pts[j].y)); return K.mesh(g, mat); };
  const arc = (y, d, r) => K.tube(Array.from({ length: 9 }, (_, k) => polar(c - da / 2 + da * k / 8, y, d)), r, gold, { seg: 16 }), up = (phi, d, r) => K.tube(Array.from({ length: n }, (_, k) => polar(phi, a + (b - a) * k / (n - 1), d)), r, gold, { seg: n * 2 });
  const beads = []; for (const [y] of [[a + .03], [b - .03]]) { const m = Math.max(3, Math.round(da * R(y) / .092)); for (let k = 1; k < m - 1; k++) beads.push(bead(K, .034, gold, polar(c - da / 2 + da * (k + .5) / m, y, .012), 7)); }
  const frame = [arc(a, -.035, .034), arc(b, -.035, .034), up(c - da / 2 + .012, -.035, .034), up(c + da / 2 - .012, -.035, .034)];
  const pearls = [bead(K, .058, pearl(K), polar(c - TAU / N / 2, y0 > Y0 ? y0 : b - .035, y0 > Y0 ? .05 : .03), 10)]; for (const s of [-1, 1]) { const edge = c + s * (da / 2 - .012);
    for (let y = a + .2; y < b - .16; y += .2) { const phi = edge - s * .056 / R(y), l = out(bead(K, 1, gold, [0, 0, 0], 6), phi, y, .01); l.rotateZ(-s * .6); l.scale.set(.025, .075, .016); frame.push(l); } }
  return [shell(0, skin(K, i)), shell(.075, nacre(K)), K.fuse(frame), K.fuse(beads), K.fuse(pearls)];
};
const five = f => Array.from({ length: N }, (_, i) => f(i));
const pearl = K => K.plain('#fbf6ea', { rough: .15, coat: 1 });

// ---- the ruby: one cut, so the empty setting and the stone match
const gem = (K, r) => { const T = K.THREE, P = [[0, -.55], [1, 0], [.86, .22], [.56, .42], [0, .44]].map(([a, b]) => new T.Vector2(Math.max(.001, a * r), b * r)), g = new T.LatheGeometry(P, 10).toNonIndexed(); g.computeVertexNormals(); const m = K.mesh(g, K.once('ruby', () => K.keep(new T.MeshPhysicalMaterial({ color: '#d0102e', roughness: .03, metalness: .35, clearcoat: 1, emissive: '#8a0018', emissiveIntensity: .35, envMapIntensity: 2.4, flatShading: true })))); m.rotation.x = Math.PI / 2; m.scale.z = 1.22; return K.group(m); };
const collar = K => {      // the empty setting: a velvet bed, a gold bezel and six claws open
  const gold = K.metal('gold'), L = [K.hoop(.215, .045, gold, [0, 0, .045]), K.hoop(.285, .018, gold, [0, 0, .025])], Q = [];
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .52, c = Math.cos(a), s = Math.sin(a); L.push(K.tube([[c * .25, s * .25, .02], [c * .245, s * .245, .13], [c * .175, s * .175, .175]], .026, gold, { seg: 10 }), bead(K, .032, gold, [c * .175, s * .175, .175])); }
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; Q.push(bead(K, .024, pearl(K), [Math.cos(a) * .34, Math.sin(a) * .34, .02])); }
  return K.group(K.fuse(L), K.fuse(Q), K.plate({ c: [0, 0], r: .21 }, .02, K.plain('#2a0208', { rough: .9 }), { at: [0, 0, .012], bevel: 0, seg: 16 }));
};

// ---- marble, the plinth and its little drawers
const marble = K => K.once('eggMarble', () => { const m = K.paint(4, 4, g => { g.fillStyle = '#f4efe7'; g.fillRect(-2, -2, 4, 4); const r = K.rng(8); for (let i = 0; i < 70; i++) K.dot(g, (r() - .5) * 4, (r() - .5) * 4, .2 + r() * .5, i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(170,160,170,.07)'); for (let i = 0; i < 26; i++) { let x = (r() - .5) * 4, y = (r() - .5) * 4, a = .5 + r() * .7; const P = [[x, y]]; for (let k = 0; k < 14; k++) { a += (r() - .5) * .9; x += Math.cos(a) * .14; y += Math.sin(a) * .14; P.push([x, y]); } K.line(g, P, i % 4 ? 'rgba(120,112,128,.3)' : 'rgba(176,136,80,.4)', .006 + r() * .022); } }, { gloss: 1 }); m.map.wrapS = m.map.wrapT = K.THREE.RepeatWrapping; m.map.needsUpdate = true; m.envMapIntensity = .7; return m; });
const PLAN = [[-.95, -1.9], [.95, -1.9], [1.9, -.95], [1.9, .95], [.95, 1.9], [-.95, 1.9], [-1.9, .95], [-1.9, -.95]];
const slabAt = (K, pts, y0, y1, mat, bevel = .02) => { const m = K.plate(pts.map(([x, z]) => [x, -z]), y1 - y0, mat, { bevel }); m.rotation.x = -Math.PI / 2; m.position.y = (y0 + y1) / 2; return m; };
const plinth = K => {
  const m = marble(K), gold = K.metal('gold'), dark = K.felt('#5a1228'), side = s => [[.57, -1.9], [.95, -1.9], [1.9, -.95], [1.9, .95], [.95, 1.9], [.57, 1.9]].map(([x, z]) => [x * s, z]);
  const G = K.group(slabAt(K, PLAN, -3.34, -3.215, m), slabAt(K, side(1), -3.217, -2.783, m, 0), slabAt(K, side(-1), -3.217, -2.783, m, 0), K.slab(1.15, .43, 1.1, dark, { r: .01, at: [0, -3, 0] }), slabAt(K, PLAN, -2.785, -2.62, m));
  const ring = (y, k, r) => K.tube(PLAN.map(([x, z]) => [x * k, y, z * k]).flatMap((p, i, L) => { const q = L[(i + 1) % 8]; return [0, .04, .2, .4, .6, .8, .96].map(t => p.map((v, j) => v + (q[j] - v) * t)); }), r, gold, { closed: true, seg: 260 });
  G.add(ring(-3.34, 1.0, .06), ring(-2.62, 1.0, .038));       // the top stays flat and clear round the stem
  // gold mounts on the four cut corners and the two ends
  const L = []; for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0]]) { const d = z ? 2.015 : 1.9, phi = Math.atan2(x, z), M = K.group(K.hoop(.12, .022, gold), bead(K, .065, gold, [0, 0, .01], 12)); for (let i = -3; i <= 3; i++) if (i) { const q = bead(K, 1, gold, [Math.sign(i) * (.12 + Math.abs(i) * .085), Math.sin(Math.abs(i) * 1.4) * .05, 0], 10); q.scale.set(.075, .032, .025); q.rotation.z = Math.sign(i) * (Math.abs(i) % 2 ? .6 : -.5); M.add(q); }
    M.position.set(Math.sin(phi) * d, -3.0, Math.cos(phi) * d); M.rotation.y = phi; M.updateMatrixWorld(true); M.traverse(o => { if (o.isMesh) { const c = new K.THREE.Mesh(o.geometry, o.material); o.matrixWorld.decompose(c.position, c.quaternion, c.scale); L.push(c); } });
    G.add(bead(K, .045, K.jewel('#1e7a52'), [Math.sin(phi) * (d + .065), -3, Math.cos(phi) * (d + .065)], 12)); }
  G.add(K.fuse(L)); return G;
};
const drawer = (K, s, things) => {      // s = 1 front, -1 back. It slides out of the marble, lined in velvet
  const m = marble(K), gold = K.metal('gold'), velvet = K.felt('#8a1634'), z = s * 1.86, G = K.group(K.slab(1.12, .425, .1, m, { r: .012, at: [0, -3, z] }), K.slab(1.04, .05, 1.14, gold, { r: .008, at: [0, -3.185, z - s * .6] }), K.slab(.98, .025, 1.08, velvet, { r: .005, at: [0, -3.15, z - s * .6] }), ...[-1, 1].map(q => K.slab(.045, .3, 1.12, gold, { r: .012, at: [q * .515, -3.04, z - s * .6] })), K.slab(1.06, .3, .045, gold, { r: .012, at: [0, -3.04, z - s * 1.17] }));
  const mount = K.group(K.tube([[-.4, -3, z + s * .058], [-.22, -2.95, z + s * .062], [-.07, -3, z + s * .06]], .014, gold, { seg: 14 }), K.tube([[.4, -3, z + s * .058], [.22, -2.95, z + s * .062], [.07, -3, z + s * .06]], .014, gold, { seg: 14 }), bead(K, .035, gold, [0, -3, z + s * .06], 12), ...[-1, 1].flatMap(q => [bead(K, .022, gold, [q * .42, -3, z + s * .056]), bead(K, .018, gold, [q * .22, -3.02, z + s * .056])]));
  G.add(mount, things); return G;
};

// ---- the stand between plinth and egg
const stand = K => {
  const gold = K.metal('gold'), m = marble(K), L = [];
  const G = K.group(K.lathe([[0, -2.62], [.6, -2.62], [.62, -2.57], [.42, -2.5], [.28, -2.42], [.22, -2.28]], gold), K.lathe([[.22, -2.3], [.19, -2.22], [.24, -2.14], [.34, -2.1]], m), K.lathe([[.33, -2.12], [.4, -2.07], [.36, -2.02], [.46, -1.93], [.52, -1.82], [.4, -1.84], [0, -1.9]], gold));
  for (let i = 0; i < 10; i++) { const phi = i * TAU / 10, tall = i % 2 ? -1.42 : -1.16, pts = Array.from({ length: 7 }, (_, k) => { const t = k / 6, y = -1.87 + (tall + 1.87) * t; return polar(phi, y, .04 + t * t * .025); }); L.push(K.tube([[Math.sin(phi) * .34, -2.0, Math.cos(phi) * .34], ...pts], .03, gold, { seg: 20 }));
    for (let k = 1; k < 5; k++) for (const s of [-1, 1]) { const y = -1.87 + (tall + 1.87) * k / 5.4, q = bead(K, 1, gold, [0, 0, 0], 10), p = polar(phi + s * (.07 + .025 * Math.sin(k)) * 1.3 / Math.max(.8, R(y)), y + .03, .035); q.position.set(...p); q.scale.set(.035, .1 - k * .008, .028); q.rotation.set(0, phi, -s * .7, 'YXZ'); L.push(q); } L.push(bead(K, .055, gold, polar(phi, tall + .02, .075), 10)); }
  G.add(K.fuse(L), ...five(i => bead(K, .075, K.jewel(i % 2 ? '#c4142c' : '#1e5ab0'), [Math.sin(i * TAU / 5 + .63) * .3, -2.2, Math.cos(i * TAU / 5 + .63) * .3], 14)));
  return G;
};

// ---- inside: a lake of glass, gold rushes, water lilies, a fountain and the swan
const LAKE = .36;
const quill = (K, l, w, t, mat) => K.plate([[0, w * .4], [l * .35, w * .62], [l * .75, w * .42], [l, 0], [l * .7, -w * .4], [l * .3, -w * .5], [0, -w * .3]], t, mat, { bevel: t * .35 });
const swan = K => {      // faces -x, the way she goes round
  const white = K.plain('#fdfbf6', { rough: .35, coat: .7 }), shade = K.plain('#e4e6ee', { rough: .4, coat: .5 }), orange = K.plain('#f28c14', { rough: .25, coat: 1 }), black = K.plain('#140c0a', { rough: .2, coat: 1 }), gold = K.metal('gold');
  const egg = (x, y, z, a, b, c, m = white, rz = 0) => { const q = bead(K, 1, m, [x, y, z], 24); q.scale.set(a, b, c); q.rotation.z = rz; return q; };
  const G = K.group(egg(.02, .11, 0, .3, .15, .18), egg(-.14, .15, 0, .17, .13, .14));
  const neck = new K.THREE.CatmullRomCurve3([[-.2, .16, 0], [-.33, .26, 0], [-.3, .42, 0], [-.21, .56, 0], [-.26, .67, 0], [-.35, .66, 0]].map(p => new K.THREE.Vector3(...p)));
  const tube = new K.THREE.TubeGeometry(neck, 40, .05, 14), tp = tube.attributes.position; for (let j = 0; j <= 40; j++) { const c = neck.getPointAt(j / 40), f = 1.55 - .75 * Math.sin(Math.min(1, j / 30) * Math.PI / 2); for (let i = 0; i <= 14; i++) { const q = j * 15 + i; tp.setXYZ(q, c.x + (tp.getX(q) - c.x) * f, c.y + (tp.getY(q) - c.y) * f, c.z + (tp.getZ(q) - c.z) * f); } } tube.computeVertexNormals(); G.add(K.mesh(tube, white));
  G.add(egg(-.36, .65, 0, .085, .06, .058, white, .35), K.lie(K.lathe([[0, 0], [.036, 0], [.022, .07], [0, .14]], orange, { at: [-.42, .628, 0], seg: 14 }), [-1, -.5, 0]), egg(-.418, .645, 0, .032, .028, .046, black, .4), ...[-1, 1].map(s => bead(K, .013, black, [-.385, .675, s * .05])));
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const q = quill(K, .42 - i * .025, .085, .016, i % 2 ? shade : white); q.position.set(-.13 + i * .03, .21 - i * .013, s * (.165 - i * .008)); q.rotation.set(s * -.15, s * -.08, .44 - i * .1); G.add(q); }
  for (let i = -1; i <= 1; i++) { const q = quill(K, .2, .07, .016, white); q.position.set(.22, .14, i * .045); q.rotation.set(0, -i * .3, .6, 'YXZ'); G.add(q); }
  const h = K.hoop(.062, .012, gold, [-.29, .37, 0]); h.rotation.set(1.57, .3, 0, 'YXZ'); G.add(h, bead(K, .022, K.jewel('#c4142c'), [-.37, .36, 0], 12));
  const all = [...G.children], by = new Map(); for (const m of all) { if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(m); } const S = K.group([...by.values()].map(l => K.fuse(l))); S.scale.setScalar(1.08); S.position.set(0, LAKE + .005, .98); const P = K.group(S); P.name = 'swan'; P.rotation.y = .35; return P;
};
const water = K => K.once('water', () => { const m = K.paint(3.5, 3.5, g => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1.75); gr.addColorStop(0, '#bdf2ea'); gr.addColorStop(.45, '#38b0ae'); gr.addColorStop(1, '#0a4a62'); g.fillStyle = gr; g.fillRect(-2, -2, 4, 4); const r = K.rng(12); for (let k = 1; k < 17; k++) { g.beginPath(); for (let j = 0; j <= 90; j++) { const a = j / 90 * TAU, q = k * .1 + Math.sin(a * 7 + k * 2) * .012; j ? g.lineTo(Math.cos(a) * q, Math.sin(a) * q) : g.moveTo(Math.cos(a) * q, Math.sin(a) * q); } g.strokeStyle = 'rgba(220,255,250,' + (.34 - k * .012) + ')'; g.lineWidth = .014; g.stroke(); } for (let i = 0; i < 120; i++) { const a = r() * TAU, q = Math.sqrt(r()) * 1.65; K.line(g, [[Math.cos(a) * q - .05, Math.sin(a) * q], [Math.cos(a) * q + .05, Math.sin(a) * q]], 'rgba(255,255,255,.4)', .012); } }, { gloss: 1, px: 260 }); m.roughness = .22; m.envMapIntensity = .7; m.emissive = new K.THREE.Color('#0c3a3c'); return m; });
const lake = K => {
  const gold = K.metal('gold'), jet = K.glass('#d8fbff', .42), drop = K.plain('#e8ffff', { rough: .05, coat: 1, glow: .25 }), top = K.plate({ c: [0, 0], r: R(LAKE) - .09 }, .04, water(K), { bevel: 0, seg: 48 }); top.rotation.x = -Math.PI / 2; top.position.y = LAKE - .02;
  const G = K.group(top), rim = K.hoop(R(LAKE) - .12, .04, gold, [0, LAKE + .01, 0]); rim.rotation.x = Math.PI / 2; G.add(rim);
  // rushes and cattails in clumps round the shore, lower at the front so the swan is seen
  const rush = [], heads = [], r = K.rng(5); for (let c = 0; c < 7; c++) { const phi = c / 7 * TAU + .45, front = Math.cos(phi) > .5 ? .55 : 1; for (let i = 0; i < 9; i++) { const a = phi + (r() - .5) * .34, q = 1.48 + r() * .12, h = (.22 + r() * .42) * front, lx = (r() - .5) * .14, x = Math.sin(a) * q, z = Math.cos(a) * q, tip = [x * .97 + lx, LAKE + h, z * .97 + lx]; rush.push(K.tube([[x, LAKE - .02, z], [(x + tip[0]) / 2, LAKE + h * .6, (z + tip[2]) / 2], tip], .013, gold, { seg: 6 })); if (i % 3 === 0) { const m = bead(K, 1, K.metal('old'), tip, 10); m.scale.set(.03, .085, .03); heads.push(m); } } }
  G.add(K.fuse(rush), K.fuse(heads));
  // water lilies
  const pad = K.plain('#2f7a44', { rough: .3, coat: 1 }), pads = [], petals = [[], []], eyes = [], skinP = ['#fff2f4', '#f6a8c4'].map(c => K.plain(c, { rough: .25, coat: 1 }));
  for (const [phi, q, s, fl] of [[.5, 1.36, 1, 1], [1.35, .66, .8, 0], [2.3, 1.34, 1.1, 1], [3.4, .62, .9, 1], [4.3, 1.36, .9, 0], [5.3, 1.38, 1.05, 1], [-.35, .58, .75, 0], [1.8, 1.36, .7, 0]]) { const x = Math.sin(phi) * q, z = Math.cos(phi) * q, L = [[0, 0]]; for (let k = 0; k <= 16; k++) { const a = .35 + k / 16 * (TAU - .7) + phi * 3; L.push([Math.cos(a) * .17 * s, Math.sin(a) * .17 * s]); } const p = K.plate(L, .018, pad, { bevel: 0, at: [x, LAKE + .012, z] }); p.rotation.x = -Math.PI / 2; pads.push(p);
    if (fl) { for (let ring = 0; ring < 2; ring++) for (let k = 0; k < 8; k++) { const a = (k + ring * .5) / 8 * TAU, m = bead(K, 1, skinP[ring], [x + Math.sin(a) * (.072 - ring * .03) * s, LAKE + .05 + ring * .035, z + Math.cos(a) * (.072 - ring * .03) * s], 8); m.scale.set(.028 * s, .014 * s, .075 * s); m.rotation.set(-.5 - ring * .5, a, 0, 'YXZ'); petals[ring].push(m); } eyes.push(bead(K, .035 * s, gold, [x, LAKE + .09, z])); } }
  G.add(K.fuse(pads), K.fuse(eyes), ...petals.map(l => K.fuse(l)));
  // the fountain: a gold basin and eight arcs of glass water
  G.add(K.lathe([[0, LAKE], [.3, LAKE], [.2, LAKE + .06], [.07, LAKE + .14], [.07, LAKE + .3], [.24, LAKE + .4], [.27, LAKE + .46], [.22, LAKE + .45], [.06, LAKE + .42], [0, LAKE + .42]], gold));
  const arcs = [], drops = []; for (let i = 0; i < 8; i++) { const phi = i / 8 * TAU + .2, big = i % 2, P = Array.from({ length: 12 }, (_, k) => { const t = k / 11, q = .03 + t * (big ? .56 : .36), y = LAKE + .44 + (big ? 2.5 : 3.6) * t * (1 - t) - (big ? .42 : .4) * t * t; return [Math.sin(phi) * q, y, Math.cos(phi) * q]; }); arcs.push(K.tube(P, .019, jet, { seg: 20 })); for (let k = 4; k < 12; k += 2) drops.push(bead(K, .022 + (k > 8) * .01, drop, P[k], 8)); drops.push(bead(K, .045, drop, [P[11][0], LAKE + .04, P[11][2]], 8)); }
  G.add(K.fuse(arcs), K.fuse(drops)); return G;
};

// ---- the crown, carried on the fountain's tall jet
const crown = K => {
  const gold = K.metal('gold'), L = [], P = [], g = [K.lathe([[.4, 2.9], [.53, 2.9], [.55, 2.945], [.505, 2.965], [.5, 3.055], [.535, 3.07], [.53, 3.11], [.47, 3.11], [.45, 2.94], [.4, 2.9]], gold), K.lathe([[0, 2.93], [.42, 2.93]], gold)];
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, at = (r, y, q = 0) => [Math.sin(a + q) * r, y, Math.cos(a + q) * r];
    L.push(K.tube([at(.5, 3.08), at(.52, 3.22), at(.38, 3.35), at(.18, 3.36), at(.05, 3.31)], .028, gold, { seg: 24 }), K.tube([at(.5, 3.09, .34), at(.53, 3.2, .5), at(.5, 3.27, .628), at(.53, 3.2, .76), at(.5, 3.09, .917)], .016, gold, { seg: 20 }), bead(K, .038, gold, at(.5, 3.295, .628)));
    for (const [r, y] of [[.552, 3.19], [.49, 3.325], [.35, 3.385], [.2, 3.39]]) P.push(bead(K, .027, pearl(K), at(r, y)));
    g.push(bead(K, .055, K.jewel('#c4142c'), at(.522, 3.01), 14), bead(K, .042, K.jewel('#1e5ab0'), at(.522, 3.01, TAU / 10), 14)); }
  for (let i = 0; i < 30; i++) P.push(bead(K, .022, pearl(K), [Math.sin(i / 30 * TAU) * .538, 3.092, Math.cos(i / 30 * TAU) * .538]));
  g.push(K.fuse(L), K.fuse(P), K.lathe([[0, 3.28], [.09, 3.3], [.05, 3.34], [0, 3.34]], gold), bead(K, .08, K.jewel('#1e7a52'), [0, 3.37, 0], 18), K.hoop(.083, .012, gold, [0, 3.37, 0]), K.plate(K.star(8, .075, .028), .022, gold, { at: [0, 3.5, 0], bevel: .006 }));
  // the jet under it: a twist of glass round a gold thread, down into the basin
  const twist = s => K.tube(Array.from({ length: 40 }, (_, k) => { const t = k / 39, a = t * 13 + s; return [Math.sin(a) * .055, LAKE + .42 + t * (2.92 - LAKE - .42), Math.cos(a) * .055]; }), .03, K.glass('#d8fbff', .42), { seg: 80 });
  g.push(K.rod(.025, 2.55, gold, { at: [0, 1.66, 0], seg: 10 }), twist(0), twist(Math.PI), ...five(i => bead(K, .045, K.plain('#e8ffff', { rough: .05, coat: 1, glow: .25 }), [Math.sin(i * 2.5) * .13, 2.75 - i * .09, Math.cos(i * 2.5) * .13])));
  return K.group(g);
};
// ---- the five medallions on the marble, the serpent that points to one of them, and the little picture that says which
const MED_R = 1.45;
const emblem = (K, g, i, x, y, r) => {      // one column's flower on its own color, in a ring of gold
  g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); if (MODE === 'map') { const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, BG[i][0]); gr.addColorStop(1, BG[i][1]); g.fillStyle = gr; } else g.fillStyle = MODE === 'metal' ? '#c0c0c0' : '#808080'; g.fillRect(-r, -r, r * 2, r * 2); g.save(); g.scale(r * 1.4, r * 1.4); BLOOM[i](K, g); g.restore(); g.restore();
};
const medals = K => {
  const W = 4, H = .8, R0 = .34, T = K.THREE, gold = K.metal('gold'), draw = mode => g => { MODE = mode; for (let i = 0; i < N; i++) emblem(K, g, i, (i - 2) * .8, 0, R0 + .01); MODE = 'map'; };
  const skin = K.surface(W, H, { paint: draw('map'), metal: draw('metal'), high: draw('bump'), tex: K.TEX.wave, depth: .012, fine: .006, puff: 0, gloss: .8, coat: 1, px: 240, npx: 170 }); skin.envMapIntensity = .8; skin.emissiveMap = skin.map; skin.emissive = new T.Color('#fff'); skin.emissiveIntensity = .1;
  const L = [], P = [], G = new T.Group();
  for (let i = 0; i < N; i++) { const phi = i * TAU / N, x = Math.sin(phi) * MED_R, z = Math.cos(phi) * MED_R, geo = new T.CircleGeometry(R0, 40), u = geo.attributes.uv, p = geo.attributes.position; for (let k = 0; k < p.count; k++) u.setXY(k, p.getX(k) + (i - 2) * .8, p.getY(k)); const d = K.mesh(geo, skin); d.rotation.set(-Math.PI / 2, phi, 0, 'YXZ'); d.position.set(x, -2.588, z); G.add(d);
    const h = K.mesh(new T.TorusGeometry(R0 + .012, .032, 8, 48), gold, [x, -2.592, z]); h.rotation.x = Math.PI / 2; L.push(h); for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; P.push(bead(K, .019, pearl(K), [x + Math.cos(a) * (R0 + .062), -2.605, z + Math.sin(a) * (R0 + .062)], 7)); } }
  G.add(K.fuse(L), K.fuse(P)); return G;
};
const trayPicture = K => {      // the serpent curled round the flower it loves
  const d = .66, draw = mode => g => { MODE = mode; emblem(K, g, LOVED, 0, 0, .34); const P = Array.from({ length: 90 }, (_, k) => { const t = k / 89, a = -1.1 + t * TAU * 1.02, r = .245 - .012 * Math.sin(t * 9); return [Math.cos(a) * r, Math.sin(a) * r]; }), ink3 = c => mode === 'map' ? c : mode === 'metal' ? '#fff' : '#fff';
    for (const [w, c, k] of [[1.3, '#2a1402', 0], [1, '#d9a020', 0], [.4, '#ffe27a', 0]]) for (let j = 1; j < P.length; j++) { const t = j / 89; K.line(g, [P[j - 1], P[j]], mode === 'map' ? c : ink3(c), (.022 + .06 * Math.min(1, t * 1.6)) * w); }
    for (let j = 12; j < 86; j += 4) K.dot(g, ...P[j], .012, mode === 'map' ? '#f4fbff' : '#fff', mode === 'map' ? '#3a2000' : null, .005);
    // the head lies on the flower
    const [hx, hy] = P[89]; g.save(); g.translate(hx, hy); g.rotate(Math.atan2(-hy, -hx) + .85); g.beginPath(); g.moveTo(-.04, .04); g.bezierCurveTo(.04, .09, .14, .06, .17, 0); g.bezierCurveTo(.14, -.06, .04, -.09, -.04, -.04); g.closePath(); g.fillStyle = mode === 'map' ? '#e8b42c' : '#fff'; g.fill(); g.strokeStyle = mode === 'map' ? '#2a1402' : '#888'; g.lineWidth = .014; g.stroke(); K.dot(g, .07, .028, .019, mode === 'map' ? '#c4142c' : '#444', '#200', .006); K.line(g, [[.17, 0], [.21, 0], [.235, .025]], mode === 'map' ? '#c4142c' : '#888', .012); K.line(g, [[.21, 0], [.235, -.025]], mode === 'map' ? '#c4142c' : '#888', .012); g.restore(); MODE = 'map'; };
  const skin = K.surface(d, d, { paint: draw('map'), metal: g => { g.fillStyle = '#000'; g.fillRect(-1, -1, 2, 2); draw('metal')(g); }, high: draw('bump'), depth: .02, puff: .012, gloss: .8, coat: 1, px: 460, npx: 300 }); skin.metalness = .6; skin.emissiveMap = skin.map; skin.emissive = new K.THREE.Color('#fff'); skin.emissiveIntensity = .22;
  const disc = new K.THREE.CircleGeometry(.31, 48), u = disc.attributes.uv, q = disc.attributes.position; for (let k = 0; k < q.count; k++) u.setXY(k, q.getX(k), q.getY(k)); const face = K.mesh(disc, skin, [0, 0, .019]);
  const gold = K.metal('gold'), P = K.group(K.plate({ c: [0, 0], r: .32 }, .035, gold, { bevel: .008, seg: 48 }), face, K.hoop(.318, .018, gold, [0, 0, .02]));
  P.rotation.x = -.72; P.position.set(.15, -2.9, 1.4); return P;
};
const serpent = K => {
  const T = K.THREE, gold = K.metal('gold'), V = a => new T.Vector3(...a), pts = [];
  // tail up by the egg, down round the stem in two coils, and the neck out to the front
  for (let k = 0; k <= 36; k++) { const t = k / 36, a = -TAU * 2.05 + t * TAU * 2.05 - .0, r = .44 + .18 * t * t - .05 * Math.sin(t * Math.PI), y = -2.02 - .48 * t; pts.push(V([Math.sin(a) * r, y, Math.cos(a) * r])); }
  pts.push(V([.2, -2.505, .68]), V([.06, -2.49, .82]), V([0, -2.46, .93]));
  const curve = new T.CatmullRomCurve3(pts), seg = 220, rad = 12, R0 = .115, geo = new T.TubeGeometry(curve, seg, R0, rad), p = geo.attributes.position, u = geo.attributes.uv, len = curve.getLength(), girth = TAU * R0, thick = t => t < .3 ? .22 + .78 * (t / .3) ** .7 : t > .9 ? 1 - .18 * Math.sin((t - .9) / .1 * Math.PI) : 1;
  for (let j = 0; j <= seg; j++) { const c = curve.getPointAt(j / seg), f = thick(j / seg); for (let i = 0; i <= rad; i++) { const q = j * (rad + 1) + i, v = V([p.getX(q), p.getY(q), p.getZ(q)]).sub(c).multiplyScalar(f).add(c); p.setXYZ(q, v.x, v.y, v.z); u.setXY(q, (j / seg - .5) * len, (i / rad - .5) * girth); } }
  geo.computeVertexNormals();
  const scales = g => { g.fillStyle = '#404040'; g.fillRect(-len / 2, -girth / 2, len, girth); const n = 9, h = girth / n; for (let x = len / 2 + .1, c = 0; x > -len / 2 - .1; x -= .055, c++) for (let j = 0; j <= n; j++) { const y = -girth / 2 + (j + (c % 2) * .5) * h, gr = g.createLinearGradient(x - .05, y, x + .03, y); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#505050'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, .048, h * .56, 0, 0, TAU); g.fill(); } };
  const skin = K.surface(len, girth, { paint: g => { scales(g); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#f2c24c'; g.fillRect(-len / 2, -girth / 2, len, girth); g.globalCompositeOperation = 'screen'; g.fillStyle = '#5a4210'; g.fillRect(-len / 2, -girth / 2, len, girth); }, metal: g => { g.fillStyle = '#fff'; g.fillRect(-len / 2, -girth / 2, len, girth); }, high: scales, depth: .022, puff: 0, gloss: .72, coat: .3, px: 170, npx: 150 });
  const G = K.group(K.mesh(geo, skin)), gems = [], beads = [];
  // diamonds down the spine, on whichever side faces up and out
  for (let k = 9; k < 44; k++) { const t = k / 46, c = curve.getPointAt(t), tg = curve.getTangentAt(t), o = V([c.x, 0, c.z]).normalize(), up = V([o.x * .55, .83, o.z * .55]); up.addScaledVector(tg, -up.dot(tg)).normalize(); const s = R0 * thick(t); gems.push(bead(K, .03 * thick(t) + .004, K.jewel('#dff4ff'), c.clone().addScaledVector(up, s).toArray(), 6)); }
  // the head, resting, its nose to one medallion
  const egg = (x, y, z, a, b, c, m, rx = 0) => { const q = bead(K, 1, m, [x, y, z], 24); q.scale.set(a, b, c); q.rotation.x = rx; return q; };
  G.add(egg(0, -2.455, 1.02, .16, .115, .19, gold), egg(0, -2.49, 1.15, .105, .08, .15, gold, .12), egg(0, -2.525, 1.08, .13, .05, .18, K.metal('old')));
  for (const s of [-1, 1]) { G.add(egg(s * .085, -2.385, 1.09, .06, .03, .09, gold, .2), egg(s * .118, -2.425, 1.11, .036, .036, .042, K.jewel('#d0102e')), egg(s * .148, -2.422, 1.122, .012, .02, .012, K.plain('#100404', { rough: .1, coat: 1 })), bead(K, .014, K.plain('#201004'), [s * .04, -2.47, 1.29])); beads.push(K.tube([[0, -2.545, 1.27], [s * .008, -2.565, 1.34], [s * .05, -2.575, 1.385]], .011, K.plain('#c4142c', { rough: .3, coat: 1 }), { seg: 10 })); }
  for (const [x, y, z, r] of [[0, -2.335, 1.03, .045], [-.06, -2.345, .96, .026], [.06, -2.345, .96, .026], [0, -2.345, .93, .03], [0, -2.365, 1.14, .024], [0, -2.4, 1.21, .019]]) gems.push(bead(K, r, K.jewel('#dff4ff'), [x, y, z], 7));
  G.add(K.fuse(gems), ...beads); return G;
};
const art = {
  a: K => K.group(five(i => K.group(piece(K, i, YA, YB)))),
  // the middle and upper rings: five separate pieces each. petal() hangs a piece on its hinge, so live() can fold it out
  b: K => K.group(five(i => petal(K, i, ...piece(K, i, YB, YC), ...[-1, 1].map(s => { const c = i * TAU / N; return K.tube([polar(c + s * .34 - .09, HINGE + .02, .02), polar(c + s * .34 + .09, HINGE + .02, .02)], .05, K.metal('gold'), { seg: 4 }); })))),
  c: K => K.group(five(i => petal(K, i, ...piece(K, i, YC, YT), ...(i ? [] : [out(collar(K), 0, SET_Y, .004)])))),
  crown, snake: serpent,
  foot: K => drawer(K, 1, K.group(K.slab(.27, .16, .34, K.felt('#c02048'), { r: .06, at: [-.35, -3.07, 1.45] }), ...[-1, 1].flatMap(s => [-1, 1].map(q => bead(K, .03, K.metal('gold'), [-.35 + s * .13, -3.13, 1.45 + q * .16]))), trayPicture(K))),
  ruby: K => { const m = gem(K, .17); m.position.set(-.35, -2.88, 1.45); m.rotation.x = -1.15; return K.group(m); },
  set: K => { const h = K.group(gem(K, .175)); out(h, 0, SET_Y, .13); return K.group(h); },
  body: K => K.group(five(i => K.group(piece(K, i, Y0, YA))), plinth(K), medals(K), stand(K), lake(K), swan(K)),
};
export const LOVED = 3;      // CLUE: the tray under the ruby shows the serpent curled round the flower of this column (blue iris)
const petal = (K, i, ...L) => { const t = i * TAU / N, r = R(HINGE), x = Math.sin(t) * r, z = Math.cos(t) * r, g = K.group(...L), h = K.group(g); g.position.set(-x, -HINGE, -z); h.position.set(x, HINGE, z); h.userData.axis = [Math.cos(t), 0, -Math.sin(t)]; return h; };
const ring = (id, n) => ({ name: `the ${n} ring`, turn: [0, 1, 0], pivot: [0, 0, 0], round: N, step: true, face: [0, 0, 1], of: 'metal', clue: 'Turn one ring and another comes with it. Watch which.', mesh: K => art[id](K) });
export default {
  id: 'egg', name: 'The egg with a surprise', tier: 8, level: 'Everything turns something else', size: [W, H, D], yaw: -.2, heart: [0, 2.6, 0],
  real: 'From 1885 the jeweler Carl Fabergé made Easter eggs for the last two tsars of Russia. There was one rule: every egg had to hold a surprise. Nobody was told what it was before the day, and it’s said that not even the tsar could get it out of him. On one of them, a serpent set with diamonds points to the hour. This egg is our own. So is the surprise.',
  inside: 'A swan on a lake of glass, going round and round a fountain that never runs dry.',
  uses: ['twist', 'use'], teach: ['twist', 'feel'],
  parts: {
    a: { ...ring('a', 'lower'), start: 2, lim: S => S.crown === 0, drag(S, s) { S.b += s; } },
    b: { ...ring('b', 'middle'), start: 4, lim: S => S.crown === 0, drag(S, s) { if (S.ruby === 2) S.c += s; } },
    c: { ...ring('c', 'upper'), start: 1, lim: S => S.crown === 0 && S.ruby === 2, drag(S, s) { S.a += s; }, stuck: S => S.crown ? 'The crown is holding everything still.' : 'It doesn’t turn at all. It feels asleep, and there’s an empty setting where a stone should be.' },
    crown: { name: 'the gold crown', turn: [0, 1, 0], pivot: [0, 0, 0], by: TAU / 10, to: 2, face: [0, 0, 1], of: 'metal', lim: S => { const top = mod(S.snake) === LOVED ? 2 : 1; return S.crown ? [0, Math.max(top, S.crown)] : whole(S) || S.seen === 1 && same(S) && mod(S.a) === mod(S.c) ? [0, top] : false; },
      stuck: S => S.crown === 1 ? 'One notch, and then something holds it from far below. Down by the marble, gold scales have come loose.' : S.crown ? 'It’s open.' : 'The crown won’t turn while a single flower is broken.', mesh: K => art.crown(K) },
    snake: { name: 'the gold serpent', turn: [0, 1, 0], pivot: [0, 0, 0], round: N, step: true, start: 1, face: [0, 0, 1], of: 'metal', lim: S => S.crown === 1, feels: S => mod(S.snake) === LOVED, felt: 'It lays its head down, and sighs. Up above, the crown stirs.', clue: 'It has a favorite flower. You have seen them together, somewhere small and dark.', stuck: S => S.crown ? 'It’s asleep, with its head on its favorite flower.' : 'It’s coiled tight round the stem, cold and quite still. Something up above would have to wake it.', mesh: K => art.snake(K) },
    foot: { name: 'the front of the marble foot', slide: [0, 0, 1], by: .8, slow: 5, face: [0, 0, 1], of: 'metal', lim: () => false, stuck: S => S.foot ? 'It’s open.' : 'There’s a line round it, thin as a hair. It’s waiting for the two lower rings to agree with the egg’s own base.', mesh: K => art.foot(K) },
    ruby: { item: 'A ruby', name: 'the ruby', on: 'foot', face: [0, 0, 1], found: S => S.foot === 1, stuck: () => '', fits: 'c', fit: 'It clicks into the empty setting, and the upper ring shivers.', nope: () => 'There’s no empty setting there.', mesh: K => art.ruby(K), used: K => art.set(K) },
    seen: {}
  },
  then(S) { if (same(S) && mod(S.a) === 0) S.foot = 1; if (S.crown === 2 && whole(S)) S.seen = 1; },
  marks: [{ name: 'Two rings agree', is: S => S.foot === 1 }, { name: 'A stone without a home', is: S => S.ruby >= 1 }, { name: 'The upper ring wakes', is: S => S.ruby === 2 }, { name: 'Every flower whole', is: whole }, { name: 'The crown gives', is: S => S.crown >= 1 }, { name: 'Gold scales, moving', is: S => S.crown === 1 && mod(S.snake) !== 1 }, { name: 'A favorite flower', is: S => S.crown >= 1 && mod(S.snake) === LOVED }], open: S => S.crown === 2 && whole(S),
  knock: (p, n) => p[1] > .4 ? { hollow: true, say: 'It rings like a small bell. There’s nothing behind the enamel but air.' } : p[1] < -2.5 && p[2] > 1 ? { hollow: true, say: 'The marble sounds hollow at the front.' } : false,
  shaken: S => S.ruby === 0 && !S.foot ? 'Something small and hard ticks about in the marble foot. High up, water seems to ripple.' : 'High up, something like water ripples.',
  live(S, dt, v, g) {                                   // the petals: crown 2 is open. `lake` in the body turns the swan
    const u = v.P.ruby.u, home = v.P.c.m.children[0].children[0]; if (u && u.parent !== home) home.add(u);      // the ruby rides on its petal
    const k = Math.max(0, v.P.crown.v - 1), on = v.roomFor(k > .5 ? 1 : 0, [6.6, H, 6.6], [0, 0, 0], dt, g.act?.id === 'crown'), e = k * k * (3 - 2 * k), ax = new v.K.THREE.Vector3(); let go = on; if (Math.abs((v.bloom ?? -1) - e) > .0005) { v.bloom = e; go = true; } for (const id of ['b', 'c']) for (const h of v.P[id].m.children) if (h.userData.axis) h.quaternion.setFromAxisAngle(ax.set(...h.userData.axis), e * 1.25);
    const L = (v.lake ||= {}); if (L.box !== v.K) { L.box = v.K; L.o = v.root.getObjectByName('swan'); L.t = 0; } if (e > .5 && L.o) { L.t += dt; if (L.t < 14) { L.o.rotation.y -= dt * .5 * Math.min(1, (14 - L.t) / 2); go = true; } } else L.t = 0; return go;
  },
  body: K => art.body(K),
  cover: { yaw: -.3, pitch: .02, zoom: 1.5, oy: 25, back: '#46365f' }
};
