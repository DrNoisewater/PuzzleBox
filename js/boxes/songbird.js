// Spoilers: how this box opens is in here.
const W = 5.8, H = 3.4, D = 4.4, FOOT = [-2.25, -1.4, -1.6], WIND = [0, .15, -2.1], Z = 2.1, LID = [0, 1.62, -1.2], TOP = 1.35, TAU = Math.PI * 2;      // body from y -1.15 to TOP, 5.6 wide and 4.2 deep. LID is the hinge
export const TUNE = [0, 2, 1, 3, 2], PITCH = [0, 4, 7, 12], BELLS = [[-1.85, 2], [-.62, 0], [.68, 3], [1.85, 1]], NAME = ['lowest', 'low', 'high', 'highest'];      // BELLS: [x, how high it sounds], and a bigger bell sounds lower: radius SIZE
export const SIZE = [.56, .47, .39, .31];
const next = (n, k) => { const L = [...TUNE.slice(0, n), k]; for (let m = Math.min(L.length, TUNE.length); m > 0; m--) if (TUNE.slice(0, m).every((q, i) => q === L[L.length - m + i])) return m; return 0; };      // how much of the tune the last notes make

// ---- art: everything you see. Positions follow the parts below ----
const art = {
  foot: K => K.group(K.ball(.28, K.metal('gold'), [FOOT[0], FOOT[1], FOOT[2]])), key: K => K.group(K.lie(K.key(1.3, K.metal('gold')), [0, 0, 1])),
  butterfly: K => K.slab(1.2, .9, .08, K.plain('#3f6fb0'), { at: [WIND[0], WIND[1], WIND[2] - .1] }),
  wind: K => { const m = K.slab(.16, .16, .2, K.metal('steel'), { r: .01 }); m.position.set(...WIND); return m; }, wound: K => { const k = K.key(1.2, K.metal('gold')); k.rotation.y = Math.PI; k.position.set(WIND[0], WIND[1], WIND[2] - .55); return K.group(k); },
  play: K => K.slab(1.1, .36, .1, K.metal('gold'), { at: [0, -.78, Z + .04] }),
  bell: (K, x, k) => K.plate({ c: [0, 0], r: SIZE[k] }, .12, K.plain(['#8a2f4a', '#2f6b8a', '#c9963a', '#4d8c5a'][k]), { at: [x, .28, Z + .06] }),
  lid: K => { const m = K.lathe([[0, -.05], [1.5, -.05], [1.5, .05], [0, .12]], K.plain('#2f4f73')); m.scale.z = .72; m.position.set(0, 1.66, -.1); return K.group(m); },
  bird: K => K.group(K.ball(.35, K.jewel('#c0392b'), [0, .4, 0])),
  body: K => K.group(K.slab(5.6, TOP + 1.15, 4.2, K.plain('#24406b'), { r: .3, at: [0, (TOP - 1.15) / 2, 0] }), ...[[1, 1], [1, -1], [-1, 1]].map(([x, z]) => K.ball(.28, K.metal('gold'), [x * 2.25, -1.4, z * 1.6]))),
};
const bell = ([x, k]) => ({ name: `the ${NAME[k]} bell`, press: [0, 0, -1], by: .07, face: [0, 0, 1], of: 'metal', can: S => S.played === 1 && S.lid === 0, do: S => { S.tune = next(S.tune, k); },
  after: g => { g.snd.chime([PITCH[k]], 0, 1.3); if (!g.S.lid) g.cap(`The ${NAME[k]} bell.`); }, stuck: S => S.lid ? 'She’s singing. Let her.' : 'It gives a dull tap. Nothing inside is moving yet.', mesh: K => art.bell(K, x, k) });
export default {
  id: 'songbird', name: 'The singing bird box', tier: 5, level: 'First it sings, then you do', size: [W, H, D], yaw: -.45, heart: [0, 1.9, -.1], rise: 1.6,
  real: 'In the 1780s, watchmakers in Geneva worked out how to hide a singing bird in a gold box small enough for a pocket. A lid pops up, and a bird no bigger than a fingernail turns, flaps and sings. Then it lies down and the lid shuts over it. A few of them still sing today.',
  inside: 'A red bird the size of your thumb, who has been waiting to sing for a very long time.',
  uses: ['twist', 'use', 'press', 'shake'], teach: ['shake', 'feel', 'twist'],
  parts: {
    foot: { name: 'the back left foot', turn: [0, 1, 0], pivot: FOOT, by: TAU / 4, to: 3, face: [-.8, 0, -.6], of: 'metal', show: S => S.key === 0, lim: S => S.key === 0, mesh: K => art.foot(K), onto: (S, s, g) => { if (S.foot === 3) setTimeout(() => { if (g.running) { g.snd.pick(); g.ui.hand(g, 'key'); g.cap('The foot comes off, and it has a long thin stem with teeth. The box stands well enough on three.', 'hand'); } }, 60); } },
    key: { item: 'A gold key', name: 'the key', on: 'foot', found: () => false, stuck: () => '', fits: 'wind', when: S => S.fly === 1, fit: 'It fits, with a small tick.', nope: (S, id) => id === 'fly' ? 'The butterfly is in the way of something.' : 'It’s a key for winding, not for locks. It wants something small and square.', mesh: K => art.key(K), used: K => art.wound(K) },
    fly: { name: 'the butterfly on the back', turn: [0, 0, -1], pivot: [WIND[0] + .5, WIND[1] + .32, WIND[2]], by: 1.9, face: [0, 0, -1], of: 'metal', lim: S => S.key < 2, stuck: () => 'It can’t land there while the key is in.', mesh: K => art.butterfly(K) },
    wind: { name: 'the winding post', turn: [0, 0, -1], pivot: WIND, by: TAU / 4, to: 4, face: [0, 0, -1], of: 'metal', lim: S => S.key === 2 ? [S.wind, 4] : false, felt0: S => S.fly === 1, stuck: S => S.wind === 4 ? 'It’s wound as far as it goes.' : S.key === 2 ? 'It only winds one way.' : 'A small square post. Fingers can’t turn it.', onto: (S, s, g) => { if (S.wind === 4) g.cap('Wound up tight. Inside, something begins to hum.'); }, mesh: K => art.wind(K) },
    play: { name: 'the gold slide on the front', press: [0, 0, -1], by: .07, face: [0, 0, 1], of: 'metal', can: S => S.wind === 4 && S.lid === 0, do: S => { S.played = 1; S.tune = 0; }, after: g => { g.snd.chime(TUNE.map(k => PITCH[k]), .42, 1.2); g.cap(`It plays five notes: ${TUNE.map(k => NAME[k]).join(', ')}. Then it waits.`); }, stuck: S => S.lid ? 'She’s already singing.' : 'It clicks, and nothing follows. It has run down.', mesh: K => art.play(K) },
    ...Object.fromEntries(BELLS.map((b, i) => ['bell' + i, bell(b)])), played: {}, tune: {},
    lid: { name: 'the oval lid', turn: [-1, 0, 0], pivot: LID, by: 1.9, slow: 6, face: [0, 0, 1], of: 'metal', lim: () => false, stuck: S => S.lid ? 'It will shut by itself when she’s done. She isn’t done.' : 'There’s no catch to push. It opens from the inside.', mesh: K => art.lid(K) },
    // live() below lifts, turns and flaps her: the mesh is made standing at 0,0,0, with children named 'wingL', 'wingR', 'beak' and 'tail' if they should move
    bird: { name: 'the bird', secret: true, press: [0, -1, 0], by: .05, of: 'wood', show: S => S.lid === 1, can: S => S.lid === 1 && S.pet < 3, do: S => { S.pet++; }, after: g => { const n = g.S.pet; g.v.P.bird.out.userData.sing = g.snd.song(n + 3) + .3; g.cap(n < 3 ? ['', 'She leans into your finger.', 'She fluffs up, and shuffles about.'][n] : 'She looks very pleased with herself. There’s something beside her.', 'hand'); }, stuck: () => 'She tucks her head under her wing.', place() { }, mesh: K => art.bird(K) },
    pet: {}
  },
  then(S) { if (S.foot === 3 && S.key === 0) S.key = 1; if (S.tune === TUNE.length) S.lid = 1; },
  marks: [{ name: 'More than a foot', is: S => S.key >= 1 }, { name: 'Under the butterfly', is: S => S.fly === 1 }, { name: 'All wound up', is: S => S.wind === 4 }, { name: 'Five notes, then silence', is: S => S.played === 1 }, { name: 'She answers', is: S => S.lid === 1 }], open: S => S.lid === 1,
  knock: (p, n) => n[1] > .6 ? { hollow: true, say: 'Hollow. Something feathery stirs.' } : n[1] < -.6 ? { hollow: false, say: 'Solid, but the box wobbles. One foot isn’t quite tight.' } : n[2] > .6 ? { hollow: true, say: 'All the little bells shiver.' } : false,
  shaken: S => S.lid ? 'She holds on, and gives you a look.' : S.key ? 'Little bells shiver, and something feathery rustles.' : 'Little bells shiver. Underneath, one of the feet rattles in its socket.',
  live(S, dt, v, g) {
    const on = v.roomFor(S.lid, [W, 5, D], [0, .8, 0], dt), q = v.P.bird, o = q.out, u = o.userData, k = S.lid * Math.max(0, Math.min(1, (v.P.lid.v - .35) / .65)); u.t = (u.t || 0) + dt; if (S.lid && v.P.lid.v > .97 && !u.sang) { u.sang = 1; if (!g.save.replay || !g.done) u.sing = g.snd.song(0) + .4; else u.sing = 2; u.again = 2; }
    if (u.sing > 0) { u.sing -= dt; if (u.sing <= 0 && u.again > 0) { u.again--; u.sing = g.snd.song(u.again) + .5; } } const sing = u.sing > 0 ? 1 : 0; u.a = (u.a || 0) + (sing - (u.a || 0)) * (1 - Math.exp(-dt * 6)); const a = u.a, was = o.position.y; o.position.set(0, TOP - 1 + k * 1.05, -.1); o.rotation.y = Math.sin(u.t * 1.3) * .75 * a + .25; const find = n => o.getObjectByName(n), f = Math.sin(u.t * 26) * a;
    for (const [n, s] of [['wingL', 1], ['wingR', -1]]) { const w = find(n); if (w) w.rotation.x = s * (.15 * a + .4 * Math.max(0, f)); } const b = find('beak'); if (b) b.rotation.z = -.28 * a * (.5 + .5 * Math.sin(u.t * 34)); const t = find('tail'); if (t) t.rotation.z = .25 * a * Math.sin(u.t * 13); return on || a > .01 || Math.abs(was - o.position.y) > .0005;
  },
  body: K => art.body(K),
  cover: { yaw: -.5, pitch: .1, back: '#6b4a2f' }
};
