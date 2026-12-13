// Tideledger Angler — game state, day cycle, economy, quests and derbies.
import { FISH, WATERS, GEAR, QUESTS, DERBIES, RIVALS, SEASONS, TIMES, WEATHERS, RARITY_ORDER } from './data.js';

export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function freshState(seed) {
  return {
    seed,
    day: 1,
    timeIndex: 0, // Dawn
    weatherIndex: 0,
    coins: 40,
    xp: 0,
    level: 1,
    water: 0,
    owned: { rod1: true, lure1: true, boat0: true },
    equipped: { rod: 'rod1', lure: 'lure1', boat: 'boat0' },
    tackleOwned: [],
    log: [],            // {fishId, kg, value, day, time, perfect, sold}
    collection: {},     // fishId -> {count, bestKg}
    catchesToday: 0,
    dayWorth: 0,
    totalCatches: 0,
    totalKg: 0,
    coinsEarned: 0,
    perfectCatches: 0,
    dawnCatches: 0,
    nightCatches: 0,
    rainCatches: 0,
    watersCaught: {},
    questsDone: {},
    derby: null,        // {id, castsLeft, mine, rivals:[{name,score}], finished}
    derbyWins: 0,
    castsThisDayPart: 0,
    message: 'Hold SPACE or the mouse to charge a cast, release to throw.',
    lastCatch: null,
  };
}

export function seasonOf(state) {
  return SEASONS[Math.floor((state.day - 1) / 7) % 4];
}

export function timeOf(state) {
  return TIMES[state.timeIndex];
}

export function weatherOf(state) {
  return WEATHERS[state.weatherIndex];
}

export function timeKey(state) {
  const t = timeOf(state).toLowerCase();
  if (t === 'dawn') return 'dawn';
  if (t === 'dusk') return 'dusk';
  if (t === 'night') return 'night';
  return 'day';
}

export function equippedGear(state, slot) {
  return GEAR.find((g) => g.id === state.equipped[slot]);
}

export function tackleBonuses(state) {
  let line = 1, luck = 0;
  for (const id of state.tackleOwned) {
    const g = GEAR.find((x) => x.id === id);
    if (g) { line *= g.line || 1; luck += g.luck || 0; }
  }
  return { line, luck };
}

export function boatTierOf(state) {
  const b = equippedGear(state, 'boat');
  return b ? b.boatTier : 0;
}

export function waterUnlocked(state, index) {
  const w = WATERS[index];
  return state.level >= w.unlockLevel && boatTierOf(state) >= w.boatTier;
}

export function xpForLevel(level) {
  return 60 + (level - 1) * 55;
}

export function gainXp(state, amount) {
  state.xp += amount;
  let levelled = false;
  while (state.xp >= xpForLevel(state.level)) {
    state.xp -= xpForLevel(state.level);
    state.level += 1;
    levelled = true;
  }
  return levelled;
}

export function advanceTime(state, rng) {
  state.castsThisDayPart += 1;
  if (state.castsThisDayPart >= 4) {
    state.castsThisDayPart = 0;
    state.timeIndex += 1;
    if (state.timeIndex >= TIMES.length) {
      state.timeIndex = TIMES.length - 1;
      state.message = 'Night has fallen. Sell the creel and sleep to start a new day.';
    } else if (rng() < 0.45) {
      state.weatherIndex = Math.floor(rng() * WEATHERS.length);
    }
  }
}

export function startNextDay(state, rng) {
  state.day += 1;
  state.timeIndex = 0;
  state.castsThisDayPart = 0;
  state.catchesToday = 0;
  state.dayWorth = 0;
  state.weatherIndex = Math.floor(rng() * WEATHERS.length);
  state.message = `Day ${state.day} dawns over ${WATERS[state.water].name}. ${weatherOf(state).name} skies.`;
  maybeStartDerby(state, rng);
}

export function maybeStartDerby(state, rng) {
  if (state.derby && !state.derby.finished) return;
  if (state.day % 3 === 0) {
    const d = DERBIES[Math.floor(rng() * DERBIES.length)];
    state.derby = {
      id: d.id, castsLeft: d.casts, finished: false,
      mine: 0, myBest: 0, myCount: 0, myRarest: -1,
      rivals: RIVALS.map((name) => ({ name, score: 0, skill: 0.5 + rng() * 0.9 })),
    };
    state.message = `Derby day! ${d.name} at ${WATERS[d.water].name} — ${d.blurb} Prize ${d.prize} coins.`;
  }
}

export function derbyScoreFor(state, entry) {
  const d = DERBIES[state.derby.id];
  if (d.metric === 'heaviest') return entry.kg;
  if (d.metric === 'most') return 1;
  return RARITY_ORDER.indexOf(FISH[entry.fishId].rarity) + entry.kg / 100;
}

export function recordCatch(state, fish, kg, perfect) {
  const luck = tackleBonuses(state).luck;
  let value = Math.round(fish.pricePerKg * kg * (1 + luck));
  if (perfect) value = Math.round(value * 1.5);
  const firstOfSpecies = !state.collection[fish.id];
  if (firstOfSpecies) value += 15;
  const entry = { fishId: fish.id, kg: Math.round(kg * 100) / 100, value, day: state.day, time: timeOf(state), perfect, sold: false };
  state.log.push(entry);
  const col = state.collection[fish.id] || { count: 0, bestKg: 0 };
  col.count += 1; col.bestKg = Math.max(col.bestKg, entry.kg);
  state.collection[fish.id] = col;
  state.catchesToday += 1;
  state.dayWorth += value;
  state.totalCatches += 1;
  state.totalKg = Math.round((state.totalKg + entry.kg) * 100) / 100;
  if (perfect) state.perfectCatches += 1;
  const tk = timeKey(state);
  if (tk === 'dawn') state.dawnCatches += 1;
  if (tk === 'night') state.nightCatches += 1;
  if (weatherOf(state).name === 'Rain') state.rainCatches += 1;
  state.watersCaught[fish.water] = true;
  const xpGain = 4 + RARITY_ORDER.indexOf(fish.rarity) * 4 + (perfect ? 3 : 0) + (firstOfSpecies ? 6 : 0);
  const levelled = gainXp(state, xpGain);
  state.lastCatch = { ...entry, firstOfSpecies, xpGain, levelled };
  if (state.derby && !state.derby.finished && fish.water === DERBIES[state.derby.id].water) {
    const d = DERBIES[state.derby.id];
    state.derby.myCount += 1;
    state.derby.myBest = Math.max(state.derby.myBest, entry.kg);
    state.derby.myRarest = Math.max(state.derby.myRarest, RARITY_ORDER.indexOf(fish.rarity));
    state.derby.mine = d.metric === 'heaviest' ? state.derby.myBest : d.metric === 'most' ? state.derby.myCount : state.derby.myRarest + state.derby.myBest / 100;
  }
  return entry;
}

export function useDerbyCast(state, rng) {
  if (!state.derby || state.derby.finished) return null;
  if (state.water !== DERBIES[state.derby.id].water) return null;
  state.derby.castsLeft -= 1;
  const d = DERBIES[state.derby.id];
  for (const r of state.derby.rivals) {
    if (rng() < 0.55) {
      const base = d.metric === 'most' ? 1 : d.metric === 'rarest' ? Math.floor(rng() * 3) : Math.round((0.4 + rng() * 4.5) * r.skill * 100) / 100;
      r.score = d.metric === 'most' ? r.score + base : Math.max(r.score, base);
    }
  }
  if (state.derby.castsLeft <= 0) {
    state.derby.finished = true;
    const bestRival = Math.max(...state.derby.rivals.map((r) => r.score));
    const won = state.derby.mine > bestRival;
    if (won) { state.coins += d.prize; state.derbyWins += 1; }
    return { won, prize: d.prize, bestRival };
  }
  return null;
}

export function sellCreel(state) {
  let total = 0, count = 0;
  for (const e of state.log) {
    if (!e.sold) { total += e.value; count += 1; e.sold = true; }
  }
  state.coins += total;
  state.coinsEarned += total;
  return { total, count };
}

export function questProgress(state, quest) {
  switch (quest.kind) {
    case 'catchInWater': {
      const wi = QUESTS.indexOf(quest) % 8;
      return state.log.filter((e) => FISH[e.fishId].water === wi).length;
    }
    case 'speciesInWater': {
      const wi = (QUESTS.indexOf(quest) - 8) % 8;
      return Object.keys(state.collection).filter((id) => FISH[id].water === wi).length;
    }
    case 'totalCatches': return state.totalCatches;
    case 'totalKg': return Math.floor(state.totalKg);
    case 'singleKg': return state.log.reduce((m, e) => Math.max(m, e.kg), 0);
    case 'rarity': return state.log.some((e) => RARITY_ORDER.indexOf(FISH[e.fishId].rarity) >= 2) ? 1 : 0;
    case 'epic': return state.log.some((e) => FISH[e.fishId].rarity === 'epic') ? 1 : 0;
    case 'legendary': return state.log.some((e) => FISH[e.fishId].rarity === 'legendary') ? 1 : 0;
    case 'perfect': return state.perfectCatches;
    case 'dawnCatches': return state.dawnCatches;
    case 'nightCatches': return state.nightCatches;
    case 'rainCatches': return state.rainCatches;
    case 'species': return Object.keys(state.collection).length;
    case 'watersVisited': return Object.keys(state.watersCaught).length;
    case 'derbyWins': return state.derbyWins;
    case 'coinsEarned': return state.coinsEarned;
    default: return 0;
  }
}

export function checkQuests(state) {
  const completed = [];
  for (const q of QUESTS) {
    if (state.questsDone[q.id]) continue;
    if (questProgress(state, q) >= q.target) {
      state.questsDone[q.id] = true;
      state.coins += q.reward;
      completed.push(q);
    }
  }
  return completed;
}

export function buyGear(state, gearId) {
  const g = GEAR.find((x) => x.id === gearId);
  if (!g) return { ok: false, why: 'No such gear.' };
  if (state.owned[gearId] || state.tackleOwned.includes(gearId)) {
    if (g.slot !== 'tackle') state.equipped[g.slot] = gearId;
    return { ok: true, why: `${g.name} equipped.` };
  }
  if (state.coins < g.price) return { ok: false, why: `Need ${g.price} coins for ${g.name}.` };
  state.coins -= g.price;
  if (g.slot === 'tackle') state.tackleOwned.push(gearId);
  else { state.owned[gearId] = true; state.equipped[g.slot] = gearId; }
  return { ok: true, why: `Bought ${g.name}.` };
}

export function saveState(state) {
  try { localStorage.setItem('tideledger-save-v1', JSON.stringify(state)); } catch (e) { /* hosted pages may refuse storage */ }
}

export function loadState() {
  try {
    const raw = localStorage.getItem('tideledger-save-v1');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed.day !== 'number') return null;
    return parsed;
  } catch (e) { return null; }
}
