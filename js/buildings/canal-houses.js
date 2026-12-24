import * as THREE from 'three';
import { banner, box, box2, box2t, brick, dentil, flowers, GLOW, GOLD, ivy, lampPost, lump, mark, mix, pane, plain, planks, pool, put, rect, shade, shape, stones, TAU, tiles, tree } from '../paint.js';

// ---- a block of canal houses ----------------------------------------------
// Six houses, three on each side, each with its own colours and gable. They stand apart while you build and close up at the end.
const HW = .98, HD = 1.16, GAP = 1.98;
const gable = { step: h => [[1, 1, h], [1, 1, h + .28], [.79, 1, h + .29], [.79, 1, h + .62], [.56, 1, h + .63], [.56, 1, h + .96], [.32, 1, h + .97], [.32, 1, h + 1.3], [.03, 1, h + 1.32]], point: h => [[1.03, 1.02, h], [1.03, 1.02, h + .08], [.03, 1.02, h + 1.5]], bell: h => [[1, 1, h], [.97, 1, h + .16], [.78, 1, h + .4], [.56, 1, h + .72], [.48, 1, h + 1.08], [.33, 1, h + 1.36], [.04, 1, h + 1.46]], neck: h => [[1, 1, h], [1, 1, h + .1], [.52, 1, h + .42], [.46, 1, h + .62], [.46, 1, h + 1.08], [.54, 1, h + 1.14], [.04, 1, h + 1.46]] };
const houses = [
  { name: 'The red house', x: -1, z: 1, h: 3.7, g: 'step', wall: ['#a8392a', '#6d2017', '#cc6448'], trim: '#f8f0e2', door: '#1f5f4d', shut: '#1f5f4d', bloom: ['#ffd04d', '#fff3e0'], roof: ['#4a5568', '#56637a', '#3e485a'], sign: 'sun' },
  { name: 'The blue house', x: 0, z: 1, h: 4.35, g: 'bell', planks: ['#3f78ad', '#4a86bd'], trim: '#ffffff', door: '#c8452f', bloom: ['#ff8fae', '#ffd04d'], roof: ['#b5502f', '#c9633c', '#9d4226'], sign: 'waves' },
  { name: 'The yellow house', x: 1, z: 1, h: 3.35, g: 'neck', planks: ['#eeb63f', '#f4c357'], trim: '#fff8ea', door: '#2f5f9a', shut: '#2f5f9a', bloom: ['#e8435a', '#ffffff'], roof: ['#5c6b3f', '#6d7d4b', '#4d5a34'], sign: 'heart' },
  { name: 'The green house', x: 1, z: -1, h: 4.2, g: 'step', wall: ['#2f6f56', '#1c4a38', '#4d9576'], trim: '#f6ecd2', door: '#e3a52f', bloom: ['#f08bb0', '#fff3e0'], roof: ['#6b4a3a', '#7d5846', '#5a3d30'], sign: 'star' },
  { name: 'The pink house', x: 0, z: -1, h: 3.5, g: 'bell', planks: ['#e68a93', '#ee9ba2'], trim: '#ffffff', door: '#5d3a86', shut: '#5d3a86', bloom: ['#ffd04d', '#8fd0e6'], roof: ['#3e5c78', '#4b6d8c', '#334d66'], sign: 'moon' },
  { name: 'The black house', x: -1, z: -1, h: 4.5, g: 'neck', wall: ['#3a3d47', '#22242b', '#565b68'], trim: '#ffffff', door: '#d9a63a', bloom: ['#e8435a', '#ffd04d'], roof: ['#a34a2c', '#b85a38', '#8c3d23'], sign: 'crown' }];
const wallOf = (P, t) => { if (t.wall) brick(P, t.wall[0], t.wall[1], t.wall[2], .13, .34); else planks(P, t.planks[0], t.planks[1], .12); };
const body = (t, n) => P => {
  const W = P.W, f = W / (4 * (HW + HD)), side = (HW + HD) * f, back = W / 2; wallOf(P, t); stones(P, 0, .3, ['#a3a19b', '#8a8984', '#b5b2aa'], .4, .15);
  const floors = Math.max(2, Math.round((P.H - .9) / .95)), fh = (P.H - .75) / floors;
  for (const o of [0, W]) {                              // the front: door, sign and two windows a floor
    box(P, o - .8, .3, .5, 1.06, t.trim); box(P, o - .74, .3, .38, .98, t.door); box(P, o - .69, .92, .28, .28, '#ffe09a', GLOW); shape(P, g => g.arc(o - .43, .72, .03, 0, TAU), '#f0c050', GOLD); for (let k = 0; k < 2; k++) box(P, o - .84 + k * .03, .3 - k * .07, .58 - k * .06, .07, '#c9c4b8');
    pane(P, o + .34, .55, .82, .6, { trim: t.trim, nx: 4, ny: 2, box: t.bloom }); shape(P, g => g.arc(o + .34, 1.46, .17, 0, TAU), t.trim); shape(P, g => g.arc(o + .34, 1.46, .145, 0, TAU), t.door); mark(P, o + .34, 1.46, .1, t.sign);
    for (let j = 1; j < floors; j++) for (const x of [-.47, .47]) pane(P, o + x, .62 + j * fh, .36, fh * .6, { trim: t.trim, shut: t.shut, box: j === 1 ? t.bloom : null });
  }
  for (const s of [-1, 1]) {                             // the sides: every house has something different here
    const cx = s < 0 ? W - side : side, k = (n * 2 + (s > 0 ? 1 : 0)) % 6;
    if (k === 0) { ivy(P, cx - .3, .2, 1.3, P.H * .85, 90); pane(P, cx + .55, P.H * .55, .4, .55, { trim: t.trim, shut: t.shut || t.door }); }
    if (k === 1) { banner(P, cx, P.H * .28, .8, P.H * .55, t.door, t.sign); }
    if (k === 2) { for (const x of [-.55, .55]) pane(P, cx + x, P.H * .2, .4, .6, { trim: t.trim, box: t.bloom }); pane(P, cx, P.H * .62, .7, .55, { trim: t.trim, nx: 3, ny: 2, shut: t.shut || t.door }); }
    if (k === 3) { box(P, cx - .75, P.H * .3, 1.5, .8, t.trim); box(P, cx - .69, P.H * .3 + .06, 1.38, .68, mix(t.door, '#ffffff', .12)); mark(P, cx - .36, P.H * .3 + .4, .2, t.sign); for (let j = 0; j < 3; j++) box(P, cx, P.H * .3 + .2 + j * .17, .5 - j * .1, .06, '#f2c95c', GOLD); pane(P, cx, P.H * .3 + 1.15, .45, .45, { trim: t.trim }); }
    if (k === 4) { const y = P.H * .66; box2t(P, cx - .95, y, 1.9, .02, '#f4efe2'); ['#e8435a', '#f6f1e4', '#4a86bd', '#ffd04d', '#5a9a50'].forEach((c, i) => { const x = cx - .76 + i * .38; box(P, x - .12, y - .42 + (i % 2) * .08, .24, .42 - (i % 2) * .08, c); }); pane(P, cx - .4, .55, .4, .6, { trim: t.trim, box: t.bloom }); pane(P, cx + .45, .55, .4, .6, { trim: t.trim, box: t.bloom }); }
    if (k === 5) { for (let y = .5, j = 0; y < P.H - .5; y += .42, j++) { mark(P, cx + (j % 2 ? .4 : -.4), y + .1, .13, ['star', 'flower', 'heart'][j % 3], t.trim, null); } pane(P, cx, P.H * .42, .5, .75, { trim: t.trim, shut: t.shut || t.door }); }
  }
  box(P, back - .42, .3, .84, 1.12, t.trim); box(P, back - .35, .3, .7, 1.04, mix(t.door, '#000000', .25)); box2(P, back - .012, .3, .024, 1.04, '#0006'); for (const x of [-.18, .18]) box(P, back + x - .1, .85, .2, .34, '#ffe09a', GLOW); ivy(P, back + (n % 2 ? .66 : -.66), .25, .5, 1.6 + n * .15, 40, t.bloom);
  for (let j = 1; j < floors; j++) pane(P, back + (j % 2 ? -.28 : .28), .62 + j * fh, .62, fh * .56, { trim: t.trim, nx: 3, ny: 2, box: j === floors - 1 ? t.bloom : null });
  dentil(P, P.H - .3, 40, t.trim, mix((t.wall || t.planks)[0], '#000000', .35)); box(P, 0, P.H - .13, W, .13, t.trim);
};
const top = (t, n) => P => {
  const W = P.W, f = W / (4 * (HW + HD) * (t.g === 'point' ? 1.02 : 1)), a = HW * f; wallOf(P, t); tiles(P, a, W / 2 - a, 0, P.H, t.roof, .19, .15); tiles(P, W / 2 + a, W - a, 0, P.H, t.roof, .19, .15);
  const e = t.g === 'step' ? .1 : .13; for (const x of [-a, a, W / 2 - a, W / 2 + a, W - a, W + a]) box(P, x - e, 0, e * 2, P.H, t.trim); if (t.g === 'step') for (let y = 0; y < P.H; y += P.H / 8) for (const o of [0, W / 2, W]) box2t(P, o - a, y, a * 2, .05, t.trim); for (const o of [0, W / 2, W]) box(P, o - a, 0, a * 2, .09, t.trim);
  const y = P.H * .3; for (const o of [0, W]) { box(P, o - .27, y - .06, .54, .72, t.trim); box(P, o - .2, y, .4, .58, t.door); for (const s of [-1, 1]) box2t(P, o, y + (s < 0 ? 0 : .0), .014, .58, '#0007'); box(P, o - .03, y + .72, .06, .3, '#4a2f1c'); mark(P, o, y + .29, .12, t.sign); }
  shape(P, g => g.arc(W / 2, y + .25, .27, 0, TAU), t.trim); shape(P, g => g.arc(W / 2, y + .25, .2, 0, TAU), '#ffe09a', GLOW); box2(P, W / 2 - .014, y + .05, .028, .4, t.trim); box2(P, W / 2 - .2, y + .236, .4, .028, t.trim);
};
export default {
  id: 'canal-houses', name: 'The canal houses', where: 'Amsterdam, any bright morning', wide: 9.2, tall: 6.4, base: 6.5, open: { wide: 11.6, tall: 6.5 }, sizes: [50, 92, 150], level: 'Start here', cover: { bg: '#8fbcc4', yaw: .5, pitch: -.24, zoom: .86, y: .45 },
  groups: houses.map(t => t.name), spread: g => [houses[g].x * 1.6, 0, houses[g].z * 1.55],
  parts: houses.flatMap((t, i) => { const at = [t.x * GAP, t.z * (HD + .01)], rot = t.z < 0 ? Math.PI : 0; return [
    { group: i, cross: rect(HW, HD, .05), prof: [[1, 1, .28], [1, 1, t.h]], at, rot, minC: 4, minR: 1, turn: .125, paint: body(t, i) },
    { group: i, cross: rect(HW, HD, .05), prof: gable[t.g](t.h), smooth: t.g === 'bell' || t.g === 'neck', at, rot, minC: 4, minR: 1, turn: .125, paint: top(t, i), tip: [at[0] + (t.z < 0 ? -.2 : .2), t.h + .95, at[1] + (t.z < 0 ? .3 : -.3)], size: .9 }]; }),
  decor() {
    const G = new THREE.Group(); G.add(pool(6.35)); const quay = put(new THREE.CylinderGeometry(5.4, 5.5, .34, 10, 1, false, .3), plain(0x9b958a, .95), 0, .1, 0); G.add(quay); const lawn = put(new THREE.CylinderGeometry(5.05, 5.15, .1, 10, 1, false, .3), plain(0xb9b09f, .95), 0, .24, 0); G.add(lawn);
    for (let i = 0; i < 10; i++) { const a = (i + .5) * TAU / 10; if (i % 3 === 0) lampPost(G, Math.sin(a) * 5.0, Math.cos(a) * 5.0, .28, .85); else tree(G, Math.sin(a) * 4.95, Math.cos(a) * 4.95, .26, .62 + (i % 2) * .12, [0x5c9450, 0x6fa85a, 0xd98a3a][i % 3]); }
    const boat = (a, c) => { const B = new THREE.Group(), h = put(new THREE.SphereGeometry(1, 16, 10, 0, TAU, Math.PI / 2, Math.PI / 2), plain(c, .6), 0, .28, 0); h.scale.set(.62, .24, .24); const d = put(new THREE.CylinderGeometry(1, 1, .04, 20), plain(0xd9b27a), 0, .27, 0); d.scale.set(.6, 1, .22); const k = put(new THREE.BoxGeometry(.34, .16, .24), plain(0xf6efe2), .08, .36, 0); B.add(h, d, k); B.position.set(Math.sin(a) * 5.92, 0, Math.cos(a) * 5.92); B.rotation.y = a; G.add(B); }; boat(.35, 0xc8452f); boat(2.6, 0x2f5f9a); boat(4.5, 0x2f6f56); return G;
  },
  topper: s => { const G = new THREE.Group(); G.add(put(new THREE.BoxGeometry(.32 * s, .75 * s, .32 * s), plain(0x9c4a33), 0, .05 * s, 0), put(new THREE.BoxGeometry(.42 * s, .09 * s, .42 * s), plain(0xf0e6d4), 0, .43 * s, 0), put(new THREE.CylinderGeometry(.07 * s, .09 * s, .2 * s, 10), plain(0xc4663f), 0, .56 * s, 0)); return G; }, night: 'snow'
};
