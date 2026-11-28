// Gobble's Great Escape — the farmer. He never stops chasing: the gap
// between him and the turkey is the run's real health bar. He walks, then
// jogs, then sprints as the gap closes, and he searches the bushes when the
// turkey pulls away.

import { GROUND_Y, FARMER } from './config.js';

export function createFarmer() {
  return {
    gap: FARMER.startGap,
    walkPhase: 0,
    state: 'walk', // walk | jog | sprint | search
  };
}

export function updateFarmer(f, dt, turkeyX) {
  f.walkPhase += dt * (f.state === 'sprint' ? 14 : f.state === 'jog' ? 10 : 6);
  if (f.gap <= 70) f.state = 'sprint';
  else if (f.gap <= 140) f.state = 'jog';
  else if (f.gap >= 260) f.state = 'search';
  else f.state = 'walk';
  return turkeyX - f.gap; // farmer's screen x
}

export function drawFarmer(ctx, x, f, time) {
  const y = GROUND_Y;
  const swing = Math.sin(f.walkPhase) * (f.state === 'sprint' ? 12 : 8);

  ctx.save();
  ctx.translate(x, y);

  // Pitchfork, held high.
  ctx.strokeStyle = '#7a5a2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-14, -58);
  ctx.lineTo(-22, -118);
  ctx.stroke();
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-26, -118);
  ctx.lineTo(-18, -118);
  ctx.moveTo(-24, -118);
  ctx.lineTo(-24, -128);
  ctx.moveTo(-22, -118);
  ctx.lineTo(-22, -128);
  ctx.moveTo(-20, -118);
  ctx.lineTo(-20, -128);
  ctx.stroke();

  // Legs.
  ctx.strokeStyle = '#3a3a6e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-6, -52);
  ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(6, -52);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();

  // Overalls and shirt.
  ctx.fillStyle = '#3a3a6e';
  ctx.fillRect(-14, -92, 28, 42);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-14, -92, 28, 14);
  ctx.fillStyle = '#3a3a6e';
  ctx.fillRect(-12, -92, 5, -12);
  ctx.fillRect(7, -92, 5, -12);

  // Arms.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(10, -84);
  ctx.lineTo(20, -64);
  ctx.stroke();

  // Head, beard, straw hat.
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(0, -104, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.arc(0, -96, 10, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(0, -114, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-12, -128, 24, 14);
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(5, -106, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Shout bubble when sprinting.
  if (f.state === 'sprint') {
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(14, -150, 74, 30, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#333';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('COME BACK!', 20, -130);
  }

  ctx.restore();
}
