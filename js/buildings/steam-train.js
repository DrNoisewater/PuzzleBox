import * as THREE from 'three';
import { arch, box, bunting, each, GLOW, GOLD, gold, lantern, lump, mark, mix, NONE, outline, plain, put, rect, ring, round, shade, shape, star, TAU, wood } from '../paint.js';

// ---- The steam train: our own "Prairie Star", number 7 ------------------------
// An American 4-4-0 of the 1870s. It runs along x, engine to the right. Boiler and smokebox are built standing up, then laid down.
const RED = '#c0262c', DRED = '#7d141c', BRASS = '#e9b64e', CREAM = '#fbf0d4', INK = '#241a1e', BLUE = '#1f4fa8', NAVY = '#122a63', GRN = '#1d7454', DGRN = '#0f4534', SKY = '#8fd0e4', OR = '#f08a2c', PINK = '#ef7d9a', TEAL = '#1fa0a0';
const gp = (P, f, col, mat = GOLD) => shape(P, f, col, mat);
const dot = (P, x, y, r, col, mat) => shape(P, g => g.arc(x, y, r, 0, TAU), col, mat);
const oval = (P, x, y, rx, ry, col, mat, a = 0) => shape(P, g => g.ellipse(x, y, rx, ry, a, 0, TAU), col, mat);
const poly = (P, pts, col, mat) => shape(P, g => { pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); }, col, mat);
const stroke = (P, f, w, col, mat = NONE) => { for (const [g, k] of [[P.c, col], [P.m, mat]]) { g.beginPath(); f(g); g.lineWidth = w; g.lineCap = 'round'; g.strokeStyle = k; g.stroke(); } };
// text upright in a y-up sheet, with a shadow behind like sign painters did
function words(P, t, x, y, s, col = BRASS, max = 9, shad = INK, mat = GOLD) { for (const [dx, dy, c, m] of [[.045 * s * 4, -.045 * s * 4, shad, NONE], [0, 0, col, mat]]) for (const [g, k] of [[P.c, c], [P.m, m]]) { g.save(); g.translate(x + dx * .25, y + dy * .25); g.scale(s / 100, -s / 100); g.font = '900 100px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = k; g.fillText(t, 0, 0, max / s * 100); g.restore(); } }
// draw a picture turned on the sheet: (u, v) is its middle, then right and up are the picture's own
function turned(P, u, v, m, f) { for (const g of [P.c, P.m]) { g.save(); g.transform(m[0], m[1], m[2], m[3], u, v); } f(); P.c.restore(); P.m.restore(); }
// a curling gold vine, mirrored by s
function scroll(P, x, y, r, s = 1, col = BRASS) { stroke(P, g => { g.moveTo(x - r * 1.7 * s, y - r * .1); g.quadraticCurveTo(x - r * .7 * s, y - r * .9, x, y); g.arc(x + s * r * .38, y, r * .38, s > 0 ? Math.PI : 0, s > 0 ? -.6 * Math.PI : 1.6 * Math.PI, s > 0); }, r * .16, col, GOLD); for (const [a, b] of [[-1.2, -.25], [-.6, -.35]]) oval(P, x + a * r * s, y + b * r - r * .12, r * .24, r * .11, col, GOLD, -.6 * s); }
const rose = (P, x, y, r, col = '#e2405a') => { for (const q of [-1, 1]) oval(P, x + q * r * 1.15, y - r * .35, r * .75, r * .36, '#3f8a4a', NONE, q * .4); for (let k = 0; k < 5; k++) { const a = k * TAU / 5; dot(P, x + Math.sin(a) * r * .55, y + Math.cos(a) * r * .55, r * .52, col); } dot(P, x, y, r * .55, mix(col.length === 7 ? col : '#e2405a', '#ffffff', .35)); dot(P, x + r * .08, y - r * .06, r * .24, mix(col.length === 7 ? col : '#e2405a', '#000000', .25)); };
function flag(P, x, y, s) { box(P, x, y - s * .9, s * .07, s * 1.6, BRASS, GOLD); for (let k = 0; k < 6; k++) box(P, x + s * .07, y + k * s * .11, s * 1.05, s * .11, k % 2 ? CREAM : RED); box(P, x + s * .07, y + s * .33, s * .48, s * .33, NAVY); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) dot(P, x + s * (.16 + i * .15), y + s * (.42 + j * .14), s * .033, '#fff'); }
// a framed painting: sky, far peaks, hills and a river or a setting sun
function view(P, x, y, w, h, o = {}) {
  box(P, x - w / 2 - .09, y - h / 2 - .09, w + .18, h + .18, BRASS, GOLD); box(P, x - w / 2 - .05, y - h / 2 - .05, w + .1, h + .1, o.rim || DRED); P.c.save(); P.c.beginPath(); P.c.rect(x - w / 2, y - h / 2, w, h); P.c.clip(); shade(P, x - w / 2, y - h / 2, w, h, o.low || '#ffd58a', o.high || '#5aa7d8'); P.m.fillStyle = NONE; P.m.fillRect(x - w / 2, y - h / 2, w, h);
  dot(P, x + w * (o.sun ?? .18), y + h * .08, h * .2, o.sunCol || '#ffe066');
  for (const [dx, pw, ph, c] of [[-.28, .5, .72, '#7b6fae'], [.12, .55, .58, '#94679f'], [.4, .4, .48, '#6c5f9c']]) { const px = x + w * dx, b = y - h * .18, t = b + h * ph; poly(P, [[px - w * pw / 2, b], [px, t], [px + w * pw / 2, b]], c); poly(P, [[px - w * pw * .13, t - h * ph * .26], [px, t], [px + w * pw * .13, t - h * ph * .26], [px + w * pw * .04, t - h * ph * .2], [px - w * pw * .04, t - h * ph * .31]], '#fff'); }
  shape(P, g => { g.moveTo(x - w / 2, y - h / 2); g.lineTo(x - w / 2, y - h * .1); g.quadraticCurveTo(x - w * .2, y - h * .02, x + w * .05, y - h * .18); g.quadraticCurveTo(x + w * .3, y - h * .08, x + w / 2, y - h * .14); g.lineTo(x + w / 2, y - h / 2); }, '#6da544');
  if (!o.dry) shape(P, g => { g.moveTo(x - w * .02, y - h * .19); g.bezierCurveTo(x + w * .2, y - h * .28, x - w * .18, y - h * .34, x - w * .1, y - h / 2); g.lineTo(x + w * .22, y - h / 2); g.bezierCurveTo(x + w * .08, y - h * .34, x + w * .3, y - h * .26, x + w * .04, y - h * .19); }, '#3fa3d0');
  for (let i = 0; i < 7; i++) { const px = x - w * .46 + i * w * .055 + (i > 3 ? w * .56 : 0), b = y - h * (.36 + (i % 2) * .05), t = h * (.22 + (i % 3) * .05); poly(P, [[px - w * .035, b], [px, b + t], [px + w * .035, b]], i % 2 ? '#1f5f3c' : '#2a7446'); }
  P.c.restore();
}
// ---- animals, drawn about 1 wide, facing right
function eagle(P, x, y, s, col = '#5a3620') { const q = (a, b) => [x + a * s, y + b * s]; for (const d of [-1, 1]) { poly(P, [q(d * .05, .08), q(d * .3, .36), q(d * .56, .44), q(d * .5, .32), q(d * .58, .26), q(d * .46, .2), q(d * .52, .1), q(d * .36, .08), q(d * .4, -.04), q(d * .08, -.12)], col); for (let k = 0; k < 3; k++) stroke(P, g => { g.moveTo(...q(d * .12, .06 - k * .05)); g.lineTo(...q(d * .42, .3 - k * .09)); }, s * .016, '#b07a44'); } poly(P, [q(-.13, -.18), q(0, -.38), q(.13, -.18), q(.04, -.22), q(-.04, -.22)], '#fbf6e8'); oval(P, x, y - .02 * s, .11 * s, .2 * s, mix(col, '#000000', .12)); dot(P, x + .02 * s, y + .22 * s, .095 * s, '#fbf6e8'); poly(P, [q(.08, .27), q(.21, .22), q(.14, .17), q(.1, .2)], '#f5a623'); dot(P, x + .045 * s, y + .245 * s, .018 * s, INK); }
function buffalo(P, x, y, s) { const q = (a, b) => [x + a * s, y + b * s], c = '#6b3f24', d = '#3f2416'; for (const a of [-.3, -.18, .1, .23]) box(P, x + a * s, y - .36 * s, .07 * s, .24 * s, d); oval(P, x - .14 * s, y - .06 * s, .26 * s, .17 * s, c); shape(P, g => { g.moveTo(...q(-.14, .1)); g.bezierCurveTo(...q(.02, .42), ...q(.3, .36), ...q(.34, .1)); g.lineTo(...q(.3, -.16)); g.lineTo(...q(-.04, -.18)); }, d); oval(P, x + .34 * s, y - .04 * s, .13 * s, .17 * s, c, NONE, .3); dot(P, x + .35 * s, y + .11 * s, .09 * s, d); stroke(P, g => { g.moveTo(...q(.33, .12)); g.quadraticCurveTo(...q(.48, .14), ...q(.45, .27)); }, .035 * s, CREAM); dot(P, x + .39 * s, y + .02 * s, .022 * s, CREAM); stroke(P, g => { g.moveTo(...q(-.39, .02)); g.quadraticCurveTo(...q(-.5, 0), ...q(-.47, -.2)); }, .025 * s, d); oval(P, x + .34 * s, y - .2 * s, .05 * s, .09 * s, d); }
function stag(P, x, y, s) { const q = (a, b) => [x + a * s, y + b * s], c = '#b7652a'; for (const [a, k] of [[-.24, -.04], [-.14, .03], [.1, -.02], [.18, .05]]) stroke(P, g => { g.moveTo(...q(a, -.08)); g.lineTo(...q(a + k, -.4)); }, .045 * s, '#8a4a1e'); oval(P, x - .04 * s, y - .04 * s, .26 * s, .13 * s, c); oval(P, x - .27 * s, y, .07 * s, .08 * s, CREAM); poly(P, [q(.1, .04), q(.22, .26), q(.31, .22), q(.23, -.04)], c); oval(P, x + .3 * s, y + .25 * s, .1 * s, .06 * s, c, NONE, -.35); dot(P, x + .39 * s, y + .215 * s, .022 * s, INK); dot(P, x + .29 * s, y + .27 * s, .014 * s, INK); for (const d of [-1, 1]) stroke(P, g => { g.moveTo(...q(.25, .3)); g.quadraticCurveTo(...q(.25 + d * .16, .36), ...q(.22 + d * .17, .5)); g.moveTo(...q(.25 + d * .09, .36)); g.lineTo(...q(.27 + d * .11, .46)); g.moveTo(...q(.24 + d * .15, .41)); g.lineTo(...q(.3 + d * .17, .45)); }, .025 * s, CREAM); }
function bear(P, x, y, s) { const c = '#5b3418', d = '#8a5a30'; for (const a of [-.2, .12]) { box(P, x + a * s, y - .36 * s, .12 * s, .2 * s, c); oval(P, x + (a + .07) * s, y - .35 * s, .09 * s, .05 * s, c); } oval(P, x - .06 * s, y - .08 * s, .29 * s, .2 * s, c); dot(P, x + .26 * s, y + .08 * s, .15 * s, c); for (const a of [.17, .33]) { dot(P, x + a * s, y + .22 * s, .055 * s, c); dot(P, x + a * s, y + .22 * s, .028 * s, d); } oval(P, x + .34 * s, y + .03 * s, .085 * s, .065 * s, d); dot(P, x + .4 * s, y + .05 * s, .028 * s, INK); dot(P, x + .28 * s, y + .12 * s, .022 * s, CREAM); dot(P, x + .285 * s, y + .12 * s, .012 * s, INK); }
const fish = (P, x, y, s) => { oval(P, x, y, .3 * s, .13 * s, '#7fbf9f'); poly(P, [[x - .26 * s, y], [x - .46 * s, y + .14 * s], [x - .46 * s, y - .14 * s]], '#e0705a'); for (let i = 0; i < 4; i++) dot(P, x - .1 * s + i * .09 * s, y + (i % 2) * .03 * s, .022 * s, '#e0445a'); dot(P, x + .2 * s, y + .03 * s, .025 * s, INK); };
const medal = (P, x, y, rx, ry, bg, f) => { oval(P, x, y, rx + .09, ry + .09, BRASS, GOLD); oval(P, x, y, rx + .045, ry + .045, DRED); oval(P, x, y, rx, ry, bg); f && f(); for (let k = 0; k < 16; k++) dot(P, x + Math.sin(k * TAU / 16) * (rx + .065), y + Math.cos(k * TAU / 16) * (ry + .065), .022, CREAM, GOLD); };
const band = (P, y, h = .11) => { box(P, 0, y - h / 2 - .035, P.W, h + .07, INK); box(P, 0, y - h / 2, P.W, h, BRASS, GOLD); box(P, 0, y + h * .1, P.W, h * .18, '#fff3c0', GOLD); each(P, Math.round(P.W / .26), x => dot(P, x, y - h * .16, .022, '#8a5d17', GOLD)); };

// ---- the boiler and the smokebox: lying down -----------------------------------
// round, but the underside (which nobody can see) gets only a sliver of the way round
const GAP = .95, SLIV = .045, SPAN = (TAU - GAP * 2) / (1 - SLIV), LOW = Math.PI / 2;
const under = { len: SPAN, at(t) { t = (t % 1 + 1) % 1; const t1 = (LOW - GAP) / SPAN, a = t < t1 ? t * SPAN : t < t1 + SLIV ? LOW - GAP + (t - t1) / SLIV * GAP * 2 : LOW + GAP + (t - t1 - SLIV) * SPAN; return [Math.sin(a), Math.cos(a)]; } };
const UNDER = (LOW - GAP) / SPAN + SLIV / 2;                 // the pieces start their round down here
const AXIS = 2.62, lying = (t, s, x, y, z) => [y, AXIS - x, z];
// where on the sheet the near side, far side and top are, and how a picture must turn there
const NEAR = [0, 1, -1, 0], FAR = [0, -1, 1, 0];
const uAt = P => { const t1 = (LOW - GAP) / SPAN, far = t1 + SLIV + (Math.PI - LOW - GAP) / SPAN, top = t1 + SLIV + (Math.PI * 1.5 - LOW - GAP) / SPAN; return { far: far * P.W, top: top * P.W }; };

const boiler = P => {                                   // royal blue, brass bands, three bays; near side, far side and top all differ
  const W = P.W, H = P.H, { far, top } = uAt(P), y1 = H * .34, y2 = H * .68;
  box(P, 0, 0, W, H, BLUE); for (let i = 0; i < W / .2; i++) box(P, i * .2, 0, .035, H, i % 2 ? NAVY : '#2a62c4');
  // bay by the cab: an eagle with flags / a stag / a star in a wreath
  const bay = (H * .34) / 2;
  turned(P, .06, bay, NEAR, () => medal(P, 0, 0, .34, .3, SKY, () => { eagle(P, 0, -.01, .62); }));
  turned(P, W + .06, bay, NEAR, () => medal(P, 0, 0, .34, .3, SKY, () => { eagle(P, 0, -.01, .62); }));
  turned(P, far, bay, FAR, () => medal(P, 0, 0, .34, .3, '#ffd58a', () => { box(P, -.34, -.3, .68, .14, '#6da544'); stag(P, -.03, -.02, .52); }));
  turned(P, top, bay, NEAR, () => { star(P, 0, 0, .34, 8, CREAM, BRASS); dot(P, 0, 0, .1, RED, GOLD); });
  // middle bay: landscape / rose garland / compass star and arrows
  const mid = (y1 + y2) / 2;
  for (const u of [0, W]) turned(P, u + .02, mid, NEAR, () => view(P, 0, 0, .66, .56));
  turned(P, far, mid, FAR, () => { for (const d of [-1, 1]) scroll(P, d * .1, 0, .22, d); rose(P, 0, .02, .17); rose(P, -.3, -.12, .09, '#ffd04d'); rose(P, .3, .13, .09, '#f4f0e6'); });
  turned(P, top, mid, NEAR, () => { for (const d of [-1, 1]) { stroke(P, g => { g.moveTo(-.34, d * .26); g.lineTo(.34, -d * .26); }, .045, BRASS, GOLD); poly(P, [[.42, -d * .32], [.3, -d * .15], [.24, -d * .29]], RED); } medal(P, 0, 0, .15, .15, RED, () => words(P, '7', 0, -.01, .28, CREAM)); });
  // front bay: flags / an eagle's shield / a sunburst
  const fr = (y2 + H) / 2;
  for (const u of [0, W]) turned(P, u, fr, NEAR, () => { flag(P, -.04, -.02, .34); turned(P, 0, 0, [-1, 0, 0, 1], () => flag(P, -.04, -.02, .34)); star(P, 0, .27, .1, 5, CREAM, BRASS); });
  turned(P, far, fr, FAR, () => { flag(P, -.34, .02, .26); medal(P, .13, 0, .2, .2, NAVY, () => { dot(P, .13, 0, .13, CREAM); dot(P, .19, .05, .11, NAVY); star(P, .02, -.07, .05, 5, CREAM, BRASS); }); });
  turned(P, top, fr, NEAR, () => { mark(P, 0, 0, .26, 'sun'); for (const d of [-1, 1]) scroll(P, d * .42, 0, .16, -d); });
  // gold vines on the shoulders, between the pictures
  for (const u of [far * .5, (far + top) / 2, (top + W) / 2]) for (const [v, s] of [[bay, 1], [mid, -1], [fr, 1]]) turned(P, u, v, NEAR, () => { scroll(P, -.02, .03 * s, .17, 1); scroll(P, .02, -.1 * s, .12, -1); dot(P, .2 * s, -.15 * s, .045, RED); star(P, -.2 * s, .17 * s, .07, 5, CREAM, BRASS); });
  band(P, .08); band(P, y1, .1); band(P, y2, .1); band(P, H - .08);
};
const smokebox = P => {                                 // graphite iron with red and gold: a buffalo, a trout, and a sunburst face
  const W = P.W, H = P.H, { far, top } = uAt(P), mid = .52;
  box(P, 0, 0, W, H, '#585a66'); for (let i = 0; i < 40; i++) box(P, P.R() * W, 0, .05 + P.R() * .09, H, i % 2 ? '#666877' : '#4a4c57');
  for (const u of [0, W]) turned(P, u, mid, NEAR, () => medal(P, 0, 0, .34, .3, '#ffd58a', () => { box(P, -.34, -.3, .68, .14, '#c8893a'); buffalo(P, -.02, .01, .58); }));
  turned(P, far, mid, FAR, () => medal(P, 0, 0, .34, .3, '#4fb3d0', () => { for (let k = -1; k < 2; k++) stroke(P, g => { g.moveTo(-.3, -.16 + k * .02); g.quadraticCurveTo(k * .1, -.1, .3, -.16); }, .025, CREAM); fish(P, .03, .03, .68); }));
  turned(P, top, mid, NEAR, () => { mark(P, 0, 0, .2, 'star'); for (const d of [-1, 1]) { star(P, d * .34, 0, .09, 4, CREAM, BRASS); dot(P, d * .34, .22, .05, RED); dot(P, d * .34, -.22, .05, RED); } });
  for (const u of [far * .5, (far + top) / 2, (top + W) / 2]) turned(P, u, mid, NEAR, () => { rose(P, 0, 0, .15); scroll(P, .1, .26, .13, 1); scroll(P, -.1, -.26, .13, -1); });
  // red ring with rivets, then the round face: sunburst wedges
  band(P, .09, .09); box(P, 0, .92, W, .2, RED); each(P, Math.round(W / .2), x => dot(P, x, 1.02, .05, BRASS, GOLD)); band(P, .89, .05);
  const y0 = 1.13; box(P, 0, y0, W, H - y0, NAVY); each(P, 14, (x, i) => poly(P, [[x - W / 40, y0], [x, H - .1], [x + W / 40, y0]], i % 2 ? BRASS : OR, GOLD)); each(P, 14, (x, i) => dot(P, x, y0 + .2, .06, i % 2 ? RED : CREAM), 0); band(P, H - .05, .07);
};
// ---- the tall red and black smokestack ------------------------------------------
const stack = P => {
  const W = P.W, H = P.H; box(P, 0, 0, W, H, RED);
  const n = 8, w = W / n; for (let j = 0; j < 10; j++) for (let i = 0; i <= n; i++) { const x = (i + (j % 2) * .5) * w, y = j * .26; poly(P, [[x - w * .42, y], [x, y + .22], [x + w * .42, y], [x, y - .22]], j < 4 ? '#2a2430' : (i + j) % 2 ? '#2a2430' : DRED); dot(P, x, y, .035, BRASS, GOLD); }
  // the painted band on the widest part: a running frieze of horseshoes, stars and hearts
  const b0 = H * .54, bh = H * .2; box(P, 0, b0 - .07, W, bh + .14, BRASS, GOLD); box(P, 0, b0, W, bh, CREAM);
  each(P, 8, (x, i) => { const y = b0 + bh / 2, k = i % 4; if (k === 0) { stroke(P, g => g.arc(x, y, bh * .26, -.7, Math.PI + .7), bh * .14, '#4a4c57'); for (let a = 0; a < 5; a++) dot(P, x + Math.cos(a * Math.PI / 4) * bh * .26, y + Math.sin(a * Math.PI / 4) * bh * .26, .018, CREAM); } else if (k === 1) star(P, x, y, bh * .38, 5, RED, DRED); else if (k === 2) rose(P, x, y, bh * .2); else mark(P, x, y, bh * .32, 'heart', RED); }, 0);
  each(P, 8, (x, i) => dot(P, x, b0 + bh / 2, .06, i % 2 ? BLUE : GRN));
  band(P, .1); band(P, H * .34, .08); box(P, 0, H - .4, W, .4, INK); each(P, 16, x => poly(P, [[x - W / 34, H - .38], [x, H - .12], [x + W / 34, H - .38]], RED)); band(P, H - .42, .08); band(P, H - .07, .12);
};
// ---- the brass domes -------------------------------------------------------------
const dome = kind => P => {
  const W = P.W, H = P.H, main = kind ? '#c8384a' : TEAL; box(P, 0, 0, W, H, main);
  each(P, 6, (x, i) => { const y = H * .4; arch(P, x, .18, W / 6 * .82, H * .5, BRASS, GOLD); arch(P, x, .23, W / 6 * .62, H * .42, CREAM); if (kind) { if (i % 3 === 0) stag(P, x - .02, y - .03, .4); else if (i % 3 === 1) rose(P, x, y, .1, '#3f6fd0'); else eagle(P, x, y - .04, .38); } else { if (i % 3 === 0) rose(P, x, y, .11); else if (i % 3 === 1) fish(P, x + .02, y, .45); else mark(P, x, y, .15, 'sun', OR); } });
  band(P, .09, .1); const top = H * .68; box(P, 0, top, W, H - top, BRASS, GOLD); each(P, 12, (x, i) => { poly(P, [[x - W / 26, top], [x, top + (H - top) * .7], [x + W / 26, top]], i % 2 ? main : NAVY); dot(P, x, top + .02, .045, i % 2 ? CREAM : RED); }); band(P, H - .1, .07);
};
// ---- the cab: varnished wood with arched windows ---------------------------------
function cabWindow(P, x, y, w, h) { arch(P, x, y - .06, w + .18, h + .17, BRASS, GOLD); arch(P, x, y - .02, w + .08, h + .08, CREAM); arch(P, x, y, w, h, '#ffc35c', GLOW); arch(P, x, y + h * .55, w * .9, h * .4, '#ffe39a', GLOW); }
function bars(P, x, y, w, h) { box(P, x - .018, y, .036, h, CREAM); box(P, x - w / 2, y + h * .62, w, .034, CREAM); box(P, x - w / 2 - .09, y - .11, w + .18, .09, DRED); }
function driver(P, x, y) { box(P, x - .2, y, .4, .24, '#2f5fb8'); for (const q of [-.1, .02]) box(P, x + q, y, .05, .24, CREAM); dot(P, x + .02, y + .37, .13, '#e8b48e'); poly(P, [[x - .09, y + .34], [x + .02, y + .18], [x + .15, y + .34], [x + .02, y + .3]], '#eee6da'); box(P, x - .14, y + .45, .34, .1, BLUE); box(P, x - .05, y + .43, .3, .035, INK); dot(P, x + .08, y + .39, .018, INK); poly(P, [[x - .14, y + .2], [x + .16, y + .2], [x + .04, y + .08]], RED); stroke(P, g => { g.moveTo(x + .16, y + .17); g.lineTo(x + .33, y + .34); }, .08, '#2f5fb8'); dot(P, x + .35, y + .36, .055, '#e8b48e'); }
function cat(P, x, y) { oval(P, x, y + .15, .15, .17, '#f09a3a'); dot(P, x, y + .37, .12, '#f09a3a'); for (const d of [-1, 1]) { poly(P, [[x + d * .11, y + .4], [x + d * .1, y + .55], [x + d * .02, y + .47]], '#f09a3a'); dot(P, x + d * .045, y + .39, .022, GRN); dot(P, x + d * .045, y + .39, .01, INK); oval(P, x + d * .07, y + .03, .05, .04, CREAM); } dot(P, x, y + .34, .018, PINK); for (let k = 0; k < 3; k++) box(P, x - .02, y + .12 + k * .07, .1, .02, '#c8701c'); stroke(P, g => { g.moveTo(x + .13, y + .06); g.quadraticCurveTo(x + .3, y + .08, x + .24, y + .26); }, .05, '#f09a3a'); }
function numberPlate(P, x, y, r) { dot(P, x, y, r + .06, BRASS, GOLD); dot(P, x, y, r, RED); for (let k = 0; k < 10; k++) dot(P, x + Math.sin(k * TAU / 10) * r * .8, y + Math.cos(k * TAU / 10) * r * .8, r * .07, CREAM); words(P, '7', x, y, r * 1.4, CREAM, 9, INK, NONE); }
const cab = P => {
  const W = P.W, H = P.H, s = 1.9, mid = W / 2;
  wood(P, '#b5682c', '#5e2f0e', 80); for (let x = 0; x < W; x += .19) box(P, x, 0, .016, H, '#6b3614');
  box(P, 0, 0, W, .12, DRED); band(P, .17, .07); box(P, 0, H - .28, W, .28, GRN); each(P, Math.round(W / .24), (x, i) => { i % 2 ? star(P, x, H - .14, .085, 5, CREAM, BRASS) : dot(P, x, H - .14, .045, BRASS, GOLD); }); band(P, H - .31, .05); band(P, H - .04, .05);
  const wy = H * .46, wh = H * .36;
  // near side: the driver leans out, the name below
  for (const o of [0, W]) { cabWindow(P, o, wy, .9, wh); driver(P, o + .02, wy); bars(P, o - .26, wy, .28, wh); box(P, o - .54, wy - .16, 1.08, .1, DRED);
    box(P, o - .78, .3, 1.56, .5, BRASS, GOLD); box(P, o - .72, .35, 1.44, .4, DGRN); words(P, 'PRAIRIE STAR', o, .55, .25, BRASS, 1.34);
    for (const d of [-1, 1]) scroll(P, o + d * .68, wy + .25, .13, -d); }
  // far side: the fireman's cat, and the number
  cabWindow(P, mid, wy, .9, wh); cat(P, mid + .1, wy + .01); bars(P, mid - .2, wy, .4, wh); numberPlate(P, mid, .57, .27); for (const d of [-1, 1]) { flag(P, mid + d * .62 - (d < 0 ? .08 : .2), .62, .25); rose(P, mid + d * .66, wy + .3, .1, d < 0 ? '#ffd04d' : '#e2405a'); }
  // front face, either side of the boiler: round-topped lookout windows and painted ovals
  for (const d of [-1, 1]) { cabWindow(P, s + d * .7, wy + .12, .34, wh * .8); bars(P, s + d * .7, wy + .12, .34, wh * .8); medal(P, s + d * .7, .66, .17, .22, SKY, () => d < 0 ? stag(P, s + d * .7, .66, .3) : bear(P, s + d * .7 - .02, .68, .34)); }
  star(P, s, H - .62, .16, 8, CREAM, BRASS);
  // back face, toward the tender: the open doorway with the firebox glowing
  const bx = W - s; arch(P, bx, .16, 1.06, H * .78, BRASS, GOLD); arch(P, bx, .16, .92, H * .74, '#3a2320'); arch(P, bx, .24, .52, .62, '#4a4c57'); arch(P, bx, .3, .36, .46, '#ff8a2a', GLOW); for (let i = -2; i <= 2; i++) box(P, bx + i * .07 - .012, .3, .024, .4, '#3a2320'); poly(P, [[bx - .2, .3], [bx - .1, .58], [bx - .02, .4], [bx + .08, .66], [bx + .2, .3]], '#ffd04d', GLOW);
  for (const [dx, c] of [[-.22, RED], [.22, BLUE]]) { dot(P, bx + dx, H * .64, .09, BRASS, GOLD); dot(P, bx + dx, H * .64, .065, CREAM); stroke(P, g => { g.moveTo(bx + dx, H * .64); g.lineTo(bx + dx + .04, H * .64 + .03); }, .016, c); } box(P, bx - .36, H * .52, .72, .05, BRASS, GOLD);
  for (const d of [-1, 1]) lantern(P, bx + d * .72, H * .57, .11, '#ffcf6b', .2);
};
// ---- the cab roof: wine red, painted panels ----------------------------------------
const roof = P => {
  const W = P.W, H = P.H, s = 1.9, mid = W / 2;
  box(P, 0, 0, W, H, '#8e2350'); for (let x = 0; x < W; x += .24) box(P, x, 0, .03, H, '#6f1a3e');
  box(P, 0, 0, W, .2, CREAM); each(P, Math.round(W / .22), (x, i) => { arch(P, x, -.04, .17, .2, i % 2 ? GRN : RED); dot(P, x, .06, .03, BRASS, GOLD); }); band(P, .24, .06);
  const y = .58;
  for (const o of [0, W]) medal(P, o, y, .42, .22, '#2b3f7a', () => { dot(P, o - .2, y + .04, .11, '#ffe9a0', GLOW); dot(P, o - .15, y + .08, .1, '#2b3f7a'); for (const [a, b] of [[.05, .09], [.22, .02], [.12, -.08], [.31, .1], [-.05, -.1]]) star(P, o + a, y + b, .05, 4, CREAM, BRASS); });
  medal(P, mid, y, .42, .22, '#ffb35c', () => { dot(P, mid, y - .08, .16, '#ffe066'); box(P, mid - .42, y - .22, .84, .12, '#a8456a'); for (const [a, b] of [[-.2, .08], [.04, .13], [.24, .05]]) stroke(P, g => { g.moveTo(mid + a - .08, y + b); g.quadraticCurveTo(mid + a - .03, y + b + .06, mid + a, y + b); g.quadraticCurveTo(mid + a + .03, y + b + .06, mid + a + .08, y + b); }, .022, INK); });
  for (const [u, c] of [[s, GRN], [W - s, BLUE]]) { medal(P, u, y, .26, .2, c, () => mark(P, u, y, .17, u < mid ? 'sun' : 'crown')); for (const d of [-1, 1]) rose(P, u + d * .56, y, .11, d > 0 ? '#ffd04d' : '#f4f0e6'); }
  for (const u of [s * .52, (s + mid) / 2 + .1, (mid + W - s) / 2 - .1, W - s * .52]) { scroll(P, u + .05, y, .19, 1); star(P, u + .02, y + .22, .09, 5, CREAM, BRASS); }
  // the crown of the roof, seen from above
  const t = .9; band(P, t, .06); box(P, 0, t + .08, W, H - t - .08, '#e9a93a'); each(P, Math.round(W / .3), (x, i) => { poly(P, [[x - .14, t + .1], [x, t + .34], [x + .14, t + .1]], i % 2 ? RED : GRN); dot(P, x + .15, t + .26, .045, CREAM); }); band(P, H - .06, .06);
};
// ---- the tender: emerald panels, the name in circus letters -------------------------
function panel(P, x, y, w, h) { box(P, x - w / 2, y, w, h, BRASS, GOLD); box(P, x - w / 2 + .05, y + .05, w - .1, h - .1, DRED); box(P, x - w / 2 + .09, y + .09, w - .18, h - .18, DGRN); for (const a of [-1, 1]) for (const b of [0, 1]) dot(P, x + a * (w / 2 - .09), y + .09 + b * (h - .18), .065, BRASS, GOLD); }
const tender = P => {
  const W = P.W, H = P.H, s = 2.25, mid = W / 2;
  box(P, 0, 0, W, H, GRN); each(P, Math.round(W / .3), x => box(P, x, 0, .09, H, '#228a63'));
  box(P, 0, 0, W, .2, RED); each(P, Math.round(W / .2), x => dot(P, x, .1, .035, BRASS, GOLD)); band(P, .23, .06);
  // near side: the name over a mountain valley
  for (const o of [0, W]) { panel(P, o, .34, 2.36, H - .68); words(P, 'PRAIRIE STAR', o, H - .57, .31, '#ffd35a', 2.1, RED); view(P, o, .72, 1.5, .5); for (const d of [-1, 1]) { rose(P, o + d * .96, .9, .1, d < 0 ? '#e2405a' : '#ffd04d'); scroll(P, o + d * .92, .6, .12, d); star(P, o + d * .95, H - .57, .09, 5, CREAM, BRASS); } }
  // far side: the bear by the river at sunset
  panel(P, mid, .34, 2.36, H - .68); words(P, 'No. 7  WESTWARD', mid, H - .57, .25, '#ffd35a', 2.0, RED); view(P, mid, .72, 1.5, .5, { low: '#ffcf5c', high: '#d4506e', sun: -.14, sunCol: '#fff0a0', rim: NAVY }); bear(P, mid + .42, .72, .42); fish(P, mid - .02, .54, .22); for (const d of [-1, 1]) { mark(P, mid + d * .96, .75, .14, d < 0 ? 'sun' : 'moon'); scroll(P, mid + d * .92, 1.06, .11, d); }
  // the ends
  panel(P, s, .34, 1.6, H - .68); numberPlate(P, s, .92, .28); for (const d of [-1, 1]) { rose(P, s + d * .52, .9, .11, '#f4f0e6'); star(P, s + d * .5, H - .6, .1, 5, CREAM, BRASS); star(P, s + d * .5, .56, .08, 5, CREAM, BRASS); }
  panel(P, W - s, .34, 1.6, H - .68); medal(P, W - s, .92, .42, .36, SKY, () => eagle(P, W - s, .88, .72)); for (const d of [-1, 1]) lantern(P, W - s + d * .64, .72, .09, '#ff5a4a', .16);
  // the flared rim
  band(P, H - .29, .06); box(P, 0, H - .23, W, .23, CREAM); bunting(P, 0, H - .04, W, H - .04, 0, [RED, BLUE, OR, GRN], .19); band(P, H - .02, .05);
};
// ---- cowcatcher and headlamp ----------------------------------------------------------
const catcher = P => {
  const W = P.W, H = P.H; box(P, 0, 0, W, H, RED);
  // the two slanted flanks carry white and gold slats; the flat back has its own painted shield
  const n = Math.round(W / .25); each(P, n, (x, i) => { box(P, x - W / n * .3, 0, W / n * .6, H, i % 2 ? '#ffd35a' : '#e0462c'); box(P, x - W / n * .5 - .02, 0, .045, H, INK); }, .5);
  for (const u of [W * .16, W * .84]) medal(P, u, H * .5, .2, .24, u < W / 2 ? NAVY : GRN, () => star(P, u, H * .5, .17, u < W / 2 ? 5 : 8, CREAM, BRASS));
  const b = W / 2; box(P, b - .95, .06, 1.9, H - .2, NAVY); medal(P, b, H * .48, .3, .26, CREAM, () => rose(P, b, H * .48, .13)); for (const d of [-1, 1]) { scroll(P, b + d * .62, H * .5, .17, d); star(P, b + d * .78, H * .5, .11, 5, CREAM, BRASS); }
  for (const o of [0, W]) { box(P, o - .1, 0, .2, H, BRASS, GOLD); dot(P, o, H * .55, .15, RED); star(P, o, H * .55, .12, 5, CREAM, BRASS); }
  band(P, .09, .09); box(P, 0, H - .22, W, .22, INK); each(P, Math.round(W / .18), (x, i) => dot(P, x, H - .11, .05, i % 2 ? CREAM : BRASS, i % 2 ? NONE : GOLD));
};
const lamp = P => {
  const W = P.W, H = P.H, q = W / 4; box(P, 0, 0, W, H, RED); box(P, 0, 0, W, .1, BRASS, GOLD); box(P, 0, H - .12, W, .12, BRASS, GOLD);
  dot(P, q, H * .5, .3, BRASS, GOLD); dot(P, q, H * .5, .24, '#fff2b8', GLOW); ring(P, q, H * .5, .17, .03, '#f2b840', GLOW); dot(P, q - .07, H * .5 + .08, .05, '#ffffff', GLOW);
  for (const [u, f] of [[0, () => stag(P, 0, H * .46, .34)], [W, () => stag(P, W, H * .46, .34)], [W / 2, () => buffalo(P, W / 2, H * .5, .38)], [W - q, () => mark(P, W - q, H * .5, .18, 'star')]]) medal(P, u, H * .5, .2, .21, u === W - q ? NAVY : CREAM, f);
  for (const u of [q / 2, q * 1.5, W - q * 1.5, W - q / 2]) { star(P, u, H * .5, .09, 4, CREAM, BRASS); }
};

// ---- the stand: track, meadow, water tower, friends ------------------------------------
const std = (c, r, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...o });
function sign(text, w, h, bg, fg) { const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = fg; g.lineWidth = 12; g.strokeRect(14, 14, c.width - 28, c.height - 28); g.fillStyle = fg; g.font = `900 ${c.height * .5}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, c.height / 2 + 4, c.width - 60); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return put(new THREE.BoxGeometry(w, h, .06), std(0xffffff, .7, { map: t }), 0, 0, 0); }
const rod = (G, m, a, b, r) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), c = put(new THREE.CylinderGeometry(r, r, d.length(), 8), m, ...A.clone().add(B).multiplyScalar(.5).toArray()); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); G.add(c); return c; };
function wheel(G, x, y, z, r, n, red, brass, iron) {                                  // a spoked wheel with a brass rim, facing out from the side
  const W = new THREE.Group(), d = Math.sign(z); W.position.set(x, y, z);
  W.add(put(new THREE.TorusGeometry(r - .06, .07, 10, 40), red, 0, 0, 0), put(new THREE.TorusGeometry(r, .03, 8, 40), brass, 0, 0, 0), put(new THREE.TorusGeometry(r - .14, .018, 6, 36), brass, 0, 0, d * .03));
  for (let k = 0; k < n; k++) { const a = k * TAU / n, s = put(new THREE.BoxGeometry(r * .075, r - .08, .05), red, Math.sin(a) * (r - .06) / 2, Math.cos(a) * (r - .06) / 2, 0); s.rotation.z = -a; W.add(s); }
  const hub = put(new THREE.CylinderGeometry(r * .2, r * .2, .14, 20), brass, 0, 0, d * .02); hub.rotation.x = Math.PI / 2; const cap = put(new THREE.SphereGeometry(r * .09, 12, 8), red, 0, 0, d * .1); W.add(hub, cap);
  if (r > .6) { const cw = put(new THREE.TorusGeometry(r - .24, .09, 6, 20, 1.6), red, 0, 0, -d * .01); cw.rotation.z = -2.4; W.add(cw); }
  G.add(W);
}
// ---- the friends by the line, sculpted round ------------------------------------------
const paintTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const dice = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
const V = a => new THREE.Vector3(...a);
function kit(P) {                                                                      // little modelling tools inside one group
  const add = (geo, m, x, y, z, sx = 1, sy = sx, sz = sx) => { const a = put(geo, m, x, y, z); a.scale.set(sx, sy, sz); P.add(a); return a; };
  const ball = (r, m, x, y, z, sx, sy, sz) => add(new THREE.SphereGeometry(r, 18, 14), m, x, y, z, sx, sy, sz);
  const limb = (m, a, b, r0, r1 = r0) => { const d = V(b).sub(V(a)), c = add(new THREE.CylinderGeometry(r1, r0, d.length(), 12, 1, true), m, ...V(a).add(V(b)).multiplyScalar(.5).toArray()); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); ball(r0, m, ...a); ball(r1, m, ...b); return c; };
  const turned = (m, pts, x = 0, y = 0, z = 0, sx = 1, sz = 1) => add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 24), m, x, y, z, sx, 1, sz);
  return { add, ball, limb, turned };
}
function folk(G, x, z, s, o) {                                                          // feet on the ground, about 1.1 tall at s = 1
  const P = new THREE.Group(); P.position.set(x, .12, z); P.rotation.y = o.turn || 0; P.scale.setScalar(s); const { add, ball, limb, turned } = kit(P);
  const skin = plain(0xf0bc94, .65), blush = plain(0xe88a7a, .8), coat = plain(o.coat, .85), trim = plain(o.trim, .8), leg = plain(o.legs || 0x3a4464, .85), boot = plain(0x3a2014, .6), hair = plain(o.hair, .9), ink = plain(0x1c1210, .4), white = plain(0xfdf8ee, .5), lip = plain(0xa8423a, .6), shade = new THREE.MeshStandardMaterial({ color: 0x3a1c10, transparent: true, opacity: .42, depthWrite: false });
  if (o.dress) { turned(coat, [[.001, .04], [.27, .03], [.26, .1], [.2, .24], [.13, .42], [.095, .52], [.001, .52]]); turned(trim, [[.262, .08], [.272, .1], [.245, .14]]); add(new THREE.CylinderGeometry(.1, .2, .37, 20, 1, true, -.6, 1.2), white, 0, .33, .012); for (const d of [-1, 1]) ball(.05, boot, d * .07, .03, .2, 1, .7, 1.5); }
  else for (const d of [-1, 1]) { limb(leg, [d * .068, .47, 0], [d * .082, .12, .005], .066, .05); limb(boot, [d * .082, .15, 0], [d * .085, .06, 0], .058, .056); ball(.058, boot, d * .087, .045, .04, 1, .75, 1.6); }
  turned(coat, [[.001, .44], [.125, .45], [.115, .55], [.13, .66], [.15, .73], [.1, .8], [.045, .82], [.001, .82]], 0, 0, 0, 1.06, .8); turned(trim, [[.124, .485], [.134, .5], [.124, .515]], 0, 0, 0, 1.08, .82);
  for (const d of [-1, 1]) { const c = add(new THREE.ConeGeometry(.04, .1, 4), white, d * .04, .775, .092); c.rotation.z = d * 2.5; } add(new THREE.ConeGeometry(.032, .11, 4), trim, 0, .73, .115).rotation.z = Math.PI; if (!o.dress) for (const y of [.55, .61, .67]) ball(.013, gold(), 0, y, .112);
  // arms: shoulder, elbow, wrist, then a hand with a thumb
  for (const d of [-1, 1]) { const A = d < 0 ? o.left : o.right, sh = [d * .165, .73, 0], [el, wr] = A || [[d * .23, .58, .01], [d * .235, .44, .04]]; limb(coat, sh, el, .052, .042); limb(coat, el, wr, .042, .033); ball(.036, trim, ...wr, 1, .6, 1); const h = V(wr).add(V(wr).sub(V(el)).normalize().multiplyScalar(.055)).toArray(); ball(.043, skin, ...h, .85, 1.1, .7); ball(.02, skin, h[0] - d * .035, h[1] + .008, h[2] + .012); }
  limb(skin, [0, .8, 0], [0, .87, 0], .045);
  const Y = .985; ball(.138, skin, 0, Y, 0, 1, 1.06, .96);
  for (const d of [-1, 1]) { ball(.028, white, d * .05, Y + .012, .118, 1, 1.15, .55); ball(.016, ink, d * .048, Y + .008, .133, 1, 1.15, .6); ball(.005, white, d * .044, Y + .018, .143); const b = add(new THREE.BoxGeometry(.05, .012, .012), hair, d * .052, Y + .054, .126); b.rotation.z = -d * .12; ball(.026, blush, d * .082, Y - .032, .104, 1, .65, .35); ball(.03, skin, d * .136, Y - .004, 0, .5, 1, .8); }
  ball(.024, skin, 0, Y - .018, .135, .9, 1, 1); const smile = add(new THREE.TorusGeometry(.036, .0075, 6, 14, 2.2), lip, 0, Y - .032, .124); smile.rotation.z = -Math.PI / 2 - 1.1;
  add(new THREE.SphereGeometry(.147, 22, 14, 0, TAU, 0, 1.15), hair, 0, Y + .006, -.012, 1, 1.05, 1).rotation.x = -.34; ball(.12, hair, 0, Y - .01, -.055, 1.12, 1.05, .8);
  if (o.moustache) for (const d of [-1, 1]) ball(.032, hair, d * .028, Y - .042, .128, 1.3, .5, .6).rotation.z = -d * .4;
  if (o.dress) for (const d of [-1, 1]) { ball(.06, hair, d * .115, Y - .06, -.02, .8, 1.4, 1); }
  const hat = o.hat && plain(o.hat, .85);
  if (o.wide) {                                                                        // a broad hat: curled brim, pinched crown, band, and its shade on the brow
    const brim = new THREE.LatheGeometry([[.1, 0], [.19, -.004], [.245, .012], [.265, .042], [.252, .048], [.23, .026], [.1, .018]].map(p => new THREE.Vector2(...p)), 32), q = brim.attributes.position; for (let i = 0; i < q.count; i++) { const a = q.getX(i), c = q.getZ(i); q.setY(i, q.getY(i) + Math.max(0, Math.abs(a) - .1) * .35 - Math.max(0, Math.abs(c) - .1) * .18); } brim.computeVertexNormals();
    const H = new THREE.Group(); H.position.set(0, Y + .095, -.012); H.rotation.x = -.16; const k = kit(H); k.add(brim, hat, 0, 0, 0); k.turned(hat, [[.135, 0], [.13, .07], [.115, .13], [.075, .15], [.03, .128], [.001, .125]]); k.turned(trim, [[.138, .012], [.136, .048], [.131, .05]]); P.add(H);
    add(new THREE.CylinderGeometry(.14, .14, .03, 24, 1, true, -1.3, 2.6), shade, 0, Y + .073, -.002); }
  if (o.bonnet) { const b = add(new THREE.SphereGeometry(.166, 24, 16, 0, TAU, 0, 1.45), hat, 0, Y + .012, -.02); b.rotation.x = -.62; for (let k = 0; k <= 12; k++) { const q = -.2 + k / 12 * (Math.PI + .4); ball(.03, k % 2 ? hat : white, Math.cos(q) * .158, Y + .012 + Math.sin(q) * .165, .062 + Math.sin(q) * .012); } for (const d of [-1, 1]) limb(trim, [d * .115, Y - .07, .075], [d * .015, Y - .14, .1], .012); ball(.025, trim, 0, Y - .142, .1, 1.5, .8, .8); }
  if (o.cap) { add(new THREE.SphereGeometry(.152, 22, 10, 0, TAU, 0, 1.0), hat, 0, Y + .025, -.01).rotation.x = -.15; add(new THREE.CylinderGeometry(.1, .1, .016, 20, 1, false, -1.2, 2.4), hat, 0, Y + .112, .075).rotation.x = .12; ball(.018, trim, 0, Y + .18, -.02); }
  G.add(P);
}
function dog(G, x, z, turn, s) {                                                        // a sitting hound, ears down, tail out
  const P = new THREE.Group(); P.position.set(x, .12, z); P.rotation.y = turn; P.scale.setScalar(s); const { add, ball, limb } = kit(P);
  const tan = plain(0xc8813a, .85), brown = plain(0x6e3c1c, .85), cream = plain(0xfaf0dc, .85), ink = plain(0x1c1210, .35);
  ball(.15, tan, 0, .2, -.09, 1, 1, 1.15); ball(.135, tan, 0, .3, .03, .95, 1.25, .95).rotation.x = .35; ball(.095, cream, 0, .29, .11, .9, 1.35, .7);
  for (const d of [-1, 1]) { ball(.085, tan, d * .12, .12, -.08, .75, 1, 1.25); limb(tan, [d * .14, .06, -.08], [d * .15, .035, .06], .036); ball(.045, cream, d * .15, .032, .09, 1, .7, 1.3); limb(cream, [d * .065, .3, .12], [d * .07, .05, .16], .038, .034); ball(.045, cream, d * .07, .03, .18, 1, .7, 1.3); }
  limb(tan, [0, .36, .06], [0, .47, .09], .085, .08); ball(.115, tan, 0, .52, .1); ball(.066, cream, 0, .49, .19, 1, .85, 1.2); ball(.03, ink, 0, .515, .27, 1.15, .85, .9); ball(.02, plain(0xd85a62, .6), 0, .445, .215, 1, .5, 1.3); ball(.03, cream, 0, .575, .19, .7, 1.6, .5);
  for (const d of [-1, 1]) { ball(.022, ink, d * .052, .548, .198); ball(.007, cream, d * .046, .556, .217); ball(.07, brown, d * .115, .5, .075, .5, 1.45, .85).rotation.z = d * .22; }
  const collar = add(new THREE.TorusGeometry(.09, .018, 8, 22), plain(0xc0262c, .6), 0, .42, .075); collar.rotation.x = Math.PI / 2 - .3; ball(.028, gold(), 0, .39, .17);
  limb(tan, [0, .16, -.24], [.06, .2, -.36], .035, .025); limb(cream, [.06, .2, -.36], [.11, .31, -.4], .025, .012); G.add(P);
}
function hide(seed) {                                                                   // a cow's coat: white with big brown map shapes
  return paintTex(512, 256, (g, w, h) => { const R = dice(seed); g.fillStyle = '#f8f1e4'; g.fillRect(0, 0, w, h); for (const [cx, cy, r] of [[70, 80, 62], [215, 60, 48], [300, 170, 66], [430, 90, 58], [140, 200, 40], [500, 210, 46]]) { for (const o of [-w, 0, w]) { g.fillStyle = '#8a4a24'; g.beginPath(); const n = 16, pts = Array.from({ length: n }, (_, k) => { const a = k * TAU / n, q = r * (.65 + .55 * ((Math.sin(k * 7.3 + cx) + 1) / 2)); return [cx + o + Math.cos(a) * q, cy + Math.sin(a) * q * .8]; }); g.moveTo((pts[0][0] + pts[n - 1][0]) / 2, (pts[0][1] + pts[n - 1][1]) / 2); pts.forEach((p, k) => { const q = pts[(k + 1) % n]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }); g.fill(); } } for (let i = 0; i < 900; i++) { g.strokeStyle = i % 2 ? '#ffffff30' : '#3a1c0820'; g.lineWidth = 2; const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 8); g.stroke(); } });
}
function cow(G, x, z, turn, s) {                                                        // faces +x, with a bell
  const P = new THREE.Group(); P.position.set(x, .12, z); P.rotation.y = turn; P.scale.setScalar(s); const { add, ball, limb, turned } = kit(P);
  const coat = std(0xffffff, .85, { map: hide(5) }), white = plain(0xf8f1e4, .85), brown = plain(0x8a4a24, .85), pink = plain(0xeaa29a, .7), horn = plain(0xe8d6a6, .5), ink = plain(0x1c1210, .35), hoof = plain(0x3a2a22, .55);
  // one smooth barrel: rump, belly and shoulders
  const body = new THREE.LatheGeometry([[.001, -.56], [.17, -.54], [.27, -.44], [.29, -.28], [.315, -.04], [.3, .16], [.285, .3], [.21, .44], [.1, .5], [.001, .51]].map(p => new THREE.Vector2(...p)), 32); body.rotateZ(-Math.PI / 2); add(body, coat, 0, .66, 0, 1, 1.04, .9);
  for (const d of [-1, 1]) { ball(.14, coat, -.36, .66, d * .13, 1, 1.35, .75); ball(.13, coat, .28, .62, d * .12, .9, 1.4, .7);
    // legs with knees and split hooves
    for (const [px, kx, fx] of [[.3, .32, .31], [-.38, -.44, -.39]]) { const zz = d * .15, step = px > 0 && d > 0 ? .08 : 0; limb(white, [px, .56, zz], [kx + step / 2, .31, zz], .085, .05); limb(white, [kx + step / 2, .31, zz], [fx + step, .09, zz], .048, .04); add(new THREE.CylinderGeometry(.048, .062, .085, 12), hoof, fx + step, .043, zz); } }
  ball(.115, pink, -.2, .39, 0, 1.15, .75, 1); for (const [a, c] of [[-.25, -.05], [-.25, .05], [-.14, -.05], [-.14, .05]]) limb(pink, [a, .34, c], [a, .29, c], .022, .014);
  limb(coat, [.36, .74, 0], [.63, .96, 0], .19, .12); ball(.1, white, .47, .66, 0, .8, 1.3, .7);
  // head: broad brow, long face, soft muzzle
  const H = new THREE.Group(); H.position.set(.66, 1.0, 0); H.rotation.z = -.22; const k = kit(H); P.add(H);
  k.ball(.15, coat, 0, 0, 0, 1.05, 1, 1); k.limb(white, [.04, -.02, 0], [.2, -.09, 0], .11, .09); k.ball(.105, pink, .23, -.105, 0, .9, .82, 1.15); k.ball(.04, white, .08, .08, 0, 1.6, .7, .6);
  for (const d of [-1, 1]) { k.ball(.018, ink, .31, -.08, d * .052, .5, 1, .8); k.ball(.04, white, .1, .035, d * .115, .8, 1, .6); k.ball(.027, ink, .125, .032, d * .128); k.ball(.008, white, .147, .043, d * .135); const lid = k.add(new THREE.TorusGeometry(.038, .011, 6, 14, Math.PI), brown, .12, .045, d * .128); lid.rotation.y = d * .55;
    const ear = k.ball(.085, brown, -.05, .05, d * .2, .55, .5, 1.25); ear.rotation.x = d * .35; k.ball(.05, pink, -.028, .05, d * .21, .4, .4, 1.3).rotation.x = d * .35;
    k.limb(horn, [-.04, .12, d * .08], [-.05, .2, d * .14], .032, .022); k.limb(horn, [-.05, .2, d * .14], [-.01, .25, d * .14], .022, .007); }
  k.ball(.05, brown, -.02, .15, 0, 1, .8, 1.4); k.add(new THREE.TorusGeometry(.028, .006, 5, 12, 2.4), ink, .3, -.14, 0).rotation.set(0, Math.PI / 2, Math.PI + .35);
  const collar = add(new THREE.TorusGeometry(.165, .025, 8, 26), plain(0xc0262c, .6), .5, .85, 0, 1, 1.05, 1); collar.rotation.set(0, Math.PI / 2, 0); collar.rotateX(.68); turned(gold(), [[.075, 0], [.062, .03], [.052, .09], [.02, .12], [.001, .12]], .66, .57, 0); ball(.022, ink, .66, .565, 0);
  limb(white, [-.55, .8, 0], [-.65, .58, 0], .028, .02); limb(white, [-.65, .58, 0], [-.64, .32, 0], .02, .016); ball(.055, brown, -.64, .26, 0, .8, 1.8, .8);
  G.add(P);
}
// ---- the pines, the grass and the ground ------------------------------------------------
function pine(G, x, z, s, seed) {                                                        // ragged boughs in tiers, darker underneath, the trunk showing
  const R = dice(seed * 77 + 3), bark = plain(0x6a4226, 1); G.add(put(new THREE.CylinderGeometry(.035 * s, .1 * s, 1.7 * s, 8), bark, x, .1 + .85 * s, z));
  const P = [], C = [], tones = [[0x1d4a34, 0x2f6e46], [0x245238, 0x45814a], [0x1a4238, 0x2c6a52]][seed % 3], n = 6;
  for (let t = 0; t < n; t++) { const y = .12 + (.42 + t * .25 + (R() - .5) * .06) * s, r = (.56 - t * .075) * s * (.85 + R() * .3), h = (.4 - t * .025) * s, m = 16, off = R() * TAU, ox = x + (R() - .5) * .08 * s, oz = z + (R() - .5) * .08 * s;
    const ring = Array.from({ length: m }, (_, i) => { const a = off + i * TAU / m, q = r * (i % 2 ? .55 + R() * .2 : .9 + R() * .28); return [ox + Math.sin(a) * q, y - (i % 2 ? 0 : .09 * s) + (R() - .5) * .05 * s, oz + Math.cos(a) * q]; });
    for (let i = 0; i < m; i++) { const a = ring[i], b = ring[(i + 1) % m], top = [ox, y + h, oz], under = [ox, y + .08 * s, oz]; for (const [tri, cs] of [[[top, a, b], [1, i % 2 ? 1 : .75, i % 2 ? .75 : 1]], [[under, b, a], [0, 0, 0]]]) tri.forEach((p, k) => { P.push(...p); const c = new THREE.Color(tones[0]).lerp(new THREE.Color(tones[1]), cs[k] * (.55 + t / n * .5)); C.push(c.r, c.g, c.b); }); } }
  G.add(soup(P, C, .95));
}
function soup(P, C, rough = .9) {                                                        // many loose triangles in one mesh, each with its color
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); q.computeVertexNormals(); return put(q, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, side: THREE.DoubleSide }), 0, 0, 0);
}
const GR = 5.55, PATH = [[-2.5, 3.6], [-1.7, 3.3], [-1.1, 2.7], [-.3, 2.5], [.1, 1.9], [.0, 1.3]], CREEK = [[5.6, .9], [4.2, 1.9], [3.9, 3.0], [2.6, 3.6], [2.2, 4.5], [1.1, 5.6]];
const along = (L, n) => { const c = new THREE.CatmullRomCurve3(L.map(([x, z]) => new THREE.Vector3(x, 0, z))); return Array.from({ length: n + 1 }, (_, i) => { const p = c.getPoint(i / n); return [p.x, p.z]; }); };
const path = along(PATH, 40), creek = along(CREEK, 60), near = (L, x, z) => Math.min(...L.map(([a, b]) => Math.hypot(x - a, z - b)));
function ground() {
  const R = dice(23), S = 1024, k = S / (GR * 2);
  return paintTex(S, S, g => { g.translate(S / 2, S / 2); g.scale(k, k); g.lineCap = 'round'; g.lineJoin = 'round';
    g.fillStyle = '#8fa744'; g.fillRect(-GR, -GR, GR * 2, GR * 2);
    const blot = (x, z, r, col) => { const q = g.createRadialGradient(x, z, 0, x, z, r); q.addColorStop(0, col + 'cc'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(x - r, z - r, r * 2, r * 2); };
    for (let i = 0; i < 260; i++) blot((R() - .5) * 11, (R() - .5) * 11, .3 + R() * .9, ['#d2b64c', '#5f8a34', '#b9b04a', '#4f7a30', '#e0c25a', '#7a9a3a'][i % 6]);
    for (let i = 0; i < 7000; i++) { const x = (R() - .5) * 11, z = (R() - .5) * 11, l = .05 + R() * .12; g.strokeStyle = ['#e8d26a90', '#3f6a2890', '#b8c25890', '#d8a84880', '#6c9a3890'][i % 5]; g.lineWidth = .012 + R() * .012; g.beginPath(); g.moveTo(x, z); g.quadraticCurveTo(x + (R() - .5) * .04, z - l * .6, x + (R() - .5) * .1, z - l); g.stroke(); }
    const line = (L, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); L.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
    line(path, .62, '#a88a4c80'); line(path, .46, '#c09a62'); line(path, .3, '#d4b078'); for (let i = 0; i < 260; i++) { const [x, z] = path[i % path.length]; g.fillStyle = ['#8a6a40', '#e8cc98', '#a8845430'][i % 3]; g.beginPath(); g.ellipse(x + (R() - .5) * .34, z + (R() - .5) * .34, .022, .013, R() * 3, 0, TAU); g.fill(); }
    line(creek, .92, '#7a6a3a'); line(creek, .76, '#c8ae74');
    for (const z of [-1.3, 1.3]) { g.fillStyle = '#a8927090'; g.fillRect(-GR, z - .2, GR * 2, .4); } for (let i = 0; i < 2600; i++) { const x = (R() - .5) * 11, z = (R() < .5 ? -1 : 1) * (1.2 + R() * R() * .45); g.fillStyle = ['#8a7a68', '#d0c0a4', '#6a5a4c', '#b89c7c'][i % 4]; g.beginPath(); g.ellipse(x, z, .02 + R() * .022, .016 + R() * .012, R() * 3, 0, TAU); g.fill(); }
  });
}
function prairie(G) {
  const R = dice(91), top = put(new THREE.CircleGeometry(GR, 96), std(0xffffff, .95, { map: ground() }), 0, .122, 0); top.rotation.x = -Math.PI / 2; top.castShadow = false; G.add(top);
  // the creek: a glossy ribbon of water with stones on its banks and reeds
  { const P = [], UV = [], I = [], n = creek.length - 1; creek.forEach(([x, z], i) => { const [a, b] = creek[Math.max(0, i - 1)], [c, d] = creek[Math.min(n, i + 1)], l = Math.hypot(c - a, d - b) || 1, w = .24 + .07 * Math.sin(i * .5), px = -(d - b) / l * w, pz = (c - a) / l * w; for (const [q, u] of [[1, 0], [-1, 1]]) { let X = x + q * px, Z = z + q * pz; const r = Math.hypot(X, Z); if (r > GR - .03) { X *= (GR - .03) / r; Z *= (GR - .03) / r; } P.push(X, .136, Z); UV.push(u, i / 12); } if (i < n) I.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); });
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); q.setIndex(I); q.computeVertexNormals();
    const water = paintTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#7ab8a8'); gr.addColorStop(.3, '#2a86b0'); gr.addColorStop(.7, '#2a86b0'); gr.addColorStop(1, '#7ab8a8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.strokeStyle = i % 2 ? '#e8fff8a0' : '#0e567a80'; g.lineWidth = 2; const x = 8 + R() * 48, y = R() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y + 9, x, y + 18); g.stroke(); } }); water.wrapT = THREE.RepeatWrapping;
    const m = put(q, std(0xffffff, .18, { map: water, metalness: .1, envMapIntensity: 1.3, side: THREE.DoubleSide }), 0, 0, 0); m.castShadow = false; G.add(m); }
  for (let i = 0; i < 70; i++) { const [x, z] = creek[(i * 7) % creek.length], a = R() * TAU, d = .34 + R() * .1, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (Math.hypot(X, Z) < GR - .1 && near(creek, X, Z) > .28) G.add(lump(.05 + R() * .07, .035 + R() * .04, .05 + R() * .05, [0x9a8a7a, 0xb8a088, 0x7a6a60][i % 3], i, X, .14, Z)); }
  const free = (x, z) => Math.abs(z) > 1.45 && Math.hypot(x, z) < GR - .12 && near(path, x, z) > .34 && near(creek, x, z) > .36;
  const P = [], C = [], tri = (a, b, c, col) => { P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) C.push(col.r, col.g, col.b); };
  const blade = (x, z, h, w, a, lean, col) => { const dx = Math.cos(a) * w, dz = Math.sin(a) * w, lx = -Math.sin(a) * lean, lz = Math.cos(a) * lean, m = [x + lx * .35, .12 + h * .62, z + lz * .35], tip = [x + lx, .12 + h * .95, z + lz], l = [x - dx, .12, z - dz], r = [x + dx, .12, z + dz], ml = [m[0] - dx * .6, m[1], m[2] - dz * .6], mr = [m[0] + dx * .6, m[1], m[2] + dz * .6], dark = col.clone().multiplyScalar(.72); tri(l, r, mr, dark); tri(l, mr, ml, dark); tri(ml, mr, tip, col); };
  const greens = [0x6f9a34, 0x93b23e, 0xc9b442, 0xe2c55c, 0x4f802e, 0xb89a3a].map(c => new THREE.Color(c));
  for (let i = 0; i < 620; i++) { const x = (R() - .5) * 11.1, z = (R() - .5) * 11.1; if (!free(x, z)) continue; const col = greens[Math.floor((Math.sin(x * 1.3) + Math.cos(z * 1.7) + 2) * 1.4 + R() * 1.4) % 6], tall = (z < -2 ? .34 : .2) * (.6 + R() * .8) * (Math.hypot(x, z) > 4.6 ? 1.35 : 1); for (let b = 0; b < 8; b++) blade(x + (R() - .5) * .16, z + (R() - .5) * .16, tall * (.6 + R() * .7), .017, R() * TAU, (R() - .5) * .2, col); }
  for (let i = 0; i < 240; i++) { const x = (R() - .5) * 11, z = (R() < .5 ? -1 : 1) * (1.46 + R() * .25); if (free(x, z)) for (let b = 0; b < 4; b++) blade(x + (R() - .5) * .1, z, .09 + R() * .08, .012, R() * TAU, (R() - .5) * .1, greens[i % 4]); }
  for (let i = 0; i < 46; i++) { const [x, z] = creek[(i * 11) % creek.length], a = R() * TAU, X = x + Math.cos(a) * .42, Z = z + Math.sin(a) * .42; if (free(X, Z) || (Math.hypot(X, Z) < GR - .2 && near(creek, X, Z) > .3 && Math.abs(Z) > 1.5)) for (let b = 0; b < 5; b++) blade(X + (R() - .5) * .1, Z + (R() - .5) * .1, .28 + R() * .22, .014, R() * TAU, (R() - .5) * .16, greens[b % 2 ? 4 : 0]); }
  // wildflowers in drifts
  const petals = [0xffd23a, 0xe8547c, 0xfaf6ee, 0x7a6ad8, 0xf2702c].map(c => new THREE.Color(c)), eye = new THREE.Color(0x8a4a10), stem = new THREE.Color(0x4f7a2c);
  [[-3.6, 2.7, 0], [-4.3, -2.0, 3], [-1.9, 4.5, 1], [.6, 3.5, 2], [1.6, 2.2, 0], [3.4, 2.1, 3], [4.4, 3.0, 1], [-2.6, -3.5, 4], [1.4, -3.0, 1], [4.4, -2.4, 2], [-.6, -2.4, 0], [-3.9, 3.6, 3], [3.3, 4.1, 4], [-.9, 4.3, 0], [2.6, -2.2, 3]].forEach(([cx, cz, c]) => { for (let i = 0; i < 22; i++) { const x = cx + (R() - .5) * (R() + .4) * 1.1, z = cz + (R() - .5) * (R() + .4) * .8; if (!free(x, z)) continue; const h = .12 + R() * .14, r = .032 + R() * .02, y = .12 + h; blade(x, z, h * 1.05, .007, R() * TAU, 0, stem); for (let p = 0; p < 6; p++) { const a = p * TAU / 6, b = a + .8; tri([x, y, z], [x + Math.cos(a) * r * 1.4, y + .014, z + Math.sin(a) * r * 1.4], [x + Math.cos(b) * r * 1.4, y + .014, z + Math.sin(b) * r * 1.4], petals[c]); } for (let p = 0; p < 4; p++) tri([x, y + .034, z], [x + Math.cos(p * 1.57) * r * .5, y + .012, z + Math.sin(p * 1.57) * r * .5], [x + Math.cos(p * 1.57 + 1.57) * r * .5, y + .012, z + Math.sin(p * 1.57 + 1.57) * r * .5], eye); } });
  G.add(soup(P, C));
  // sage bushes and boulders
  for (const [x, z, r] of [[-4.7, 1.9, .34], [4.6, -1.9, .3], [1.8, -4.3, .36], [-2.3, -4.4, .28], [4.9, 1.75, .22], [-3.6, 3.9, .24], [-5.0, -.0 - 1.7, .24]]) for (let i = 0; i < 9; i++) { const a = i * 2.4, d = r * (i ? .65 : 0); G.add(lump(r * (.55 - i * .02), r * (.5 - i * .02), r * .5, [0x6f8a58, 0x8ca468, 0x55724a][i % 3], i + x, x + Math.cos(a) * d, .14 + r * (.35 + (i % 3) * .16), z + Math.sin(a) * d)); }
  for (const [x, z, sx, sy] of [[3.0, -4.1, .5, .42], [2.4, -4.3, .3, .22], [-1.9, -4.7, .34, .24], [-4.6, 2.6, .3, .2]]) G.add(lump(sx, sy, sx * .8, 0xc08a68, x, x, .1 + sy * .5, z));
}
// soft smoke: round puffs that fade at the edges and are still lit by the sky
function puffs(on, G) {
  const R = dice(5), mat = o => { const m = new THREE.MeshStandardMaterial({ color: 0xfbf6ee, roughness: 1, transparent: true, opacity: o, depthWrite: false, emissive: 0x3a3840 }); m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a *= smoothstep(.04, .8, abs(dot(normalize(vNormal), normalize(vViewPosition))));'); }; return m; }, thick = mat(.95), thin = mat(.62), geo = new THREE.SphereGeometry(1, 20, 14);
  for (let i = 0; i < 52; i++) { const t = i / 51, billow = Math.sin(t * 19) * .5 + .5, x = 2.98 - t * 3.9 + (R() - .5) * .55 * t, y = 5.72 + Math.sin(t * 2.2) * 1.05 + (R() - .5) * .75 * t, z = (R() - .5) * .9 * t, r = .1 + t * .3 * (.55 + billow * .7) + R() * .14 * t; const p = put(geo, t < .65 ? thick : thin, x, y, z); p.scale.set(r, r * .86, r); p.castShadow = false; p.renderOrder = 2 + i; G.add(on(p, 2)); }
}
function logs(on, G, brass) {                                                            // split wood with real bark and rings on the cut ends
  const R = dice(17), bark = [0x8a5a34, 0xa87044, 0x6e4628].map((c, k) => std(0xffffff, 1, { map: paintTex(256, 256, (g, w, h) => { g.fillStyle = '#' + c.toString(16); g.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { const x = R() * w, y = R() * h, l = 20 + R() * 80; g.strokeStyle = ['#2a160a', '#d8a870', '#4a2c14'][i % 3] + (i % 3 === 1 ? '70' : 'c0'); g.lineWidth = 2 + R() * 4; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 5, y + l * .3, x - 5, y + l * .6, x + 2, y + l); g.stroke(); } for (let i = 0; i < 3 + k; i++) { g.fillStyle = '#3a200e'; g.beginPath(); g.ellipse(R() * w, R() * h, 9, 14, 0, 0, TAU); g.fill(); } }) }));
  const end = std(0xffffff, .85, { map: paintTex(128, 128, g => { g.fillStyle = '#5a3a20'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#edc48a'; g.beginPath(); g.arc(64, 64, 55, 0, TAU); g.fill(); for (let r = 8; r < 54; r += 9) { g.strokeStyle = '#a8703c'; g.lineWidth = 3; g.beginPath(); g.ellipse(64 + r * .06, 62, r, r * .94, 0, 0, TAU); g.stroke(); } g.strokeStyle = '#7a4a24'; g.lineWidth = 3; for (const a of [.4, 2.6, 4.4]) { g.beginPath(); g.moveTo(64, 63); g.lineTo(64 + Math.cos(a) * 50, 63 + Math.sin(a) * 50); g.stroke(); } }) });
  const log = (x, y, z, l, r, yaw, tilt, k) => {                                        // bark round the side, a ringed disc at each end
    const a = new THREE.Group(), r1 = r * (.9 + R() * .18); a.position.set(x, y, z); a.add(put(new THREE.CylinderGeometry(r1, r, l, 12, 1, true), bark[k], 0, 0, 0)); for (const d of [-1, 1]) { const c = put(new THREE.CircleGeometry(d > 0 ? r1 : r, 12), end, 0, d * l / 2, 0); c.rotation.x = -d * Math.PI / 2; a.add(c); } a.rotation.set(R() * 6, yaw, Math.PI / 2 + tilt, 'YZX'); G.add(on(a, 6)); };
  for (let row = 0; row < 3; row++) for (let i = 0; i < 7 - row; i++) log(-3.3 + (R() - .5) * .25, 2.98 + row * .21, (i - (6 - row) / 2) * .25 + (R() - .5) * .03, 1.75 - row * .2 + (R() - .5) * .25, .11 + R() * .025, (R() - .5) * .14, (R() - .5) * .07, (i + row) % 3);
  log(-3.75, 3.62, .22, 1.0, .1, 1.1, .1, 1); log(-2.6, 3.55, -.35, .95, .095, -.55, -.16, 2); log(-3.9, 3.5, -.45, .7, .09, .35, .3, 0);
}
function decor() {
  const G = new THREE.Group(), red = std(0xc8262c, .45, { metalness: .25 }), brass = gold(), iron = std(0x2c2e38, .45, { metalness: .6 }), steel = std(0xaab0bc, .3, { metalness: .85 }), dark = plain(0x3a2b26, .9), wd = plain(0x8a5a30, .9), white = plain(0xf6efe2, .8);
  const glow = (c, k = .9) => std(c, .4, { emissive: c, emissiveIntensity: k });
  const box3 = (w, h, d, m, x, y, z) => { const a = put(new THREE.BoxGeometry(w, h, d), m, x, y, z); G.add(a); return a; };
  const cyl = (r0, r1, h, m, x, y, z, n = 20, ax) => { const a = put(new THREE.CylinderGeometry(r0, r1, h, n), m, x, y, z); if (ax === 'x') a.rotation.z = -Math.PI / 2; if (ax === 'z') a.rotation.x = Math.PI / 2; G.add(a); return a; };
  const ball = (r, m, x, y, z) => { const a = put(new THREE.SphereGeometry(r, 16, 12), m, x, y, z); G.add(a); return a; };
  const on = (a, g) => { a.userData.g = g; return a; };                                // moves off with part g while building
  // the prairie, then ballast, sleepers and rails
  cyl(GR, GR + .07, .12, plain(0x6a7a34, 1), 0, .06, 0, 96); prairie(G);
  box3(10.7, .08, 2.3, plain(0xa88e70, 1), 0, .12, 0); box3(10.7, .06, 1.8, plain(0x937a60, 1), 0, .17, 0);
  for (let x = -5.2; x <= 5.25; x += .42) box3(.2, .08, 2.15, wd, x, .22, 0);
  for (const z of [-.86, .86]) { box3(10.6, .09, .09, steel, 0, .3, z); box3(10.6, .03, .17, iron, 0, .26, z); }
  for (let i = 0; i < 150; i++) { const x = ((i * 37) % 151) / 151 * 10.4 - 5.2, z = (((i * 53) % 29) / 29 - .5) * 2.45; G.add(lump(.055, .035, .055, [0x9a8a78, 0xc2ad92, 0x7c6a5a][i % 3], i, x, .19, z)); }
  // ---- engine running gear
  for (const z of [-1.02, 1.02]) {
    for (const x of [-.02, 1.8]) wheel(G, x, 1.14, z, .8, 14, red, brass, iron);
    for (const x of [2.98, 3.8]) wheel(G, x, .74, z, .4, 10, red, brass, iron);
    const d = Math.sign(z), zz = z + d * .14;
    rod(G, steel, [-.02, .9, zz], [1.8, .9, zz], .05); rod(G, brass, [1.8, .9, zz + d * .03], [2.95, 1.22, zz + d * .03], .045); ball(.08, brass, -.02, .9, zz + d * .03); ball(.08, brass, 1.8, .9, zz + d * .05);
    cyl(.27, .27, .66, red, 3.34, 1.28, d * .98, 20, 'x'); for (const x of [3.0, 3.68]) cyl(.3, .3, .07, brass, x, 1.28, d * .98, 20, 'x'); rod(G, steel, [2.6, 1.24, zz], [3.02, 1.26, zz], .04);
  }
  for (const x of [-4.05, -3.3, -2.55, -1.95]) for (const z of [-.86, .86]) wheel(G, x - .1, .72, z + Math.sign(z) * .08, .37, 8, red, brass, iron);
  // frames, axles and floor beams
  box3(5.6, .2, 1.1, red, 1.15, 1.55, 0); box3(5.6, .05, 1.16, brass, 1.15, 1.67, 0); for (const x of [-.02, 1.8, 2.98, 3.8]) cyl(.07, .07, 2, iron, x, x < 2.5 ? 1.14 : .74, 0, 10, 'z');
  for (const x of [.3, 1.5, 2.9]) { box3(.26, .3, .8, red, x, 1.8, 0); box3(.3, .05, .86, brass, x, 1.82, 0); }
  box3(1.0, .4, .8, iron, -.6, 1.62, 0); box3(.7, .16, .7, glow(0xff8a2a, 1.1), -.6, 1.36, 0);
  for (const d of [-1, 1]) { on(box3(3.45, .07, .34, red, 1.85, 1.86, d * 1.0), 0); on(box3(3.45, .04, .05, brass, 1.85, 1.91, d * 1.17), 0); }
  on(box3(1.9, .1, 2.2, dark, -.85, 1.9, 0), 4); on(box3(1.96, .08, 2.26, brass, -.85, 1.83, 0), 4);
  // tender floor, trucks, logs
  on(box3(2.75, .16, 2.0, red, -3.3, 1.17, 0), 6); on(box3(2.82, .06, 2.06, brass, -3.3, 1.08, 0), 6);
  for (const x of [-3.775, -2.375]) for (const z of [-.95, .95]) { box3(1.0, .1, .08, iron, x, .78, z * 1.03); box3(.24, .2, .1, brass, x, .78, z * 1.05); }
  on(box3(2.5, .1, 1.8, dark, -3.3, 2.82, 0), 6);
  logs(on, G, brass);
  on(box3(.7, .08, .1, red, -1.75, 1.3, 0), 6);
  { const g = plain(0x9aa0ac, .9), k = plain(0x2c2830, .9), x = -3.05, y = 3.6; on(ball(.2, g, x, y + .14, .05), 6).scale.set(1.15, .85, 1); on(ball(.14, g, x + .2, y + .34, .12), 6); for (const d of [-1, 1]) { on(ball(.055, k, x + .2 + d * .09, y + .47, .12), 6); on(ball(.055, k, x + .26 + d * .055, y + .36, .22), 6); on(ball(.02, white, x + .26 + d * .055, y + .37, .27), 6); } on(ball(.035, k, x + .27, y + .3, .27), 6); for (let i = 0; i < 5; i++) on(ball(.085 - i * .006, i % 2 ? k : g, x - .2 - i * .09, y + .14 + i * .05, .05), 6); }   // a raccoon riding the wood pile
  puffs(on, G);
  // smokebox front: door plate and the headlamp's shelf; cowcatcher deck and pole
  on(cyl(.34, .36, .08, iron, 3.72, AXIS, 0, 28, 'x'), 1); on(cyl(.2, .2, .1, brass, 3.74, AXIS, 0, 24, 'x'), 1); on(ball(.07, red, 3.82, AXIS, 0), 1);
  on(box3(.55, .09, .5, iron, 3.74, 3.46, 0), 7);
  on(box3(.3, .14, 2.2, red, 4.02, 1.38, 0), 7); on(box3(.34, .04, 2.24, brass, 4.02, 1.47, 0), 7); on(box3(.55, .06, .5, iron, 4.3, 1.35, 0), 7);
  for (const d of [-1, 1]) { on(cyl(.03, .03, .8, brass, 4.02, 1.85, d * 1.02, 8), 7); const f = on(box3(.03, .34, .52, plain(d > 0 ? 0xc8262c : 0x2a62c4, .8), 4.02, 2.06, d * 1.29), 7); on(box3(.04, .08, .52, white, 4.02, 2.06, d * 1.29), 7); }
  // bell, whistle, sand pipe
  const bx = 1.33; on(cyl(.02, .02, .5, iron, bx - .17, 3.55, 0, 8), 3); on(cyl(.02, .02, .5, iron, bx + .17, 3.55, 0, 8), 3); on(cyl(.02, .02, .36, iron, bx, 3.8, 0, 8, 'x'), 3);
  on(cyl(.07, .17, .26, brass, bx, 3.62, 0, 20), 3); on(ball(.05, brass, bx, 3.47, 0), 3);
  on(cyl(.04, .04, .3, brass, .55, 4.34, 0, 10), 3); on(cyl(.07, .07, .12, brass, .55, 4.54, 0, 12), 3);
  // caps on the open tops: the domes, the stack's mouth and the ridge of the cab roof
  for (const [x, y, r] of [[.55, 4.22, .14], [2.02, 4.08, .12]]) { on(cyl(r * .8, r, .08, brass, x, y, 0), 3); on(ball(r * .55, brass, x, y + .07, 0), 3); }
  on(cyl(.44, .44, .02, iron, 2.98, 5.6, 0, 28), 2); const lip = put(new THREE.TorusGeometry(.46, .05, 8, 32), brass, 2.98, 5.66, 0); lip.rotation.x = Math.PI / 2; G.add(on(lip, 2));
  on(box3(1.7, .09, .16, brass, -.85, 4.82, 0), 5);
  // ---- around the line: a water tower behind, a signal, a station sign, friends
  const tx = -4.1, tz = -2.9; for (const [a, b] of [[-.55, -.55], [.55, -.55], [-.55, .55], [.55, .55]]) rod(G, wd, [tx + a * 1.15, .1, tz + b * 1.15], [tx + a * .8, 2.1, tz + b * .8], .07);
  for (const [a, b] of [[-1, 1], [1, 1]]) rod(G, wd, [tx + a * .62, .4, tz + .58], [tx - a * .5, 1.7, tz + .5], .035);
  cyl(.95, .95, .12, dark, tx, 2.16, tz, 24); cyl(.8, .86, 1.15, plain(0x9c5a30, .9), tx, 2.8, tz, 28); for (let k = 0; k < 20; k++) { const a = k * TAU / 20; box3(.03, 1.12, .03, dark, tx + Math.sin(a) * .845, 2.8, tz + Math.cos(a) * .845); } for (const y of [2.45, 3.05]) cyl(.87, .87, .08, iron, tx, y, tz, 28);
  cyl(0, 1.0, .65, red, tx, 3.7, tz, 28); ball(.11, brass, tx, 4.06, tz); rod(G, iron, [tx + .7, 2.6, tz + .4], [tx + 1.55, 2.1, tz + .9], .08);
  const flagS = sign('WATER', .9, .34, '#fbf0d4', '#7d141c'); flagS.position.set(tx, 2.8, tz + .9); G.add(flagS);
  cyl(.045, .06, 2.1, white, 4.55, 1.15, -2.2, 10); box3(.7, .16, .06, red, 4.25, 2.05, -2.2); box3(.12, .17, .07, white, 4.12, 2.05, -2.2); ball(.12, glow(0xff4a3a), 4.55, 2.3, -2.2); ball(.08, glow(0x4ae07a), 4.55, 1.85, -2.12);
  const st = sign('PRAIRIE BEND', 1.7, .46, '#1d5a44', '#ffd35a'); st.position.set(-2.75, .86, 3.45); st.rotation.y = .1; G.add(st); for (const d of [-1, 1]) cyl(.04, .04, .6, wd, -2.75 + d * .65, .4, 3.45 - d * .065, 8);
  folk(G, -1.35, 2.95, 1.12, { coat: 0x2a62b4, trim: 0xc0262c, hair: 0x4a2a14, hat: 0x7a4a26, wide: 1, moustache: 1, turn: .25, right: [[.33, .86, .02], [.3, 1.08, .08]] });
  folk(G, -.72, 3.1, 1.05, { coat: 0xc8385a, trim: 0xf2c95c, hair: 0x9a4a1e, hat: 0xf4d06a, dress: 1, bonnet: 1, turn: .05, left: [[-.25, .6, .04], [-.27, .47, .1]] });
  folk(G, -.14, 3.22, .76, { coat: 0xe8902a, trim: 0x1d7454, hair: 0x5a3214, hat: 0x1d7454, cap: 1, legs: 0x6a4a2c, turn: -.15, right: [[.27, .8, .06], [.34, .98, .12]] });
  dog(G, .55, 3.25, -.25, 1.05);
  cow(G, 2.0, 2.75, 1.12, 1.0);
  for (let i = 0; i < 6; i++) { const x = -5.0 + i * .46, z = 2.05 + i * .02; cyl(.04, .055, .5, wd, x, .35, z, 6); if (i) { rod(G, wd, [x - .46, .5, z - .02], [x, .48, z], .022); rod(G, wd, [x - .46, .32, z - .02], [x, .34, z], .022); } }
  [[.1, -4.4, 1.3], [.85, -3.9, .95], [-1.0, -4.55, 1.05], [-.4, -3.7, .7], [3.7, -3.3, 1.2], [4.3, -2.9, .8], [-5.0, -.9, .85], [-2.6, -4.3, .9], [-4.5, 3.0, .75]].forEach(([x, z, s], i) => pine(G, x, z, s, i + 1));
  return G;
}

export default {
  id: 'steam-train', name: 'The steam train', where: 'Our own engine, American West, 1870s', wide: 9.9, tall: 6.3, base: 5.55, sizes: [56, 100, 170], level: 'Medium', cover: { bg: '#7fb6c4', yaw: .6, pitch: -.29, zoom: .91, y: .38 },
  groups: ['The boiler', 'The smokebox', 'The smokestack', 'The brass domes', 'The cab', 'The cab roof', 'The tender', 'Lamp and cowcatcher'],
  spread: g => [[0, .2, 0], [.55, .2, 0], [.55, 1.15, 0], [0, 1.25, 0], [-.85, .2, 0], [-.85, .95, 0], [-1.75, .2, 0], [1.25, .2, 0]][g],
  open: { wide: 13.4, tall: 7.4 },
  parts: [
    { group: 0, cross: under, turn: UNDER, prof: [[.8, 0], [.8, 2.62]], form: lying, fine: 2, minC: 4, minR: 2, sharp: 1.5, paint: boiler },
    { group: 1, cross: under, turn: UNDER, prof: [[.85, 2.62], [.85, 3.52], [.76, 3.63], [.55, 3.68], [.3, 3.7]], form: lying, fine: 2, minC: 4, sharp: 1.5, paint: smokebox },
    { group: 2, at: [2.98, 0], cross: round, prof: [[.34, 3.34], [.29, 3.75], [.31, 4.15], [.5, 4.5], [.73, 4.85], [.74, 5.1], [.6, 5.35], [.45, 5.5], [.46, 5.65]], smooth: true, fine: 2, minC: 4, minR: 2, tip: [2.98, 5.6, 0], size: .8, paint: stack },
    { group: 3, at: [.55, 0], cross: round, prof: [[.46, 3.3], [.4, 3.55], [.43, 3.9], [.34, 4.1], [.12, 4.22]], fine: 2, minC: 3, sharp: 1.5, paint: dome(0) },
    { group: 3, at: [2.02, 0], cross: round, prof: [[.42, 3.3], [.37, 3.52], [.39, 3.8], [.3, 3.98], [.1, 4.08]], fine: 2, minC: 3, sharp: 1.5, paint: dome(1) },
    { group: 4, at: [-.85, 0], cross: rect(.85, 1.05, .08), prof: [[1, 1, 1.92], [1, 1, 4.1]], minC: 4, minR: 2, sharp: 1.3, paint: cab },
    { group: 5, at: [-.85, 0], cross: rect(.85, 1.05, .1), prof: [[1.17, 1.16, 4.1], [1.18, 1.16, 4.26], [1.12, .98, 4.52], [1.02, .64, 4.7], [.92, .28, 4.79], [.88, .06, 4.81]], minC: 4, sharp: 1.3, tip: [-.85, 4.78, 0], size: .7, paint: roof },
    { group: 6, at: [-3.3, 0], cross: rect(1.3, .95, .1), prof: [[1, 1, 1.25], [1, 1, 2.72], [1.04, 1.07, 2.86], [1.07, 1.1, 2.98]], minC: 6, minR: 2, sharp: 1.3, paint: tender },
    { group: 7, at: [4.02, 0], rot: Math.PI / 2, cross: outline([[.14, 1.15], [1.1, 0], [-1.1, 0], [-.14, 1.15]], .1), prof: [[1, 1, .34], [.95, .9, .55], [.86, .52, 1.32]], minC: 4, paint: catcher },
    { group: 7, at: [3.82, 0], cross: rect(.42, .42, .08), prof: [[1, 1, 3.5], [1, 1, 4.26]], minC: 4, turn: .125, sharp: 1.5, tip: [3.82, 4.26, 0], size: .7, paint: lamp }
  ],
  decor,
  topper: s => { const G = new THREE.Group(), m = gold(); G.add(put(new THREE.CylinderGeometry(.05 * s, .09 * s, .1 * s, 12), m, 0, .05 * s, 0), put(new THREE.CylinderGeometry(.02 * s, .02 * s, .34 * s, 8), m, 0, .24 * s, 0)); const st = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k * TAU / 10, q = (k % 2 ? .12 : .28) * s; k ? st.lineTo(Math.sin(a) * q, Math.cos(a) * q) : st.moveTo(0, q); } G.add(put(new THREE.ExtrudeGeometry(st, { depth: .05 * s, bevelEnabled: true, bevelSize: .015 * s, bevelThickness: .015 * s, bevelSegments: 2 }), m, 0, .62 * s, -.025 * s)); return G; },
  night: 'magic'
};
