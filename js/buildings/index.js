// The order here is the order on the home page. Add new buildings to MODELS; keep the first two first, because found secret pieces count on them.
import lighthouse from './lighthouse.js';
import stBasils from './st-basils.js';
import canalHouses from './canal-houses.js';
import pagoda from './pagoda.js';
import castle from './castle.js';
import clockTower from './clock-tower.js';
import tajMahal from './taj-mahal.js';
import colosseum from './colosseum.js';
import petra from './petra.js';
import chichenItza from './chichen-itza.js';
import greatWall from './great-wall.js';
import hangingGardens from './hanging-gardens.js';
import secret3 from './secret3.js';

export const MODELS = [lighthouse, stBasils, canalHouses, pagoda, castle, clockTower, tajMahal, colosseum, petra, chichenItza, greatWall, hangingGardens], ALL = [...MODELS, secret3];
