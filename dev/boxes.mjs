// Solves every puzzle box without a screen: can it be opened, can anyone get stuck, and is everything it promises true?
//   node dev/boxes.mjs [id ...]        add --path to print the solutions (spoilers)
import { Works } from '../js/works.js';
import { BOXES } from '../js/boxes/index.js';
import { VERBS_OF } from '../js/works.js';
const args = process.argv.slice(2), ids = args.filter(a => !a.startsWith('--')), path = args.includes('--path'), CAP = 120000; let bad = 0;
for (const box of BOXES) {
  if (ids.length && !ids.includes(box.id)) continue; const W = new Works(box), S0 = W.S, seen = new Map([[W.key(S0), 0]]), Q = [S0], back = [[]], wrong = []; let full = true;
  for (let i = 0; i < Q.length; i++) { if (Q.length > CAP) { full = false; break; } for (const a of W.acts(Q[i])) { const S = W.after(Q[i], a), k = W.key(S); let j = seen.get(k); if (j == null) { j = Q.length; seen.set(k, j); Q.push(S); back.push([]); } back[j].push(i); } }
  const L = W.solve(S0, box.open, CAP), ok = new Uint8Array(Q.length), st = []; Q.forEach((S, i) => { if (box.open(S)) { ok[i] = 1; st.push(i); } }); while (st.length) for (const j of back[st.pop()]) if (!ok[j]) { ok[j] = 1; st.push(j); }
  const lost = Q.findIndex((_, i) => !ok[i]); if (!L) wrong.push('it can’t be opened'); else if (full && lost >= 0) wrong.push('someone can get stuck here: ' + JSON.stringify(Q[lost]));
  if (L) { let S = S0; const got = new Set(), mark = () => box.marks.forEach((m, i) => { if (m.is(S)) got.add(i); }); mark(); if (got.size) wrong.push('a discovery is already made at the start'); const used = new Set(); for (const a of L) { VERBS_OF(a, box).forEach(v => used.add(v)); S = W.after(S, a); mark(); } if (got.size < box.marks.length) wrong.push('discoveries never made: ' + box.marks.filter((_, i) => !got.has(i)).map(m => m.name).join(', ')); for (const v of used) if (!box.uses.includes(v)) wrong.push(`it needs "${v}", but doesn’t say so`); }
  if (box.hidden && full) { const f = Q.some(S => box.hidden.is(S)); if (!f) wrong.push('what is hidden can’t be found'); if (L) { let S = S0; if (L.some(a => box.hidden.is(S = W.after(S, a)))) wrong.push('what is hidden is found on the way in'); } } else if (!box.hidden) wrong.push('nothing is hidden in it');
  for (const k of ['name', 'level', 'real', 'inside', 'tier', 'size', 'body', 'cover']) if (box[k] == null) wrong.push('it has no ' + k); for (const m of box.marks) if (m.name.length > 26) wrong.push(`"${m.name}" is too long for a phone`);
  console.log(`${box.id}: ${L ? L.length + ' moves at best' : 'no way in'}, ${Q.length}${full ? '' : '+'} arrangements, ${box.marks.length} discoveries`); if (path && L) console.log('   ' + L.map(a => [a.do, a.id, a.to].filter(x => x != null).join(' ')).join(' > ')); console.log(wrong.length ? wrong.map(t => '   PROBLEM: ' + t).join('\n') : '   fine'); bad += wrong.length;
}
process.exit(bad ? 1 : 0);
