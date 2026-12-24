import * as THREE from 'three';
import { arch, box, box2, brick, cornice, cross, dentil, diamonds, each, facets, gables, GLOW, GOLD, onion, plain, put, scales, shape, stripes, studs, swirl, TAU, up, wave, win, zigzag, round, poly } from '../paint.js';

// ---- St. Basil's Cathedral ------------------------------------------------
const big = 3.5, towers = [
  { name: 'The blue swirl', a: 0, R: 1.42, r: 1.12, top: 6.0, n: 8, paint: swirl(12, .5, ['#2b5fb4', '#f6f1e4'], '#e9b64e'), bump: wave(12, .5, .055), trim: ['#2b5fb4', '#c83b2b'] },
  { name: 'The green zigzag', a: 1, R: 1.08, r: .82, top: 4.7, n: 8, paint: zigzag(7, 6, ['#1f7a4d', '#f3cf55', '#1f7a4d', '#f6f1e4']), trim: ['#1f7a4d', '#e6b23f'] },
  { name: 'The ruby facets', a: 2, R: 1.42, r: 1.12, top: 6.0, n: 8, paint: facets(9, 5, ['#6e1420', '#c5283a', '#2c8a5a']), bump: studs(9, 5, .07), trim: ['#c5283a', '#2c8a5a'] },
  { name: 'The orange stripes', a: 3, R: 1.08, r: .82, top: 4.7, n: 8, paint: stripes(12, ['#e8702a', '#f8ecd2']), bump: wave(12, 0, .035), trim: ['#e8702a', '#2b5fb4'] },
  { name: 'The turquoise scales', a: 4, R: 1.42, r: 1.12, top: 6.0, n: 8, paint: scales(12, 9, ['#0f4f58', '#1fa3a6', '#f2c14b', '#0f6a72']), trim: ['#1fa3a6', '#f2c14b'] },
  { name: 'The golden swirl', a: 5, R: 1.08, r: .82, top: 4.7, n: 8, paint: swirl(10, -.55, ['#f0bd3a', '#2a7f49'], '#f8efd8'), bump: wave(10, -.55, .045), trim: ['#2a7f49', '#f0bd3a'] },
  { name: 'The candy dome', a: 6, R: 1.42, r: 1.12, top: 6.0, n: 8, paint: zigzag(8, 8, ['#d12f3c', '#f8efe2', '#d12f3c', '#f8efe2', '#2b8f86']), trim: ['#d12f3c', '#2b8f86'] },
  { name: 'The violet swirl', a: 7, R: 1.08, r: .82, top: 4.7, n: 8, paint: swirl(10, .4, ['#6b3fa0', '#f4b6c8', '#6b3fa0', '#8fd0e6'], '#f8efd8'), bump: wave(10, .4, .045), trim: ['#6b3fa0', '#8fd0e6'] }];
const drum = t => P => {
  const n = t.n, k = t.r > 1 ? 1 : .8; brick(P); box(P, 0, 0, P.W, .3, '#efe3d0'); box(P, 0, .3, P.W, .06, t.trim[0]); each(P, n, x => box(P, x - .07 * k, .36, .14 * k, P.H, '#f3e8d6'), 0); const y = P.H > 3 ? .75 : .62; each(P, n, x => win(P, x, y, .3 * k, P.H > 3 ? 1.25 : .85)); const y2 = P.H > 3 ? 2.35 : 1.62; gables(P, n, y2, P.W / n * .92, .62 * k, t.trim); diamonds(P, n * 2, y2 - .16, .09, [t.trim[1], t.trim[0]]); const y3 = y2 + .66 * k; box(P, 0, y3, P.W, P.H - y3, t.trim[1]); diamonds(P, n * 2, y3 + (P.H - y3 - .25) / 2, Math.min(.13, (P.H - y3) * .25), ['#f7eedf', t.trim[0]], t.trim[0]); cornice(P, P.H - .25);
};
export default {
  id: 'st-basils', name: 'St. Basil’s Cathedral', where: 'Moscow, finished in 1561', wide: 11.4, tall: 15.4, base: 6.4, open: { wide: 14.4, tall: 17.9 },
  // the towers are too close together to reach between, so they stand apart until the last piece is in
  spread: g => g < 8 ? [Math.sin(g * TAU / 8) * 2.2, 1.2, Math.cos(g * TAU / 8) * 2.2] : g === 8 ? [0, 2.4, 0] : [0, 0, 0], order: g => g === 8 ? 99 : (g % 2 ? 0 : 10) + g,
  sizes: [72, 116, 200], level: 'Bigger', cover: { bg: '#e3a468', yaw: .32, pitch: -.13, zoom: .91, y: .47 }, groups: [...towers.map(t => t.name), 'The great tower', 'The arcade'],
  parts: [
    { group: 9, cross: poly(8, .22), prof: [[4.95, 0], [4.95, .35], [4.8, .4], [4.8, 2.05], [4.98, 2.15], [4.98, 2.4]], minC: 12, paint(P) {
      brick(P); box(P, 0, 0, P.W, .5, '#e9dcc8'); for (let i = 0; i < 70; i++) box(P, i * P.W / 70, .05 + (i % 2) * .22, P.W / 70 - .03, .2, i % 3 ? '#dccbb2' : '#cdb99c'); const n = 24, w = P.W / n;
      each(P, n, (x, i) => { arch(P, x, .5, w * .86, 1.42, '#f6ecdb'); arch(P, x, .5, w * .74, 1.34, i % 2 ? '#2a7f5b' : '#2f63ab'); arch(P, x, .5, w * .62, 1.26, '#f6ecdb'); arch(P, x, .5, w * .52, 1.18, '#3a1f1c', GLOW); if (i % 3) { arch(P, x, .5, w * .46, 1.1, '#54302a', null); box2(P, x - .03, .5, .06, 1.1, '#2a1412'); } else { arch(P, x, .5, w * .44, 1.06, '#7a4a22', null); box2(P, x - .015, .5, .03, 1.0, '#2a1412'); shape(P, g => g.arc(x + .08, .95, .035, 0, TAU), '#f0c050', GOLD); } });
      diamonds(P, n, 1.86, .12, ['#e6b23f', '#c5283a'], '#f6ecdb'); dentil(P, 2.05, 90, '#f6ecdb', '#8d3323'); box(P, 0, 2.24, P.W, P.H - 2.24, '#f6ecdb'); each(P, 66, (x, i) => box(P, x - .1, 2.32, .2, P.H - 2.42, i % 2 ? '#2a7f5b' : '#c83b2b')); } },
    ...towers.flatMap((t, i) => { const a = t.a * TAU / 8, at = [Math.sin(a) * big, Math.cos(a) * big]; return [
      { group: i, cross: poly(8, .08), prof: [[t.r, 2.35], [t.r, t.top - .25], [t.r * 1.1, t.top - .12], [t.r * 1.1, t.top]], at, rot: a, minC: 3, paint: drum(t) },
      { group: i, cross: round, prof: up(onion(t.R), t.top), smooth: true, at, rot: a, minC: 3, paint: t.paint, bump: t.bump, dome: true, tip: [at[0], t.top + 2.26 * t.R, at[1]], size: t.R > 1.2 ? 1 : .8 }]; }),
    { group: 8, cross: poly(8, .1), prof: [[1.62, 2.4], [1.62, 7.35], [1.82, 7.5], [1.82, 7.85]], minC: 4, minR: 2, paint(P) {
      brick(P); each(P, 8, x => box(P, x - .1, 0, .2, P.H, '#f3e8d6'), 0); box(P, 0, 2.55, P.W, .12, '#f3e8d6'); each(P, 8, x => win(P, x, 2.95, .4, 1.35)); gables(P, 8, 4.55, P.W / 8 * .9, .62, ['#2a7f5b', '#c83b2b']); each(P, 8, x => win(P, x, .7, .34, 1.3)); diamonds(P, 16, 2.3, .13, ['#2f63ab', '#e6b23f']); box(P, 0, P.H - .42, P.W, .42, '#2a7f5b'); diamonds(P, 24, P.H - .24, .1, ['#e6b23f', '#f7eedf'], '#1d5a41'); } },
    { group: 8, cross: poly(8, .08), prof: [[1.8, 7.85], [.5, 11.7], [.56, 11.8], [.56, 12.1]], minC: 4, minR: 2, paint(P) {
      box(P, 0, 0, P.W, P.H, '#8d3021'); const rows = 11, h = P.H / rows; for (let j = 0; j < rows; j++) { box(P, 0, j * h, P.W, h * .16, '#f0e2cc'); each(P, 24, (x, i) => { const c = ['#2a8a63', '#e6b23f', '#2f63ab', '#e6b23f'][(i + j) % 4]; shape(P, g => { g.moveTo(x - .2, j * h + h * .58); g.lineTo(x, j * h + h * .95); g.lineTo(x + .2, j * h + h * .58); g.lineTo(x, j * h + h * .21); }, c); shape(P, g => g.arc(x, j * h + h * .58, .05, 0, TAU), '#f8efdf'); }); } each(P, 8, x => { box(P, x - .12, 0, .24, P.H, '#f3e8d6'); box(P, x - .045, 0, .09, P.H, '#2a7f5b'); }, 0); each(P, 8, (x, i) => { if (i % 2 === 0) win(P, x, .5, .42, .8); }); } },
    { group: 8, cross: round, prof: up(onion(.8), 12.1), smooth: true, minC: 3, dome: true, tip: [0, 12.1 + 2.26 * .8, 0], size: 1.25, bump: wave(14, 0, .02), paint(P) { box(P, 0, 0, P.W, P.H, '#eab74c', GOLD); each(P, 28, (x, i) => box(P, x - .03, 0, .06, P.H, i % 2 ? '#c98f2c' : '#f7d482', GOLD)); } }],
  decor() {
    const G = new THREE.Group(), tile = document.createElement('canvas'); tile.width = 1024; tile.height = 256; const x = tile.getContext('2d'); x.fillStyle = '#1f5b45'; x.fillRect(0, 0, 1024, 256); for (let j = 0; j < 9; j++) for (let i = 0; i < 65; i++) { x.fillStyle = ['#2d7a5c', '#25694f', '#358a68'][(i * 7 + j * 5) % 3]; x.beginPath(); x.arc(i * 16 + (j % 2) * 8, 16 + j * 29, 9, 0, TAU); x.fill(); x.fillRect(i * 16 + (j % 2) * 8 - 9, j * 29 - 8, 18, 24); } const tx = new THREE.CanvasTexture(tile); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping;
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 5.32, .85, 8, 1, true, Math.PI / 8), new THREE.MeshStandardMaterial({ map: tx, roughness: .6 })); roof.position.y = 2.8; roof.castShadow = roof.receiveShadow = true; G.add(roof); const lid = put(new THREE.CylinderGeometry(1.71, 1.71, .06, 8, 1, false, Math.PI / 8), plain(0x2c6e55), 0, 3.2, 0); G.add(lid);
    for (const t of towers) { const a = t.a * TAU / 8, c = new THREE.Mesh(new THREE.ConeGeometry(t.r * 1.15, .3, 8, 1, false, Math.PI / 8 + a), plain(0x2c6e55)); c.position.set(Math.sin(a) * big, t.top + .06, Math.cos(a) * big); c.receiveShadow = true; c.userData.g = t.a; G.add(c); }
    return G;
  },
  topper: s => cross(s), night: 'snow'
};
