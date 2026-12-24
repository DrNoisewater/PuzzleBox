import * as THREE from 'three';
import { arch, box, box2, box2t, each, GLOW, GOLD, gold, lump, mark, mix, plain, poly, pool, put, round, shape, TAU, tree } from '../paint.js';

// ---- The Leaning Tower of Pisa ----------------------------------------------
// White marble with colored inlay. Every gallery has its own tint and its own little life between the columns.
const LEAN = .096, FOOT = .2, CS = Math.cos(LEAN), SN = Math.sin(LEAN);
const lean = (x, y, z) => [x * CS + (y - FOOT) * SN, FOOT + (y - FOOT) * CS - x * SN, z];   // one lean for every part, and for whatever rides on them
const N = 15, Y0 = 2.0, HG = .94, TOP = Y0 + HG * 6, BR = 1.02, lift = g => [g * .036, g * .36, 0];

// ---- painting --------------------------------------------------------------
const dot = (P, x, y, r, c, m) => shape(P, g => g.arc(x, y, r, 0, TAU), c, m);
const oval = (P, x, y, a, b, c, r = 0) => shape(P, g => g.ellipse(x, y, a, b, r, 0, TAU), c);
const tri = (P, a, b, c, col, mat) => shape(P, g => { g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); }, col, mat);
const diamond = (P, x, y, rx, ry, c, m) => shape(P, g => { g.moveTo(x - rx, y); g.lineTo(x, y + ry); g.lineTo(x + rx, y); g.lineTo(x, y - ry); }, c, m);
const marble = (P, base) => { box(P, 0, 0, P.W, P.H, base); for (let k = 0; k < P.W * P.H * 7; k++) { const x = P.R() * P.W, y = P.R() * P.H; P.c.strokeStyle = ['#ffffff70', '#8a7a9028', '#b0806024'][k % 3]; P.c.lineWidth = .01 + P.R() * .018; P.c.beginPath(); P.c.moveTo(x, y); P.c.quadraticCurveTo(x + .2, y + P.R() * .2, x + .3 + P.R() * .35, y + P.R() * .25 - .08); P.c.stroke(); } };
const column = (P, x, y0, y1, w) => { box2t(P, x + w / 2, y0, .045, y1 - y0, '#20102050'); box(P, x - w / 2, y0, w, y1 - y0, '#fbf7ee'); box2t(P, x + w * .1, y0, w * .4, y1 - y0, '#8a7a8c55'); box(P, x - w * .85, y0, w * 1.7, .06, '#fffaf0'); box(P, x - w * .95, y1 - .08, w * 1.9, .08, '#fffaf0'); box2t(P, x - w * .95, y1 - .1, w * 1.9, .022, '#5a3a5060'); };
const pot = (P, x, y, c, bloom, s = 1) => { shape(P, g => { g.moveTo(x - .1 * s, y + .14 * s); g.lineTo(x + .1 * s, y + .14 * s); g.lineTo(x + .065 * s, y); g.lineTo(x - .065 * s, y); }, c); box(P, x - .115 * s, y + .14 * s, .23 * s, .035 * s, mix(c, '#ffffff', .3)); for (let k = 0; k < 8; k++) { const u = x + (-.1 + (k % 4) * .065) * s, v = y + (.21 + (k % 3) * .055) * s; dot(P, u, v, .055 * s, k % 2 ? '#5a9a50' : '#3f7d44'); if (k % 2 === 0) dot(P, u, v + .025 * s, .037 * s, bloom); } };
const cat = (P, x, y, c) => { oval(P, x - .02, y + .07, .11, .075, c); dot(P, x + .08, y + .16, .062, c); for (const o of [.045, .115]) tri(P, [x + o - .032, y + .19], [x + o, y + .26], [x + o + .032, y + .19], c); box(P, x - .17, y + .02, .09, .03, c); box(P, x - .19, y + .03, .03, .1, c); };
const swallow = (P, x, y, s, f = 1) => { const c = '#24305a'; tri(P, [x - .02 * s, y], [x - .2 * s * f, y + .11 * s], [x + .05 * s * f, y + .03 * s], c); tri(P, [x + .02 * s, y], [x + .17 * s * f, y + .13 * s], [x + .08 * s * f, y - .01 * s], c); oval(P, x + .02 * f, y - .01, .075 * s, .038 * s, c, .25 * f); dot(P, x + .085 * s * f, y + .005, .033 * s, c); tri(P, [x - .03 * f, y - .02], [x - .15 * s * f, y - .1 * s], [x - .09 * s * f, y], c); dot(P, x + .075 * s * f, y - .022 * s, .02 * s, '#e86a4a'); };
const lantern = (P, x, y, c) => { box2(P, x - .008, y + .06, .016, .22, '#3a2030'); shape(P, g => g.ellipse(x, y - .03, .082, .1, 0, 0, TAU), c, GLOW); box2t(P, x - .006, y - .12, .012, .18, '#8a3a2060'); box(P, x - .055, y + .055, .11, .035, '#e6b23f', GOLD); box(P, x - .04, y - .15, .08, .03, '#e6b23f', GOLD); box(P, x - .008, y - .21, .016, .06, '#c9433a'); };
const lemon = (P, x, y) => { shape(P, g => { g.moveTo(x - .1, y + .12); g.lineTo(x + .1, y + .12); g.lineTo(x + .07, y); g.lineTo(x - .07, y); }, '#b85a34'); box(P, x - .012, y + .12, .024, .16, '#6a4a2a'); dot(P, x, y + .36, .14, '#2f6b3a'); for (let k = 0; k < 7; k++) dot(P, x + Math.sin(k * 2.4) * .09, y + .36 + Math.cos(k * 2.4) * .09, .05, k % 2 ? '#4a8a44' : '#3f7d44'); for (const [a, b] of [[-.07, .34], [.05, .42], [.08, .3], [-.01, .29]]) oval(P, x + a, y + b, .032, .027, '#ffd93a'); };

// what lives in each bay, one list per gallery
const life = [
  (P, x, y, i) => { const bloom = ['#e8435a', '#ff8fb0', '#ffd04d', '#fdf4ea', '#d0408a'][i % 5]; if (i % 3 === 2) { for (let k = 0; k < 15; k++) { const u = x - .2 + k * .029, v = y + .55 - Math.sin(k / 14 * Math.PI) * .17; dot(P, u, v, .045, k % 2 ? '#4a8a48' : '#35703a'); if (k % 3 === 1) dot(P, u, v, .04, bloom); } pot(P, x, y, '#c8745a', '#ff6a8a', .75); } else pot(P, x, y, ['#b85a34', '#3f6f9a', '#c2862a'][i % 3], bloom, 1.15); },
  (P, x, y, i) => { if (i % 5 === 1) { box(P, x - .008, y + .48, .016, .15, '#e6b23f', GOLD); shape(P, g => g.arc(x, y + .34, .13, 0, Math.PI), '#e6b23f', GOLD); box(P, x - .13, y + .14, .26, .03, '#e6b23f', GOLD); for (let k = -2; k < 3; k++) box(P, x + k * .055 - .006, y + .16, .012, .19 + (k ? 0 : .1), '#e6b23f', GOLD); oval(P, x, y + .25, .055, .045, '#ffd93a'); dot(P, x + .04, y + .3, .03, '#ffd93a'); }
    else if (i % 5 === 3) { for (let k = 0; k < 30; k++) { const v = P.R(), u = x - .1 + Math.sin(v * 7) * .09 + (P.R() - .5) * .12; dot(P, u, y + .62 - v * .6, .045, k % 2 ? '#5f9a52' : '#3f7d44'); } swallow(P, x + .1, y + .25, .8, -1); }
    else if (i % 5 === 4) { oval(P, x, y + .08, .15, .07, '#a8784a'); for (let k = -1; k < 2; k++) { dot(P, x + k * .07, y + .16, .042, '#24305a'); tri(P, [x + k * .07 - .02, y + .17], [x + k * .07, y + .23], [x + k * .07 + .02, y + .17], '#ffb23a'); } swallow(P, x - .02, y + .45, .95); }
    else { swallow(P, x - .05, y + .42 - (i % 3) * .06, 1.05, i % 2 ? 1 : -1); if (i % 5 === 2) swallow(P, x + .08, y + .17, .75, i % 2 ? -1 : 1); } },
  (P, x, y, i) => { const c = ['#e8435a', '#f6c63a', '#ffffff', '#4a9a6a', '#8a5ac0', '#f08a3a'][i % 6]; if (i % 7 === 5) { pot(P, x, y, '#b85a34', '#ffffff'); return; } box(P, x - .3, y + .535, .6, .014, '#5a3a2a');
    if (i % 4 === 0) { shape(P, g => { g.moveTo(x - .09, y + .53); g.lineTo(x + .09, y + .53); g.lineTo(x + .18, y + .44); g.lineTo(x + .13, y + .38); g.lineTo(x + .09, y + .43); g.lineTo(x + .09, y + .2); g.lineTo(x - .09, y + .2); g.lineTo(x - .09, y + .43); g.lineTo(x - .13, y + .38); g.lineTo(x - .18, y + .44); }, c); oval(P, x, y + .53, .04, .025, '#3a4a6a'); } else if (i % 4 === 1) { box(P, x - .17, y + .15, .34, .39, c); for (let k = 0; k < 3; k++) box(P, x - .17, y + .2 + k * .11, .34, .04, '#3f7ab8'); } else if (i % 4 === 2) { for (const s of [-.09, .09]) { box(P, x + s - .04, y + .32, .08, .21, c); box(P, x + s - .04, y + .29, .12, .07, c); box(P, x + s - .04, y + .48, .08, .03, '#e8435a'); } } else { shape(P, g => { g.moveTo(x - .06, y + .53); g.lineTo(x + .06, y + .53); g.lineTo(x + .17, y + .16); g.lineTo(x - .17, y + .16); }, c); for (let k = 0; k < 5; k++) dot(P, x - .08 + k * .04, y + .24 + (k % 2) * .08, .02, '#ffffff'); }
    for (const s of [-.1, .1]) box(P, x + s - .014, y + .515, .028, .055, '#c9903a'); },
  (P, x, y, i) => { const c = ['#c8332c', '#1f5fa8', '#1f7a4d', '#7b3f98', '#d0692a'][i % 5]; if (i % 4 === 3) { box(P, x - .012, y, .024, .6, '#7a4b2a'); shape(P, g => { g.moveTo(x, y + .6); g.quadraticCurveTo(x + .12, y + .66, x + .24, y + .57); g.lineTo(x + .22, y + .36); g.quadraticCurveTo(x + .12, y + .44, x, y + .38); }, c); mark(P, x + .11, y + .5, .075, ['star', 'sun', 'moon'][i % 3], '#ffe2a0', null); dot(P, x, y + .62, .03, '#f2c95c', GOLD); pot(P, x - .14, y, '#c2862a', c, .65); }
    else { box(P, x - .19, y + .53, .38, .035, '#e6b23f', GOLD); shape(P, g => { g.moveTo(x - .16, y + .54); g.lineTo(x + .16, y + .54); g.lineTo(x + .16, y + .08); g.lineTo(x, y + .2); g.lineTo(x - .16, y + .08); }, c); box2(P, x - .16, y + .47, .32, .03, '#f2c95c'); mark(P, x, y + .33, .11, ['crown', 'star', 'sun', 'flower', 'moon', 'heart'][i % 6], '#ffe2a0', null); } },
  (P, x, y, i) => { if (i % 5 === 2) { box(P, x - .2, y, .4, .07, '#c9a0b8'); cat(P, x, y + .07, ['#e8943a', '#f6efe4', '#3c3040'][(i / 5 | 0) % 3]); } else if (i % 5 === 4) { for (let k = 0; k < 40; k++) { const v = P.R(), u = x + (P.R() - .5) * .4 * (.3 + v); dot(P, u, y + .1 + v * .52, .035, k % 5 ? ['#9a5ad0', '#c092e8', '#7440b0'][k % 3] : '#5a9a50'); } pot(P, x, y, '#6a5aa0', '#ffffff', .7); }
    else { lantern(P, x + (i % 2 ? .05 : -.05), y + .38 - (i % 3) * .05, ['#ffd06a', '#ff9a5a', '#ffe9a0', '#ff8a9a'][i % 4]); if (i % 3 === 0) box(P, x - .16, y, .32, .09, '#8a5ac0'); if (i % 3 === 1) pot(P, x - .08, y, '#8a5ac0', '#ffd04d', .65); } },
  (P, x, y, i) => { if (i === 0) { for (const s of [-1, 1]) shape(P, g => { g.moveTo(x + .08 + s * .12, y); g.lineTo(x + .08, y + .5); g.lineTo(x + .08 + s * .08, y); }, '#7a4b2a'); box(P, x - .05, y + .18, .28, .3, '#fdf6e6'); box(P, x - .03, y + .2, .24, .15, '#7ab45a'); box(P, x - .03, y + .35, .24, .11, '#8fc4e8'); tri(P, [x + .05, y + .25], [x + .11, y + .44], [x + .13, y + .25], '#f6f1e4'); oval(P, x - .15, y + .2, .08, .17, '#2b5fb4'); dot(P, x - .15, y + .44, .065, '#f0c098'); oval(P, x - .16, y + .5, .09, .038, '#c8332c'); box(P, x - .12, y + .27, .14, .03, '#2b5fb4'); }
    else if (i % 3 === 1) lemon(P, x, y); else if (i % 3 === 2) lemon(P, x - .07, y); else { pot(P, x - .08, y, '#3f6f9a', '#ffffff', .8); urn(P, x + .1, y, '#c2683a'); } if (i % 3 === 2) urn(P, x + .12, y, '#2b6f9a'); }];
const urn = (P, x, y, c) => { oval(P, x, y + .15, .08, .12, c); box(P, x - .03, y + .25, .06, .08, c); box(P, x - .07, y + .32, .14, .03, mix(c, '#ffffff', .35)); box2(P, x - .075, y + .14, .15, .03, '#f2c95c'); };
// a patterned band along the foot of each gallery
const bands = [
  (P, c) => each(P, 30, (x, i) => diamond(P, x, .055, .11, .045, i % 2 ? c : '#2f7a56')),
  (P, c) => each(P, 45, (x, i) => { dot(P, x, .055, .036, c); if (i % 3 === 0) dot(P, x, .055, .016, '#ffe08a'); }),
  (P, c) => { const w = P.W / 30; each(P, 30, x => shape(P, g => { g.arc(x - w / 4, .045, w / 4, Math.PI, 0, true); g.arc(x + w / 4, .045, w / 4, Math.PI, 0, false); g.lineTo(x + w / 2, .08); g.arc(x + w / 4, .08, w / 4, 0, Math.PI, true); g.arc(x - w / 4, .08, w / 4, 0, Math.PI, false); }, c)); },
  (P, c) => each(P, 30, (x, i) => tri(P, [x - .14, .015], [x, .098], [x + .14, .015], i % 2 ? c : '#b8432c')),
  (P, c) => each(P, 40, (x, i) => { box(P, x - .06, .015, .08, .042, c); box(P, x + .02, .057, .08, .042, mix(c, '#2a1840', .35)); }),
  (P, c) => each(P, 24, (x, i) => { mark(P, x, .055, .05, i % 2 ? 'flower' : 'star', c, null); box(P, x + .11, .035, .08, .035, '#2b6f9a'); })];
const tints = ['#e27a8c', '#79a868', '#5fa6dc', '#eab032', '#9e78cc', '#e2703c'];
const gallery = g => P => {
  const c = tints[g], w = P.W / N, deep = mix(c, '#2c1630', .58), y = .25, top = .94;
  marble(P, mix('#fbf6ec', c, .2));
  box(P, 0, 0, P.W, .11, '#fcf8ef'); bands[g](P, c);
  box(P, 0, .11, P.W, .14, mix('#fbf6ec', c, .42)); each(P, N * 3, x => box2t(P, x, .11, .012, .14, '#5a3a5040')); box2t(P, 0, .11, P.W, .022, '#ffffffa0'); box2t(P, 0, .228, P.W, .022, '#40204048');
  for (let i = 0; i < N; i++) { const x = (i + .5) * w; arch(P, x, y, w - .03, top - y - .03, c); arch(P, x, y, w - .1, top - y - .07, '#fdf9f0'); arch(P, x, y, w - .16, top - y - .1, deep); arch(P, x, y, w - .24, top - y - .16, mix(deep, c, .34), (i + g) % 3 ? GLOW : null); life[g](P, x, y, (i + g * 2) % N); }
  for (let i = 0; i <= N; i++) { column(P, i * w, y, top - .16, .09); diamond(P, i * w, top - .045, .045, .05, c); }
  box(P, 0, top, P.W, P.H - top, '#fcf8ef'); box2t(P, 0, top, P.W, .022, '#40204040'); box(P, 0, top + .065, P.W, .045, c);
  if (g === 5) { box(P, 0, 1.17, P.W, P.H - 1.17, '#f3e6d0'); each(P, 30, (x, i) => diamond(P, x, 1.34, .13, .1, i % 2 ? '#b8432c' : '#2f7a56')); box(P, 0, 1.2, P.W, .03, '#c2862a'); }
};
// ground floor: tall blind arches with inlaid lozenges, and the door at the front
const ground = P => {
  marble(P, '#f6ecda'); const w = P.W / N, H = P.H, cols = ['#2f7a56', '#b8323f', '#2b5fb4', '#c2862a', '#7b3f98'];
  box(P, 0, 0, P.W, .14, '#c9bfae'); each(P, 30, x => box2t(P, x, 0, .016, .14, '#40304060')); box(P, 0, .14, P.W, .12, '#fcf8ef'); box(P, 0, .26, P.W, .06, '#5a7a70');
  for (let i = 0; i < N; i++) { const x = i * w, c = cols[i % 5]; for (const o of i ? [0] : [0, P.W]) { const u = x + o;
    arch(P, u, .32, w - .1, 1.42, '#5f7d74'); arch(P, u, .32, w - .17, 1.37, '#fcf8ef'); arch(P, u, .32, w - .26, 1.31, mix('#f3e3c8', c, .16));
    if (i === 0) { arch(P, u, .32, .5, .98, '#c9a765'); arch(P, u, .32, .42, .92, '#3f2418'); arch(P, u, .32, .34, .86, '#6a3a22'); box2(P, u - .01, .32, .02, .84, '#2a160c'); for (const s of [-1, 1]) dot(P, u + s * .05, .7, .024, '#f2c95c', GOLD); shape(P, g => g.arc(u, 1.42, .15, 0, TAU), '#e6b23f', GOLD); dot(P, u, 1.42, .11, '#3a2440', GLOW); mark(P, u, 1.42, .09, 'star'); }
    else { diamond(P, u, 1.34, .17, .22, c); diamond(P, u, 1.34, .12, .16, '#fdf6e4'); diamond(P, u, 1.34, .07, .095, c); }
  } }
  for (let i = 1; i < N; i++) { const x = i * w, k = i % 7; if (k === 1) { box(P, x - .11, .58, .22, .36, '#fcf8ef'); arch(P, x, .61, .14, .3, '#3a2430', GLOW); }
    else if (k === 2) pot(P, x, .32, '#b85a34', ['#e8435a', '#ffd04d'][i % 2], 1.2); else if (k === 3) { dot(P, x, .72, .17, '#c9a765', GOLD); dot(P, x, .72, .13, cols[(i + 2) % 5]); mark(P, x, .72, .11, ['sun', 'flower', 'moon'][i % 3], '#ffe8b0', null); }
    else if (k === 4) cat(P, x, .32, i > 7 ? '#3c3040' : '#e8943a'); else if (k === 5) { for (let j = 0; j < 42; j++) { const v = P.R(), u = x + (P.R() - .5) * .42 * (1 - v * .6); dot(P, u, .34 + v * .8, .045, ['#3c7f45', '#2f6b3a', '#5a9a50'][j % 3]); if (j % 6 === 0) dot(P, u, .34 + v * .8, .03, '#fdf4ea'); } }
    else if (k === 6) { lantern(P, x, .78, '#ffd06a'); } else { box(P, x - .15, .5, .3, .36, '#d8cbb0'); for (let j = 0; j < 5; j++) box(P, x - .11, .56 + j * .06, .22 - (j % 2) * .06, .02, '#6a5a50'); mark(P, x, .99, .07, 'heart', '#b8323f', null); } }
  for (let i = 0; i <= N; i++) column(P, (i + .5) * w, .32, 1.5, .1);
  column(P, -w / 2, .32, 1.5, .1);
  box(P, 0, H - .34, P.W, .34, '#fcf8ef'); each(P, 45, (x, i) => diamond(P, x, H - .24, .085, .055, cols[(i / 3 | 0) % 5])); box(P, 0, H - .14, P.W, .045, '#2f7a56');
};
const belfry = P => {
  marble(P, '#f8efe0'); const w = P.W / 6, H = P.H;
  box(P, 0, 0, P.W, .12, '#fcf8ef'); each(P, 24, (x, i) => box(P, x - .07, .03, .14, .06, i % 2 ? '#b8323f' : '#2f7a56'));
  for (let q = 0; q <= 6; q++) { const x = q * w, k = q % 6, s = [1.15, .85, 1, .75, 1.05, .9][k], c = ['#2b5fb4', '#b8323f', '#2f7a56', '#c2862a', '#7b3f98', '#d0692a'][k];
    arch(P, x, .14, .66, 1.08, c); arch(P, x, .14, .57, 1.02, '#fcf8ef'); arch(P, x, .14, .48, .95, '#321a2c', GLOW);
    box(P, x - .24, .88, .48, .05, '#7a4b2a'); box(P, x - .02, .8, .04, .09, '#4a2c18');
    shape(P, g => { g.moveTo(x - .17 * s, .82 - .34 * s); g.quadraticCurveTo(x - .09 * s, .82 - .28 * s, x - .1 * s, .82 - .12 * s); g.quadraticCurveTo(x - .08 * s, .82, x, .82); g.quadraticCurveTo(x + .08 * s, .82, x + .1 * s, .82 - .12 * s); g.quadraticCurveTo(x + .09 * s, .82 - .28 * s, x + .17 * s, .82 - .34 * s); }, '#e9b64e', GOLD); box(P, x - .17 * s, .82 - .37 * s, .34 * s, .04 * s, '#b98a2a', GOLD); dot(P, x, .82 - .4 * s, .038 * s, '#8a5a1a', GOLD); box2(P, x - .11 * s, .82 - .2 * s, .22 * s, .022, '#8a5a1a');
    for (let j = -2; j <= 2; j++) box(P, x + j * .1 - .014, .14, .028, .2, '#fcf8ef'); box(P, x - .25, .32, .5, .04, '#fcf8ef');
    const m = x + w / 2; if (q < 6) { column(P, m - .09, .14, .9, .06); column(P, m + .09, .14, .9, .06); mark(P, m, 1.08, .11, ['star', 'flower', 'sun', 'moon', 'flower', 'star'][k], c, null); } }
  box(P, 0, H - .26, P.W, .26, '#fcf8ef'); each(P, 36, (x, i) => shape(P, g => g.arc(x, H - .26, .07, 0, Math.PI), ['#2b5fb4', '#fcf8ef', '#c2862a'][i % 3])); box(P, 0, H - .13, P.W, .05, '#b8323f');
};
const roof = P => { box(P, 0, 0, P.W, P.H, '#a84a30'); const n = 30, w = P.W / n; for (let j = 0; j < P.H / .14; j++) for (let i = -1; i <= n; i++) { const x = (i + (j % 2) * .5) * w; shape(P, g => { g.rect(x + .008, j * .14 + .045, w - .016, .12); }, ['#d8684a', '#c4553a', '#e27e56'][(i + j * 2 + 33) % 3]); dot(P, x + w / 2, j * .14 + .055, w / 2 - .01, ['#d8684a', '#c4553a', '#e27e56'][(i + j * 2 + 33) % 3]); } each(P, 6, x => box(P, x - .05, 0, .1, P.H, '#f7ecd6')); box(P, 0, 0, P.W, .09, '#f2c95c', GOLD); };

const columns = (R, n, d, s0, s1, off = 0) => (t, s) => s > s0 && s < s1 ? d * Math.max(0, Math.cos((t * n - off) * TAU)) ** 6 : 0;
const storey = g => { const y = Y0 + g * HG, last = g === 5; return { group: g + 1, cross: round, prof: [[1.54, y], [1.54, y + .11], [1.4, y + .12], [1.4, y + .8], [1.47, y + .83], [1.47, y + HG], ...(last ? [[BR - .06, y + HG + .012]] : [])], minC: 6, minR: 1, turn: g * .061, warp: lean, bump: columns(1.4, N, .065, .22, last ? .56 : .84), paint: gallery(g) }; };

// ---- the square it stands in -----------------------------------------------
const slab = (G, w, h, d, c, x, y, z, ry = 0) => { const m = put(new THREE.BoxGeometry(w, h, d), plain(c, .85), x, y, z); m.rotation.y = ry; G.add(m); return m; };
function cathedral(G, x, z, ry) {                        // a doll-sized corner of the cathedral: striped marble and a red roof
  const C = new THREE.Group(); C.position.set(x, 0, z); C.rotation.y = ry; G.add(C);
  for (let i = 0; i < 6; i++) slab(C, 1.5, .15, .9, i % 2 ? 0x7d948c : 0xf3e8d4, 0, .09 + i * .15, 0);
  const s = new THREE.Shape(); s.moveTo(-.8, 0); s.lineTo(.8, 0); s.lineTo(0, .45); const g = new THREE.ExtrudeGeometry(s, { depth: .96, bevelEnabled: false }); C.add(put(g, plain(0xc4553a, .9), 0, .92, -.48));
  for (const u of [-.45, 0, .45]) { slab(C, .2, .36, .03, 0x5a3426, u, .22, .46); C.add(put(new THREE.SphereGeometry(.1, 14, 10), plain(0x5a3426), u, .4, .45)).children; } const r = put(new THREE.TorusGeometry(.13, .035, 8, 24), gold(), 0, 1.07, .49); C.add(r);
}
function baptistery(G, x, z) {
  const m = (g, c, y) => G.add(put(g, plain(c, .85), x, y, z)); m(new THREE.CylinderGeometry(.66, .68, .55, 24), 0xf3e8d4, .32); m(new THREE.CylinderGeometry(.7, .7, .07, 24), 0x7d948c, .62); m(new THREE.CylinderGeometry(.58, .6, .3, 24), 0xf8efe0, .8); m(new THREE.SphereGeometry(.56, 24, 14, 0, TAU, 0, Math.PI / 2), 0xc4553a, .95); m(new THREE.CylinderGeometry(.08, .12, .2, 12), 0xf8efe0, 1.56); G.add(put(new THREE.SphereGeometry(.08, 12, 10), gold(), x, 1.72, z));
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; G.add(put(new THREE.BoxGeometry(.09, .26, .09), plain(0x6a4438), x + Math.sin(a) * .65, .3, z + Math.cos(a) * .65)); }
}

export default {
  id: 'leaning-tower', name: 'The Leaning Tower of Pisa', where: 'Pisa, about 1372', wide: 8.2, tall: 11.2, base: 4.2, cx: .2, open: { wide: 8.6, tall: 13.8 }, sizes: [50, 90, 156], level: 'Medium', cover: { bg: '#a9c48f', yaw: .18, pitch: -.14, zoom: .96, y: .435 },
  groups: ['The ground arches', 'The rose gallery', 'The fern gallery', 'The sky gallery', 'The honey gallery', 'The lilac gallery', 'The orange gallery', 'The bell tower'],
  spread: lift, order: g => g,
  parts: [
    { group: 0, cross: round, prof: [[1.6, FOOT], [1.6, .34], [1.5, .35], [1.5, 1.82], [1.56, 1.86], [1.56, Y0]], minC: 6, minR: 1, warp: lean, bump: columns(1.5, N, .06, .12, .74, .5), paint: ground },
    ...[0, 1, 2, 3, 4, 5].map(storey),
    { group: 7, cross: round, prof: [[BR, TOP], [BR, TOP + 1.3], [BR + .1, TOP + 1.33], [BR + .1, TOP + 1.42]], minC: 5, minR: 1, turn: .083, warp: lean, paint: belfry },
    { group: 7, cross: round, prof: [[BR + .1, TOP + 1.42], [.6, TOP + 1.68], [.16, TOP + 1.82], [.1, TOP + 1.84]], minC: 4, minR: 1, warp: lean, tip: lean(0, TOP + 1.82, 0), size: 1, paint: roof }],
  decor() {
    const G = new THREE.Group(), disc = (r, h, c, y, x = 0, z = 0) => G.add(put(new THREE.CylinderGeometry(r, r + .04, h, 64), plain(c, .95), x, y, z));
    disc(4.1, .1, 0x6f9e4c, 0); disc(2.15, .08, 0xd8cdb4, .04); disc(1.86, .1, 0xc9bfae, .11);
    slab(G, .9, .05, 2.3, 0xe6dcc4, 0, .055, 2.85); for (let i = 0; i < 7; i++) slab(G, .42, .056, .26, [0xcfc0a0, 0xd8c8aa][i % 2], (i % 2 ? .2 : -.2), .056, 1.95 + i * .3);
    baptistery(G, -2.75, -1.55); cathedral(G, 2.5, -2.3, -.65);
    for (const [x, z, s] of [[-3.35, .35, 1.15], [-3.25, 1.45, .85], [-1.2, -3.35, 1.35], [-.3, -3.6, 1.05], [.6, -3.45, 1.2], [3.55, -.55, 1.1], [3.5, .55, .8]]) tree(G, x, z, .04, s, [0x356b3c, 0x3f7a44][Math.round(s * 10) % 2], 0x5a4030, true);
    const w = pool(.5, 2.4, 1.9, .09, 0x2b86a8); G.add(w); const rim = put(new THREE.TorusGeometry(.53, .075, 8, 40), plain(0xf3e8d4, .8), 2.4, .17, 1.9); rim.rotation.x = Math.PI / 2; G.add(rim, put(new THREE.CylinderGeometry(.06, .1, .45, 10), plain(0xf3e8d4), 2.4, .33, 1.9), put(new THREE.SphereGeometry(.1, 14, 10), gold(), 2.4, .62, 1.9));
    for (const [x, z, c] of [[-2.2, 2.3, 0xe8637c], [-1.5, 2.9, 0xfdf0d8], [1.5, 2.95, 0xf6c63a], [-2.95, -.4, 0xb88ae6], [3.05, 1.15, 0xe8637c], [1.3, -2.5, 0xf6c63a]]) { G.add(lump(.34, .14, .28, 0x4f8440, x * 3, x, .08, z)); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .06 + i * .024; G.add(put(new THREE.SphereGeometry(.045, 8, 6), plain(c), x + Math.sin(a) * r, .2 + (i % 3) * .012, z + Math.cos(a) * r * .8)); } }
    for (const [x, z] of [[-.8, 3.5], [.8, 3.5]]) G.add(put(new THREE.CylinderGeometry(.04, .07, .5, 8), plain(0x5a4a40), x, .3, z), put(new THREE.SphereGeometry(.11, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffe3a0, emissive: 0xffc35a, emissiveIntensity: .8 }), x, .62, z));
    return G;
  },
  topper: s => {                                          // a gilded staff with the red and white flag of Pisa
    const G = new THREE.Group(), m = gold(), red = new THREE.MeshStandardMaterial({ color: 0xc02f2f, roughness: .75 }), white = plain(0xfbf4e6, .7);
    G.add(put(new THREE.SphereGeometry(.13 * s, 16, 12), m, 0, .08 * s, 0), put(new THREE.CylinderGeometry(.025 * s, .035 * s, 1.15 * s, 10), m, 0, .65 * s, 0), put(new THREE.SphereGeometry(.065 * s, 12, 10), m, 0, 1.25 * s, 0), put(new THREE.BoxGeometry(.56 * s, .34 * s, .025 * s), red, .3 * s, 1.0 * s, 0), put(new THREE.BoxGeometry(.3 * s, .055 * s, .04 * s), white, .3 * s, 1.0 * s, 0), put(new THREE.BoxGeometry(.055 * s, .24 * s, .04 * s), white, .3 * s, 1.0 * s, 0)); return G;
  },
  night: 'petals'
};
