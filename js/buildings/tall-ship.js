import * as THREE from 'three';
import { arch, box, each, GLOW, GOLD, gold, lantern, lump, mark, NONE, outline, plain, put, rect, ring, shade, shape, star, TAU } from '../paint.js';

// ---- The tall ship: our own "Golden Swan", out of Amsterdam -------------------
// A great ship in the manner of the 1600s. It runs along x, bow to the right. The yards are braced so the sails show from the side.
const RED = '#b8262e', DRED = '#6f141c', BLUE = '#1f4a92', NAVY = '#122755', GRN = '#1f7458', DGRN = '#104636', OCH = '#e0a135', GILT = '#f2c14e', CREAM = '#f8ecd2', INK = '#231a1c', SKY = '#8fd0e4', PINK = '#ef7d9a', TEAL = '#1d9a9a', SKIN = '#e8b48e';
const dot = (P, x, y, r, col, mat) => shape(P, g => g.arc(x, y, r, 0, TAU), col, mat);
const oval = (P, x, y, rx, ry, col, mat, a = 0) => shape(P, g => g.ellipse(x, y, rx, ry, a, 0, TAU), col, mat);
const poly = (P, pts, col, mat) => shape(P, g => { pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); }, col, mat);
const stroke = (P, f, w, col, mat = NONE) => { for (const [g, k] of [[P.c, col], [P.m, mat]]) { g.beginPath(); f(g); g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = k; g.stroke(); } };
function words(P, t, x, y, s, col = GILT, max = 9, shad = INK, mat = GOLD) { for (const [d, c, m] of [[.035, shad, NONE], [0, col, mat]]) for (const [g, k] of [[P.c, c], [P.m, m]]) { g.save(); g.translate(x + d * s * 1.2, y - d * s * 1.2); g.scale(s / 100, -s / 100); g.font = '900 100px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = k; g.fillText(t, 0, 0, max / s * 100); g.restore(); } }
const band = (P, y, h = .09) => { box(P, 0, y - h / 2 - .025, P.W, h + .05, INK); box(P, 0, y - h / 2, P.W, h, GILT, GOLD); box(P, 0, y + h * .12, P.W, h * .2, '#fff0b8', GOLD); };
function scroll(P, x, y, r, s = 1, col = GILT) { stroke(P, g => { g.moveTo(x - r * 1.7 * s, y - r * .1); g.quadraticCurveTo(x - r * .7 * s, y - r * .9, x, y); g.arc(x + s * r * .38, y, r * .38, s > 0 ? Math.PI : 0, s > 0 ? -.6 * Math.PI : 1.6 * Math.PI, s > 0); }, r * .17, col, GOLD); oval(P, x - .9 * r * s, y - r * .5, r * .25, r * .11, col, GOLD, -.6 * s); }
// ---- carved and painted figures, about s tall
function lion(P, x, y, s, f = 1, col = GILT) { const q = (a, b) => [x + a * s * f, y + b * s]; oval(P, ...q(-.12, -.08), .25 * s, .17 * s, col, GOLD); for (const [a, b, c, d] of [[-.28, -.14, -.38, -.4], [-.04, -.18, .04, -.4], [.14, 0, .42, -.12], [.14, .06, .4, .14]]) stroke(P, g => { g.moveTo(...q(a, b)); g.lineTo(...q(c, d)); }, .085 * s, col, GOLD); stroke(P, g => { g.moveTo(...q(-.32, -.06)); g.quadraticCurveTo(...q(-.58, .1), ...q(-.38, .3)); }, .05 * s, col, GOLD); dot(P, ...q(-.37, .32), .065 * s, '#c8801e', GOLD); for (let k = 0; k < 9; k++) { const a = k * TAU / 9; dot(P, x + (.14 * f + Math.cos(a) * .15) * s, y + (.16 + Math.sin(a) * .15) * s, .085 * s, k % 2 ? '#c8801e' : '#dd9a2c', GOLD); } dot(P, ...q(.16, .16), .13 * s, col, GOLD); dot(P, ...q(.2, .2), .022 * s, INK); dot(P, ...q(.27, .12), .03 * s, INK); stroke(P, g => { g.moveTo(...q(.28, .08)); g.lineTo(...q(.19, .06)); }, .025 * s, RED); }
function mermaid(P, x, y, s, f = 1, hair = '#d8641e') { const q = (a, b) => [x + a * s * f, y + b * s]; stroke(P, g => { g.moveTo(...q(0, .02)); g.bezierCurveTo(...q(.02, -.34), ...q(-.3, -.32), ...q(-.4, -.16)); }, .16 * s, TEAL); for (let k = 0; k < 4; k++) dot(P, ...q(-.02 - k * .09, -.14 - k * .06 + k * k * .014), .035 * s, k % 2 ? '#7fe0c8' : GILT); poly(P, [q(-.38, -.18), q(-.56, -.04), q(-.48, -.18), q(-.56, -.32)], '#35c0a8'); stroke(P, g => { g.moveTo(...q(0, .02)); g.lineTo(...q(0, .24)); }, .15 * s, SKIN); dot(P, ...q(-.01, .36), .13 * s, hair); stroke(P, g => { g.moveTo(...q(-.06, .34)); g.quadraticCurveTo(...q(-.2, .12), ...q(-.12, .02)); }, .08 * s, hair); dot(P, ...q(.02, .35), .095 * s, SKIN); dot(P, ...q(.05, .36), .016 * s, INK); for (const d of [-1, 1]) dot(P, x + d * .045 * s, y + .17 * s, .045 * s, GILT, GOLD); stroke(P, g => { g.moveTo(...q(.03, .2)); g.lineTo(...q(.22, .14)); g.lineTo(...q(.3, .34)); }, .05 * s, SKIN); dot(P, ...q(.32, .42), .08 * s, GILT, GOLD); }
function king(P, x, y, s, robe = BLUE) { poly(P, [[x - .22 * s, y - .42 * s], [x + .22 * s, y - .42 * s], [x + .12 * s, y + .12 * s], [x - .12 * s, y + .12 * s]], robe); box(P, x - .03 * s, y - .42 * s, .06 * s, .52 * s, GILT, GOLD); box(P, x - .22 * s, y - .42 * s, .44 * s, .06 * s, CREAM); dot(P, x, y + .2 * s, .12 * s, SKIN); poly(P, [[x - .11 * s, y + .17 * s], [x, y - .04 * s], [x + .11 * s, y + .17 * s], [x, y + .12 * s]], '#f2ede2'); for (const d of [-1, 1]) dot(P, x + d * .045 * s, y + .23 * s, .018 * s, INK); mark(P, x, y + .36 * s, .12 * s, 'crown', GILT); stroke(P, g => { g.moveTo(x + .2 * s, y - .3 * s); g.lineTo(x + .2 * s, y + .28 * s); }, .035 * s, GILT, GOLD); dot(P, x + .2 * s, y + .32 * s, .05 * s, RED); }
function shell(P, x, y, r, col = GILT) { shape(P, g => { g.moveTo(x, y - r * .6); for (let k = 0; k <= 7; k++) { const a = -1.45 + k * .414; g.lineTo(x + Math.sin(a) * r, y - r * .25 + Math.cos(a) * r); if (k < 7) g.quadraticCurveTo(x + Math.sin(a + .207) * r * 1.2, y - r * .25 + Math.cos(a + .207) * r * 1.2, x + Math.sin(a + .414) * r, y - r * .25 + Math.cos(a + .414) * r); } g.closePath(); }, col, GOLD); for (let k = 0; k < 7; k++) { const a = -1.25 + k * .416; stroke(P, g => { g.moveTo(x, y - r * .5); g.lineTo(x + Math.sin(a) * r * .9, y - r * .25 + Math.cos(a) * r * .9); }, r * .07, '#a8701a', GOLD); } }
function swan(P, x, y, s, col = '#fffaf0', f = 1) { const q = (a, b) => [x + a * s * f, y + b * s]; shape(P, g => { g.moveTo(...q(-.42, .02)); g.quadraticCurveTo(...q(-.3, -.3), ...q(.1, -.24)); g.quadraticCurveTo(...q(.3, -.18), ...q(.24, .02)); g.quadraticCurveTo(...q(0, .08), ...q(-.42, .02)); }, col); stroke(P, g => { g.moveTo(...q(.18, -.08)); g.bezierCurveTo(...q(.42, .08), ...q(.06, .2), ...q(.22, .36)); }, .085 * s, col); dot(P, ...q(.24, .37), .065 * s, col); poly(P, [q(.28, .41), q(.45, .31), q(.27, .32)], '#ee8a1e'); dot(P, ...q(.255, .385), .016 * s, INK); shape(P, g => { g.moveTo(...q(-.3, -.04)); g.quadraticCurveTo(...q(-.34, .34), ...q(-.02, .38)); g.quadraticCurveTo(...q(-.08, .24), ...q(.02, .22)); g.quadraticCurveTo(...q(-.06, .12), ...q(.1, .02)); g.quadraticCurveTo(...q(-.08, -.14), ...q(-.3, -.04)); }, col); for (let k = 0; k < 3; k++) stroke(P, g => { g.moveTo(...q(-.24 + k * .08, -.01 + k * .01)); g.quadraticCurveTo(...q(-.24 + k * .08, .2 + k * .03), ...q(-.08 + k * .05, .28 + k * .01)); }, .015 * s, '#b8c4d8'); }
const fish = (P, x, y, s, col = '#e8842a', f = 1) => { oval(P, x, y, .3 * s, .14 * s, col); poly(P, [[x - .25 * s * f, y], [x - .46 * s * f, y + .15 * s], [x - .46 * s * f, y - .15 * s]], col); for (let i = 0; i < 3; i++) stroke(P, g => g.arc(x - .1 * s * f + i * .1 * s * f, y, .08 * s, f > 0 ? -1 : 2.14, f > 0 ? 1 : 4.14), .018 * s, CREAM); dot(P, x + .18 * s * f, y + .03 * s, .03 * s, INK); };
function whale(P, x, y, s) { shape(P, g => { g.moveTo(x - .36 * s, y + .02 * s); g.bezierCurveTo(x - .2 * s, y + .34 * s, x + .42 * s, y + .3 * s, x + .42 * s, y - .02 * s); g.quadraticCurveTo(x + .4 * s, y - .24 * s, x + .02 * s, y - .2 * s); g.quadraticCurveTo(x - .24 * s, y - .16 * s, x - .36 * s, y + .02 * s); }, CREAM); oval(P, x + .14 * s, y - .12 * s, .24 * s, .08 * s, '#9ecbe8'); poly(P, [[x - .33 * s, y + .01 * s], [x - .54 * s, y + .22 * s], [x - .44 * s, y + .03 * s], [x - .56 * s, y - .1 * s]], CREAM); dot(P, x + .24 * s, y + .04 * s, .03 * s, INK); stroke(P, g => { g.moveTo(x + .42 * s, y - .05 * s); g.quadraticCurveTo(x + .3 * s, y - .1 * s, x + .2 * s, y - .02 * s); }, .025 * s, INK); for (const d of [-1, 0, 1]) stroke(P, g => { g.moveTo(x + .14 * s, y + .24 * s); g.quadraticCurveTo(x + (.14 + d * .08) * s, y + .48 * s, x + (.14 + d * .2) * s, y + .36 * s); }, .035 * s, '#bfe8ff'); for (let k = -1; k < 2; k++) stroke(P, g => { g.arc(x + k * .28 * s, y - .28 * s, .13 * s, .25, 2.9); }, .035 * s, '#9ecbe8'); }
function tulip(P, x, y, s, col = RED) { stroke(P, g => { g.moveTo(x, y - .45 * s); g.lineTo(x, y + .05 * s); }, .06 * s, GRN); for (const d of [-1, 1]) shape(P, g => { g.moveTo(x, y - .4 * s); g.quadraticCurveTo(x + d * .34 * s, y - .28 * s, x + d * .28 * s, y + .02 * s); g.quadraticCurveTo(x + d * .08 * s, y - .16 * s, x, y - .24 * s); }, '#2e9060'); shape(P, g => { g.moveTo(x - .2 * s, y + .42 * s); g.quadraticCurveTo(x - .28 * s, y, x, y + .02 * s); g.quadraticCurveTo(x + .28 * s, y, x + .2 * s, y + .42 * s); g.lineTo(x + .08 * s, y + .27 * s); g.lineTo(x, y + .46 * s); g.lineTo(x - .08 * s, y + .27 * s); g.closePath(); }, col); }
function anchor(P, x, y, s, col = GILT) { stroke(P, g => { g.moveTo(x, y + .28 * s); g.lineTo(x, y - .34 * s); g.moveTo(x - .2 * s, y + .14 * s); g.lineTo(x + .2 * s, y + .14 * s); g.moveTo(x - .3 * s, y - .12 * s); g.quadraticCurveTo(x - .26 * s, y - .38 * s, x, y - .36 * s); g.quadraticCurveTo(x + .26 * s, y - .38 * s, x + .3 * s, y - .12 * s); }, .08 * s, col, GOLD); stroke(P, g => g.arc(x, y + .37 * s, .09 * s, 0, TAU), .05 * s, col, GOLD); }
function compass(P, x, y, r) { dot(P, x, y, r, NAVY); ring(P, x, y, r, r * .09, GILT, GOLD); ring(P, x, y, r * .82, r * .03, CREAM); for (let k = 0; k < 16; k++) dot(P, x + Math.sin(k * TAU / 16) * r * .73, y + Math.cos(k * TAU / 16) * r * .73, r * .025, CREAM); for (const [a, l, c] of [[Math.PI / 4, .6, TEAL], [0, .8, RED]]) for (let k = 0; k < 4; k++) { const t = a + k * TAU / 4, tip = [x + Math.sin(t) * r * l, y + Math.cos(t) * r * l]; for (const [d, col] of [[-1, c], [1, CREAM]]) poly(P, [[x, y], [x + Math.sin(t + d * .9) * r * .2, y + Math.cos(t + d * .9) * r * .2], tip], col); } dot(P, x, y, r * .09, GILT, GOLD); }
function face(P, x, y, r, col = GILT) { for (let k = 0; k < 16; k++) { const a = k * TAU / 16, l = k % 2 ? 1.5 : 1.95; poly(P, [[x + Math.sin(a - .16) * r, y + Math.cos(a - .16) * r], [x + Math.sin(a) * r * l, y + Math.cos(a) * r * l], [x + Math.sin(a + .16) * r, y + Math.cos(a + .16) * r]], k % 2 ? '#e8702a' : col); } dot(P, x, y, r * 1.05, '#c8501e'); dot(P, x, y, r * .95, '#ffcf3e'); for (const d of [-1, 1]) { stroke(P, g => g.arc(x + d * r * .36, y + r * .14, r * .2, .5, 2.6), r * .07, INK); dot(P, x + d * r * .36, y + r * .17, r * .08, INK); dot(P, x + d * r * .55, y - r * .2, r * .14, '#f2706a'); } stroke(P, g => { g.moveTo(x, y + r * .1); g.lineTo(x - r * .09, y - r * .15); g.lineTo(x + r * .04, y - r * .17); }, r * .06, '#8a4a10'); stroke(P, g => g.arc(x, y - r * .2, r * .36, 3.6, 5.8), r * .09, RED); }

// ---- the hull -----------------------------------------------------------------
const HULL = [[1.0, 1.38], [2.1, 1.15], [2.9, .72], [3.6, 0], [2.9, -.72], [2.1, -1.15], [1.0, -1.38], [-1.2, -1.38], [-2.3, -1.14], [-3.05, -.74], [-3.05, .74], [-2.3, 1.14], [-1.2, 1.38]], hull = outline(HULL, .2);
const clamp = v => Math.max(0, Math.min(1, v)), sheer = x => .8 * clamp((x - .5) / 3.1) ** 2 + 1.1 * clamp((-x - .3) / 2.75) ** 2;
const curve = (y, P) => { let i = 0; while (i < P.length - 2 && y > P[i + 1][0]) i++; const [a, b] = P[i], [c, d] = P[i + 1]; return b + (d - b) * clamp((y - a) / (c - a)); };
// the ship's lines: y is the height before the sheer. Sides swell above the water and lean in again, the stem rakes forward, the stern overhangs
const BEAM = [[0, .62], [.3, .84], [.65, .99], [1.05, 1.06], [1.5, 1.0], [2.0, .9], [2.45, .83]], RAKE = [[0, -.55], [.6, -.28], [1.3, 0], [1.9, .22], [2.45, .52]];
const hullForm = (x, y, z) => [x + curve(y, RAKE) * clamp((x - .8) / 2.8) ** 2 - .34 * clamp((y - .6) / 1.85) * clamp((-x - 1.8) / 1.25), y + sheer(x) * clamp(y / 2.45), z * curve(y, BEAM)];
const lines = (t, s, x, y, z) => hullForm(x, y, z);
const spot = (x, side) => { let best = 0, d = 9; for (let i = 0; i < 600; i++) { const [a, b] = hull.at(i / 600); if (b * side > -.01 && Math.abs(a - x) < d) { d = Math.abs(a - x); best = i / 600; } } return best; };
// where on the sheet a place along the near (+z) or far side of the ship is
const U = (P, x, side) => spot(x, side) * P.W;
const tBow = spot(3.6, 1), tAft = (() => { let t = .75, d = 9; for (let i = 0; i < 900; i++) { const [a, b] = hull.at(i / 900), e = Math.abs(a + 3.05) + Math.abs(b); if (e < d) { d = e; t = i / 900; } } return t; })(), tStern = spot(-3.05, 1);
const nearRun = (t) => t < tBow + .008 || t > tStern;          // near side, bow to stern
// fill the two sides in different colours: near is the piece of the loop from the stern to the bow
function sides(P, y, h, near, far) { const b = tBow * P.W, s = tStern * P.W; box(P, 0, y, P.W, h, near); box(P, b, y, s - b, h, far); }

function port(P, x, y, w, h, i, open) {                    // a gun port: red lid up and someone looking out, or shut with a lion's face
  box(P, x - w / 2 - .06, y - .06, w + .12, h + .12, GILT, GOLD);
  if (!open) { box(P, x - w / 2, y, w, h, RED); box(P, x - w / 2, y + h - .05, w, .03, DRED); const cy = y + h * .48; for (let k = 0; k < 10; k++) dot(P, x + Math.sin(k * TAU / 10) * h * .28, cy + Math.cos(k * TAU / 10) * h * .28, h * .11, '#c8801e', GOLD); dot(P, x, cy, h * .24, GILT, GOLD); for (const d of [-1, 1]) dot(P, x + d * h * .09, cy + h * .05, h * .035, INK); poly(P, [[x - h * .08, cy - h * .08], [x + h * .08, cy - h * .08], [x, cy - h * .16]], INK); return; }
  box(P, x - w / 2, y, w, h, '#2a1c20'); const k = i % 4, cy = y + h * .4;
  if (k === 0) { lantern(P, x, cy + h * .1, h * .22, '#ffcf6b', h * .18); }
  else if (k === 1) { dot(P, x, cy - h * .08, h * .3, '#f09a3a'); for (const d of [-1, 1]) { poly(P, [[x + d * h * .28, cy], [x + d * h * .27, cy + h * .34], [x + d * h * .05, cy + h * .18]], '#f09a3a'); dot(P, x + d * h * .12, cy - h * .03, h * .07, '#8fe06a', GLOW); dot(P, x + d * h * .12, cy - h * .03, h * .03, INK); } dot(P, x, cy - h * .16, h * .045, PINK); for (const d of [-1, 0, 1]) box(P, x + d * h * .09 - h * .02, cy + h * .1, h * .04, h * .1, '#c8701c'); }
  else if (k === 2) { oval(P, x - h * .04, cy - h * .06, h * .22, h * .34, '#e0342c'); oval(P, x - h * .16, cy - h * .12, h * .12, h * .27, '#1f8a4a', NONE, -.3); dot(P, x + h * .08, cy + h * .2, h * .18, '#e0342c'); dot(P, x + h * .12, cy + h * .24, h * .07, CREAM); dot(P, x + h * .13, cy + h * .24, h * .035, INK); poly(P, [[x + h * .2, cy + h * .3], [x + h * .42, cy + h * .16], [x + h * .24, cy + h * .08]], '#f2c94a'); }
  else { box(P, x - w * .3, y, w * .6, h * .36, BLUE); for (const d of [-.14, .08]) box(P, x + d * w, y, w * .07, h * .36, CREAM); dot(P, x, cy + h * .14, h * .2, SKIN); box(P, x - h * .24, cy + h * .26, h * .48, h * .12, RED); dot(P, x + h * .26, cy + h * .3, h * .07, RED); for (const d of [-1, 1]) dot(P, x + d * h * .07, cy + h * .16, h * .032, INK); stroke(P, g => g.arc(x, cy + h * .1, h * .08, 3.7, 5.7), h * .03, DRED); }
  box(P, x - w / 2 - .02, y + h + .03, w + .04, .14, RED); box(P, x - w / 2 - .02, y + h + .14, w + .04, .035, DRED); for (const d of [-1, 1]) dot(P, x + d * w * .3, y + h + .095, .028, GILT, GOLD);
}
const lower = P => {                                       // weed, waves, black wales and a golden band of sea creatures
  const W = P.W, H = P.H; sides(P, 0, H, OCH, '#2c7a62');
  for (let x = 0; x < W; x += .42) box(P, x, 0, .014, H, '#00000030');
  // the sea's own paint along the waterline
  box(P, 0, 0, W, .36, DGRN); each(P, Math.round(W / .3), (x, i) => { stroke(P, g => { g.moveTo(x, .06); g.quadraticCurveTo(x + .12, .2 + (i % 3) * .05, x - .02, .32); }, .045, ['#2e8a5a', '#58a060', '#8a9a3a'][i % 3]); });
  const wy = .42; box(P, 0, wy - .1, W, .1, '#2a8ab0'); each(P, Math.round(W / .34), (x, i) => { dot(P, x, wy - .02, .12, '#2a8ab0'); stroke(P, g => g.arc(x + .02, wy - .01, .075, .2, 3.6), .035, CREAM); if (i % 2) dot(P, x + .17, wy + .07, .025, CREAM); });
  box(P, 0, .56, W, .12, INK); each(P, Math.round(W / .2), x => dot(P, x, .62, .022, GILT, GOLD));
  // the band between the wales: mermaids, fish and shells on the near side, anchors, shells and whales on the far one
  const y = .93;
  [-2.55, -1.55, -.5, .55, 1.6, 2.6].forEach((X, i) => { const u = U(P, X, 1); if (i % 3 === 0) mermaid(P, u, y, .56, i ? -1 : 1, i ? '#f2c94a' : '#d8641e'); else if (i % 3 === 1) fish(P, u, y, .72, i > 2 ? '#e8506a' : '#2f7fc8', i > 2 ? -1 : 1); else shell(P, u, y, .22, i > 2 ? CREAM : GILT); });
  [-2.55, -1.55, -.5, .55, 1.6, 2.6].forEach((X, i) => { const u = U(P, X, -1); if (i % 3 === 0) whale(P, u, y + .02, .62); else if (i % 3 === 1) anchor(P, u, y, .52); else { dot(P, u, y, .22, i > 3 ? RED : CREAM); star(P, u, y, .2, i > 3 ? 8 : 5, CREAM, GILT); } });
  [-2.05, -1.02, .03, 1.07, 2.1].forEach((X, i) => { for (const side of [1, -1]) { const u = U(P, X, side); scroll(P, u + .05, y + .03, .13, side * (i % 2 ? 1 : -1)); dot(P, u, y - .17, .04, side > 0 ? RED : GILT); dot(P, u, y + .18, .032, side > 0 ? BLUE : CREAM); } });
  // the stern below the windows: a great shell between two fish
  const s = tAft * W; box(P, s - .7, .7, 1.4, H - .7, NAVY); shell(P, s, .98, .28); fish(P, s - .48, .9, .36, '#e8842a', -1); fish(P, s + .48, .9, .36, '#2fb8a0', 1);
  band(P, 1.19, .08); box(P, 0, H - .09, W, .09, INK);
};
const gunDeck = P => {                                     // near side red, far side blue; gun ports, a carved frieze and the rail
  const W = P.W, H = P.H; sides(P, 0, H, RED, BLUE); for (let x = .1; x < W; x += .24) box(P, x, 0, .014, H, '#00000028'); band(P, .07, .08);
  const py = .2, ph = .36; [-2.35, -1.35, -.35, .65, 1.65, 2.55].forEach((X, i) => { port(P, U(P, X, 1), py, .4, ph, i + 1, i % 5 !== 4 && i !== 1); port(P, U(P, X, -1), py, .4, ph, i + 2, i % 2 === 0); });
  [-1.85, -.85, .15, 1.15, 2.1].forEach((X, i) => { const a = U(P, X, 1), b = U(P, X, -1), y = .42; if (i % 2) king(P, a, y, .48, [BLUE, GRN][i >> 1 & 1]); else lion(P, a, y, .5, 1); if (i % 2) shell(P, b, y, .16); else mermaid(P, b, y, .48, -1, '#f2c94a'); scroll(P, a - .05, .16, .09, 1); scroll(P, b + .05, .16, .09, -1); });
  // the frieze under the rail
  const fy = .7; sides(P, fy, .3, DGRN, OCH); band(P, fy, .05);
  each(P, Math.round(W / .46), (x, i) => { if (nearRun(x / W)) { if (i % 2) { scroll(P, x + .06, fy + .16, .11, 1); } else { dot(P, x, fy + .16, .1, RED); mark(P, x, fy + .16, .085, ['sun', 'star', 'flower', 'crown'][(i >> 1) % 4], GILT); } } else { if (i % 2) tulip(P, x, fy + .17, .26, i % 4 === 1 ? RED : PINK); else { dot(P, x, fy + .16, .1, NAVY); mark(P, x, fy + .16, .085, ['moon', 'heart', 'star', 'waves'][(i >> 1) % 4], CREAM, NONE); } } });
  band(P, 1.02, .06); box(P, 0, 1.06, W, H - 1.06, '#7a4a26'); each(P, Math.round(W / .22), (x, i) => { dot(P, x, 1.06 + (H - 1.06) / 2, .045, i % 2 ? CREAM : GILT, i % 2 ? NONE : GOLD); }); box(P, 0, H - .045, W, .045, GILT, GOLD);
  // the great stern: a name board
  const s = tAft * W; box(P, s - .76, .18, 1.52, .66, GILT, GOLD); box(P, s - .71, .23, 1.42, .56, NAVY); words(P, 'GOLDEN', s, .63, .2, GILT, 1.3, INK); words(P, 'SWAN', s, .4, .22, GILT, 1.0, INK); for (const d of [-1, 1]) { star(P, s + d * .55, .4, .09, 8, CREAM, GILT); tulip(P, s + d * .58, .66, .17); }
};

// ---- the stern castle ------------------------------------------------------------
const CASTLE = [[.55, .95], [.82, .6], [.82, -.6], [.55, -.95], [-.9, -.68], [-.9, .68]], castleX = -2.2, castleOutline = outline(CASTLE, .14);
// the castle follows the sheer, leans in as it rises and overhangs astern
const castleForm = (x, y, z) => { const h = clamp((y - 2.42) / 1.9); return [x - (.34 + .2 * h) * clamp((-x - .1) / .8), y + sheer(x + castleX), z * (1 - .13 * h)]; };
function lit(P, x, y, w, h, frame = GILT) { arch(P, x, y - .05, w + .14, h + .14, frame, GOLD); arch(P, x, y, w, h, '#ffc45a', GLOW); arch(P, x, y + h * .5, w * .8, h * .42, '#ffe59a', GLOW); box(P, x - .012, y, .024, h, DRED); for (const q of [.3, .62]) box(P, x - w / 2, y + h * q, w, .022, DRED); box(P, x - w / 2 - .08, y - .09, w + .16, .05, CREAM); }
const castle = P => {                                       // rows of lit windows between carved figures; the arms of the Golden Swan astern
  const W = P.W, H = P.H, c = castleOutline, at = (x, side) => { let best = 0, d = 9; for (let i = 0; i < 600; i++) { const [a, b] = c.at(i / 600), e = Math.abs(a - x) + (b * side > 0 ? 0 : 9); if (e < d) { d = e; best = i / 600; } } return best * W; };
  box(P, 0, 0, W, H, GRN); for (let x = 0; x < W; x += .2) box(P, x, 0, .014, H, '#00000028');
  box(P, 0, 0, W, .2, DRED); each(P, Math.round(W / .24), (x, i) => shell(P, x, .1, .085, i % 2 ? GILT : CREAM)); band(P, .23, .06);
  box(P, 0, .84, W, .28, RED); each(P, Math.round(W / .36), (x, i) => { i % 2 ? scroll(P, x + .05, .98, .1, i % 4 === 1 ? 1 : -1) : (dot(P, x, .98, .08, BLUE), star(P, x, .98, .075, 5, CREAM, GILT)); }); band(P, .83, .05); band(P, 1.14, .05);
  for (const side of [1, -1]) { const near = side > 0; [-.62, -.1, .42].forEach((X, i) => { const u = at(X, side); lit(P, u, .32, .26, .4, near ? GILT : CREAM); lit(P, u, 1.25, .24, .36, near ? CREAM : GILT); }); [-.36, .16].forEach((X, i) => { const u = at(X, side); if (near) { king(P, u, .56, .42, i ? RED : BLUE); lion(P, u, 1.42, .34, i ? -1 : 1); } else { mermaid(P, u, .54, .42, i ? -1 : 1); tulip(P, u, 1.42, .34, i ? PINK : RED); } }); const e = at(-.84, side); box(P, e - .05, .26, .1, H - .5, GILT, GOLD); }
  // astern: the coat of arms, held by two golden lions
  const b = at(-.9, -1) + .68; box(P, b - .68, .26, 1.36, H - .26, NAVY); for (const d of [-1, 1]) { lit(P, b + d * .48, .34, .2, .42); lion(P, b + d * .47, 1.14, .42, -d); box(P, b + d * .68 - .04, .26, .08, H - .3, GILT, GOLD); }
  shape(P, g => { g.moveTo(b - .36, 1.42); g.lineTo(b + .36, 1.42); g.lineTo(b + .36, .9); g.quadraticCurveTo(b + .32, .5, b, .34); g.quadraticCurveTo(b - .32, .5, b - .36, .9); g.closePath(); }, GILT, GOLD); shape(P, g => { g.moveTo(b - .3, 1.36); g.lineTo(b + .3, 1.36); g.lineTo(b + .3, .9); g.quadraticCurveTo(b + .27, .56, b, .43); g.quadraticCurveTo(b - .27, .56, b - .3, .9); g.closePath(); }, RED); swan(P, b, .89, .56); for (let k = -1; k < 2; k++) dot(P, b + k * .14, 1.24, .034, CREAM); mark(P, b, 1.57, .19, 'crown', GILT);
  // the front, facing the deck
  const ff = (() => { let u = 0, d = 9; for (let i = 0; i < 600; i++) { const [x, z] = c.at(i / 600), e = Math.abs(x - .82) + Math.abs(z); if (e < d) { d = e; u = i / 600; } } return u * W; })(); box(P, ff - .56, .26, 1.12, .56, DRED); arch(P, ff, .22, .5, .62, GILT, GOLD); arch(P, ff, .22, .4, .56, '#5a3018'); dot(P, ff + .1, .46, .035, GILT, GOLD); lit(P, ff, 1.25, .34, .36); for (const d of [-1, 1]) lantern(P, ff + d * .42, .6, .08, '#ffcf6b', .14);
  band(P, H - .24, .06); box(P, 0, H - .2, W, .2, CREAM); each(P, Math.round(W / .2), (x, i) => { arch(P, x, H - .2, .14, .15, i % 2 ? RED : BLUE); dot(P, x, H - .14, .025, GILT, GOLD); }); box(P, 0, H - .05, W, .05, GILT, GOLD);
};

// ---- the sails ----------------------------------------------------------------------
// A sail is a flat loop: the front face sits round u = 0, the back round u = W/2. emblem(P, x, y, face) paints each.
function canvas(P, hw, base, seam, edge, patch) {
  const W = P.W, H = P.H; box(P, 0, 0, W, H, base); for (let x = .15; x < W; x += .29) { box(P, x, 0, .022, H, seam); box(P, x + .05, 0, .012, H, '#ffffff30'); }
  for (let i = 0; i < W * H * 2.4; i++) { const x = P.R() * W, y = P.R() * H; box(P, x, y, .1 + P.R() * .2, .08 + P.R() * .14, i % 2 ? '#00000012' : '#ffffff18'); }
  for (let i = 0; i < 7; i++) { const x = (i + P.R() * .6) * W / 7, y = .2 + P.R() * (H - .5); box(P, x, y, .2, .18, patch[i % patch.length]); for (let k = 0; k < 4; k++) { box(P, x + .02 + k * .048, y + .015, .022, .012, INK); box(P, x + .02 + k * .048, y + .155, .022, .012, INK); } }
  for (const e of [hw, W - hw]) box(P, e - .11, 0, .22, H, edge);
}
function reefs(P, y, col = '#6a4a2a') { box(P, 0, y, P.W, .025, '#0000002a'); for (let x = .07; x < P.W; x += .2) { stroke(P, g => { g.moveTo(x, y); g.lineTo(x + .025, y - .13); }, .022, col); dot(P, x, y + .005, .025, col); } }
const hem = (P, col, col2, tri = false) => { for (const y of [0, P.H - .17]) { box(P, 0, y, P.W, .17, col); each(P, Math.round(P.W / .24), (x, i) => { tri ? poly(P, [[x - .11, y + .02], [x, y + .15], [x + .11, y + .02]], col2) : dot(P, x, y + .085, .05, col2); }); } };
const front = (P, f) => { f(0); f(P.W); };
const mainCourse = hw => P => {                             // cream, red bands, a golden sun; stars and moon on the back
  const W = P.W, H = P.H; canvas(P, hw, '#f4e2bc', '#d9bd88', RED, ['#e8cfa0', '#d8a060', '#c86a4a']); hem(P, RED, GILT, true); reefs(P, H * .8);
  front(P, o => { for (const d of [-1, 1]) { box(P, o + d * (hw - .42) - .14, .17, .28, H - .34, RED); box(P, o + d * (hw - .42) - .05, .17, .1, H - .34, GILT, GOLD); } face(P, o, H * .46, H * .18); });
  const b = W / 2; box(P, b - hw + .12, .17, hw * 2 - .24, H - .34, NAVY); for (let x = b - hw + .4; x < b + hw - .2; x += .29) box(P, x, .17, .018, H - .34, '#2a4480'); dot(P, b - .1, H * .5, .4, '#ffe9a8', GLOW); dot(P, b + .1, H * .57, .35, NAVY); for (const [a, c, r] of [[.55, .72, .14], [.95, .42, .17], [-.75, .76, .16], [-1.0, .34, .12], [.42, .28, .1], [-.55, .3, .09], [1.05, .76, .09]]) star(P, b + a * hw / 1.45, H * c, r, 5, CREAM, GILT); reefs(P, H * .8, CREAM);
};
const mainTop = hw => P => {                                // scarlet, the crowned lion; gold and red checks behind
  const W = P.W, H = P.H; canvas(P, hw, '#c42c34', '#9c1c26', GILT, ['#e0503a', '#a01a2a', '#d88030']); hem(P, DRED, CREAM); reefs(P, H * .84, CREAM);
  front(P, o => { dot(P, o, H * .45, H * .32, GILT, GOLD); dot(P, o, H * .45, H * .28, NAVY); lion(P, o - .04, H * .42, H * .5, 1); mark(P, o, H * .84, .17, 'crown', GILT); for (const d of [-1, 1]) for (const c of [.28, .62]) mark(P, o + d * (hw - .3), H * c, .15, 'star', GILT); });
  const b = W / 2, n = 6, w = (hw * 2 - .24) / n, h = (H - .34) / 4; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) box(P, b - hw + .12 + i * w, .17 + j * h, w, h, GILT, GOLD); else dot(P, b - hw + .12 + (i + .5) * w, .17 + (j + .5) * h, .06, CREAM); dot(P, b, H * .5, H * .24, CREAM); ring(P, b, H * .5, H * .24, .06, DRED); words(P, '7', b, H * .5, H * .32, RED, 9, INK, NONE);
};
const topGallant = hw => P => {                             // sunflower yellow with a tulip; blue waves and a fish behind
  const W = P.W, H = P.H; canvas(P, hw, '#f2b830', '#d09018', GRN, ['#ffd860', '#e08028']); hem(P, GRN, CREAM, true);
  front(P, o => { dot(P, o, H * .5, H * .31, CREAM); tulip(P, o, H * .5, H * .56); for (const d of [-1, 1]) tulip(P, o + d * (hw - .3), H * .48, H * .4, d < 0 ? PINK : '#e8702a'); });
  const b = W / 2; box(P, b - hw + .1, .17, hw * 2 - .2, H - .34, TEAL); for (let j = 0; j < 4; j++) for (let x = b - hw + .24 + (j % 2) * .12; x < b + hw - .15; x += .26) stroke(P, g => g.arc(x, .2 + j * (H - .4) / 4, .1, .3, 2.84), .035, j % 2 ? CREAM : '#8fe0e0'); fish(P, b, H * .52, H * .8, '#e8504a');
};
const foreCourse = hw => P => {                             // deep blue with a compass rose; a tulip garden behind
  const W = P.W, H = P.H; canvas(P, hw, '#2458a8', '#1a4488', CREAM, ['#3a78c8', '#16346a', '#5a98d8']); hem(P, NAVY, GILT); reefs(P, H * .82, CREAM);
  front(P, o => { compass(P, o, H * .47, H * .31); for (const d of [-1, 1]) { fish(P, o + d * (hw - .34), H * .64, .42, d < 0 ? '#e8842a' : '#f2c94a', -d); anchor(P, o + d * (hw - .34), H * .32, .4, CREAM); } });
  const b = W / 2; box(P, b - hw + .12, .17, hw * 2 - .24, H - .34, '#f0e0bc'); box(P, b - hw + .12, .17, hw * 2 - .24, .2, '#5a9a50'); for (let i = 0; i < 6; i++) { const x = b - hw + .34 + i * (hw * 2 - .68) / 5; tulip(P, x, .6 + (i % 2) * .24, .66 - (i % 2) * .1, [RED, '#f2a81e', PINK, '#8a4ab8'][i % 4]); } for (const [a, c] of [[-.5, .8], [.3, .84]]) { for (const d of [-1, 1]) oval(P, b + a + d * .07, H * c, .09, .055, '#2f8ac8', NONE, d * .5); dot(P, b + a, H * c, .025, INK); }
};
const foreTop = hw => P => {                                // sea green with a spouting whale; red and white stripes behind
  const W = P.W, H = P.H; canvas(P, hw, '#188878', '#106a5e', GILT, ['#30a890', '#0c584e']); hem(P, DGRN, CREAM, true);
  front(P, o => { dot(P, o, H * .5, H * .34, NAVY); ring(P, o, H * .5, H * .36, .05, GILT, GOLD); whale(P, o - .02, H * .47, H * .66); for (const d of [-1, 1]) for (const c of [.3, .7]) shell(P, o + d * (hw - .28), H * c, .13, CREAM); });
  const b = W / 2; for (let j = 0; j < 5; j++) box(P, b - hw + .1, .17 + j * (H - .34) / 5, hw * 2 - .2, (H - .34) / 5 + .005, j % 2 ? CREAM : RED); dot(P, b, H * .5, H * .22, NAVY); anchor(P, b, H * .5, H * .36);
};
const lateen = hw => P => {                                 // green and white with the golden swan on both faces
  const W = P.W, H = P.H; canvas(P, hw, '#f2ecd8', '#d8ccaa', DGRN, ['#e0d0a8', '#c8b080']);
  for (let j = 0; j < 6; j += 2) box(P, 0, j * H / 6, W, H / 6, '#24805a');
  box(P, 0, 0, W, .15, GILT, GOLD); each(P, Math.round(W / .22), x => dot(P, x, .075, .045, RED));
  front(P, o => { dot(P, o, H * .4, H * .23, RED); ring(P, o, H * .4, H * .25, .05, GILT, GOLD); swan(P, o, H * .38, H * .36); });
  const b = W / 2; dot(P, b, H * .4, H * .23, NAVY); ring(P, b, H * .4, H * .25, .05, GILT, GOLD); swan(P, b, H * .38, H * .36, '#ffd65a', -1); for (const d of [-1, 1]) { star(P, b + d * hw * .66, H * .14, .13, 8, CREAM, GILT); tulip(P, b + d * hw * .7, H * .6, .3); }
  for (const o of [0, b]) { mark(P, o, H * .72, .15, 'crown', GILT); }
};
// a square sail: hw half the foot width, from height y0 to y1, at mast x, yards braced round by ROT; it bellies out forward
const ROT = .88, FWD = [Math.sin(ROT), Math.cos(ROT)];
const square = (group, x, y0, y1, hw, paint, minC, o = {}) => { const top = o.top || .86, B = o.belly || hw * .3; return { group, at: [x + FWD[0] * .14, FWD[1] * .14], rot: ROT, cross: rect(hw, .045, .03), prof: [[1, 1, y0], [(1 + top) / 2, 1, (y0 + y1) / 2], [top, 1, y1]], turn: .25, minC, fill: .01, minR: 2, fine: 2, thin: .5, sharp: 1.35, lift: (t, s) => { const [a] = rect(hw, .045, .03).at(t); return (1 - s) * .22 * (1 - Math.min(1, (a / hw) ** 2)); }, form: (t, s, x2, y, z) => [x2, y, z + B * Math.max(0, 1 - (x2 / hw) ** 2) * Math.sin(Math.PI * Math.min(.97, .06 + s * .88))], paint: paint(hw) }; };

// ---- everything that is not a piece -------------------------------------------------
const std = (c, r, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...o });
const rod = (G, m, a, b, r, r2 = r) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), c = put(new THREE.CylinderGeometry(r2, r, d.length(), 8), m, ...A.clone().add(B).multiplyScalar(.5).toArray()); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); G.add(c); return c; };
function pennant(G, x, y, z, len, h, col, col2, g) {                // a long flag streaming aft, rippling
  for (const [c, k0, k1] of [[col, 1, 0], [col2, .36, 0]]) { const n = 24, P = [], I = []; for (let i = 0; i <= n; i++) { const t = i / n, w = h * (1 - t * .92) / 2 * k0, px = x - t * len, py = y - t * t * len * .12 + Math.sin(t * 9) * .1 * t, pz = z + Math.sin(t * 7) * .22 * t; P.push(px, py + w, pz + (k1 || 0), px, py - w, pz); if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); const m = put(q, std(c, .8, { side: THREE.DoubleSide }), 0, 0, k0 < 1 ? .006 : 0); if (g != null) m.userData.g = g; G.add(m); if (k0 < 1) { const m2 = m.clone(); m2.position.z = -.006; if (g != null) m2.userData.g = g; G.add(m2); } }
}
function deck(G, outlineAt, place, inset, col, g) {                     // a plank floor inside a hull or castle, following its lines
  const n = 90, P = [0, 0, 0], UV = [.5, .5], I = []; let cx = 0, cy = 0;
  for (let i = 0; i < n; i++) { const [x, z] = outlineAt(i / n), p = place(x, z * inset); P.push(...p); UV.push(p[0] / 1.6, p[2] / 1.6); cx += p[0] / n; cy += p[1] / n; }
  const mid = place(cx - (place(0, 0)[0]), 0); P[0] = mid[0]; P[1] = mid[1]; UV[0] = mid[0] / 1.6; UV[1] = 0; for (let i = 0; i < n; i++) I.push(0, i + 1, (i + 1) % n + 1);
  const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d', { willReadFrequently: true }); q.fillStyle = col; q.fillRect(0, 0, 256, 256); for (let k = 0; k < 16; k++) { q.fillStyle = k % 2 ? '#0000001e' : '#ffffff14'; q.fillRect(0, k * 16, 256, 16); q.fillStyle = '#3a200c88'; q.fillRect(0, k * 16, 256, 2); q.fillRect((k * 97) % 256, k * 16, 2, 16); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); geo.setIndex(I); geo.computeVertexNormals(); const m = put(geo, new THREE.MeshStandardMaterial({ map: t, roughness: .85, side: THREE.DoubleSide }), 0, 0, 0); if (g != null) m.userData.g = g; m.castShadow = false; G.add(m);
}
// a bent bar through a few points, thinner toward its end
function bent(G, m, pts, r, r2 = r, g) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n = 28, q = new THREE.TubeGeometry(c, n, r, 8), a = q.attributes.position; for (let i = 0; i <= n; i++) { const at = c.getPointAt(i / n), k = 1 + (r2 / r - 1) * i / n; for (let j = 0; j <= 8; j++) { const v = i * 9 + j; a.setXYZ(v, at.x + (a.getX(v) - at.x) * k, at.y + (a.getY(v) - at.y) * k, at.z + (a.getZ(v) - at.z) * k); } } const mesh = put(q, m, 0, 0, 0); if (g != null) mesh.userData.g = g; G.add(mesh); return mesh; }
// the sea, painted: long swells, broken crests, the bow wave and the wake astern
const SEA = 5.2;
function seaMap() {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }), k = S / (SEA * 2); let seed = 11; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647; g.translate(S / 2, S / 2); g.scale(k, k); g.lineCap = 'round';
  const bg = g.createRadialGradient(0, 0, 1, 0, 0, SEA); bg.addColorStop(0, '#1d86a4'); bg.addColorStop(.6, '#17698f'); bg.addColorStop(1, '#0e4170'); g.fillStyle = bg; g.fillRect(-SEA, -SEA, SEA * 2, SEA * 2);
  const line = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); if (pts.length === 3) g.quadraticCurveTo(...pts[1], ...pts[2]); else g.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); g.stroke(); };
  for (let i = 0; i < 900; i++) { const x = (R() - .5) * SEA * 2, z = (R() - .5) * SEA * 2, l = .2 + R() * .7, lift = .05 + R() * .13; line([[x - l / 2, z], [x, z - lift], [x + l / 2, z]], .03 + R() * .07, ['#0f4c7440', '#2ea6b848', '#0c3a6450', '#55c6c438'][i % 4]); }
  for (let i = 0; i < 260; i++) { const x = (R() - .5) * SEA * 1.9, z = (R() - .5) * SEA * 1.9, l = .16 + R() * .3; line([[x - l, z + .03], [x - l * .3, z - l * .42], [x + l * .2, z - l * .12], [x + l, z]], .016 + R() * .012, '#bdeee6a0'); if (i % 3 === 0) line([[x - l * .4, z - l * .2], [x - l * .1, z - l * .5], [x + l * .12, z - l * .16]], .013, '#eafffaa8'); }
  // the wake: two widening, braided lines behind the stern
  for (let i = 0; i < 130; i++) { const t = R(), x = -2.6 - t * 2.4, z = (R() - .5) * (1.1 + t * 2.2), l = .2 + R() * .5; line([[x, z], [x - l / 2, z + (R() - .5) * .2], [x - l, z * (1.06)]], .015 + R() * .03 * (1 - t), i % 3 ? '#cdf3ee90' : '#ffffffb0'); }
  for (const d of [-1, 1]) for (const o of [0, .16, .34]) line([[3.45 - o, d * (.12 + o * .3)], [2.6 - o, d * (1.55 + o)], [.4, d * (2.0 + o * 1.6)], [-2.4 - o, d * (2.3 + o * 2.4)]], .055 - o * .1, o ? '#bfeee880' : '#f2fffcc0');
  for (let i = 0; i < hullN; i++) { const [a, b] = hull.at(i / hullN), p = hullForm(a, .25, b), x = p[0] * (1 + R() * .06), z = p[2] * (1.04 + R() * .14), r = .05 + R() * .1; g.strokeStyle = i % 2 ? '#f4fffdd0' : '#a8e6e0a0'; g.lineWidth = .016 + R() * .02; g.beginPath(); g.arc(x, z, r, R() * TAU, R() * TAU + 3.6); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const hullN = 150;
function decor() {
  const G = new THREE.Group(), wd = plain(0x8a5530, .8), dk = plain(0x4a2a18, .85), brass = gold(), rope = plain(0x3c2a20, 1), white = plain(0xfaf4e8, .7), red = plain(RED, .6);
  const glow = (c, k = .9) => std(c, .4, { emissive: c, emissiveIntensity: k });
  const add = (a, g) => { if (g != null) a.userData.g = g; G.add(a); return a; };
  const ball = (r, m, x, y, z, g) => add(put(new THREE.SphereGeometry(r, 16, 12), m, x, y, z), g);
  const cyl = (r0, r1, h, m, x, y, z, n = 20, g) => add(put(new THREE.CylinderGeometry(r0, r1, h, n), m, x, y, z), g);
  const box3 = (w, h, d, m, x, y, z, g) => add(put(new THREE.BoxGeometry(w, h, d), m, x, y, z), g);
  const on = (a, g) => { a.userData.g = g; return a; };
  // the sea: a swelling disc with its own painting
  { const R = SEA, nr = 46, na = 180, P = [], UV = [], I = [];
    const wave = (x, z) => { const bow = Math.exp(-((x - 3.3) ** 2 + (Math.abs(z) - .55) ** 2) * 2.2) * .24; return .15 + .045 * Math.sin(x * 2.1 + z * 1.2 + Math.sin(z * 1.7)) + .028 * Math.sin(z * 3.9 - x * 1.5) + bow; };
    for (let j = 0; j <= nr; j++) for (let i = 0; i < na; i++) { const r = j / nr * R, a = i / na * TAU, x = Math.sin(a) * r, z = Math.cos(a) * r; P.push(x, j === nr ? .06 : wave(x, z), z); UV.push(.5 + x / (R * 2), .5 - z / (R * 2)); if (j < nr) { const a0 = j * na + i, a1 = j * na + (i + 1) % na; I.push(a0, a0 + na, a1, a1, a0 + na, a1 + na); } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); q.setIndex(I); q.computeVertexNormals(); const m = put(q, new THREE.MeshStandardMaterial({ map: seaMap(), roughness: .3, metalness: .1, envMapIntensity: 1.1 }), 0, 0, 0); m.castShadow = false; G.add(m); }
  // foam: thin crests that rise and curl over, along the hull and thrown off the bow
  const froth = std(0xf2fffc, .5), curl = (x, y, z, a, s) => { const c = Math.cos(a), d = Math.sin(a), at = (u, v) => [x + c * u * s, y + v * s, z + d * u * s]; bent(G, froth, [at(-.28, -.03), at(-.1, .03), at(.06, .14), at(.17, .13), at(.17, .05), at(.11, .06)], .026 * s, .006 * s); };
  for (const d of [-1, 1]) { for (let i = 0; i < 3; i++) curl(3.5 - i * .34, .26 - i * .02, d * (.2 + i * .27), Math.PI - d * (.75 - i * .12), 1.5 - i * .22); for (let i = 0; i < 6; i++) { const x = 1.9 - i * .85, [a, b] = hull.at(spot(x, d)), p = hullForm(a, .2, b); curl(p[0], .17, p[2] + d * .1, Math.PI - d * .12, .7 + (i % 3) * .12); } curl(-3.55, .2, d * .55, Math.PI - d * .35, 1.0); }
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 3.1 + (i * 37 % 17) / 10; curl(Math.sin(a) * r, .17, Math.cos(a) * r, Math.PI + (i % 3 - 1) * .25, .55 + (i % 4) * .1); }
  // decks
  deck(G, t => hull.at(t), (x, z) => hullForm(x, 2.16, z * .97), .95, '#c08a4c');
  deck(G, t => castleOutline.at(t), (x, z) => { const p = castleForm(x, 4.24, z); return [p[0] + castleX, p[1], p[2]]; }, .96, '#b07840', 2);
  deck(G, t => castleOutline.at(t), (x, z) => { const p = castleForm(x, 2.44, z); return [p[0] + castleX, p[1], p[2]]; }, .97, '#8a5a30', 2);
  // fittings on the open deck: gratings, a capstan, barrels, coils of rope and the ship's boat
  const top = x => 2.17 + sheer(x) * .88;
  for (const [x, z, w, d] of [[-.55, 0, .62, .66], [1.45, 0, .46, .56]]) { const y = top(x) + .05; box3(w + .1, .09, d + .1, dk, x, y, z); box3(w, .02, d, plain(0x140c08), x, y + .05, z); for (let i = 0; i <= 4; i++) { box3(.035, .035, d, wd, x - w / 2 + i * w / 4, y + .065, z); box3(w, .03, .035, wd, x, y + .07, z - d / 2 + i * d / 4); } }
  { const x = -1.05, y = top(x); cyl(.13, .17, .36, wd, x, y + .18, 0, 14); cyl(.19, .19, .07, brass, x, y + .39, 0, 14); for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + .3; rod(G, dk, [x, y + .39, 0], [x + Math.sin(a) * .5, y + .39, Math.cos(a) * .5], .022); ball(.035, brass, x + Math.sin(a) * .5, y + .39, Math.cos(a) * .5); } }
  for (const [x, z] of [[.85, .8], [1.08, .62], [1.0, -.8], [-.3, -.85]]) { const y = top(x); cyl(.14, .14, .32, wd, x, y + .16, z, 12); for (const d of [-.1, .1]) cyl(.148, .148, .03, dk, x, y + .16 + d, z, 12); }
  for (const [x, z] of [[.55, -.45], [1.75, .6], [-.1, .75]]) { const y = top(x); for (let k = 0; k < 4; k++) { const t = put(new THREE.TorusGeometry(.19 - k * .025, .026, 6, 24), std(0xc9a668, 1), x, y + .03 + k * .04, z); t.rotation.x = Math.PI / 2; G.add(t); } }
  { const x = .85, y = top(x), h = put(new THREE.SphereGeometry(1, 24, 10, 0, TAU, Math.PI / 2, Math.PI / 2), std(0x2f6f9a, .7, { side: THREE.DoubleSide }), x, y + .34, -.18); h.scale.set(.55, .24, .24); const rim = put(new THREE.TorusGeometry(1, .06, 8, 36), brass, x, y + .34, -.18); rim.rotation.x = Math.PI / 2; rim.scale.set(.55, .24, .5); G.add(h, rim); for (const d of [-.25, .25]) box3(.1, .1, .5, dk, x + d, y + .06, -.18); for (const d of [-1, 1]) rod(G, wd, [x - .5, y + .38, -.18 + d * .08], [x + .5, y + .36, -.18 + d * .14], .022); }
  // the rail cap along the sheer, and a carved gallery under the stern windows
  for (const d of [-1, 1]) bent(G, brass, Array.from({ length: 26 }, (_, i) => { const x = -3.0 + i * 6.2 / 25, [a, b] = hull.at(spot(x, d)); return hullForm(a, 2.47, b); }), .035, .035);
  { const y = 2.46 + sheer(-3.05) - .03, x0 = -3.42; on(box3(.34, .07, 1.36, plain(RED, .6), x0 - .13, y - .06, 0), 1); on(box3(.38, .035, 1.4, brass, x0 - .13, y - .01, 0), 1); for (let i = 0; i <= 8; i++) { const z = -.66 + i * .165; on(cyl(.018, .028, .2, brass, x0 - .29, y + .1, z, 6), 1); } on(rod(G, brass, [x0 - .29, y + .22, -.68], [x0 - .29, y + .22, .68], .022), 1); for (const z of [-.5, 0, .5]) on(rod(G, brass, [x0 - .25, y - .08, z], [x0 + .02, y - .5, z * .9], .04, .02), 1); }
  const sailor = (x, y, z, shirt, up, g) => { const c = plain(shirt, .8); cyl(.09, .12, .28, c, x, y + .24, z, 10, g); cyl(.04, .05, .14, dk, x, y + .06, z, 8, g); ball(.1, plain(0xe8b48e, .7), x, y + .48, z, g); add(put(new THREE.SphereGeometry(.105, 14, 8, 0, TAU, 0, 1.3), plain(shirt === 0xb8262e ? 0x1f4a92 : 0xb8262e, .9), x, y + .5, z), g); for (const d of [-1, 1]) on(rod(G, c, [x + d * .08, y + .34, z], [x + d * (up && d > 0 ? .24 : .16), y + (up && d > 0 ? .56 : .14), z + .05], .035), g); };
  sailor(.45, 2.18, .95, 0xb8262e, 1); sailor(-.95, 2.3, .75, 0x1f7458, 0); sailor(1.75, 2.4, .55, 0xf2a81e, 1);
  // the beakhead: curved rails sweeping down from the bow to the figurehead, over a painted knee
  { const red2 = std(0xa82028, .55), tip = [4.72, 2.22, 0];
    for (const d of [-1, 1]) { bent(G, brass, [[3.0, 3.06, d * .68], [3.6, 2.7, d * .52], [4.15, 2.32, d * .3], [4.66, 2.3, d * .1], [4.9, 2.58, d * .09]], .05, .028); bent(G, red2, [[3.1, 1.72, d * .66], [3.75, 1.68, d * .44], [4.3, 1.88, d * .2], tip], .055, .035); bent(G, brass, [[3.0, 1.32, d * .66], [3.65, 1.34, d * .36], [4.22, 1.68, d * .12], [4.66, 2.12, d * .05]], .038, .025);
      for (const [a, b] of [[[3.62, 2.69, .5], [3.72, 1.68, .45]], [[4.16, 2.31, .29], [4.2, 1.83, .25]]]) rod(G, brass, [a[0], a[1], a[2] * d], [b[0], b[1], b[2] * d], .022); }
    bent(G, red2, [[3.15, .95, 0], [3.75, 1.28, 0], [4.3, 1.76, 0], tip], .13, .07); for (const d of [-1, 1]) for (let k = 0; k < 4; k++) ball(.038, brass, 3.6 + k * .24, 1.2 + k * .17, d * (.11 - k * .012));
    for (let k = 0; k < 4; k++) box3(.12, .03, .5 - k * .11, wd, 3.8 + k * .22, 1.8 + k * .055, 0); }
  { const L = new THREE.Group(), gilt = std(0xf6bc3c, .36, { metalness: .8 }), mane = std(0xd8901f, .46, { metalness: .65 }), deep = std(0xa8640f, .5, { metalness: .6 }), ink = plain(0x2a160c, .5); L.position.set(4.62, 2.55, 0); L.rotation.z = .12;
    const part = (geo, m, x, y, z, sx = 1, sy = sx, sz = sx) => { const a = put(geo, m, x, y, z); a.scale.set(sx, sy, sz); L.add(a); return a; }, sph = (r, m, x, y, z, sx, sy, sz) => part(new THREE.SphereGeometry(r, 18, 14), m, x, y, z, sx, sy, sz);
    sph(.22, gilt, -.34, -.14, 0, 1.15, 1, .95); sph(.25, gilt, -.02, .03, 0, 1, 1.15, .95).rotation.z = -.5; sph(.2, gilt, -.18, -.06, 0, 1.3, .9, .9).rotation.z = .5;
    // mane: two ruffs of locks round the head, then the head itself
    for (const [n, R, r, x, m] of [[13, .235, .085, .08, deep], [11, .18, .08, .17, mane]]) for (let k = 0; k < n; k++) { const a = k * TAU / n + x * 9, lock = part(new THREE.ConeGeometry(r, .27, 8), m, x - .04, .27 + Math.cos(a) * R, Math.sin(a) * R); lock.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-.55, Math.cos(a), Math.sin(a)).normalize()); }
    sph(.2, mane, .1, .27, 0); sph(.165, gilt, .25, .3, 0, 1, 1, 1.02); sph(.095, gilt, .38, .25, .05); sph(.095, gilt, .38, .25, -.05); sph(.05, ink, .475, .29, 0, .8, .7, 1.2); sph(.07, gilt, .33, .13, 0, 1.45, .6, 1.1); sph(.045, plain(0xc0262e, .5), .39, .18, 0, 1.6, .45, .9);
    for (const d of [-1, 1]) { sph(.048, gilt, .35, .39, d * .085, 1, .7, 1); sph(.026, plain(0xfff6dc, .4), .39, .355, d * .09); sph(.015, ink, .41, .355, d * .095); sph(.062, gilt, .18, .47, d * .14, .7, 1, 1); sph(.032, deep, .21, .47, d * .14, .5, 1, 1); part(new THREE.ConeGeometry(.017, .06, 6), plain(0xfff6dc, .4), .43, .2, d * .05).rotation.z = Math.PI;
      // forelegs reaching out, hind legs folded under
      const paw = (x, y, z) => { sph(.075, gilt, x, y, z, 1.25, .8, 1); for (const k of [-1, 0, 1]) sph(.033, gilt, x + .085, y - .015, z + k * .043); };
      const up = d > 0 ? .09 : -.04; bent(L, gilt, [[0, .04, d * .16], [.2, -.14 + up * .4, d * .2], [.42, -.06 + up, d * .2]], .095, .055); paw(.46, -.05 + up, d * .2);
      sph(.14, gilt, -.3, -.17, d * .13, 1.2, 1, .7).rotation.z = -.6; bent(L, gilt, [[-.3, -.2, d * .17], [-.1, -.36, d * .18], [-.3, -.46, d * .18], [-.14, -.53, d * .18]], .085, .05); paw(-.12, -.53, d * .18); }
    bent(L, gilt, [[-.54, -.1, 0], [-.78, .02, 0], [-.74, .28, 0], [-.54, .36, 0]], .042, .026); for (const [x, y, r] of [[-.5, .37, .08], [-.43, .41, .055]]) sph(r, deep, x, y, 0);
    G.add(L); }
  // bowsprit and masts, each with its cap, top and pennant
  rod(G, wd, [2.8, 2.6, 0], [5.55, 4.55, 0], .11, .055); ball(.09, brass, 5.57, 4.57, 0);
  pennant(G, 5.55, 4.5, 0, .9, .4, 0xb8262e, 0xf8ecd2);
  const mast = (x, top, r) => { rod(G, wd, [x, 1.9, 0], [x, top, 0], r, r * .5); ball(.1, brass, x, top + .06, 0); for (let y = 2.5; y < top - .4; y += .75) cyl(r * 1.12, r * 1.12, .09, brass, x, y, 0, 12); };
  mast(0, 8.75, .15); mast(2.15, 7.35, .13); mast(-2.2, 7.1, .11);
  const nest = (x, y, g) => { cyl(.34, .24, .22, wd, x, y, 0, 16, g); const t = put(new THREE.TorusGeometry(.34, .04, 8, 24), brass, x, y + .12, 0); t.rotation.x = Math.PI / 2; add(t, g); };
  nest(0, 5.28, 3); nest(2.15, 5.0, 5);
  // yards along the head and foot of each square sail
  const yard = (x, y, hw, g) => { const c = [x + FWD[0] * .05, y, FWD[1] * .05], d = [Math.cos(ROT), 0, -Math.sin(ROT)]; on(rod(G, dk, c.map((v, i) => v - d[i] * (hw + .16)), c.map((v, i) => v + d[i] * (hw + .16)), .065), g); for (const s of [-1, 1]) ball(.075, brass, ...c.map((v, i) => v + s * d[i] * (hw + .18)), g); };
  yard(0, 5.1, 1.55 * .86, 3); yard(0, 7.0, 1.2 * .86, 4); yard(0, 8.3, .82 * .86, 4); yard(2.15, 4.85, 1.18 * .86, 5); yard(2.15, 6.62, .92 * .86, 5);
  on(rod(G, dk, [-2.92, 5.0, 1.02], [-1.98, 7.82, -.06], .055), 6); for (const e of [[-2.92, 5.0, 1.02], [-1.98, 7.82, -.06]]) ball(.07, brass, ...e, 6);
  pennant(G, 0, 8.9, 0, 3.0, .42, 0xb8262e, 0xf2c14e, 4); pennant(G, 2.15, 7.45, 0, 1.6, .34, 0x1f4a92, 0xf8ecd2, 5); pennant(G, -2.2, 7.25, 0, 1.4, .3, 0x1f7458, 0xf2c14e, 6);
  // the great ensign at the stern: a swan's colours
  rod(G, wd, [-3.3, 5.3, 0], [-4.4, 6.85, 0], .045); ball(.07, brass, -4.42, 6.88, 0); [0xb8262e, 0xf8ecd2, 0x1f4a92].forEach((c, i) => pennant(G, -4.35 + i * .17, 6.72 - i * .25, 0, 1.25, .34, c, c, 2));
  // standing rigging, kept very thin
  for (const [a, b] of [[[0, 8.7, 0], [2.15, 7.3, 0]], [[2.15, 7.3, 0], [5.5, 4.55, 0]], [[0, 8.7, 0], [-2.2, 7.0, 0]]]) rod(G, rope, a, b, .012);
  // shrouds and ratlines: rope ladders from the rail up to each top
  for (const [x, y] of [[0, 5.22], [2.15, 4.95]]) for (const d of [-1, 1]) { const ends = [.22, .5, .78].map(o => { const [p, q] = hull.at(spot(x - o, d)); return hullForm(p, 2.47, q); }), up = [x, y, d * .1], at = (e, t) => e.map((v, i) => v + (up[i] - v) * t);
    for (const e of ends) { rod(G, rope, e, up, .012); ball(.045, dk, ...at(e, .02)); } for (let t = .1; t < .9; t += .085) { rod(G, rope, at(ends[0], t), at(ends[1], t), .007); rod(G, rope, at(ends[1], t), at(ends[2], t), .007); } }
  // the three great stern lanterns and the posts of the poop rail
  for (const [z, y] of [[0, 6.12], [-.55, 5.88], [.55, 5.88]]) { const x = -3.68; on(rod(G, brass, [-3.45, 5.38, z], [x, y - .2, z], .035), 2); cyl(.17, .11, .3, glow(0xffc45a, 1), x, y, z, 6, 2); cyl(.02, .22, .16, brass, x, y + .23, z, 6, 2); cyl(.13, .06, .09, brass, x, y - .19, z, 6, 2); ball(.05, brass, x, y + .34, z, 2); }
  for (const d of [-1, 1]) { const at = (i, y) => { const x = -.9 + i * .2, p = castleForm(x, y, d * (.68 + clamp((x + .9) / 1.45) * .27)); return [p[0] + castleX, p[1], p[2]]; }; bent(G, brass, Array.from({ length: 8 }, (_, i) => at(i, 4.47)), .022, .022, 2); for (let i = 0; i < 8; i++) cyl(.018, .024, .18, brass, ...at(i, 4.39), 6, 2); }
  // out on the water: a rowboat, dolphins, a little island with a palm, a buoy, gulls
  { const B = new THREE.Group(); B.position.set(.3, .25, 3.55); B.rotation.y = .3; const shellG = new THREE.SphereGeometry(1, 24, 12, 0, TAU, Math.PI / 2, Math.PI / 2), h = put(shellG, std(0xa84a28, .7, { side: THREE.DoubleSide }), 0, .22, 0); h.scale.set(.72, .3, .3); B.add(h); const rim = put(new THREE.TorusGeometry(1, .06, 8, 36), brass, 0, .22, 0); rim.rotation.x = Math.PI / 2; rim.scale.set(.72, .3, .6); B.add(rim); const fl = put(new THREE.CircleGeometry(1, 24), dk, 0, .12, 0); fl.rotation.x = -Math.PI / 2; fl.scale.set(.62, .24, 1); B.add(fl);
    for (const [x, c] of [[-.24, 0x1f4a92], [.24, 0x1f7458]]) { B.add(put(new THREE.CylinderGeometry(.08, .11, .24, 10), plain(c, .8), x, .3, 0), put(new THREE.SphereGeometry(.095, 12, 10), plain(0xe8b48e, .7), x, .52, 0), put(new THREE.ConeGeometry(.12, .12, 12), plain(0xb8262e, .9), x, .63, 0)); for (const d of [-1, 1]) rod(B, wd, [x, .34, d * .08], [x - .24, .02, d * .72], .025); } G.add(B); }
  const dolphin = (x, z, a, s) => { const D = new THREE.Group(), m = plain(0x5a7fb0, .4); D.position.set(x, .2, z); D.rotation.y = a; D.scale.setScalar(s); const t = put(new THREE.TorusGeometry(.42, .14, 10, 24, 2.3), m, 0, -.05, 0); t.rotation.z = .42; D.add(t); const nose = put(new THREE.ConeGeometry(.1, .34, 10), m, .46, .08, 0); nose.rotation.z = -2.2; D.add(nose); D.add(put(new THREE.SphereGeometry(.15, 14, 10), m, .34, .2, 0)); const fin = put(new THREE.ConeGeometry(.09, .28, 8), m, -.02, .5, 0); fin.rotation.z = .6; D.add(fin); for (const d of [-1, 1]) { D.add(put(new THREE.SphereGeometry(.028, 8, 6), dk, .4, .25, d * .13)); const f = put(new THREE.ConeGeometry(.07, .26, 6), m, -.44, .0, d * .09); f.rotation.set(d * 1.1, 0, 2.3); D.add(f); } G.add(D); };
  dolphin(4.0, 1.7, .5, 1); dolphin(3.0, 3.0, .2, .75); dolphin(-2.6, -3.5, 2.8, .9);
  { const ix = -3.0, iz = 3.3; const m = ball(.55, plain(0xe8c880, 1), ix, .1, iz); m.scale.set(1.15, .4, .9); const tr = plain(0x9a6a38, 1); let p = [ix + .1, .25, iz]; for (const n of [[ix + .16, .65, iz], [ix + .28, 1.0, iz], [ix + .46, 1.3, iz]]) { rod(G, tr, p, n, .075, .06); p = n; } for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + .3, leaf = put(new THREE.ConeGeometry(.12, .72, 4), plain(k % 2 ? 0x2f8a48 : 0x4aa650, .9), p[0] + Math.sin(a) * .32, p[1] - .02, p[2] + Math.cos(a) * .32); leaf.scale.z = .3; leaf.rotation.set(Math.cos(a) * 1.85, 0, -Math.sin(a) * 1.85, 'XYZ'); G.add(leaf); } for (const d of [-1, 1]) ball(.075, dk, p[0] + d * .08, p[1] - .1, p[2] + .06); G.add(lump(.2, .14, .18, 0x8a7a70, 3, ix - .42, .24, iz + .12)); ball(.07, red, ix - .2, .34, iz + .38); }
  cyl(.12, .2, .42, red, 2.0, .4, 4.2, 14); cyl(.135, .165, .1, white, 2.0, .42, 4.2, 14); ball(.08, glow(0xffd04d), 2.0, .7, 4.2);
  const gull = (x, y, z, a) => { const B = new THREE.Group(); B.position.set(x, y, z); B.rotation.y = a; const body = put(new THREE.SphereGeometry(.09, 10, 8), white, 0, 0, 0); body.scale.set(1.7, 1, 1); B.add(body); B.add(put(new THREE.SphereGeometry(.065, 10, 8), white, .17, .05, 0), put(new THREE.ConeGeometry(.025, .09, 6), plain(0xf2a81e), .27, .04, 0)); B.children.at(-1).rotation.z = -Math.PI / 2; for (const d of [-1, 1]) { const w = put(new THREE.BoxGeometry(.15, .022, .36), white, 0, .09, d * .2); w.rotation.x = -d * .45; const tip = put(new THREE.BoxGeometry(.11, .02, .2), plain(0x8a929e), -.02, .14, d * .46); tip.rotation.x = d * .1; B.add(w, tip); } G.add(B); };
  gull(3.9, 6.6, .9, .4); gull(4.4, 5.7, -.4, -.3); gull(-3.3, 8.0, .8, 2.6); gull(1.4, 8.5, -1.0, .9);
  return G;
}

export default {
  id: 'tall-ship', name: 'The tall ship', where: 'Our own ship, out of Amsterdam, about 1650', wide: 10.4, tall: 9.4, base: 5.2, sizes: [60, 125, 180], level: 'Hard', cover: { bg: '#f0a878', yaw: .55, pitch: -.2, zoom: .95, y: .43 },
  groups: ['The waterline', 'The gun deck', 'The stern castle', 'The mainsail', 'The high sails', 'The foresails', 'The swan sail'],
  spread: g => [[0, 0, 0], [0, .3, 0], [-.45, .9, 0], [0, .95, 0], [0, 1.65, 0], [.8, .95, 0], [-1.25, 1.7, 0]][g],
  open: { wide: 11.5, tall: 11.2 },
  parts: [
    { group: 0, cross: hull, prof: [[1, 1, 0], [1, 1, 1.3]], form: lines, fine: 3, sharp: 1.25, minC: 10, turn: tBow, paint: lower },
    { group: 1, cross: hull, prof: [[1, 1, 1.3], [1, 1, 2.45]], form: lines, fine: 3, sharp: 1.25, minC: 10, turn: tBow, paint: gunDeck },
    { group: 2, at: [castleX, 0], cross: castleOutline, prof: [[1, 1, 2.42], [1, 1, 4.32]], form: (t, s, x, y, z) => castleForm(x, y, z), fine: 2, minC: 5, minR: 2, sharp: 1.35, tip: [-2.55, 5.28, 0], size: .7, paint: castle },
    square(3, 0, 3.2, 5.05, 1.55, mainCourse, 6),
    square(4, 0, 5.5, 6.95, 1.2, mainTop, 4),
    square(4, 0, 7.3, 8.27, .82, topGallant, 4),
    square(5, 2.15, 3.25, 4.8, 1.18, foreCourse, 4),
    square(5, 2.15, 5.25, 6.58, .92, foreTop, 4),
    { group: 6, at: [-2.2 + FWD[0] * .14, FWD[1] * .14], rot: ROT, cross: rect(1.05, .045, .03), prof: [[1, 1, 5.45], [.62, 1, 6.4], [.24, 1, 7.45]], turn: .25, minC: 4, fill: .01, minR: 2, fine: 2, thin: .5, sharp: 1.4, form: (t, s, x, y, z) => [x + .22 * s, y + x * .12 * (1 - s), z + .24 * Math.max(0, 1 - (x / 1.05) ** 2) * Math.sin(Math.PI * Math.min(.97, .06 + s * .88))], paint: lateen(1.05) }
  ],
  decor,
  topper: s => { const G = new THREE.Group(), m = gold(), add = (g, x, y, z) => { const a = put(g, m, x * s, y * s, z * s); G.add(a); return a; }; add(new THREE.CylinderGeometry(.03 * s, .05 * s, .2 * s, 8), 0, .1, 0); const b = add(new THREE.SphereGeometry(.15 * s, 16, 12), 0, .28, 0); b.scale.set(1.5, .8, .9); for (const [x, y, r] of [[.18, .36, .065], [.24, .46, .058], [.2, .57, .056], [.24, .66, .075]]) add(new THREE.SphereGeometry(r * s, 12, 10), x, y, 0); const bk = add(new THREE.ConeGeometry(.035 * s, .14 * s, 8), .35, .63, 0); bk.rotation.z = -2; for (const d of [-1, 1]) { const w = add(new THREE.SphereGeometry(.14 * s, 14, 10), -.08, .42, d * .09); w.scale.set(1.3, .75, .22); w.rotation.z = -.6; } return G; },
  night: 'magic'
};
