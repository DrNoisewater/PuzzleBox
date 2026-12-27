// Spoilers: how this box opens is in here.
const W = 6.4, H = 4.2, D = 4, BW = 5.8, RIM = 1.15, TOP = 2, ZF = 1.95, TAU = Math.PI * 2, LOCK = [-.52, TOP, 0], LIDP = [0, RIM, -1.85];      // the body is BW wide from y -2.1 to RIM, the lid from RIM to TOP, the front face at z = ZF
const PLATE = [0, -.45, ZF], arms = S => S.handL === 2 && S.handR === 2;

// ---- art: everything you see. Positions follow the parts below ----
const art = {
  handle: (K, s) => { const m = K.hoop(.42, .07, K.metal('iron')); m.rotation.y = Math.PI / 2; m.position.set(s * (BW / 2 + .1), .05, 0); return K.group(m); },
  plate: K => K.slab(1.6, 1.5, .1, K.metal('brass'), { at: PLATE }),
  key: K => { const k = K.key(1.4, K.metal('iron'), { teeth: 3 }); k.rotation.y = Math.PI / 2; k.position.set(0, -.85, ZF - .2); return K.group(k); }, keyIn: K => { const k = K.key(1.7, K.metal('iron'), { teeth: 3 }); k.rotation.x = -Math.PI / 2; k.position.set(LOCK[0], TOP + .35, 0); return K.group(k); },
  rivet: K => K.lathe([[0, 0], [.15, 0], [.13, .08], [0, .13]], K.metal('copper'), { at: [1.3, TOP + .02, 0] }),
  strap: K => K.slab(2, .09, .55, K.metal('iron'), { at: [0, TOP + .05, 0] }),
  lock: K => K.lathe([[0, 0], [.27, 0], [.25, .03], [0, .03]], K.metal('dark'), { at: LOCK }),
  // bolts: twelve rods under the lid, each made in its own group with userData.out = [x, z], the way it slides when it is locked. The last one, front right, is the stubborn one
  bolts: K => K.group(...[-1, 0, 1].flatMap(i => [[i * 1.8, 0, 1], [i * 1.8, 0, -1]]).concat([-1, 0, 1].flatMap(i => [[-1, i, 0], [1, i, 0]])).map(([a, b, c]) => { const m = K.slab(c ? .24 : .5, .14, c ? .5 : .24, K.metal('steel'), { at: c ? [a, RIM + .05, c * 1.6] : [a * 2.5, RIM + .05, b * 1.1] }), g = K.group(m); g.userData.out = c ? [0, c] : [a, 0]; return g; })),
  lid: K => K.slab(BW, TOP - RIM, 3.9, K.plain('#3b4a3f', { rough: .6 }), { at: [0, (TOP + RIM) / 2, 0] }),
  body: K => K.group(K.slab(BW, .2, 3.9, K.plain('#2f3a33'), { at: [0, -2, 0] }), ...[-1, 1].map(s => K.slab(BW, 3.2, .2, K.plain('#3b4a3f'), { at: [0, -.45, s * 1.85] })), ...[-1, 1].map(s => K.slab(.2, 3.2, 3.7, K.plain('#3b4a3f'), { at: [s * (BW / 2 - .1), -.45, 0] }))),
};
const handle = (s, n) => ({ name: `the ${n} handle`, turn: [0, 0, s], pivot: [s * (BW / 2 + .1), .5, 0], by: 1.4, to: 2, face: [s, 0, 0], of: 'metal', lim: S => S.plate === 0, stuck: () => 'Something is resting on it now.', mesh: K => art.handle(K, s) });
export default {
  id: 'strongbox', name: 'The strongbox from Nuremberg', tier: 7, level: 'Don’t trust the front', size: [W, H, D], yaw: -.45, heart: [0, .6, 0], rise: 1.5,
  real: 'In the 1600s, smiths in and around Nuremberg made iron chests for merchants all over Europe, and painted them with flowers. The great keyhole on the front was a fake, there to waste a thief’s evening. The real one was hidden in the lid, where one turn of the key drew back a dozen bolts or more.',
  inside: 'Silver coins, a merchant’s ledger and a bag of cloves, which were worth nearly as much.',
  uses: ['knock', 'shake', 'tilt', 'twist', 'press', 'slide', 'use'], teach: ['knock', 'shake', 'feel'],
  parts: {
    handL: handle(-1, 'left'), handR: handle(1, 'right'),
    plate: { name: 'the great lock on the front', slide: [0, 1, 0], by: .8, face: [0, 0, 1], of: 'metal', lim: arms, stuck: S => S.handL === 2 || S.handR === 2 ? 'One side of it lifts, and the other is still being pulled down.' : 'It shifts a hair, as if something at each end of the chest were pulling it down.', mesh: K => art.plate(K) },
    key: { item: 'A great iron key', name: 'the great key', face: [0, 0, 1], found: S => S.plate === 1, stuck: () => '', fits: 'lock', when: S => S.strap === 1, fit: 'It sinks in to the hilt.', nope: (S, id) => id === 'plate' ? 'It goes in a finger’s width and stops. There’s nothing behind that hole but iron.' : 'There’s no keyhole there. Not one you can see, anyway.', mesh: K => art.key(K), used: K => art.keyIn(K) },
    rivet: { name: 'the worn rivet', press: [0, -1, 0], by: .1, on: 'lid', face: [0, 0, 1], of: 'metal', can: S => S.rivet === 0, do: S => { S.rivet = 1; }, after: g => g.cap('It sinks into the lid and stays there.', 'hand'), stuck: () => 'It’s already down.', place(o, v, S) { o.position.y = -.1 * Math.max(v, S.rivet); }, mesh: K => art.rivet(K) },
    strap: { name: 'the short strap on the lid', slide: [1, 0, 0], by: .95, on: 'lid', face: [0, 0, 1], of: 'metal', lim: S => S.rivet === 1 && S.key < 2, stuck: S => S.key === 2 ? 'The key is in its way.' : 'It moves until it meets a rivet that stands a little too high.', mesh: K => art.strap(K) },
    lock: { name: 'the true lock', turn: [0, -1, 0], pivot: LOCK, by: TAU / 4, to: 2, on: 'lid', face: [0, 0, 1], of: 'metal', felt0: S => S.strap === 1, lim: S => S.key === 2 && S.lid === 0 && (S.shot === 0 || [0, 1]), stuck: S => S.key < 2 ? 'A keyhole, and a real one this time.' : S.lid ? 'Not while the lid is up.' : 'Eleven bolts have slid back. The twelfth, over on the right, has something round and heavy lying in its way.', mesh: K => art.lock(K) },
    shot: { loose: [1, 0, 0], by: 4.2, start: 1, of: 'metal', what: 'something round and very heavy that rolls from end to end', lim: () => true, heard: ['It rolls the whole length of the chest, and stops on the left with a clunk.', 'It rolls the whole length of the chest, and stops on the right with a clunk.'] },
    bolts: { on: 'lid', mesh: K => art.bolts(K) },
    lid: { name: 'the lid', turn: [-1, 0, 0], pivot: LIDP, by: .44, to: 4, roll: true, face: [0, 0, 1], of: 'metal', lim: S => S.lock === 2, stuck: S => S.lock ? 'It lifts by a hair on the left. On the right, one bolt is still home.' : 'It might as well be part of the table. How many bolts does this thing have?', mesh: K => art.lid(K) }
  },
  marks: [{ name: 'Both arms up', is: arms }, { name: 'Behind the great lock', is: S => S.plate === 1 }, { name: 'The great key', is: S => S.key >= 1 }, { name: 'One rivet is different', is: S => S.rivet === 1 }, { name: 'The true keyhole', is: S => S.strap === 1 }, { name: 'Eleven bolts', is: S => S.lock >= 1 }, { name: 'And the twelfth', is: S => S.lock === 2 }], open: S => S.lid >= 3, opened: S => { S.lid = 4; },
  knock: (p, n, S) => n[2] > .7 && Math.abs(p[0]) < .8 && Math.abs(p[1] + .45) < .75 ? { hollow: !S.plate, say: 'The keyhole sounds dead, solid iron. The plate around it doesn’t.' } : n[1] > .7 && Math.abs(p[0]) < 1.1 && Math.abs(p[2]) < .5 ? { hollow: true, say: 'It rings hollow under that strap.' } : { hollow: false, say: 'Iron, and a lot of it.' },
  shaken: S => `${S.shot ? 'On the right' : 'On the left'}, something round and very heavy shifts along the front.${S.lid ? '' : ' Coins, too.'}`,
  live(S, dt, v, g) { const on = v.roomFor(S.lid / 4, [W, 6.4, 4.6], [0, .9, 0], dt, g.act?.id === 'lid'), k = v.P.lock.v / 2; v.P.bolts.m.children.forEach((b, i) => { const o = b.userData.out; if (!o) return; const last = i === 11 ? Math.max(0, k * 2 - 1) : Math.min(1, k * 2); b.position.set(-o[0] * .3 * last, 0, -o[1] * .3 * last); }); return on; },      // the twelfth bolt waits for the second half of the turn
  body: K => art.body(K),
  cover: { yaw: -.5, pitch: .12, back: '#4a5a48' }
};
