import * as THREE from 'three';
import { banner, box, box2t, each, GLOW, GOLD, gold, lampPost, mark, mix, plain, put, rect, round, shade, shape, TAU, tree } from '../paint.js';

// ---- The Eiffel Tower, as it looked at the Fair ----------------------------
// In its first years it was painted deep red-brown at the foot and ever more golden toward the top. Each leg has its own color.
const LEGS = [[-1, 1, 'The rose leg', '#c9485b', '#e89a98', '#e45c72'], [1, 1, 'The blue leg', '#2f62a8', '#86b2dc', '#5b8fe0'], [1, -1, 'The green leg', '#2f8a58', '#9cc686', '#f2b632'], [-1, -1, 'The violet leg', '#73459c', '#b795d2', '#b06ac8']];

// one iron bar: shadow, body, lit edge
const bar = (P, x0, y0, x1, y1, w, col) => { const c = P.c; c.lineCap = 'round'; for (const [dx, dy, lw, k] of [[w * .42, -w * .32, w, '#00000055'], [0, 0, w, col], [-w * .22, w * .22, w * .32, mix(col, '#ffdca8', .55)]]) { c.strokeStyle = k; c.lineWidth = lw; c.beginPath(); c.moveTo(x0 + dx, y0 + dy); c.lineTo(x1 + dx, y1 + dy); c.stroke(); } };
const rivet = (P, x, y, r = .026) => { shape(P, g => g.arc(x + r * .4, y - r * .4, r, 0, TAU), '#00000070'); shape(P, g => g.arc(x, y, r * .85, 0, TAU), '#ffd99a'); };
const disc = (P, x, y, r, col, kind, ink = '#f6d272') => { shape(P, g => g.arc(x + .025, y - .025, r, 0, TAU), '#00000050'); shape(P, g => g.arc(x, y, r, 0, TAU), '#f2c14f', GOLD); shape(P, g => g.arc(x, y, r * .8, 0, TAU), col); mark(P, x, y, r * .66, kind, ink); };
// crossed girders between y0 and y1, in four styles
const lattice = (P, x0, x1, y0, y1, col, kind, w = .06) => {
  const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2;
  if (kind === 0) { bar(P, x0, y0, x1, y1, w, col); bar(P, x0, y1, x1, y0, w, col); rivet(P, xm, ym, w * .5); }
  else if (kind === 1) { for (const [a, b] of [[y0, ym], [ym, y1]]) { bar(P, x0, a, x1, b, w * .75, col); bar(P, x0, b, x1, a, w * .75, col); } bar(P, x0, ym, x1, ym, w * .6, col); }
  else if (kind === 2) { bar(P, x0, ym, xm, y1, w, col); bar(P, xm, y1, x1, ym, w, col); bar(P, x1, ym, xm, y0, w, col); bar(P, xm, y0, x0, ym, w, col); bar(P, xm, y0, xm, y1, w * .55, col); bar(P, x0, ym, x1, ym, w * .55, col); }
  else { bar(P, x0, y0, x1, y1, w * .8, col); bar(P, x0, y1, x1, y0, w * .8, col); bar(P, xm, y0, xm, y1, w * .55, col); shape(P, g => g.arc(xm, ym, w * 1.9, 0, TAU), col); shape(P, g => g.arc(xm, ym, w * .9, 0, TAU), '#f2c95c', GOLD); }
};

const legPaint = i => P => {
  const [, , , accent, tint] = LEGS[i], iron = '#7e2c20', s = P.W / 4, n = 4, foot = .26, h = (P.H - foot - .18) / n;
  box(P, 0, 0, P.W, P.H, tint); shade(P, 0, 0, P.W, P.H, mix(tint, '#ffffff', .18), mix(tint, '#5a2030', .22));
  for (let q = 0; q <= 4; q++) { const cx = q * s, f = (q + 4) % 4, x0 = cx - s / 2 + .1, x1 = cx + s / 2 - .1;
    for (let j = 0; j < n; j++) { const y = foot + j * h; lattice(P, x0, x1, y, y + h, iron, i, .062); bar(P, x0, y, x1, y, .07, iron); }
    for (const x of [x0, x1]) { bar(P, x, 0, x, P.H, .13, iron); for (let y = .36; y < P.H; y += .2) rivet(P, x, y, .022); }
    // every face has its own medal or banner
    const crest = ['flower', 'star', 'sun', 'crown', 'heart', 'moon', 'waves', 'dot'];
    if (f === 0) { banner(P, cx, P.H * .34, .52, P.H * .42, accent, crest[i * 2]); }
    else if (f === (LEGS[i][0] > 0 ? 1 : 3)) { disc(P, cx, P.H * .62, .29, accent, crest[i * 2 + 1]); disc(P, cx, P.H * .3, .15, '#fff0cf', 'dot', accent); }
    else if (f === 2) { disc(P, cx, P.H * .42, .25, '#fff0cf', crest[(i * 2 + 3) % 8], accent); for (const o of [-.2, .2]) disc(P, cx + o, P.H * .73, .11, accent, crest[(i + 5) % 8]); }
    else { for (let k = 0; k < 3; k++) disc(P, cx, P.H * (.27 + k * .23), .13, k % 2 ? '#fff0cf' : accent, crest[(i + k * 3) % 8], k % 2 ? accent : '#f6d272'); }
  }
  box(P, 0, 0, P.W, foot, mix(accent, '#ffffff', .12)); box(P, 0, foot - .07, P.W, .07, '#f2c95c', GOLD); each(P, 20, (x, k) => mark(P, x, .1, .075, ['flower', 'star', 'sun', 'heart'][i], '#fff0cf', null), 0);
  box(P, 0, P.H - .2, P.W, .2, '#5e2016'); each(P, 24, x => { shape(P, g => g.arc(x, P.H - .11, .055, 0, TAU), '#ffd98a', GLOW); });
};

// the great arches: the bottom edge of this wall rises into an arch, so stripes near v = 0 curve with it
const archPaint = P => {
  const s = P.W / 4, iron = '#96391d', sky = ['#eeae86', '#8ab6da', '#bc98cc', '#9cc598'], acc = ['#8d2440', '#1f4f8c', '#5d3580', '#1f6b48'];
  box(P, 0, 0, P.W, P.H, sky[0]);
  for (let q = 0; q <= 4; q++) { const cx = q * s, f = q % 4; box(P, cx - s / 2, 0, s, P.H, sky[f]);
    const n = 9, w = s / n; for (let k = 0; k < n; k++) { const x = cx - s / 2 + k * w; bar(P, x, .5, x, P.H - .3, .05, iron); lattice(P, x, x + w, .52, 1.02, iron, f === 2 ? 2 : 0, .032); shape(P, g => { g.arc(x + w / 2, 1.22, w * .4, 0, TAU); g.arc(x + w / 2, 1.22, w * .27, 0, TAU, true); }, iron); }
    disc(P, cx, P.H - .7, .34, acc[f], ['sun', 'crown', 'flower', 'star'][f]); for (const o of [-1, 1]) disc(P, cx + o * .72, P.H - .62, .17, f % 2 ? '#fff0cf' : acc[f], ['waves', 'heart', 'moon', 'dot'][f], f % 2 ? acc[f] : '#f6d272');
    box(P, cx - s / 2, 0, s, .46, iron); box(P, cx - s / 2, 0, s, .08, '#f2c95c', GOLD); box(P, cx - s / 2, .4, s, .07, '#f2c95c', GOLD);
    for (let k = 0; k < 14; k++) { const x = cx - s / 2 + (k + .5) * s / 14; if (f === 0) shape(P, g => g.arc(x, .24, .085, 0, TAU), '#ffe2a0', GLOW); else if (f === 1) mark(P, x, .23, .11, 'star', '#f6d272'); else if (f === 2) { lattice(P, x - s / 28, x + s / 28, .08, .4, '#e3a05a', 0, .03); } else mark(P, x, .23, .11, 'flower', k % 2 ? '#f6d272' : '#fff0cf'); }
    bar(P, cx - s / 2, .06, cx - s / 2, P.H, .14, iron); }
  box(P, 0, P.H - .28, P.W, .28, '#6c2415'); each(P, 72, (x, i) => box(P, x - .035, P.H - .2, .07, .11, i % 6 === 0 ? '#fff0cf' : '#f2c95c', GOLD));
};

// the first floor: an arcade of cafes, each side with its own awnings
const floorPaint = P => {
  const s = P.W / 4, A = [['#c23b3b', '#f8ecd2'], ['#2e6bb0', '#f8ecd2'], ['#2f8a58', '#f3cf55'], ['#7b4aa0', '#f4b6c8']];
  box(P, 0, 0, P.W, P.H, '#a9481f');
  const at = [0, .1, .2, .25, .7, .76, .86], y = k => at[k] / .86 * (P.H - .43);
  for (let q = 0; q <= 4; q++) { const cx = q * s, f = q % 4, [a, b] = A[f], x0 = cx - s / 2;
    box(P, x0, 0, s, y(3), '#8c3418'); for (let k = 0; k < 9; k++) { const x = x0 + (k + .5) * s / 9; mark(P, x, y(1) + .02, .09, ['dot', 'star', 'flower', 'sun'][f], '#f6d272'); }
    const top = y(4), bot = y(3), n = 6, w = s / n; box(P, x0, bot, s, top - bot, '#f0c682');
    for (let k = 0; k < n; k++) { const x = x0 + (k + .5) * w; shape(P, g => { g.moveTo(x - w * .36, bot); g.lineTo(x - w * .36, top - w * .42); g.arc(x, top - w * .42, w * .36, Math.PI, 0, true); g.lineTo(x + w * .36, bot); }, '#4a2016', GLOW); shape(P, g => g.rect(x - w * .28, bot, w * .56, (top - bot) * .34), mix(a, '#ffffff', .25)); box2t(P, x - .014, bot, .028, top - bot - .06, '#f0c682'); box2t(P, x0 + k * w - .03, bot, .06, top - bot, '#7a2c14'); }
    box(P, x0, top, s, y(6) - top, '#7a2c14'); box(P, x0, y(5), s, .08, '#f2c95c', GOLD);
    const r0 = y(6); for (let k = 0; k < 12; k++) { const x = x0 + k * s / 12, c = k % 2 ? a : b; box(P, x, r0, s / 12, P.H - r0, c); shape(P, g => g.arc(x + s / 24, r0 + .03, s / 24, Math.PI, 0), c); }
    box(P, x0, P.H - .1, s, .1, '#f2c95c', GOLD);
    for (let k = 0; k < 11; k++) { const x = x0 + (k + .5) * s / 11, yy = y(4) + .04 - Math.sin(((k % 5.5) / 5.5) * Math.PI) * .09; shape(P, g => { g.moveTo(x - .09, yy + .07); g.lineTo(x + .09, yy + .07); g.lineTo(x, yy - .09); }, ['#2b5fb4', '#ffffff', '#d13c4a'][k % 3]); }
    box(P, cx - .5, y(5) - .1, 1.0, .22, '#fff0cf'); for (let k = -2; k <= 2; k++) mark(P, cx + k * .19, y(5) + .01, .075, ['crown', 'waves', 'flower', 'moon'][f], a, null);
    box(P, x0 - .05, 0, .1, P.H, '#f2c95c', GOLD); }
};

// second stage and the tall spire: girders against a different evening sky on each side
const skies = ['#e8a180', '#80afd8', '#b291cc', '#94c094'];
const stagePaint = P => {
  const s = P.W / 4, iron = '#a5481f';
  box(P, 0, 0, P.W, P.H, skies[0]);
  for (let q = 0; q <= 4; q++) { const cx = q * s, f = q % 4, x0 = cx - s / 2 + .12, x1 = cx + s / 2 - .12; box(P, cx - s / 2, 0, s, P.H, skies[f]);
    lattice(P, x0, cx, 0, P.H * .42, iron, 0, .05); lattice(P, cx, x1, 0, P.H * .42, iron, 0, .05);
    for (let j = 0; j < 3; j++) lattice(P, x0, x1, P.H * (.42 + j * .19), P.H * (.61 + j * .19), iron, f, .055), bar(P, x0, P.H * (.42 + j * .19), x1, P.H * (.42 + j * .19), .07, iron);
    shape(P, g => { g.moveTo(x0, 0); g.lineTo(x0, P.H * .42); g.lineTo(x1, P.H * .42); g.lineTo(x1, 0); g.lineTo(x1 - .1, 0); g.quadraticCurveTo(cx, P.H * .75, x0 + .1, 0); }, iron);
    for (let k = -4; k <= 4; k++) rivet(P, cx + k * s * .09, P.H * .42 - .06, .028);
    disc(P, cx, P.H * .66, .27, ['#8d2440', '#1f4f8c', '#5d3580', '#1f6b48'][f], ['heart', 'waves', 'moon', 'flower'][f]);
    for (const x of [x0 - .04, x1 + .04]) { bar(P, x, 0, x, P.H, .14, iron); for (let y = .2; y < P.H; y += .22) rivet(P, x, y, .022); } }
  box(P, 0, P.H - .14, P.W, .14, '#f2c95c', GOLD);
};
const platform2Paint = P => {
  const s = P.W / 4; box(P, 0, 0, P.W, P.H, '#b25a22'); const b = P.H * .24, t = P.H * .72;
  for (let q = 0; q <= 4; q++) { const cx = q * s, f = q % 4, x0 = cx - s / 2, a = ['#c23b3b', '#2e6bb0', '#7b4aa0', '#2f8a58'][f]; box(P, x0, b, s, t - b, '#f6d79a'); for (let k = 0; k < 5; k++) { const x = x0 + (k + .5) * s / 5; shape(P, g => { g.moveTo(x - .11, b); g.lineTo(x - .11, t - .13); g.arc(x, t - .13, .11, Math.PI, 0, true); g.lineTo(x + .11, b); }, '#4a2016', GLOW); if (k % 2 === f % 2) shape(P, g => g.arc(x, b + .1, .07, 0, TAU), a); }
    box(P, x0, 0, s, b - .03, a); for (let k = 0; k < 8; k++) mark(P, x0 + (k + .5) * s / 8, b * .46, .06, ['star', 'flower', 'dot', 'heart'][f], '#fff0cf', null);
    for (let k = 0; k < 10; k++) box(P, x0 + k * s / 10, t, s / 10, P.H - t, k % 2 ? a : '#f8ecd2'); box(P, x0 - .04, 0, .08, P.H, '#f2c95c', GOLD); }
  box(P, 0, b - .05, P.W, .06, '#f2c95c', GOLD); box(P, 0, t, P.W, .06, '#f2c95c', GOLD);
};
const spirePaint = P => {
  const s = P.W / 4, n = 7;
  box(P, 0, 0, P.W, P.H, skies[0]);
  for (let q = 0; q <= 4; q++) { const cx = q * s, f = q % 4, x0 = cx - s / 2 + .14, x1 = cx + s / 2 - .14; box(P, cx - s / 2, 0, s, P.H, skies[(f + 2) % 4]); shade(P, cx - s / 2, 0, s, P.H, '#ffffff00', '#fff0c044');
    for (let j = 0; j < n; j++) { const y = j * P.H / n, col = mix('#bb6024', '#dc9a2c', j / (n - 1)); lattice(P, x0, x1, y, y + P.H / n, col, (f + j) % 4 === 2 ? 2 : 0, .05); bar(P, x0, y, x1, y, .075, col); for (const x of [x0 - .05, x1 + .05]) { bar(P, x, y, x, y + P.H / n, .15, col); rivet(P, x, y + .1); rivet(P, x, y + .35); } } }
  for (const o of [0, P.W]) { // front: the year of the Fair and a tricolor
    box(P, o - .46, P.H * .3, .92, .3, '#fff0cf'); P.c.save(); P.c.translate(o, P.H * .3 + .15); P.c.scale(1, -1); P.c.fillStyle = '#7a2414'; P.c.font = '700 0.26px Georgia, serif'; P.c.textAlign = 'center'; P.c.textBaseline = 'middle'; P.c.fillText('1889', 0, .01); P.c.restore();
    ['#2b5fb4', '#f8f4ea', '#d13c4a'].forEach((c, k) => box(P, o - .33 + k * .22, P.H * .62, .22, .55, c)); disc(P, o, P.H * .85, .22, '#8d2440', 'sun'); disc(P, o, P.H * .12, .24, '#1f4f8c', 'star'); }
  { const x = s; const by = P.H * .56; for (let k = 0; k < 6; k++) shape(P, g => g.ellipse(x, by, .38 - k * .065, .46, 0, 0, TAU), k % 2 ? '#f8ecd2' : '#d13c4a'); for (const d of [-1, 1]) bar(P, x + d * .24, by - .34, x + d * .09, by - .62, .016, '#5a3018'); box(P, x - .12, by - .76, .24, .15, '#8a5a2a'); disc(P, x, P.H * .2, .2, '#5d3580', 'moon'); disc(P, x, P.H * .83, .18, '#1f6b48', 'flower'); }
  { const x = 2 * s; for (let k = 0; k < 5; k++) disc(P, x + (k % 2 ? .2 : -.2), P.H * (.12 + k * .18), .17, ['#8d2440', '#1f4f8c', '#5d3580', '#1f6b48', '#b25a22'][k], 'star', '#fff0cf'); }
  { const x = 3 * s; banner(P, x, P.H * .58, .66, 1.3, '#1f6b48', 'crown'); banner(P, x, P.H * .22, .66, 1.0, '#7b4aa0', 'flower'); disc(P, x, P.H * .1, .18, '#c23b3b', 'heart'); }
  box(P, 0, 0, P.W, .12, '#f2c95c', GOLD);
};
const roomPaint = P => {
  const s = P.W / 4; box(P, 0, 0, P.W, P.H, '#d99a2e'); const b = P.H * .34, t = P.H * .76;
  for (let q = 0; q <= 4; q++) { const cx = q * s, f = q % 4, a = ['#c23b3b', '#2e6bb0', '#2f8a58', '#7b4aa0'][f]; box(P, cx - s / 2, 0, s, b - .1, mix(a, '#ffffff', .1)); mark(P, cx, (b - .1) / 2, .13, ['sun', 'star', 'heart', 'moon'][f], '#fff0cf', null); box(P, cx - s / 2, b, s, t - b, '#f8dfa0'); for (const k of [-1, 0, 1]) { const x = cx + k * s * .27; shape(P, g => { g.moveTo(x - .1, b); g.lineTo(x - .1, t - .11); g.arc(x, t - .11, .1, Math.PI, 0, true); g.lineTo(x + .1, b); }, '#5a2a12', GLOW); } for (let k = 0; k < 6; k++) box(P, cx - s / 2 + k * s / 6, t + .04, s / 6, P.H - t, k % 2 ? a : '#fff0cf'); box(P, cx - s / 2 - .03, 0, .06, P.H, '#f2c95c', GOLD); }
  box(P, 0, b - .1, P.W, .1, '#f2c95c', GOLD);
};
const capPaint = P => { box(P, 0, 0, P.W, P.H, '#f0bc45'); each(P, 8, (x, i) => { box(P, x - P.W / 16, 0, P.W / 8, P.H, ['#f2c04a', '#e3a233'][i % 2]); box(P, x - P.W / 16, 0, .035, P.H, '#fff0b8', GOLD); }); each(P, 4, (x, i) => { shape(P, g => g.arc(x, .2, .12, 0, TAU), '#fff0c0', GLOW); mark(P, x, P.H * .62, .1, ['star', 'flower', 'sun', 'heart'][i], ['#c23b3b', '#2e6bb0', '#2f8a58', '#7b4aa0'][i], null); }, 0); box(P, 0, 0, P.W, .07, '#a8641c'); };

const arches = (t, s) => { const q = (((t + .125) % .25) + .25) % .25 / .125 - 1, a = 1 - (q / .74) ** 2; return a > 0 ? 1.3 * Math.sqrt(a) * (1 - s) : 0; };
const sq = rect(1, 1, .05), bend = (sx, sz) => (x, y, z) => { const d = 1.9 * (Math.exp(-.3 * (y - .2)) - 1); return [x + sx * d, y, z + sz * d]; };
const flag = (G, x, y, z, h, w, cols) => { const m = gold(); G.add(put(new THREE.CylinderGeometry(.022, .03, h, 8), m, x, y + h / 2, z), put(new THREE.SphereGeometry(.06, 12, 10), m, x, y + h + .03, z)); cols.forEach((c, i) => { const g = new THREE.PlaneGeometry(w, w * 1.7, 6, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const u = i * w + w / 2 + p.getX(k); p.setXYZ(k, u, p.getY(k) - u * .07, Math.sin(u * 7) * .07 * (.3 + u)); } g.computeVertexNormals(); const a = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: .7, side: THREE.DoubleSide })); a.position.set(x + .03, y + h - w * .9, z); a.castShadow = true; G.add(a); }); };

export default {
  id: 'eiffel-tower', name: 'The Eiffel Tower', where: 'Paris, the World’s Fair of 1889', wide: 10.2, tall: 12.9, base: 5.2, open: { wide: 12.4, tall: 14.8 }, sizes: [60, 100, 170], level: 'Medium', cover: { bg: '#c9a2c4', yaw: .46, pitch: -.14, zoom: 1.0, y: .47 },
  groups: [...LEGS.map(l => l[2]), 'The great arches', 'The first floor', 'The second floor', 'The tall spire', 'The top room'],
  spread: g => g < 4 ? [LEGS[g][0] * 1.45, 0, LEGS[g][1] * 1.45] : [0, [.25, .75, 1.2, 1.6, 2.0][g - 4], 0], order: g => g,
  parts: [
    ...LEGS.map(([sx, sz], i) => ({ group: i, cross: sq, prof: [[.64, .64, .2], [.54, .54, 1.1], [.45, .45, 2.45]], at: [sx * 1.9, sz * 1.9], warp: bend(sx, sz), minC: 4, minR: 2, turn: .125, paint: legPaint(i) })),
    { group: 4, cross: sq, prof: [[1.47, 1.47, .5], [1.44, 1.44, 2.4]], lift: arches, minC: 8, minR: 1, paint: archPaint },
    { group: 5, cross: sq, prof: [[1.56, 1.56, 2.34], [1.8, 1.8, 2.48], [1.8, 1.8, 2.58], [1.68, 1.68, 2.6], [1.68, 1.68, 3.06], [1.78, 1.78, 3.08], [1.78, 1.78, 3.18], [1.3, 1.3, 3.34]], minC: 8, minR: 1, tip: [0, 3.2, 0], paint: floorPaint },
    { group: 6, cross: sq, prof: [[1.24, 1.24, 3.2], [1.0, 1.0, 3.85], [.84, .84, 4.45], [.77, .77, 4.98]], smooth: true, minC: 4, minR: 1, turn: .125, paint: stagePaint },
    { group: 6, cross: sq, prof: [[.8, .8, 4.95], [1.08, 1.08, 5.08], [1.08, 1.08, 5.18], [.98, .98, 5.2], [.98, .98, 5.56], [1.04, 1.04, 5.58], [1.04, 1.04, 5.66], [.66, .66, 5.82]], minC: 4, minR: 1, turn: .125, tip: [0, 5.66, 0], paint: platform2Paint },
    { group: 7, cross: sq, prof: [[.7, .7, 5.76], [.55, .55, 6.9], [.45, .45, 8.4], [.4, .4, 10.1]], smooth: true, minC: 4, minR: 2, turn: .125, paint: spirePaint },
    { group: 8, cross: sq, prof: [[.4, .4, 10.05], [.62, .62, 10.26], [.62, .62, 10.34], [.55, .55, 10.36], [.55, .55, 10.82], [.62, .62, 10.84], [.62, .62, 10.92], [.36, .36, 10.98]], minC: 4, minR: 1, turn: .125, paint: roomPaint },
    { group: 8, cross: round, prof: [[.36, 10.95], [.37, 11.12], [.31, 11.35], [.18, 11.52], [.06, 11.6]], smooth: true, minC: 3, minR: 1, dome: true, tip: [0, 11.56, 0], paint: capPaint }],
  decor() {
    const G = new THREE.Group(), stone = plain(0xd9c6a4, .9), path = plain(0xdcc093, .95);
    G.add(put(new THREE.CylinderGeometry(5.0, 5.1, .12, 64), plain(0x6f9a50, .95), 0, 0, 0));
    for (const [w, d] of [[1.15, 9.8], [9.8, 1.15]]) G.add(put(new THREE.BoxGeometry(w, .03, d), path, 0, .065, 0));
    const ring = put(new THREE.RingGeometry(3.7, 4.25, 72), path, 0, .083, 0); ring.rotation.x = -Math.PI / 2; ring.castShadow = false; G.add(ring, put(new THREE.CylinderGeometry(1.0, 1.0, .06, 40), path, 0, .09, 0));
    // a little fountain under the arches
    G.add(put(new THREE.CylinderGeometry(.62, .68, .18, 32), stone, 0, .16, 0)); const water = put(new THREE.CylinderGeometry(.54, .54, .04, 32), new THREE.MeshStandardMaterial({ color: 0x4aa8c4, roughness: .15, metalness: .2 }), 0, .25, 0); G.add(water, put(new THREE.CylinderGeometry(.07, .11, .42, 12), stone, 0, .42, 0), put(new THREE.CylinderGeometry(.24, .1, .1, 24), stone, 0, .66, 0), put(new THREE.SphereGeometry(.07, 12, 10), new THREE.MeshStandardMaterial({ color: 0xbfe8f4, roughness: .2 }), 0, .76, 0));
    // stone footings and tulip beds go with their leg
    LEGS.forEach(([sx, sz, , , , bloom], i) => { const add = m => { m.userData.g = i; G.add(m); }; const x = sx * 1.9, z = sz * 1.9;
      add(put(new THREE.BoxGeometry(1.52, .14, 1.52), plain(0xbfa888, .9), x, .1, z)); add(put(new THREE.BoxGeometry(1.36, .12, 1.36), stone, x, .2, z));
      const soil = plain(0x6b4a30, .95), leaf = plain(0x3f8a3f, .9), petal = plain(bloom, .6), pale = plain(0xfff0d0, .6);
      for (const [ox, oz, w, d] of [[sx * .97, 0, .34, 1.4], [0, sz * .97, 1.4, .34]]) { add(put(new THREE.BoxGeometry(w, .1, d), soil, x + ox, .1, z + oz)); for (let k = 0; k < 9; k++) for (const j of [-1, 1]) { const u = (k - 4) * .15, v = j * .08, px = x + ox + (w > d ? u : v), pz = z + oz + (w > d ? v : u); add(put(new THREE.ConeGeometry(.05, .12, 6), leaf, px, .19, pz)); add(put(new THREE.SphereGeometry(.052, 8, 6), (k + (j > 0 ? 1 : 0)) % 4 ? petal : pale, px, .28, pz)); } } });
    for (const [x, z] of [[-.75, 3.2], [.75, 3.2], [-3.2, .75], [3.2, .75], [3.2, -.75], [-3.2, -.75], [-.75, -3.0], [.75, -3.0]]) lampPost(G, x, z, .05, .8);
    for (let k = 0; k < 16; k++) { const a = (k + .5) * TAU / 16; if (k % 4 === 1 || k % 4 === 2) continue; tree(G, Math.sin(a) * 4.65, Math.cos(a) * 4.65, .03, .62 + (k % 3) * .08, [0x4c8a46, 0x5f9a48, 0x3f7a44][k % 3], 0x5a4030, k === 8); }
    // a carousel behind the tower
    const C = new THREE.Group(); C.position.set(0, .06, -4.2); C.add(put(new THREE.CylinderGeometry(.66, .7, .14, 24), plain(0xc23b3b, .7), 0, .08, 0)); for (let k = 0; k < 8; k++) { const a = k * TAU / 8, x = Math.sin(a) * .5, z = Math.cos(a) * .5; C.add(put(new THREE.CylinderGeometry(.016, .016, .7, 6), gold(), x, .5, z), put(new THREE.SphereGeometry(.09, 10, 8), plain([0xffffff, 0x2e6bb0, 0xf2c14f, 0x7b4aa0][k % 4], .5), x, .34 + (k % 2) * .1, z)); const c = put(new THREE.ConeGeometry(.82, .42, 2, 1, false, a, TAU / 8), plain(k % 2 ? 0xc23b3b : 0xfff0d0, .7), 0, 1.06, 0); C.add(c); } C.add(put(new THREE.CylinderGeometry(.1, .1, .8, 10), plain(0xf2c14f, .5), 0, .5, 0), put(new THREE.SphereGeometry(.08, 10, 8), gold(), 0, 1.32, 0)); G.add(C);
    // a poster column and a kiosk by the path
    for (const [x, z, c] of [[1.3, 4.25, 0x2f6b4a], [-4.2, -1.3, 0x2f4f7a]]) { G.add(put(new THREE.CylinderGeometry(.2, .2, .7, 16), plain(0xf2d9a0, .8), x, .42, z), put(new THREE.CylinderGeometry(.23, .23, .08, 16), plain(c, .6), x, .8, z), put(new THREE.ConeGeometry(.25, .22, 16), plain(c, .6), x, .95, z), put(new THREE.BoxGeometry(.16, .3, .03), plain(0xc23b3b, .8), x, .45, z + .2)); }
    return G;
  },
  topper: (s, g) => {
    const G = new THREE.Group(), tri = ['#2b5fb4', '#f8f4ea', '#d13c4a'];
    if (g === 8) flag(G, 0, 0, 0, 1.25, .2, tri);
    else if (g === 5) [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([x, z], i) => flag(G, x * 1.64, 0, z * 1.64, .62, .13, [['#c23b3b', '#f8ecd2'], ['#2e6bb0', '#f8ecd2'], ['#2f8a58', '#f3cf55'], ['#7b4aa0', '#f4b6c8']][i]));
    else for (const [x, z] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) { const m = gold(); G.add(put(new THREE.CylinderGeometry(.02, .03, .3, 8), m, x * .94, .14, z * .94), put(new THREE.SphereGeometry(.085, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffe3a0, emissive: 0xffb84a, emissiveIntensity: .9 }), x * .94, .34, z * .94), put(new THREE.ConeGeometry(.07, .1, 8), m, x * .94, .45, z * .94)); }
    return G;
  },
  night: 'magic'
};
