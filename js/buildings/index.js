// The order here is the order on the home page. Add new buildings to MODELS; keep the first two first, because found secret pieces count on them.
import lighthouse from './lighthouse.js';
import stBasils from './st-basils.js';
import canalHouses from './canal-houses.js';
import pagoda from './pagoda.js';
import castle from './castle.js';
import clockTower from './clock-tower.js';
import tajMahal from './taj-mahal.js';
import eiffelTower from './eiffel-tower.js';
import colosseum from './colosseum.js';
import statueOfLiberty from './statue-of-liberty.js';
import leaningTower from './leaning-tower.js';
import swanCastle from './swan-castle.js';
import petra from './petra.js';
import chichenItza from './chichen-itza.js';
import greatWall from './great-wall.js';
import notreDame from './notre-dame.js';
import hangingGardens from './hanging-gardens.js';
import globe from './globe.js';
import balloon from './balloon.js';
import steamTrain from './steam-train.js';
import tallShip from './tall-ship.js';
import secret3 from './secret3.js';

export const MODELS = [lighthouse, stBasils, canalHouses, pagoda, castle, clockTower, tajMahal, eiffelTower, colosseum, statueOfLiberty, leaningTower, swanCastle, petra, chichenItza, greatWall, notreDame, hangingGardens, globe, balloon, steamTrain, tallShip], ALL = [...MODELS, secret3];
