// Tideledger Angler — the cast, the bite and the reel fight.
// A catch needs reading, not mashing: reel while the fish rests, ease off while it runs.
import { fishInWater, RARITY_ORDER } from './data.js';
import { equippedGear, tackleBonuses, timeKey, weatherOf } from './state.js';

export const PHASE = {
  IDLE: 'idle', CHARGING: 'charging', CASTING: 'casting', WAITING: 'waiting',
  BITE: 'bite', FIGHT: 'fight', CAUGHT: 'caught', ESCAPED: 'escaped',
};

export function newCast() {
  return {
    phase: PHASE.IDLE, power: 0, powerDir: 1, bobberX: 0.55, bobberY: 0,
    castT: 0, waitT: 0, biteAt: 0, biteWindow: 0, fish: null, kg: 0,
    distance: 0, tension: 0, stamina: 100, fishState: 'rest', fishStateT: 0,
    greenTime: 0, fightTime: 0, jumpT: 0, nibble: 0, shadows: [],
  };
}

export function pickFish(state, rng, castQuality) {
  const pool = fishInWater(state.water);
  const lure = equippedGear(state, 'lure');
  const luck = tackleBonuses(state).luck + (lure ? lure.rare : 0);
  const tk = timeKey(state);
  const weights = pool.map((f) => {
    let w = [26, 15, 8, 3.2, 0.7][RARITY_ORDER.indexOf(f.rarity)];
    if (f.timePref === tk) w *= 2.1;
    if (f.timePref === 'any') w *= 1.25;
    if (f.rarity === 'legendary') w *= 0.4 + luck * 3 + castQuality * 0.8;
    else if (RARITY_ORDER.indexOf(f.rarity) >= 2) w *= 1 + luck * 2.2;
    return w;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = rng() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[0];
}

export function rollWeight(fish, rng, castQuality) {
  const span = fish.maxKg - fish.minKg;
  const bias = Math.pow(rng(), 1.6 - castQuality * 0.5);
  return fish.minKg + span * bias;
}

export function startCharge(cast) {
  cast.phase = PHASE.CHARGING;
  cast.power = 0; cast.powerDir = 1;
}

export function updateCharge(cast, dt) {
  cast.power += cast.powerDir * dt * 1.15;
  if (cast.power >= 1) { cast.power = 1; cast.powerDir = -1; }
  if (cast.power <= 0) { cast.power = 0; cast.powerDir = 1; }
}

export function releaseCast(state, cast, rng) {
  const rod = equippedGear(state, 'rod');
  const reach = 0.35 + cast.power * 0.5 * (rod ? rod.cast : 1);
  cast.bobberX = Math.min(0.96, reach);
  cast.castT = 0;
  cast.phase = PHASE.CASTING;
  cast.castQuality = 1 - Math.abs(cast.power - 0.78) * 1.4;
  cast.shadows = [];
  const lure = equippedGear(state, 'lure');
  const biteRate = (lure ? lure.bite : 1) * weatherOf(state).bite;
  cast.biteAt = (2.2 + rng() * 4.5) / biteRate;
  cast.waitT = 0;
}

export function updateWaiting(state, cast, dt, rng) {
  cast.waitT += dt;
  cast.nibble = Math.max(0, cast.nibble - dt * 2);
  if (cast.waitT > cast.biteAt - 1.2 && rng() < dt * 1.4) cast.nibble = 1;
  if (cast.waitT >= cast.biteAt) {
    cast.fish = pickFish(state, rng, cast.castQuality || 0.5);
    cast.kg = rollWeight(cast.fish, rng, cast.castQuality || 0.5);
    cast.phase = PHASE.BITE;
    const alarm = state.tackleOwned.includes('tack5') ? 0.35 : 0;
    cast.biteWindow = 0.95 + alarm;
    return 'bite';
  }
  return null;
}

export function hookFish(state, cast) {
  if (cast.phase !== PHASE.BITE) return false;
  cast.phase = PHASE.FIGHT;
  cast.distance = 55 + cast.bobberX * 35;
  cast.tension = 25;
  cast.stamina = 60 + cast.fish.fight * 9;
  cast.fishState = 'rest';
  cast.fishStateT = 0.8;
  cast.greenTime = 0;
  cast.fightTime = 0;
  return true;
}

export function missBite(cast) {
  cast.phase = PHASE.ESCAPED;
  cast.escapeReason = 'The bite passed. Watch the bobber, strike on the splash.';
}

export function updateFight(state, cast, dt, reeling, rng) {
  const fish = cast.fish;
  const rod = equippedGear(state, 'rod');
  const line = tackleBonuses(state).line * (rod ? rod.tension : 1);
  cast.fightTime += dt;
  cast.fishStateT -= dt;
  cast.jumpT = Math.max(0, cast.jumpT - dt);
  if (cast.fishStateT <= 0) {
    const roll = rng();
    if (cast.stamina < 25) { cast.fishState = 'rest'; cast.fishStateT = 1.2 + rng(); }
    else if (roll < 0.42) { cast.fishState = 'run'; cast.fishStateT = 0.7 + rng() * 0.9; }
    else if (roll < 0.55) { cast.fishState = 'jump'; cast.fishStateT = 0.55; cast.jumpT = 0.55; }
    else { cast.fishState = 'rest'; cast.fishStateT = 0.8 + rng() * 0.9; }
  }
  const strength = fish.fight * fish.runSpeed;
  if (cast.fishState === 'run') {
    cast.distance += strength * dt * 2.6;
    cast.stamina -= dt * 7;
    cast.tension += (reeling ? 34 : 9) * dt * (strength / line) * 0.55;
  } else if (cast.fishState === 'jump') {
    cast.tension += (reeling ? 46 : 4) * dt * (strength / line) * 0.55;
    cast.stamina -= dt * 5;
  } else {
    cast.stamina -= dt * 2.2;
    cast.tension += (reeling ? 7 : -26) * dt;
  }
  if (reeling && cast.fishState !== 'run') {
    cast.distance -= (9 + (rod ? rod.cast * 4 : 4)) * dt * (1.25 - fish.fight * 0.045);
  }
  if (reeling && cast.fishState === 'run') cast.distance -= 1.2 * dt;
  cast.tension = Math.max(0, Math.min(115, cast.tension));
  cast.distance = Math.max(0, Math.min(130, cast.distance));
  if (cast.tension >= 45 && cast.tension <= 78) cast.greenTime += dt;
  if (cast.tension >= 100) {
    cast.phase = PHASE.ESCAPED;
    cast.escapeReason = cast.fishState === 'jump'
      ? 'It jumped and shook the hook. Ease off while a fish is in the air.'
      : 'The line sang, then snapped. Ease off while the fish runs.';
    return 'escaped';
  }
  if (cast.distance >= 128) {
    cast.phase = PHASE.ESCAPED;
    cast.escapeReason = 'It ran to the far bank and slipped the hook. Reel during its rests.';
    return 'escaped';
  }
  if (cast.distance <= 2) {
    cast.phase = PHASE.CAUGHT;
    cast.perfect = cast.fightTime > 0 && cast.greenTime / cast.fightTime >= 0.55;
    return 'caught';
  }
  return null;
}

export function fightHint(cast) {
  if (cast.phase === PHASE.CHARGING) return 'Release to cast — the sweet spot is near 78% power.';
  if (cast.phase === PHASE.WAITING) return cast.nibble > 0.3 ? 'Nibbles… get ready…' : 'Watch the bobber. Strike the moment it dives.';
  if (cast.phase === PHASE.BITE) return 'BITE! Strike now — SPACE or click!';
  if (cast.phase === PHASE.FIGHT) {
    if (cast.fishState === 'run') return 'It runs! Ease off — let the drag work.';
    if (cast.fishState === 'jump') return 'It jumps! Stop reeling or the hook shakes free.';
    return 'It rests — reel now, keep tension in the green.';
  }
  return '';
}
