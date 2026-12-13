// Tideledger Angler — screenshot staging (?shot=cover|log|shop|catch&seed=N).
// Each shot builds a real mid-game state through the same state functions players use.
import { FISH } from './data.js';
import { recordCatch, checkQuests } from './state.js';
import { PHASE } from './fishing.js';

function stockCreel(state, catches) {
  for (const [fishId, kg, perfect] of catches) recordCatch(state, FISH[fishId], kg, perfect);
  checkQuests(state);
}

export function stageShot(state, cast, shotName) {
  state.day = 3;
  state.level = 5;
  state.xp = 38;
  state.coins = 1240;
  state.owned = { rod1: true, rod2: true, rod3: true, lure1: true, lure2: true, lure3: true, boat0: true, boat1: true, boat2: true };
  state.equipped = { rod: 'rod3', lure: 'lure3', boat: 'boat2' };
  state.tackleOwned = ['tack1', 'tack4'];
  state.water = 2; // Suncup Lake
  state.timeIndex = 4; // Dusk
  state.weatherIndex = 1; // Breezy
  stockCreel(state, [
    [18, 1.84, false], [19, 4.62, true], [20, 2.31, false], [21, 3.05, false],
    [23, 0.62, false], [24, 0.44, true], [25, 5.87, false], [0, 0.71, false],
    [9, 1.22, false], [10, 0.88, true], [27, 2.4, false], [36, 3.18, false],
    [37, 0.94, false], [22, 6.4, true],
  ]);
  state.derby = {
    id: 0, castsLeft: 7, finished: false, mine: 6.4, myBest: 6.4, myCount: 5, myRarest: 3,
    rivals: [
      { name: 'Mabel Finch', score: 5.9, skill: 1.1 }, { name: 'Old Tomas', score: 4.7, skill: 0.9 },
      { name: 'Priya Nair', score: 4.1, skill: 1.0 }, { name: 'Captain Rue', score: 3.3, skill: 0.8 },
      { name: 'Hob the Netter', score: 2.8, skill: 0.7 }, { name: 'Sister Wren', score: 1.9, skill: 0.6 },
      { name: 'Young Cole', score: 1.2, skill: 0.5 },
    ],
  };
  state.message = 'Derby day at Suncup Lake — you lead the Dawn Derby. One more cast could seal it.';

  if (shotName === 'cover') {
    // Mid-fight: the lake's legendary is in the air, line tight, HUD and log in frame.
    cast.phase = PHASE.FIGHT;
    cast.fish = FISH[26]; // SUNCUP SOVEREIGN
    cast.kg = 15.72;
    cast.distance = 74;
    cast.tension = 63;
    cast.stamina = 41;
    cast.fishState = 'jump';
    cast.fishStateT = 0.4;
    cast.jumpT = 0.3;
    cast.bobberX = 0.72;
    state.message = 'SUNCUP SOVEREIGN on the line! It jumps — ease off, keep tension in the green!';
    return null;
  }
  if (shotName === 'catch') {
    cast.phase = PHASE.CAUGHT;
    cast.fish = FISH[25];
    cast.kg = 7.94;
    cast.distance = 96;
    cast.tension = 38;
    cast.jumpT = 0.32;
    cast.fishState = 'jump';
    const entry = recordCatch(state, FISH[25], 7.94, true); // Northern Pike, perfect
    checkQuests(state);
    state.message = 'A perfect Northern Pike! The creel is heavy and the day is rich.';
    return { fish: FISH[25], entry };
  }
  if (shotName === 'log') {
    // A well-filled book: 41 of 72 species across six waters.
    const extra = [1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16, 28, 29, 30, 31, 32, 33, 38, 39, 40, 41, 42, 43, 44];
    for (const id of extra) {
      if (!state.collection[id]) {
        const f = FISH[id];
        state.collection[id] = { count: 1 + (id % 4), bestKg: Math.round((f.minKg + (f.maxKg - f.minKg) * 0.55) * 100) / 100 };
      }
    }
    cast.phase = PHASE.WAITING;
    cast.bobberX = 0.62;
    cast.waitT = 1.4;
    cast.biteAt = 9;
    state.message = 'The Log Book: 41 of 72 species. The Deep still keeps its secrets.';
    return 'logbook-panel';
  }
  if (shotName === 'shop') {
    cast.phase = PHASE.WAITING;
    cast.bobberX = 0.5;
    cast.waitT = 1.1;
    cast.biteAt = 9;
    state.message = 'The tackle shop: 24 gear across rods, lures, boats and tackle.';
    return 'shop-panel';
  }
  return null;
}
