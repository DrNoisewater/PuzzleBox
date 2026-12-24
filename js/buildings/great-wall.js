import * as THREE from 'three';
import { arch, banner, box, box2, box2t, each, flowers, GLOW, GOLD, gold, ivy, lump, mark, plain, put, rect, ring, shape, TAU, tiles } from '../paint.js';

// ---- The Great Wall of China, walked through the four seasons --------------------
// Four watchtowers climb a ridge, joined by three stretches of wall. Each tower is a season and each wall changes from one season into the next.
const HW = .78, TH = 2.35, WD = .3, WH = 1.02;
const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), lerp = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const seasons = [
  { name: 'The blossom tower', brick: ['#d99c8c', '#c98476', '#eab8a4'], trim: '#fbe9e2', leaf: ['#8cc265', '#a9d37c', '#72ad55'], bloom: ['#f7a8c4', '#ffd3e2', '#ee7fa8'], flag: '#d8577f', crest: 'flower', ground: '#86b95c' },
  { name: 'The summer tower', brick: ['#c7a566', '#b38f50', '#d9bd82'], trim: '#f3e6c2', leaf: ['#2f7a42', '#3f9150', '#1f6238'], bloom: ['#ffd23f', '#ffffff', '#8a5bd0'], flag: '#1f7a52', crest: 'sun', ground: '#4f9346' },
  { name: 'The maple tower', brick: ['#b0552f', '#933e22', '#cb7340'], trim: '#f2d3a0', leaf: ['#d23b22', '#f08a1f', '#f4b92c'], bloom: ['#d23b22', '#f4b92c', '#a8281c'], flag: '#a8281c', crest: 'moon', ground: '#b99a45' },
  { name: 'The snow tower', brick: ['#7688ad', '#5f7099', '#90a1c2'], trim: '#e8eefb', leaf: ['#2d5a58', '#3a6f6b', '#24494a'], bloom: ['#ffffff', '#dbe8ff', '#c4d8fa'], flag: '#c22b2b', crest: 'star', ground: '#dfe7f2' }];
const towers = [{ x: -2.55, z: 2.3, b: .5 }, { x: 2.5, z: 1.2, b: 1.25, hut: ['#1f8a6a', '#27a57e', '#156a55'] }, { x: -2.05, z: -.8, b: 2.15 }, { x: 1.55, z: -2.15, b: 3.15, hut: ['#31558f', '#4470b4', '#22406e'] }];

// ---- the path each wall follows: it curves and climbs from its left tower to its right one
const paths = [[0, 1, .45], [2, 1, -.4], [2, 3, .45]].map(([a, b, bulge]) => {
  const A = towers[a], B = towers[b], dx = B.x - A.x, dz = B.z - A.z, D = Math.hypot(dx, dz), x0 = A.x + dx / D * .6, z0 = A.z + dz / D * .6, ex = dx - dx / D * 1.2, ez = dz - dz / D * 1.2, L = D - 1.2, nx = -dz / D, nz = dx / D;
  const at = s => [x0 + ex * s + nx * bulge * Math.sin(Math.PI * s), z0 + ez * s + nz * bulge * Math.sin(Math.PI * s)];
  const out = s => { const tx = ex + nx * bulge * Math.PI * Math.cos(Math.PI * s), tz = ez + nz * bulge * Math.PI * Math.cos(Math.PI * s), l = Math.hypot(tx, tz); return [-tz / l, tx / l]; };
  const base = s => { const t = Math.max(0, Math.min(1, s)); return A.b + (B.b - A.b) * (t * .4 + .6 * t * t * (3 - 2 * t)); };
  return { a, b, L, at, out, base, warp: (x, y, z) => { const s = x / L + .5, p = at(s), n = out(s); return [p[0] + n[0] * z, base(s) + y, p[1] + n[1] * z]; } };
});

// ---- brushes ----
const bricks = (P, colAt, y0, y1, h = .17, w = .4) => {
  box(P, 0, y0, P.W, y1 - y0, '#cdb7a0'); const n = Math.round(P.W / w), s = P.W / n;
  for (let j = 0; y0 + j * h < y1 - .02; j++) for (let i = 0; i < n; i++) { const x = i * s + (j % 2 ? s / 2 : 0), C = colAt(x % P.W), r = P.R(), col = C[r < .6 ? 0 : r < .8 ? 1 : 2], q = Math.min(h, y1 - y0 - j * h); for (const o of [0, -P.W]) { box(P, x + o + .012, y0 + j * h + .012, s - .024, q - .024, col); box2t(P, x + o + .012, y0 + j * h + q - .045, s - .024, .02, '#ffffff30'); } }
};
const blob = (P, x, y, r, col) => shape(P, g => g.arc(x, y, r, 0, TAU), col);
const spray = (P, x, y, rx, ry, cols, n, r = .045) => { for (let k = 0; k < n; k++) { const a = P.R() * TAU, q = Math.sqrt(P.R()); blob(P, x + Math.cos(a) * q * rx, y + Math.sin(a) * q * ry, r * (.6 + P.R() * .7), cols[k % cols.length]); } };
const line = (P, pts, col, w) => { const g = P.c; g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
const maple = (P, x, y, r, col, tilt = 0) => shape(P, g => { for (let k = 0; k < 10; k++) { const a = tilt + k * TAU / 10, q = k % 2 ? r * .42 : r * (k === 0 ? 1.15 : 1); k ? g.lineTo(x + Math.sin(a) * q, y + Math.cos(a) * q) : g.moveTo(x + Math.sin(a) * q, y + Math.cos(a) * q); } }, col);
const blossom = (P, x, y, r, col = '#f7a8c4') => { for (let k = 0; k < 5; k++) blob(P, x + Math.sin(k * TAU / 5) * r * .6, y + Math.cos(k * TAU / 5) * r * .6, r * .48, col); blob(P, x, y, r * .28, '#ffe27a'); };
const branch = (P, x, y, dir, len) => { const p = [[x, y], [x + dir * len * .35, y + len * .22], [x + dir * len * .65, y + len * .18], [x + dir * len, y + len * .45]]; line(P, p, '#5a3526', .055); line(P, [p[1], [p[1][0] + dir * len * .05, p[1][1] + len * .3]], '#5a3526', .03); for (let k = 0; k < 9; k++) { const q = p[1 + (k % 3)]; blossom(P, q[0] + (P.R() - .5) * .3, q[1] + (P.R() - .3) * .28, .06 + P.R() * .035, k % 3 ? '#f7a8c4' : '#ffe0ea'); } };
const lantern = (P, x, y, s = 1) => { line(P, [[x, y + .3 * s], [x, y + .46 * s]], '#3a2620', .025); shape(P, g => g.ellipse(x, y + .15 * s, .15 * s, .17 * s, 0, 0, TAU), '#d8362a', GLOW); for (const o of [-.07, 0, .07]) line(P, [[x + o * s, y + .02 * s], [x + o * 1.3 * s, y + .15 * s], [x + o * s, y + .28 * s]], '#ffb347', .014); box(P, x - .08 * s, y + .29 * s, .16 * s, .05 * s, '#f2c14b', GOLD); box(P, x - .08 * s, y - .04 * s, .16 * s, .05 * s, '#f2c14b', GOLD); line(P, [[x, y - .04 * s], [x, y - .17 * s]], '#f2c14b', .035); };
const icicles = (P, x0, x1, y) => { for (let x = x0; x < x1; x += .11) { const h = .09 + P.R() * .2; shape(P, g => { g.moveTo(x, y); g.lineTo(x + .09, y); g.lineTo(x + .045, y - h); }, '#e4f1ff'); } };
const flake = (P, x, y, r) => { for (let k = 0; k < 3; k++) { const a = k * TAU / 6; line(P, [[x - Math.sin(a) * r, y - Math.cos(a) * r], [x + Math.sin(a) * r, y + Math.cos(a) * r]], '#f6faff', .03); } };
const butterfly = (P, x, y, s, a, b) => { for (const d of [-1, 1]) { shape(P, g => g.ellipse(x + d * s * .5, y + s * .25, s * .52, s * .34, d * .5, 0, TAU), a); shape(P, g => g.ellipse(x + d * s * .38, y - s * .28, s * .34, s * .26, -d * .5, 0, TAU), b); } box2(P, x - s * .07, y - s * .5, s * .14, s, '#3a2a22'); };
const bird = (P, x, y, s, col = '#2e3a5e') => { shape(P, g => { g.moveTo(x - s, y + s * .5); g.quadraticCurveTo(x - s * .3, y + s * .45, x, y); g.quadraticCurveTo(x + s * .3, y + s * .45, x + s, y + s * .5); g.quadraticCurveTo(x + s * .35, y + s * .05, x, y - s * .28); g.quadraticCurveTo(x - s * .35, y + s * .05, x - s, y + s * .5); }, col); blob(P, x, y - s * .15, s * .13, '#d4503a'); };
const archWin = (P, cx, y, w, h, trim) => { arch(P, cx, y - .07, w + .24, h + .2, '#00000045'); arch(P, cx - .012, y - .06, w + .2, h + .17, trim); arch(P, cx, y, w, h, '#33201c', GLOW); arch(P, cx + .02, y, w * .72, h * .88, '#e8a847', null); box2(P, cx - .016, y, .032, h * .95, '#4a2a1c'); box2(P, cx - w / 2, y + h * .48, w, .03, '#4a2a1c'); box(P, cx - w / 2 - .13, y - .12, w + .26, .07, trim); };

// ---- the towers: two storeys, four different faces each ----
const tower = i => P => {
  const S = seasons[i], s = P.W / 4, mid = 1.12, top = TH - .34;
  bricks(P, () => S.brick, 0, TH);
  for (let x = 0; x < P.W - .05; x += P.W / 24) { box(P, x + .01, 0, P.W / 24 - .02, .27, ['#a2a7ad', '#8b9097', '#b4b8bb'][Math.floor(P.R() * 3)]); box2t(P, x + .01, .23, P.W / 24 - .02, .035, '#ffffff40'); }
  for (let q = 0; q < 4; q++) { const x = (q + .5) * s; box(P, x - .075, 0, .15, TH - .42, S.trim); for (let y = .1; y < TH - .5; y += .22) box2t(P, x - .075, y, .15, .03, '#00000038'); box2t(P, x + .075, 0, .04, TH - .42, '#00000038'); }
  box(P, 0, mid, P.W, .11, S.trim); box2t(P, 0, mid - .04, P.W, .04, '#00000040'); each(P, 36, x => box(P, x - .045, mid + .11, .09, .06, S.brick[1]), 0);
  for (const o of [0, P.W]) {                                                     // the front: a door, and the window that names the season
    arch(P, o, 0, .68, 1.0, S.trim); arch(P, o, 0, .52, .9, '#33201c', GLOW); arch(P, o, 0, .52, .9, ['#8a3b22', '#1f5f4a', '#6d2318', '#8f2420'][i], null); box2(P, o - .012, 0, .024, .78, '#2a1710'); for (const x of [-.09, .09]) blob(P, o + x, .4, .035, '#f2c95c'); for (let y = .14; y < .7; y += .2) for (const x of [-.18, .18]) blob(P, o + x, y, .02, '#f2c95c');
    archWin(P, o, 1.37, .42, .56, S.trim);
  }
  const R = s, B = s * 2, L = s * 3;
  if (i === 0) {
    branch(P, R - .72, .42, 1, 1.0); archWin(P, R + .1, 1.36, .34, .52, S.trim); spray(P, R - .4, .32, .3, .1, S.leaf, 40);
    banner(P, B, .95, .62, 1.0, S.flag, S.crest); flowers(P, B, .5, .9, S.bloom);
    archWin(P, L - .33, 1.36, .24, .46, S.trim); archWin(P, L + .33, 1.36, .24, .46, S.trim); bird(P, L - .25, .78, .2); bird(P, L + .28, .58, .16); bird(P, L + .1, .95, .12); spray(P, L, .34, .6, .12, S.leaf, 60);
    for (const o of [-.55, .55]) { blossom(P, o, .9, .1); blossom(P, o + P.W, .9, .1); }
  } else if (i === 1) {
    ivy(P, R - .35, .2, .75, 1.75, 130, ['#ffd23f', '#ffffff', '#8a5bd0']); archWin(P, R + .28, 1.36, .34, .52, S.trim); butterfly(P, R + .35, .7, .2, '#f59d1e', '#ffd23f');
    archWin(P, B, 1.36, .44, .56, S.trim); ring(P, B, .66, .36, .07, S.trim); blob(P, B, .66, .29, S.flag); mark(P, B, .66, .24, 'sun'); spray(P, B, .3, .7, .14, S.leaf, 70); spray(P, B, .38, .65, .14, S.bloom, 22, .04);
    banner(P, L + .25, .75, .46, 1.2, '#e0a52a', 'waves', '#1f5f4a'); ivy(P, L - .45, .2, .45, 1.0, 50); butterfly(P, L - .38, 1.6, .17, '#3fb5c9', '#ffffff'); butterfly(P, L - .2, 1.25, .11, '#e8627c', '#ffd23f');
  } else if (i === 2) {
    archWin(P, R - .25, 1.36, .34, .52, S.trim); for (let k = 0; k < 26; k++) maple(P, R + .42 + (P.R() - .5) * .5, .4 + P.R() * 1.5, .08 + P.R() * .05, S.leaf[k % 3], P.R() * 2); line(P, [[R + .62, .25], [R + .42, 1.0], [R + .55, 1.7]], '#4a2417', .045);
    for (const [x, y, c] of [[R - .4, .42, '#f08a1f'], [R - .1, .36, '#f4b92c']]) { for (const o of [-.08, .08, 0]) shape(P, g => g.ellipse(x + o, y, .11, .14, 0, 0, TAU), o ? lerp(c, '#7a2a10', .25) : c); box(P, x - .02, y + .12, .04, .08, '#4f6b2a'); }
    ring(P, B, 1.66, .4, .07, S.trim); blob(P, B, 1.66, .33, '#23305e'); mark(P, B + .03, 1.66, .26, 'moon'); for (const [x, y] of [[-.18, .14], [-.2, -.12], [.19, .17]]) mark(P, B + x, 1.66 + y, .045, 'star'); for (let k = 0; k < 16; k++) maple(P, B + (P.R() - .5) * 1.1, .34 + P.R() * .6, .09 + P.R() * .06, S.leaf[k % 3], P.R() * 3);
    banner(P, L, .82, .64, 1.15, S.flag, 'crown'); for (const o of [-.52, .5]) for (let k = 0; k < 6; k++) maple(P, L + o + (k % 2) * .06, .38 + k * .24, .1, S.leaf[(k + (o > 0)) % 3], k);
  } else {
    lantern(P, -.55, 1.45, .95); lantern(P, P.W - .55, 1.45, .95); lantern(P, .55, 1.45, .95); lantern(P, P.W + .55, 1.45, .95);
    archWin(P, R + .2, 1.36, .34, .52, S.trim); shape(P, g => { g.moveTo(R - .65, .35); g.lineTo(R - .36, 1.95); g.lineTo(R - .07, .35); }, '#2d5a58'); for (let y = .55; y < 1.8; y += .3) { const w = (1.95 - y) * .17; line(P, [[R - .36 - w, y], [R - .36, y + .14], [R - .36 + w, y]], '#f4f8ff', .07); }
    for (const [x, y, r] of [[-.45, 1.7, .17], [.42, 1.4, .13], [.05, 1.85, .11], [-.2, 1.3, .09], [.5, 1.85, .09]]) flake(P, B + x, y, r); archWin(P, B - .05, .48, .34, .5, S.trim); lantern(P, B + .48, .55, .9);
    banner(P, L, .85, .6, 1.1, S.flag, 'star'); lantern(P, L - .55, .65, .8); lantern(P, L + .55, 1.2, .8);
  }
  if (i === 3) { for (let k = 0; k < 70; k++) blob(P, P.R() * P.W, .02 + P.R() * .12, .07 + P.R() * .05, '#eef4ff'); icicles(P, 0, P.W, mid); for (let q = 0; q < 4; q++) box(P, q * s - .24, 1.25, .48, .06, '#f8fbff'); }
  // the battlements, painted: light merlons and dark gaps over a band of brackets
  box(P, 0, top - .14, P.W, .09, S.trim); each(P, 30, x => box(P, x - .04, top - .05, .08, .07, lerp(S.brick[1], '#000000', .35))); bricks(P, () => S.brick, top + .02, TH, .15, .3);
  each(P, 20, x => { const w = P.W / 20; box(P, x - w * .2, TH - .16, w * .4, .16, '#2b1a1c'); box(P, x - w * .5 + .02, TH - .2, w * .26, .05, S.trim); box2(P, x + w * .34, top + .08, .03, .12, '#2b1a1c'); }); box(P, 0, TH - .03, P.W, .03, i === 3 ? '#ffffff' : S.trim);
  if (i === 3) { for (let x = 0; x < P.W; x += .09) blob(P, x, TH - .02, .05 + P.R() * .04, '#f8fbff'); icicles(P, 0, P.W, top); }
  // the deck on top: flagstones with the season lying on them
  for (let y = TH, j = 0; y < P.H; y += .2, j++) { const n = 26 - j * 2; for (let k = 0; k < n; k++) box(P, (k + (j % 2) * .5) * P.W / n + .01, y + .01, P.W / n - .02, .18, lerp(['#cbbba4', '#bca98e', '#d9cbb3'][Math.floor(P.R() * 3)], S.brick[0], .25 + (k * 4 / n | 0) * .07)); }
  for (let k = 0; k < 80; k++) { const x = P.R() * P.W, y = TH + .06 + P.R() * (P.H - TH - .1); if (i === 2) maple(P, x, y, .07, S.leaf[k % 3], k); else blob(P, x, y, i === 3 ? .09 : .045, i === 1 ? S.leaf[k % 3] : S.bloom[k % 3]); }
};

// ---- the walls: each one turns from one season into the next, and its two sides tell different stories ----
const wall = (w, from, to) => P => {
  const p = paths[w], f = P.W / (4 * (p.L / 2 + WD)), len = p.L * f, A = seasons[from], B = seasons[to];
  const where = x => { x = ((x % P.W) + P.W) % P.W; const front = x < P.W / 4 || x > P.W * .75; return Math.max(0, Math.min(1, front ? .5 + (x > P.W / 2 ? x - P.W : x) / len : .5 - (x - P.W / 2) / len)); };
  const fx = a => (a - .5) * len, bx = a => P.W / 2 - (a - .5) * len;                  // a runs 0..1 along the wall, seen from the front or the back
  const col = k => x => A.brick.map((c, j) => lerp(c, B.brick[j], where(x))), at = a => a < .5 ? A : B;
  bricks(P, col(), 0, WH + .2);
  for (let x = 0, n = Math.round(P.W / .42), s = P.W / n, i = 0; i < n; i++, x += s) { box(P, x + .012, 0, s - .024, .22, lerp(['#9ba1a8', '#858b92', '#adb0b3'][Math.floor(P.R() * 3)], at(where(x)).brick[0], .2)); box2t(P, x + .012, .18, s - .024, .03, '#ffffff45'); }
  // battlements
  for (let x = 0, n = Math.round(P.W / .42), s = P.W / n, i = 0; i < n; i++, x += s) { const S = at(where(x)); box(P, x, WH - .02, s + .01, .08, lerp(A.trim, B.trim, where(x))); box(P, x + s * .55, WH + .06, s * .38, .15, '#2b1a1c'); box(P, x + .01, WH + .17, s * .5, .05, lerp(A.trim, B.trim, where(x))); }
  // arrow slits, each with its own stone frame
  for (const side of [fx, bx]) for (const a of [.16, .39, .61, .84]) { const x = side(a), S = at(a), o = x < 0 ? P.W : 0; arch(P, x + o, .52, .22, .36, lerp(A.trim, B.trim, a)); arch(P, x + o, .55, .09, .29, '#2b1a1c', GLOW); if (x + o > P.W - .3) arch(P, x + o - P.W, .52, .22, .36, S.trim); }
  const both = (x, fn) => { fn(x); if (x < .8) fn(x + P.W); if (x > P.W - .8) fn(x - P.W); };
  // the season growing along the front, and what hangs behind
  const decorate = (S, id, a0, a1, side, back) => {
    for (let k = 0; k < 5; k++) { const a = a0 + (a1 - a0) * (k + .5) / 5; both(side(a), x => {
      if (id === 0) { if (!back) { if (k % 2) branch(P, x - .25, .3, k % 4 === 1 ? 1 : -1, .6); else spray(P, x, .27, .28, .13, S.leaf, 34); spray(P, x + .1, .24, .2, .08, S.bloom, 10, .035); } else { if (k === 1) banner(P, x, .18, .4, .68, S.flag, 'flower'); else if (k === 3) { bird(P, x, .48, .18); bird(P, x + .25, .7, .12); } else for (let j = 0; j < 5; j++) blossom(P, x + (P.R() - .5) * .5, .28 + P.R() * .55, .07); } }
      else if (id === 1) { if (!back) { if (k % 2) ivy(P, x, .05, .55, .8, 45, ['#ffd23f', '#ffffff', '#8a5bd0']); else { spray(P, x, .26, .26, .14, S.leaf, 30); for (let j = 0; j < 4; j++) blossom(P, x - .2 + j * .13, .34 + (j % 2) * .09, .055, ['#ffffff', '#ffb52e', '#9a6be0', '#ff6a5c'][(j + k) % 4]); } } else { if (k % 2 === 0) butterfly(P, x, .5 + (k % 4) * .1, .17, ['#f59d1e', '#3fb5c9', '#e8627c'][k / 2 % 3], '#fff1c2'); else banner(P, x, .18, .38, .66, k === 1 ? '#1f7a52' : '#e0a52a', k === 1 ? 'sun' : 'waves', '#f6e2a0'); } }
      else if (id === 2) { if (!back) { for (let j = 0; j < 9; j++) maple(P, x + (P.R() - .5) * .55, .24 + P.R() * P.R() * .7, .07 + P.R() * .05, S.leaf[(j + k) % 3], P.R() * 3); if (k % 2) line(P, [[x - .25, .2], [x, .55], [x + .22, .78]], '#4a2417', .035); } else { if (k === 1 || k === 4) banner(P, x, .18, .4, .68, k === 1 ? S.flag : '#d9861f', k === 1 ? 'crown' : 'moon'); else for (let j = 0; j < 4; j++) maple(P, x - .2 + j * .14, .36 + Math.sin(j * 1.8 + k) * .16 + .1, .1, S.leaf[j % 3], j * .8); } }
      else { if (!back) { if (k % 2 === 0) lantern(P, x, .46, .85); else { flake(P, x, .55, .15); flake(P, x + .22, .75, .07); } for (let j = 0; j < 9; j++) blob(P, x + (P.R() - .5) * .55, .2 + P.R() * .06, .08, '#eef4ff'); icicles(P, x - .25, x + .25, WH - .02); } else { if (k % 2) banner(P, x, .18, .4, .68, k === 1 ? '#c22b2b' : '#2f4f9a', k === 1 ? 'star' : 'moon'); else for (let j = 0; j < 4; j++) flake(P, x - .18 + j * .12, .35 + (j % 2) * .3, .09); icicles(P, x - .2, x + .2, WH - .02); } }
    }); }
  };
  for (const back of [false, true]) { const side = back ? bx : fx; decorate(A, from, 0, .5, side, back); decorate(B, to, .5, 1, side, back); }
  // end caps: a small door each
  for (const q of [.25, .75]) arch(P, P.W * q, .2, .28, .55, '#4a2a1c');
  for (let x = 0; x < P.W; x += .08) { const a = where(x), id = a < .5 ? from : to; if (id === 3) blob(P, x, WH + .22, .05 + P.R() * .035, '#f8fbff'); }
  // the walkway: flagstones, changing color along the way, strewn with the season
  const y0 = WH + .22; for (let y = y0, j = 0; y < P.H; y += .19, j++) { const n = Math.round(P.W / .36); for (let k = 0; k < n; k++) { const x = (k + (j % 2) * .5) * P.W / n, a = where(x); box(P, x + .01, y + .01, P.W / n - .02, .17, lerp(lerp(A.brick[0], B.brick[0], a), ['#e3d3b8', '#cdbb9e', '#eee2cb'][Math.floor(P.R() * 3)], .55)); } }
  for (let k = 0; k < P.W * 9; k++) { const x = P.R() * P.W, y = y0 + .05 + P.R() * (P.H - y0 - .08), a = where(x), id = P.R() < a ? to : from, S = seasons[id]; if (id === 2) maple(P, x, y, .065, S.leaf[k % 3], k); else blob(P, x, y, id === 3 ? .085 : .04, id === 1 ? S.leaf[k % 3] : S.bloom[k % 3]); }
};

// ---- the hill-top huts ----
const hutWall = i => P => {
  const S = seasons[i], s = P.W / 4; box(P, 0, 0, P.W, P.H, i === 3 ? '#a4322c' : '#c23f2c'); for (let q = 0; q <= 4; q++) box(P, (q + .5) * s - .06, 0, .12, P.H, '#6f2018');
  for (let q = 0; q <= 4; q++) { const x = q * s, k = (q % 4 + i) % 4; if (k === 0) { ring(P, x, .3, .21, .045, '#f2c95c', GOLD); shape(P, g => g.arc(x, .3, .165, 0, TAU), '#ffd98a', GLOW); box2(P, x - .012, .14, .024, .33, '#6f2018'); box2(P, x - .17, .29, .34, .024, '#6f2018'); }
    else { box(P, x - .2, .08, .4, .42, '#f2c95c', GOLD); box(P, x - .17, .11, .34, .36, k === 2 ? '#1f5f4a' : '#ffd98a', k === 2 ? undefined : GLOW); if (k === 2) mark(P, x, .29, .13, i === 3 ? 'star' : 'sun'); else for (let j = -1; j <= 1; j++) box2(P, x + j * .09 - .012, .11, .024, .36, '#6f2018'); if (k === 3) box2(P, x - .17, .28, .34, .025, '#6f2018'); } }
  box(P, 0, P.H - .12, P.W, .12, '#1f6f8a'); each(P, 16, (x, k) => blob(P, x, P.H - .06, .035, k % 2 ? '#f2c95c' : '#7fd0a8')); box(P, 0, 0, P.W, .06, '#f2e2c0');
};
const hutRoof = i => P => {
  const c = towers[i].hut; tiles(P, 0, P.W, 0, P.H, c, .17, .15); const s = P.W / 4; for (let q = 0; q <= 4; q++) { const x = (q + .5) * s; box(P, x - .05, 0, .1, P.H, '#f2c95c', GOLD); blob(P, q * s, .34, .16, lerp(c[2], '#000000', .3)); mark(P, q * s, .34, .13, ['flower', 'sun', 'moon', 'star'][(q % 4 + i) % 4]); }
  box(P, 0, 0, P.W, .09, '#f2c95c', GOLD);
  if (i === 3) { for (let x = 0; x < P.W; x += .1) { blob(P, x, P.H - .15 - P.R() * .18, .14, '#f4f8ff'); blob(P, x, .11, .045 + P.R() * .03, '#f4f8ff'); } box(P, 0, P.H - .25, P.W, .25, '#f4f8ff'); }
};

// ---- the parts ----
const deckTop = i => towers[i].hut ? .55 : .05;
const towerParts = towers.flatMap((t, i) => {
  const g = i * 2, top = t.b + TH, at = [t.x, t.z], L = [{ group: g, cross: rect(HW, HW, .05), prof: [[1.09, 1.09, t.b], [1, 1, t.b + .3], [.97, .97, top - .42], [1.09, 1.09, top - .3], [1.09, 1.09, top], [deckTop(i), deckTop(i), top + .02]], at, minC: 4, minR: 2, turn: .125, paint: tower(i), tip: [t.x, top, t.z], size: 1 }];
  if (t.hut) L.push({ group: g, cross: rect(.45, .45, .04), prof: [[1, 1, top], [1, 1, top + .6]], at, minC: 4, minR: 1, turn: .125, paint: hutWall(i) },
    { group: g, cross: rect(.72, .72, .03), prof: [[1.04, 1.04, top + .58], [.78, .78, top + .72], [.45, .45, top + .95], [.08, .08, top + 1.26]], at, minC: 4, minR: 1, turn: .125, lift: (u, s) => .2 * Math.abs((u * 4 + .5) % 1 - .5) ** 3 * 8 * Math.max(0, 1 - s * 2.2), paint: hutRoof(i), tip: [t.x, top + 1.24, t.z], size: .9 });
  return L;
});
const wallParts = paths.map((p, w) => ({ group: w * 2 + 1, cross: rect(p.L / 2, WD, .04), prof: [[1, 1.3, -.02], [1, 1, .22], [1, 1, WH], [1, 1.03, WH + .2], [1 - WD / (p.L / 2), .06, WH + .23]], warp: p.warp, minC: 7, minR: 1, turn: 0, paint: wall(w, p.a, p.b), tip: [...p.at(.5).slice(0, 1), p.base(.5), p.at(.5)[1]], size: 1 }));

// ---- the mountain: one piece of ridge travels with each part, so it stays under it when the parts stand apart ----
const noise = (x, y, z) => Math.sin(x * 3.1 + y * 1.7) * Math.cos(z * 2.7 - y * 2.3) + .5 * Math.sin(x * 7.3 + z * 5.9 + y * 4.1);
const rock = (h, season, x, y, z) => { const C = seasons[season], n = noise(x * 1.3, y * 2, z * 1.3); let c = y < h * .34 ? lerp('#4c7a45', C.ground, .25) : y < h * .72 ? lerp('#5f8c4a', C.ground, .5) : C.ground; if (n > .55 && y > .25) c = '#8f9a98'; if (n < -.75) c = lerp(c, '#1f3a2a', .3); if (season === 3 && (y > h - .75 || y > h * .55 && n > 0)) c = n > .2 ? '#f4f8ff' : '#d4deee'; return c; };
const solid = tris => { const g = new THREE.BufferGeometry(), pos = [], col = []; for (const [pts, c] of tris) { const C = new THREE.Color(c); for (const q of pts) { pos.push(...q); col.push(C.r, C.g, C.b); } } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return put(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .97, flatShading: true, side: THREE.DoubleSide }), 0, 0, 0); };
const quad = (T, a, b, c, d, col) => { for (const p of [[a, b, c], [a, c, d]]) { const m = p.reduce((s, q) => [s[0] + q[0] / 3, s[1] + q[1] / 3, s[2] + q[2] / 3], [0, 0, 0]); T.push([p, col(...m)]); } };
const mr = (t, f, a) => { const rT = 1.0, rB = 1.2 + t.b * .18; return (rB + (rT - rB) * f ** .7) * (1 + (f < .99 ? .13 * noise(Math.sin(a) * 1.4 + t.x, f * 2.2, Math.cos(a) * 1.4 + t.z) : 0)); };
const mound = (t, i) => { const T = [], N = 26, M = 7, v = (j, k) => { const a = k * TAU / N, f = j / M, r = mr(t, f, a); return [t.x + Math.sin(a) * r, t.b * f, t.z + Math.cos(a) * r]; };
  for (let j = 0; j < M; j++) for (let k = 0; k < N; k++) quad(T, v(j, k), v(j, (k + 1) % N), v(j + 1, (k + 1) % N), v(j + 1, k), (x, y, z) => rock(t.b, i, x, y, z));
  for (let k = 0; k < N; k++) T.push([[v(M, k), v(M, (k + 1) % N), [t.x, t.b, t.z]], seasons[i].ground]); return solid(T); };
const ridgeAt = (p, s, side, f) => { const q = p.at(s), n = p.out(s), h = p.base(s), r = .48 + (1 - f) ** 1.3 * (.45 + h * .27), j = f < .99 ? .1 * noise(s * 6 + side, f * 3, p.L) : 0; return [q[0] + n[0] * side * (r + j), h * f - (f > .99 ? .015 : 0), q[1] + n[1] * side * (r + j)]; };
const ridge = p => { const T = [], N = 16, M = 6, se = s => s < .5 ? p.a : p.b;
  for (let i = 0; i < N; i++) { const s0 = i / N, s1 = (i + 1) / N, col = (x, y, z) => rock(p.base((s0 + s1) / 2), se(s0 + noise(x * 2, y, z * 2) * .12), x, y, z);
    for (const d of [1, -1]) for (let j = 0; j < M; j++) quad(T, ridgeAt(p, s0, d, j / M), ridgeAt(p, s1, d, j / M), ridgeAt(p, s1, d, (j + 1) / M), ridgeAt(p, s0, d, (j + 1) / M), col);
    quad(T, ridgeAt(p, s0, 1, 1), ridgeAt(p, s1, 1, 1), ridgeAt(p, s1, -1, 1), ridgeAt(p, s0, -1, 1), col); }
  for (const s of [0, 1]) for (let j = 0; j < M; j++) quad(T, ridgeAt(p, s, 1, j / M), ridgeAt(p, s, -1, j / M), ridgeAt(p, s, -1, (j + 1) / M), ridgeAt(p, s, 1, (j + 1) / M), () => lerp('#7d8a86', seasons[se(s)].ground, j / M * .4));
  return solid(T); };
const cone = (r, h, col, x, y, z) => put(new THREE.ConeGeometry(r, h, 9), new THREE.MeshStandardMaterial({ color: col, roughness: .95, flatShading: true }), x, y + h / 2, z);
const plant = (G, i, x, y, z, s) => {                    // one little tree of the season
  G.add(put(new THREE.CylinderGeometry(.035 * s, .065 * s, .4 * s, 6), plain(0x5a3a2a), x, y + .15 * s, z));
  if (i === 3) { for (const [h, r] of [[.18, .3], [.42, .24], [.64, .17]]) { G.add(cone(r * s, .34 * s, 0x2d5a58, x, y + h * s, z)); G.add(cone(r * .62 * s, .17 * s, 0xf4f8ff, x, y + (h + .19) * s, z)); } return; }
  const cols = [['#f7a8c4', '#ffd0e0', '#ee8ab0'], ['#2f7a42', '#3f9150', '#27693a'], ['#d23b22', '#ee8420', '#f0ae28']][i], k = Math.abs(Math.round(x * 7 + z * 3)) % 3;
  G.add(lump(.27 * s, .24 * s, .27 * s, cols[k], x, x, y + .52 * s, z), lump(.18 * s, .17 * s, .18 * s, cols[(k + 1) % 3], z, x + .15 * s, y + .66 * s, z + .05 * s), lump(.16 * s, .14 * s, .16 * s, cols[(k + 2) % 3], x + z, x - .17 * s, y + .45 * s, z - .04 * s));
};
function decor() {
  const G = new THREE.Group(), group = g => { const q = new THREE.Group(); q.userData.g = g; G.add(q); return q; };
  G.add(put(new THREE.CylinderGeometry(5.15, 5.25, .1, 64), plain(0x5f8a58, .95), 0, .012, 0));
  towers.forEach((t, i) => { const q = group(i * 2); q.add(mound(t, i));
    for (let k = 0; k < 13; k++) { const a = k * 2.4 + i, f = [.06, .28, .5, .68][k % 4], r = mr(t, f, a); plant(q, i, t.x + Math.sin(a) * r * 1.0, t.b * f - .02, t.z + Math.cos(a) * r, .62 + (k % 3) * .14); }
    for (let k = 0; k < 4; k++) { const a = k * 1.9 + i * 2, r = mr(t, .1, a) + .1, s = .16 + (k % 2) * .08; q.add(lump(s, s * .7, s, i === 3 ? 0xdfe7f4 : 0x9fb0ad, k + i, t.x + Math.sin(a) * r, .08, t.z + Math.cos(a) * r)); }
  });
  paths.forEach((p, w) => { const q = group(w * 2 + 1); q.add(ridge(p));
    for (let k = 0; k < 14; k++) { const s = .2 + (k % 7) * .1, side = k < 7 ? 1 : -1, f = [.1, .42, .66, .25][(k + w) % 4], at = ridgeAt(p, s, side, f); plant(q, s + (k % 3 - 1) * .12 < .5 ? p.a : p.b, at[0], at[1] - .04, at[2], .52 + (k % 3) * .12); }
  });
  for (let k = 0; k < 9; k++) { const q = put(new THREE.CylinderGeometry(.19, .2, .05, 7), plain(k % 2 ? 0xd9ccaf : 0xc6b797, .95), -.9 + Math.sin(k * .8) * .35 - k * .02, .02, 4.7 - k * .28); if (k < 7) G.add(q); }
  for (const [x, z, i, s] of [[-4.55, .1, 0, .9], [.2, 4.2, 0, .8], [1.5, 3.7, 1, .9], [4.3, -.9, 1, 1], [-4.1, -2.3, 2, 1], [-.9, -4.4, 2, .9], [3.9, -2.6, 3, .9]]) plant(G, i, x, 0, z, s);
  for (const [x, z, s] of [[.3, 2.9, .4], [3.5, 2.8, .3], [-4.2, 2.6, .25], [4.6, .6, .35]]) G.add(lump(s, s * .55, s, 0xaebdbb, x * 3, x, .05, z));
  return G;
}

// ---- real battlements and finials, which arrive when a part is finished ----
const block = (G, m, cap, w, h, d, x, y, z, yaw, tip) => { const b = put(new THREE.BoxGeometry(w, h, d), m, x - tip[0], y + h / 2 - tip[1], z - tip[2]); b.rotation.y = yaw; G.add(b); const c = put(new THREE.BoxGeometry(w * 1.12, .045, d * 1.12), cap, x - tip[0], y + h + .02 - tip[1], z - tip[2]); c.rotation.y = yaw; G.add(c); };
function topper(s, g) {
  const G = new THREE.Group();
  if (g % 2) { const w = (g - 1) / 2, p = paths[w], tip = wallParts[w].tip, n = Math.round(p.L / .48);
    for (let k = 1; k < n - 1; k++) { const a = (k + .5) / n, q = p.at(a), o = p.out(a), S = seasons[a < .5 ? p.a : p.b]; for (const d of [1, -1]) block(G, plain(S.brick[k % 3]), plain(S.trim), .25, .18, .14, q[0] + o[0] * d * .27, p.base(a) + WH + .19, q[1] + o[1] * d * .27, -Math.atan2(o[0], -o[1]), tip); }
    return G; }
  const i = g / 2, t = towers[i], S = seasons[i];
  if (s < 1) { G.add(put(new THREE.SphereGeometry(.1, 14, 10), gold(), 0, .07, 0), put(new THREE.ConeGeometry(.045, .34, 10), gold(), 0, .3, 0)); return G; }
  const e = HW * 1.09 - .09, tip = [0, 0, 0];
  for (const [dx, dz, yaw] of [[0, 1, 0], [0, -1, 0], [1, 0, Math.PI / 2], [-1, 0, Math.PI / 2]]) for (const u of [-.56, -.19, .19, .56]) block(G, plain(S.brick[(u > 0) + 1]), plain(S.trim), .23, .2, .14, dx * e + dz * u, 0, dz * e + dx * u, yaw, tip);
  if (!t.hut) { G.add(put(new THREE.CylinderGeometry(.025, .035, 1.05, 8), plain(0x4a2a1c), 0, .52, 0), put(new THREE.SphereGeometry(.06, 10, 8), gold(), 0, 1.07, 0)); const f = put(new THREE.BoxGeometry(.52, .32, .025), plain(S.flag), .28, .84, 0), h = put(new THREE.BoxGeometry(.52, .07, .032), gold(), .28, .84, 0); G.add(f, h); }
  return G;
}

export default {
  id: 'great-wall', name: 'The Great Wall of China', where: 'The mountains north of Beijing', wide: 10.2, tall: 7.6, base: 5.3, open: { wide: 11.4, tall: 8 }, sizes: [56, 96, 160], level: 'Bigger', cover: { bg: '#93b7a0', yaw: .16, pitch: -.34, zoom: 1.04, y: .45 },
  groups: ['The blossom tower', 'The meadow wall', 'The summer tower', 'The harvest wall', 'The maple tower', 'The frosty wall', 'The snow tower'],
  spread: g => [[-.65, 0, 1.15], [0, 0, .75], [.85, 0, .65], [0, 0, 0], [-.95, 0, -.2], [0, 0, -.9], [.55, 0, -1.4]][g], order: g => g,
  parts: [...towerParts, ...wallParts],
  decor, topper, night: 'snow'
};
