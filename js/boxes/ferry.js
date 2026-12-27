// Spoilers: how this box opens is in here.
const W = 6.2, H = 4.8, D = 4.4, BANK = .75, WATER = .42, BX = 1.62, RZ = .15, FX = 2.42, DW = 4.4, DH = 1.25, DY = -1.35;      // BANK and WATER: how high they are. The boat goes from -BX/2 to BX/2 along z = RZ. Passengers stand at x = -FX or FX
const SPOT = { fox: -1.25, goose: 0, grain: 1.25 }, WHO = Object.keys(SPOT), side = S => S.boat ? 2 : 0, over = S => WHO.every(k => S[k] === 2);
const left = S => WHO.filter(k => S[k] === side(S)), trouble = S => { const L = left(S); return L.includes('goose') && (L.includes('fox') ? 'fox' : L.includes('grain') && 'grain'); };
const spot = (S, k, boat) => S[k] === 1 ? [boat + .3, WATER + .3, RZ] : [S[k] ? FX : -FX, BANK, SPOT[k]];

// ---- art: everything you see. Passengers are made standing at 0,0,0 and facing the river to their right (+x); live() below puts them in place ----
const art = {
  boat: K => K.group(K.slab(1.5, .3, .8, K.wood('#ffffff'), { at: [-BX / 2, WATER + .15, RZ] }), K.rod(.13, .9, K.plain('#2f4f73'), { at: [-BX / 2 - .45, WATER + .7, RZ] })),
  fox: K => K.rod(.3, .9, K.plain('#c8602a'), { at: [0, .45, 0] }), goose: K => K.rod(.3, .9, K.plain('#f3eee0'), { at: [0, .45, 0] }), grain: K => K.rod(.3, .8, K.plain('#d9b06a'), { at: [0, .4, 0] }),
  gate: K => K.slab(.1, .8, .9, K.wood('#ffffff'), { at: [W / 2 - .03, -.2, .9] }),
  penny: K => { const m = K.lie(K.rod(.27, .06, K.metal('copper')), [1, 0, 0]); m.position.set(W / 2 - .3, -.25, .9); return m; }, paid: K => { const m = K.lie(K.rod(.27, .06, K.metal('copper')), [1, 0, 0]); m.position.set(0, .1, D / 2 + .02); return m; },
  post: K => K.slab(1.9, .55, .08, K.metal('brass'), { at: [0, -.05, D / 2 + .02] }),
  drawer: K => K.group(K.slab(DW, DH, .16, K.wood('#ffffff'), { at: [0, DY, D / 2 - .06] }), K.slab(DW - .2, .1, 2.6, K.wood('#ffffff'), { at: [0, DY - DH / 2 + .1, D / 2 - 1.4] })),
  body: K => K.group(K.slab(W - .1, H / 2 + BANK, D - .1, K.wood('#ffffff'), { at: [0, (BANK - H / 2) / 2, -.1] })),
};
const says = { fox: 'the fox', goose: 'the goose', grain: 'the sack of grain' };
const rider = k => ({ name: says[k], press: [0, 1, 0], by: .1, face: [0, 0, 1], of: 'wood', place(o, v, S) { const u = o.userData; if (!u.at) { u.at = spot(S, k, (S.boat - .5) * BX); u.s = S[k]; u.t = 1; o.position.set(...u.at); } },
  can: S => S[k] === 1 || S[k] === side(S) && !WHO.some(q => S[q] === 1), do: S => { S[k] = S[k] === 1 ? side(S) : 1; }, stuck: S => S[k] !== side(S) ? 'The boat is on the other bank.' : 'There’s only room for one beside the ferryman.', mesh: K => art[k](K) });
export default {
  id: 'ferry', name: 'The ferryman’s box', tier: 4, level: 'Room for one passenger', size: [W, H, D], yaw: -.3, heart: [0, DY + .4, D / 2 + .4],
  real: 'The box is our own, but the riddle on it is more than eleven hundred years old. It’s in a book of puzzles “to sharpen the young”, probably written by Alcuin of York, a teacher at the court of Charlemagne. He told it with a wolf, a goat and a cabbage.',
  inside: 'Bread, cheese, a flute and a blanket: everything a ferryman needs for a long day.',
  uses: ['press', 'slide', 'use'], teach: ['press', 'slide'],
  parts: {
    boat: { name: 'the boat', slide: [1, 0, 0], by: BX, slow: 5, face: [0, 0, 1], lim: S => !trouble(S), stuck: S => trouble(S) === 'fox' ? 'The ferryman won’t go. Look at how the fox is watching the goose.' : trouble(S) ? 'The ferryman won’t go. That goose would have the grain eaten in a minute.' : '', mesh: K => art.boat(K) },
    fox: rider('fox'), goose: rider('goose'), grain: rider('grain'),
    gate: { name: 'the little door on the right', slide: [0, -1, 0], by: .72, slow: 5, face: [1, 0, 0], lim: () => false, stuck: S => S.gate ? 'It stays open.' : 'It’s held from above, as if the whole bank had to sink before it could move.', mesh: K => art.gate(K) },
    penny: { item: 'An old penny', name: 'the penny', face: [1, 0, 0], found: S => S.gate === 1, stuck: () => '', fits: 'post', fit: 'It drops, rolls a long way, and something lets go.', nope: () => 'Nobody there is asking for money.', mesh: K => art.penny(K), used: K => art.paid(K) },
    post: { name: 'the ferryman’s brass plate', face: [0, 0, 1], mesh: K => art.post(K) },
    drawer: { name: 'the drawer', slide: [0, 0, 1], by: .7, to: 3, face: [0, 0, 1], lim: S => S.penny === 2, stuck: S => S.gate ? 'Still shut. The brass plate above it says what it’s waiting for.' : 'It doesn’t budge. There’s work to do first, by the look of the river.', mesh: K => art.drawer(K) }
  },
  then(S) { if (over(S) && S.boat === 1) S.gate = 1; },
  marks: [{ name: 'The first crossing', is: S => S.boat === 1 }, { name: 'There and back again', is: S => S.goose === 1 && S.boat === 1 && (S.fox === 2 || S.grain === 2) }, { name: 'All across, nobody eaten', is: S => S.gate === 1 }, { name: 'A penny for the ferry', is: S => S.penny >= 1 }, { name: 'Paid in full', is: S => S.penny === 2 }], open: S => S.drawer >= 3,
  knock: (p, n) => n[2] > .7 && p[1] < -.6 ? { hollow: true, say: 'Hollow. There’s a drawer behind it.' } : n[0] > .7 && p[1] > -.8 && p[2] > .3 ? { hollow: true, say: 'Hollow, just here. Something small and metal jumped.' } : false,
  shaken: S => S.penny === 0 ? 'A coin rattles somewhere under the right bank. Everyone on top holds on tight.' : 'Everyone on top holds on tight.',
  live(S, dt, v) {                                      // passengers hop between the bank and the boat, and ride along in it
    let on = false; const boat = (v.P.boat.v - .5) * BX; for (const k of WHO) { const o = v.P[k].out, u = o.userData; if (!u.at) continue; if (u.s !== S[k]) { u.s = S[k]; u.from = o.position.toArray(); u.t = 0; } const [x, y, z] = spot(S, k, boat); if (u.t < 1) { u.t = Math.min(1, u.t + dt * 2.6); const e = u.t * u.t * (3 - 2 * u.t), f = u.from; o.position.set(f[0] + (x - f[0]) * e, f[1] + (y - f[1]) * e + Math.sin(u.t * Math.PI) * .75, f[2] + (z - f[2]) * e); on = true; } else if (Math.abs(o.position.x - x) > .0005) { o.position.set(x, y, z); on = true; } } return on;
  },
  body: K => art.body(K),
  cover: { yaw: -.42, pitch: .1, back: '#5a7f8a' }
};
