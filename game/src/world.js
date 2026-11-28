// Gobble's Great Escape — the world. Parallax sky, hills, trees and stage
// props scroll past as the turkey runs; the stage changes from farmyard to
// barn to kitchen as distance grows, and the forest gate waits at 1000 m.

import { VIEW_W, VIEW_H, GROUND_Y, STAGES, ESCAPE_DISTANCE } from './config.js';

export function stageFor(distance) {
  for (let i = 0; i < STAGES.length; i++) {
    if (distance < STAGES[i].to) return { index: i, stage: STAGES[i] };
  }
  return { index: STAGES.length - 1, stage: STAGES[STAGES.length - 1] };
}

export function drawWorld(ctx, distance, scroll, time) {
  const { stage } = stageFor(distance);

  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, stage.sky);
  sky.addColorStop(0.7, '#f6d9a0');
  sky.addColorStop(1, '#e8b06a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Sun.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(820, 74, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe14d';
  ctx.beginPath();
  ctx.arc(820, 74, 26, 0, Math.PI * 2);
  ctx.fill();

  // Clouds drift slowly.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 280 - scroll * 0.08 + time * 6) % (VIEW_W + 240) + VIEW_W + 240) % (VIEW_W + 240) - 120;
    const cy = 56 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 46, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30, cy + 4, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hills.
  ctx.fillStyle = stage.hill;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    const hx = x + scroll * 0.25;
    ctx.lineTo(x, GROUND_Y - 60 - Math.sin(hx * 0.006) * 34 - Math.sin(hx * 0.017) * 12);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  drawStageProps(ctx, stage, scroll, distance, time);

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 6);

  // Ground texture: tufts and stones scrolling by.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  for (let i = 0; i < 14; i++) {
    const gx = ((i * 137 - scroll) % (VIEW_W + 80) + VIEW_W + 80) % (VIEW_W + 80) - 40;
    ctx.fillRect(gx, GROUND_Y + 22 + (i % 3) * 18, 16, 4);
  }

  // The forest gate at the end of the run.
  if (distance > ESCAPE_DISTANCE - 160) {
    const gateX = VIEW_W - (ESCAPE_DISTANCE - distance) * 2.2 - 60;
    drawGate(ctx, gateX);
  }
}

function drawStageProps(ctx, stage, scroll, distance, time) {
  if (stage.name === 'FARMYARD') {
    // Fences and trees.
    for (let i = 0; i < 5; i++) {
      const tx = ((i * 260 - scroll * 0.5) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
      drawTree(ctx, tx, GROUND_Y);
    }
  } else if (stage.name === 'THE BARN') {
    // Barn silhouettes.
    for (let i = 0; i < 3; i++) {
      const bx = ((i * 420 - scroll * 0.5) % (VIEW_W + 320) + VIEW_W + 320) % (VIEW_W + 320) - 160;
      drawBarn(ctx, bx, GROUND_Y);
    }
  } else {
    // Kitchen windows and hanging pots.
    ctx.fillStyle = 'rgba(40, 20, 12, 0.35)';
    for (let i = 0; i < 4; i++) {
      const wx = ((i * 250 - scroll * 0.5) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
      ctx.fillRect(wx, 120, 70, 90);
      ctx.strokeStyle = '#f6d9a0';
      ctx.lineWidth = 3;
      ctx.strokeRect(wx, 120, 70, 90);
      ctx.beginPath();
      ctx.moveTo(wx + 35, 120);
      ctx.lineTo(wx + 35, 210);
      ctx.moveTo(wx, 165);
      ctx.lineTo(wx + 70, 165);
      ctx.stroke();
    }
  }
}

function drawTree(ctx, x, groundY) {
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(x - 4, groundY - 58, 8, 58);
  ctx.fillStyle = '#4e7a3a';
  ctx.beginPath();
  ctx.arc(x, groundY - 74, 26, 0, Math.PI * 2);
  ctx.arc(x - 18, groundY - 58, 18, 0, Math.PI * 2);
  ctx.arc(x + 18, groundY - 58, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(x - 10, groundY - 66, 4, 0, Math.PI * 2);
  ctx.arc(x + 12, groundY - 80, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarn(ctx, x, groundY) {
  ctx.fillStyle = '#8f2f26';
  ctx.fillRect(x, groundY - 110, 110, 110);
  ctx.fillStyle = '#6e2019';
  ctx.beginPath();
  ctx.moveTo(x - 8, groundY - 110);
  ctx.lineTo(x + 55, groundY - 150);
  ctx.lineTo(x + 118, groundY - 110);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f6d9a0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 55, groundY - 110);
  ctx.lineTo(x + 55, groundY - 40);
  ctx.moveTo(x + 20, groundY - 75);
  ctx.lineTo(x + 90, groundY - 75);
  ctx.stroke();
}

function drawGate(ctx, x) {
  ctx.fillStyle = '#4e7a3a';
  ctx.fillRect(x, GROUND_Y - 190, 14, 190);
  ctx.fillRect(x + 120, GROUND_Y - 190, 14, 190);
  ctx.fillStyle = '#7fb069';
  ctx.fillRect(x, GROUND_Y - 200, 134, 18);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FOREST', x + 67, GROUND_Y - 206);
  ctx.textAlign = 'left';
  // Vines.
  ctx.strokeStyle = '#3a5a2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 7, GROUND_Y - 190);
  ctx.quadraticCurveTo(x + 30, GROUND_Y - 120, x + 7, GROUND_Y - 60);
  ctx.stroke();
}
