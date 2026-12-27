// The puzzle boxes, easiest first. These files hold the solutions, and secret-finds.js holds what is hidden in each.
import keepsake from './keepsake.js';
import marble from './marble.js';
import book from './book.js';
import hakone from './hakone.js';
import ferry from './ferry.js';
import essaouira from './essaouira.js';
import songbird from './songbird.js';
import scholar from './scholar.js';
import patient from './patient.js';
import spinner from './spinner.js';
import strongbox from './strongbox.js';
import labyrinth from './labyrinth.js';
import egg from './egg.js';
import clockmaker from './clockmaker.js';
import { FINDS } from './secret-finds.js';

export const BOXES = [keepsake, marble, book, hakone, ferry, essaouira, songbird, scholar, patient, spinner, strongbox, labyrinth, egg, clockmaker];
for (const b of BOXES) { const f = FINDS[b.id]; if (!f) continue; Object.assign(b.parts, f.parts); b.hidden = f; f.tweak?.(b); const { body, then } = b; if (f.then) b.then = (S, a) => { then?.call(b, S, a); f.then(S, a); }; if (f.body) b.body = K => K.group(body.call(b, K), f.body(K)); }
