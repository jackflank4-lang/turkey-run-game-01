// Gobble's Great Escape — hazards and corn. Fences and hay bales to jump,
// ovens that burst flame on a timer, carving knives that drop from the sky,
// puddles that slow the turkey, and corn that scores and pushes the farmer
// back. All art is drawn with canvas shapes.

import { GROUND_Y, HAZARDS, CORN_SCORE, GOLDEN_CORN_SCORE } from './config.js';

let nextId = 1;

function makeHazard(kind, x, stage) {
  const def = HAZARDS[kind];
  const h = {
    id: nextId++,
    kind,
    x,
    w: def.w,
    h: def.h,
    y: GROUND_Y - def.h,
    score: def.score,
    passed: false,
    // Ovens breathe fire on a cycle; knives fall once they are overhead.
    timer: kind === 'oven' ? Math.random() * 1.6 : 0,
    falling: false,
    vy: 0,
    slow: kind === 'puddle',
  };
  if (kind === 'knife') h.y = -90;
  return h;
}

function makeCorn(x, golden) {
  return { id: nextId++, kind: 'corn', x, y: GROUND_Y - 96 - Math.random() * 70, golden, taken: false };
}

// Pick what spawns next, weighted by stage: the kitchen adds ovens and
// knives, the farmyard is mostly fences and hay.
export function spawnPattern(distance, stageIndex) {
  const roll = Math.random();
  const items = [];
  if (stageIndex === 0) {
    if (roll < 0.35) items.push('fence');
    else if (roll < 0.65) items.push('hay');
    else if (roll < 0.8) items.push('puddle');
    else items.push('fence', 'hay');
  } else if (stageIndex === 1) {
    if (roll < 0.3) items.push('hay');
    else if (roll < 0.5) items.push('fence', 'hay');
    else if (roll < 0.7) items.push('knife');
    else if (roll < 0.85) items.push('puddle');
    else items.push('fence');
  } else {
    if (roll < 0.3) items.push('oven');
    else if (roll < 0.55) items.push('knife');
    else if (roll < 0.75) items.push('oven', 'knife');
    else if (roll < 0.9) items.push('hay');
    else items.push('fence', 'oven');
  }
  return items;
}

export function spawnCorn(distance) {
  const out = [];
  const n = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) {
    out.push(makeCorn(1050 + i * 46, Math.random() < 0.12));
  }
  return out;
}

export function createHazards() {
  return { list: [], corns: [], spawnIn: 420 };
}

export function updateHazards(state, dt, speed, distance, stageIndex) {
  const { list, corns } = state;
  state.spawnIn -= speed * dt;
  if (state.spawnIn <= 0) {
    const kinds = spawnPattern(distance, stageIndex);
    let x = 1020;
    for (const kind of kinds) {
      list.push(makeHazard(kind, x, stageIndex));
      x += 90 + Math.random() * 60;
    }
    if (Math.random() < 0.55) corns.push(...spawnCorn(distance));
    state.spawnIn = 520 + Math.random() * 420 - Math.min(220, distance * 0.12);
  }

  for (const h of list) {
    h.x -= speed * dt;
    if (h.kind === 'oven') {
      h.timer += dt;
      if (h.timer > 1.8) h.timer = 0;
    }
    if (h.kind === 'knife') {
      if (!h.falling && h.x < 700) h.falling = true;
      if (h.falling) {
        h.vy += 2200 * dt;
        h.y += h.vy * dt;
        if (h.y > GROUND_Y - h.h) h.y = GROUND_Y - h.h;
      }
    }
  }
  for (const c of corns) c.x -= speed * dt;
  state.list = list.filter((h) => h.x > -160);
  state.corns = corns.filter((c) => c.x > -60 && !c.taken);
}

// Axis-aligned overlap between the turkey and a hazard's danger box.
export function hazardHits(turkey, h) {
  const shrink = 8;
  const tx0 = turkey.x - turkey.w / 2 + shrink;
  const tx1 = turkey.x + turkey.w / 2 - shrink;
  const ty0 = turkey.y + 6;
  const ty1 = turkey.y + turkey.h;
  let hx0 = h.x;
  let hx1 = h.x + h.w;
  let hy0 = h.y;
  let hy1 = h.y + h.h;
  if (h.kind === 'oven') {
    // The flame is the danger, and only while it bursts.
    if (h.timer < 1.1) return false;
    hy0 = h.y - 66;
    hx0 += 12;
    hx1 -= 12;
  }
  if (h.kind === 'puddle') return false; // puddles slow, they never hurt
  if (h.kind === 'knife' && !h.falling) return false;
  return tx1 > hx0 && tx0 < hx1 && ty1 > hy0 && ty0 < hy1;
}

export function cornTaken(turkey, c) {
  const dx = turkey.x - c.x;
  const dy = turkey.y + 20 - c.y;
  return dx * dx + dy * dy < 42 * 42;
}

export function cornValue(c) {
  return c.golden ? GOLDEN_CORN_SCORE : CORN_SCORE;
}

export function drawHazards(ctx, state, time) {
  for (const h of state.list) {
    if (h.kind === 'fence') drawFence(ctx, h);
    else if (h.kind === 'hay') drawHay(ctx, h);
    else if (h.kind === 'oven') drawOven(ctx, h, time);
    else if (h.kind === 'knife') drawKnife(ctx, h);
    else if (h.kind === 'puddle') drawPuddle(ctx, h);
  }
  for (const c of state.corns) drawCorn(ctx, c, time);
}

function drawFence(ctx, h) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(h.x, h.y, 6, h.h);
  ctx.fillRect(h.x + h.w - 6, h.y, 6, h.h);
  ctx.fillRect(h.x, h.y + 8, h.w, 7);
  ctx.fillRect(h.x, h.y + 30, h.w, 7);
  ctx.fillStyle = '#a9713f';
  ctx.fillRect(h.x, h.y + 8, h.w, 3);
  ctx.fillRect(h.x, h.y + 30, h.w, 3);
}

function drawHay(ctx, h) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(h.x + h.w / 2, h.y + h.h / 2, h.w / 2, h.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a67c1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(h.x + h.w / 2, h.y + h.h / 2, h.w / 2 - 6, h.h / 2 - 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(h.x + h.w / 2, h.y + h.h / 2, h.w / 4, h.h / 4, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawOven(ctx, h, time) {
  // Brick oven body.
  ctx.fillStyle = '#7a3b2e';
  ctx.fillRect(h.x, h.y, h.w, h.h);
  ctx.fillStyle = '#8f4a3a';
  ctx.fillRect(h.x + 6, h.y + 6, h.w - 12, 10);
  // Mouth.
  ctx.fillStyle = '#2b120c';
  ctx.fillRect(h.x + 14, h.y + 44, h.w - 28, 40);
  // Flame bursts on a cycle.
  if (h.timer >= 1.1) {
    const flick = Math.sin(time * 22) * 6;
    ctx.fillStyle = '#ff9d00';
    ctx.beginPath();
    ctx.moveTo(h.x + 18, h.y + 44);
    ctx.quadraticCurveTo(h.x + h.w / 2 + flick, h.y - 66, h.x + h.w - 18, h.y + 44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe14d';
    ctx.beginPath();
    ctx.moveTo(h.x + 26, h.y + 44);
    ctx.quadraticCurveTo(h.x + h.w / 2 - flick, h.y - 36, h.x + h.w - 26, h.y + 44);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#ff9d00';
    ctx.beginPath();
    ctx.ellipse(h.x + h.w / 2, h.y + 58, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Chimney.
  ctx.fillStyle = '#5d2a20';
  ctx.fillRect(h.x + h.w / 2 - 8, h.y - 16, 16, 16);
}

function drawKnife(ctx, h) {
  ctx.save();
  ctx.translate(h.x + h.w / 2, h.y + h.h / 2);
  ctx.rotate(0.5);
  ctx.fillStyle = '#d7dde3';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.quadraticCurveTo(10, -10, 4, 22);
  ctx.lineTo(-4, 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(-5, 20, 10, 16);
  ctx.restore();
}

function drawPuddle(ctx, h) {
  ctx.fillStyle = 'rgba(70, 130, 180, 0.75)';
  ctx.beginPath();
  ctx.ellipse(h.x + h.w / 2, h.y + h.h / 2, h.w / 2, h.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.ellipse(h.x + h.w / 2 - 14, h.y + h.h / 2 - 2, 16, 3, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCorn(ctx, c, time) {
  const bob = Math.sin(time * 3 + c.x * 0.05) * 4;
  ctx.save();
  ctx.translate(c.x, c.y + bob);
  ctx.fillStyle = c.golden ? '#ffd700' : '#f6c453';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 15, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = c.golden ? '#b8860b' : '#d9a441';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 4, -12);
    ctx.lineTo(i * 4, 12);
    ctx.stroke();
  }
  ctx.fillStyle = '#7fb069';
  ctx.beginPath();
  ctx.ellipse(-4, 12, 6, 8, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
