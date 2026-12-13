// Tideledger Angler — main loop and input.
// 72 fish · 8 waters · 36 quests · 24 gear · 6 derbies. Cast, hook, fight, sell, upgrade, sleep.
import { FISH, WATERS, DERBIES } from './data.js';
import {
  freshState, loadState, saveState, makeRng, recordCatch, sellCreel, checkQuests,
  buyGear, advanceTime, startNextDay, useDerbyCast, waterUnlocked, maybeStartDerby,
} from './state.js';
import {
  PHASE, newCast, startCharge, updateCharge, releaseCast, updateWaiting,
  hookFish, missBite, updateFight, fightHint,
} from './fishing.js';
import { renderScene, spawnSplash, VIEW_W, VIEW_H } from './render.js';
import {
  renderHud, renderLog, renderWaters, renderQuests, renderDerby, renderShop,
  renderLogBook, showCatchCard, hideCatchCard, setPanel, currentPanel,
} from './ui.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 0) || (shotName ? 7 : (Date.now() % 100000));
const rng = makeRng(seed * 2654435761);

let state = shotName ? freshState(seed) : (loadState() || freshState(seed));
if (!shotName && state.day === 1 && state.totalCatches === 0) maybeStartDerby(state, rng);
const cast = newCast();
let stagedCatch = null;
if (shotName) {
  const staged = stageShot(state, cast, shotName);
  if (staged && staged.fish) stagedCatch = staged;
  else if (typeof staged === 'string') setPanel(staged);
}

const canvas = document.getElementById('game-canvas');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

let held = false;
let reelTick = 0;
let elapsed = 0;

function refreshPanels() {
  renderLog(state);
  renderWaters(state, pickWater);
  renderQuests(state);
  renderDerby(state);
  renderShop(state, buy);
  renderLogBook(state);
}

function pickWater(index) {
  if (!waterUnlocked(state, index)) return;
  if (cast.phase === PHASE.FIGHT) return;
  state.water = index;
  cast.phase = PHASE.IDLE;
  hideCatchCard();
  state.message = `${WATERS[index].name}. ${WATERS[index].blurb}`;
  refreshPanels();
}

function buy(gearId) {
  const result = buyGear(state, gearId);
  state.message = result.why;
  if (result.ok) sfx.coin();
  refreshPanels();
  saveState(state);
}

function doSell() {
  const { total, count } = sellCreel(state);
  if (count === 0) { state.message = 'The creel is empty. Catch something first.'; return; }
  state.message = `Sold ${count} fish for ${total} coins. Day worth so far: ${state.dayWorth} coins.`;
  sfx.coin();
  const done = checkQuests(state);
  if (done.length) { sfx.quest(); state.message += ` Quest complete: ${done.map((q) => q.name).join(', ')}!`; }
  refreshPanels();
  saveState(state);
}

function doNextDay() {
  const sold = sellCreel(state);
  startNextDay(state, rng);
  cast.phase = PHASE.IDLE;
  hideCatchCard();
  if (sold.count) state.message += ` Yesterday's creel sold for ${sold.total} coins.`;
  refreshPanels();
  saveState(state);
}

function pressAction() {
  if (currentPanel()) { setPanel(null); return; }
  hideCatchCard();
  if (cast.phase === PHASE.IDLE || cast.phase === PHASE.CAUGHT || cast.phase === PHASE.ESCAPED) {
    startCharge(cast);
  } else if (cast.phase === PHASE.BITE) {
    if (hookFish(state, cast)) {
      sfx.splash();
      spawnSplash(300 + cast.bobberX * 600, 336, 14);
      state.message = `Hooked! A ${cast.fish.name} — read the fish: reel on rests, ease on runs.`;
    }
  }
}

function releaseAction() {
  if (cast.phase === PHASE.CHARGING) {
    releaseCast(state, cast, rng);
    sfx.cast();
    state.message = 'Cast away. Watch the bobber…';
  }
}

function onCaught() {
  const entry = recordCatch(state, cast.fish, cast.kg, cast.perfect);
  const fish = cast.fish;
  sfx.caught(fish.rarity === 'legendary');
  spawnSplash(320, 336, 20, '#ffe9a8');
  showCatchCard(state, fish, entry);
  state.message = `${entry.perfect ? 'Perfect catch! ' : ''}${fish.name}, ${entry.kg.toFixed(2)} kg — worth ${entry.value} coins. Catches today: ${state.catchesToday}.`;
  if (state.lastCatch.levelled) { sfx.levelUp(); state.message += ` Level ${state.level}! New waters may be open.`; }
  const done = checkQuests(state);
  if (done.length) { sfx.quest(); state.message += ` Quest complete: ${done.map((q) => q.name).join(', ')} (+${done.reduce((a, q) => a + q.reward, 0)}c).`; }
  const derbyResult = useDerbyCast(state, rng);
  if (derbyResult) {
    state.message += derbyResult.won
      ? ` Derby won! +${derbyResult.prize} coins.`
      : ` Derby over — best rival scored ${Math.round(derbyResult.bestRival * 100) / 100}.`;
    if (derbyResult.won) sfx.quest();
  }
  advanceTime(state, rng);
  refreshPanels();
  saveState(state);
}

function onEscaped() {
  sfx.snap();
  state.message = cast.escapeReason || 'It got away.';
  const derbyResult = useDerbyCast(state, rng);
  if (derbyResult) state.message += derbyResult.won ? ` Derby won anyway! +${derbyResult.prize} coins.` : ' Derby over.';
  advanceTime(state, rng);
  refreshPanels();
  saveState(state);
}

function step(dt) {
  elapsed += dt;
  if (cast.phase === PHASE.CHARGING) updateCharge(cast, dt);
  if (cast.phase === PHASE.CASTING) {
    cast.castT += dt;
    if (cast.castT >= 0.7) { cast.phase = PHASE.WAITING; sfx.splash(); spawnSplash(300 + cast.bobberX * 600, 336, 8); }
  }
  if (cast.phase === PHASE.WAITING) {
    const wasNibble = cast.nibble;
    const event = updateWaiting(state, cast, dt, rng);
    if (cast.nibble > 0.9 && wasNibble <= 0.9) sfx.nibble();
    if (event === 'bite') { sfx.bite(); state.message = fightHint(cast); }
  }
  if (cast.phase === PHASE.BITE) {
    cast.biteWindow -= dt;
    if (cast.biteWindow <= 0) { missBite(cast); onEscaped(); }
  }
  if (cast.phase === PHASE.FIGHT) {
    const before = cast.fishState;
    const event = updateFight(state, cast, dt, held, rng);
    if (cast.fishState === 'run' && before !== 'run') sfx.run();
    if (held) { reelTick += dt; if (reelTick > 0.09) { reelTick = 0; sfx.reel(); } }
    if (event === 'caught') onCaught();
    if (event === 'escaped') onEscaped();
    if (cast.phase === PHASE.FIGHT) state.message = fightHint(cast);
  }
}

let lastTs = 0;
function frame(ts) {
  const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;
  step(dt);
  renderScene(ctx, state, cast, elapsed, dt);
  renderHud(state, cast);
  requestAnimationFrame(frame);
}

canvas.addEventListener('mousedown', (e) => { e.preventDefault(); held = true; pressAction(); });
window.addEventListener('mouseup', () => { held = false; releaseAction(); });
canvas.addEventListener('touchstart', (e) => { e.preventDefault(); held = true; pressAction(); }, { passive: false });
window.addEventListener('touchend', () => { held = false; releaseAction(); });

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  if (key === ' ' || key === 'spacebar') { e.preventDefault(); held = true; pressAction(); }
  else if (key >= '1' && key <= '8') pickWater(Number(key) - 1);
  else if (key === 's') doSell();
  else if (key === 'n') doNextDay();
  else if (key === 'b') { setPanel(currentPanel() === 'shop-panel' ? null : 'shop-panel'); refreshPanels(); }
  else if (key === 'l') { setPanel(currentPanel() === 'logbook-panel' ? null : 'logbook-panel'); refreshPanels(); }
  else if (key === 'm') { setMuted(!isMuted()); state.message = isMuted() ? 'Sound off.' : 'Sound on.'; }
  else if (key === 'arrowleft' && cast.phase === PHASE.IDLE) pickWater(Math.max(0, state.water - 1));
  else if (key === 'arrowright' && cast.phase === PHASE.IDLE) pickWater(Math.min(WATERS.length - 1, state.water + 1));
});
window.addEventListener('keyup', (e) => {
  if (e.key === ' ' || e.key.toLowerCase() === 'spacebar') { held = false; releaseAction(); }
});

document.getElementById('btn-cast').addEventListener('click', () => {
  if (cast.phase === PHASE.CHARGING) releaseAction();
  else pressAction();
});
document.getElementById('btn-sell').addEventListener('click', doSell);
document.getElementById('btn-day').addEventListener('click', doNextDay);
document.getElementById('btn-shop').addEventListener('click', () => { setPanel(currentPanel() === 'shop-panel' ? null : 'shop-panel'); refreshPanels(); });
document.getElementById('btn-log').addEventListener('click', () => { setPanel(currentPanel() === 'logbook-panel' ? null : 'logbook-panel'); refreshPanels(); });
document.getElementById('btn-sound').addEventListener('click', () => { setMuted(!isMuted()); state.message = isMuted() ? 'Sound off.' : 'Sound on.'; });
document.getElementById('catch-close').addEventListener('click', hideCatchCard);
document.getElementById('shop-close').addEventListener('click', () => setPanel(null));
document.getElementById('logbook-close').addEventListener('click', () => setPanel(null));

if (stagedCatch) showCatchCard(state, stagedCatch.fish, stagedCatch.entry);
refreshPanels();
renderHud(state, cast);
requestAnimationFrame(frame);

// Headless playtest hook: lets a script drive the real loop without a human.
window.__tideledger = { state, cast, pressAction, releaseAction, step, doSell, doNextDay, pickWater, buy, PHASE, FISH, DERBIES };
