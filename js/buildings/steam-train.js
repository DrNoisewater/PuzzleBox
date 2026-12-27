import * as THREE from 'three';
import { box, brick, each, GLOW, GOLD, gold, ivy, mark, pane, plain, put, rect, round, TAU, tiles, tree } from '../paint.js';

// ---- The steam train ---------------------------------------------------------
// Sizes are in metres. Replace the little house below with your own building, then run:
//   python3 dev/building.py look steam-train     and     python3 dev/building.py check steam-train
const house = P => {                                     // a painter draws one part laid out flat: x goes right from the front centre, y goes up
  brick(P, '#b0503a', '#7a3022', '#d47a58'); const s = P.W / 4;       // four sides: front 0, right s, back 2s, left 3s
  for (const o of [0, P.W]) { box(P, o - .35, 0, .7, 1.3, '#f7efe0'); box(P, o - .28, 0, .56, 1.22, '#1f5f4d'); box(P, o - .18, .75, .36, .34, '#ffe09a', GLOW); }   // the front wraps round, so draw it at 0 and at P.W
  pane(P, s, .8, .6, .8, { shut: '#1f5f4d', box: ['#e8435a', '#ffd04d'] }); ivy(P, 2 * s, .05, 1.4, 2, 90); mark(P, 3 * s, 1.4, .4, 'sun');      // no two sides alike, so every piece has one obvious home
};
export default {
  id: 'steam-train', name: 'The steam train', where: 'Where and when, in a few words', wide: 6.4, tall: 5.6, base: 3.6, sizes: [24, 44, 80], level: 'Medium', cover: { bg: '#8fbcc4', yaw: .5, pitch: -.18, zoom: .95, y: .46 },
  groups: ['The walls', 'The roof'],                     // the named parts a player finishes one by one, about 5 to 10 of them
  // spread: g => [x, y, z],                             // if parts crowd each other: how far part g stands off while you build (add open: { wide, tall } too)
  parts: [
    { group: 0, cross: rect(1.6, 1.3, .08), prof: [[1, 1, 0], [1, 1, 2.8]], minC: 4, turn: .125, paint: house },                                         // cross: the outline from above. prof: [x scale, z scale, height] from bottom to top
    { group: 1, cross: rect(1.6, 1.3, .06), prof: [[1.12, 1.14, 2.8], [1.12, 1.14, 2.9], [.6, .04, 4.4]], minC: 4, turn: .125, tip: [0, 4.35, 0], size: .8, paint(P) { tiles(P, 0, P.W, 0, P.H, ['#3f6fb0', '#2f5a96', '#5686c8']); box(P, 0, 0, P.W, .1, '#f2c95c', GOLD); each(P, 4, (x, i) => mark(P, x, .8, .18, ['star', 'moon', 'heart', 'flower'][i], '#f2c95c'), 0); } }],
  decor() { const G = new THREE.Group(); G.add(put(new THREE.CylinderGeometry(3.4, 3.5, .1, 48), plain(0x6f9a58), 0, 0, 0)); tree(G, 2.6, 1.2, .05, 1, 0x5c9450); tree(G, -2.6, -.8, .05, 1.1, 0xd98a3a); return G; },   // everything that is not a piece
  topper: s => { const G = new THREE.Group(); G.add(put(new THREE.SphereGeometry(.14 * s, 16, 12), gold(), 0, .08 * s, 0), put(new THREE.ConeGeometry(.06 * s, .7 * s, 10), gold(), 0, .5 * s, 0)); return G; },   // drops onto a part's `tip` when that part is finished
  night: 'snow'                                          // what falls when it is finished: snow, petals, magic (lights that rise) or beam (a lighthouse)
};
