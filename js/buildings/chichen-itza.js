import * as THREE from 'three';
import { arch, box, box2t, each, GLOW, GOLD, lump, mark, mix, outline, plain, put, rect, shape, TAU } from '../paint.js';

// ---- the pyramid at Chichén Itzá --------------------------------------------------
// Shown as it was in its day, in painted stucco. Nine terraces in four stacked rings, a stair up every side, a temple on top.
// Every ring has its own color and patterns, every side its own creature, and every stair its own colors.
const H0 = 4.2, STEP = .25, RISE = .55, LEAN = .07, DEEP = .42, SW = .8, P = .5, TUCK = .14, TOP = 9 * RISE;
const stairAt = y => H0 + P - y * STEP / RISE;           // how far out the face of a stair is at height y
const square = h => { const s = SW, o = h + P; return outline([[s, o], [s, h], [h, h], [h, s], [o, s], [o, -s], [h, -s], [h, -h], [s, -h], [s, -o], [-s, -o], [-s, -h], [-h, -h], [-h, -s], [-o, -s], [-o, s], [-h, s], [-h, h], [-s, h], [-s, o]], .06); };

// One ring of terraces. The skin is measured along the slope: each terrace is a riser and then a ledge.
// `warp` folds that flat measure into steps, and keeps the stair a smooth ramp in the middle of every side.
function ring(first, n) {
  const h = H0 - first * STEP, pts = [[0, first * RISE, 0]]; let v = 0, y = first * RISE, inset = 0;      // [v, y, inset]
  for (let i = 0; i < n; i++) { v += RISE + .02; y += RISE; inset += LEAN; pts.push([v, y, inset]); const d = i < n - 1 ? STEP - LEAN : STEP - LEAN + TUCK; /* the last ledge runs in under the ring above, so no gap shows */ v += d; inset += d; pts.push([v, y, inset]); }
  const V = v, y0 = first * RISE, y1 = first * RISE + n * RISE;
  const at = q => { let i = 1; while (i < pts.length - 1 && pts[i][0] < q) i++; const a = pts[i - 1], b = pts[i], f = Math.max(0, Math.min(1, (q - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; };
  const warp = (x, q, z) => {
    const side = Math.abs(x) > Math.abs(z), d = side ? Math.abs(x) : Math.abs(z), t = side ? z : x, sg = Math.sign(side ? x : z), [ty, I] = at(q), sy = y0 + (y1 - y0) * Math.min(1, q / V);
    let D, T = t, Y = ty; 
    // stair sides run straight up the slope, from just inside the terraces out to the face of the stair
    if (Math.abs(t) <= SW + .002 || d > h + .002) { const f = Math.max(0, Math.min(1, (d - h) / P)); D = stairAt(sy) - DEEP * (1 - f); Y = sy; }
    else { D = d * (h - I) / h; T = Math.sign(t) * (SW + (Math.abs(t) - SW) * Math.max(0, h - I - SW) / (h - SW)); }
    return side ? [sg * D, Y, T] : [T, Y, sg * D];
  };
  return { cross: square(h), prof: [[1, 1, 0], [1, 1, V]], warp, h, V, pts, n };
}

// ---- painted patterns --------------------------------------------------------
const fill = (p, c, x0, y0, x1, y1, mat) => box(p, x0, y0, x1 - x0, y1 - y0, c, mat);
const tri = (p, c, a, b, d, mat) => shape(p, g => { g.moveTo(...a); g.lineTo(...b); g.lineTo(...d); }, c, mat);
const dot = (p, x, y, r, c, mat) => shape(p, g => g.arc(x, y, r, 0, TAU), c, mat);
const MOTIF = {                                          // each is drawn in a space w wide and h tall, centered on x, from y up
  fret(p, x, y, w, h, a, b) { const u = h / 5; for (let i = 0; i < 4; i++) fill(p, a, x - w / 2 + i * u, y + i * u + u * .4, x - w / 2 + (i + 1) * u, y + (i + 1) * u + u * .5); fill(p, a, x - w / 2 + 3 * u, y + 3 * u, x + w / 2 - u, y + 4.4 * u); fill(p, a, x + w / 2 - 2 * u, y + u, x + w / 2 - u, y + 3 * u); fill(p, a, x + w / 2 - 3.4 * u, y + u, x + w / 2 - u, y + 2 * u); fill(p, b, x - w / 2 + 2.2 * u, y + u * .4, x + w / 2, y + u * .8); },
  sun(p, x, y, w, h, a, b) { mark(p, x, y + h / 2, h * .5, 'sun', a, null); dot(p, x, y + h / 2, h * .2, b); dot(p, x, y + h / 2, h * .09, a); },
  star(p, x, y, w, h, a, b) { mark(p, x, y + h / 2, h * .5, 'star', a, null); dot(p, x, y + h / 2, h * .13, b); },
  jaguar(p, x, y, w, h, a, b) { const s = h; for (const d of [-1, 1]) { dot(p, x + d * s * .3, y + s * .76, s * .15, a); dot(p, x + d * s * .3, y + s * .76, s * .07, b); } dot(p, x, y + s * .46, s * .38, a); for (const d of [-1, 1]) { dot(p, x + d * s * .15, y + s * .55, s * .09, '#fff3d0'); dot(p, x + d * s * .15, y + s * .55, s * .045, '#1d1420'); } dot(p, x, y + s * .3, s * .17, '#fff3d0'); tri(p, b, [x - s * .08, y + s * .4], [x + s * .08, y + s * .4], [x, y + s * .3]); for (const [u, v] of [[-.27, .34], [.29, .38], [0, .72], [-.17, .72], [.16, .7]]) dot(p, x + u * s, y + v * s, s * .045, b); },
  bird(p, x, y, w, h, a, b) { const s = h; tri(p, a, [x - s * .1, y + s * .45], [x - s * .85, y + s * .02], [x - s * .5, y + s * .42]); tri(p, b, [x - s * .12, y + s * .38], [x - s * .62, y - s * .0], [x - s * .22, y + s * .2]); shape(p, g => g.ellipse(x, y + s * .48, s * .27, s * .2, .5, 0, TAU), a); tri(p, b, [x - s * .12, y + s * .55], [x - s * .42, y + s], [x + s * .1, y + s * .66]); dot(p, x + s * .24, y + s * .7, s * .15, a); tri(p, '#ffc53d', [x + s * .36, y + s * .76], [x + s * .56, y + s * .66], [x + s * .35, y + s * .62]); dot(p, x + s * .27, y + s * .73, s * .035, '#1d1420'); dot(p, x + s * .06, y + s * .38, s * .12, '#d93a3a'); },
  mask(p, x, y, w, h, a, b) { const s = h; fill(p, a, x - s * .46, y + s * .08, x + s * .46, y + s * .92); fill(p, b, x - s * .52, y + s * .82, x + s * .52, y + s); for (const d of [-1, 1]) { fill(p, b, x + d * s * .46 - s * .12, y + s * .34, x + d * s * .46 + s * .12, y + s * .72); dot(p, x + d * s * .46, y + s * .53, s * .07, a); fill(p, '#fff3d0', x + d * s * .2 - s * .12, y + s * .54, x + d * s * .2 + s * .12, y + s * .72); dot(p, x + d * s * .2, y + s * .63, s * .055, '#1d1420'); } fill(p, b, x - s * .08, y + s * .32, x + s * .08, y + s * .66); fill(p, '#1d1420', x - s * .28, y + s * .12, x + s * .28, y + s * .28); for (let i = -2; i <= 2; i++) fill(p, '#fff3d0', x + i * s * .1 - s * .032, y + s * .2, x + i * s * .1 + s * .032, y + s * .28); },
  corn(p, x, y, w, h, a, b) { const s = h; for (const d of [-1, 1]) shape(p, g => { g.moveTo(x, y); g.quadraticCurveTo(x + d * s * .55, y + s * .25, x + d * s * .45, y + s * .8); g.quadraticCurveTo(x + d * s * .18, y + s * .4, x, y + s * .28); }, b); shape(p, g => g.ellipse(x, y + s * .57, s * .19, s * .41, 0, 0, TAU), a); for (let j = 0; j < 6; j++) for (const d of [-.08, .03]) dot(p, x + d * s + s * .02, y + s * (.3 + j * .11), s * .045, '#fff0a8'); },
  glyph(p, x, y, w, h, a, b) { const s = h, k = Math.abs(Math.round(x * 7 + y * 3)); for (const [d, j] of [[-.55, 0], [.55, 1]]) { const q = x + d * s; shape(p, g => g.roundRect(q - s * .46, y + s * .04, s * .92, s * .92, s * .24), a); shape(p, g => g.roundRect(q - s * .36, y + s * .14, s * .72, s * .72, s * .18), b); const m = (k + j) % 4; if (m === 0) { dot(p, q, y + s * .5, s * .2, a); dot(p, q, y + s * .5, s * .08, b); } else if (m === 1) { for (let i = 0; i < 3; i++) dot(p, q - s * .2 + i * s * .2, y + s * .66, s * .08, a); fill(p, a, q - s * .28, y + s * .24, q + s * .28, y + s * .42); } else if (m === 2) { tri(p, a, [q - s * .26, y + s * .26], [q, y + s * .74], [q + s * .26, y + s * .26]); dot(p, q, y + s * .42, s * .07, b); } else { fill(p, a, q - s * .26, y + s * .56, q + s * .26, y + s * .7); dot(p, q - s * .13, y + s * .34, s * .11, a); dot(p, q + s * .15, y + s * .34, s * .08, a); } } },
  serpent(p, x, y, w, h, a, b) { p.c.strokeStyle = a; p.c.lineWidth = h * .3; p.c.lineCap = 'round'; p.c.beginPath(); for (let i = 0; i <= 30; i++) { const u = x - w * .48 + w * .84 * i / 30, v = y + h * .45 + Math.sin(i / 30 * TAU * 1.5) * h * .24; i ? p.c.lineTo(u, v) : p.c.moveTo(u, v); } p.c.stroke(); p.c.lineCap = 'butt'; for (let i = 2; i <= 28; i += 3) dot(p, x - w * .48 + w * .84 * i / 30, y + h * .45 + Math.sin(i / 30 * TAU * 1.5) * h * .24, h * .07, b); const e = x + w * .4; dot(p, e, y + h * .46, h * .24, a); tri(p, b, [e - h * .05, y + h * .6], [e - h * .25, y + h], [e + h * .14, y + h * .66]); dot(p, e + h * .06, y + h * .52, h * .06, '#1d1420'); tri(p, '#d93a3a', [e + h * .2, y + h * .4], [e + h * .48, y + h * .44], [e + h * .22, y + h * .32]); }
};
// each ring: background, a darker ledge trim, and two accents for each side (front, right, back, left)
const RINGS = [
  { bg: ['#b8382f', '#a52f2c'], trim: '#f4d48a', sides: [['#ffd35c', '#1f6f66'], ['#f7e3c0', '#d9772b'], ['#38a89a', '#f7e3c0'], ['#f2a03d', '#5a1f3a']], kind: [['jaguar', 'fret', 'sun'], ['mask', 'glyph', 'fret'], ['serpent', 'corn', 'star'], ['glyph', 'bird', 'mask']] },
  { bg: ['#1f8d84', '#167a75'], trim: '#f7e3c0', sides: [['#f7e3c0', '#d93a3a'], ['#ffc53d', '#8a2443'], ['#0f4650', '#ffd98a'], ['#f08a5a', '#f7e3c0']], kind: [['bird', 'star'], ['sun', 'serpent'], ['fret', 'jaguar'], ['corn', 'glyph']] },
  { bg: ['#d99a2b', '#c9861f'], trim: '#7c2431', sides: [['#7c2431', '#f7e3c0'], ['#1f6f66', '#fff0c8'], ['#f7e3c0', '#b8382f'], ['#3f3a7a', '#ffd35c']], kind: [['mask', 'sun'], ['jaguar', 'fret'], ['bird', 'corn'], ['star', 'serpent']] },
  { bg: ['#39457f', '#2f396d'], trim: '#6fd0b4', sides: [['#ffd35c', '#e8627c'], ['#6fd0b4', '#f7e3c0'], ['#f08a5a', '#ffd35c'], ['#e8627c', '#a9e08a']], kind: [['serpent', 'sun'], ['star', 'bird'], ['glyph', 'fret'], ['mask', 'corn']] }];
const STAIRS = [['#f6e2bd', '#b8382f', '#2f8a5a', '#ffd35c'], ['#c8e6da', '#1d6d70', '#e8627c', '#fff0c8'], ['#ffd98a', '#9a4a1f', '#39457f', '#f7e3c0'], ['#f3b9a0', '#6b3a7a', '#1f8d84', '#ffd35c']];

function terraces(p, R, g) {
  const W = p.W, k = W / R.cross.len, o = RINGS[g], h = R.h;   // k: painted meters per meter of outline
  const side = (s) => s * W / 4;                          // front 0, right 1, back 2, left 3
  const stairHalf = SW * k, stairEdge = (SW + P) * k;
  fill(p, o.bg[0], 0, 0, W, p.H);
  for (let i = 0; i < R.n; i++) {
    const v0 = R.pts[i * 2][0], v1 = R.pts[i * 2 + 1][0], v2 = R.pts[i * 2 + 2][0], tall = v1 - v0;
    fill(p, o.bg[i % 2], 0, v0, W, v1);
    for (let s = 0; s < 4; s++) for (const d of [-1, 1]) {   // the two halves of each side
      const from = stairEdge, to = W / 8, c = side(s) + d * (from + to) / 2, len = to - from, [a, b] = o.sides[s], m = o.kind[s][i % o.kind[s].length], mh = tall * .7, y = v0 + tall * .13;
      for (const off of [0, W]) { const x = c + off;
        fill(p, mix(o.bg[i % 2], '#000000', .22), x - len / 2 + .12, v0 + .07, x + len / 2 - .12, v1 - .07);
        const big = m === 'fret' || m === 'serpent', num = Math.max(1, Math.floor((len - .3) / (big ? 1.05 : m === 'glyph' ? 1.0 : .66))), q = (len - .3) / num;
        for (let j = 0; j < num; j++) { const u = x - (len - .3) / 2 + (j + .5) * q; if (m === 'serpent') MOTIF.serpent(p, u, y, q * .94, mh, a, b); else if (m === 'fret') MOTIF.fret(p, u, y, Math.min(q * .9, 1.1), mh, a, b); else MOTIF[m](p, u, y, q, mh, a, b); if (!big && m !== 'glyph' && j < num - 1) { fill(p, b, u + q / 2 - .02, y + mh * .1, u + q / 2 + .02, y + mh * .9); dot(p, u + q / 2, y + mh / 2, .045, a); } }
      }
    }
    // the ledge on top of the riser
    fill(p, o.trim, 0, v1 - .045, W, v2); fill(p, mix(o.bg[0], '#000000', .35), 0, v1 - .06, W, v1 - .035);
    for (let x = .15; x < W; x += .34) box2t(p, x, v1 + .05, .13, .06, o.sides[Math.floor(x / W * 4 + .5) % 4][1]);
    fill(p, '#00000030', 0, v0, W, v0 + .05);
  }
  // the four stairs
  for (let s = 0; s < 4; s++) { const [tread, riser, rail, spot] = STAIRS[s];
    for (const off of [0, W]) { const x = side(s) + off;
      // side walls of the stair: feathers on the rail color
      for (const d of [-1, 1]) { const a = x + d * stairHalf, b = x + d * stairEdge; fill(p, mix(rail, '#000000', .25), Math.min(a, b), 0, Math.max(a, b), p.H); for (let y = .1, i = 0; y < p.H; y += .27, i++) tri(p, i % 2 ? spot : rail, [a, y], [b, y + .1], [a, y + .22]); }
      // steps: light tread, dark riser
      fill(p, tread, x - stairHalf, 0, x + stairHalf, p.H); const sh = p.H / Math.round(p.H / .185); for (let y = 0; y < p.H - .02; y += sh) { fill(p, riser, x - stairHalf, y, x + stairHalf, y + sh * .42); fill(p, '#ffffff66', x - stairHalf, y + sh * .9, x + stairHalf, y + sh); }
      // balustrades with scales
      for (const d of [-1, 1]) { const c = x + d * (stairHalf - .09 * k); fill(p, rail, c - .11, 0, c + .11, p.H); for (let y = .12, i = 0; y < p.H; y += .24, i++) { shape(p, g2 => g2.arc(c, y, .085, Math.PI, TAU), spot); dot(p, c, y + .07, .03, riser); } box2t(p, c - d * .12 - .01, 0, .025, p.H, '#00000050'); }
    }
  }
  // orchids and leaves creeping in at a few places
  if (g < 2) for (const [f, len] of g ? [[.19, .7], [.58, .9]] : [[.085, 1.5], [.34, .9], [.665, 1.3], [.91, .8]]) for (let i = 0; i < 46; i++) { const t = p.R(), x = f * W + (p.R() - .5) * .8 * (1 - t * .6), y = t * len; shape(p, g2 => g2.ellipse(x, y, .1, .055, p.R() * 3, 0, TAU), ['#3f8a4a', '#2f6b3a', '#66a64e'][i % 3]); if (i % 7 === 0) mark(p, x, y + .04, .09, 'flower', ['#f08bd0', '#fff3f8', '#ff8a5a'][(i / 7) % 3], null); }
  for (let i = 0; i < W * p.H * 6; i++) box2t(p, p.R() * W, p.R() * p.H, .02 + p.R() * .05, .015, ['#00000022', '#ffffff1c'][i % 2]);
}

// ---- the temple on top -------------------------------------------------------
const TY = TOP, TEMPLE = rect(1.35, 1.35, .06);
function temple(p) {
  const W = p.W, H = p.H, s = W / 4, hues = [['#b8382f', '#ffd35c'], ['#1f8d84', '#f7e3c0'], ['#d9772b', '#39457f'], ['#6b3a7a', '#6fd0b4']];
  for (let q = 0; q <= 4; q++) { const cx = q * s, k = q % 4, [a, b] = hues[k];
    fill(p, a, cx - s / 2, 0, cx + s / 2, H);
    // doorway: three on the north face, one on the others
    for (const [dx, w, hh] of k === 0 ? [[-.44, .3, .82], [0, .42, .92], [.44, .3, .82]] : [[0, .52, .92]]) { fill(p, '#f7e3c0', cx + dx - w / 2 - .07, 0, cx + dx + w / 2 + .07, hh + .1); fill(p, '#2a1220', cx + dx - w / 2, 0, cx + dx + w / 2, hh); fill(p, '#8a4a20', cx + dx - w / 2 + .05, 0, cx + dx + w / 2 - .05, hh - .14, GLOW); }
    if (k === 0) for (const d of [-.22, .22]) { fill(p, '#2f8a5a', cx + d - .05, 0, cx + d + .05, .92); for (let y = .08; y < .9; y += .14) dot(p, cx + d, y, .045, '#ffd35c'); }
    else for (const d of [-.8, .8]) MOTIF[[null, 'bird', 'jaguar', 'corn'][k]](p, cx + d, .24, .7, .66, b, k === 1 ? '#d93a3a' : k === 2 ? '#f7e3c0' : '#f7e3c0');
    fill(p, b, cx - s / 2, H - .26, cx + s / 2, H - .2); for (let x = -1.2; x < 1.2; x += .27) MOTIF[['sun', 'star', 'sun', 'star'][k]](p, cx + x + .1, H - .2, .2, .18, '#f7e3c0', a);
    for (const d of [-1, 1]) fill(p, mix(a, '#000000', .3), cx + d * (s / 2) - .09, 0, cx + d * (s / 2) + .09, H - .26);
  }
}
function crown(p) {                                      // the temple's own roof band, with its row of crest stones
  const W = p.W, H = p.H, s = W / 4, hues = ['#1f8d84', '#b8382f', '#39457f', '#d99a2b'];
  for (let q = 0; q <= 4; q++) { const cx = q * s; fill(p, hues[q % 4], cx - s / 2, 0, cx + s / 2, H); }
  fill(p, '#f7e3c0', 0, 0, W, .1); each(p, 40, x => dot(p, x, .15, .045, '#ffd35c'));
  for (let q = 0; q <= 4; q++) { const cx = q * s, k = q % 4; MOTIF.mask(p, cx, .26, .6, .56, ['#d99a2b', '#38a89a', '#f08a5a', '#1f8d84'][k], ['#7c2431', '#f7e3c0', '#ffd35c', '#f7e3c0'][k]);
    for (const d of [-1, 1]) MOTIF[['fret', 'serpent', 'fret', 'serpent'][k]](p, cx + d * .82, .32, .88, .44, '#f7e3c0', '#ffd35c'); }
  fill(p, '#f7e3c0', 0, .88, W, .98); each(p, 24, (x, i) => tri(p, ['#b8382f', '#1f8d84', '#d9772b'][i % 3], [x - W / 48, .98], [x, 1.2], [x + W / 48, .98]));
  fill(p, '#e8cf9c', 0, 1.2, W, H); for (let q = 0; q < 4; q++) mark(p, q * s + s / 2, 1.34, .1, 'flower', hues[q], null);
}

// ---- what stands around ------------------------------------------------------
const mat = c => plain(c, .85);
function serpentHead(G, x, z, body, frill) {             // a feathered serpent with its jaws open, looking out
  const C = new THREE.Group(), add = (geo, c, px, py, pz, rx = 0, rz = 0) => { const m = put(geo, mat(c), px, py, pz); m.rotation.set(rx, 0, rz); C.add(m); return m; }, B = (a, b, c) => new THREE.BoxGeometry(a, b, c);
  add(B(.46, .14, .72), body, 0, .09, .12); add(B(.4, .02, .5), 0xd93a3a, 0, .175, .2); add(B(.44, .2, .5), body, 0, .46, .1, -.14); add(B(.46, .3, .3), body, 0, .32, -.17); add(B(.09, .03, .42), 0xd93a3a, 0, .18, .56, .12);
  for (const d of [-1, 1]) { add(new THREE.SphereGeometry(.09, 10, 8), 0xfff3d0, d * .2, .56, .16); add(new THREE.SphereGeometry(.045, 8, 6), 0x1d1420, d * .24, .57, .22); add(new THREE.ConeGeometry(.04, .14, 6), 0xfff3d0, d * .15, .33, .33, Math.PI); add(new THREE.ConeGeometry(.035, .1, 6), 0xfff3d0, d * .17, .2, .4); add(B(.1, .08, .2), frill, d * .18, .61, .08); }
  for (let i = 0; i < 9; i++) { const a = (i - 4) * .36, f = add(new THREE.ConeGeometry(.09, .38, 4), [frill, 0xffd35c, 0xd93a3a][i % 3], Math.sin(a) * .36, .38 + Math.cos(a) * .32, -.24, 0, -a); f.scale.z = .4; }
  C.position.set(x, .06, z); C.scale.setScalar(1.05); G.add(C);
}
function palm(G, x, z, s, lean) {
  const trunk = mat(0x9a7248), top = [x + lean * s, 1.55 * s, z]; for (let i = 0; i < 6; i++) { const f = (i + .5) / 6, m = put(new THREE.CylinderGeometry(.065 * s, .09 * s, .29 * s, 8), trunk, x + lean * s * f * f, f * 1.55 * s + .05, z); m.rotation.z = -lean * f * 1.2; G.add(m); }
  for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + x, leaf = new THREE.Group(), m = mat([0x3f8a4a, 0x57a04c, 0x2f7340][i % 3]); for (let j = 0; j < 3; j++) { const q = put(new THREE.SphereGeometry(1, 10, 6), m, (.17 + j * .25) * s, (.05 - j * j * .07) * s, 0); q.scale.set(.19 * s, .025 * s, (.13 - j * .03) * s); q.rotation.z = -j * .36; leaf.add(q); } leaf.position.set(...top); leaf.rotation.y = a; G.add(leaf); }
  for (let i = 0; i < 3; i++) G.add(put(new THREE.SphereGeometry(.07 * s, 8, 6), mat(0x8a5a2a), top[0] + Math.sin(i * 2) * .08 * s, top[1] - .08 * s, top[2] + Math.cos(i * 2) * .08 * s));
}
function ceiba(G, x, z, s) {
  const trunk = mat(0x8c8070); G.add(put(new THREE.CylinderGeometry(.11 * s, .17 * s, 1.3 * s, 10), trunk, x, .65 * s, z)); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + x, m = put(new THREE.ConeGeometry(.09 * s, .55 * s, 4), trunk, x + Math.sin(a) * .15 * s, .25 * s, z + Math.cos(a) * .15 * s); m.rotation.set(Math.cos(a) * .35, 0, -Math.sin(a) * .35); G.add(m); }
  for (const [a, b, c, r, col] of [[0, 1.55, 0, .55, 0x4c8c46], [.48, 1.4, .12, .36, 0x64a04e], [-.45, 1.45, -.1, .38, 0x3b7a42], [.05, 1.4, -.45, .33, 0x5a9648], [-.1, 1.38, .45, .34, 0x458a4c]]) G.add(lump(r * s, r * s * .62, r * s, col, a * 9 + x + z, x + a * s, b * s, z + c * s));
}

export default {
  id: 'chichen-itza', name: 'The pyramid at Chichén Itzá', where: 'Mexico, about 1,000 years ago', wide: 12.6, tall: 9.4, base: 6.9, open: { wide: 12.6, tall: 11.4 }, sizes: [60, 104, 176], level: 'Medium', cover: { bg: '#d9b45f', yaw: .5, pitch: -.3, zoom: 1.0, y: .46 },
  groups: ['The jaguar terraces', 'The jade terraces', 'The golden terraces', 'The night terraces', 'The temple', 'The temple roof'],
  spread: g => g === 4 ? [0, 1.5, 0] : g === 5 ? [0, 2.5, 0] : [0, 0, 0], order: g => g,
  parts: [
    ...[ring(0, 3), ring(3, 2), ring(5, 2), ring(7, 2)].map((R, g) => ({ group: g, cross: R.cross, prof: R.prof, warp: R.warp, minC: 8, minR: 1, turn: 1 / 16, paint: p => terraces(p, R, g) })),
    { group: 4, cross: TEMPLE, prof: [[1, 1, TY], [1, 1, TY + 1.35]], minC: 4, minR: 1, turn: .125, paint: temple },
    { group: 5, cross: TEMPLE, prof: [[1.1, 1.1, TY + 1.35], [1.1, 1.1, TY + 1.47], [1.0, 1.0, TY + 1.55], [1.0, 1.0, TY + 2.25], [1.1, 1.1, TY + 2.33], [1.1, 1.1, TY + 2.45], [.55, .55, TY + 2.62], [.02, .02, TY + 2.66]], minC: 4, minR: 1, turn: .125, tip: [0, TY + 2.6, 0], size: 1, paint: crown }],
  decor() {
    const G = new THREE.Group();
    G.add(put(new THREE.CylinderGeometry(6.85, 6.95, .14, 72), mat(0x6f9c4a), 0, -.02, 0), put(new THREE.CylinderGeometry(5.6, 5.6, .06, 72), mat(0xe6cb92), 0, .06, 0));
    for (const i of [3, 5, 7]) { const w = (H0 - i * STEP - .1) * 2; G.add(put(new THREE.BoxGeometry(w, .16, w), mat(0xa89788), 0, i * RISE - .06, 0)); }      // plugs the hairline where one ring of the bare model meets the next
    // the court on top, and the landing at the head of each stair
    G.add(put(new THREE.BoxGeometry(4.0, .06, 4.0), mat(0xe8cf9c), 0, TOP - .045, 0), put(new THREE.BoxGeometry(3.1, .02, 3.1), mat(0x9a3a32), 0, TOP - .01, 0));
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4, m = put(new THREE.BoxGeometry(SW * 2 - .06, .06, .52), mat([0xf6e2bd, 0xc8e6da, 0xffd98a, 0xf3b9a0][i]), Math.sin(a) * 2.18, TOP - .04, Math.cos(a) * 2.18); m.rotation.y = a; G.add(m); }
    serpentHead(G, -1.05, H0 + P + .55, 0x2f8a5a, 0x38a89a); serpentHead(G, 1.05, H0 + P + .55, 0x2f8a5a, 0x38a89a);
    for (let i = 0; i < 6; i++) G.add(put(new THREE.BoxGeometry(.6, .03, .32), mat(i % 2 ? 0xd9a86a : 0xc98f5a), (i % 2 ? .12 : -.12), .1, H0 + 1.1 + i * .34));
    // a red jaguar throne with jade spots
    { const C = new THREE.Group(), red = mat(0xc8372c), add = (geo, m, x, y, z) => { const o = put(geo, m, x, y, z); C.add(o); return o; }, B = (a, b, c) => new THREE.BoxGeometry(a, b, c); add(B(.95, .16, .55), mat(0xe8cf9c), 0, .08, 0); add(B(.62, .26, .3), red, 0, .42, 0); for (const x of [-.24, .24]) for (const z of [-.11, .11]) add(B(.1, .2, .1), red, x, .25, z); add(B(.28, .27, .28), red, .4, .6, 0); for (const z of [-.1, .1]) { add(new THREE.ConeGeometry(.05, .12, 6), red, .4, .79, z); add(new THREE.SphereGeometry(.035, 8, 6), mat(0xffd35c), .55, .64, z * .7); } add(B(.06, .04, .2), mat(0xfff3d0), .545, .52, 0); add(B(.06, .3, .06), red, -.36, .56, 0);
      for (const [x, y] of [[-.18, .45], [0, .38], [.16, .47], [.02, .53], [-.24, .33], [.22, .34]]) for (const z of [-.155, .155]) add(new THREE.SphereGeometry(.033, 8, 6), mat(0x38b89a), x, y, z); C.position.set(-3.1, .08, 5.05); C.rotation.y = -.45; C.scale.setScalar(1.15); G.add(C); }
    // a macaw on a post
    { const x = 3.0, z = 5.15, post = mat(0x8a6238); G.add(put(new THREE.CylinderGeometry(.05, .07, .65, 8), post, x, .4, z), put(new THREE.BoxGeometry(.4, .06, .08), post, x, .73, z)); const ball = (c, r, sx, sy, sz, a, b, d) => { const m = put(new THREE.SphereGeometry(r, 12, 9), mat(c), x + a, b, z + d); m.scale.set(sx, sy, sz); G.add(m); }; ball(0xd9352c, .16, .85, 1.25, .9, 0, .95, 0); ball(0xd9352c, .11, 1, 1, 1, .02, 1.19, .05); ball(0xfff3d0, .06, 1, 1, .7, .03, 1.19, .13); ball(0x1d1420, .018, 1, 1, 1, .05, 1.21, .18); for (const d of [-.13, .13]) { ball(0x2a6ac8, .12, .4, 1.3, .8, d, .92, -.02); ball(0xffc53d, .07, .45, .9, .9, d * 1.1, 1.02, .02); } ball(0xf2c95c, .045, .8, 1, 1.4, .02, 1.14, .17); const t = put(new THREE.ConeGeometry(.07, .5, 8), mat(0x2a6ac8), x, .58, z - .12); t.rotation.x = Math.PI + .3; G.add(t); }
    // the jungle round the edge, low enough to see over
    for (const [x, z, s] of [[-5.55, 2.6, 1], [5.7, 2.2, 1.05], [-5.9, -1.4, .9], [5.5, -2.8, 1], [-2.6, -5.7, 1.1], [2.4, -5.9, .95]]) ceiba(G, x, z, s);
    for (const [x, z, s, l] of [[-4.7, 4.3, 1.05, -.3], [4.6, 4.4, .95, .35], [-4.6, -4.5, 1.1, -.25], [4.7, -4.4, 1, .3], [.2, -6.2, .9, .2], [6.2, -.3, .85, .25], [-6.2, .7, .85, -.25]]) palm(G, x, z, s, l);
    for (let i = 0; i < 70; i++) { const a = i * 2.399, r = 5.75 + (i % 5) * .2, x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > 4.5 && Math.abs(x) < 3.6) continue; G.add(lump(.18 + (i % 4) * .05, .13 + (i % 3) * .05, .18 + (i % 4) * .05, [0x3f8a4a, 0x5a9a48, 0x2f7340, 0x78aa50][i % 4], i, x, .1, z)); if (i % 4 === 0) G.add(put(new THREE.SphereGeometry(.06, 8, 6), mat([0xf06ab0, 0xfff0f8, 0xff8a3a][i % 3]), x, .3 + (i % 3) * .04, z)); }
    return G;
  },
  topper: s => { const G = new THREE.Group(), gold = new THREE.MeshStandardMaterial({ color: 0xe9b54a, metalness: .85, roughness: .32 }), jade = plain(0x1fa37a, .4), red = plain(0xc8372c, .5);
    for (let i = 0; i < 13; i++) { const a = (i - 6) * .235, f = put(new THREE.SphereGeometry(1, 12, 8), i % 2 ? gold : jade, Math.sin(a) * .5 * s, (.34 + Math.cos(a) * .5) * s, -.02 * (i % 2) * s); f.scale.set(.075 * s, .36 * s, .03 * s); f.rotation.z = -a; G.add(f); }
    const disk = (r, m, z) => { const d = put(new THREE.CylinderGeometry(r * s, r * s, .08 * s, 28), m, 0, .34 * s, z * s); d.rotation.x = Math.PI / 2; G.add(d); }; disk(.3, gold, .03); disk(.2, red, .055); disk(.1, gold, .085); G.add(put(new THREE.BoxGeometry(.42 * s, .14 * s, .2 * s), red, 0, .07 * s, 0)); return G; },
  night: 'magic'
};
