import * as THREE from 'three';
import { box, bunting, GLOW, GOLD, gold, mix, NONE, plain, put, round, shade, shape, TAU, tree } from '../paint.js';

// ---- The first balloon ---------------------------------------------------------
// The Montgolfier balloon of 21 November 1783: royal blue and gold, carrying two men round a fire of straw.
const INK = '#2a1608', G1 = '#f4c33f', G2 = '#a86e14', CREAM = '#fbefd2';
const rnd = n => () => (n = (n * 16807) % 2147483647) / 2147483647;

// ---- drawing: metres, y up, around (0, 0) -----------------------------------------
const F = (P, f, fill, w = .022, m = NONE) => { if (fill) shape(P, f, fill, m); if (w) { const c = P.c; c.beginPath(); f(c); c.strokeStyle = INK; c.lineWidth = w; c.stroke(); } };
const pts = a => g => { g.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); g.closePath(); };
const soft = a => g => { const n = a.length / 2, p = i => [a[(i % n) * 2], a[(i % n) * 2 + 1]], mid = i => [(p(i)[0] + p(i + 1)[0]) / 2, (p(i)[1] + p(i + 1)[1]) / 2]; g.moveTo(...mid(0)); for (let i = 1; i <= n; i++) g.quadraticCurveTo(...p(i), ...mid(i)); g.closePath(); };
const Pg = (P, a, fill, w, m) => F(P, pts(a), fill, w, m), B = (P, a, fill, w, m) => F(P, soft(a), fill, w, m);
const E = (P, x, y, rx, ry, fill, w = .022, rot = 0, m) => F(P, g => g.ellipse(x, y, rx, ry, rot, 0, TAU), fill, w, m);
const L = (P, a, col = INK, w = .022, m) => { for (const [g, k] of [[P.c, col], [P.m, m]]) { if (!k) continue; g.strokeStyle = k; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); if (a.length === 6) g.quadraticCurveTo(a[2], a[3], a[4], a[5]); else if (a.length === 8) g.bezierCurveTo(a[2], a[3], a[4], a[5], a[6], a[7]); else for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); g.stroke(); } };
const gl = (P, a, w = .035) => { L(P, a, G2, w + .02, GOLD); L(P, a, G1, w, GOLD); };      // a gilt line
const dot = (P, x, y, r, col = G1, m = col === G1 ? GOLD : NONE) => shape(P, g => g.arc(x, y, r, 0, TAU), col, m);
const eye = (P, x, y, r = .02) => { dot(P, x, y, r * 1.7, '#fffaf0'); dot(P, x, y, r, '#1c120c'); };
const star = (P, x, y, r, col = G1, n = 5, m = GOLD) => { const a = []; for (let k = 0; k < n * 2; k++) { const t = k * Math.PI / n, q = k % 2 ? r * .44 : r; a.push(x + Math.sin(t) * q, y + Math.cos(t) * q); } shape(P, pts(a), col, m); };
const gilt = (P, f, w = .018) => F(P, f, G1, w, GOLD);
function fleur(P, x, y, s, col = G1) {
  const c = col === G1 ? GOLD : NONE, q = (a, f) => F(P, soft(a.map((v, i) => i % 2 ? y + v * s : x + v * s)), f, .016 * s + .006, c);
  q([0, .52, .13, .3, .1, .08, .05, -.08, -.05, -.08, -.1, .08, -.13, .3], col); for (const k of [-1, 1]) q([k * .06, -.06, k * .1, .14, k * .25, .28, k * .42, .2, k * .4, .02, k * .28, .0, k * .3, .12, k * .2, .1, k * .14, -.08], col); q([0, -.08, .06, -.2, .2, -.34, .02, -.3, 0, -.42, -.02, -.3, -.2, -.34, -.06, -.2], col); F(P, pts([x - .17 * s, y - .03 * s, x + .17 * s, y - .03 * s, x + .17 * s, y - .13 * s, x - .17 * s, y - .13 * s]), col, .012, c);
}
const crown = (P, x, y, s) => { gilt(P, pts([x - .3 * s, y - .12 * s, x - .36 * s, y + .2 * s, x - .18 * s, y + .04 * s, x - .1 * s, y + .28 * s, x, y + .06 * s, x + .1 * s, y + .28 * s, x + .18 * s, y + .04 * s, x + .36 * s, y + .2 * s, x + .3 * s, y - .12 * s])); gilt(P, pts([x - .31 * s, y - .12 * s, x + .31 * s, y - .12 * s, x + .31 * s, y - .22 * s, x - .31 * s, y - .22 * s])); for (const [a, b] of [[-.36, .22], [-.1, .3], [.1, .3], [.36, .22]]) dot(P, x + a * s, y + b * s, .04 * s); for (const [a, c] of [[-.18, '#c42b35'], [0, '#2a7fd0'], [.18, '#c42b35']]) dot(P, x + a * s, y - .17 * s, .034 * s, c); };
const wreath = (P, x, y, r, col = '#4e9a48') => { for (let k = 0; k < 22; k++) { const t = k * TAU / 22 + .14, a = x + Math.cos(t) * r, b = y + Math.sin(t) * r; if (Math.abs(t - 4.71) > .4) E(P, a, b, r * .2, r * .085, k % 2 ? col : mix(col, '#d8e88a', .4), .01, t + (k % 2 ? 2.1 : 1.0)); if (k % 4 === 1) dot(P, a, b, r * .065, '#d8343c'); } Pg(P, [x, y - r, x - r * .4, y - r * 1.3, x - r * .15, y - r * 1.0, x, y - r * 1.05, x + r * .15, y - r, x + r * .4, y - r * 1.3], '#d8343c', .012); };
const word = (P, t, x, y, size, col, o = {}) => { const c = P.c; c.save(); c.translate(x, y); c.scale(.01, -.01); c.font = `bold ${size * 100}px Georgia, "Times New Roman", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = (o.gap ?? size * 8) + 'px'; if (o.halo) { c.strokeStyle = o.halo; c.lineWidth = size * 22; c.lineJoin = 'round'; c.strokeText(t, 0, 0); } c.fillStyle = col; c.fillText(t, 0, 0); c.restore(); };

// ---- the twelve signs, drawn for a round medallion of radius .5 ---------------------
const skin = '#f2c29a';
const ram = P => { B(P, [-.2, -.34, -.13, -.02, 0, .04, .13, -.02, .2, -.34, 0, -.4], '#f4ead6'); B(P, [-.15, .1, -.08, .22, .08, .22, .15, .1, .08, -.18, 0, -.22, -.08, -.18], '#fbf4e2'); for (const s of [-1, 1]) { L(P, [s * .06, .2, s * .24, .4, s * .42, .2, s * .36, -.02], INK, .12); L(P, [s * .36, -.02, s * .26, -.1, s * .2, .04, s * .26, .1], INK, .1); L(P, [s * .06, .2, s * .24, .4, s * .42, .2, s * .36, -.02], G1, .08, GOLD); L(P, [s * .36, -.02, s * .26, -.1, s * .2, .04, s * .26, .1], G1, .06, GOLD); eye(P, s * .068, .06); } E(P, 0, -.14, .045, .03, '#d9907a', .012); L(P, [0, -.17, 0, -.2], INK, .014); };
const bull = P => { for (const s of [-1, 1]) { B(P, [s * .14, .14, s * .3, .18, s * .4, .42, s * .33, .24, s * .22, .06], '#f6e2b0'); E(P, s * .25, .06, .1, .055, '#a85a30', .018, s * .4); } B(P, [-.24, .16, 0, .24, .24, .16, .2, -.1, .13, -.34, -.13, -.34, -.2, -.1], '#b8683a'); E(P, 0, -.25, .17, .12, '#eab08a'); for (const s of [-1, 1]) { E(P, s * .07, -.23, .028, .04, '#5a2a18', 0); eye(P, s * .1, .03, .028); } F(P, g => { g.arc(0, -.34, .07, Math.PI * 1.02, Math.PI * 1.98); }, null, 0); L(P, [-.06, -.3, -.07, -.42, .07, -.42, .06, -.3], G1, .03, GOLD); B(P, [-.1, .2, -.04, .3, .02, .22, .08, .29, .1, .19], '#7a3a18', .012); };
const twins = P => { for (const s of [-1, 1]) { const x = s * .17; for (const q of [-.05, .05]) L(P, [x + q, -.14, x + q, -.36], skin, .055); Pg(P, [x - .12, -.18, x + .12, -.18, x + .07, .1, x - .07, .1], s < 0 ? '#e0503c' : '#3f8ad0'); L(P, [x + s * .06, .07, x + s * .2, .16, x + s * .19, .28], skin, .045); L(P, [x - s * .06, .06, 0, -.07], skin, .045); E(P, x, .2, .095, .1, skin); B(P, [x - .11, .22, x - .06, .34, x + .07, .34, x + .11, .22, x, .27], s < 0 ? '#7a4a20' : '#e8a82c'); eye(P, x - .032, .19, .012); eye(P, x + .032, .19, .012); L(P, [x - .03, .145, x, .125, x + .03, .145], '#a0402a', .012); } star(P, 0, .36, .07); };
const crab = P => { for (const q of [-1, 1]) { for (let k = 0; k < 3; k++) L(P, [q * .14, -.08 - k * .045, q * .32, -.04 - k * .08, q * .36, -.17 - k * .085], '#e0603a', .034); L(P, [q * .14, .03, q * .3, .1, q * .27, .2], '#e0603a', .048); F(P, g => { g.arc(q * .27, .29, .11, Math.PI / 2 + q * .1, Math.PI / 2 - q * .6, q < 0); g.lineTo(q * .27, .29); g.closePath(); }, '#ee7244'); L(P, [q * .06, .06, q * .08, .17], '#e0603a', .03); eye(P, q * .08, .19, .026); } E(P, 0, -.05, .2, .14, '#ee7244'); for (const [x, y] of [[-.08, 0], [.08, 0], [0, -.07]]) dot(P, x, y, .026, '#f8b48a'); L(P, [-.07, -.1, 0, -.14, .07, -.1], INK, .018); };
const lion = P => { for (let k = 0; k < 14; k++) { const a = k * TAU / 14; B(P, [Math.sin(a - .3) * .2, Math.cos(a - .3) * .2, Math.sin(a) * .43, Math.cos(a) * .43, Math.sin(a + .3) * .2, Math.cos(a + .3) * .2], k % 2 ? '#c4701e' : '#e0922a', .016); } E(P, 0, 0, .27, .27, '#a85a1c', 0); for (const s of [-1, 1]) E(P, s * .15, .19, .065, .065, '#f2c258'); E(P, 0, -.01, .21, .23, '#f6cc66'); for (const s of [-1, 1]) { eye(P, s * .08, .06, .026); L(P, [s * .04, .13, s * .12, .14], INK, .022); E(P, s * .06, -.11, .08, .06, '#fbe9c0', .014); for (let k = 0; k < 3; k++) L(P, [s * .1, -.1 - k * .02, s * .25, -.07 - k * .045], INK, .008); } Pg(P, [-.055, -.04, .055, -.04, 0, -.1], '#7a2a1a', .012); L(P, [-.06, -.17, 0, -.2, .06, -.17], INK, .016); };
const maiden = P => { B(P, [-.3, -.4, -.13, .04, 0, .08, .11, .04, .26, -.4, 0, -.44], '#f4f0e6'); L(P, [-.04, -.04, -.12, -.36], '#b8c4e0', .022); L(P, [.04, -.04, .1, -.36], '#b8c4e0', .022); L(P, [-.12, -.02, .12, -.04], G1, .05, GOLD); B(P, [-.19, .28, -.08, .44, .08, .43, .17, .28, .18, 0, .1, .08, 0, .2, -.1, .1, -.18, .02], '#e8a82c'); E(P, 0, .24, .11, .125, skin); eye(P, -.04, .25, .012); eye(P, .04, .25, .012); L(P, [-.035, .185, 0, .165, .035, .185], '#b0402a', .012); for (let k = -2; k <= 2; k++) dot(P, k * .05, .36 - Math.abs(k) * .012, .022, '#d8485a'); L(P, [.08, .0, .26, -.02, .3, .08], skin, .045); L(P, [.28, -.2, .32, .32], '#c99a2c', .022); for (let j = 0; j < 4; j++) for (const s of [-1, 1]) E(P, .32 + s * .035, .18 + j * .055, .022, .045, '#f8c844', .008, -s * .5); L(P, [-.09, .02, -.26, -.08], skin, .045); wreath(P, -.29, -.14, .07); };
const scales = P => { gl(P, [0, -.32, 0, .3], .05); gl(P, [-.34, .2, 0, .25, .34, .2], .045); dot(P, 0, .32, .06); Pg(P, [-.2, -.4, .2, -.4, .08, -.3, -.08, -.3], G1, .016, GOLD); for (const s of [-1, 1]) { const x = s * .32; L(P, [x, .2, x - .13, -.08], CREAM, .014); L(P, [x, .2, x + .13, -.08], CREAM, .014); F(P, g => { g.moveTo(x - .15, -.08); g.quadraticCurveTo(x, -.3, x + .15, -.08); g.closePath(); }, G1, .018, GOLD); dot(P, x, .21, .03); if (s < 0) for (const [a, b] of [[-.05, -.05], [.04, -.05], [0, .01]]) dot(P, x + a, b, .045, '#d8343c'); else { E(P, x, -.04, .09, .045, '#f4f4ff', .012); star(P, x, .03, .05, '#fff', 6, NONE); } } };
const scorpion = P => { for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) L(P, [s * .08, -.02 - k * .05, s * .22, .04 - k * .08, s * .27, -.06 - k * .09], '#e8a82c', .022); L(P, [s * .06, .0, s * .26, .08, s * .22, .22], '#e8a82c', .045); F(P, g => { g.arc(s * .22, .29, .09, Math.PI / 2 + s * .15, Math.PI / 2 - s * .75, s < 0); g.lineTo(s * .22, .29); g.closePath(); }, '#f2b83c'); } for (const [x, y, r] of [[0, -.04, .11], [.0, -.17, .085], [.04, -.27, .07], [.13, -.33, .062], [.23, -.33, .055], [.31, -.26, .05], [.34, -.16, .045]]) E(P, x, y, r, r * .85, '#f2b83c'); Pg(P, [.31, -.13, .29, .02, .39, -.13], '#c4382e', .014); E(P, 0, .08, .1, .08, '#f2b83c'); eye(P, -.04, .11, .018); eye(P, .04, .11, .018); };
const archer = P => { for (const [x, a] of [[-.26, -.04], [-.13, .03], [.04, -.02], [.14, .05]]) L(P, [x, -.17, x + a, -.4], '#8a4a22', .045); B(P, [-.3, -.06, -.22, -.0, .08, -.01, .18, -.12, .06, -.22, -.26, -.2], '#a85c2a'); L(P, [-.29, -.08, -.42, -.12, -.38, -.34], '#4a2410', .05); Pg(P, [.02, -.06, .2, -.1, .2, .18, .06, .18], skin); E(P, .13, .27, .085, .09, skin); B(P, [.04, .3, .07, .4, .19, .39, .23, .26, .14, .33], '#5a2a12', .014); eye(P, .1, .28, .012); L(P, [-.24, .36, -.36, .12, -.18, -.02], '#f2c95c', .045, GOLD); L(P, [-.24, .36, .02, .1, -.18, -.02], CREAM, .012); L(P, [-.4, .2, .14, .12], '#e8e0d0', .022); Pg(P, [-.4, .2, -.33, .24, -.34, .14], '#c4382e', .01); L(P, [.12, .12, -.08, .12, -.26, .16], skin, .045); L(P, [.14, .15, .04, .08], skin, .045); };
const goat = P => { F(P, g => { g.moveTo(-.04, .02); g.bezierCurveTo(.3, .08, .34, -.26, .08, -.26); g.bezierCurveTo(-.08, -.26, -.06, -.1, .08, -.12); g.lineTo(.04, -.19); g.bezierCurveTo(-.14, -.2, -.14, -.42, .1, -.38); g.bezierCurveTo(.46, -.34, .5, .2, .08, .16); g.closePath(); }, '#3f9a92'); Pg(P, [.06, -.23, .26, -.4, .14, -.24, .3, -.22], '#66c0b0', .014); for (const [x, y] of [[.16, .05], [.27, -.04], [.3, -.16], [.21, -.25]]) L(P, [x - .05, y, x, y - .04, x + .05, y], '#c8ece0', .014); B(P, [-.24, .1, -.04, .2, .14, .14, .08, -.06, -.14, -.08], '#f0e8da'); for (const x of [-.14, -.02]) L(P, [x, -.03, x - .06, -.18, x - .02, -.32], '#e4d8c4', .05); B(P, [-.22, .14, -.3, .3, -.18, .34, -.1, .2], '#f6f0e4'); E(P, -.29, .28, .1, .065, '#f6f0e4', .022, .4); L(P, [-.2, .34, -.1, .48, .06, .4], '#c89a48', .045); L(P, [-.25, .35, -.2, .46, -.08, .46], '#e0b864', .03); eye(P, -.27, .31, .015); L(P, [-.34, .23, -.33, .12], '#d8ccb8', .03); };
const carrier = P => { B(P, [-.3, -.4, -.2, -.08, -.02, -.04, .08, -.2, .02, -.4], '#4f86c8'); E(P, -.12, .16, .1, .11, skin); B(P, [-.24, .17, -.19, .31, -.06, .32, -.02, .2, -.12, .25], '#c4641e', .014); eye(P, -.09, .17, .012); Pg(P, [-.19, -.08, -.04, -.05, -.07, .07, -.16, .06], '#f4ead6'); B(P, [-.06, .18, .1, .34, .3, .22, .28, .02, .12, -.02, .02, .04], '#d8823a'); E(P, .06, .16, .035, .09, '#8a4a1a', .018, -.7); L(P, [.16, .3, .36, .34, .34, .14], '#b8682a', .035); for (const k of [0, 1, 2]) L(P, [.04 - k * .03, .12 + k * .02, -.02 + k * .1, -.08, .06 + k * .11, -.36], k === 1 ? '#e8f6ff' : '#8ad0f0', .035); for (const x of [-.1, .08, .26]) L(P, [x - .09, -.4, x, -.36, x + .09, -.4], '#8ad0f0', .03); L(P, [-.1, .03, .08, .02, .12, .12], skin, .045); };
const fishes = P => { const fish = (y, s, c) => { B(P, [s * -.26, y, s * -.1, y + .13, s * .12, y + .08, s * .2, y, s * .12, y - .08, s * -.1, y - .12], c); Pg(P, [s * .16, y, s * .36, y + .13, s * .3, y, s * .36, y - .13], c, .018); Pg(P, [s * -.06, y + .11, s * .04, y + .2, s * .1, y + .09], c, .014); for (let k = 0; k < 3; k++) L(P, [s * (-.02 + k * .07), y + .06, s * (.02 + k * .07), y, s * (-.02 + k * .07), y - .06], '#fff4d8', .012); eye(P, s * -.17, y + .02, .022); }; L(P, [-.26, .17, -.46, .0, .0, -.06, .46, .0, .26, -.17], G1, .022, GOLD); fish(.18, 1, '#f08a5a'); fish(-.18, -1, '#7fc8d8'); };
const SIGNS = [[ram, '#8a2233'], [bull, '#2f6a3a'], [twins, '#2f7a9a'], [crab, '#1f4a6a'], [lion, '#7a2a4a'], [maiden, '#4a6a2a'], [scales, '#5a2a78'], [scorpion, '#1a3a52'], [archer, '#1f6a5a'], [goat, '#5a3a22'], [carrier, '#20306a'], [fishes, '#0f5a70']];

// ---- suns with faces, each with a mood of its own ---------------------------------
function sun(P, i) {
  const rays = 12 + (i % 3) * 4;
  for (let k = 0; k < rays; k++) { const a = k * TAU / rays, long = k % 2 ? .46 : .6, w = 2.2 / rays; if (i % 2 && k % 2) B(P, [Math.sin(a - w * .7) * .28, Math.cos(a - w * .7) * .28, Math.sin(a + .09) * .4, Math.cos(a + .09) * .4, Math.sin(a) * .54, Math.cos(a) * .54, Math.sin(a - .09) * .4, Math.cos(a - .09) * .4, Math.sin(a + w * .7) * .28, Math.cos(a + w * .7) * .28], '#f08a22', .014, GOLD); else Pg(P, [Math.sin(a - w) * .3, Math.cos(a - w) * .3, Math.sin(a) * long, Math.cos(a) * long, Math.sin(a + w) * .3, Math.cos(a + w) * .3], G1, .014, GOLD); }
  E(P, 0, 0, .35, .35, '#ffd860', .026, 0, '#810'); E(P, 0, 0, .29, .29, null, .012);
  for (const s of [-1, 1]) dot(P, s * .18, -.05, .058, '#f08a5a99');
  const brow = (s, a, b) => L(P, [s * .05, a, s * .12, b + .03, s * .19, b], '#8a4a12', .022), open = s => { E(P, s * .11, .07, .045, .034, '#fffaf0', .012); dot(P, s * .11, .066, .023, '#2a5ac0'); dot(P, s * .11, .066, .011, '#14100c'); }, shut = (s, up) => L(P, [s * .06, .07, s * .11, .07 + up, s * .16, .07], INK, .024), lips = (a, b, c, d = -.13) => { L(P, [-a, d, 0, d - b, a, d], '#9a2a22', c); };
  L(P, [-.012, .1, -.03, -.02, .02, -.04], '#b0701c', .018);
  [() => { open(-1); open(1); brow(-1, .13, .14); brow(1, .13, .14); lips(.12, .09, .03); },
    () => { open(-1); shut(1, .04); brow(-1, .13, .15); brow(1, .16, .17); lips(.11, .07, .03); E(P, .06, -.19, .035, .045, '#e8607a', .012); },
    () => { shut(-1, -.045); shut(1, -.045); brow(-1, .13, .13); brow(1, .13, .13); E(P, 0, -.14, .03, .038, '#8a2a22', .012); word(P, 'z', .17, .2, .11, '#8a4a12'); word(P, 'z', .22, .28, .08, '#8a4a12'); },
    () => { open(-1); open(1); brow(-1, .17, .17); brow(1, .17, .17); E(P, 0, -.15, .06, .075, '#8a2a22', .016); },
    () => { shut(-1, .055); shut(1, .055); brow(-1, .15, .15); brow(1, .15, .15); F(P, g => { g.moveTo(-.15, -.09); g.quadraticCurveTo(0, -.33, .15, -.09); g.closePath(); }, '#8a2a22', .016); Pg(P, [-.11, -.095, .11, -.095, .09, -.125, -.09, -.125], '#fff8ee', 0); },
    () => { open(-1); open(1); brow(-1, .11, .17); brow(1, .11, .17); lips(.09, -.04, .03, -.17); for (const s of [-1, 1]) B(P, [0, -.08, s * .08, -.07, s * .2, -.14, s * .22, -.07, s * .16, -.14, s * .07, -.13, 0, -.11], '#a8581a', .012); },
    () => { shut(-1, .02); open(1); brow(-1, .14, .12); brow(1, .13, .18); for (const s of [-1, 1]) E(P, s * .022, -.14, .032, .028, '#d8404a', .012); star(P, .19, -.17, .05, '#d8404a', 5, NONE); },
    () => { open(-1); open(1); brow(-1, .15, .12); brow(1, .15, .12); lips(.11, .06, .03); B(P, [-.04, -.15, .05, -.15, .06, -.23, .005, -.26, -.05, -.22], '#e8607a', .012); L(P, [.005, -.17, .005, -.23], '#a02a4a', .012); }][i % 8]();
}
// the two L's of the king, turned back to back and woven, each with a token of its own above
function cypher(P, i) {
  const col = ['#f7f0dc', '#f8d070', '#f7f0dc', '#f8d070'][i % 4];
  E(P, 0, -.06, .42, .47, ['#8a1f38', '#1d6a5a', '#6a2a70', '#8a4a14', '#12306a', '#7a2a22', '#1f5a30', '#4a2a8a'][i % 8], .024); F(P, g => g.ellipse(0, -.06, .37, .42, 0, 0, TAU), null, 0); L(P, [0, .41, .001, .42], G1, .08, GOLD);
  for (let k = 0; k < 20; k++) dot(P, Math.sin(k * TAU / 20) * .42, -.06 + Math.cos(k * TAU / 20) * .47, .034);
  // left one reads forwards, the right one is its mirror, and their feet cross
  for (const s of [-1, 1]) { const q = a => a.map((v, j) => j % 2 ? v : v * s), c = s > 0 && i % 2 === 0 ? G1 : col;
    for (const [k, w] of [[INK, .03], [c, 0]]) { const l = (a, t) => L(P, q(a), k, t + w); l([-.27, .2, -.25, .34, -.11, .33, -.09, .22], .045); l([-.09, .22, -.08, .04, -.11, -.18, -.16, -.34], .09); l([-.16, -.34, -.3, -.39, -.33, -.26, -.24, -.23], .045); l([-.16, -.34, -.04, -.27, .08, -.42, .25, -.3], .065); } }
  P.c.save(); P.m.save(); for (const g of [P.c, P.m]) g.translate(0, .5); [() => crown(P, 0, 0, .7), () => fleur(P, 0, .02, .42), () => star(P, 0, 0, .17, G1, 8), () => wreath(P, 0, .02, .12), () => { for (const s of [-1, 1]) { gl(P, [s * .03, -.1, s * .2, -.02, s * .12, .14], .032); } for (const x of [-.04, 0, .04]) gl(P, [x, -.08, x, .1], .01); gl(P, [-.11, .11, .11, .11], .028); }, () => { B(P, [-.02, .02, -.22, .14, -.1, .0, -.2, -.02, 0, -.08, .12, -.02, .14, .08, .2, .06, .13, .13, .05, .09, .04, .02], '#fbf8f0'); eye(P, .11, .08, .01); L(P, [.19, .06, .25, .0], '#4a8a3a', .018); }, () => { B(P, [0, .17, -.11, .0, -.03, .02, 0, -.06, .06, .03, .11, -.01], '#ff8a2a', .012, GLOW); gilt(P, pts([-.08, -.04, .08, -.04, .02, -.2, -.02, -.2])); }, () => { F(P, g => { g.arc(0, .01, .13, -2.2, 2.2); g.arc(-.07, .01, .11, 1.85, -1.85, true); g.closePath(); }, G1, .014, GOLD); star(P, -.14, .06, .045); }][i % 8](); P.c.restore(); P.m.restore();
}
// ---- the hanging charms between the drapes --------------------------------------------
const CHARMS = [
  P => { for (const s of [-1, 1]) gl(P, [s * .04, -.14, s * .26, -.06, s * .08, .1, s * .18, .2], .04); for (const x of [-.05, 0, .05]) L(P, [x, -.12, x, .16], CREAM, .012); gl(P, [-.12, .16, .12, .16], .035); Pg(P, [-.09, -.12, .09, -.12, .05, -.2, -.05, -.2], G1, .014, GOLD); },        // lyre
  P => { for (const [a, c] of [[.5, '#2f8a5a'], [.9, '#2a5ab0'], [1.3, '#d8343c']]) L(P, [-.06, -.02, -.3, .0 + a * .1, -.24, -.2 + a * .2], c, .045); B(P, [-.12, .02, .0, -.1, .12, -.02, .14, .14, .07, .15, .03, .03], '#f4a428'); E(P, .12, .17, .06, .065, '#fbc445'); B(P, [.08, .22, .08, .29, .12, .25, .15, .3, .17, .21], '#e0343c', .012); Pg(P, [.17, .18, .25, .15, .16, .13], '#e8862a', .01); E(P, .15, .11, .022, .035, '#e0343c', .008); eye(P, .13, .18, .011); for (const x of [-.02, .06]) L(P, [x, -.08, x, -.2, x + .05, -.21], '#f4a428', .022); },   // rooster
  P => wreath(P, 0, .0, .17),
  P => { gilt(P, pts([-.07, .02, .07, .02, .015, -.22, -.015, -.22])); gl(P, [-.09, .04, .09, .04], .04); B(P, [.0, .28, -.13, .12, -.06, .05, .06, .05, .12, .14, .05, .15], '#ff7a22', .016, GLOW); B(P, [0, .2, -.05, .1, 0, .06, .05, .1], '#ffe070', 0, GLOW); },   // torch
  P => { B(P, [-.24, .02, -.1, .02, -.04, .2, .06, .06, .1, .09, .18, .14, .22, .08, .16, .03, .12, -.08, -.04, -.12, -.16, -.08, -.28, -.1], '#fbf8ee'); L(P, [-.08, .01, -.02, -.05, .07, -.02], '#a8b8d8', .016); eye(P, .17, .09, .011); Pg(P, [.21, .09, .28, .07, .2, .04], '#e8a22c', .008); L(P, [.22, .05, .3, -.08], '#4a8a3a', .02); E(P, .29, -.01, .045, .02, '#6ab04a', .008, .6); },   // dove
  P => { for (let k = -3; k <= 3; k++) { L(P, [k * .015, -.2, k * .022, -.02, k * .06, .14], '#c99a2c', .022); for (let j = 0; j < 3; j++) E(P, k * (.052 + j * .009), .11 + j * .045 - Math.abs(k) * .006, .022, .038, '#f8c844', .008, -k * .16); } L(P, [-.08, -.06, .08, -.06], '#d8343c', .055); },   // sheaf
  P => { F(P, g => { g.arc(0, .02, .2, -2.3, 2.3); g.quadraticCurveTo(.05, .02, Math.cos(-2.3) * .2, .02 + Math.sin(-2.3) * .2); }, '#f8ecb0', .02, '#440'); eye(P, .07, .1, .012); L(P, [.09, -.08, .15, -.09, .17, -.05], '#a8482a', .014); star(P, -.14, .1, .06); },   // moon
  P => { L(P, [0, .14, 0, -.19], '#c8d4e4', .05); gl(P, [-.11, .09, .11, .09], .035); F(P, g => g.arc(0, .2, .055, 0, TAU), null, .035); L(P, [-.19, -.06, -.13, -.21, 0, -.21], '#c8d4e4', .048); L(P, [.19, -.06, .13, -.21, 0, -.21], '#c8d4e4', .048); for (const s of [-1, 1]) Pg(P, [s * .24, -.02, s * .14, -.07, s * .21, -.12], '#c8d4e4', .012); },   // anchor
  P => { F(P, g => g.arc(0, .13, .09, 0, TAU), null, .075); F(P, g => g.arc(0, .13, .09, 0, TAU), null, 0); shape(P, g => { g.arc(0, .13, .11, 0, TAU); g.arc(0, .13, .055, 0, TAU, true); }, G1, GOLD); gl(P, [0, .03, 0, -.22], .045); gl(P, [0, -.21, .11, -.21], .04); gl(P, [0, -.13, .08, -.13], .035); },   // key
  P => { B(P, [-.2, -.13, -.13, -.07, -.1, .12, 0, .19, .1, .12, .13, -.07, .2, -.13], G1, .022, GOLD); gl(P, [-.13, -.02, .13, -.02], .022); dot(P, 0, -.17, .045); F(P, g => g.arc(0, .21, .035, 0, TAU), null, .028); },   // bell
  P => { star(P, 0, .02, .23, CREAM, 8, NONE); star(P, 0, .02, .12, G1, 4); dot(P, 0, .02, .045, '#d8343c'); for (const [x, y] of [[-.18, -.17], [.18, -.16], [0, -.26]]) star(P, x, y, .05); },   // star
  P => { F(P, g => { g.moveTo(0, -.2); g.bezierCurveTo(-.34, .04, -.17, .25, 0, .1); g.bezierCurveTo(.17, .25, .34, .04, 0, -.2); }, '#f46a7a', .022); L(P, [-.24, -.14, .24, .14], G1, .028, GOLD); Pg(P, [.24, .14, .14, .14, .21, .05], G1, .008, GOLD); }];   // heart
function eagle(P, i) {
  const c = ['#f4c33f', '#f7e8c0', '#e8a028', '#f4d060'][i % 4], wing = (s, up) => { for (let k = 0; k < 6; k++) E(P, s * (.18 + k * .06), (up ? .06 + k * .048 : .1 - k * .045) - .05, .045, .15 - k * .008, k % 2 ? c : mix('#a86a14', '#f4c33f', .5), .014, s * (up ? -.55 : .6), GOLD); B(P, [s * .06, .12, s * .3, up ? .3 : .16, s * .5, up ? .42 : -.04, s * .3, up ? .12 : .02, s * .08, -.04], c, .018, GOLD); };
  wing(-1, i % 4 !== 2); wing(1, i % 4 !== 1);
  for (let k = -2; k <= 2; k++) E(P, k * .05, -.29 + Math.abs(k) * .012, .032, .11, c, .012, k * .3, GOLD); B(P, [-.13, .1, 0, .18, .13, .1, .08, -.18, 0, -.24, -.08, -.18], c, .022, GOLD); for (let j = 0; j < 3; j++) for (let k = -1; k <= 1; k++) L(P, [k * .06 - .025, .03 - j * .07, k * .06, -.005 - j * .07, k * .06 + .025, .03 - j * .07], G2, .012);
  const t = i % 2 ? -1 : 1; E(P, t * .02, .25, .09, .085, '#fbf4e0'); Pg(P, [t * .08, .28, t * .2, .24, t * .18, .17, t * .13, .22, t * .08, .2], '#e8862a', .014); eye(P, t * .045, .27, .016);
  for (const s of [-1, 1]) { L(P, [s * .07, -.19, s * .12, -.3], '#e8862a', .035); for (const q of [-.04, 0, .04]) L(P, [s * .12, -.29, s * .12 + q, -.36], INK, .016); }
  [() => crown(P, 0, .43, .42), () => star(P, 0, .44, .09), () => fleur(P, 0, .44, .25), () => dot(P, 0, .43, .065)][i % 4](); gl(P, [-.2, -.36, 0, -.33, .2, -.36], .035);
}
function mask(P, i) {
  const face = ['#f2c29a', '#e8b060', '#f7ddc0', '#d89a70'][i % 4];
  if (i === 0) for (let k = 0; k < 18; k++) { const a = k * TAU / 18; E(P, Math.sin(a) * .34, Math.cos(a) * .36, .09, .09, k % 2 ? '#c4701e' : '#e0922a', .014); }      // a lion's mask
  else if (i === 1) for (let k = 0; k < 13; k++) { const a = -2.2 + k * 4.4 / 12; B(P, [Math.sin(a - .14) * .22, Math.cos(a - .14) * .22, Math.sin(a) * .5, Math.cos(a) * .5, Math.sin(a + .14) * .22, Math.cos(a + .14) * .22], k % 2 ? '#3fa08a' : '#e8e0c8', .014); }      // a plumed one
  else if (i === 2) for (const s of [-1, 1]) for (let k = 0; k < 9; k++) E(P, s * (.22 + .07 * Math.sin(k * 1.7)), .24 - k * .065, .095, .06, k % 2 ? '#e8a82c' : '#f8cc50', .012, s * .5);   // golden curls
  else for (let k = 0; k < 16; k++) { const a = k * TAU / 16; E(P, Math.sin(a) * .31, Math.cos(a) * .33, .06, .14, k % 2 ? '#4f9a48' : '#7ab854', .012, -a); }      // the green man
  E(P, 0, -.01, .23, .28, i === 3 ? '#9ac468' : face);
  for (const s of [-1, 1]) { eye(P, s * .085, .05, .028); L(P, [s * .035, .12, s * .1, i === 3 ? .1 : .15, s * .17, .12], INK, .022); dot(P, s * .13, -.07, .045, '#e8706a88'); }
  L(P, [-.015, .05, -.035, -.06, .025, -.07], '#8a4a22', .022);
  if (i === 0) { E(P, 0, -.17, .1, .08, '#7a1a22'); for (const s of [-1, 1]) Pg(P, [s * .08, -.12, s * .05, -.19, s * .02, -.12], '#fffaf0', .008); }
  else if (i === 3) { L(P, [-.1, -.14, 0, -.2, .1, -.14], '#2a4a1a', .03); for (const s of [-1, 1]) B(P, [0, -.09, s * .12, -.1, s * .22, -.2, s * .1, -.15], '#5a9a3a', .012); }
  else { L(P, [-.09, -.14, 0, i === 2 ? -.23 : -.2, .09, -.14], '#b0303a', .035); if (i === 1) for (const x of [-.06, 0, .06]) dot(P, x, .2, .026, x ? '#2a7fd0' : '#d8343c'); }
  gl(P, [-.2, -.36, 0, -.42, .2, -.36], .04); dot(P, 0, -.42, .05, '#d8343c');
}

// ---- the envelope ---------------------------------------------------------------
// the shape of the balloon as [radius, height]; every band is a piece of this one curve
const SHAPE = [[1.45, 4.15], [1.62, 4.55], [1.95, 5.05], [2.35, 5.55], [2.78, 6.15], [3.07, 6.75], [3.24, 7.35], [3.32, 7.95], [3.27, 8.55], [3.08, 9.15], [2.75, 9.7], [2.3, 10.2], [1.75, 10.65], [1.15, 10.98], [.45, 11.2]];
const rAt = y => { let i = 0; while (i < SHAPE.length - 2 && SHAPE[i + 1][1] < y) i++; const a = SHAPE[Math.max(0, i - 1)], b = SHAPE[i], c = SHAPE[i + 1], d = SHAPE[Math.min(SHAPE.length - 1, i + 2)], t = (y - b[1]) / (c[1] - b[1]); return .5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t * t + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t * t * t); };
const cut = (y0, y1) => Array.from({ length: 13 }, (_, i) => { const y = y0 + (y1 - y0) * i / 12; return [rAt(y), y]; });
const GORES = 24, gores = (t) => (Math.abs(Math.sin(t * GORES * Math.PI)) - .65) * .085;
// a band of the envelope: paint(P, put, len) where put(t, q, fn, size) draws at t of the way round and q of the way up, undistorted
function band(group, y0, y1, base, paint, o = {}) {
  const pr = cut(y0, y1), arc = [0]; for (let i = 1; i < pr.length; i++) arc.push(arc[i - 1] + Math.hypot(pr[i][0] - pr[i - 1][0], pr[i][1] - pr[i - 1][1]));
  const len = arc[12], rmax = Math.max(...pr.map(p => p[0])), radius = v => { let i = 0; while (i < 11 && arc[i + 1] < v) i++; return pr[i][0] + (pr[i + 1][0] - pr[i][0]) * (v - arc[i]) / (arc[i + 1] - arc[i]); };
  return { group, cross: round, prof: pr, bump: gores, sharp: 1.6, fine: 1.6, ...o, paint(P) {
    const { W, H } = P; shade(P, 0, 0, W, H, base[0], base[1]);
    const at = (t, q, f, size = 1) => { const y = q * H, k = rmax / radius(q * len); for (const off of [-W, 0, W]) { const x = t * W + off; if (x < -1.2 * size * k || x > W + 1.2 * size * k) continue; for (const g of [P.c, P.m]) { g.save(); g.translate(x, y); g.scale(k * size, size); } f(P); P.c.restore(); P.m.restore(); } };
    paint(P, at, len, rmax);
    // the silk gores: light down the middle of each, shade and a stitched gilt seam at the joins
    for (let i = 0; i < GORES; i++) { const x = i * W / GORES, w = W / GORES; const g = P.c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#00002a42'); g.addColorStop(.28, '#00002a00'); g.addColorStop(.5, '#ffffff1e'); g.addColorStop(.72, '#00002a00'); g.addColorStop(1, '#00002a42'); P.c.fillStyle = g; P.c.fillRect(x, 0, w, H); for (let y = .04; y < H; y += .14) box(P, x - .011, y, .022, .085, '#f0cc66', GOLD); }
  } };
}
// a gilt braid with jewels along an edge
function braid(P, y, h, jewels, n) { box(P, 0, y, P.W, h, G1, GOLD); box(P, 0, y, P.W, h * .16, G2, GOLD); box(P, 0, y + h * .84, P.W, h * .16, G2, GOLD); for (let i = 0; i < n; i++) { const x = (i + .5) * P.W / n; E(P, x, y + h / 2, h * .36, h * .3, jewels[i % jewels.length], .012); dot(P, x - h * .09, y + h * .6, h * .07, '#ffffffaa'); L(P, [x + P.W / n * .5, y + h * .2, x + P.W / n * .5, y + h * .8], G2, .03); } }
// little gilt sprigs sown all over the cloth, so no stretch of it is bare
function sown(P, at, rows, n, col, alt = 0) { for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) at((i + (j % 2) * .5) / n, (j + .5) / rows, P => (i + j * 2 + alt) % 3 ? star(P, 0, 0, .065, col, 4, NONE) : fleur(P, 0, 0, .19, col)); }

const crownPaint = (P, at, len) => {
  sown(P, at, 7, 24, '#e8d48a', 1);
  for (let i = 0; i < 12; i++) { const t = (i + .5) / 12;
    at(t, .34, P => { E(P, 0, 0, .34, .34, ['#12327a', '#8a1f38', '#12327a', '#1f6a5a'][i % 4], .024); for (let k = 0; k < 16; k++) dot(P, Math.sin(k * TAU / 16) * .34, Math.cos(k * TAU / 16) * .34, .032); [() => fleur(P, 0, 0, .55), () => crown(P, 0, -.02, .74), () => star(P, 0, 0, .25, G1, 8), () => fleur(P, 0, 0, .55, CREAM), () => { wreath(P, 0, .02, .2); fleur(P, 0, .02, .25); }, () => { star(P, 0, 0, .27, CREAM, 12, NONE); dot(P, 0, 0, .09); }][i % 6](); }, 1.05);
    at(t, .63, P => i % 2 ? fleur(P, 0, 0, .62) : crown(P, 0, 0, .62));
    at(t, .83, P => star(P, 0, 0, .17, i % 3 ? G1 : CREAM, i % 3 ? 5 : 8));
    at(i / 12, .55, P => fleur(P, 0, 0, .4, i % 2 ? CREAM : G1)); }
  // garlands of laurel swinging from point to point round the lower edge
  for (let i = 0; i < 12; i++) { for (let k = 0; k <= 10; k++) { const u = k / 10; at((i + u) / 12, .2 - Math.sin(u * Math.PI) * .085, P => { E(P, 0, 0, .085, .042, k % 2 ? '#5aa850' : '#8ac860', .01, (k % 2 ? .7 : -.7)); if (k % 3 === 2) dot(P, .02, -.05, .03, '#e04450'); }); } at(i / 12, .2, P => { Pg(P, [0, 0, -.14, .08, -.12, -.06], '#d8343c', .012); Pg(P, [0, 0, .14, .08, .12, -.06], '#d8343c', .012); L(P, [0, 0, -.06, -.18], '#d8343c', .028); L(P, [0, 0, .06, -.18], '#d8343c', .028); dot(P, 0, 0, .045); }); }
  braid(P, 0, .15, ['#d8343c', '#2a7fd0', '#2f9a5a'], 72); braid(P, P.H - .13, .13, ['#fbefd2', '#d8343c'], 18);
};
const zodiacPaint = (P, at) => {
  for (let j = 0; j < 34; j++) at(P.R(), .1 + P.R() * .8, P => star(P, 0, 0, .03 + (j % 4) * .012, '#ffe9a0', 4));
  for (let i = 0; i < 12; i++) { const t = (i + .5) / 12, [f, col] = SIGNS[i];
    at(t, .5, P => { for (let k = 0; k < 32; k++) { const a = k * TAU / 32; L(P, [Math.sin(a) * .56, Math.cos(a) * .56, Math.sin(a) * (k % 2 ? .62 : .68), Math.cos(a) * (k % 2 ? .62 : .68)], G1, .026, GOLD); } E(P, 0, 0, .58, .58, G1, .024, 0, GOLD); E(P, 0, 0, .51, .51, col, .018); E(P, 0, 0, .47, .47, mix(col, '#ffffff', .12), 0); for (let k = 0; k < 6; k++) star(P, Math.sin(k * 1.05 + i) * .39, Math.cos(k * 1.05 + i) * .39, .028, '#fff4c0', 4); P.c.save(); P.m.save(); for (const g of [P.c, P.m]) g.scale(.96, .96); f(P); P.c.restore(); P.m.restore(); }, 1.12);
    at(i / 12, .77, P => fleur(P, 0, 0, .4)); at(i / 12, .5, P => star(P, 0, 0, .12, i % 2 ? CREAM : G1, 6)); at(i / 12, .23, P => { E(P, 0, 0, .11, .11, ['#d8343c', '#2f9a5a', '#2a7fd0', '#8a3aa8'][i % 4], .016); star(P, 0, 0, .07); }); }
  braid(P, 0, .15, ['#2f9a5a', '#fbefd2'], 60); braid(P, P.H - .15, .15, ['#2a7fd0', '#d8343c'], 60);
};
const sunPaint = (P, at) => {
  sown(P, at, 6, 32, '#d8c070');
  for (let i = 0; i < 8; i++) { at((i + .25) / 8 - .03125, .51, P => sun(P, i), 1.22); at((i + .75) / 8 - .03125, .43, P => cypher(P, i), 1.0);
    for (const u of [.0, .5]) at((i + u) / 8 + .03, .86, P => fleur(P, 0, 0, .3)); at((i + .03) / 8 + .2, .12, P => star(P, 0, 0, .14, G1, 8)); }
  braid(P, 0, .13, ['#d8343c'], 64); braid(P, P.H - .2, .2, ['#2a7fd0', '#fbefd2', '#d8343c', '#fbefd2'], 48);
};
const drapePaint = (P, at, len) => {
  const reds = [['#c4202e', '#7a0f22'], ['#e0562a', '#96301a'], ['#a81848', '#64082c'], ['#d83a4a', '#8a1626']];
  sown(P, at, 5, 36, '#f0b85c', 1);
  for (let i = 0; i < 12; i++) { const t = (i + .5) / 12, [a, d] = reds[i % 4];
    at(t, .99, P => { const w = .78;
      // the swag, fold under fold
      for (const [deep, fill] of [[.92, d], [.82, a], [.62, mix('#ffb0a0', a, .7)], [.55, a], [.38, d], [.32, a], [.18, mix('#ffb0a0', a, .65)], [.13, a]]) F(P, g => { g.moveTo(-w, 0); g.bezierCurveTo(-w * .6, -deep * 1.22, w * .6, -deep * 1.22, w, 0); g.closePath(); }, fill, deep > .8 && fill === d ? .02 : 0);
      for (let k = 1; k < 12; k++) { const u = k / 12, m = 1 - u, x = -w * m ** 3 - w * 1.8 * m * m * u + w * 1.8 * m * u * u + w * u ** 3, y = -.92 * 1.22 * 3 * (m * m * u + m * u * u); if (i % 3 === 0) { L(P, [x, y, x, y - .11], G1, .022, GOLD); dot(P, x, y - .12, .02); } else if (i % 3 === 1) dot(P, x, y - .045, .038); else Pg(P, [x - .05, y, x + .05, y, x, y - .11], G1, .01, GOLD); }
      F(P, g => { g.moveTo(-w, 0); g.bezierCurveTo(-w * .6, -1.12, w * .6, -1.12, w, 0); }, null, 0); L(P, [-w, 0, -w * .6, -1.12, w * .6, -1.12, w, 0], G1, .05, GOLD);
      [() => fleur(P, 0, -.34, .4), () => star(P, 0, -.36, .15, G1, 8), () => crown(P, 0, -.34, .44), () => { dot(P, 0, -.34, .11); star(P, 0, -.34, .075, '#8a1020', 6, NONE); }][i % 4](); });
    // the knot, its tassel and the charm on a cord
    at(i / 12, .87, P => { E(P, 0, 0, .14, .13, G1, .02, 0, GOLD); star(P, 0, 0, .09, i % 2 ? '#2a5ac0' : '#2f9a5a', 6, NONE); L(P, [0, -.12, 0, -.25], G1, .03, GOLD); Pg(P, [-.05, -.23, .05, -.23, .1, -.46, -.1, -.46], G1, .014, GOLD); for (let k = -2; k <= 2; k++) L(P, [k * .022, -.27, k * .043, -.46], G2, .012); });
    at(i / 12, .32, P => { E(P, 0, 0, .33, .34, ['#1a3a8a', '#123f55', '#3a2070', '#1d5238'][i % 4], .024); for (let k = 0; k < 18; k++) dot(P, Math.sin(k * TAU / 18) * .33, Math.cos(k * TAU / 18) * .34, .03); CHARMS[i](P); }, 1.1);
    at(t, .22, P => i % 2 ? fleur(P, 0, 0, .42) : star(P, 0, 0, .15, CREAM, 6)); }
  braid(P, 0, .16, ['#2a7fd0', '#fbefd2'], 48); braid(P, P.H - .13, .13, ['#d8343c', '#2f9a5a'], 72);
};
const skirtPaint = (P, at, len) => {
  sown(P, at, 5, 28, '#e0b860', 2);
  for (let i = 0; i < 8; i++) { const t = (i + .5) / 8;
    at(t, .55, P => { if (i % 2) { E(P, 0, 0, .5, .53, ['#123c6a', '#1a5a48', '#781c38', '#26287a'][(i >> 1) % 4], .026); for (let k = 0; k < 24; k++) dot(P, Math.sin(k * TAU / 24) * .5, Math.cos(k * TAU / 24) * .53, .03); mask(P, i >> 1); } else eagle(P, i >> 1); }, 1.06);
    at(i / 8, .73, P => { gl(P, [0, -.36, 0, .12], .04); fleur(P, 0, .24, .34); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) E(P, s * .085, -.28 + k * .11, .085, .032, k % 2 ? '#5aa850' : '#8ac860', .01, s * .7); });
    at(i / 8, .27, P => { E(P, 0, 0, .16, .16, G1, .02, 0, GOLD); E(P, 0, 0, .11, .11, i % 2 ? '#d8343c' : '#2a7fd0', .014); star(P, 0, 0, .07, CREAM, 5, NONE); }); }
  for (let i = 0; i < 32; i++) { const x = i * P.W / 32, w = P.W / 32; F(P, g => { g.moveTo(x, .42); g.quadraticCurveTo(x + w / 2, .05, x + w, .42); g.closePath(); }, ['#c4202e', '#f0e4c0'][i % 2], .016); dot(P, x + w / 2, .2, .05); }
  braid(P, .36, .14, ['#2f9a5a', '#d8343c'], 40); braid(P, 0, .09, ['#fbefd2'], 60); braid(P, P.H - .17, .17, ['#d8343c', '#fbefd2', '#2a7fd0', '#fbefd2'], 36);
};

// ---- the gallery the two men stand in ----------------------------------------------
function galleryPaint(P) {
  const { W, H } = P, n = 32, w = W / n;
  for (let i = 0; i < n; i++) { box(P, i * w, 0, w, H, i % 2 ? '#f6ecd6' : '#2b59ae'); const g = P.c.createLinearGradient(i * w, 0, i * w + w, 0); g.addColorStop(0, '#00002038'); g.addColorStop(.5, '#ffffff22'); g.addColorStop(1, '#00002038'); P.c.fillStyle = g; P.c.fillRect(i * w, 0, w, H); for (let y = .26; y < H - .2; y += .21) star(P, (i + .5) * w, y, .045, i % 2 ? '#c4303a' : G1, i % 2 ? 4 : 5, i % 2 ? NONE : GOLD); }
  // red cloth looped along the top, with a gilt hem
  for (let i = 0; i < 16; i++) { const x = i * W / 16, s = W / 16; for (const [d, col] of [[.46, '#8a1424'], [.36, '#cc2a36'], [.2, '#e4545a'], [.15, '#cc2a36']]) F(P, g => { g.moveTo(x, H); g.bezierCurveTo(x + s * .15, H - d * 1.3, x + s * .85, H - d * 1.3, x + s, H); g.closePath(); }, col, 0); L(P, [x, H, x + s * .15, H - .6, x + s * .85, H - .6, x + s, H], G1, .032, GOLD); }
  // eight shields, one of each
  const badges = [P => { fleur(P, 0, 0, .46); }, P => sun(P, 0), P => CHARMS[1](P), P => crown(P, 0, 0, .66), P => CHARMS[4](P), P => star(P, 0, 0, .25, G1, 8), P => CHARMS[7](P), P => CHARMS[0](P)];
  for (let i = 0; i < 9; i++) { const x = i * W / 8, y = H * .42; for (const g of [P.c, P.m]) { g.save(); g.translate(x, y); } E(P, 0, 0, .34, .35, G1, .022, 0, GOLD); E(P, 0, 0, .28, .29, ['#8a1f38', '#14326e', '#1d6a5a', '#2a2a78', '#2a6a9a', '#7a2a22', '#1d5a6a', '#5a2a6a'][i % 8], .016); if (i % 8 === 1) for (const g of [P.c, P.m]) g.scale(.46, .46); badges[i % 8](P); P.c.restore(); P.m.restore(); }
  for (let i = 0; i < 16; i++) { const x = (i + .5) * W / 16; dot(P, x, H - .17, .06); for (const s of [-1, 1]) L(P, [x, H - .2, x + s * .07, H - .4], G1, .024, GOLD); }
  braid(P, 0, .14, ['#d8343c', '#2a7fd0'], 56); braid(P, H - .11, .11, ['#2f9a5a', '#fbefd2'], 80);
}
// ---- the launch stage, hung with flags ----------------------------------------------
function stagePaint(P) {
  const { W, H } = P, n = 8, w = W / n;
  for (let i = 0; i < 48; i++) { box(P, i * W / 48, 0, W / 48, H, i % 2 ? '#e9d3a2' : '#3f7f5a'); box(P, i * W / 48, 0, .018, H, '#00000030'); }
  for (let i = 0; i <= n; i++) { const x = i * w; box(P, x - .11, 0, .22, H, '#8a5228'); for (let y = .08; y < H; y += .16) dot(P, x, y, .03); }
  const things = [
    P => { E(P, 0, -.02, .2, .17, '#c4303a'); E(P, 0, .13, .2, .065, '#f2e2c0'); for (let k = -2; k < 2; k++) L(P, [k * .1, .08, k * .1 + .05, -.15, k * .1 + .1, .08], CREAM, .016); gl(P, [-.26, .28, -.02, .14], .028); gl(P, [.26, .28, .02, .14], .028); },     // drum
    P => { gl(P, [-.26, -.08, .14, .06], .055); Pg(P, [.1, .0, .3, .21, .33, -.03, .12, .1], G1, .016, GOLD); Pg(P, [-.14, -.04, .04, .02, .02, -.19, -.16, -.2], '#2a5ab0', .016); fleur(P, -.06, -.1, .13); },   // trumpet
    P => { L(P, [-.2, -.24, -.2, .24], '#5a3a1a', .03); Pg(P, [-.2, .24, .24, .2, .16, .1, .24, .0, -.2, .02], '#2a5ab0', .018); fleur(P, -.03, .12, .24); },    // flag
    P => { B(P, [-.21, -.14, -.14, .08, 0, .14, .14, .08, .21, -.14, 0, -.2], '#d9a94a'); for (let k = -2; k <= 2; k++) L(P, [k * .07, -.16, k * .1, .02, k * .09, .2], '#f8d060', .022); L(P, [-.18, -.04, .18, -.04], '#a8741c', .025); L(P, [.06, -.02, .24, .22], '#7a4a22', .028); },   // straw
    P => { E(P, -.05, -.02, .18, .13, '#f4eee0'); for (let k = 0; k < 9; k++) E(P, -.05 + Math.cos(k * .7) * .15, -.02 + Math.sin(k * .7) * .1, .055, .05, '#fbf7ee', .01); E(P, .16, .07, .075, .085, '#4a3a32'); eye(P, .18, .09, .014); for (const x of [-.14, .04]) L(P, [x, -.13, x, -.24], '#4a3a32', .032); },   // sheep
    P => { E(P, -.03, -.05, .18, .11, '#f8f4ea'); L(P, [.1, -.02, .16, .12], '#f8f4ea', .075); E(P, .17, .14, .075, .07, '#2f7a4a'); Pg(P, [.23, .15, .32, .11, .22, .09], '#e89a2a', .012); eye(P, .19, .16, .012); L(P, [-.1, -.03, .02, -.08, .09, -.02], '#b8a890', .018); for (const x of [-.06, .06]) L(P, [x, -.15, x, -.23], '#e89a2a', .028); },   // duck
    P => CHARMS[1](P),
    P => { E(P, 0, 0, .24, .24, '#f4ecd8'); for (let k = 0; k < 12; k++) L(P, [Math.sin(k * TAU / 12) * .18, Math.cos(k * TAU / 12) * .18, Math.sin(k * TAU / 12) * .22, Math.cos(k * TAU / 12) * .22], INK, .018); L(P, [0, 0, -.02, .16], INK, .024); L(P, [0, 0, .11, -.04], INK, .03); dot(P, 0, 0, .03); gl(P, [-.06, .27, 0, .32, .06, .27], .02); }];   // the watch: up it went at about two o'clock
  for (let i = 0; i < n; i++) { const x = (i + .5) * w; for (const g of [P.c, P.m]) { g.save(); g.translate(x, H * .44); } F(P, soft([-.42, .28, 0, .33, .42, .28, .42, -.24, 0, -.34, -.42, -.24]), ['#f6ead0', '#f2dcb0'][i % 2], .026); things[i](P); P.c.restore(); P.m.restore(); bunting(P, i * w + .1, H - .06, (i + 1) * w - .1, H - .06, .1, ['#c4303a', '#f6ecd6', '#2b59ae'], .15); }
  for (const [i, t] of [[0, 'PARIS'], [2, '1783'], [4, 'VIVE!'], [6, '21 NOV']]) word(P, t, (i + 1) * w, H * .16, .14, CREAM, { halo: '#5a2a18', gap: 0 });
  braid(P, 0, .09, ['#d8343c', '#f6ecd6'], 64); box(P, 0, H - .07, W, .07, '#a8682c'); for (let x = 0; x < W; x += .18) dot(P, x, H - .035, .022);
}

// ---- the garden and the people who came to see ---------------------------------------
const mat = (c, r = .75) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = put(new THREE.SphereGeometry(r, 14, 10), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
const rod = (a, b, r, m, r2 = r) => { const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), d = Bv.clone().sub(A), o = put(new THREE.CylinderGeometry(r2, r, d.length(), 8), m, 0, 0, 0); o.position.copy(A).add(Bv).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o; };
const stand = (G, o, a, r, face = a) => { o.position.set(Math.sin(a) * r, o.position.y, Math.cos(a) * r); o.rotation.y = face; G.add(o); return o; };

// a little person in eighteenth century dress; up: 1 points, 2 waves a hat
function person(coat, o = {}) {
  const g = new THREE.Group(), c = mat(coat), skin = mat(0xeab58e), white = mat(0xf2ede2), dark = mat(0x2c1c16), hair = mat(o.hair ?? [0xe8e2d8, 0x4a2a18, 0xc8b8a0, 0x7a4a22][coat % 4]);
  if (o.dress) { g.add(put(new THREE.CylinderGeometry(.07, .23, .4, 14), c, 0, .2, 0), put(new THREE.CylinderGeometry(.205, .235, .05, 14), white, 0, .03, 0), put(new THREE.CylinderGeometry(.075, .065, .18, 12), c, 0, .48, 0), put(new THREE.TorusGeometry(.072, .018, 6, 14).rotateX(Math.PI / 2), white, 0, .41, 0)); }
  else { for (const s of [-1, 1]) g.add(rod([s * .055, 0, 0], [s * .05, .28, 0], .028, white), ball(.04, dark, s * .058, .02, .02, 1, .6, 1.4)); g.add(put(new THREE.CylinderGeometry(.075, .14, .34, 12), c, 0, .42, 0), put(new THREE.BoxGeometry(.04, .2, .02), white, 0, .46, .098)); }
  g.add(ball(.085, skin, 0, .665, 0), ball(.092, hair, 0, .69, -.015, 1, .9, 1)); for (const s of [-1, 1]) g.add(ball(.012, dark, s * .03, .675, .08));
  for (const s of [-1, 1]) { const up = o.up && s === 1; const hand = up ? [s * .2, .8, .06] : [s * .17, .32, .02]; g.add(rod([s * .08, .54, 0], hand, .03, c, .024), ball(.028, skin, ...hand)); if (up && o.up === 2) g.add(put(new THREE.CylinderGeometry(.09, .09, .012, 3), dark, hand[0] + .02, hand[1] + .08, hand[2]), ball(.05, dark, hand[0] + .02, hand[1] + .09, hand[2], 1, .7, 1)); }
  if (o.dress) g.add(put(new THREE.CylinderGeometry(.14, .14, .015, 16), mat(o.hat ?? 0xf0d890), 0, .755, 0), ball(.075, mat(o.hat ?? 0xf0d890), 0, .77, 0, 1, .65, 1), put(new THREE.TorusGeometry(.076, .014, 6, 14).rotateX(Math.PI / 2), mat(0xc4303a), 0, .77, 0), ball(.035, white, .07, .8, 0));
  else if (o.up !== 2) g.add(put(new THREE.CylinderGeometry(.135, .135, .014, 3), dark, 0, .755, 0), ball(.075, dark, 0, .76, 0, 1, .65, 1));
  return g;
}
function animal(kind) {
  const g = new THREE.Group(), white = mat(0xf4efe2, .95), dark = mat(0x3a2a22), orange = mat(0xe8942a), red = mat(0xcc2a30);
  if (kind === 'sheep') { g.add(ball(.2, white, 0, .27, 0, 1.35, 1, 1)); for (let k = 0; k < 11; k++) g.add(ball(.09, white, Math.cos(k * 1.9) * .19, .3 + Math.sin(k * 2.7) * .09, Math.sin(k * 1.9) * .13)); g.add(ball(.1, dark, .32, .38, 0, 1, 1.1, .9)); for (const s of [-1, 1]) g.add(ball(.035, dark, .3, .43, s * .11, 1.5, .6, .8)); for (const [x, z] of [[-.16, -.09], [-.16, .09], [.16, -.09], [.16, .09]]) g.add(rod([x, 0, z], [x, .18, z], .03, dark)); }
  else if (kind === 'duck') { g.add(ball(.13, white, 0, .14, 0, 1.35, .9, 1), ball(.075, mat(0x2f7a4a), .18, .3, 0), rod([.1, .17, 0], [.17, .28, 0], .04, white), put(new THREE.ConeGeometry(.03, .1, 8).rotateZ(-Math.PI / 2), orange, .28, .29, 0), put(new THREE.ConeGeometry(.06, .14, 8).rotateZ(1.1), white, -.2, .18, 0)); for (const s of [-1, 1]) g.add(rod([0, 0, s * .05], [0, .08, s * .05], .018, orange)); }
  else if (kind === 'rooster') { g.add(ball(.12, orange, 0, .23, 0, 1.2, 1, .9), ball(.07, mat(0xf4c040), .13, .39, 0), put(new THREE.ConeGeometry(.025, .07, 8).rotateZ(-Math.PI / 2), mat(0xf0d040), .22, .38, 0)); for (let k = 0; k < 3; k++) g.add(ball(.025, red, .09 + k * .04, .47, 0)); [0x2f7a4a, 0x2a4a9a, 0xaa2a30].forEach((c, k) => { const t = put(new THREE.TorusGeometry(.11 + k * .02, .018, 6, 14, 2.2), mat(c), -.13 - k * .01, .24, (k - 1) * .035); t.rotation.z = .6; g.add(t); }); for (const s of [-1, 1]) g.add(rod([0, 0, s * .04], [0, .15, s * .04], .014, orange)); }
  else { const fur = mat(0x9a6a3a); g.add(ball(.11, fur, 0, .22, 0, 1.5, .9, .85), ball(.09, fur, .2, .34, 0), ball(.05, white, .29, .31, 0, 1.2, .8, .9), ball(.018, dark, .34, .32, 0), rod([-.15, .26, 0], [-.27, .42, 0], .025, fur, .012), put(new THREE.TorusGeometry(.075, .014, 6, 14).rotateY(Math.PI / 2), red, .14, .29, 0)); for (const s of [-1, 1]) g.add(ball(.04, mat(0x6a4020), .18, .39, s * .08, .8, 1.5, .6)); for (const [x, z] of [[-.1, -.05], [-.1, .05], [.11, -.05], [.11, .05]]) g.add(rod([x, 0, z], [x, .17, z], .022, fur)); }
  return g;
}
function carriage() {
  const g = new THREE.Group(), body = mat(0x1f5a48, .4), red = mat(0xb02a30, .45), dark = mat(0x2c1c16), horse = mat(0x8a5030), gm = gold();
  g.add(put(new THREE.BoxGeometry(.66, .34, .42), body, -.25, .5, 0), put(new THREE.CylinderGeometry(.21, .21, .66, 16, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), body, -.25, .34, 0), put(new THREE.BoxGeometry(.72, .05, .48), gm, -.25, .69, 0));
  for (const s of [-1, 1]) { g.add(put(new THREE.BoxGeometry(.2, .19, .012), new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffb050, emissiveIntensity: .5 }), -.25, .53, s * .215), put(new THREE.TorusGeometry(.12, .016, 6, 4).rotateZ(Math.PI / 4), gm, -.25, .53, s * .22));
    for (const [x, r] of [[-.53, .25], [.06, .18]]) { g.add(put(new THREE.TorusGeometry(r, .028, 8, 24), red, x, r, s * .28), ball(.045, gm, x, r, s * .28)); for (let k = 0; k < 4; k++) g.add(rod([x - Math.cos(k * .785) * r, r - Math.sin(k * .785) * r, s * .28], [x + Math.cos(k * .785) * r, r + Math.sin(k * .785) * r, s * .28], .012, red)); } }
  g.add(ball(.19, horse, .65, .45, 0, 1.5, .95, .8), rod([.85, .5, 0], [1.0, .78, 0], .09, horse, .065), ball(.085, horse, 1.05, .8, 0, 1.6, .85, .8), ball(.05, dark, .9, .7, 0, .7, 2.2, .6), rod([.4, .5, 0], [.28, .22, 0], .045, dark, .02)); for (const s of [-1, 1]) g.add(put(new THREE.ConeGeometry(.025, .09, 6), horse, 1.0, .9, s * .045), rod([.48, 0, s * .1], [.5, .36, s * .09], .032, horse), rod([.83, 0, s * .1], [.8, .36, s * .09], .032, horse), rod([.05, .36, s * .13], [.75, .4, s * .15], .012, dark));
  const driver = person(0x2a3a8a); driver.scale.setScalar(.65); driver.position.set(.13, .42, 0); driver.rotation.y = Math.PI / 2; g.add(driver);
  return g;
}
function decor() {
  const G = new THREE.Group(), gm = gold(), rope = mat(0xd8bc80), wood = mat(0x8a5228), R = rnd(12);
  // lawn, gravel walks and parterres, painted on the ground
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d', { willReadFrequently: true }), m = 512, u = 1024 / 10.4, circ = (r, col) => { x.fillStyle = col; x.beginPath(); x.arc(m, m, r * u, 0, TAU); x.fill(); };
  circ(5.2, '#5c9438'); for (let i = 0; i < 9000; i++) { x.fillStyle = ['#70aa44', '#4c822e', '#86ba50'][i % 3]; x.fillRect(R() * 1024, R() * 1024, 3, 7); }
  circ(3.55, '#e2c890'); circ(3.0, '#d5b87c'); x.strokeStyle = '#e2c890'; x.lineWidth = .62 * u; for (let k = 0; k < 4; k++) { const a = k * TAU / 4; x.beginPath(); x.moveTo(m, m); x.lineTo(m + Math.sin(a) * 5.2 * u, m + Math.cos(a) * 5.2 * u); x.stroke(); }
  for (let i = 0; i < 5000; i++) { const a = R() * TAU, r = R() * 3.55; x.fillStyle = ['#b89660', '#f4e2b4', '#a88450'][i % 3]; x.fillRect(m + Math.sin(a) * r * u, m + Math.cos(a) * r * u, 3, 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const lawn = put(new THREE.CircleGeometry(5.15, 80), new THREE.MeshStandardMaterial({ map: t, roughness: .95 }), 0, .02, 0); lawn.rotation.x = -Math.PI / 2; G.add(lawn);
  const hedge = mat(0x2f6a30, .95), leaf = mat(0x3f8238, .95), blooms = [0xe8435a, 0xffd04d, 0xf4f0e8, 0xb860c8].map(v => mat(v, .7));
  for (let q = 0; q < 4; q++) { const a0 = q * TAU / 4 + .22, span = TAU / 4 - .44;
    for (let k = 0; k <= 14; k++) { const a = a0 + span * k / 14; stand(G, ball(.13, k % 2 ? hedge : leaf, 0, .13, 0, 1.25, 1, 1), a, 4.35); if (k % 2 === 0 && k > 1 && k < 13) { stand(G, ball(.09, leaf, 0, .07, 0), a, 3.9); for (let j = 0; j < 3; j++) { const o = ball(.038, blooms[(q + j + k / 2) % 4], 0, .16, 0); stand(G, o, a + (j - 1) * .024, 3.9 + (j === 1 ? .07 : -.04)); } } }
    for (const e of [a0 - .02, a0 + span + .02]) { stand(G, put(new THREE.ConeGeometry(.17, .65, 10), hedge, 0, .33, 0), e, 4.33); stand(G, ball(.07, gm, 0, .7, 0), e, 4.33); } }
  // orange trees in tubs and a few tall ones at the back of the garden
  for (let q = 0; q < 4; q++) for (const d of [-.3, .3]) { const a = q * TAU / 4 + TAU / 8 + d, z = 4.75; stand(G, put(new THREE.BoxGeometry(.3, .26, .3), mat(0x2b59ae, .5), 0, .15, 0), a, z); stand(G, put(new THREE.BoxGeometry(.34, .05, .34), gm, 0, .29, 0), a, z); stand(G, rod([0, .29, 0], [0, .55, 0], .03, wood), a, z); const top = new THREE.Group(); top.add(ball(.23, leaf, 0, .72, 0)); for (let k = 0; k < 9; k++) top.add(ball(.045, mat(0xf0902a, .6), Math.cos(k * 2.4) * .19, .72 + Math.sin(k * 1.7) * .14, Math.sin(k * 2.4) * .19)); stand(G, top, a, z); }
  for (const [a, s, col] of [[2.75, 1.25, 0x4f8a3a], [3.55, 1.05, 0xd0882c], [-2.2, .9, 0x6a9a3c], [1.95, .85, 0xc4642c]]) tree(G, Math.sin(a) * 4.55, Math.cos(a) * 4.55, .02, s, col);
  // the stage floor, its steps, the straw fire and the guy ropes that hold the gallery down
  const planks = put(new THREE.CylinderGeometry(2.46, 2.46, .06, 48), mat(0xb8824a, .85), 0, .83, 0); G.add(planks, put(new THREE.TorusGeometry(2.52, .05, 8, 64).rotateX(Math.PI / 2), gm, 0, .86, 0));
  // a painted cloth over the boards, and what the ground crew left on it
  { const c = document.createElement('canvas'); c.width = c.height = 768; const q = c.getContext('2d', { willReadFrequently: true }), m = 384, u = 768 / 4.8, P = { c: q, m: document.createElement('canvas').getContext('2d', { willReadFrequently: true }) }, d = (r, col) => { q.fillStyle = col; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill(); };
    q.setTransform(u, 0, 0, -u, m, m); d(2.4, '#8a5a2e'); for (let k = -6; k <= 6; k++) L(P, [k * .36, -2.4, k * .36, 2.4], '#6a4020', .02); d(1.96, '#f0dcae'); d(1.86, '#2b4f9a'); for (let k = 0; k < 28; k++) { const a = k * TAU / 28; q.save(); q.translate(Math.sin(a) * 1.65, Math.cos(a) * 1.65); q.rotate(-a); if (k % 2) star(P, 0, 0, .1); else fleur(P, 0, 0, .3); q.restore(); } d(1.42, '#f0dcae'); d(1.34, '#a82834'); for (let k = 0; k < 16; k++) { const a = k * TAU / 16; Pg(P, [Math.sin(a - .14) * .75, Math.cos(a - .14) * .75, Math.sin(a) * 1.3, Math.cos(a) * 1.3, Math.sin(a + .14) * .75, Math.cos(a + .14) * .75], k % 2 ? '#e6b23f' : '#f6ecd6', .02); } d(.82, '#e0b85c'); d(.55, '#5a3a22');
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const o = put(new THREE.CircleGeometry(2.4, 64), new THREE.MeshStandardMaterial({ map: t, roughness: .9 }), 0, .866, 0); o.rotation.x = -Math.PI / 2; G.add(o); }
  for (let k = 0; k < 14; k++) { const a = k * TAU / 14; G.add(ball(.09, mat(0x8a8078), Math.sin(a) * .62, .91, Math.cos(a) * .62, 1, .65, 1)); }
  for (const [a, rr] of [[1.1, 1.55], [1.32, 1.9], [4.0, 1.7], [-1.35, 1.6]]) { stand(G, put(new THREE.BoxGeometry(.46, .26, .3), mat(0xd9b04a, .95), 0, 1.0, 0), a, rr, a + .5); stand(G, put(new THREE.BoxGeometry(.06, .272, .312), mat(0x8a5a22), 0, 1.0, 0), a, rr, a + .5); }
  for (const [a, rr] of [[2.3, 1.75], [-2.4, 1.8]]) { stand(G, put(new THREE.CylinderGeometry(.19, .19, .4, 14), wood, 0, 1.07, 0), a, rr); for (const y of [.96, 1.18]) stand(G, put(new THREE.TorusGeometry(.195, .018, 6, 18).rotateX(Math.PI / 2), mat(0x3a3e48, .4), 0, y, 0), a, rr); }
  for (const [a, rr, col] of [[.75, 1.75, 0x2a3a8a], [-.8, 1.8, 0x3f8a52], [3.3, 1.7, 0xd8952c]]) { const p = person(col, { up: 1 }); p.scale.setScalar(.85); p.position.y = .86; stand(G, p, a, rr, a + Math.PI); }
  for (let k = 0; k < 7; k++) { const puff = ball(.1 + k * .022, new THREE.MeshStandardMaterial({ color: 0xe8e0d8, roughness: 1, transparent: true, opacity: .5 - k * .05 }), Math.sin(k * 2.2) * .14, 1.42 + k * .17, Math.cos(k * 2.2) * .14, 1, .8, 1); puff.castShadow = false; G.add(puff); }
  for (let k = 0; k < 3; k++) stand(G, put(new THREE.BoxGeometry(.9, .2, .24), mat(0xd9b06a), 0, .7 - k * .24, 0), .0, 2.62 + k * .24);
  const flame = (col, e) => new THREE.MeshStandardMaterial({ color: col, emissive: e, emissiveIntensity: 1, roughness: .6 }), orange = flame(0xffa030, 0xe85a10), yellow = flame(0xffe070, 0xffb020);
  for (let k = 0; k < 26; k++) { const a = R() * TAU, r = R() * .75, s = put(new THREE.CylinderGeometry(.012, .012, .5, 4), mat(0xe0b850), Math.sin(a) * r, .92 + R() * .1, Math.cos(a) * r); s.rotation.set(1.3 + R() * .4, R() * 3, 0); G.add(s); }
  for (let k = 0; k < 7; k++) { const a = k * .9, r = k ? .24 : 0; G.add(put(new THREE.ConeGeometry(.14, .5 - (k % 3) * .1, 8), k % 2 ? orange : yellow, Math.sin(a) * r, 1.14 - (k % 3) * .05, Math.cos(a) * r)); }
  for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + .35, A = [Math.sin(a) * 2.4, .86, Math.cos(a) * 2.4], Bp = [Math.sin(a) * 2.03, 2.55, Math.cos(a) * 2.03]; G.add(rod(A, Bp, .016, rope), ball(.06, wood, ...A)); }
  // the gallery: floor, rails, the iron grate with its fire, and the ropes up to the balloon
  const floor = put(new THREE.RingGeometry(.7, 1.96, 48).rotateX(-Math.PI / 2), mat(0xc8985c, .9), 0, 2.56, 0); floor.material.side = THREE.DoubleSide; G.add(floor);
  for (const [r, y, tube] of [[2.04, 2.52, .055], [2.1, 3.48, .055], [.72, 2.56, .04]]) G.add(put(new THREE.TorusGeometry(r, tube, 8, 64).rotateX(Math.PI / 2), r > 1 ? gm : mat(0x33363e, .4), 0, y, 0));
  const iron = mat(0x3a3e48, .45);
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 64; const q = c.getContext('2d', { willReadFrequently: true }); for (let i = 0; i < 64; i++) { q.fillStyle = i % 2 ? '#8a2432' : '#a83440'; q.fillRect(i * 16, 0, 16, 64); } q.fillStyle = '#d9a53c'; q.fillRect(0, 0, 1024, 7); for (let i = 0; i < 64; i++) { q.beginPath(); q.arc(i * 16 + 8, 34, 3, 0, TAU); q.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const o = put(new THREE.CylinderGeometry(1.86, 1.83, .86, 64, 1, true), new THREE.MeshStandardMaterial({ map: t, roughness: .9, side: THREE.BackSide }), 0, 2.99, 0); o.castShadow = false; G.add(o); }
  for (let k = 0; k < 8; k++) { const a = k * TAU / 8; G.add(rod([Math.sin(a) * .72, 2.56, Math.cos(a) * .72], [Math.sin(a) * .42, 3.25, Math.cos(a) * .42], .025, iron)); }
  G.add(put(new THREE.CylinderGeometry(.55, .4, .3, 12, 1, true), new THREE.MeshStandardMaterial({ color: 0x4a4e58, roughness: .4, side: THREE.DoubleSide, wireframe: true }), 0, 3.38, 0), put(new THREE.TorusGeometry(.55, .035, 6, 24).rotateX(Math.PI / 2), iron, 0, 3.54, 0));
  for (let k = 0; k < 9; k++) { const a = k * .8, r = k ? .26 : 0, h = .75 - (k % 3) * .13; G.add(put(new THREE.ConeGeometry(.15, h, 8), k % 2 ? orange : yellow, Math.sin(a) * r, 3.45 + h / 2, Math.cos(a) * r)); }
  for (let k = 0; k < 16; k++) { const a = (k + .5) * TAU / 16; G.add(rod([Math.sin(a) * 2.08, 3.48, Math.cos(a) * 2.08], [Math.sin(a) * 1.45, 4.2, Math.cos(a) * 1.45], .014, rope), ball(.04, gm, Math.sin(a) * 2.1, 3.5, Math.cos(a) * 2.1)); }
  // the mouth of the balloon, glowing from the fire inside
  G.add(put(new THREE.TorusGeometry(1.46, .075, 10, 64).rotateX(Math.PI / 2), gm, 0, 4.14, 0), put(new THREE.CircleGeometry(1.36, 48).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x7a3414, emissive: 0xc85a18, emissiveIntensity: .7 }), 0, 4.2, 0));
  // the two travellers, waving their hats
  [[.42, 0x1f4a9a], [.42 + Math.PI, 0xa82a34]].forEach(([a, col], i) => { const p = person(col, { up: 2, hair: i ? 0x4a2a18 : 0xe8e2d8 }); p.scale.setScalar(1.55); p.position.y = 2.9; stand(G, p, a, 1.6); stand(G, put(new THREE.CylinderGeometry(.24, .28, .34, 12), wood, 0, 2.74, 0), a, 1.6); });
  // the crown of the balloon
  G.add(put(new THREE.CylinderGeometry(.2, .5, .14, 32), gm, 0, 11.23, 0), put(new THREE.TorusGeometry(.47, .05, 8, 40).rotateX(Math.PI / 2), gm, 0, 11.2, 0));
  // a crowd, looking up
  const coats = [0xc43a42, 0x2f6fb0, 0x3f8a52, 0xd8952c, 0x7a4a98, 0xe8789a, 0x2a8a8a, 0x8a4a2a, 0xf0d060, 0x4a5a8a];
  const spots = [[.3, 3.25], [.44, 3.5], [.62, 3.15], [-.3, 3.3], [-.48, 3.1], [-.66, 3.45], [1.0, 3.3], [1.14, 3.05], [-1.05, 3.2], [-1.22, 3.45], [2.0, 3.2], [2.18, 3.4], [2.55, 3.1], [2.95, 3.3], [3.4, 3.2], [3.85, 3.4], [4.0, 3.1], [-2.0, 3.35], [-1.85, 3.05], [.14, 4.0], [-.16, 4.5]];
  spots.forEach(([a, r], i) => { const kid = i % 6 === 4, p = person(coats[(i * 7) % 10], { dress: i % 3 === 1, up: i % 5 === 0 ? 2 : i % 2 ? 1 : 0, hat: [0xf0d890, 0xe8a0b0, 0x9ac4e0][i % 3] }); p.scale.setScalar(kid ? .65 : .92 + (i % 3) * .05); p.position.y = .03; stand(G, p, a, r, a + Math.PI + (i % 3 - 1) * .35); });
  stand(G, animal('dog'), .76, 3.45, .76 + 1.9); stand(G, animal('sheep'), -.9, 3.5, -.9 + 1.2); stand(G, animal('duck'), -.8, 3.05, -.8 - 1.6); stand(G, animal('rooster'), -1.4, 3.1, -1.4 + 2);
  stand(G, carriage(), 1.6, 3.95, 1.6);
  // lanterns on posts where the walks begin, and a flag by the steps
  const lamp = flame(0xffe3a0, 0xffb84a);
  for (let k = 0; k < 8; k++) { const a = Math.floor(k / 2) * TAU / 4 + (k % 2 ? .12 : -.12), z = 4.0; stand(G, rod([0, 0, 0], [0, .95, 0], .028, iron), a, z); stand(G, put(new THREE.CylinderGeometry(.09, .065, .17, 8), lamp, 0, 1.03, 0), a, z); stand(G, put(new THREE.ConeGeometry(.13, .11, 8), gm, 0, 1.17, 0), a, z); }
  for (const s of [-1, 1]) { const f = new THREE.Group(); f.add(rod([0, 0, 0], [0, 1.5, 0], .025, wood), ball(.05, gm, 0, 1.53, 0), put(new THREE.BoxGeometry(.48, .3, .012), mat(s < 0 ? 0x2b59ae : 0xc4303a), s * .25, 1.32, 0), ball(.055, gm, s * .25, 1.32, .012, 1, 1, .3)); stand(G, f, s * .2, 2.75, 0); }
  return G;
}

export default {
  id: 'balloon', name: 'The first balloon', where: 'Paris, November 21, 1783', wide: 11, tall: 13, base: 5.3, sizes: [58, 100, 172], level: 'Bigger', cover: { bg: '#e9b184', yaw: .3, pitch: -.17, zoom: .89, y: .4 },
  groups: ['The crown', 'The zodiac', 'The golden suns', 'The red drapes', 'The skirt', 'The gallery', 'The launch stage'],
  parts: [
    band(0, 9.75, 11.2, ['#4f8ad4', '#2a62b8'], crownPaint, { minC: 6, tip: [0, 11.28, 0], size: 1 }),
    band(1, 8.45, 9.75, ['#152a66', '#1a2f70'], zodiacPaint, { minC: 8 }),
    band(2, 6.95, 8.45, ['#2346a8', '#2b52b8'], sunPaint, { minC: 8 }),
    band(3, 5.5, 6.95, ['#8a1c30', '#e0a038'], drapePaint, { minC: 8 }),
    band(4, 4.15, 5.5, ['#4a2468', '#5c2c80'], skirtPaint, { minC: 7 }),
    { group: 5, cross: round, prof: [[2.0, 2.55], [2.04, 3.0], [2.1, 3.46]], minC: 8, paint: galleryPaint, sharp: 1.5, fine: 1.4, bump: t => Math.cos(t * 32 * TAU) * .018 },
    { group: 6, cross: round, prof: [[2.55, .03], [2.52, .45], [2.5, .84]], minC: 8, paint: stagePaint, sharp: 1.4, fine: 1.2 }],
  decor,
  topper: s => { const G = new THREE.Group(), m = gold(); G.add(put(new THREE.SphereGeometry(.2 * s, 18, 14), m, 0, .2 * s, 0), put(new THREE.TorusGeometry(.2 * s, .035 * s, 8, 24).rotateX(Math.PI / 2), m, 0, .2 * s, 0), put(new THREE.CylinderGeometry(.02 * s, .02 * s, .75 * s, 8), m, 0, .72 * s, 0), put(new THREE.SphereGeometry(.06 * s, 10, 8), m, 0, 1.12 * s, 0)); const f = put(new THREE.ConeGeometry(.2 * s, .95 * s, 3).rotateZ(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1f3f9a, roughness: .6 }), .49 * s, .9 * s, 0); f.scale.z = .08; G.add(f); for (const [x, q] of [[.16, .06], [.36, .045], [.54, .033]]) G.add(put(new THREE.SphereGeometry(q * s, 8, 6), m, x * s, .9 * s, .016 * s), put(new THREE.SphereGeometry(q * s, 8, 6), m, x * s, .9 * s, -.016 * s)); return G; },
  night: 'magic'
};
