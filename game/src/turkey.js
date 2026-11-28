// Gobble's Great Escape — the turkey. A plump brown bird that runs, flaps
// (double jump), and dashes. All art is drawn with canvas shapes; no images.

import { GROUND_Y, TURKEY } from './config.js';

export function createTurkey() {
  return {
    x: TURKEY.x,
    y: GROUND_Y - TURKEY.h,
    w: TURKEY.w,
    h: TURKEY.h,
    vy: 0,
    onGround: true,
    flapsLeft: 2,
    dashTime: 0,
    dashCooldown: 0,
    facing: 1,
    runPhase: 0,
    invulnerable: 0, // seconds of grace after a stumble
  };
}

export function updateTurkey(t, dt, input) {
  const left = input.isHeld('arrowleft', 'a');
  const right = input.isHeld('arrowright', 'd');
  const up = input.isHeld('arrowup', 'w');

  // Horizontal run: the turkey never stops, but steering changes its pace.
  let speed = TURKEY.runSpeed;
  if (left) speed -= 190;
  if (right) speed += 70;
  if (up) speed += 30;
  t.x += speed * dt * 0.35;
  if (t.x < 60) t.x = 60;
  if (t.x > 420) t.x = 420;
  t.runPhase += dt * (6 + speed / 60);

  // Dash: a short burst, on Shift or mouse click, with a cooldown.
  t.dashCooldown = Math.max(0, t.dashCooldown - dt);
  if (t.dashTime > 0) {
    t.dashTime -= dt;
    t.x += TURKEY.dashSpeed * dt * 0.6;
  } else if ((input.wasPressed('shift') || input.wasPressed('mouse')) && t.dashCooldown <= 0) {
    t.dashTime = TURKEY.dashTime;
    t.dashCooldown = TURKEY.dashCooldown;
  }

  // Flap: Space jumps from the ground, and once more in the air.
  if (input.wasPressed(' ') && t.flapsLeft > 0) {
    t.vy = -TURKEY.jumpSpeed;
    t.flapsLeft -= 1;
    t.onGround = false;
    return 'flap';
  }

  // Gravity and landing.
  t.vy += TURKEY.gravity * dt;
  t.y += t.vy * dt;
  if (t.y >= GROUND_Y - t.h) {
    t.y = GROUND_Y - t.h;
    t.vy = 0;
    if (!t.onGround) t.flapsLeft = 2;
    t.onGround = true;
  }
  t.invulnerable = Math.max(0, t.invulnerable - dt);
  return null;
}

export function stumbleTurkey(t) {
  t.invulnerable = 1.2;
  t.vy = -260;
  t.onGround = false;
}

export function drawTurkey(ctx, t, time) {
  if (t.invulnerable > 0 && Math.floor(time * 12) % 2 === 0) return; // blink while hurt
  const x = t.x;
  const y = t.y;
  const bob = t.onGround ? Math.sin(t.runPhase) * 3 : 0;
  const wing = t.onGround ? Math.sin(t.runPhase) * 0.35 : -0.9;

  ctx.save();
  ctx.translate(x, y + bob);

  // Tail feathers, fanned behind.
  ctx.fillStyle = '#8b5a2b';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.32);
    ctx.beginPath();
    ctx.ellipse(-26, -22, 7, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#c96f2e';
  for (let i = -1; i <= 1; i++) {
    ctx.save();
    ctx.rotate(i * 0.3);
    ctx.beginPath();
    ctx.ellipse(-24, -26, 4, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(0, -18, 26, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.ellipse(4, -12, 18, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.save();
  ctx.translate(-2, -18);
  ctx.rotate(wing);
  ctx.fillStyle = '#5d3a1a';
  ctx.beginPath();
  ctx.ellipse(-8, 0, 16, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Head, beak, wattle, eye.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.arc(24, -38, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(34, -40);
  ctx.lineTo(46, -36);
  ctx.lineTo(34, -32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(28, -28, 4, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(27, -42, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(28, -42, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Legs, scrambling.
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 4;
  const legSwing = t.onGround ? Math.sin(t.runPhase) * 8 : 4;
  ctx.beginPath();
  ctx.moveTo(-8, 2);
  ctx.lineTo(-8 + legSwing, 12);
  ctx.moveTo(8, 2);
  ctx.lineTo(8 - legSwing, 12);
  ctx.stroke();

  ctx.restore();
}
