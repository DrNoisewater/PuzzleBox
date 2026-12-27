// Spoilers: how this box opens is in here.
const W = 4.8, H = 6.2, D = 2.3, BY = -2.7, BT = 3.1, CY = (BY + BT) / 2, BZ = .8, EDGE = 2.05;      // the book stands from BY to BT, BZ is half its thickness, EDGE is where the page edges are on the right
const RIDDLE = ['Begin where someone stopped before,', 'and make the broken moon complete.', 'One page is loose. One page, no more.', 'Then press me shut, and so we meet.'];
const whole = S => (S.moon % 8 + 8) % 8 === 0;

// ---- art: everything you see. Positions follow the parts below ----
const art = {
  ribbon: K => K.slab(.34, 1.1, .05, K.plain('#a02238'), { r: .01, at: [.8, BT - .35, .1] }),
  moon: K => K.lie(K.rod(.5, .1, K.plain('#1f2f55')), [-1, 0, 0]).translateY(0) && (() => { const m = K.lie(K.rod(.5, .1, K.plain('#1f2f55')), [-1, 0, 0]); m.position.set(-2.24, 1.1, 0); return m; })(),
  page: K => K.slab(3.9, 5.2, .12, K.plain('#e9d9ae'), { r: .01, at: [EDGE - 1.85, CY, -.25] }),
  seal: K => K.plate({ c: [0, 0], r: .44 }, .1, K.metal('gold'), { at: [.05, -.25, BZ + .06] }),
  clasp: (K, y) => K.slab(.1, .5, 1.7, K.metal('brass'), { at: [2.26, y, .03] }),
  cover: K => K.slab(4.4, 5.8, .14, K.plain('#5a2230'), { at: [.02, CY, BZ - .07] }),
  body: K => K.group(K.slab(4.8, .4, 2.3, K.wood('#ffffff'), { at: [0, -2.9, 0] }), K.slab(4.4, 5.8, .14, K.plain('#5a2230'), { at: [.02, CY, -BZ + .07] }), K.slab(.14, 5.8, 1.6, K.plain('#5a2230'), { at: [-2.14, CY, 0] }), K.slab(4, 5.5, .1, K.plain('#e9d9ae'), { at: [0, CY, -.55] })),
};
export { RIDDLE };
export default {
  id: 'book', name: 'The book that isn’t a book', tier: 3, level: 'Read the back first', size: [W, H, D], yaw: -.45, heart: [0, CY, 0],
  real: 'This one is our own. It borrows from two true things. People have hollowed out books to hide what mattered to them for as long as there have been books. And very old ones had clasps, because the pages liked to curl. To undo a clasp, you first squeezed the book shut.',
  inside: 'A pair of reading glasses, a pressed flower and a letter that was never sent. It was never much of a book.',
  uses: ['slide', 'twist', 'press'], teach: ['turn', 'twist', 'press'],
  parts: {
    ribbon: { name: 'the ribbon', slide: [0, 1, 0], by: .6, face: [0, 0, 1], of: 'wood', mesh: K => art.ribbon(K) },
    moon: { name: 'the silver moon', turn: [-1, 0, 0], pivot: [-2.24, 1.1, 0], round: 8, start: 3, face: [-1, 0, 0], of: 'metal', lim: S => S.ribbon === 1 && S.page === 0, tries: [0], feels: whole, felt: 'A softer click. The moon looks whole.',
      stuck: S => S.page ? 'It’s holding still now.' : 'It turns a hair, then pulls back. Something soft is wound round it, like a ribbon.', clue: 'Half a moon is on the spine. The other half is on the piece that turns.', mesh: K => art.moon(K) },
    page: { name: 'the loose page', slide: [1, 0, 0], by: .55, face: [1, 0, 0], of: 'wood', lim: S => whole(S) && S.ribbon === 1 && !S.snug, stuck: S => S.snug ? 'It has done its part.' : 'One page is loose, but something in the spine is pinching it.', mesh: K => art.page(K) },
    seal: { name: 'the gold hand', press: [0, 0, -1], by: .06, on: 'cover', face: [0, 0, 1], of: 'metal', can: S => S.page === 1 && S.cover === 0 && !S.snug, do: S => { S.snug = 1; }, after: g => g.cap('Squeezed shut, the clasps go slack.', 'hand'), stuck: S => S.snug ? 'The clasps are already loose.' : 'It gives a little, like a button. The pages push back.', mesh: K => art.seal(K) },
    snug: {},
    top: { name: 'the upper clasp', turn: [0, 1, 0], pivot: [2.24, 1.7, -BZ + .05], by: 1.5, face: [1, 0, 0], of: 'metal', lim: S => S.snug === 1 && S.cover === 0, stuck: S => S.cover ? '' : 'It’s stretched tight. If the book were squeezed a little more shut, it might let go.', mesh: K => art.clasp(K, 1.7) },
    low: { name: 'the lower clasp', turn: [0, 1, 0], pivot: [2.24, -1.3, -BZ + .05], by: 1.5, face: [1, 0, 0], of: 'metal', lim: S => S.snug === 1 && S.cover === 0, stuck: S => S.cover ? '' : 'It’s stretched tight. If the book were squeezed a little more shut, it might let go.', mesh: K => art.clasp(K, -1.3) },
    cover: { name: 'the cover', turn: [0, -1, 0], pivot: [-2.14, 0, BZ - .07], by: .55, to: 4, face: [0, 0, 1], of: 'wood', lim: S => S.top === 1 && S.low === 1, stuck: () => 'The clasps hold it shut.', mesh: K => art.cover(K) }
  },
  marks: [{ name: 'Where someone stopped', is: S => S.ribbon === 1 }, { name: 'The moon is whole', is: whole }, { name: 'One page, no more', is: S => S.page === 1 }, { name: 'Shut tight', is: S => S.snug === 1 }, { name: 'It isn’t a book', is: S => S.cover > 0 }], open: S => S.cover >= 3, opened: S => { S.cover = 4; },
  knock: (p, n) => Math.abs(n[2]) > .7 && p[1] > BY ? { hollow: true, say: 'That isn’t how paper sounds. It’s hollow in there.' } : p[1] < BY ? false : { hollow: false, say: 'Paper, packed tight.' },
  shaken: S => S.cover ? 'The glasses slide about.' : 'Something small slides about inside. Books don’t usually do that.',
  live(S, dt, v, g) { return v.roomFor(S.cover / 4, [8.2, H, 3.4], [-1.5, 0, .4], dt, g.act?.id === 'cover'); },
  body: K => art.body(K),
  cover: { yaw: -.5, pitch: .05, back: '#3f4f6b' }
};
