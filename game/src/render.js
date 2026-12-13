// Tideledger Angler — canvas rendering: sky, water, angler, line and fish.
import { WATERS, FISH } from './data.js';
import { PHASE } from './fishing.js';
import { timeKey, weatherOf } from './state.js';

export const VIEW_W = 960;
export const VIEW_H = 540;
const SURFACE_Y = 330;
const ANGLER_X = 150;

const particles = [];
export function spawnSplash(x, y, count, colour) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x, y, vx: (Math.sin(i * 12.9898) * 60) + (i % 5 - 2) * 22,
      vy: -60 - (i % 7) * 18, life: 0.7, t: 0, colour: colour || '#dff6ff',
    });
  }
}

function lerpColour(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const m = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${m[0]},${m[1]},${m[2]})`;
}

function skyColours(state) {
  const w = WATERS[state.water];
  const tk = timeKey(state);
  if (state.water === 7 || tk === 'night') return ['#101c3e', '#2c3e6e'];
  if (tk === 'dawn') return ['#f2a65e', '#fde3b8'];
  if (tk === 'dusk') return ['#7a5aa8', '#f2a56e'];
  const grey = weatherOf(state).name === 'Overcast' || weatherOf(state).name === 'Rain' ? 0.45 : 0;
  return [lerpColour(w.sky[0], '#8a97a3', grey), lerpColour(w.sky[1], '#c8cfd4', grey)];
}

function drawSky(ctx, state, t) {
  const [top, bot] = skyColours(state);
  const grad = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  grad.addColorStop(0, top); grad.addColorStop(1, bot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, SURFACE_Y);
  const tk = timeKey(state);
  const night = state.water === 7 || tk === 'night';
  if (night) {
    ctx.fillStyle = '#f4f0d8';
    ctx.beginPath(); ctx.arc(820, 74, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = top;
    ctx.beginPath(); ctx.arc(808, 66, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 46; i++) {
      const x = (i * 173) % VIEW_W, y = (i * 67) % 190;
      ctx.fillRect(x, y, 2, 2);
    }
  } else {
    const sunX = tk === 'dawn' ? 210 : tk === 'dusk' ? 790 : 700;
    const sunY = tk === 'dawn' || tk === 'dusk' ? 210 : 84;
    ctx.fillStyle = tk === 'dawn' || tk === 'dusk' ? '#ffb35c' : '#fff3b0';
    ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,243,176,0.3)';
    ctx.beginPath(); ctx.arc(sunX, sunY, 54, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 230 + t * (6 + i * 2)) % (VIEW_W + 240)) - 120;
    const cy = 52 + i * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 58, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 36, cy + 6, 42, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHills(ctx, state, t) {
  const w = WATERS[state.water];
  ctx.fillStyle = w.hill;
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    ctx.lineTo(x, SURFACE_Y - 46 - Math.sin(x * 0.011 + state.water * 2.1) * 26 - Math.sin(x * 0.003) * 12);
  }
  ctx.lineTo(VIEW_W, SURFACE_Y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(20,50,30,0.55)';
  for (let i = 0; i < 9; i++) {
    const x = 330 + i * 74 + Math.sin(i * 7.3) * 12;
    const y = SURFACE_Y - 40 - Math.sin(x * 0.011 + state.water * 2.1) * 26;
    ctx.beginPath();
    ctx.moveTo(x, y - 34); ctx.lineTo(x - 13, y + 4); ctx.lineTo(x + 13, y + 4);
    ctx.closePath(); ctx.fill();
  }
  if (state.water === 6) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.moveTo(560, SURFACE_Y - 118); ctx.lineTo(530, SURFACE_Y - 78); ctx.lineTo(592, SURFACE_Y - 78);
    ctx.closePath(); ctx.fill();
  }
  if (state.water === 5) {
    ctx.fillStyle = 'rgba(255,157,122,0.75)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(420 + i * 88, SURFACE_Y + 46 + (i % 3) * 22, 26, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawWater(ctx, state, t) {
  const w = WATERS[state.water];
  const grad = ctx.createLinearGradient(0, SURFACE_Y, 0, VIEW_H);
  grad.addColorStop(0, w.water[0]); grad.addColorStop(1, w.water[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, SURFACE_Y, VIEW_W, VIEW_H - SURFACE_Y);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 16) {
      const y = SURFACE_Y + 8 + row * 34 + Math.sin(x * 0.03 + t * 1.7 + row * 1.3) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 137 + Math.sin(t * 0.9 + i) * 8) % VIEW_W;
    const y = SURFACE_Y + 14 + (i * 53) % 150;
    ctx.fillRect(x, y, 10 + (i % 4) * 5, 2);
  }
  if (state.water === 0) {
    ctx.fillStyle = '#4e9a4e';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(430 + i * 86, SURFACE_Y + 20 + (i % 2) * 14, 20, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f2a8c8';
    ctx.beginPath(); ctx.arc(516, SURFACE_Y + 18, 6, 0, Math.PI * 2); ctx.fill();
  }
  if (state.water === 3 || state.water === 1) {
    ctx.strokeStyle = '#3f7a3a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const x = 380 + i * 48;
      ctx.beginPath();
      ctx.moveTo(x, SURFACE_Y + 16);
      ctx.quadraticCurveTo(x + Math.sin(t + i) * 4, SURFACE_Y - 16, x + 6, SURFACE_Y - 30 - (i % 3) * 8);
      ctx.stroke();
    }
  }
}

export function drawFishShape(ctx, x, y, size, fish, flip, t, jumping) {
  const dir = flip ? -1 : 1;
  const wiggle = Math.sin(t * 9 + x * 0.02) * (jumping ? 0.35 : 0.14);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(wiggle * 0.4 + (jumping ? -0.32 * dir : 0));
  ctx.scale(dir, 1);
  const L = size, H = size * 0.42;
  ctx.fillStyle = fish.colourB;
  const tailSway = Math.sin(t * 11) * H * 0.14;
  ctx.beginPath();
  ctx.moveTo(-L * 0.4, 0);
  ctx.lineTo(-L * 0.66, -H * 0.5 + tailSway);
  ctx.lineTo(-L * 0.58, tailSway * 0.4);
  ctx.lineTo(-L * 0.66, H * 0.5 + tailSway);
  ctx.closePath(); ctx.fill();
  const bodyGrad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  bodyGrad.addColorStop(0, fish.colourA); bodyGrad.addColorStop(1, fish.colourB);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-L * 0.46, 0);
  ctx.quadraticCurveTo(-L * 0.1, -H * 0.62, L * 0.34, -H * 0.3);
  ctx.quadraticCurveTo(L * 0.55, 0, L * 0.34, H * 0.3);
  ctx.quadraticCurveTo(-L * 0.1, H * 0.62, -L * 0.46, 0);
  ctx.fill();
  ctx.fillStyle = fish.colourB;
  ctx.beginPath();
  ctx.moveTo(-L * 0.05, -H * 0.42);
  ctx.quadraticCurveTo(L * 0.12, -H * 0.85, L * 0.26, -H * 0.4);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L * 0.05, H * 0.3);
  ctx.quadraticCurveTo(L * 0.2, H * 0.66, L * 0.3, H * 0.32);
  ctx.closePath(); ctx.fill();
  if (fish.pattern === 'stripes') {
    ctx.strokeStyle = 'rgba(20,30,20,0.4)'; ctx.lineWidth = Math.max(2, size * 0.05);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-L * 0.24 + i * L * 0.15, -H * 0.4);
      ctx.lineTo(-L * 0.3 + i * L * 0.15, H * 0.4);
      ctx.stroke();
    }
  } else if (fish.pattern === 'spots') {
    ctx.fillStyle = 'rgba(20,30,20,0.35)';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.3 + (i % 5) * L * 0.14, -H * 0.24 + Math.floor(i / 5) * H * 0.34, Math.max(1.6, size * 0.035), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (fish.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.2 + i * L * 0.12, 0, H * 0.3, -0.9, 0.9);
      ctx.stroke();
    }
  } else if (fish.pattern === 'glow') {
    ctx.fillStyle = '#8ef2ff';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.32 + i * L * 0.13, H * 0.16, Math.max(2, size * 0.045), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#8ef2ff'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(L * 0.3, -H * 0.34);
    ctx.quadraticCurveTo(L * 0.55, -H * 0.8, L * 0.62, -H * 0.5);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(L * 0.62, -H * 0.5, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(L * 0.36, -H * 0.08, Math.max(2.4, size * 0.055), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14202a';
  ctx.beginPath(); ctx.arc(L * 0.38, -H * 0.08, Math.max(1.3, size * 0.03), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,32,42,0.6)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(L * 0.46, H * 0.06);
  ctx.quadraticCurveTo(L * 0.52, H * 0.14, L * 0.44, H * 0.2);
  ctx.stroke();
  ctx.restore();
}

function drawShadows(ctx, state, t) {
  ctx.fillStyle = 'rgba(8,30,40,0.35)';
  const pool = FISH.filter((f) => f.water === state.water);
  for (let i = 0; i < 4; i++) {
    const f = pool[(i * 2 + state.day) % pool.length];
    const speed = 14 + i * 5;
    const span = VIEW_W - 320;
    const raw = ((t * speed + i * 210) % (span * 2));
    const x = 300 + (raw < span ? raw : span * 2 - raw);
    const y = SURFACE_Y + 44 + i * 30 + Math.sin(t * 1.3 + i * 2) * 7;
    drawFishShape(ctx, x, y, 52 + i * 9, { ...f, colourA: 'rgba(8,30,40,0.4)', colourB: 'rgba(8,30,40,0.4)', pattern: 'plain' }, raw >= span, t, false);
  }
}

function drawAngler(ctx, state, cast, t) {
  const inBoat = state.water >= 4;
  const baseY = SURFACE_Y + 6;
  if (inBoat) {
    ctx.fillStyle = '#7a4a26';
    ctx.beginPath();
    ctx.moveTo(ANGLER_X - 86, baseY + 16);
    ctx.lineTo(ANGLER_X + 92, baseY + 16);
    ctx.lineTo(ANGLER_X + 66, baseY + 42);
    ctx.lineTo(ANGLER_X - 58, baseY + 42);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#96603a';
    ctx.fillRect(ANGLER_X - 86, baseY + 10, 178, 8);
  } else {
    ctx.fillStyle = '#8a5c33';
    ctx.fillRect(ANGLER_X - 110, baseY + 12, 230, 10);
    ctx.fillRect(ANGLER_X - 96, baseY + 22, 12, 44);
    ctx.fillRect(ANGLER_X + 84, baseY + 22, 12, 44);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let i = 0; i < 6; i++) ctx.fillRect(ANGLER_X - 104 + i * 38, baseY + 12, 3, 10);
  }
  const bob = Math.sin(t * 1.6) * 1.6;
  const hipY = baseY - 34 + bob;
  ctx.strokeStyle = '#33455e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ANGLER_X, hipY); ctx.lineTo(ANGLER_X - 10, baseY + 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ANGLER_X, hipY); ctx.lineTo(ANGLER_X + 14, baseY + 12); ctx.stroke();
  ctx.fillStyle = '#c84a3a';
  ctx.beginPath();
  ctx.moveTo(ANGLER_X - 14, hipY + 4);
  ctx.quadraticCurveTo(ANGLER_X - 12, hipY - 38, ANGLER_X + 2, hipY - 42);
  ctx.quadraticCurveTo(ANGLER_X + 16, hipY - 38, ANGLER_X + 14, hipY + 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(ANGLER_X + 3, hipY - 52, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b93e';
  ctx.beginPath(); ctx.ellipse(ANGLER_X + 3, hipY - 60, 19, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(ANGLER_X - 6, hipY - 72, 18, 11);
  const bend = cast.phase === PHASE.FIGHT ? Math.min(0.5, cast.tension / 160) : cast.phase === PHASE.CHARGING ? cast.power * 0.22 : 0.06;
  const handX = ANGLER_X + 16, handY = hipY - 26;
  const tipX = handX + 118, tipY = handY - 52 + bend * 66;
  ctx.strokeStyle = '#5e3c1e'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(handX + 64, handY - 40 + bend * 30, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = '#c84a3a'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(ANGLER_X + 4, hipY - 32); ctx.lineTo(handX, handY); ctx.stroke();
  ctx.fillStyle = '#33455e';
  ctx.beginPath(); ctx.arc(handX + 4, handY + 6, 6, 0, Math.PI * 2); ctx.fill();
  return { tipX, tipY };
}

function bobberPos(cast, t) {
  const x = 300 + cast.bobberX * 600;
  const dip = cast.phase === PHASE.BITE ? 7 : cast.nibble > 0.3 ? Math.sin(t * 22) * 3 : Math.sin(t * 2.2) * 2;
  return { x, y: SURFACE_Y + 4 + dip };
}

function drawLineAndFish(ctx, state, cast, t, tip) {
  if (cast.phase === PHASE.IDLE || cast.phase === PHASE.CHARGING) return;
  let end;
  if (cast.phase === PHASE.CASTING) {
    const p = Math.min(1, cast.castT / 0.7);
    const target = bobberPos(cast, t);
    end = { x: tip.tipX + (target.x - tip.tipX) * p, y: tip.tipY + (target.y - tip.tipY) * p - Math.sin(p * Math.PI) * 90 };
  } else if (cast.phase === PHASE.FIGHT || cast.phase === PHASE.CAUGHT) {
    const fx = 300 + (cast.distance / 130) * 600;
    const jumping = cast.jumpT > 0 || cast.phase === PHASE.CAUGHT;
    const fy = jumping ? SURFACE_Y - 46 - Math.sin((0.55 - Math.max(0, cast.jumpT)) / 0.55 * Math.PI) * 30 : SURFACE_Y + 26 + Math.sin(t * 3) * 8;
    end = { x: fx, y: fy };
    if (cast.fish) {
      const size = 58 + Math.min(90, cast.kg * 7);
      drawFishShape(ctx, fx, fy, size, cast.fish, cast.fishState === 'run', t, jumping);
      if (jumping && Math.random() < 0.3) spawnSplash(fx, SURFACE_Y + 6, 2);
    }
  } else {
    end = bobberPos(cast, t);
    ctx.fillStyle = '#e8452c';
    ctx.beginPath(); ctx.arc(end.x, end.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(end.x, end.y - 3, 4.4, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(end.x, SURFACE_Y + 8, 18 + Math.sin(t * 2.4) * 4, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
    if (cast.phase === PHASE.BITE) {
      ctx.fillStyle = '#ffd24e';
      ctx.font = 'bold 34px system-ui, sans-serif';
      ctx.fillText('!', end.x - 5, end.y - 22);
      if (Math.random() < 0.4) spawnSplash(end.x, SURFACE_Y + 4, 2);
    }
  }
  const sag = cast.phase === PHASE.FIGHT ? Math.max(2, 26 - cast.tension * 0.22) : 30;
  ctx.strokeStyle = 'rgba(240,248,255,0.9)';
  ctx.lineWidth = cast.phase === PHASE.FIGHT && cast.tension > 80 ? 2.6 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo((tip.tipX + end.x) / 2, Math.max(tip.tipY, end.y) + sag, end.x, end.y);
  ctx.stroke();
}

function drawParticles(ctx, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.t += dt;
    if (p.t > p.life) { particles.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt;
    ctx.fillStyle = p.colour;
    ctx.globalAlpha = 1 - p.t / p.life;
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawWeather(ctx, state, t) {
  const name = weatherOf(state).name;
  if (name === 'Rain') {
    ctx.strokeStyle = 'rgba(200,225,245,0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 70; i++) {
      const x = (i * 61 + t * 260) % VIEW_W;
      const y = (i * 83 + t * 420) % VIEW_H;
      ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 13);
    }
    ctx.stroke();
  }
  if (name === 'Mist') {
    ctx.fillStyle = 'rgba(240,246,240,0.32)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse((t * 9 + i * 280) % (VIEW_W + 300) - 150, SURFACE_Y - 30 + i * 26, 210, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function renderScene(ctx, state, cast, t, dt) {
  drawSky(ctx, state, t);
  drawHills(ctx, state, t);
  drawWater(ctx, state, t);
  drawShadows(ctx, state, t);
  const tip = drawAngler(ctx, state, cast, t);
  drawLineAndFish(ctx, state, cast, t, tip);
  drawParticles(ctx, dt);
  drawWeather(ctx, state, t);
  ctx.fillStyle = WATERS[state.water].accent;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(WATERS[state.water].name, 14, 26);
}
