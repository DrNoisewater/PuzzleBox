// Spoilers: how this box opens is in here.
const W = 4.4, H = 6.8, D = 4.4, N = 5, TAU = Math.PI * 2, YA = -.45, YB = .45, YC = 1.4, YT = 2.95, HINGE = .5;      // the rings: the lower from YA to YB, the middle to YC, the upper to YT. The petals fold out from HINGE
export const R = y => 1.8 * Math.sqrt(Math.max(0, 1 - ((y - .15) / (y > .15 ? 2.9 : 2.1)) ** 2));      // how wide the egg is at height y
const mod = n => (n % N + N) % N, same = S => mod(S.a) === mod(S.b), whole = S => same(S) && mod(S.a) === 0 && mod(S.c) === 0 && S.ruby === 2;

// ---- art: everything you see. Column i (0 to 4) is centered on angle i * TAU / 5 from the front, going right ----
const SKY = ['#a82a3a', '#d9a02a', '#2f8a5a', '#2f5fa8', '#7a4aa0'];
const seg = (K, i, y0, y1, d = 0) => { const L = []; for (let k = 0; k <= 10; k++) { const y = y0 + .02 + (y1 - y0 - .04) * k / 10; L.push([Math.max(.02, R(y) - d), y]); } const g = K.keep(new K.THREE.LatheGeometry(L.map(p => new K.THREE.Vector2(...p)), 14, i * TAU / N - TAU / N / 2 + .012, TAU / N - .024)); const m = K.mesh(g, K.once('seg' + i, () => { const q = K.keep(new K.THREE.MeshPhysicalMaterial({ color: SKY[i], roughness: .2, clearcoat: 1, side: 2 })); return q; })); return m; };
const five = f => Array.from({ length: N }, (_, i) => f(i));
const art = {
  a: K => K.group(five(i => seg(K, i, YA, YB))),
  // the middle and upper rings: five separate pieces each. petal() hangs a piece on its hinge, so live() can fold it out
  b: K => K.group(five(i => petal(K, i, seg(K, i, YB, YC)))), c: K => K.group(five(i => petal(K, i, seg(K, i, YC, YT)))),
  crown: K => K.group(K.lathe([[0, 2.8], [.3, 2.86], [.34, 2.95], [.12, 3.05], [.2, 3.2], [0, 3.4]], K.metal('gold')), K.rod(.05, 2.4, K.metal('gold'), { at: [0, 1.7, 0] })),
  foot: K => K.group(K.rod(.3, .03, K.plain(SKY[3]), { at: [0, -3.12, 1.2] }), K.slab(1.1, .42, .1, K.plain('#e8dfd0'), { at: [0, -3, 1.86] }), K.slab(1, .06, 1.2, K.plain('#e8dfd0'), { at: [0, -3.17, 1.25] })),
  // the serpent: coiled round the stem, its head over medallion 0 (the front) as made here. The five medallions lie on the marble in column order, at angle i * TAU / 5
  snake: K => K.group(K.tube(Array.from({ length: 40 }, (_, i) => { const t = i / 39, a = t * TAU * 1.75 - TAU * .75, r = .42 + t * t * .8; return [Math.sin(a) * r, -2.05 - t * .3, Math.cos(a) * r]; }), .1, K.metal('gold')), K.ball(.17, K.metal('gold'), [0, -2.36, 1.3])),
  ruby: K => K.ball(.2, K.jewel('#c4142c'), [0, -3, 1.5]), set: K => K.ball(.2, K.jewel('#c4142c'), [0, 1.75, R(1.75) + .02]),
  body: K => K.group(five(i => seg(K, i, -1.9, YA)), K.lathe([[0, -3.4], [1.9, -3.4], [1.9, -2.7], [1.2, -2.6], [0, -2.6]], K.plain('#e8dfd0')), K.rod(.3, .9, K.metal('gold'), { at: [0, -2.2, 0] }), five(i => K.rod(.3, .05, K.plain(SKY[i]), { at: [Math.sin(i * TAU / N) * 1.35, -2.62, Math.cos(i * TAU / N) * 1.35] }))),
};
export const LOVED = 3;      // CLUE: the tray under the ruby shows the serpent curled round the flower of this column (blue iris)
const petal = (K, i, ...L) => { const t = i * TAU / N, r = R(HINGE), x = Math.sin(t) * r, z = Math.cos(t) * r, g = K.group(...L), h = K.group(g); g.position.set(-x, -HINGE, -z); h.position.set(x, HINGE, z); h.userData.axis = [Math.cos(t), 0, -Math.sin(t)]; return h; };
const ring = (id, n) => ({ name: `the ${n} ring`, turn: [0, 1, 0], pivot: [0, 0, 0], round: N, step: true, face: [0, 0, 1], of: 'metal', clue: 'Turn one ring and another comes with it. Watch which.', mesh: K => art[id](K) });
export default {
  id: 'egg', name: 'The egg with a surprise', tier: 8, level: 'Everything turns something else', size: [W, H, D], yaw: -.2, heart: [0, 1.3, 0],
  real: 'From 1885 the jeweler Carl Fabergé made Easter eggs for the last two tsars of Russia. There was one rule: every egg had to hold a surprise. Nobody was told what it was before the day, and it’s said that not even the tsar could get it out of him. On one of them, a serpent set with diamonds points to the hour. This egg is our own. So is the surprise.',
  inside: 'A swan on a lake of glass, going round and round a fountain that never runs dry.',
  uses: ['twist', 'use'], teach: ['twist', 'feel'],
  parts: {
    a: { ...ring('a', 'lower'), start: 2, lim: S => S.crown === 0, drag(S, s) { S.b += s; } },
    b: { ...ring('b', 'middle'), start: 4, lim: S => S.crown === 0, drag(S, s) { if (S.ruby === 2) S.c += s; } },
    c: { ...ring('c', 'upper'), start: 1, lim: S => S.crown === 0 && S.ruby === 2, drag(S, s) { S.a += s; }, stuck: S => S.crown ? 'The crown is holding everything still.' : 'It doesn’t turn at all. It feels asleep, and there’s an empty setting where a stone should be.' },
    crown: { name: 'the gold crown', turn: [0, 1, 0], pivot: [0, 0, 0], by: TAU / 10, to: 2, face: [0, 0, 1], of: 'metal', lim: S => { const top = mod(S.snake) === LOVED ? 2 : 1; return S.crown ? [0, Math.max(top, S.crown)] : whole(S) || S.seen === 1 && same(S) && mod(S.a) === mod(S.c) ? [0, top] : false; },
      stuck: S => S.crown === 1 ? 'One notch, and then something holds it from far below. Down by the marble, gold scales have come loose.' : S.crown ? 'It’s open.' : 'The crown won’t turn while a single flower is broken.', mesh: K => art.crown(K) },
    snake: { name: 'the gold serpent', turn: [0, 1, 0], pivot: [0, 0, 0], round: N, step: true, start: 1, face: [0, 0, 1], of: 'metal', lim: S => S.crown === 1, feels: S => mod(S.snake) === LOVED, felt: 'It lays its head down, and sighs. Up above, the crown stirs.', clue: 'It has a favorite flower. You have seen them together, somewhere small and dark.', stuck: S => S.crown ? 'It’s asleep, with its head on its favorite flower.' : 'It’s coiled tight round the stem, cold and quite still. Something up above would have to wake it.', mesh: K => art.snake(K) },
    foot: { name: 'the front of the marble foot', slide: [0, 0, 1], by: .8, slow: 5, face: [0, 0, 1], of: 'metal', lim: () => false, stuck: S => S.foot ? 'It’s open.' : 'There’s a line round it, thin as a hair. It’s waiting for the two lower rings to agree with the egg’s own base.', mesh: K => art.foot(K) },
    ruby: { item: 'A ruby', name: 'the ruby', on: 'foot', face: [0, 0, 1], found: S => S.foot === 1, stuck: () => '', fits: 'c', fit: 'It clicks into the empty setting, and the upper ring shivers.', nope: () => 'There’s no empty setting there.', mesh: K => art.ruby(K), used: K => art.set(K) },
    seen: {}
  },
  then(S) { if (same(S) && mod(S.a) === 0) S.foot = 1; if (S.crown === 2 && whole(S)) S.seen = 1; },
  marks: [{ name: 'Two rings agree', is: S => S.foot === 1 }, { name: 'A stone without a home', is: S => S.ruby >= 1 }, { name: 'The upper ring wakes', is: S => S.ruby === 2 }, { name: 'Every flower whole', is: whole }, { name: 'The crown gives', is: S => S.crown >= 1 }, { name: 'Gold scales, moving', is: S => S.crown === 1 && mod(S.snake) !== 1 }, { name: 'A favorite flower', is: S => S.crown >= 1 && mod(S.snake) === LOVED }], open: S => S.crown === 2 && whole(S),
  knock: (p, n) => p[1] > .4 ? { hollow: true, say: 'It rings like a small bell. There’s nothing behind the enamel but air.' } : p[1] < -2.5 && p[2] > 1 ? { hollow: true, say: 'The marble sounds hollow at the front.' } : false,
  shaken: S => S.ruby === 0 && !S.foot ? 'Something small and hard ticks about in the marble foot. High up, water seems to ripple.' : 'High up, something like water ripples.',
  live(S, dt, v, g) {                                   // the petals: crown 2 is open. `lake` in the body turns the swan
    const u = v.P.ruby.u, home = v.P.c.m.children[0].children[0]; if (u && u.parent !== home) home.add(u);      // the ruby rides on its petal
    const k = Math.max(0, v.P.crown.v - 1), on = v.roomFor(k > .5 ? 1 : 0, [6.6, H, 6.6], [0, 0, 0], dt, g.act?.id === 'crown'), e = k * k * (3 - 2 * k), ax = new v.K.THREE.Vector3(); let go = on; if (Math.abs((v.bloom ?? -1) - e) > .0005) { v.bloom = e; go = true; } for (const id of ['b', 'c']) for (const h of v.P[id].m.children) if (h.userData.axis) h.quaternion.setFromAxisAngle(ax.set(...h.userData.axis), e * 1.25);
    const L = (v.lake ||= {}); if (L.box !== v.K) { L.box = v.K; L.o = v.root.getObjectByName('swan'); L.t = 0; } if (e > .5 && L.o) { L.t += dt; if (L.t < 14) { L.o.rotation.y -= dt * .5 * Math.min(1, (14 - L.t) / 2); go = true; } } else L.t = 0; return go;
  },
  body: K => art.body(K),
  cover: { yaw: -.3, pitch: .02, back: '#46365f' }
};
