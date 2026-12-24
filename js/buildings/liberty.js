import * as THREE from 'three';
import { arch, banner, box, box2, box2t, brick, each, flowers, GLOW, GOLD, gold, ivy, lampPost, lump, mark, mix, outline, pane, plain, put, rect, round, shape, stones, TAU, tree } from '../paint.js';

// ---- The Statue of Liberty -----------------------------------------------------
// New copper, turning green: the hem is deep sea green, the robe soft mint, and the shawl still shows streaks of bright copper.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), bell = (x, w) => Math.exp(-((x / w) ** 2));
// how far up a sloped or stepped profile (in metres) lies, measured along the skin
const along = prof => { const V = [0]; for (let i = 1; i < prof.length; i++) V.push(V[i - 1] + Math.hypot(Math.abs(prof[i][0] - prof[i - 1][0]), prof[i][2] - prof[i - 1][2])); return V; };
const sq = a => a.map(([r, y]) => [r, r, y]);

// ---- the fort: an eleven-pointed star of brick and granite ----
const star11 = outline(Array.from({ length: 22 }, (_, i) => { const a = i * Math.PI / 11, r = i % 2 ? .8 : 1; return [Math.sin(a) * r, Math.cos(a) * r]; }), .012);
const FORT = sq([[3.12, 0], [3.12, .14], [3.0, .16], [3.0, .74], [3.14, .78], [3.14, .92], [2.2, .98]]), FV = along(FORT);
const fortPaint = P => {
  const n = 22, w = P.W / n, wall = FV[4];
  for (let i = 0; i < n; i++) { const x = i * w, lit = i % 2 === 0;
    if (i % 4 < 2) { P.c.save(); P.c.beginPath(); P.c.rect(x, 0, w, wall); P.c.clip(); brick(P, lit ? '#b4563c' : '#8f3f2d', '#6f2a1a', '#d07a56', .13, .3); P.c.restore(); }
    else { P.c.save(); P.c.beginPath(); P.c.rect(x, 0, w, wall); P.c.clip(); stones(P, 0, wall, lit ? ['#d9c3a0', '#cdb48f', '#e4d2b2'] : ['#b59e80', '#a89074', '#c1ab8c'], .45, .22); P.c.restore(); }
    const cx = x + w / 2, y = .24, kind = [0, 1, 2, 3, 4, 5, 1, 6, 0, 2, 5, 3, 1, 4, 6, 2, 0, 5, 3, 4, 1, 6][i];
    if (kind === 0) { shape(P, g => g.arc(cx, y + .24, .2, 0, TAU), '#e8d8b8'); shape(P, g => g.arc(cx, y + .24, .15, 0, TAU), '#2a1b18'); shape(P, g => g.arc(cx, y + .24, .09, 0, TAU), '#4a4a52'); shape(P, g => g.arc(cx, y + .24, .045, 0, TAU), '#111111'); }
    else if (kind === 1) pane(P, cx, y + .06, .2, .34, { nx: 2, ny: 2, trim: '#f3e6cc' });
    else if (kind === 2) ivy(P, cx, .14, w * .75, wall * .75, 48, i % 3 ? ['#ffd04d', '#f4f0e6'] : ['#e8627c', '#f4f0e6']);
    else if (kind === 3) { arch(P, cx, .17, .34, .52, '#f3e6cc'); arch(P, cx, .17, .24, .46, ['#2e5f8a', '#8a2f3c', '#2f6b4a'][i % 3]); box2t(P, cx - .01, .17, .02, .4, '#1c1210'); shape(P, g => g.arc(cx + .06, .38, .022, 0, TAU), '#f2c95c', GOLD); }
    else if (kind === 4) banner(P, cx, .2, .34, .5, ['#b23a48', '#2e5f9a', '#c4862a'][i % 3], ['star', 'crown', 'waves'][i % 3]);
    else if (kind === 5) { pane(P, cx, y + .14, .16, .24, { nx: 1, ny: 2, trim: '#f3e6cc' }); flowers(P, cx, y + .02, .4, ['#e8435a', '#ffd04d', '#f4f0e6']); }
    else { shape(P, g => g.arc(cx, y + .24, .2, 0, TAU), '#f2c95c', GOLD); shape(P, g => g.arc(cx, y + .24, .165, 0, TAU), ['#1f5f8a', '#8a2f3c', '#3d6b3a'][i % 3]); mark(P, cx, y + .24, .14, ['sun', 'heart', 'moon'][i % 3], '#fbf0d0', null); }
    box2t(P, x - .014, 0, .028, wall, '#f3e2c4'); }
  box(P, 0, 0, P.W, .13, '#8d7560'); box(P, 0, wall, P.W, FV[5] - wall, '#eadcbc'); box2t(P, 0, wall, P.W, .035, '#00000040');
  // the lawn on top, with a gravel walk and beds of flowers, a different flower on each point
  const g0 = FV[5], top = P.H - g0; box(P, 0, g0, P.W, top, '#6f9c48'); for (let k = 0; k < P.W * 40; k++) { const x = P.R() * P.W, y = g0 + P.R() * top; box2t(P, x, y, .03, .07, ['#86b35a', '#5c8a3c', '#94bd62'][k % 3]); }
  box(P, 0, g0 + top * .72, P.W, top * .28, '#dcc49a'); box(P, 0, g0 + .02, P.W, .06, '#c9ad82');
  for (let i = 0; i <= 11; i++) { const cx = i * 2 * w, c = ['#e8435a', '#ffd04d', '#f4f0e6', '#b06ac8', '#ff8a3c', '#5b8fe0'][i % 11 % 6]; for (let k = 0; k < 22; k++) { const x = cx + (P.R() - .5) * w * .95 * (1 - k / 44), y = g0 + .14 + (k / 22) * top * .5; shape(P, g => g.arc(x, y, .06, 0, TAU), '#3f7a34'); shape(P, g => g.arc(x, y + .015, .038, 0, TAU), c); } mark(P, cx + w, g0 + top * .4, .17, ['star', 'flower', 'dot', 'sun'][i % 4], '#f4e6c4', null); }
};

// ---- the stepped stone base ----
const BASE = sq([[1.82, .95], [1.82, 1.45], [1.58, 1.46], [1.58, 1.95], [1.34, 1.96], [1.34, 2.36]]), BV = along(BASE);
const tints = [['#dca48c', '#cf9078', '#e8b9a2'], ['#dcb676', '#cfa562', '#e8c88e'], ['#b09ac0', '#9f88b0', '#c2aed0'], ['#9cb890', '#8aa87e', '#b0caa2']];
const granite = [['#d98d76', '#cc7d68', '#e6a18a'], ['#d8a85c', '#c9964c', '#e6bc70'], ['#a892bc', '#9880ae', '#baa6cc'], ['#8fb08c', '#7d9e7c', '#a4c29e']];
const basePaint = P => {
  const s = P.W / 4;
  for (let q = 0; q <= 4; q++) { const cx = q * s, f = q % 4, t = tints[f]; P.c.save(); P.c.beginPath(); P.c.rect(cx - s / 2, 0, s, P.H); P.c.clip();
    stones(P, 0, P.H, t, .46, .25); P.c.restore(); box2t(P, cx - s / 2 - .03, 0, .06, P.H, '#f4e8d0');
    const half = v => s / 2 * v;
    if (f === 0) { arch(P, cx, 0, .72, .52, '#f4e8d0'); arch(P, cx, 0, .56, .46, '#5a3420'); arch(P, cx, 0, .36, .34, '#ffd98a', GLOW); box2t(P, cx - .012, 0, .024, .4, '#2e1a10'); for (const o of [-1, 1]) { banner(P, cx + o * half(.62), .03, .3, .44, o < 0 ? '#2e5f9a' : '#b23a48', 'star'); pane(P, cx + o * half(.34), .1, .16, .28, { trim: '#f4e8d0' }); }
      for (let k = -5; k <= 5; k++) mark(P, cx + k * .26, BV[2] + .25, .1, 'star', '#fbf0d0', null); for (let k = -3; k <= 3; k++) { const x = cx + k * .34; shape(P, g => { g.moveTo(x - .15, BV[5] - .06); g.quadraticCurveTo(x, BV[4] - .06, x + .15, BV[5] - .06); }, ['#b23a48', '#f8f0e0', '#2e5f9a'][(k + 3) % 3]); } }
    else if (f === 1) { for (let k = -3; k <= 3; k++) { const x = cx + k * .44; shape(P, g => g.arc(x, .25, .15, 0, TAU), '#f2c95c', GOLD); shape(P, g => g.arc(x, .25, .12, 0, TAU), '#2b4a66', GLOW); box2(P, x - .12, .243, .24, .014, '#f2c95c'); box2(P, x - .007, .13, .014, .24, '#f2c95c'); }
      for (let k = -2; k <= 2; k++) pane(P, cx + k * .46, BV[2] + .08, .18, .3, { shut: '#2f6b6a', trim: '#f4e8d0' }); for (let k = -4; k <= 4; k++) mark(P, cx + k * .28, BV[4] + .2, .12, 'waves', '#2b6a8a', null); }
    else if (f === 2) { ivy(P, cx - half(.45), .02, 1.0, 1.15, 110, ['#f4f0e6', '#e8627c']); ivy(P, cx + half(.5), .02, .8, .7, 70, ['#ffd04d']); for (const [k, y] of [[0, .06], [1, BV[2] + .06]]) pane(P, cx + k * .4, y, .24, .34, { box: ['#e8435a', '#ffd04d'], trim: '#f4e8d0' }); for (let k = -3; k <= 3; k++) mark(P, cx + k * .36, BV[4] + .2, .14, 'flower', k % 2 ? '#f4f0e6' : '#e8627c', null); }
    else { for (let k = -2; k <= 2; k++) { const x = cx + k * .6; arch(P, x, .02, .34, .44, '#f4e8d0'); arch(P, x, .02, .24, .38, '#3a2c3c', GLOW); }
      for (let k = -3; k <= 3; k++) banner(P, cx + k * .4, BV[2] + .03, .25, .43, ['#3d6b3a', '#c4862a'][(k + 3) % 2], ['sun', 'moon', 'heart', 'crown'][(k + 3) % 4]); for (let k = -5; k <= 5; k++) mark(P, cx + k * .24, BV[4] + .2, .09, k % 2 ? 'dot' : 'sun', '#f2c95c'); }
  }
  for (const [a, b] of [[BV[1], BV[2]], [BV[3], BV[4]]]) { box(P, 0, a, P.W, b - a, '#e9dabb'); box2t(P, 0, a, P.W, .03, '#00000045'); each(P, 56, (x, i) => { shape(P, g => g.arc(x, a + (b - a) / 2, .065, 0, TAU), '#4a8440'); shape(P, g => g.arc(x, a + (b - a) / 2 + .02, .032, 0, TAU), ['#e8435a', '#ffd04d', '#f4f0e6', '#b06ac8'][Math.floor(i / 14)]); }); }
  box(P, 0, P.H - .08, P.W, .08, '#f4e8d0');
};

// ---- the tall granite pedestal: shields, a loggia of columns, and a balcony ----
const PED = sq([[1.15, 2.33], [1.15, 2.62], [1.02, 2.68], [.96, 4.36], [1.13, 4.72], [1.13, 4.95], [1.0, 4.97], [1.0, 5.42], [.66, 5.5]]), PV = along(PED);
const pedPaint = P => {
  const s = P.W / 4, f0 = 1 / 1.15;
  for (let q = 0; q <= 4; q++) { const cx = q * s, f = q % 4, t = granite[(f + 1) % 4], dark = mix(t[1], '#000000', .35); P.c.save(); P.c.beginPath(); P.c.rect(cx - s / 2, 0, s, P.H); P.c.clip(); stones(P, 0, P.H, t, .42, .21); P.c.restore();
    for (const o of [-1, 1]) for (let y = PV[2]; y < PV[3] - .1; y += .21) { box(P, cx + o * s * .41 - .13 - (Math.round(y / .21) % 2) * .03, y, .2 + (Math.round(y / .21) % 2) * .06, .19, '#f4ead4'); }
    box(P, cx - s / 2, 0, s, PV[1], mix(t[1], '#000000', .2)); for (let k = -4; k <= 4; k++) mark(P, cx + k * s / 10, PV[1] / 2, .085, ['star', 'dot', 'flower', 'sun'][f], '#f4e2b0', null);
    // four shields
    for (let k = 0; k < 4; k++) { const x = cx + (k - 1.5) * s * .19, y = PV[2] + .24, c = ['#b23a48', '#2e5f9a', '#3d7a4a', '#c4862a'][(k + f) % 4]; shape(P, g => g.arc(x, y, .17, 0, TAU), '#f2c95c', GOLD); shape(P, g => g.arc(x, y, .135, 0, TAU), c); mark(P, x, y, .11, ['star', 'crown', 'heart', 'sun', 'flower', 'moon', 'waves', 'dot'][f * 2 + (k % 2)], '#fbf0d0', null); }
    // the loggia
    const y0 = PV[2] + .56, h = 1.02, hw = s * .31; box(P, cx - hw - .07, y0 - .09, hw * 2 + .14, .09, '#f4ead4'); box(P, cx - hw, y0, hw * 2, h, dark);
    const n = [3, 2, 4, 3][f], w = hw * 2 / n; for (let k = 0; k < n; k++) { const x = cx - hw + (k + .5) * w; if (f === 1 || f === 3) { arch(P, x, y0, w * .76, h * .92, '#3a2a30', GLOW); if (f === 3) banner(P, x, y0 + .2, w * .5, h * .55, ['#b23a48', '#f0e0c0', '#2e5f9a'][k], ['star', 'flower', 'sun'][k]); else flowers(P, x, y0 + .12, w * .65, ['#ff8a3c', '#ffd04d']); } else { box(P, x - w * .28, y0, w * .56, h * .8, '#4a2e28', GLOW); box2t(P, x - w * .28, y0 + h * .52, w * .56, .04, '#f4ead4'); } }
    for (let k = 0; k <= n; k++) { const x = cx - hw + k * w; box(P, x - .065, y0, .13, h, '#f7efdc'); box2t(P, x + .015, y0, .05, h, '#b9a58a'); box(P, x - .11, y0 + h - .08, .22, .08, '#f7efdc'); box(P, x - .1, y0, .2, .07, '#f7efdc'); }
    box(P, cx - hw - .1, y0 + h, hw * 2 + .2, .11, '#f7efdc'); box2t(P, cx - hw - .1, y0 + h, hw * 2 + .2, .025, '#00000040');
    if (f === 0 || f === 2) shape(P, g => { g.moveTo(cx - hw * .7, y0 + h + .11); g.lineTo(cx, y0 + h + .3); g.lineTo(cx + hw * .7, y0 + h + .11); }, '#f7efdc');
    mark(P, cx, y0 + h + (f % 2 ? .2 : .19), .09, ['star', 'sun', 'flower', 'heart'][f], '#c4862a');
    // the attic above the balcony, with round windows
    box(P, cx - s / 2, PV[6], s, PV[7] - PV[6], t[2]); for (let k = -2; k <= 2; k++) { const x = cx + k * s * .17, y = (PV[6] + PV[7]) / 2; if ((k + f) % 2 === 0) { shape(P, g => g.arc(x, y, .12, 0, TAU), '#f7efdc'); shape(P, g => g.arc(x, y, .085, 0, TAU), '#3a2a30', GLOW); } else mark(P, x, y, .12, ['flower', 'star', 'waves', 'sun'][f], ['#b23a48', '#2e5f9a', '#7a4a9c', '#3d7a4a'][f], null); }
    box(P, cx - s / 2 - .025, 0, .05, PV[3], '#f4ead4'); }
  box(P, 0, PV[1], P.W, PV[2] - PV[1], '#f4ead4');
  box(P, 0, PV[3], P.W, PV[6] - PV[3], '#efe2c6'); for (let q = 0; q <= 4; q++) box(P, q * s - s / 2, PV[4] + .06, s, PV[5] - PV[4] - .06, granite[(q + 1) % 4][0]); each(P, 52, x => box(P, x - .045, PV[3] + .04, .09, .15, '#b39a76')); box(P, 0, PV[4], P.W, .05, '#c4862a', GOLD); each(P, 24, (x, i) => mark(P, x, (PV[4] + PV[5]) / 2 + .02, .09, i % 2 ? 'dot' : 'flower', ['#fbf0d0', '#fbf0d0', '#f4e2b0', '#f4e2b0'][Math.floor(i / 6)], null));
  box(P, 0, PV[7], P.W, P.H - PV[7], '#d8c7a6');
};

// ---- her robe --------------------------------------------------------------
const Y0 = 5.45;
// height above the hem, half width, half depth
const BODY = [[0, .9, .78], [.4, .78, .69], [1.1, .67, .6], [1.9, .63, .54], [2.3, .56, .47], [2.9, .66, .52], [3.35, .73, .5], [3.65, .66, .43], [3.85, .44, .32], [3.98, .21, .19]];
const body = y => { let i = 0; while (i < BODY.length - 2 && y > BODY[i + 1][0]) i++; const a = BODY[Math.max(0, i - 1)], b = BODY[i], c = BODY[i + 1], d = BODY[Math.min(BODY.length - 1, i + 2)], t = clamp((y - b[0]) / (c[0] - b[0]), 0, 1); return [1, 2].map(j => (j === 1 ? 1.09 : 1.12) * .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)); };
const side = t => { t = ((t % 1) + 1) % 1; return t > .5 ? t - 1 : t; };                       // round her: 0 is the front, plus is the viewer's right
const stola = u => 2.72 + u * 3.7, fade = u => clamp((.33 - Math.abs(u)) / .09, 0, 1);       // the shawl runs from her left shoulder down to her right hip
const fold = (t, y) => {
  const u = side(t), low = clamp((2.45 - y) / .5, 0, 1), high = clamp((y - 2.25) / .4, 0, 1) * clamp((3.75 - y) / .35, 0, 1), d = y - stola(u);
  const under = 1 - bell(d, .26) * fade(u);
  return (low * (.052 + .022 * (1 - y / 2.4)) * Math.cos(TAU * (10 * t + .11 * Math.sin(y * 2.3))) + high * .04 * Math.cos(TAU * (7 * t + .75 * y))) * under
    + .12 * bell(u - .075, .065) * bell(y - 1.05, .55) + .085 * bell(d, .2) * fade(u) + .025 * Math.cos(TAU * 16 * t + y * 7) * bell(d, .16) * fade(u);
};
const robe = (a, b, opts) => ({ cross: round, prof: Array.from({ length: 9 }, (_, i) => { const y = a + (b - a) * i / 8, [rx, rz] = body(y); return [rx, rz, Y0 + y]; }), bump: (t, s) => fold(t, a + (b - a) * s), ...opts });
// the skin: folds shaded where they turn away from the light, then the shawl
const drape = (P, a, b, low, high, copper) => {
  const nx = Math.round(P.W / .022), ny = Math.round((b - a) / .04), C = document.createElement('canvas'); C.width = nx; C.height = ny;
  const g = C.getContext('2d'), D = g.createImageData(nx, ny);
  for (let j = 0; j < ny; j++) { const y = a + (b - a) * (j + .5) / ny, base = mix(low, high, (j + .5) / ny).match(/\d+/g).map(Number);
    for (let i = 0; i < nx; i++) { const t = (i + .5) / nx, c0 = fold(t, y), slope = (fold(t + .006, y) - fold(t - .006, y)) / .012, k = clamp(c0 * 5 - slope * .22, -1, 1);
      const cu = copper ? clamp((slope - .6) * 1.4, 0, 1) * clamp(Math.sin(t * 61 + y * 2.6) * 1.5, 0, 1) : 0, to = k > 0 ? [226, 252, 232] : [8, 48, 52], f = Math.abs(k) * (k > 0 ? .55 : .72);
      base.forEach((v, q) => { const c = v + ([204, 128, 84][q] - v) * cu; D.data[(j * nx + i) * 4 + q] = c + (to[q] - c) * f; }); D.data[(j * nx + i) * 4 + 3] = 255; } }
  g.putImageData(D, 0, 0); P.c.drawImage(C, 0, 0, P.W, P.H); P.m.fillStyle = '#000'; P.m.fillRect(0, 0, P.W, P.H);
  // the shawl: a band with a copper hem and pale edges, its own pleats running along it
  const band = (lo, hi, col) => { for (const o of [0, P.W]) shape(P, c => { const N = 60, pt = (i, d) => { const u = -.33 + .66 * i / N, mid = stola(u), w = fade(u), y = mid + d * (.35 + .65 * w); return [o + u * P.W, (y - a) / (b - a) * P.H]; }; for (let i = 0; i <= N; i++) c.lineTo(...pt(i, hi)); for (let i = N; i >= 0; i--) c.lineTo(...pt(i, lo)); c.closePath(); }, col); };
  band(-.31, .29, '#0d3f3a60'); band(-.26, .26, '#c97c50'); band(-.215, .215, '#bfeeda'); band(-.165, .165, '#2a8a74'); band(-.08, -.035, '#1b665a'); band(.035, .085, '#5cbca0'); band(.11, .135, '#1b665a');
  // copper plates, riveted
  for (let y = a - (a % .46) + .46; y < b; y += .46) { const v = (y - a) / (b - a) * P.H; box2t(P, 0, v, P.W, .012, '#0b3a3a30'); for (let x = .05; x < P.W; x += .11) shape(P, g => g.arc(x, v + .03, .012, 0, TAU), '#d8f4e455'); }
};
const V = (P, a, b, y) => (y - a) / (b - a) * P.H, X = (P, t) => ((t % 1) + 1) % 1 * P.W;
// bright new copper still showing through in one place
const patch = (P, x, y, rx, ry, kind) => {      // an uneven copper plate
  const blob = (k, dx, dy, col) => shape(P, g => { for (let i = 0; i <= 9; i++) { const a = i % 9 * TAU / 9, r = k * (1 + .2 * Math.sin(a * 3 + x * 7) + .1 * Math.cos(a * 5 + y * 9)), px = x + dx + Math.sin(a) * rx * r, py = y + dy + Math.cos(a) * ry * r; i ? g.lineTo(px, py) : g.moveTo(px, py); } }, col);
  blob(1.2, 0, 0, '#8fd0b2'); blob(1.0, 0, 0, '#a85c38'); blob(.72, -rx * .12, ry * .14, '#cf8454'); blob(.34, -rx * .25, ry * .28, '#eaa874'); mark(P, x + rx * .12, y - ry * .1, Math.min(rx, ry) * .48, kind, '#ffe0a8'); for (let k = 0; k < 7; k++) shape(P, g => g.arc(x + Math.sin(k * TAU / 7) * rx * .82, y + Math.cos(k * TAU / 7) * ry * .82, .016, 0, TAU), '#ffe0b8'); };
const hemPaint = P => {
  const a = 0, b = 1.45; drape(P, a, b, '#175c55', '#2f8a74', true);
  const h = V(P, a, b, .3); box(P, 0, 0, P.W, h, '#114a48'); box(P, 0, h - .05, P.W, .05, '#c98a54', GOLD); box(P, 0, .02, P.W, .04, '#c98a54', GOLD);
  each(P, 40, (x, i) => mark(P, x, h / 2 + .01, .095, ['star', 'waves', 'flower', 'dot'][Math.floor(((i + 5) % 40) / 10)], ['#f4d890', '#bfeee0', '#f6c8a8', '#f4d890'][Math.floor(((i + 5) % 40) / 10)], null), 0);
  patch(P, X(P, .27), V(P, a, b, .82), .2, .27, 'star'); patch(P, X(P, -.23), V(P, a, b, .62), .25, .17, 'sun'); patch(P, X(P, .56), V(P, a, b, .95), .17, .22, 'moon');
  for (const [t, y] of [[.42, .55], [.48, .72], [.62, .5], [.68, .68]]) mark(P, X(P, t), V(P, a, b, y), .1, 'flower', '#a8ecd4', null);
  for (let k = 0; k < 16; k++) { const x = X(P, .31 + k * .023), y = V(P, a, b, 1.15 + .12 * Math.sin(k * .8)); shape(P, g => g.ellipse(x, y, .05, .032, k % 2 ? .8 : -.8, 0, TAU), '#d9a066'); }
};
const robePaint = P => {
  const a = 1.45, b = 2.65; drape(P, a, b, '#3c9a82', '#8ed0b2', false);
  const y = V(P, a, b, 2.3); box(P, 0, y - .1, P.W, .2, '#1f6e64'); box(P, 0, y - .12, P.W, .035, '#d99a62', GOLD); box(P, 0, y + .085, P.W, .035, '#d99a62', GOLD); each(P, 22, (x, i) => mark(P, x, y, .06, i % 2 ? 'dot' : 'flower', '#dff6e8', null));
  patch(P, X(P, -.29), V(P, a, b, 1.95), .15, .25, 'flower'); patch(P, X(P, .38), V(P, a, b, 1.85), .22, .2, 'crown'); patch(P, X(P, .6), V(P, a, b, 1.72), .14, .14, 'heart');
  for (let k = 0; k < 7; k++) { const x = X(P, .46 + k * .025), top = V(P, a, b, 2.2), len = .3 + (k % 3) * .2; box2t(P, x, top - len, .035, len, '#c77f52'); shape(P, g => g.arc(x + .017, top - len, .03, 0, TAU), '#c77f52'); }
  for (const t of [-.02, .03]) { const x = X(P, t); shape(P, g => { g.moveTo(x - .05, y); g.lineTo(x + .03, y); g.lineTo(x + .08, y - .5); g.lineTo(x - .04, y - .46); }, '#2c8672'); box2t(P, x - .04, y - .46, .12, .04, '#d99a62'); }
};
const shawlPaint = P => {
  const a = 2.65, b = 3.98; drape(P, a, b, '#62b096', '#a2dcc0', true);
  const n = V(P, a, b, 3.72); box(P, 0, n, P.W, .09, '#d99a62', GOLD); box(P, 0, n + .09, P.W, P.H - n, '#7cc4a8');
  patch(P, X(P, .15), V(P, a, b, 3.42), .12, .12, 'sun');
  patch(P, X(P, .5), V(P, a, b, 3.2), .27, .24, 'sun'); patch(P, X(P, -.36), V(P, a, b, 3.05), .14, .18, 'star'); patch(P, X(P, .36), V(P, a, b, 3.0), .12, .2, 'waves');
};

// ---- the arms and the torch ----------------------------------------------------
const AX = -.53, ARM0 = 8.6, ARM1 = 11.3, reach = y => { const q = clamp((y - ARM0) / (ARM1 - ARM0), 0, 1); return [-.74 * q * (1.45 - .45 * q), .12 * q]; };
const armPaint = P => {
  const hs = P.H; box(P, 0, 0, P.W, P.H, '#73bfa2');
  { const g = P.c.createLinearGradient(0, 0, P.W, 0); ['#86ccb0', '#a6e0c6', '#6fb89c', '#5aa68c', '#86ccb0'].forEach((c, i) => g.addColorStop(i / 4, c)); P.c.fillStyle = g; P.c.fillRect(0, 0, P.W, hs); }
  const e = hs * .36; box(P, 0, 0, P.W, e, '#3f9a80'); each(P, 9, x => shape(P, g => { g.moveTo(x - P.W / 18, 0); g.quadraticCurveTo(x, e * 1.55, x + P.W / 18, 0); }, '#27796a')); each(P, 9, x => shape(P, g => { g.moveTo(x - .03, 0); g.lineTo(x, e * .7); g.lineTo(x + .03, 0); }, '#a8e8cc'), 0);
  box(P, 0, e, P.W, .12, '#d99a62', GOLD); each(P, 14, x => mark(P, x, e + .06, .045, 'dot', '#e8fff2', null));
  box(P, 0, hs * .78, P.W, .09, '#d99a62', GOLD); box(P, 0, hs * .93, P.W, .07, '#d99a62', GOLD); each(P, 5, (x, i) => mark(P, x, hs * .62, .09, ['star', 'flower', 'sun', 'heart', 'moon'][i], '#c77f52', null));
};
const torchPaint = P => {
  box(P, 0, 0, P.W, P.H, '#5aa88c'); const n = 12; each(P, n, (x, i) => { shape(P, g => { g.moveTo(x - P.W / n * .4, .2); g.lineTo(x, .66); g.lineTo(x + P.W / n * .4, .2); g.closePath(); }, i % 2 ? '#d99a62' : '#aee4c8'); mark(P, x, .32, .06, 'dot', i % 2 ? '#fff0c8' : '#c77f52', null); });
  box(P, 0, 0, P.W, .14, '#d99a62', GOLD); box(P, 0, .72, P.W, .09, '#e8b24e', GOLD); box(P, 0, .81, P.W, .22, '#27695c'); each(P, 22, x => { box(P, x - .02, .81, .04, .22, '#f2c95c', GOLD); box2(P, x + P.W / 44 - .03, .85, .06, .12, '#ffcf6a'); }); box(P, 0, 1.03, P.W, P.H - 1.03, '#e8b24e', GOLD);
};
const tabletPaint = P => {
  const n = .64, d = .28, per = 2 * (n + d), k = P.W / per, f = n * k;
  box(P, 0, 0, P.W, P.H, '#4f9c84'); for (let i = 0; i < 70; i++) box2t(P, P.R() * P.W, P.R() * P.H, .1, .03, '#8fd4b655');
  for (const o of [0, P.W]) { box(P, o - f / 2 + .03, .05, f - .06, P.H - .1, '#c9ecd8'); box(P, o - f / 2 + .07, .09, f - .14, P.H - .18, '#9fd4ba'); P.c.save(); P.c.translate(o, P.H / 2); P.c.scale(k * .92, -1); P.c.fillStyle = '#14463f'; P.c.textAlign = 'center'; P.c.textBaseline = 'middle'; P.c.font = '700 0.13px Georgia, serif'; [['JULY', .3], ['IV', .1], ['MDCC', -.12], ['LXXVI', -.3]].forEach(([s, y]) => P.c.fillText(s, 0, -y, n - .14)); P.c.restore(); }
  for (const x of [P.W / 2]) { mark(P, x, P.H * .68, .2, 'star', '#e8b27c'); mark(P, x, P.H * .3, .16, 'sun', '#e8b27c'); }
  for (const x of [(n / 2 + d / 2) * k, P.W - (n / 2 + d / 2) * k]) for (let y = .14; y < P.H; y += .19) mark(P, x, y, .05, 'dot', '#d99a62');
};

// ---- the sculpted pieces that drop into place: face, crown, flame and hands ----
const skin = (c = 0x82c7a9, r = .55) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: .22 });
const ball = (m, x, y, z, sx, sy = sx, sz = sx) => { const a = put(new THREE.SphereGeometry(1, 24, 18), m, x, y, z); a.scale.set(sx, sy, sz); return a; };
const tube = (pts, r, m, n = 24) => { const a = put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, 8), m, 0, 0, 0); return a; };
const limb = (G, m, a, b, r0, r1) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), c = put(new THREE.CylinderGeometry(r1, r0, d.length(), 16), m, 0, 0, 0); c.position.copy(A).addScaledVector(d, .5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); G.add(c, ball(m, ...a, r0), ball(m, ...b, r1)); };
const HY = 9.92, TIPS = { hem: [0, 5.55, .86], head: [0, HY, 0], hand: [-1.27, 11.2, .12], flame: [-1.27, 12.0, .12], tablet: [.88, 7.6, .58] };
function head(G) {
  const m = skin(), dk = skin(0x3f8a74), lip = skin(0x6ea58a), hair = skin(0x5aa78c, .5), H = new THREE.Group(); H.position.set(0, HY, .02); H.rotation.x = .02; H.scale.setScalar(1.1);
  G.add(put(new THREE.CylinderGeometry(.17, .25, .4, 28), m, 0, 9.5, 0), ball(skin(0x6fb89a), 0, 9.39, 0, .33, .09, .27));
  const face = put(new THREE.LatheGeometry([[0, -.37], [.085, -.36], [.155, -.31], [.212, -.22], [.25, -.1], [.266, .03], [.266, .14], [.24, .24], [.17, .31], [0, .35]].map(p => new THREE.Vector2(...p)), 48), m, 0, 0, 0); face.scale.z = .96; H.add(face);
  // a straight nose, soft brows, lowered lids and closed lips
  const nose = new THREE.BufferGeometry(); const N = [[0, .085, .25], [0, -.085, .318], [-.052, -.102, .248], [.052, -.102, .248], [0, -.112, .262]];
  nose.setAttribute('position', new THREE.Float32BufferAttribute([0, 2, 1, 0, 1, 3, 1, 2, 4, 1, 4, 3].flatMap(i => N[i]), 3)); nose.computeVertexNormals(); H.add(put(nose, m, 0, 0, 0));
  for (const s of [-1, 1]) {
    H.add(tube([[s * .03, .07, .262], [s * .09, .095, .262], [s * .165, .068, .222]], .013, m));
    H.add(ball(skin(0x92d3b6), s * .1, .012, .234, .057, .03, .027), tube([[s * .048, .005, .258], [s * .1, -.014, .264], [s * .153, .006, .236]], .0075, dk), tube([[s * .048, .014, .258], [s * .1, .037, .258], [s * .152, .014, .236]], .0065, m));
    H.add(ball(lip, s * .025, -.176, .238, .038, .015, .022));
    // hair: two soft waves from a middle parting, down over the ears
    H.add(tube([[s * .01, .28, .2], [s * .13, .235, .21], [s * .24, .11, .15], [s * .272, -.02, .09], [s * .252, -.15, .02], [s * .17, -.27, -.1]], .058, hair), tube([[s * .03, .34, .13], [s * .2, .27, .1], [s * .29, .1, .02], [s * .29, -.08, -.05], [s * .2, -.23, -.15]], .07, hair), tube([[s * .06, .36, .02], [s * .24, .24, -.09], [s * .27, 0, -.16], [s * .13, -.2, -.22]], .075, hair), ball(hair, s * .255, -.1, -.02, .07, .12, .1));
  }
  H.add(ball(lip, 0, -.203, .228, .048, .017, .022), tube([[-.064, -.188, .236], [0, -.19, .252], [.064, -.188, .236]], .0045, dk));
  H.add(ball(hair, 0, .07, -.075, .285, .3, .25), ball(hair, 0, -.17, -.22, .14, .12, .11));
  // the crown: a band of windows and seven rays
  const C = new THREE.Group(); C.position.set(0, .25, 0); C.rotation.x = -.16; const cm = skin(0x6dbb9e, .45), pale = skin(0xa6e2c6, .4), warm = new THREE.MeshStandardMaterial({ color: 0xffdf98, emissive: 0xffb545, emissiveIntensity: .55, roughness: .35 });
  C.add(put(new THREE.CylinderGeometry(.315, .298, .15, 40, 1, true), Object.assign(cm, { side: THREE.DoubleSide }), 0, 0, 0));
  for (const [y, r] of [[-.075, .3], [.075, .318]]) { const t = put(new THREE.TorusGeometry(r, .018, 8, 48), pale, 0, y, 0); t.rotation.x = Math.PI / 2; C.add(t); }
  for (let k = -6; k <= 6; k++) { const a = k * .235, w = put(new THREE.BoxGeometry(.045, .08, .02), warm, Math.sin(a) * .312, 0, Math.cos(a) * .312); w.rotation.y = a; C.add(w); }
  for (let k = -3; k <= 3; k++) { const a = k * .43, d = new THREE.Vector3(Math.sin(a), Math.cos(a) * .95, .1 + .06 * Math.cos(a)).normalize(), c = put(new THREE.ConeGeometry(.062, .6, 4), pale, 0, 0, 0); c.position.set(Math.sin(a) * .27, .05 + Math.cos(a) * .06, Math.cos(a) * .13).addScaledVector(d, .3); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); c.scale.z = .5; C.add(c); }
  H.add(C); G.add(H);
}
function topper(s, g) {
  const G = new THREE.Group(), B = new THREE.Group(), key = ({ 3: 'hem', 5: 'head', 6: 'hand', 7: 'flame', 8: 'tablet' })[g], t = TIPS[key]; B.position.set(-t[0], -t[1], -t[2]); G.add(B);
  const m = skin(), hand = skin(0x8ed0b2);
  if (key === 'head') head(B);
  else if (key === 'hand') { const [x, y, z] = t; B.add(ball(hand, x + .17, y - .08, z, .11, .22, .17));
    for (let k = 0; k < 4; k++) { const pts = Array.from({ length: 6 }, (_, i) => { const a = 1.5 - i * .5; return [x + Math.sin(a) * .225, y + .07 - k * .09 + i * .008, z + Math.cos(a) * .225]; }); B.add(tube(pts, .043, hand), ball(hand, ...pts[5], .043)); }
    B.add(tube([[x + .2, y - .14, z - .1], [x + .13, y + .02, z - .21], [x - .02, y + .13, z - .22]], .052, hand), ball(hand, x - .02, y + .13, z - .22, .052)); }
  else if (key === 'flame') { const [x, y, z] = t, fire = (c, e, i) => new THREE.MeshStandardMaterial({ color: c, emissive: e, emissiveIntensity: i, roughness: .3, metalness: .45 });
    const drop = (r, h, mm, dx, dy, dz, lean) => { const f = put(new THREE.LatheGeometry([[0, 0], [.6, .06], [1, .25], [.82, .45], [.42, .66], [.16, .85], [0, 1]].map(([a, b]) => new THREE.Vector2(a * r, b * h)), 24), mm, x + dx, y + dy, z + dz); f.rotation.z = lean; B.add(f); };
    drop(.27, .85, fire(0xffc23e, 0xd9700a, .65), 0, 0, 0, -.04); drop(.14, .65, fire(0xffd86a, 0xff9a1a, .8), .2, .02, .05, -.34); drop(.14, .56, fire(0xffa52e, 0xe05a0a, .75), -.19, .02, .02, .4); drop(.12, .6, fire(0xffe08a, 0xffa020, .9), .02, .02, .2, .05); drop(.11, .48, fire(0xffb030, 0xe06a0a, .75), -.03, .02, -.2, .1); }
  else if (key === 'tablet') { const sl = skin(0x58a98d); limb(B, sl, [.6, 8.72, .02], [.95, 7.9, .16], .25, .18); limb(B, hand, [.95, 7.9, .16], [1.0, 7.56, .56], .16, .11); B.add(ball(hand, .97, 7.52, .66, .13, .11, .13)); for (let k = 0; k < 4; k++) B.add(tube([[1.0, 7.49 + k * .014, .72 - k * .07], [.87, 7.43, .8 - k * .075], [.73 + k * .012, 7.47, .78 - k * .08]], .033, hand)); const c = put(new THREE.TorusGeometry(.17, .03, 8, 24), skin(0xd99a62), .95, 7.82, .2); c.rotation.x = Math.PI / 2 - .7; B.add(c); }
  else { const toe = skin(0x6fb89a); B.add(ball(toe, .2, 5.53, .76, .14, .08, .24), ball(skin(0xd99a62), .2, 5.5, .77, .15, .04, .25)); for (let k = 0; k < 4; k++) B.add(ball(m, .13 + k * .047, 5.55, .98 - Math.abs(k - 1) * .018, .026, .024, .04)); const ch = skin(0xc98a54, .4); for (let k = 0; k < 9; k++) { const l = put(new THREE.TorusGeometry(.075, .022, 8, 18), ch, -.62 + k * .095, 5.52 + (k % 2) * .025, .68 + Math.sin(k * .42) * .2); l.rotation.set(k % 2 ? .2 : Math.PI / 2, k * .12, 0); B.add(l); } }
  return G;
}

export default {
  id: 'liberty', name: 'The Statue of Liberty', where: 'New York Harbor, 1886', wide: 11.0, tall: 13.0, base: 5.5, open: { wide: 11.6, tall: 15.4 }, sizes: [66, 104, 176], level: 'Tricky', cover: { bg: '#5f93b8', yaw: .3, pitch: -.13, zoom: 1.02, y: .48 },
  groups: ['The star fort', 'The stone steps', 'The tall pedestal', 'The sea-green hem', 'The mint robe', 'The copper shawl', 'The raised arm', 'The golden torch', 'The tablet'],
  spread: g => [[0, 0, 0], [0, .35, 0], [0, .75, 0], [0, 1.2, 0], [0, 1.55, 0], [0, 1.9, 0], [-.8, 2.2, 0], [-1.0, 2.55, 0], [1.25, 1.6, .55]][g], order: g => g,
  parts: [
    { group: 0, cross: star11, prof: FORT, minC: 11, minR: 1, fill: .85, paint: fortPaint },
    { group: 1, cross: rect(1, 1, .035), prof: BASE, minC: 8, minR: 1, turn: .125, paint: basePaint },
    { group: 2, cross: rect(1, 1, .045), prof: PED, minC: 4, minR: 2, turn: .125, paint: pedPaint },
    { group: 3, ...robe(0, 1.45, { minC: 5, minR: 1, tip: TIPS.hem, paint: hemPaint }) },
    { group: 4, ...robe(1.45, 2.65, { minC: 4, minR: 1, turn: .125, paint: robePaint }) },
    { group: 5, ...robe(2.65, 3.98, { minC: 4, minR: 1, tip: TIPS.head, paint: shawlPaint }) },
    { group: 6, cross: round, prof: [[.36, ARM0], [.34, 9.2], [.25, 9.8], [.22, 10.5], [.2, ARM1]], at: [AX, 0], warp: (x, y, z) => { const [dx, dz] = reach(y); return [x + dx, y, z + dz]; }, minC: 3, minR: 2, tip: TIPS.hand, paint: armPaint },
    { group: 7, cross: round, prof: [[.21, 11.2], [.23, 11.42], [.52, 11.72], [.52, 11.82], [.59, 11.85], [.59, 12.0], [.3, 12.04]], at: [TIPS.flame[0], TIPS.flame[2]], minC: 4, minR: 1, tip: TIPS.flame, paint: torchPaint },
    { group: 8, cross: rect(.32, .14, .035), prof: [[1, 1, 7.45], [1, 1, 8.62]], at: [.84, .5], rot: .5, warp: (x, y, z) => [x + (y - 7.45) * .08, y, z], minC: 3, minR: 1, tip: TIPS.tablet, paint: tabletPaint }],
  decor() {
    const G = new THREE.Group(), stone = plain(0xcab592, .9), m = c => plain(c, .8);
    const water = put(new THREE.CylinderGeometry(5.45, 5.5, .1, 72), new THREE.MeshStandardMaterial({ color: 0x2b7ea6, roughness: .22, metalness: .15, envMapIntensity: 1.4 }), 0, -.02, 0); water.castShadow = false; G.add(water);
    G.add(put(new THREE.CylinderGeometry(4.15, 4.25, .2, 72), stone, 0, .03, 0), put(new THREE.CylinderGeometry(3.98, 3.98, .04, 72), m(0x659a48), 0, .14, 0), put(new THREE.BoxGeometry(.8, .03, 1.3), m(0xe0c99c), 0, .165, 3.35), put(new THREE.BoxGeometry(.75, .1, 1.3), m(0x8a5c36), 0, .08, 4.7));
    for (let k = 0; k < 34; k++) { const a = k * 2.39996, r = 4.45 + (k % 4) * .24, c = put(new THREE.TorusGeometry(.16, .014, 5, 14, Math.PI * .7), m(0xbfe4ee), Math.sin(a) * r, .045, Math.cos(a) * r); c.rotation.set(-Math.PI / 2, 0, a); G.add(c); }
    for (let k = 0; k < 18; k++) { const a = (k + .5) * TAU / 18; if (k === 0 || k === 17) continue; const x = Math.sin(a) * 3.66, z = Math.cos(a) * 3.66; if (k % 2) tree(G, x, z, .13, .55 + (k % 3) * .08, [0x3f7a48, 0x589a48, 0x6a9a3c, 0xc9803a][k % 4], 0x5a4030); else { G.add(lump(.22, .15, .22, 0x4c8a44, k, x, .22, z)); for (let j = 0; j < 5; j++) G.add(put(new THREE.SphereGeometry(.045, 8, 6), m([0xe8435a, 0xffd04d, 0xf4f0e6, 0xb06ac8][k % 8 >> 1]), x + Math.sin(j * 1.26) * .14, .35, z + Math.cos(j * 1.26) * .14)); } }
    for (const [x, z] of [[-.62, 3.95], [.62, 3.95], [-3.9, -.9], [3.9, -.9]]) lampPost(G, x, z, .12, .75);
    // a ferry and a sailboat in the harbor
    const boat = (x, z, ry, sail) => { const B = new THREE.Group(); B.position.set(x, .05, z); B.rotation.y = ry; const hull = put(new THREE.CylinderGeometry(.25, .18, .2, 16), m(sail ? 0x8a5c36 : 0xc23b3b), 0, .08, 0); hull.scale.set(2.3, 1, 1); B.add(hull);
      if (sail) { B.add(put(new THREE.CylinderGeometry(.018, .018, 1.2, 6), m(0x5a3a22), 0, .75, 0)); for (const [s, w, h] of [[1, .55, .95], [-1, .38, .7]]) { const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute([s * .04, .32, 0, s * w, .32, .06, s * .04, .32 + h, 0], 3)); t.computeVertexNormals(); B.add(put(t, new THREE.MeshStandardMaterial({ color: s > 0 ? 0xfff4dc : 0xf2b47a, side: THREE.DoubleSide, roughness: .8 }), 0, 0, 0)); } }
      else { B.add(put(new THREE.BoxGeometry(.7, .2, .32), m(0xfaf0dc), -.03, .28, 0), put(new THREE.BoxGeometry(.4, .14, .26), m(0xfaf0dc), -.06, .45, 0), put(new THREE.CylinderGeometry(.06, .06, .3, 12), m(0x23262e), -.1, .66, 0)); for (let k = -3; k <= 3; k++) B.add(put(new THREE.BoxGeometry(.05, .06, .34), new THREE.MeshStandardMaterial({ color: 0xffe3a0, emissive: 0xffc35a, emissiveIntensity: .6 }), k * .09 - .03, .3, 0)); } G.add(B); };
    boat(3.55, 3.45, -.8, false); boat(-4.6, 1.9, 1.25, true); boat(-1.6, -4.75, .2, false);
    const gull = (x, y, z, ry) => { const B = new THREE.Group(); B.position.set(x, y, z); B.rotation.y = ry; for (const s of [-1, 1]) { const w = put(new THREE.BoxGeometry(.26, .022, .09), m(0xffffff), s * .12, .035, 0); w.rotation.z = s * .35; B.add(w); } B.add(ball(m(0xffffff), 0, 0, 0, .055, .05, .12), ball(m(0xf2a93a), 0, 0, .13, .022, .02, .04)); G.add(B); };
    gull(4.4, 1.6, 2.2, -1); gull(3.9, 2.2, 2.9, -.7); gull(-4.3, 2.7, .5, .9); gull(-3.4, .9, 3.7, .4); gull(1.5, 1.2, -4.7, 2);
    // little cannons on the points of the fort, and the flag
    for (const k of [2, 4, 7, 9]) { const a = k * TAU / 11, C = new THREE.Group(); C.position.set(Math.sin(a) * 2.6, 1.0, Math.cos(a) * 2.6); C.rotation.y = a; const b = put(new THREE.CylinderGeometry(.055, .085, .5, 12), m(0x2c2f36), 0, .15, .06); b.rotation.x = Math.PI / 2 - .12; C.add(b); for (const s of [-1, 1]) { const w = put(new THREE.CylinderGeometry(.1, .1, .04, 16), m(0x7a4a22), s * .11, .08, 0); w.rotation.z = Math.PI / 2; C.add(w); } G.add(C); }
    const F = new THREE.Group(); F.position.set(-2.45, -.05, -.3); F.add(put(new THREE.CylinderGeometry(.022, .03, 1.7, 8), gold(), 0, 1.8, 2.55), put(new THREE.SphereGeometry(.055, 10, 8), gold(), 0, 2.68, 2.55));
    for (let k = 0; k < 7; k++) F.add(put(new THREE.BoxGeometry(.62, .055, .012), m(k % 2 ? 0xfaf4e8 : 0xc8343e), .34, 2.6 - k * .055, 2.55)); F.add(put(new THREE.BoxGeometry(.28, .22, .02), m(0x27447a), .17, 2.52, 2.55)); G.add(F);
    return G;
  },
  topper, night: 'snow'
};
