// What everything is worth, and which parts each picture is split into.
// Change numbers here and the whole game follows.
export const RATE = { relaxed: 2, classic: 3, expert: 4 };
export const SIZES = [12, 24, 48, 80, 120, 180, 260, 360, 500];
export const CORNERS = 10, DAILY = 50;
export const PHOTO_AFTER = 1;                            // finished pictures needed before your own photos open
export const finishBonus = n => Math.round(n * (1 + n / 250));
export const borderOf = (c, r) => 2 * (c + r) - 4;
export const stepBonus = n => n;                         // first finish at a new size
// what a whole puzzle pays, before extras (roll, first-time size, daily)
export const worth = (c, r, level) => { const n = c * r; return n * RATE[level] + CORNERS + borderOf(c, r) + (n >= 20 ? n : 0) + finishBonus(n); };

// prices and named parts live with each picture in art/pictures.json. A price of 0 means open from the start.
export const CAT = {};
export const setPictures = L => { for (const p of L) CAT[p.id] = p; };
export const priceOf = id => CAT[id]?.price || 0;

// named parts: x and y run 0 to 1 from the top left; each piece belongs to the nearest one
const PHOTO_PARTS = [['The middle', .5, .5], ['The top left', .15, .15], ['The top right', .85, .15], ['The bottom left', .15, .85], ['The bottom right', .85, .85]];

// Give every piece a part. Small puzzles use fewer parts, and tiny parts join a neighbour.
export function partsFor(cut, picId) {
  const n = cut.n; if (n < 20) return [];
  let seeds = CAT[picId]?.parts?.length ? CAT[picId].parts : PHOTO_PARTS; seeds = seeds.slice(0, n < 40 ? 4 : seeds.length); const least = Math.max(3, Math.round(n * .06));
  for (;;) {
    const sets = seeds.map(() => []);
    cut.pieces.forEach((p, i) => { const x = (p.x + cut.BW / 2) / cut.BW, y = 1 - (p.y + cut.BH / 2) / cut.BH; let b = 0, bd = 9; seeds.forEach((s, k) => { const d = ((s[1] - x) * cut.BW) ** 2 + ((s[2] - y) * cut.BH) ** 2; if (d < bd || !k) { bd = d; b = k; } }); sets[b].push(i); });
    const small = sets.findIndex(s => s.length < least); if (small < 0 || seeds.length < 3) return sets.map((ids, k) => ({ name: seeds[k][0], ids }));
    seeds = seeds.filter((_, k) => k !== small);
  }
}
export const WELCOME = 50, HINTS = 3, HINT_REFILL = 180, ROLL_GAP = 25;
// Playing a picture again at a size and level already finished pays 1 point a piece and no bonuses.
export const REPLAY = 1;

// The secret puzzle: one piece for the first finish of each painting, and ten for how you play.
export const FEATS = [
  ['clean', 'Finish a picture without a single hint.'], ['frame', 'Place the whole frame before anything inside it.'], ['daily3', 'Finish three daily puzzles.'], ['n120', 'Finish a puzzle of about 120 pieces.'], ['roll', 'Place ten pieces in a row without slowing down.'],
  ['photo', 'Finish a photo of your own.'], ['expert', 'Finish a picture on Expert.'], ['n260', 'Finish a puzzle of about 260 pieces.'], ['daily10', 'Finish ten daily puzzles.'], ['n500', 'Finish a puzzle of about 500 pieces.']];
export const SECRET = { cols: 7, rows: 6, seed: 4242 };
export function feats(g, dailies) {                      // which secret pieces does this finished puzzle earn?
  const n = g.cols * g.rows, k = []; if (g.pic.kind === 'art') k.push('pic:' + g.pic.id); else k.push('photo');
  if (!g.hints) k.push('clean'); if (g.level === 'expert') k.push('expert'); if (n >= 110) k.push('n120'); if (n >= 250) k.push('n260'); if (n >= 480) k.push('n500'); if (g.best >= 10) k.push('roll'); if (g.ff) k.push('frame'); if (dailies >= 3) k.push('daily3'); if (dailies >= 10) k.push('daily10'); return k;
}

// Buildings have their own secret: more pieces for bigger builds, and six for how you build.
export const worthBuild = (n, level) => n * RATE[level] + n + finishBonus(n);
export const FEATS3 = [
  ['b-clean', 'Finish a 3D puzzle without a single hint.'], ['b-miss', 'Finish a 3D puzzle without putting a piece in the wrong place.'], ['b-roll', 'Place ten pieces in a row on a 3D puzzle without slowing down.'],
  ['b-both', 'Finish two different 3D puzzles.'], ['b-day', 'Finish a 3D puzzle and a painting on the same day.'], ['b-expert', 'Finish a 3D puzzle on Expert.']];
export const buildPieces = (id, s) => id === 'lighthouse' || id === 'st-basils' ? s + 2 : 1;      // secret pieces for the small, middle and large size, the first time
export function feats3(g, list) {
  const k = [], day = t => new Date(t).toDateString(), dn = list.filter(q => q.done); for (let s = 0; s <= g.step; s++) for (let j = 0; j < buildPieces(g.pic.id, s); j++) k.push(`${g.pic.id}:${s}:${j}`);
  if (!g.hints) k.push('b-clean'); if (!g.miss) k.push('b-miss'); if (g.best >= 10) k.push('b-roll'); if (g.level === 'expert') k.push('b-expert'); if (new Set(dn.filter(q => q.pic.kind === 'build').map(q => q.pic.id)).size > 1) k.push('b-both'); if (dn.some(q => q.pic.kind !== 'build' && q.pic.kind !== 'box' && dn.some(r => r.pic.kind === 'build' && day(r.done) === day(q.done)))) k.push('b-day'); return k;
}

// The first 32 paintings and two buildings each hold one fixed secret piece per key. Anything added later fills a gap instead,
// so adding puzzles never moves a piece someone already found, and nobody has to finish every single puzzle.
export function piecesFound(got, fixed, total, seed, rng) {
  const mix = (n, s) => { const R = rng(s); return Array.from({ length: n }, (_, i) => [R(), i]).sort((a, b) => a[0] - b[0]).map(a => a[1]); }, order = mix(fixed.length, seed), at = new Map(fixed.map((k, i) => [k, order[i] % total])), has = new Set(); let more = 0;
  for (const k of got) at.has(k) ? has.add(at.get(k)) : more++; for (const i of mix(total, seed + 1)) { if (!more) break; if (!has.has(i)) { has.add(i); more--; } } return [...has];
}
export const SET_BONUS = 150;                            // finishing every painting in a set

// Puzzle boxes: every discovery on the way in pays, and opening it pays more. A discovery made with a hint pays nothing, and neither does a second go.
export const boxPay = tier => ({ mark: 8 + 4 * tier, open: 40 + 30 * tier });
