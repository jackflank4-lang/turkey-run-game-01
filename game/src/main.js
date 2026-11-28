// Gobble's Great Escape — the game loop and state machine. Title, run,
// caught and escaped states; distance, score, lives and the farmer gap are
// the run's state, and every frame moves the world, checks collisions and
// draws the scene. A ?demo= title | play | caught | escaped query sets the
// opening state, so a screenshot can show each screen of the real game.

import { VIEW_W, VIEW_H, GROUND_Y, ESCAPE_DISTANCE, START_LIVES, FARMER, TURKEY } from './config.js';
import { createTurkey, updateTurkey, drawTurkey, stumbleTurkey } from './turkey.js';
import { createFarmer, updateFarmer, drawFarmer } from './farmer.js';
import {
  createHazards, updateHazards, hazardHits, cornTaken, cornValue, drawHazards,
} from './hazards.js';
import { drawWorld, stageFor } from './world.js';
import { drawHud, drawTitle, drawEnd } from './hud.js';
import { initInput, isHeld, wasPressed, endFrame, clickPosition } from './input.js';
import { sfx, unlockAudio, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const demo = params.get('demo');

initInput(canvas);

let state = 'title'; // title | play | caught | escaped
let run = null;
let best = 0;
let time = 0;
let scroll = 0;
let speed = 0;

function newRun(distanceStart) {
  const turkey = createTurkey();
  return {
    turkey,
    farmer: createFarmer(),
    hazards: createHazards(),
    score: 0,
    distance: distanceStart || 0,
    lives: START_LIVES,
    farmerGap: FARMER.startGap,
    endKind: null,
    best,
    dashReady: true,
    slowTimer: 0,
  };
}

function startRun(distanceStart) {
  run = newRun(distanceStart);
  scroll = (distanceStart || 0) * 3;
  speed = 0;
  state = 'play';
  sfx.click();
}

function endRun(kind) {
  run.endKind = kind;
  state = kind;
  best = Math.max(best, run.score);
  run.best = best;
  if (kind === 'caught') sfx.caught();
  else sfx.escaped();
}

function step(dt) {
  time += dt;
  if (state === 'title') {
    if (wasPressed('enter', ' ') || clickPosition().clicked) {
      unlockAudio();
      startRun(0);
    }
    return;
  }
  if (state === 'caught' || state === 'escaped') {
    if (wasPressed('r', 'enter', ' ') || clickPosition().clicked) {
      unlockAudio();
      startRun(0);
    }
    return;
  }

  // --- playing ---
  if (wasPressed('m')) setMuted(!isMuted());

  const t = run.turkey;
  const { stage, index: stageIndex } = stageFor(run.distance);

  // Speed grows with stage and distance; puddles slow the run briefly.
  let targetSpeed = 300 + stageIndex * 55 + Math.min(90, run.distance * 0.06);
  if (run.slowTimer > 0) {
    run.slowTimer -= dt;
    targetSpeed *= 0.55;
  }
  speed += (targetSpeed - speed) * Math.min(1, dt * 1.5);
  run.distance += (speed * dt) / 3;
  scroll += speed * dt;

  // Turkey.
  const flap = updateTurkey(t, dt, { isHeld, wasPressed });
  if (flap === 'flap') sfx.flap();
  if (t.dashTime > 0 && t.dashCooldown > TURKEY.dashCooldown - 0.05) sfx.dash();
  run.dashReady = t.dashCooldown <= 0;

  // Farmer closes in whenever the turkey stumbles; corn pushes him back.
  const farmerX = updateFarmer(run.farmer, dt, t.x);
  run.farmerGap = t.x - farmerX;

  // Hazards.
  updateHazards(run.hazards, dt, speed, run.distance, stageIndex);
  for (const h of run.hazards.list) {
    if (h.kind === 'puddle') {
      const inPuddle = t.x + t.w / 2 > h.x && t.x - t.w / 2 < h.x + h.w && t.onGround;
      if (inPuddle) run.slowTimer = 0.4;
    }
    if (!h.passed && h.x + h.w < t.x - t.w / 2) {
      h.passed = true;
      run.score += h.score;
    }
    if (t.invulnerable <= 0 && hazardHits(t, h)) {
      stumbleTurkey(t);
      run.lives -= 1;
      run.farmerGap -= FARMER.gainPerStumble;
      sfx.stumble();
      if (run.lives <= 0 || run.farmerGap <= FARMER.catchGap) {
        endRun('caught');
        return;
      }
    }
  }

  // Corn.
  for (const c of run.hazards.corns) {
    if (!c.taken && cornTaken(t, c)) {
      c.taken = true;
      run.score += cornValue(c);
      run.farmerGap = Math.min(FARMER.maxGap, run.farmerGap + FARMER.pushPerCorn);
      if (c.golden) sfx.golden();
      else sfx.corn();
    }
  }

  // The farmer catches up, or the turkey reaches the gate.
  if (run.farmerGap <= FARMER.catchGap) {
    endRun('caught');
    return;
  }
  if (run.distance >= ESCAPE_DISTANCE) {
    run.score += 500;
    endRun('escaped');
  }
}

function render() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  const distance = run ? run.distance : 0;
  drawWorld(ctx, distance, scroll, time);

  if (state === 'title') {
    // A turkey idles on the title screen.
    const idle = createTurkey();
    drawTurkey(ctx, idle, time);
    drawTitle(ctx, time);
    return;
  }

  drawHazards(ctx, run.hazards, time);
  drawFarmer(ctx, run.turkey.x - run.farmerGap, run.farmer, time);
  drawTurkey(ctx, run.turkey, time);
  drawHud(ctx, run);
  if (state === 'caught' || state === 'escaped') drawEnd(ctx, run, time);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(dt);
  render();
  endFrame();
  requestAnimationFrame(frame);
}

// Demo states for screenshots: the game itself, opened at a chosen screen.
if (demo === 'play') {
  startRun(320);
  // Seed the first screen with hazards and corn so the shot reads at once.
  run.hazards.list.push(
    { id: 9001, kind: 'fence', x: 620, w: 26, h: 64, y: GROUND_Y - 64, score: 5, passed: false, timer: 0, falling: false, vy: 0, slow: false },
    { id: 9002, kind: 'hay', x: 780, w: 54, h: 48, y: GROUND_Y - 48, score: 5, passed: false, timer: 0, falling: false, vy: 0, slow: false },
  );
  run.hazards.corns.push(
    { id: 9003, kind: 'corn', x: 520, y: GROUND_Y - 120, golden: false, taken: false },
    { id: 9004, kind: 'corn', x: 566, y: GROUND_Y - 120, golden: false, taken: false },
    { id: 9005, kind: 'corn', x: 612, y: GROUND_Y - 120, golden: true, taken: false },
  );
  run.score = 120;
  run.farmer.gap = 120; // farmer visible at the left edge, chasing
} else if (demo === 'caught') {
  startRun(410);
  run.score = 260;
  run.lives = 0;
  run.farmerGap = 30;
  endRun('caught');
} else if (demo === 'escaped') {
  startRun(1000);
  run.score = 1740;
  endRun('escaped');
}

// Draw one frame synchronously so a headless screenshot taken right after
// load still shows the game, even before the first animation frame fires.
step(0.016);
render();
endFrame();

requestAnimationFrame(frame);
