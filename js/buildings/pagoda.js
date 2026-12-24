import * as THREE from 'three';
import { box, box2, box2t, each, GLOW, GOLD, gold, lampPost, lump, mark, mix, plain, put, rect, shade, shape, stones, TAU, tree } from '../paint.js';

// ---- a five-story pagoda ---------------------------------------------------
// Every floor has its own roof color. The floors float apart while you build, then drop into place one after another.
const floors = [
  { name: 'The indigo roof', a: 1.95, h: 1.12, over: 0.8, rise: .82, roof: ['#2c3f8f', '#3a50a8', '#24357a'], pic: ['sun', 'waves', 'moon', 'flower'] },
  { name: 'The teal roof', a: 1.66, h: 1.06, over: 0.7, rise: .78, roof: ['#14727a', '#1d8a90', '#0f5f68'], pic: ['flower', 'star', 'waves', 'sun'] },
  { name: 'The green roof', a: 1.4, h: 1.03, over: 0.62, rise: .74, roof: ['#2f8a4c', '#3fa05c', '#24743e'], pic: ['moon', 'heart', 'sun', 'waves'] },
  { name: 'The plum roof', a: 1.16, h: 1.0, over: 0.55, rise: .7, roof: ['#7a2f78', '#91408c', '#672566'], pic: ['waves', 'flower', 'star', 'moon'] },
  { name: 'The golden roof', a: .94, h: 0.98, over: 0.54, rise: 1.05, roof: ['#d99a2b', '#eab04a', '#c0831d'], pic: ['star', 'sun', 'heart', 'waves'] }];
const BASE = .8; let y0 = BASE; for (const f of floors) { f.y = y0; f.eave = y0 + f.h - .1; y0 = f.eave + .12 + f.rise; }
const side = i => ['#c8372a', '#d2602c', '#b52b3b', '#c74a2a'][i];
const wall = (f, n) => P => {
  const s = P.W / 4; box(P, 0, 0, P.W, P.H, '#f4ead6');
  for (let q = 0; q <= 4; q++) { const k = q % 4, cx = q * s, w = s / 5; for (let j = -2; j <= 2; j++) { if (j % 2 === 0 || n > 2 && j) continue; }
    if (k === 0) { box(P, cx - .36, 0, .72, P.H * .84, '#6d2a1c'); for (const o of [-.33, .02]) { box(P, cx + o, .04, .31, P.H * .76, '#8d3a26'); for (let y = P.H * .34; y < P.H * .74; y += .09) box(P, cx + o + .03, y, .25, .06, '#ffe09a', GLOW); shape(P, g => g.arc(cx + (o < 0 ? -.06 : .06), P.H * .28, .03, 0, TAU), '#f2c95c', GOLD); } }
    else { box(P, cx - .3, P.H * .24, .6, P.H * .5, '#2f7a56'); box(P, cx - .26, P.H * .28, .52, P.H * .42, '#ffe09a', GLOW); for (let j = -2; j <= 2; j++) box2(P, cx + j * .1 - .02, P.H * .28, .04, P.H * .42, '#2f7a56'); if (k === 2) box2(P, cx - .26, P.H * .47, .52, .04, '#2f7a56'); }
    for (const o of [-1, 1]) if (n < 4) mark(P, cx + o * s * .29, P.H * .46, Math.min(.17, s * .1), f.pic[k], side(k), null);
    for (const o of [-.5, -.2, .2, .5]) box(P, cx + o * s - .065, 0, .13, P.H, o % .5 ? '#c8372a' : '#a82a20'); }
  box(P, 0, 0, P.W, .1, '#a82a20'); box(P, 0, P.H * .84, P.W, .1, '#c8372a'); each(P, 28 - n * 2, (x, i) => box(P, x - .05, P.H * .84 + .1, .1, P.H, i % 2 ? '#e6b23f' : '#2f7a56', i % 2 ? GOLD : '#000')); box2t(P, 0, .1, P.W, .02, '#0004');
};
const roof = (f, n) => P => {
  const s = P.W / 4; box(P, 0, 0, P.W, P.H, f.roof[2]); const m = Math.round(P.W / .19), w = P.W / m; for (let i = 0; i < m; i++) { const x = i * w; for (let y = .16, j = 0; y < P.H; y += .2, j++) { box(P, x + .012, y, w - .024, .188, f.roof[Math.floor(P.R() * 3)]); box2t(P, x + .012, y, w - .024, .03, '#0003'); } box2t(P, x - .016, .1, .032, P.H, mix(f.roof[0], '#000000', .45)); box2t(P, x + w * .4, .1, .03, P.H, '#ffffff26'); }
  for (let q = 0; q <= 4; q++) { const cx = q * s, r = .19 - n * .012; box(P, cx + s / 2 - .11, 0, .22, P.H, mix(f.roof[1], '#ffffff', .12)); box(P, cx + s / 2 - .025, 0, .05, P.H, '#f2c95c', GOLD); if (q === 4) box(P, -s / 2 + s - .11 - s / 2, 0, 0, 0, '#000'); shape(P, g => g.arc(cx, P.H * .3, r * 1.35, 0, TAU), mix(f.roof[0], '#000000', .35)); mark(P, cx, P.H * .3, r, f.pic[(q + 1) % 4]); }
  box(P, 0, 0, P.W, .13, '#f2c95c', GOLD); each(P, m, x => shape(P, g => g.arc(x, .065, .045, 0, TAU), '#a8741c', GOLD));
};
export default {
  id: 'pagoda', name: 'The five-roof pagoda', where: 'A mountain temple in Japan, at blossom time', wide: 7.6, tall: 14.8, base: 5.0, open: { wide: 7.8, tall: 19 }, sizes: [48, 88, 150], level: 'Medium', cover: { bg: '#e7a7ae', yaw: .55, pitch: -.12, zoom: .98, y: .48 },
  groups: ['The stone terrace', ...floors.map(f => f.name)], spread: g => [0, g ? g * .95 - .1 : 0, 0], order: g => g,
  parts: [
    { group: 0, cross: rect(2.9, 2.9, .08), prof: [[1.04, 1.04, 0], [1.04, 1.04, .16], [1, 1, .18], [1, 1, .66], [1.03, 1.03, .68], [1.03, 1.03, BASE]], minC: 8, minR: 1, paint(P) {
      stones(P, 0, P.H, ['#9aa09b', '#878e8a', '#aab0a9', '#7c8480'], .62, .2); const s = P.W / 4; for (const o of [0, P.W]) for (let j = 0; j < 5; j++) box(P, o - .75 + j * .03, j * P.H / 5, 1.5 - j * .06, P.H / 5 - .02, j % 2 ? '#d8d2c4' : '#c9c2b2'); ['flower', 'waves', 'star'].forEach((k, i) => { const cx = (i + 1) * s; box(P, cx - .55, .2, 1.1, .44, '#5f6864'); mark(P, cx, .42, .2, k, '#e9dfc8', null); for (const x of [-.4, .4]) mark(P, cx + x, .42, .09, 'dot', '#c8372a', null); }); for (let k = 0; k < 90; k++) { const x = P.R() * P.W; shape(P, g => g.arc(x, P.R() * .3, .05, 0, TAU), ['#6f8f4a', '#5c7c3f'][k % 2]); } } },
    ...floors.flatMap((f, i) => { const next = floors[i + 1]?.a || .16, o = f.a + f.over, top = f.eave + .12 + f.rise, c = t => Math.abs((t * 4 + .5) % 1 - .5) * 2; return [
      { group: i + 1, cross: rect(1, 1, .04), prof: [[f.a, f.a, f.y], [f.a, f.a, f.y + f.h]], minC: 4, minR: 1, turn: .125, paint: wall(f, i) },
      { group: i + 1, cross: rect(1, 1, .03), prof: [[o, o, f.eave], [o, o, f.eave + .12], [f.a + f.over * .5, f.a + f.over * .5, f.eave + .12 + f.rise * .3], [next + .06, next + .06, f.eave + .12 + f.rise * .84], [next, next, top]], minC: 4, minR: 1, turn: .125, lift: (t, s) => .4 * c(t) ** 4 * Math.max(0, 1 - s * 1.6) ** 1.4 * (1 - i * .08), paint: roof(f, i), tip: i === 4 ? [0, top - .06, 0] : undefined, size: 1 }]; })],
  decor() {
    const G = new THREE.Group(); G.add(put(new THREE.CylinderGeometry(4.8, 4.88, .1, 56), plain(0x6f9a58, .95), 0, 0, 0)); for (const [x, z, r] of [[-3.8, 1.85, .75], [3.85, -1.05, .85], [-2.8, -3.3, .75]]) G.add(lump(r, .16, r, 0x7aa762, r, x, .02, z)); const pave = put(new THREE.CylinderGeometry(4.15, 4.2, .1, 40), plain(0xc7bda6, .95), 0, .03, 0); G.add(pave);
    G.add(put(new THREE.BoxGeometry(5.86, .06, 5.86), plain(0xb9b2a2, .95), 0, BASE - .05, 0)); for (const [i, f] of floors.entries()) { const u = put(new THREE.BoxGeometry((f.a + f.over) * 2 - .14, .09, (f.a + f.over) * 2 - .14), plain(0x7d2a1e, .8), 0, f.eave + .05, 0); u.userData.g = i + 1; G.add(u); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const b = put(new THREE.CylinderGeometry(.035, .075, .16, 10), gold(), x * (f.a + f.over - .12), f.eave - .02 + .3 * (1 - i * .08), z * (f.a + f.over - .12)); b.userData.g = i + 1; G.add(b); } }
    for (let j = 0; j < 5; j++) G.add(put(new THREE.BoxGeometry(1.4, .05, .26), plain([0xe0d9ca, 0xd0c8b6][j % 2], .95), 0, .09, 3.3 + j * .3));
    for (const [x, z, s, c] of [[-3.95, 1.9, 1.35, 0xf3b3c4], [4.05, -1.1, 1.4, 0xf7c6d2], [-2.8, -3.5, 1.2, 0xefa3b8], [4.35, 1.9, .85, 0xf3b3c4], [-3.9, -1.2, .9, 0x7fae5c]]) tree(G, x, z, .12, s, c, 0x4a3328);
    for (const x of [-1.75, 1.75]) { const st = plain(0xa9a69c, .95); G.add(put(new THREE.CylinderGeometry(.09, .16, .5, 8), st, x, .35, 4.25), put(new THREE.BoxGeometry(.3, .24, .3), new THREE.MeshStandardMaterial({ color: 0xffe3a0, emissive: 0xffb84a, emissiveIntensity: .7 }), x, .72, 4.25), put(new THREE.ConeGeometry(.34, .2, 4, 1, false, Math.PI / 4), st, x, .94, 4.25)); } return G;
  },
  topper: s => { const G = new THREE.Group(), m = gold(); G.add(put(new THREE.BoxGeometry(.34 * s, .2 * s, .34 * s), m, 0, .06 * s, 0), put(new THREE.CylinderGeometry(.035 * s, .06 * s, 2.3 * s, 10), m, 0, 1.2 * s, 0)); for (let i = 0; i < 8; i++) { const t = put(new THREE.TorusGeometry((.24 - i * .017) * s, .032 * s, 8, 26), m, 0, (.42 + i * .17) * s, 0); t.rotation.x = Math.PI / 2; G.add(t); } G.add(put(new THREE.SphereGeometry(.09 * s, 14, 10), m, 0, 2.36 * s, 0), put(new THREE.ConeGeometry(.07 * s, .22 * s, 12), m, 0, 2.5 * s, 0)); return G; }, night: 'petals'
};
