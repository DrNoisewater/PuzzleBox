import * as THREE from 'three';
import { arch, box, box2, box2t, each, GLOW, GOLD, gold, ivy, lump, mark, mix, outline, plain, pool, put, rect, shape, stones, TAU, tree } from '../paint.js';

// ---- the Colosseum ---------------------------------------------------------
// An oval of four storeys. Only the back and one side still stand to the top; they step down raggedly to the two lower rings at the front.
const RX = 3.25, RZ = 2.75, TH = .34, Y1 = 1.08, Y2 = 2.14, Y3 = 3.14, Y4 = 4.3;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const pt = (a, d = 0) => [(RX - d) * Math.sin(a), (RZ - d) * Math.cos(a)];
function line(P, A) {                                    // a closed line through points, each remembering its angle round the oval
  const n = P.length, L = [0]; for (let i = 1; i <= n; i++) L.push(L[i - 1] + Math.hypot(P[i % n][0] - P[i - 1][0], P[i % n][1] - P[i - 1][1]));
  const len = L[n], find = t => { const s = (t % 1 + 1) % 1 * len; let lo = 0, hi = n; while (hi - lo > 1) { const m = lo + hi >> 1; L[m] <= s ? lo = m : hi = m; } return [lo, hi % n, (s - L[lo]) / (L[hi] - L[lo] || 1)]; };
  return { len, L, at(t) { const [i, j, f] = find(t); return [P[i][0] + (P[j][0] - P[i][0]) * f, P[i][1] + (P[j][1] - P[i][1]) * f]; }, ang(t) { const [i, j, f] = find(t); return A[i] + (A[j] - A[i]) * f; } };
}
const N = 240, A0 = Array.from({ length: N }, (_, i) => i / N * TAU), oval = line(A0.map(a => pt(a)), A0);
function arc(from, to) {                                 // a thick wall along part of the oval: the outside, one end, the inside, the other end
  const a0 = from * TAU, a1 = to * TAU, A = [], P = []; for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N; A.push(a); P.push(pt(a)); } for (let i = N; i >= 0; i--) { const a = a0 + (a1 - a0) * i / N; A.push(a); P.push(pt(a, TH)); }
  const c = line(P, A); c.a0 = a0; c.a1 = a1; c.out = c.L[N] / c.len; c.in0 = c.L[N + 1] / c.len; c.in1 = c.L[2 * N + 1] / c.len; return c;
}
const third = arc(.3, .97), attic = arc(.42, .845);             // the storey below only crumbles beyond where the top one ends
// how far the broken top has crumbled, in steps of fallen stone
const broken = (c, left, right, deep, rough) => a => { const q = (e, w) => { const k = clamp(1 - e / w); return Math.ceil(k * 5 - .35) / 5; }; return deep * Math.max(q(a - c.a0, right), q(c.a1 - a, left), 0) + (rough && Math.sin(a * 23) > .55 ? .06 : 0); };
const drop3 = broken(third, .76, .72, .66), drop4 = broken(attic, .7, .55, .6, true);

// ---- painting --------------------------------------------------------------
const trav = [['#e9bd7c', '#dfae6c', '#f0c98c', '#d9a564'], ['#e6a98c', '#dc9a80', '#efbba0', '#d28f78'], ['#f3dcae', '#ecd09c', '#f8e6c0', '#e5c690'], ['#e7b060', '#dda052', '#efc074', '#d29348']];
const column = (P, x, y0, y1, w = .15) => { box2t(P, x + w / 2, y0, .06, y1 - y0, '#5a2a1655'); box(P, x - w / 2, y0, w, y1 - y0, '#f6dfb6'); box2t(P, x - w / 2, y0, w * .28, y1 - y0, '#fff6dd'); box2t(P, x + w * .12, y0, w * .38, y1 - y0, '#9a5a3660'); box(P, x - w * .72, y0, w * 1.44, .08, '#f9e8c6'); box(P, x - w * .72, y1 - .09, w * 1.44, .09, '#f9e8c6'); box2t(P, x - w * .72, y1 - .11, w * 1.44, .025, '#7a402060'); };
const cornice = (P, y, col) => { box(P, 0, y, P.W, P.H - y, '#f7e4bf'); box2t(P, 0, y, P.W, .04, '#7a40208c'); box(P, 0, y + .07, P.W, .055, col); box2t(P, 0, P.H - .045, P.W, .045, '#fff8e4'); each(P, Math.round(P.W / .2), x => box2t(P, x - .045, y + .012, .09, .05, '#8a4a2870')); };
const vault = (P, x, y, w, h) => { arch(P, x, y, w + .2, h + .12, '#fbeac6'); arch(P, x, y, w + .09, h + .055, '#b8784c'); arch(P, x, y, w, h, '#4a2016', GLOW); arch(P, x + w * .08, y, w * .82, h * .92, '#7a3a22', null); arch(P, x + w * .14, y, w * .66, h * .8, '#9a5230', null); box(P, x - .045, y + h - .02, .09, .13, '#fdf0d2'); };
const dot = (P, x, y, r, c, m) => shape(P, g => g.arc(x, y, r, 0, TAU), c, m);
const oblong = (P, x, y, a, b, c) => shape(P, g => g.ellipse(x, y, a, b, 0, 0, TAU), c);
const cat = (P, x, y, c) => { oblong(P, x, y + .08, .13, .085, c); dot(P, x + .11, y + .16, .07, c); for (const o of [.07, .15]) shape(P, g => { g.moveTo(x + o - .035, y + .2); g.lineTo(x + o, y + .28); g.lineTo(x + o + .035, y + .2); }, c); box(P, x - .2, y + .02, .1, .035, c); };
const lantern = (P, x, y) => { box2(P, x - .01, y, .02, .26, '#3a1c10'); shape(P, g => g.arc(x, y - .02, .085, 0, TAU), '#ffd06a', GLOW); box(P, x - .09, y + .06, .18, .04, '#7a2c1c'); box(P, x - .06, y - .13, .12, .04, '#7a2c1c'); };
const pot = (P, x, y, c, bloom) => { shape(P, g => { g.moveTo(x - .13, y + .2); g.lineTo(x + .13, y + .2); g.lineTo(x + .08, y); g.lineTo(x - .08, y); }, c); box(P, x - .15, y + .2, .3, .05, mix(c, '#ffffff', .25)); for (let k = 0; k < 9; k++) { const u = x - .14 + (k % 5) * .07, v = y + .3 + (k % 3) * .07; dot(P, u, v, .065, k % 2 ? '#4f8a48' : '#3a7440'); if (k % 2 === 0) dot(P, u, v + .03, .038, bloom); } };
const urn = (P, x, y, c) => { box(P, x - .12, y, .24, .06, '#f7e6c4'); oblong(P, x, y + .24, .14, .17, c); box(P, x - .05, y + .36, .1, .12, c); box(P, x - .11, y + .47, .22, .045, mix(c, '#ffffff', .3)); box2(P, x - .13, y + .22, .26, .045, '#f2c95c'); };
function statue(P, x, y, cloak, what) {                  // a marble figure in a colored cloak, holding something of its own
  box(P, x - .17, y, .34, .1, '#cdb48e'); shape(P, g => { g.moveTo(x - .14, y + .1); g.lineTo(x - .08, y + .46); g.lineTo(x + .08, y + .46); g.lineTo(x + .14, y + .1); }, '#fbf6ea'); shape(P, g => { g.moveTo(x - .09, y + .47); g.lineTo(x + .09, y + .4); g.lineTo(x + .15, y + .12); g.lineTo(x + .02, y + .15); }, cloak); dot(P, x, y + .54, .075, '#fbf6ea'); box2(P, x - .045, y + .18, .016, .2, '#c9bca0');
  const h = x - .15, q = x + .16;
  if (what === 0) { box(P, q, y + .1, .028, .58, '#8a5a24'); shape(P, g => { g.moveTo(q - .04, y + .66); g.lineTo(q + .014, y + .78); g.lineTo(q + .07, y + .66); }, '#f2c95c', GOLD); }
  else if (what === 1) { dot(P, h, y + .32, .11, '#c23a2c'); dot(P, h, y + .32, .05, '#f2c95c', GOLD); }
  else if (what === 2) { shape(P, g => { g.arc(x, y + .59, .095, 0, Math.PI); g.arc(x, y + .59, .065, Math.PI, 0, true); }, '#4f8a3a'); box(P, q - .02, y + .3, .14, .035, '#fbf6ea'); }
  else if (what === 3) { box(P, q, y + .3, .035, .3, '#8a5a24'); dot(P, q + .017, y + .66, .07, '#ffb23a', GLOW); }
  else if (what === 4) { oblong(P, h, y + .36, .07, .11, '#e6b23f'); for (const o of [-.02, .02]) box2(P, h + o - .006, y + .27, .012, .2, '#7a4a1a'); }
  else if (what === 5) { box(P, x - .1, y + .6, .2, .05, '#c23a2c'); box(P, q - .02, y + .16, .05, .42, '#e6b23f', GOLD); }
  else { box(P, x + .08, y + .4, .2, .035, '#fbf6ea'); dot(P, x + .3, y + .45, .05, '#f2c95c', GOLD); }
}
const stall = (P, x, y, a, b) => { for (let i = 0; i < 6; i++) { const u = x - .39 + i * .13, c = i % 2 ? '#fdf1d8' : a; shape(P, g => { g.moveTo(x - .27 + i * .09, y + .72); g.lineTo(x - .27 + (i + 1) * .09, y + .72); g.lineTo(u + .13, y + .48); g.lineTo(u, y + .48); }, c); dot(P, u + .065, y + .48, .065, c); } box(P, x - .34, y + .2, .68, .07, '#8a5426'); for (const o of [-.3, .26]) box(P, x + o, y, .05, .2, '#6d3f1c'); for (let k = 0; k < 11; k++) dot(P, x - .27 + k * .054, y + .31 + (k % 2) * .05, .05, k % 4 ? b : mix(b, '#ffffff', .3)); };

// storey one: awnings and market stalls under every other arch
const ground = P => {
  stones(P, 0, P.H, trav[0], .42, .2, '#7a40202c'); const n = 20, w = P.W / n, top = P.H - .22, red = ['#c8382c', '#2f7a6a', '#d0692a', '#8a3560', '#2f5f9a'];
  box(P, 0, 0, P.W, .13, '#b98a62'); each(P, n * 3, x => box2t(P, x, 0, .016, .13, '#5a2a1650'));
  each(P, n, (x, i) => { vault(P, x, .13, .52, .72); const c = red[i % 5];
    [() => stall(P, x, .13, c, '#f08a2a'), () => { pot(P, x, .13, '#b85a34', '#ffd04d'); lantern(P, x, .62); }, () => stall(P, x, .13, c, '#8fb83a'), () => { urn(P, x - .06, .13, '#c2683a'); cat(P, x + .1, .13, '#3c2a22'); },
      () => stall(P, x, .13, c, '#c8382c'), () => { lantern(P, x, .6); box(P, x - .2, .13, .4, .24, '#a06a34'); for (let k = 0; k < 3; k++) box2(P, x - .2, .17 + k * .08, .4, .02, '#6d3f1c'); dot(P, x - .08, .43, .09, '#d9a254'); dot(P, x + .09, .42, .08, '#e2b466'); }, () => stall(P, x, .13, c, '#8a4a9a'), () => { pot(P, x, .13, '#3f6f9a', '#f07aa0'); }][(i + 3) % 8](); }, .5);
  for (let i = 0; i <= n; i++) column(P, i * w, .13, top);
  cornice(P, top, '#c8624a');
};
// storey two: a different figure in every arch
const statues = P => {
  stones(P, 0, P.H, trav[1], .4, .2, '#7a302830'); const n = 20, w = P.W / n, top = P.H - .22, cl = ['#c23a2c', '#2b5fb4', '#1f8a58', '#7b3f98', '#e0912a', '#1a8a96', '#d14a70'];
  box(P, 0, 0, P.W, .17, '#f3d2ae'); each(P, n, (x, i) => { box(P, x - .28, .025, .56, .11, mix(cl[i % 7], '#ffffff', .25)); for (let k = -2; k < 3; k++) box2(P, x + k * .11 - .025, .025, .05, .11, '#fbeac6'); });
  each(P, n, (x, i) => { vault(P, x, .17, .53, .72);
    if (i === 3) urn(P, x, .19, '#2b6f9a'); else if (i === 8) { urn(P, x - .05, .19, '#c2683a'); ivy(P, x + .12, .17, .36, .6, 26); } else if (i === 13) { box(P, x - .1, .19, .2, .12, '#f7e6c4'); oblong(P, x, .5, .09, .15, '#e6b23f'); dot(P, x + .03, .68, .07, '#e6b23f', GOLD); for (const s of [-1, 1]) shape(P, g => { g.moveTo(x, .56); g.lineTo(x + s * .25, .7); g.lineTo(x + s * .18, .46); }, '#e6b23f', GOLD); } else if (i === 17) { pot(P, x, .19, '#c2683a', '#ff6a8a'); cat(P, x + .08, .42, '#e8943a'); } else statue(P, x, .19, cl[i % 7], (i * 3 + (i > 9 ? 1 : 0)) % 7); });
  for (let i = 0; i <= n; i++) column(P, i * w, .15, top, .14);
  cornice(P, top, '#3f8a86');
};
// the two top storeys are thick broken walls: n bays outside, and a rough inner face you see from the front
function walls(c, y0, y1, drop, outer, inner) {
  return P => {
    const u = t => t * P.W, wOut = u(c.out);
    P.c.save(); P.c.beginPath(); P.c.rect(0, -.1, wOut, P.H + .2); P.c.clip(); outer(P, wOut); P.c.restore();
    inner(P, u(c.in0), u(c.in1) - u(c.in0));
    for (const [a, b] of [[c.out, c.in0], [c.in1, 1]]) { box(P, u(a), 0, u(b - a), P.H, '#b0704a'); for (let y = 0, j = 0; y < P.H; y += .17, j++) box(P, u(a) + .02 + (j % 2) * .04, y + .015, u(b - a) - .06, .14, ['#d79a68', '#c4825a', '#e2b07c'][j % 3]); }
  };
}
const brickwork = (P, x0, w, cols) => { box(P, x0, 0, w, P.H, '#8a4a30'); for (let y = 0, j = 0; y < P.H; y += .14, j++) for (let x = (j % 2) * .17; x < w - .05; x += .34) box(P, x0 + x + .012, y + .012, Math.min(.316, w - x), .116, cols[Math.floor(P.R() * cols.length)]); };
const garlands = walls(third, Y2, Y3, drop3, (P, W) => {
  stones(P, 0, P.H, trav[2], .4, .2, '#8a5a2830'); const n = 12, w = W / n, top = P.H - .22, cl = ['#b8323f', '#2b5fb4', '#1f7a4d', '#7b3f98', '#d08a20'];
  box(P, 0, 0, W, .16, '#f0c9a0'); each(P, Math.round(P.W / .22), x => box2t(P, x, .04, .09, .08, '#a0583850'));
  for (let i = 0; i < n; i++) { const x = (i + .5) * w, col = cl[i % 5], leafy = i % 2 === 0; vault(P, x, .16, .48, .7);
    if (leafy) { for (let k = 0; k <= 16; k++) { const t = k / 16, gx = x - .3 + t * .6, gy = .74 - Math.sin(t * Math.PI) * .2; dot(P, gx, gy, .055 + Math.sin(t * Math.PI) * .025, k % 2 ? '#4f9a46' : '#357a3c'); if (k % 4 === 2) dot(P, gx, gy, .035, ['#ffd04d', '#ff7a94', '#ffffff'][i % 3]); } for (const s of [-1, 1]) box(P, x + s * .3 - .025, .5, .05, .26, col); [() => cat(P, x, .17, '#e8943a'), () => urn(P, x, .17, '#b8583a'), () => lantern(P, x, .4), () => pot(P, x, .17, '#3f6f9a', '#ffd04d'), () => urn(P, x, .17, '#4f7a9a'), () => cat(P, x, .17, '#f4ece0')][i / 2 % 6](); }
    else { box(P, x - .23, .72, .46, .045, '#e6b23f', GOLD); shape(P, g => { g.moveTo(x - .19, .73); g.lineTo(x + .19, .73); g.lineTo(x + .19, .2); g.lineTo(x, .33); g.lineTo(x - .19, .2); }, col); box2(P, x - .19, .66, .38, .035, '#f2c95c'); mark(P, x, .5, .12, ['sun', 'star', 'moon', 'crown', 'flower', 'heart'][(i - 1) / 2 % 6], '#ffe2a0', null); } }
  for (let i = 0; i <= n; i++) column(P, i * w, .16, top, .13);
  cornice(P, top, '#b86a9a');
}, (P, x0, w) => {                                       // inside: rose brick, with doorways and hanging cloths
  brickwork(P, x0, w, ['#d8857a', '#c97268', '#e49a8a', '#bd6660']); const n = 11; for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * w / n; vault(P, x, .08, .42, .66); if (i % 3 === 0) lantern(P, x, .42); else if (i % 3 === 1) pot(P, x, .08, '#3f6f9a', '#ffd04d'); else { box(P, x - .22, .7, .44, .05, '#e6b23f', GOLD); shape(P, g => { g.moveTo(x - .18, .71); g.lineTo(x + .18, .71); g.lineTo(x + .13, .2); g.lineTo(x, .32); g.lineTo(x - .13, .2); }, ['#2b5fb4', '#1f7a4d', '#7b3f98', '#d08a20'][(i >> 1) % 4]); mark(P, x, .5, .1, 'star', '#ffe2a0', null); } } box(P, x0, P.H - .14, w, .14, '#f7e4bf');
});
const windows = walls(attic, Y3, Y4, drop4, (P, W) => {
  stones(P, 0, P.H, trav[3], .46, .24, '#7a40102c'); const n = 9, w = W / n;
  box(P, 0, 0, W, .14, '#f7e4bf'); box2t(P, 0, .14, W, .03, '#7a402070');
  for (let i = 0; i < n; i++) { const x = (i + .5) * w;
    if (i % 2 === 0) { box(P, x - .22, .3, .44, .4, '#fbeac6'); box(P, x - .15, .36, .3, .3, '#4a2016', GLOW); box2(P, x - .013, .36, .026, .3, '#e9c48c'); box2(P, x - .15, .5, .3, .025, '#e9c48c'); box(P, x - .25, .26, .5, .06, '#c8624a'); if (i % 4 === 0) for (let k = 0; k < 8; k++) { dot(P, x - .18 + k * .052, .35, .045, '#4f8a48'); dot(P, x - .18 + k * .052, .38 + (k % 2) * .03, .03, ['#ff5a6a', '#ffd04d'][(i / 4) % 2]); } }
    else { const col = ['#b8323f', '#2b5fb4', '#1f7a4d', '#7b3f98'][(i - 1) / 2]; dot(P, x, .5, .27, '#f2c95c', GOLD); dot(P, x, .5, .21, col); mark(P, x, .5, .17, ['star', 'sun', 'moon', 'flower'][(i - 1) / 2]); }
    for (const o of [-.22, .22]) { box(P, x + o - .065, .78, .13, .1, '#fdf0d2'); box2t(P, x + o - .065, .75, .13, .035, '#6a301880'); box(P, x + o - .02, .84, .04, .5, '#6d3a1c'); } }
  for (let i = 0; i <= n; i++) column(P, i * w, .17, P.H - .2, .12);
  cornice(P, P.H - .2, '#2f6f9a');
}, (P, x0, w) => {                                       // inside: golden stone hung with wisteria, and birds on the ledge
  brickwork(P, x0, w, ['#e8b860', '#dca850', '#f2c878', '#d09a48']); const n = 9; for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * w / n; if (i % 2) { box(P, x - .2, .3, .4, .46, '#f7e4bf'); box(P, x - .13, .35, .26, .36, '#4a2016', GLOW); box(P, x - .24, .24, .48, .07, '#c8624a'); } else for (let k = 0; k < 54; k++) { const v = P.R(), u = x + (P.R() - .5) * .75 * (.3 + v), y = .25 + v * .75; dot(P, u, y, .045, k % 3 ? ['#9a6ad0', '#b88ae6', '#7a4ab8'][k % 9 % 3] : '#4f8a48'); } if (i % 4 === 1) { const u = x + .05; oblong(P, u, .84, .1, .06, '#fbf6ea'); dot(P, u + .09, .9, .042, '#fbf6ea'); box2(P, u + .12, .89, .06, .022, '#e8902a'); } } box(P, x0, 0, w, .12, '#f7e4bf');
});

// seats: rows of steps with a crowd on cushions, cut into wedges of color by the stairs
function crowd(P, y0, y1, rows, hues, stone) {
  const h = (y1 - y0) / rows, W = P.W; for (let j = 0; j < rows; j++) { const y = y0 + j * h; box(P, 0, y, W, h, stone[j % stone.length]); box2t(P, 0, y, W, .03, '#5a2a1670'); box2t(P, 0, y + h - .025, W, .025, '#fff6e0a0');
    for (let x = .08 + (j % 2) * .09; x < W - .08; x += .19) { const s = Math.floor(x / W * hues.length) % hues.length, c = hues[s]; if (P.R() < .14) continue; box(P, x - .075, y + .03, .15, h * .28, c); if (P.R() < .7) { oblong(P, x, y + h * .46, .055, h * .2, P.R() < .5 ? '#fbf4e4' : mix(c, '#ffffff', .45)); dot(P, x, y + h * .7, .045, ['#e8b48a', '#c98a60', '#f2c6a0', '#8a5a3a'][Math.floor(P.R() * 4)]); } } }
  for (let i = 0; i < hues.length; i++) { const x = i * W / hues.length; for (const o of [x, x + W]) { box(P, o - .17, y0, .34, y1 - y0, '#f6e2bc'); for (let y = y0; y < y1; y += .13) box2t(P, o - .17, y, .34, .03, '#8a4a2870'); box(P, o - .2, y0, .045, y1 - y0, mix(hues[i], '#000000', .15)); box(P, o + .155, y0, .045, y1 - y0, mix(hues[i], '#000000', .15)); } }
}
const upperSeats = P => { crowd(P, 0, P.H, 4, ['#c8382c', '#2f7a9a', '#e0a020', '#4f8a3a', '#8a3f8a', '#d2602c', '#2f5fb4', '#c2487a'], ['#e9b98a', '#dfa878']); box(P, 0, 0, P.W, .1, '#f7e4bf'); each(P, 40, (x, i) => dot(P, x, .05, .03, ['#c8382c', '#2f7a9a'][i % 2])); };
const ringSeats = P => {                                 // v = 0 is the upper edge; the wall round the sand is at the far end
  const wall = .56, y = P.H - wall; crowd(P, 0, y, 3, ['#7b3f98', '#b8323f', '#1f7a6a', '#c27a18', '#35549a', '#a83a62'], ['#f6ead2', '#ecdcc0']);
  box(P, 0, y, P.W, wall, '#a8442e'); box(P, 0, y, P.W, .1, '#f7e4bf'); box(P, 0, P.H - .07, P.W, .07, '#e6c084');
  each(P, 14, (x, i) => { const k = i % 4, m = y + .3; if (k === 0) { arch(P, x, y + .1, .34, .38, '#f7e4bf'); arch(P, x, y + .1, .26, .34, '#3a1c10', GLOW); for (let j = -1; j < 2; j++) box2(P, x + j * .08 - .01, y + .1, .02, .3, '#c9a058'); } else if (k === 1) { dot(P, x, m, .17, '#f2c95c', GOLD); dot(P, x, m, .12, '#1f6a5a'); mark(P, x, m, .1, ['star', 'sun', 'moon'][i % 3]); } else if (k === 2) { for (let j = 0; j < 10; j++) { const t = j / 9; dot(P, x - .28 + t * .56, m + .07 - Math.sin(t * Math.PI) * .13, .05, j % 2 ? '#5a9a46' : '#3c7a3c'); } dot(P, x, m - .06, .05, '#ffd04d'); } else { dot(P, x, m, .14, '#e8a83c'); dot(P, x, m, .085, '#f6cf80'); for (const s of [-.04, .04]) dot(P, x + s, m - .02, .018, '#3a1c10'); box2(P, x - .02, m + .025, .04, .02, '#3a1c10'); } });
};
// the little triumphal arch out front
const AW = .82, AD = .32, gate = P => {
  stones(P, 0, P.H, ['#f0d4a8', '#e8c898', '#f6e0ba'], .24, .15, '#8a5a2830'); const k = P.W / (4 * (AW + AD)), front = 2 * AW * k, side = (AW + AD) * k;
  for (const o of [0, P.W]) { for (const [dx, w, h] of [[0, .46, .82], [-.54, .26, .56], [.54, .26, .56]]) { arch(P, o + dx, .06, w + .1, h + .07, '#fbeac6'); arch(P, o + dx, .06, w, h, '#3a1810', GLOW); arch(P, o + dx, .06, w * .7, h * .82, '#8a4a28', null); } for (const x of [-.75, -.33, .33, .75]) column(P, o + x, .06, 1.02, .09); for (const x of [-.54, .54]) { dot(P, o + x, .8, .12, '#2b6f9a'); mark(P, o + x, .8, .08, 'dot'); } }
  for (const [o, c, m] of [[P.W / 2, '#8a3560', 'crown'], [side, '#1f7a4d', 'sun'], [P.W - side, '#2b5fb4', 'star']]) { box(P, o - .22, .2, .44, .76, '#c8624a'); mark(P, o, .72, .16, m, '#ffe2a0', null); box(P, o - .12, .26, .24, .3, c); }
  box(P, 0, 1.06, P.W, .08, '#f9e8c6'); box2t(P, 0, 1.04, P.W, .025, '#7a402080'); box(P, 0, 1.18, P.W, P.H - 1.18, '#d99a6a'); for (const o of [0, P.W / 2, P.W]) { box(P, o - .5, 1.22, 1, P.H - 1.3, '#fbeac6'); for (let i = 0; i < 6; i++) box2(P, o - .4 + i * .14, 1.3, .08, .05, '#8a5a30'); box2(P, o - .4, 1.42, .8, .03, '#8a5a30'); } box(P, 0, P.H - .07, P.W, .07, '#fbeac6');
};

// ---- things that are not pieces --------------------------------------------
const strip = (pts, col, double = true) => { const P = [], I = []; pts.forEach(([a, b], i) => { P.push(...a, ...b); if (i) { const q = i * 2; I.push(q - 2, q - 1, q + 1, q - 2, q + 1, q); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: .9, side: double ? THREE.DoubleSide : THREE.FrontSide })); m.receiveShadow = true; return m; };
const lid = (c, y0, y1, drop, col) => strip(Array.from({ length: 121 }, (_, i) => { const a = c.a0 + (c.a1 - c.a0) * i / 120, y = y1 - drop(a) - .012, [x, z] = pt(a, .015), [u, v] = pt(a, TH - .015); return [[x, y, z], [u, y, v]]; }), col);
function arena() {                                       // sand, and the walls of the rooms that once lay under the floor
  const G = new THREE.Group(), sx = RX * .53, sz = RZ * .53, disc = put(new THREE.CylinderGeometry(1, 1, .06, 72), plain(0xe6c383, .98), 0, .13, 0); disc.scale.set(sx, 1, sz); G.add(disc);
  const wall = (x, z, w, d) => G.add(put(new THREE.BoxGeometry(w, .2, d), plain(0xa8603c, .95), x, .24, z));
  for (const z of [-.72, -.36, .36, .72]) { const w = sx * 2 * Math.sqrt(1 - (z / sz) ** 2) - .5; wall(0, z, w, .06); }
  for (const x of [-1.15, -.75, -.38, .38, .75, 1.15]) for (const z of [-.54, .54]) wall(x, z, .06, .36);
  const deck = put(new THREE.BoxGeometry(2.7, .07, .42), plain(0xa9713e, .9), 0, .36, 0); G.add(deck); for (let i = 0; i < 12; i++) G.add(put(new THREE.BoxGeometry(.025, .08, .42), plain(0x7a4b28), -1.2 + i * .22, .362, 0)); return G;
}
const umbrella = (G, x, z, s) => { const t = put(new THREE.CylinderGeometry(.05 * s, .09 * s, 1.5 * s, 8), plain(0x7a4a2c), x, .75 * s, z); t.rotation.z = .07; G.add(t); for (const [a, b, c, r] of [[0, 1.6, 0, .62], [.4, 1.52, .15, .4], [-.42, 1.5, -.05, .42], [.05, 1.52, -.38, .38], [-.05, 1.54, .38, .38]]) G.add(lump(r * s, r * s * .42, r * s, b > 1.55 ? 0x4d7c42 : 0x3f6e3c, a * 7 + x, x + a * s - .06, b * s, z + c * s)); };

export default {
  id: 'colosseum', name: 'The Colosseum', where: 'Rome, about 80 AD', wide: 9.4, tall: 6.2, base: 5.3, open: { wide: 10.2, tall: 8.6 }, sizes: [60, 104, 172], level: 'Bigger', cover: { bg: '#7fb0b8', yaw: -.85, pitch: -.3, zoom: 1.03, y: .42 },
  groups: ['The market arches', 'The statue arches', 'The garland arches', 'The top windows', 'The upper seats', 'The ringside seats', 'The little arch'],
  spread: g => [[0, 0, 0], [0, 0, 0], [0, .9, 0], [0, 1.8, 0], [0, 0, 0], [0, 0, 0], [.55, 0, .7]][g], order: g => [0, 3, 4, 5, 2, 1, 6][g],
  parts: [
    { group: 0, cross: oval, prof: [[1.022, 0], [1.022, .08], [1, .09], [1, .94], [1.03, .96], [1.03, Y1]], minC: 8, minR: 1, turn: .025, paint: ground },
    { group: 1, cross: oval, prof: [[1, Y1], [1, 2.0], [1.03, 2.02], [1.03, Y2]], minC: 8, minR: 1, turn: .075, paint: statues },
    { group: 2, cross: third, prof: [[1, Y2], [1, Y3]], minC: 8, minR: 1, lift: (t, s) => -drop3(third.ang(t)) * s, paint: garlands },
    { group: 3, cross: attic, prof: [[1, Y3], [1, Y4]], minC: 6, minR: 1, lift: (t, s) => -drop4(attic.ang(t)) * s, tip: [0, Y4 - .02, -RZ + TH / 2], size: 1, paint: windows },
    { group: 4, cross: oval, prof: [[.95, 2.08], [.74, 1.3]], minC: 7, minR: 1, turn: .06, paint: upperSeats },
    { group: 5, cross: oval, prof: [[.74, 1.3], [.56, .74], [.535, .72], [.535, .14]], minC: 6, minR: 1, turn: .11, paint: ringSeats },
    { group: 6, cross: rect(AW, AD, .04), prof: [[1, 1, .06], [1, 1, 1.66]], at: [2.75, 3.5], rot: .5, minC: 4, minR: 1, paint: gate }],
  decor() {
    const G = new THREE.Group(), disc = (r, h, c, y, sx = 1, sz = 1) => { const m = put(new THREE.CylinderGeometry(r, r + .04, h, 80), plain(c, .95), 0, y, 0); m.scale.set(sx, 1, sz); G.add(m); return m; };
    disc(5.2, .08, 0x87a15a, -.02); disc(1, .08, 0xcfa878, .012, RX + .75, RZ + .75); disc(1, .08, 0xe2c496, .03, RX + .2, RZ + .2);
    for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, s = put(new THREE.BoxGeometry(.3, .03, .2), plain([0xb98e66, 0xdcbc90, 0xa87a58][i % 3], .95), (RX + .48) * Math.sin(a), .065, (RZ + .48) * Math.cos(a)); s.rotation.y = a + (i % 3) * .2; G.add(s); }
    G.add(arena());
    // the walk on top of the second ring, and the broken tops of the walls
    const walk = strip(Array.from({ length: 121 }, (_, i) => { const a = i / 120 * TAU, [x, z] = pt(a), p = [x * 1.02, Y2 - .012, z * 1.02], q = [x * .95, Y2 - .05, z * .95]; return [p, q]; }), 0xd7a878); walk.userData.g = 1; G.add(walk);
    const a = lid(third, Y2, Y3, drop3, 0xc98a5e); a.userData.g = 2; G.add(a); const b = lid(attic, Y3, Y4, drop4, 0xd9a266); b.userData.g = 3; G.add(b);
    const top = put(new THREE.BoxGeometry(AW * 2 + .08, .09, AD * 2 + .08), plain(0xf3dcb0, .9), 2.75, 1.66, 3.5); top.rotation.y = .5; top.userData.g = 6; G.add(top);
    umbrella(G, -4.75, .2, .95); umbrella(G, -3.9, -2.7, .95); umbrella(G, 4.45, -1.6, 1.05); umbrella(G, -3.5, 3.55, .55);
    for (const [x, z, s] of [[4.6, .4, .85], [4.2, -2.8, 1], [3.3, -3.5, .75], [-4.8, -.5, .9], [-1.6, -4.4, .8], [1.3, -4.5, 1]]) tree(G, x, z, .02, s, 0x35663c, 0x5a4030, true);
    for (const [x, z, r] of [[-2.3, 4.1, .32], [-1.7, 4.35, .24], [1.0, -4.0, .4], [-4.4, -1.6, .34], [4.3, 1.6, .3], [-4.1, 2.6, .28]]) G.add(lump(r, r * .7, r, 0x5f8a44, x * 5, x, .1, z));
    for (const [x, z, h] of [[-.9, 4.25, .7], [-.45, 4.4, .34]]) { G.add(put(new THREE.CylinderGeometry(.11, .12, h, 14), plain(0xf0d8ae, .9), x, h / 2 + .03, z), put(new THREE.BoxGeometry(.3, .08, .3), plain(0xe6c898, .9), x, h + .06, z)); } const d = put(new THREE.CylinderGeometry(.11, .11, .5, 14), plain(0xe9cfa2, .9), -1.45, .14, 3.9); d.rotation.set(0, .5, Math.PI / 2); G.add(d);
    const w = pool(.42, .7, 4.35, .09, 0x2b86a8); G.add(w); const rim = put(new THREE.TorusGeometry(.44, .07, 8, 36), plain(0xf0dcb4, .8), .7, .17, 4.35); rim.rotation.x = Math.PI / 2; G.add(rim); G.add(put(new THREE.CylinderGeometry(.06, .09, .4, 10), plain(0xf0dcb4), .7, .3, 4.35), put(new THREE.SphereGeometry(.09, 12, 10), plain(0xf0dcb4), .7, .55, 4.35));
    return G;
  },
  topper: s => {                                          // the eagle standard, with a red banner
    const G = new THREE.Group(), m = gold(), red = new THREE.MeshStandardMaterial({ color: 0xb52b2b, roughness: .8 });
    G.add(put(new THREE.CylinderGeometry(.03 * s, .045 * s, 1.35 * s, 10), m, 0, .65 * s, 0), put(new THREE.BoxGeometry(.6 * s, .05 * s, .05 * s), m, 0, 1.08 * s, 0), put(new THREE.BoxGeometry(.48 * s, .52 * s, .03 * s), red, 0, .8 * s, .045 * s), put(new THREE.TorusGeometry(.13 * s, .025 * s, 8, 24), m, 0, .82 * s, .07 * s), put(new THREE.SphereGeometry(.09 * s, 14, 10), m, 0, 1.4 * s, 0));
    for (const x of [-1, 1]) { const w = put(new THREE.ConeGeometry(.075 * s, .4 * s, 4), m, x * .2 * s, 1.5 * s, 0); w.rotation.z = -x * 1.05; w.scale.z = .4; G.add(w); } G.add(put(new THREE.SphereGeometry(.055 * s, 10, 8), m, 0, 1.53 * s, .02 * s)); return G;
  },
  night: 'magic'
};
