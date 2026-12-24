import * as THREE from 'three';
import { arch, box, box2, box2t, each, GLOW, GOLD, gold, lump, mark, mix, plain, put, ring, round, shape, TAU } from '../paint.js';

// ---- the Temple of Heaven: the Hall of Prayer for Good Harvests ---------------------------------
// The three roofs wear their first Ming colors (blue, golden yellow, green) so each floor is easy to sort, and every side of every ring is different.
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), lerp = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const G1 = '#f2c14b', INK = '#2a1a22';

// ---- small pictures, drawn around (x, y) with size r ----
const dot = (P, x, y, r, col, mat) => shape(P, g => g.arc(x, y, r, 0, TAU), col, mat);
const oval = (P, x, y, a, b, rot, col, mat) => shape(P, g => g.ellipse(x, y, a, b, rot, 0, TAU), col, mat);
const line = (P, pts, col, w, mat) => { for (const [g, k] of [[P.c, col], [P.m, mat || '#000']]) { g.strokeStyle = k; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]); if (pts.length === 4) g.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); else for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); } };
const tri = (P, a, b, c, col, mat) => shape(P, g => { g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); }, col, mat);
function dragon(P, x, y, r, col, mat = GOLD) {
  const at = t => [x - r + 1.8 * r * t, y + Math.sin(t * TAU * 1.15 + .4) * r * .34]; const pts = Array.from({ length: 25 }, (_, i) => at(i / 24));
  for (let i = 0; i < 24; i++) line(P, [pts[i], pts[i + 1]], col, r * (.07 + .15 * Math.min(1, i / 9)), mat);
  for (let i = 3; i < 23; i += 2) { const [a, b] = pts[i]; tri(P, [a - r * .06, b + r * .07], [a + r * .01, b + r * .22], [a + r * .08, b + r * .07], col, mat); }
  for (const t of [.3, .68]) { const [a, b] = at(t); line(P, [[a, b], [a + r * .06, b - r * .3], [a + r * .2, b - r * .36]], col, r * .07, mat); for (const d of [-1, 0, 1]) line(P, [[a + r * .2, b - r * .36], [a + r * .3, b - r * .36 + d * r * .08]], col, r * .035, mat); }
  const [hx, hy] = at(1); oval(P, hx + r * .08, hy + r * .02, r * .22, r * .16, .2, col, mat); oval(P, hx + r * .26, hy - r * .03, r * .14, r * .08, 0, col, mat); for (const d of [0, 1]) line(P, [[hx + r * .02, hy + r * .1], [hx - r * .16 - d * r * .1, hy + r * .34 - d * r * .08]], col, r * .055, mat); line(P, [[hx + r * .34, hy - r * .02], [hx + r * .52, hy + r * .14], [hx + r * .42, hy + r * .28], [hx + r * .34, hy + r * .2]], col, r * .03, mat); dot(P, hx + r * .11, hy + r * .06, r * .045, '#c5283a'); line(P, [[x - r, at(0)[1]], [x - r * 1.14, at(0)[1] + r * .24]], col, r * .06, mat);
}
function phoenix(P, x, y, r, col, mat = GOLD) {
  for (const [k, c] of [[-1, '#e8627c'], [0, col], [1, '#3fb58a']]) { const end = [x - r * 1.05, y - r * .15 + k * r * .55]; line(P, [[x - r * .1, y - r * .05], [x - r * .5, y + r * .45 + k * r * .2], [x - r * .65, y - r * .55 + k * r * .5], end], col, r * .09, mat); dot(P, end[0], end[1], r * .13, col, mat); dot(P, end[0], end[1], r * .065, c); }
  oval(P, x + r * .12, y, r * .3, r * .19, .35, col, mat); for (let i = 0; i < 3; i++) line(P, [[x + r * .1, y + r * .1], [x + r * .02 - i * r * .14, y + r * .62 - i * r * .08], [x - r * .28 - i * r * .14, y + r * .78 - i * r * .14]].slice(), col, r * .09, mat);
  line(P, [[x + r * .34, y + r * .08], [x + r * .7, y + r * .22], [x + r * .4, y + r * .48], [x + r * .66, y + r * .58]], col, r * .11, mat); dot(P, x + r * .7, y + r * .59, r * .11, col, mat); tri(P, [x + r * .76, y + r * .63], [x + r * .99, y + r * .53], [x + r * .76, y + r * .54], '#e8772e', mat); for (const d of [-.1, .08, .24]) line(P, [[x + r * .68, y + r * .68], [x + r * (.55 + d), y + r * .92]], col, r * .04, mat); dot(P, x + r * .72, y + r * .62, r * .028, INK);
}
function cloud(P, x, y, r, col, core, mat) { for (const [a, b, q] of [[-.55, -.1, .34], [-.15, .18, .44], [.32, .08, .38], [.66, -.12, .26], [0, -.16, .4]]) dot(P, x + a * r, y + b * r, q * r, col, mat); for (const [a, b, q] of [[-.2, .1, .22], [.36, .02, .17]]) { line(P, Array.from({ length: 14 }, (_, i) => { const t = i / 13 * 4.6, k = q * r * (1 - i / 17); return [x + a * r + Math.cos(t) * k, y + b * r + Math.sin(t) * k]; }), core, r * .07); } line(P, [[x - r * .7, y - r * .34], [x - r * 1.05, y - r * .45], [x - r * 1.3, y - r * .28]], col, r * .09, mat); }
function crane(P, x, y, r) {
  oval(P, x, y, r * .42, r * .22, .25, '#ffffff'); for (let k = 0; k < 4; k++) line(P, [[x - r * .3, y - r * .02], [x - r * .75, y - r * .12 - k * r * .08]], INK, r * .06); tri(P, [x - r * .15, y + r * .08], [x - r * .55, y + r * .72], [x + r * .18, y + r * .12], '#f3f3ee'); line(P, [[x - r * .42, y + r * .55], [x - r * .6, y + r * .78]], INK, r * .09);
  line(P, [[x + r * .3, y + r * .06], [x + r * .72, y + r * .12], [x + r * .36, y + r * .48], [x + r * .64, y + r * .66]], '#ffffff', r * .11); line(P, [[x + r * .34, y + r * .1], [x + r * .55, y + r * .18], [x + r * .44, y + r * .4], [x + r * .52, y + r * .52]], INK, r * .045); dot(P, x + r * .66, y + r * .68, r * .1, '#ffffff'); dot(P, x + r * .66, y + r * .76, r * .055, '#d8362a'); tri(P, [x + r * .72, y + r * .72], [x + r * 1.0, y + r * .6], [x + r * .72, y + r * .63], '#d9a12b');
  for (const d of [-.05, .14]) line(P, [[x + r * d, y - r * .18], [x + r * (d - .06), y - r * .5], [x + r * (d + .05), y - r * .72]], INK, r * .045);
}
function peony(P, x, y, r, a, b) { for (const [s, c] of [[-1, 1]].concat([[1, 1]])) oval(P, x + s * r * .8, y - r * .45, r * .42, r * .18, s * .5, '#2f8a4c'); for (let k = 0; k < 6; k++) dot(P, x + Math.sin(k * TAU / 6) * r * .5, y + Math.cos(k * TAU / 6) * r * .5, r * .42, a); for (let k = 0; k < 5; k++) dot(P, x + Math.sin(k * TAU / 5 + .5) * r * .25, y + Math.cos(k * TAU / 5 + .5) * r * .25, r * .27, b); dot(P, x, y, r * .16, '#ffd94f'); }
function lotus(P, x, y, r, col, tip) { for (const k of [-2, 2, -1, 1, 0]) { const a = k * .52, cx = x + Math.sin(a) * r * .45, cy = y - r * .2 + Math.cos(a) * r * .45; oval(P, cx, cy, r * .2, r * .52, -a, col); oval(P, x + Math.sin(a) * r * .72, y - r * .2 + Math.cos(a) * r * .72, r * .07, r * .2, -a, tip); } oval(P, x, y - r * .3, r * .7, r * .15, 0, '#2f8a4c'); }
function peach(P, x, y, r) { for (const s of [-1, 1]) oval(P, x + s * r * .55, y - r * .35, r * .5, r * .2, s * .6, '#2f8a4c'); shape(P, g => { g.moveTo(x, y + r * .8); g.bezierCurveTo(x + r * .35, y + r * .55, x + r * .85, y + r * .15, x + r * .55, y - r * .35); g.bezierCurveTo(x + r * .25, y - r * .7, x - r * .25, y - r * .7, x - r * .55, y - r * .35); g.bezierCurveTo(x - r * .85, y + r * .15, x - r * .35, y + r * .55, x, y + r * .8); }, '#f59a6c'); oval(P, x + r * .14, y + r * .08, r * .24, r * .34, -.4, '#e8506a'); line(P, [[x, y + r * .7], [x - r * .08, y - r * .5]], '#c9486a', r * .05); }
function fish(P, x, y, r, col) { oval(P, x, y, r * .7, r * .38, .15, col); tri(P, [x - r * .55, y - r * .05], [x - r * 1.1, y + r * .38], [x - r * 1.05, y - r * .45], col); tri(P, [x - r * .1, y + r * .3], [x + r * .2, y + r * .66], [x + r * .35, y + r * .3], col); dot(P, x + r * .42, y + r * .08, r * .1, '#ffffff'); dot(P, x + r * .44, y + r * .08, r * .05, INK); for (const d of [-.15, .1]) line(P, [[x + d * r, y + r * .22], [x + d * r - r * .12, y], [x + d * r, y - r * .22]], '#ffffff90', r * .06); }
function lantern(P, x, y, r, col = '#d8362a') { line(P, [[x, y + r * .7], [x, y + r * 1.0]], '#5a3020', r * .07); oval(P, x, y, r * .5, r * .55, 0, col, GLOW); for (const d of [-.3, 0, .3]) oval(P, x + d * r * .35, y, r * .035, r * .48, 0, '#ffd27a'); box(P, x - r * .28, y + r * .5, r * .56, r * .16, G1, GOLD); box(P, x - r * .28, y - r * .66, r * .56, r * .16, G1, GOLD); for (const d of [-.12, 0, .12]) line(P, [[x + d * r, y - r * .66], [x + d * r * 1.5, y - r * 1.05]], G1, r * .05); }

// ---- the marble terraces: three tints, and eight carved panels round each ----
const tiers = [{ r: 3.5, stone: '#9fd3b4', deep: '#0f6a58', band: '#2f8f78', post: '#e4f3e6' }, { r: 3.02, stone: '#eeb095', deep: '#9a2a42', band: '#cc5566', post: '#fbe6d6' }, { r: 2.56, stone: '#a9bcee', deep: '#1c3a86', band: '#466abc', post: '#e6ecfc' }];
const TH = .5, Y0 = .1, inner = i => i < 2 ? tiers[i + 1].r - .05 : 1.62;
const motifs = [(P, x, y, r, c) => cloud(P, x, y, r, c, '#ffffff'), (P, x, y, r, c) => crane(P, x, y - r * .1, r * 1.05), (P, x, y, r, c) => lotus(P, x, y, r, '#f4a7bc', c), (P, x, y, r, c) => peach(P, x, y, r), (P, x, y, r, c) => phoenix(P, x, y - r * .2, r, c, '#000'), (P, x, y, r, c) => dragon(P, x, y, r, c, '#000'), (P, x, y, r, c) => fish(P, x + r * .1, y, r * .9, c), (P, x, y, r, c) => peony(P, x, y, r * .85, c, '#f8c0cc')];
const terrace = i => P => {
  const t = tiers[i], s = P.W / 8, wallH = .44; box(P, 0, 0, P.W, P.H, t.stone);
  const tints = [['#ffffff', '#d8e86a', '#4fbfb0', '#e8f4d0', '#6fc88a', '#f7e08a', '#8fd8e8', '#b9e59a'], ['#fff0e0', '#f7b040', '#e86a7a', '#ffd0a0', '#e890b8', '#f8d070', '#d87050', '#f8b8b0'], ['#ffffff', '#6fa0e8', '#a890e8', '#c8e0ff', '#5fc0e0', '#d0c0f8', '#8090d8', '#e8f0ff']][i];
  each(P, 8, (x, q) => { const tone = lerp(t.stone, tints[q % 8], .5); box(P, x - s / 2, 0, s, P.H, tone); }, .5);
  for (let q = 0; q <= 8; q++) {
    const x = (q % 8 + .5) * s, k = (q % 8 + i * 3) % 8; if (q === 8) continue;
    box(P, x - s * .4, .05, s * .8, .26, lerp(t.stone, '#ffffff', .45)); box2t(P, x - s * .4, .29, s * .8, .022, '#00000040'); box2t(P, x - s * .4, .05, .022, .26, '#00000030'); motifs[k](P, x, .175, .15, t.deep);
    for (const d of [-.27, .27]) motifs[(k + (d > 0 ? 3 : 6)) % 8 === 4 ? 0 : (k + (d > 0 ? 3 : 6)) % 8](P, x + d * s, .17, .075, t.band);
  }
  for (let x = 0, n = Math.round(P.W / .33), w = P.W / n, j = 0; j < n; j++, x += w) { box(P, x + .05, .34, w - .1, .07, t.post); box2t(P, x + .08, .355, w - .16, .025, '#00000045'); box(P, x - .035, .3, .07, .16, t.post); box2t(P, x + .035, .3, .025, .16, '#00000040'); dot(P, x, .47, .033, G1, GOLD); }
  box(P, 0, .41, P.W, .045, t.post); box(P, 0, 0, P.W, .045, lerp(t.stone, t.deep, .4)); box2t(P, 0, .31, P.W, .02, '#00000030');
  // the four stairs, with a carved way up the middle
  for (let q = 0; q <= 4; q++) { const x = q * P.W / 4; box(P, x - .5, 0, 1.0, wallH + .03, lerp(t.stone, '#ffffff', .5)); for (let y = .0; y < wallH; y += .075) { box2t(P, x - .5, y, 1.0, .022, '#00000045'); box2t(P, x - .5, y + .05, 1.0, .016, '#ffffffa0'); } box(P, x - .17, 0, .34, wallH + .02, t.band); box(P, x - .135, .02, .27, wallH - .02, lerp(t.stone, t.deep, .18)); [cloud, dragon, phoenix][i](P, x, .22, i ? .15 : .13, i ? t.deep : '#ffffff', i ? '#000' : t.deep); for (const d of [-.53, .47]) box(P, x + d, 0, .06, wallH + .05, t.post); }
  // the walkway on top: ringed slabs, petals and a jewel in each section
  const y0 = .55; box(P, 0, y0 - .05, P.W, .09, t.band); each(P, 56, x => dot(P, x, y0 - .005, .028, G1, GOLD), 0);
  for (let y = y0 + .04, j = 0; y < P.H; y += .19, j++) { const n = 56 - j * 2; for (let k = 0; k < n; k++) { const x = (k + (j % 2) * .5) * P.W / n, q = Math.floor((x % P.W) / s); box2t(P, x + .012, y + .012, P.W / n - .024, .165, lerp(lerp(t.stone, tints[q % 8], .55), ['#ffffff', '#8a8278'][k % 2], .2)); } }
  each(P, 8, (x, q) => { const k = (q + i * 3 + 2) % 8; ring(P, x, y0 + .24, .17, .035, t.deep); motifs[[0, 2, 7, 3, 2, 7, 0, 3][k]](P, x, y0 + .24, .1, t.deep); mark(P, x + s * .5, y0 + .24, .1, ['flower', 'star', 'sun', 'moon', 'heart', 'dot', 'waves', 'crown'][k], t.deep, '#000'); });
  box2t(P, 0, P.H - .06, P.W, .06, '#00000030');
};

// ---- the red hall: four doors and four painted bays between gold-banded columns ----
const bracket = (P, y, h, tones, k0) => {
  box(P, 0, y, P.W, h, '#1f4f9a'); const n = 48, w = P.W / n; each(P, n, (x, i) => { const c = i % 2 ? '#2f8a62' : '#3167b8'; box(P, x - w / 2 + .01, y + .04, w - .02, h - .08, c); box(P, x - w * .3, y + h * .45, w * .6, h * .14, G1, GOLD); box(P, x - w * .15, y + h * .2, w * .3, h * .5, i % 2 ? '#bfe8cc' : '#a9c6f4'); box(P, x - w * .42, y + h * .68, w * .84, h * .12, '#f6ecd0'); }, 0);
  box(P, 0, y, P.W, .035, G1, GOLD); box(P, 0, y + h - .04, P.W, .04, G1, GOLD);
  each(P, 8, (x, q) => { const col = tones[q % tones.length]; dot(P, x, y + h / 2, h * .42, G1, GOLD); dot(P, x, y + h / 2, h * .34, col); mark(P, x, y + h / 2, h * .26, ['sun', 'flower', 'moon', 'star', 'waves', 'heart', 'crown', 'dot'][(q + k0) % 8], '#fff3c8', '#000'); });
};
const column = (P, x, H) => { box(P, x - .1, 0, .2, H, '#c2261f'); box2(P, x - .1, 0, .04, H, '#e8503a'); box2(P, x + .05, 0, .05, H, '#7e1712'); for (const y of [.08, H * .52, H - .1]) { box(P, x - .11, y, .22, .08, G1, GOLD); box2t(P, x - .11, y + .03, .22, .018, '#8a5d17'); } };
const hall = P => {
  const s = P.W / 8, wallH = 1.34; box(P, 0, 0, P.W, P.H, '#a8231c');
  for (let q = 0; q <= 8; q++) {
    const x = q * s, k = q % 8, w = s - .26;
    if (k % 2 === 0) {                                                    // a pair of lattice doors, a different weave on each side
      const d = k / 2; box(P, x - w / 2, .06, w, wallH - .12, G1, GOLD); box(P, x - w / 2 + .05, .11, w - .1, wallH - .22, '#8c1d17');
      for (const side of [-1, 1]) { const cx = x + side * (w / 4 - .01), dw = w / 2 - .09, y = .42, h = .76; box(P, cx - dw / 2, y, dw, h, '#ffd27a', GLOW); P.c.save(); P.c.beginPath(); P.c.rect(cx - dw / 2, y, dw, h); P.c.clip(); P.m.save(); P.m.beginPath(); P.m.rect(cx - dw / 2, y, dw, h); P.m.clip();
          if (d === 0) for (let a = -1.2; a < 1.2; a += .13) { line(P, [[cx + a - h / 2, y], [cx + a + h / 2, y + h]], '#9a2018', .028); line(P, [[cx + a + h / 2, y], [cx + a - h / 2, y + h]], '#9a2018', .028); }
          else if (d === 1) { for (let a = -dw / 2; a <= dw / 2; a += dw / 4) box2(P, cx + a - .014, y, .028, h, '#9a2018'); for (let b = 0; b <= h; b += h / 6) box2(P, cx - dw / 2, y + b - .014, dw, .028, '#9a2018'); }
          else if (d === 2) for (let b = .07; b < h; b += .14) for (let a = -dw / 2 + .08; a < dw / 2; a += .14) ring(P, cx + a, y + b, .085, .025, '#9a2018');
          else for (let a = -dw / 2 + .04; a < dw / 2; a += .085) { box2(P, cx + a, y, .03, h, '#9a2018'); box2(P, cx + a - .02, y + h * (.3 + Math.abs(a)), .07, .05, '#9a2018'); }
          P.c.restore(); P.m.restore(); box(P, cx - dw / 2, .16, dw, .2, '#b32b20'); ring(P, cx, .26, .075, .02, G1, GOLD); mark(P, cx, .26, .045, ['flower', 'star', 'sun', 'moon'][d]); }
      box2(P, x - .012, .11, .024, wallH - .22, INK); for (const side of [-.06, .06]) dot(P, x + side, .4, .033, G1, GOLD);
    } else {                                                              // a painted bay: cranes, peonies, bamboo and lanterns
      const d = (k - 1) / 2, bg = ['#2f6f8f', '#f7e3c0', '#cfe6b4', '#3a2a5e'][d]; box(P, x - w / 2, .2, w, wallH - .3, G1, GOLD); box(P, x - w / 2 + .05, .25, w - .1, wallH - .4, bg); const cy = .25 + (wallH - .4) / 2;
      if (d === 0) { crane(P, x - .1, cy + .02, .3); cloud(P, x + .26, cy + .24, .14, '#e8f2f6', '#2f6f8f'); cloud(P, x - .26, cy - .26, .13, '#bfe0ea', '#2f6f8f'); for (let a = -.4; a < .45; a += .16) line(P, [[x + a, .28], [x + a + .08, .34], [x + a + .16, .28]], '#dff0f4', .025); }
      else if (d === 1) { line(P, [[x - .35, .28], [x - .1, .5], [x + .05, .62], [x + .2, .82]], '#4a6a2a', .03); peony(P, x - .2, cy - .08, .19, '#e0405f', '#f793a8'); peony(P, x + .18, cy + .17, .16, '#f47aa0', '#ffd0dc'); peony(P, x + .24, cy - .24, .11, '#c9308a', '#f4a6d0'); }
      else if (d === 2) { for (const [a, lean] of [[-.3, .02], [-.06, -.04], [.22, .05]]) { line(P, [[x + a, .26], [x + a + lean, .92]], '#2f7a42', .06); for (let y = .4; y < .9; y += .17) box2(P, x + a + lean * (y - .26) - .045, y, .09, .025, '#a8d46a'); } for (let n = 0; n < 16; n++) { const a = x - .4 + (n * .377 % .8), b = .46 + (n * .229 % .44); oval(P, a, b, .09, .024, n % 2 ? .6 : -.5, n % 3 ? '#2f8a4c' : '#59a84e'); } }
      else { lantern(P, x - .22, cy + .02, .2); lantern(P, x + .2, cy + .08, .24, '#e8802a'); for (const [a, b] of [[-.38, .3], [.02, .34], [.38, -.3], [0, -.26], [-.3, -.3]]) mark(P, x + a, cy + b, .045, 'star', '#ffe9a0', GLOW); }
      box(P, x - w / 2, .07, w, .1, '#b32b20'); for (let a = -w / 2 + .1; a < w / 2; a += .2) mark(P, x + a, .12, .045, 'dot');
    }
  }
  for (let q = 0; q < 8; q++) column(P, (q + .5) * s, wallH); column(P, P.W + s / 2, wallH);
  box(P, 0, 0, P.W, .055, '#e9ddc6'); box(P, 0, wallH - .01, P.W, .06, G1, GOLD); bracket(P, wallH + .05, P.H - wallH - .05, ['#c2261f', '#1f7a4d', '#2b5fb4', '#8a3a9a'], 0);
};
// the drums under the two upper roofs
const drum = (n) => P => {
  const h = P.H; box(P, 0, 0, P.W, h, '#b3251d'); const s = P.W / 8, mid = .24;
  each(P, 8, (x, q) => { const k = (q + n * 3) % 8; box(P, x - s * .36, .04, s * .72, mid - .05, '#7e1712', '#000'); for (let a = -.3; a <= .3; a += .12) box(P, x + a * s - .018, .06, .036, mid - .09, '#ffd27a', GLOW); box2(P, x - s * .34, .12, s * .68, .02, '#7e1712'); column(P, x + s / 2, mid); });
  box(P, 0, mid, P.W, .045, G1, GOLD); bracket(P, mid + .045, h - mid - .045, n === 1 ? ['#1f7a4d', '#c2261f', '#8a3a9a', '#2b5fb4'] : ['#2b5fb4', '#8a3a9a', '#c2261f', '#1f7a4d'], n * 3);
  if (n === 1) for (const o of [0, P.W]) { box(P, o - .26, .03, .52, h - .06, G1, GOLD); box(P, o - .21, .07, .42, h - .14, '#1d3f8f'); mark(P, o, h * .72, .1, 'sun'); mark(P, o, h * .34, .09, 'flower'); }
};

// ---- the glazed roofs: blue on top, golden yellow in the middle, green below ----
const roofs = [
  { r: 2.7, tile: ['#1f8a52', '#2aa162', '#17734a'], tint: ['#1c7a7e', '#1f8a52', '#3f9b3a', '#14806a', '#2a7a4a', '#4a9d52', '#177a68', '#2e8f8a'], deep: '#0f4f36', disc: '#0f5a3a' },
  { r: 2.18, tile: ['#e6a921', '#f4bc34', '#cf901a'], tint: ['#e2861e', '#f0ae22', '#f6c93a', '#d9971c', '#ee9a28', '#f7d24a', '#d67f20', '#e8b62c'], deep: '#96590f', disc: '#b4541c' },
  { r: 1.78, tile: ['#234fae', '#2f62c4', '#1a3d8e'], tint: ['#3a3aa8', '#234fae', '#1f6fc4', '#2c2f8f', '#4a4ab4', '#1c5aa8', '#2a7fc0', '#35409c'], deep: '#122766', disc: '#14296e' }];
// stretch a picture sideways so it stays round where the roof is narrower than at its edge
const stretched = (P, x, sx, fn) => { for (const g of [P.c, P.m]) { g.save(); g.translate(x, 0); g.scale(sx, 1); g.translate(-x, 0); } fn(); for (const g of [P.c, P.m]) g.restore(); };
const roofPaint = (i, at) => P => {
  const R = roofs[i], n = i === 0 ? 72 : i === 1 ? 60 : 48, w = P.W / n, H = P.H; box(P, 0, 0, P.W, H, R.deep);
  each(P, 8, (x, q) => { box(P, x - P.W / 16, 0, P.W / 8, H, R.tint[q]); }, .5);
  for (let k = 0; k < n; k++) { const x = k * w, q = Math.floor(k / n * 8); for (let y = .12; y < H; y += .17) { const c = lerp(R.tint[q], R.tile[Math.floor(P.R() * 3)], .45); box(P, x + .014, y, w - .028, .16, c); box2t(P, x + .014, y, w - .028, .03, '#00000042'); box2t(P, x + w * .25, y + .04, w * .18, .1, '#ffffff30'); } box2t(P, x - .014, 0, .028, H, '#00000055'); }
  // eight golden ridge ribs
  for (let q = 0; q <= 8; q++) { const x = (q + .5) * P.W / 8; box(P, x - .055, 0, .11, H, '#f2c14b', GOLD); box2t(P, x - .055, 0, .025, H, '#8a5d17'); for (let y = .25; y < H - .1; y += .2) dot(P, x + .006, y, .04, '#c98d22', GOLD); box2(P, x - .085, 0, .03, H, R.deep); box2(P, x + .055, 0, .03, H, R.deep); }
  // eight inlaid emblems, each its own
  const sx = 1 / at.shrink, cy = at.cy, r = at.size;
  const emblems = ['dragon', 'clouds', 'sun', 'phoenix', 'moon', 'crane', 'stars', 'lotus'];
  for (let q = 0; q <= 8; q++) {
    const k = (q % 8 + i * 3) % 8, kind = emblems[k], x = (q % 8) * P.W / 8 + (q === 8 ? P.W : 0);
    stretched(P, x, sx, () => {
      dot(P, x, cy, r * 1.14, G1, GOLD); dot(P, x, cy, r * 1.0, R.disc); ring(P, x, cy, r * .93, r * .05, '#ffe9a0', GOLD);
      if (kind === 'dragon') dragon(P, x - r * .06, cy, r * .68, G1);
      else if (kind === 'clouds') { cloud(P, x - r * .05, cy + r * .28, r * .48, '#ffffff', R.disc); cloud(P, x + r * .1, cy - r * .32, r * .4, '#ffd9a0', R.disc); }
      else if (kind === 'sun') { mark(P, x, cy, r * .82, 'sun', '#ffd23f'); dot(P, x, cy, r * .28, '#e8502a'); }
      else if (kind === 'phoenix') phoenix(P, x + r * .08, cy - r * .12, r * .68, '#ffd76a');
      else if (kind === 'moon') { mark(P, x - r * .05, cy, r * .72, 'moon', '#f4f6ff'); mark(P, x + r * .3, cy + r * .3, r * .18, 'star', '#ffe9a0'); mark(P, x + r * .4, cy - r * .28, r * .12, 'star', '#ffe9a0'); }
      else if (kind === 'crane') crane(P, x - r * .04, cy - r * .08, r * .72);
      else if (kind === 'stars') { mark(P, x, cy + r * .12, r * .42, 'star', '#ffe27a'); for (const [a, b] of [[-.55, -.25], [.55, -.2], [.05, -.55], [-.45, .45], [.48, .45]]) mark(P, x + a * r, cy + b * r, r * .17, 'star', '#ffffff'); }
      else lotus(P, x, cy, r * .8, '#f6a8c0', '#d8437a');
    });
    // a little picture between each pair, up near the ridge
    const x2 = x + P.W / 16; if (q < 8) { const xs = [x2 - P.W / 36, x2 + P.W / 36]; xs.forEach((a, j) => stretched(P, a, sx, () => { const m = (q * 2 + j + i * 5) % 6; if (m < 2) cloud(P, a, cy - r * .3, r * .32, m ? '#ffe9a0' : '#ffffff', R.deep); else mark(P, a, cy + (j ? r * .35 : -r * .3), r * .24, ['flower', 'dot', 'sun', 'star'][m - 2], ['#ffd27a', '#ffffff', '#ffe27a', '#fff3c8'][m - 2]); })); }
  }
  // the gold edge tiles and painted rafter ends
  box(P, 0, 0, P.W, .12, G1, GOLD); box(P, 0, .12, P.W, .045, R.deep); each(P, n, (x, k) => { dot(P, x, .06, Math.min(.05, w * .38), '#a8741c', GOLD); dot(P, x, .06, Math.min(.025, w * .18), ['#ffffff', '#c5283a', '#2aa162', '#2f62c4'][Math.floor(k / n * 8) % 4]); }, 0);
};

// ---- the shape ----
const H0 = Y0 + 3 * TH, HALL = H0 + 1.65;                                   // the hall stands on the third terrace
const eaves = [{ y: HALL, top: .95, inn: 1.22 }, { y: HALL + 1.55, top: .82, inn: .96 }, { y: HALL + 2.94, top: 1.55, inn: .1 }];
const profiles = [
  [[2.66, HALL - .02], [2.7, HALL + .12], [2.34, HALL + .2], [1.82, HALL + .46], [1.22, HALL + .95]],
  [[2.15, HALL + 1.53], [2.18, HALL + 1.67], [1.88, HALL + 1.75], [1.46, HALL + 1.98], [.96, HALL + 2.36]],
  [[1.75, HALL + 2.93], [1.78, HALL + 3.07], [1.48, HALL + 3.16], [1.0, HALL + 3.52], [.5, HALL + 4.06], [.12, HALL + 4.45]]];
const drums = [null, { r: 1.2, y0: HALL + .93, y1: HALL + 1.62 }, { r: .94, y0: HALL + 2.34, y1: HALL + 3.02 }];
const shrink = [.74, .74, .63];
const roofPart = i => ({ group: 4 + i, cross: round, prof: profiles[i], smooth: true, minC: [8, 7, 6][i], minR: 1, turn: 1 / 32, paint: roofPaint(i, { shrink: shrink[i], cy: [.82, .76, .82][i], size: [.36, .34, .33][i] }), tip: i === 2 ? [0, HALL + 4.43, 0] : [0, profiles[i][0][1], 0], size: 1 });
const drumPart = i => ({ group: 4 + i, cross: round, prof: [[drums[i].r, drums[i].y0], [drums[i].r, drums[i].y1 - .1], [drums[i].r * 1.06, drums[i].y1]], minC: 5, minR: 1, turn: 1 / 16, paint: drum(i) });

function decor() {
  const G = new THREE.Group(), stone = plain(0xc9c0ae, .95);
  G.add(put(new THREE.CylinderGeometry(4.75, 4.82, .1, 72), plain(0x6f9a58, .95), 0, 0, 0), put(new THREE.CylinderGeometry(4.3, 4.34, .1, 72), plain(0xb7a98f, .95), 0, .04, 0));
  // paving, laid in rings
  for (const [r, n, h] of [[3.72, 36, .34], [4.1, 44, .3]]) for (let k = 0; k < n; k++) { const a = (k + .5) * TAU / n, m = put(new THREE.BoxGeometry(TAU * r / n - .05, .02, h), plain([0xd8ccb2, 0xcabc9f, 0xd2c2a8][(k * 7) % 3], .95), Math.sin(a) * r, .095, Math.cos(a) * r); m.rotation.y = a; G.add(m); }
  // ways out from the four stairs
  for (let q = 0; q < 4; q++) { const a = q * TAU / 4; const m = put(new THREE.BoxGeometry(.95, .025, .95), plain(0xe8ddc4, .95), Math.sin(a) * 4.2, .103, Math.cos(a) * 4.2); m.rotation.y = a; G.add(m); for (const d of [-.72, .72]) { const x = Math.sin(a) * 4.12 + Math.cos(a) * d, z = Math.cos(a) * 4.12 - Math.sin(a) * d; G.add(put(new THREE.CylinderGeometry(.06, .11, .34, 8), stone, x, .26, z), put(new THREE.BoxGeometry(.2, .17, .2), new THREE.MeshStandardMaterial({ color: 0xffe3a0, emissive: 0xffb84a, emissiveIntensity: .8 }), x, .52, z), put(new THREE.ConeGeometry(.22, .14, 4, 1, false, Math.PI / 4), stone, x, .68, z)); } }
  // bronze incense burners and old cypresses at the corners
  const bronze = new THREE.MeshStandardMaterial({ color: 0x4f7a66, metalness: .65, roughness: .42 });
  for (let q = 0; q < 4; q++) { const a = (q + .5) * TAU / 4, x = Math.sin(a) * 3.98, z = Math.cos(a) * 3.98; const bowl = put(new THREE.SphereGeometry(.24, 18, 12), bronze, x, .46, z); bowl.scale.y = .82; G.add(bowl, put(new THREE.CylinderGeometry(.2, .17, .07, 18), bronze, x, .66, z), put(new THREE.ConeGeometry(.19, .2, 18), bronze, x, .79, z), put(new THREE.SphereGeometry(.05, 10, 8), gold(), x, .91, z)); for (let k = 0; k < 3; k++) { const b = k * TAU / 3 + a; G.add(put(new THREE.CylinderGeometry(.035, .05, .24, 8), bronze, x + Math.sin(b) * .15, .2, z + Math.cos(b) * .15)); }
    for (const [d, s, c] of [[-.34, 1, 0x2f6a48], [.34, .78, 0x3d7a4a]]) { const b = a + d, cx = Math.sin(b) * 4.42, cz = Math.cos(b) * 4.42; G.add(put(new THREE.CylinderGeometry(.05, .08, .4, 7), plain(0x6a4632), cx, .24, cz)); for (const [h, r] of [[.6, .25], [.92, .2], [1.2, .14]]) G.add(lump(r * s, r * 1.35 * s, r * s, c, h * 7 + q, cx, h * s + .05, cz)); } }
  // what you see inside a ring while its part stands apart
  const lid = (g, r, y, c) => { const m = put(new THREE.CylinderGeometry(r, r, .05, 48), plain(c, .9), 0, y, 0); m.userData.g = g; G.add(m); };
  tiers.forEach((t, i) => lid(i, inner(i) - .02, Y0 + (i + 1) * TH - .04, [0x86bd9e, 0xd8987e, 0x8ea2d8][i]));
  lid(3, 1.66, HALL - .1, 0x6d1c16); lid(4, 2.56, HALL + .06, 0x7a2a1e); lid(4, 1.18, HALL + .89, 0x0f4f36); lid(5, 2.04, HALL + 1.62, 0x7a2a1e); lid(5, .92, HALL + 2.3, 0x96590f); lid(6, 1.66, HALL + 3.02, 0x7a2a1e);
  return G;
}

// what arrives when a part is finished: balustrades and stairs, golden bells, and the gilded ball on top
function topper(s, g) {
  const G = new THREE.Group(), m = gold();
  if (g < 3) {
    const t = tiers[g], R = t.r + .01, post = plain(new THREE.Color(t.post).getHex(), .6);
    for (let k = 0; k < 48; k++) { const a = (k + .5) * TAU / 48; if (Math.abs(((a / (TAU / 4) + .5) % 1) - .5) * TAU / 4 * R < .55) continue; const x = Math.sin(a) * R, z = Math.cos(a) * R; G.add(put(new THREE.CylinderGeometry(.028, .032, .16, 8), post, x, .06, z), put(new THREE.SphereGeometry(.036, 8, 6), m, x, .17, z)); const b = a + TAU / 96; if (Math.abs(((b / (TAU / 4) + .5) % 1) - .5) * TAU / 4 * R >= .6) { const r = put(new THREE.BoxGeometry(TAU * R / 48 + .01, .035, .03), post, Math.sin(b) * R, .1, Math.cos(b) * R); r.rotation.y = b; G.add(r); } }
    for (let q = 0; q < 4; q++) { const a = q * TAU / 4, S = new THREE.Group(); S.rotation.y = a; for (let k = 0; k < 5; k++) { S.add(put(new THREE.BoxGeometry(.82, .1, .085), plain(k % 2 ? 0xf4efe2 : 0xded6c4, .8), 0, -k * .1 - .05, R + .045 + k * .08)); } const way = put(new THREE.BoxGeometry(.22, .04, .66), plain(new THREE.Color(t.band).getHex(), .6), 0, -.24, R + .24); way.rotation.x = .9; S.add(way); for (const d of [-.45, .45]) { const rail = put(new THREE.BoxGeometry(.06, .09, .66), post, d, -.19, R + .24); rail.rotation.x = .9; S.add(rail, put(new THREE.SphereGeometry(.052, 10, 8), m, d, .08, R)); } G.add(S); }
  } else if (g === 4 || g === 5) {
    const R = roofs[g - 4].r - .08; for (let k = 0; k < 16; k++) { const a = k * TAU / 16, x = Math.sin(a) * R, z = Math.cos(a) * R; G.add(put(new THREE.CylinderGeometry(.008, .008, .09, 5), m, x, -.02, z), put(new THREE.CylinderGeometry(.022, .052, .08, 10), m, x, -.09, z)); }
  } else if (g === 6) {
    G.add(put(new THREE.CylinderGeometry(.2, .26, .1, 24), m, 0, .02, 0), put(new THREE.CylinderGeometry(.1, .17, .16, 24), m, 0, .14, 0), put(new THREE.SphereGeometry(.27, 28, 20), m, 0, .44, 0), put(new THREE.CylinderGeometry(.11, .11, .05, 20), m, 0, .71, 0), put(new THREE.SphereGeometry(.09, 14, 10), m, 0, .79, 0), put(new THREE.ConeGeometry(.04, .24, 10), m, 0, .96, 0));
    for (let k = 0; k < 12; k++) { const t = put(new THREE.SphereGeometry(.035, 8, 6), m, Math.sin(k * TAU / 12) * .27, .03, Math.cos(k * TAU / 12) * .27); G.add(t); }
  }
  return G;
}

export default {
  id: 'temple-of-heaven', name: 'The Temple of Heaven', where: 'Beijing, 1420', wide: 9.4, tall: 8.8, base: 4.95, open: { wide: 9.4, tall: 12.6 }, sizes: [60, 100, 165], level: 'Medium', cover: { bg: '#d98a6a', yaw: .28, pitch: -.3, zoom: 1.0, y: .44 },
  groups: ['The jade terrace', 'The rose terrace', 'The sky terrace', 'The red hall', 'The green roof', 'The golden roof', 'The blue roof'],
  spread: g => [0, [0, .55, 1.1, 1.75, 2.55, 3.15, 3.75][g], 0], order: g => g,
  parts: [
    ...tiers.map((t, i) => { const y = Y0 + i * TH; return { group: i, cross: round, prof: [[t.r * 1.012, y], [t.r, y + .06], [t.r, y + .41], [t.r + .04, y + .44], [t.r + .03, y + TH - .01], [inner(i), y + TH]], minC: [10, 9, 8][i], minR: 1, turn: 1 / 16, paint: terrace(i), tip: [0, y + TH, 0], size: 1 }; }),
    { group: 3, cross: round, prof: [[1.73, H0], [1.7, H0 + .08], [1.7, H0 + 1.34], [1.76, H0 + 1.39], [1.76, H0 + 1.65]], minC: 8, minR: 1, turn: 1 / 16, paint: hall },
    roofPart(0), drumPart(1), roofPart(1), drumPart(2), roofPart(2)],
  decor, topper, night: 'petals'
};
