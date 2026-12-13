// Tideledger Angler — DOM interface: HUD, catch log, shop, log book, quests and derbies.
import { FISH, WATERS, GEAR, QUESTS, DERBIES, RARITY_COLOUR, gearBySlot } from './data.js';
import { seasonOf, timeOf, weatherOf, xpForLevel, waterUnlocked, questProgress, equippedGear } from './state.js';

function el(id) { return document.getElementById(id); }
function esc(text) { return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

export function renderHud(state, cast) {
  el('hud-day').textContent = `Day ${state.day} · ${seasonOf(state)}`;
  el('hud-time').textContent = `${timeOf(state)} · ${weatherOf(state).icon} ${weatherOf(state).name}`;
  el('hud-coins').textContent = `${state.coins} coins`;
  el('hud-level').textContent = `Lv ${state.level}`;
  el('hud-xp-fill').style.width = `${Math.min(100, (state.xp / xpForLevel(state.level)) * 100)}%`;
  el('hud-catches').textContent = `Catches today: ${state.catchesToday}`;
  el('hud-worth').textContent = `Day worth: ${state.dayWorth} coins`;
  el('hud-species').textContent = `Species logged: ${Object.keys(state.collection).length}/72`;
  el('message').textContent = state.message;
  const power = el('power-fill');
  power.style.width = `${cast.phase === 'charging' ? cast.power * 100 : 0}%`;
  el('power-box').style.display = cast.phase === 'charging' || cast.phase === 'casting' ? 'block' : 'none';
  const tensionBox = el('tension-box');
  if (cast.phase === 'fight') {
    tensionBox.style.display = 'block';
    el('tension-needle').style.left = `${Math.min(100, cast.tension)}%`;
    el('distance-fill').style.width = `${Math.max(0, 100 - (cast.distance / 130) * 100)}%`;
    el('fight-fish').textContent = `${cast.fish.name} · ${cast.kg.toFixed(2)} kg · ${cast.fishState === 'run' ? 'RUNNING' : cast.fishState === 'jump' ? 'JUMPING' : 'resting'}`;
  } else {
    tensionBox.style.display = 'none';
  }
}

export function renderLog(state) {
  const rows = state.log.slice(-5).reverse().map((e) => {
    const f = FISH[e.fishId];
    return `<div class="log-row"><span class="rarity" style="color:${RARITY_COLOUR[f.rarity]}">●</span>
      <span class="log-name">${esc(f.name)}</span>
      <span class="log-meta">${e.kg.toFixed(2)} kg · ${e.value}c${e.perfect ? ' · PERFECT' : ''}${e.sold ? ' · sold' : ''}</span></div>`;
  }).join('');
  const unsold = state.log.filter((e) => !e.sold);
  const unsoldValue = unsold.reduce((a, e) => a + e.value, 0);
  el('catch-log').innerHTML = rows || '<div class="log-row dim">No fish yet today. The water is waiting.</div>';
  el('creel-line').textContent = `Creel: ${unsold.length} fish worth ${unsoldValue} coins · Day worth ${state.dayWorth} coins`;
}

export function renderWaters(state, onPick) {
  const box = el('waters');
  box.innerHTML = '';
  WATERS.forEach((w, i) => {
    const unlocked = waterUnlocked(state, i);
    const btn = document.createElement('button');
    btn.className = 'water-btn' + (state.water === i ? ' active' : '') + (unlocked ? '' : ' locked');
    btn.textContent = unlocked ? `${i + 1}. ${w.name}` : `${i + 1}. ${w.name} — Lv ${w.unlockLevel}${w.boatTier ? ` + boat ${w.boatTier}` : ''}`;
    btn.title = w.blurb;
    btn.disabled = !unlocked;
    btn.addEventListener('click', () => onPick(i));
    box.appendChild(btn);
  });
  el('water-blurb').textContent = WATERS[state.water].blurb;
}

export function renderQuests(state) {
  const active = QUESTS.filter((q) => !state.questsDone[q.id]).slice(0, 3);
  const doneCount = Object.keys(state.questsDone).length;
  el('quest-head').textContent = `Quests ${doneCount}/36`;
  el('quests').innerHTML = active.map((q) => {
    const p = Math.min(questProgress(state, q), q.target);
    return `<div class="quest-row"><div class="quest-name">${esc(q.name)} <span class="quest-reward">+${q.reward}c</span></div>
      <div class="quest-detail">${esc(q.detail)} (${typeof p === 'number' ? Math.floor(p * 10) / 10 : p}/${q.target})</div></div>`;
  }).join('') || '<div class="quest-row">All 36 quests complete. Master of the Tideledger.</div>';
}

export function renderDerby(state) {
  const box = el('derby-box');
  if (!state.derby) {
    box.innerHTML = '<div class="derby-title">Derbies</div><div class="dim">A derby runs every 3rd day across 6 venues. Next derby: day ' + (Math.ceil((state.day + 1) / 3) * 3) + '.</div>';
    return;
  }
  const d = DERBIES[state.derby.id];
  const standings = [{ name: 'You', score: state.derby.mine }, ...state.derby.rivals]
    .sort((a, b) => b.score - a.score)
    .map((r, i) => `<div class="derby-row${r.name === 'You' ? ' you' : ''}">${i + 1}. ${esc(r.name)} — ${Math.round(r.score * 100) / 100}</div>`)
    .join('');
  box.innerHTML = `<div class="derby-title">${esc(d.name)} · ${WATERS[d.water].name}</div>
    <div class="dim">${esc(d.blurb)} Prize ${d.prize} coins · ${state.derby.finished ? 'Finished' : `${state.derby.castsLeft} casts left`}</div>${standings}`;
}

export function renderShop(state, onBuy) {
  const box = el('shop-grid');
  box.innerHTML = '';
  for (const slot of ['rod', 'lure', 'boat', 'tackle']) {
    const head = document.createElement('div');
    head.className = 'shop-head';
    head.textContent = { rod: 'Rods (6)', lure: 'Lures (6)', boat: 'Boats (4)', tackle: 'Tackle (8)' }[slot];
    box.appendChild(head);
    for (const g of gearBySlot(slot)) {
      const owned = slot === 'tackle' ? state.tackleOwned.includes(g.id) : !!state.owned[g.id];
      const equipped = slot !== 'tackle' && state.equipped[slot] === g.id;
      const item = document.createElement('div');
      item.className = 'shop-item' + (equipped ? ' equipped' : '');
      item.innerHTML = `<div class="shop-name">${esc(g.name)}</div><div class="shop-blurb">${esc(g.blurb)}</div>
        <div class="shop-price">${owned ? (equipped ? 'Equipped' : slot === 'tackle' ? 'Owned' : 'Equip') : `${g.price} coins`}</div>`;
      const btn = document.createElement('button');
      btn.textContent = owned ? (equipped ? 'Equipped' : 'Equip') : 'Buy';
      btn.disabled = equipped || (!owned && state.coins < g.price);
      btn.addEventListener('click', () => onBuy(g.id));
      item.appendChild(btn);
      box.appendChild(item);
    }
  }
  el('shop-coins').textContent = `You have ${state.coins} coins · Rod: ${equippedGear(state, 'rod').name} · Lure: ${equippedGear(state, 'lure').name} · Boat: ${equippedGear(state, 'boat').name}`;
}

export function renderLogBook(state) {
  const found = Object.keys(state.collection).length;
  el('logbook-head').textContent = `Log Book — ${found}/72 species`;
  el('logbook-grid').innerHTML = FISH.map((f) => {
    const col = state.collection[f.id];
    if (!col) return `<div class="book-cell unknown"><div class="book-name">???</div><div class="book-meta">${WATERS[f.water].name}</div></div>`;
    return `<div class="book-cell"><div class="book-name" style="color:${RARITY_COLOUR[f.rarity]}">${esc(f.name)}</div>
      <div class="book-meta">${WATERS[f.water].name} · best ${col.bestKg.toFixed(2)} kg · x${col.count}</div></div>`;
  }).join('');
}

export function showCatchCard(state, fish, entry) {
  const card = el('catch-card');
  card.style.display = 'block';
  el('catch-title').textContent = entry.perfect ? 'PERFECT CATCH!' : 'Caught!';
  el('catch-title').style.color = RARITY_COLOUR[fish.rarity];
  el('catch-name').textContent = fish.name;
  el('catch-meta').textContent = `${fish.rarity.toUpperCase()} · ${entry.kg.toFixed(2)} kg · ${entry.value} coins · +${state.lastCatch.xpGain} XP${state.lastCatch.firstOfSpecies ? ' · NEW SPECIES!' : ''}`;
  el('catch-blurb').textContent = fish.blurb;
  el('catch-day').textContent = `Catches today: ${state.catchesToday} · Day worth: ${state.dayWorth} coins`;
}

export function hideCatchCard() { el('catch-card').style.display = 'none'; }

export function setPanel(name) {
  for (const p of ['shop-panel', 'logbook-panel']) el(p).style.display = 'none';
  if (name) el(name).style.display = 'block';
}

export function currentPanel() {
  if (el('shop-panel').style.display === 'block') return 'shop-panel';
  if (el('logbook-panel').style.display === 'block') return 'logbook-panel';
  return null;
}
