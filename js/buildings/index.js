// The order here is the order on the home page. Add new buildings to MODELS; keep the first two first, because found secret pieces count on them.
import lighthouse from './lighthouse.js';
import stBasils from './st-basils.js';
import canalHouses from './canal-houses.js';
import pagoda from './pagoda.js';
import castle from './castle.js';
import clockTower from './clock-tower.js';
import tajMahal from './taj-mahal.js';
import leaningTower from './leaning-tower.js';
import eiffelTower from './eiffel-tower.js';
import statueOfLiberty from './statue-of-liberty.js';
import swanCastle from './swan-castle.js';
import notreDame from './notre-dame.js';
import secret3 from './secret3.js';

export const MODELS = [lighthouse, stBasils, canalHouses, pagoda, castle, clockTower, tajMahal, leaningTower, eiffelTower, statueOfLiberty, swanCastle, notreDame], ALL = [...MODELS, secret3];
