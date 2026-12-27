// The puzzle boxes, easiest first. These files hold the solutions, and secret-finds.js holds what is hidden in each.
import keepsake from './keepsake.js';
import marble from './marble.js';
import hakone from './hakone.js';
import essaouira from './essaouira.js';
import scholar from './scholar.js';
import { FINDS } from './secret-finds.js';

export const BOXES = [keepsake, marble, hakone, essaouira, scholar];
for (const b of BOXES) { const f = FINDS[b.id]; if (!f) continue; Object.assign(b.parts, f.parts); b.hidden = f; if (f.body) { const was = b.body; b.body = K => K.group(was(K), f.body(K)); } }
