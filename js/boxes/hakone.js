// Spoilers: how this box opens is in here.
const W = 5.4, H = 3.5, D = 4, BASE = .72, h = H - BASE - .2, y0 = -H / 2 + BASE, C = ['#ecd3a4', '#b9824c', '#6b3a22', '#c9603a', '#8a9460'], E = ['#f3e2bd', '#8d5a34', '#3f2117', '#d98d4a', '#5f7f5a'];
// the patchwork: strips of different patterns, with thin lines of dark and pale wood between them
const patch = (K, g, w, hh, L, up) => { const T = up ? w : hh, n = L.reduce((a, q) => a + q[2], 0); let at = -T / 2; for (const [name, s, share, col] of L) { const t = T * share / n; g.save(); up ? g.translate(at + t / 2, 0) : g.translate(0, at + t / 2); K.yosegi(g, up ? t : w, up ? hh : t, name, s, col || C); for (const k of [-1, 1]) for (const [o, q, c] of [[.02, .05, '#2e1710'], [.055, .025, '#f3e2bd']]) { const e = k * (t / 2 - o); K.line(g, up ? [[e, -hh / 2], [e, hh / 2]] : [[-w / 2, e], [w / 2, e]], c, q); } g.restore(); at += t; } };
const side = (K, w, L, up) => K.paint(w, h, g => { patch(K, g, w, h, L, up); K.border(g, w, h, .07, '#2e1710'); }, { gloss: .75 });
export default {
  id: 'hakone', name: 'The secret box of Hakone', tier: 3, level: 'One panel frees the next', size: [W, H, D], yaw: -.5, heart: [0, .1, 0],
  real: 'A himitsu-bako, or “secret box”, from the mountain town of Hakone in Japan. They have been made there for about two hundred years, covered in wood mosaic called yosegi. Some take more than a hundred moves. This one takes ten.',
  inside: 'A silk lining and a little sake cup. In Hakone, people kept letters, coins and keys in boxes like this one.',
  uses: ['slide'], teach: ['slide', 'feel'],
  parts: {
    left: { name: 'the left end', slide: [0, -1, 0], by: .3, to: 2, face: [-1, 0, 0], lim: S => S.left === 0 ? !S.front && !S.right : S.left === 1 ? (S.back && S.front && S.right === 1 ? [1, 2] : !S.front && !S.right ? [0, 1] : false) : S.back && S.front && S.right === 1 ? [1, 2] : false,
      mesh: K => K.slab(.18, h, D - .4, K.wood('#f0cfa0', { kind: 'maple' }), { r: .03, at: [-W / 2 + .09, y0 + h / 2 + .01, 0], faces: { left: side(K, D - .4, [['stars', .62, 1], ['waves', .5, .8, E], ['triangles', .34, .8]], true) } }) },
    front: { name: 'the front', slide: [-1, 0, 0], by: .34, face: [0, 0, 1], lim: S => S.left === 1 && S.right === 0 || S.left === 2 && S.right === 1,
      mesh: K => K.slab(W - .4, h, .18, K.wood('#f0cfa0', { kind: 'maple' }), { r: .03, at: [0, y0 + h / 2 + .01, D / 2 - .09], faces: { front: side(K, W - .4, [['hemp', .74, 1.5], ['checks', .3, .5, E], ['boxes', .44, 1]], true) } }) },
    right: { name: 'the right end', slide: [0, -1, 0], by: .3, to: 2, face: [1, 0, 0], lim: S => S.right === 0 ? S.front === 1 && !S.back : S.right === 1 ? (S.front && !S.back ? [0, 1] : !S.front && S.left === 2 ? [1, 2] : false) : !S.lid && !S.front && S.left === 2 ? [1, 2] : false,
      mesh: K => K.slab(.18, h, D - .4, K.wood('#f0cfa0', { kind: 'maple' }), { r: .03, at: [W / 2 - .09, y0 + h / 2 + .01, 0], faces: { right: side(K, D - .4, [['weave', .42, .8, E], ['hemp', .6, 1.1], ['arrows', .4, .7]], true) } }) },
    back: { name: 'the back', slide: [1, 0, 0], by: .34, face: [0, 0, -1], lim: S => S.right === 1 && S.left === 1 && S.front === 1,
      mesh: K => K.slab(W - .4, h, .18, K.wood('#f0cfa0', { kind: 'maple' }), { r: .03, at: [0, y0 + h / 2 + .01, -D / 2 + .09], faces: { back: side(K, W - .4, [['arrows', .5, .8], ['stars', .7, 1.1, E], ['checks', .34, .6]], true) } }) },
    lid: { name: 'the top', slide: [1, 0, 0], by: 1.05, to: 4, face: [0, 1, 0], lim: S => S.right === 2, stuck: () => 'It gives a hair, then catches.',
      mesh: K => K.slab(W - .06, .18, D - .06, K.wood('#f0cfa0', { kind: 'maple' }), { r: .03, at: [0, H / 2 - .09, 0], faces: { top: K.paint(W - .06, D - .06, g => { const w = W - .06, d = D - .06; patch(K, g, w, d, [['boxes', .5, .9], ['hemp', .8, 1.6, E], ['stars', .56, .9], ['triangles', .36, .6, E]], true); K.border(g, w, d, .09, '#2e1710', '#f3e2bd'); }, { gloss: .85 }) } }) }
  },
  marks: [{ name: 'The first panel gives', is: S => S.left >= 1 }, { name: 'The front shifts', is: S => S.front === 1 }, { name: 'It goes right round', is: S => S.back === 1 }, { name: 'Back the way it came', is: S => S.left === 2 && S.front === 0 }, { name: 'The top lets go', is: S => S.lid > 0 }], open: S => S.lid >= 3, opened: S => { S.lid = 4; },
  knock: () => false,
  body(K) {
    const m = K.wood('#ffffff', { gloss: .5 }), red = K.plain('#8f2f35', { rough: .55 }), pale = K.wood('#f0cfa0', { kind: 'maple' }), G = K.group(K.slab(W - .5, BASE - .06, D - .5, K.wood('#8a6a58', { gloss: .6 }), { at: [0, -H / 2 + BASE / 2 - .03, 0] }), K.slab(W - .3, .1, D - .3, pale, { at: [0, y0 + .02, 0] }), ...[-1, 1].map(s => K.slab(.14, h, D - .4, pale, { at: [s * (W / 2 - .28), y0 + h / 2, 0] })), ...[-1, 1].map(s => K.slab(W - .5, h, .14, pale, { at: [0, y0 + h / 2, s * (D / 2 - .28)] })),
      K.slab(W - .72, .04, D - .72, red, { r: .01, at: [0, y0 + .5, 0] }), ...[-1, 1].map(s => K.slab(.03, h - .5, D - .72, red, { r: .01, at: [s * (W / 2 - .37), y0 + h / 2 + .24, 0] })), ...[-1, 1].map(s => K.slab(W - .72, h - .5, .03, red, { r: .01, at: [0, y0 + h / 2 + .24, s * (D / 2 - .37)] })));
    for (const x of [-1, 1]) for (const z of [-1, 1]) G.add(K.slab(.19, h, .19, m, { r: .03, at: [x * (W / 2 - .1), y0 + h / 2, z * (D / 2 - .1)] }));
    const cup = K.plain('#23495c', { rough: .15, coat: 1 }), gold = K.metal('gold'); G.add(K.lathe([[0, 0], [.34, 0], [.34, .08], [.3, .1], [.62, .36], [.78, .66], [.74, .66], [.56, .38], [0, .16]], cup, { at: [-.9, y0 + .53, .1] }), K.hoop(.76, .02, gold).rotateX(Math.PI / 2).translateZ(-(y0 + .53 + .66)).translateX(-.9).translateY(.1)); const cloth = K.slab(1.7, .1, 1.3, K.paint(1.7, 1.3, g => { K.yosegi(g, 1.7, 1.3, 'waves', .34, ['#f3e6d0', '#5b7fa6', '#2f4f73', '#c9603a', '#8a9460']); }, { gloss: .1 }), { r: .05, at: [.9, y0 + .58, 0] }); cloth.rotation.y = .3; G.add(cloth); return G;
  },
  cover: { yaw: -.6, pitch: .12, back: '#4f6b52' }
};
