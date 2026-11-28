// Gobble's Great Escape — the HUD and the screens. Score, distance, lives,
// the farmer's proximity bar and the stage name during a run; a title screen
// before it and a caught/escaped screen after it, all drawn on canvas.

import { VIEW_W, VIEW_H, ESCAPE_DISTANCE, FARMER } from './config.js';
import { stageFor } from './world.js';

export function drawHud(ctx, run) {
  const { stage } = stageFor(run.distance);
  const pad = 16;

  // Top bar.
  ctx.fillStyle = 'rgba(43, 26, 14, 0.72)';
  ctx.beginPath();
  ctx.roundRect(0, 0, VIEW_W, 64, [0, 0, 12, 12]);
  ctx.fill();

  ctx.fillStyle = '#f6d9a0';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('SCORE  ' + run.score, pad, 28);
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(run.distance.toFixed(0) + ' m / ' + ESCAPE_DISTANCE + ' m', pad, 52);

  // Lives as hearts.
  for (let i = 0; i < run.lives; i++) {
    drawHeart(ctx, 330 + i * 30, 22, 11);
  }
  for (let i = run.lives; i < 3; i++) {
    ctx.strokeStyle = '#f6d9a0';
    ctx.lineWidth = 2;
    drawHeartOutline(ctx, 330 + i * 30, 22, 11);
  }

  // Farmer proximity: the bar drains as he closes in.
  const frac = Math.max(0, Math.min(1, run.farmerGap / FARMER.maxGap));
  ctx.fillStyle = '#2b1a0e';
  ctx.fillRect(520, 16, 220, 16);
  ctx.fillStyle = frac > 0.5 ? '#7fb069' : frac > 0.25 ? '#f6c453' : '#c0392b';
  ctx.fillRect(522, 18, 216 * frac, 12);
  ctx.fillStyle = '#f6d9a0';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('FARMER', 520, 48);
  ctx.fillText(frac > 0.5 ? 'far behind' : frac > 0.25 ? 'closing in!' : 'ON YOUR TAIL!', 600, 48);

  // Stage name and dash readiness.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(stage.name, VIEW_W - pad, 28);
  ctx.fillStyle = run.dashReady ? '#7fb069' : '#b09a7a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(run.dashReady ? 'DASH READY' : 'dash...', VIEW_W - pad, 52);
  ctx.textAlign = 'left';

  // Distance progress bar along the bottom.
  const prog = Math.min(1, run.distance / ESCAPE_DISTANCE);
  ctx.fillStyle = 'rgba(43, 26, 14, 0.55)';
  ctx.fillRect(0, VIEW_H - 12, VIEW_W, 12);
  ctx.fillStyle = '#ffd700';
  ctx.fillRect(0, VIEW_H - 12, VIEW_W * prog, 12);
}

function drawHeart(ctx, x, y, s) {
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.8);
  ctx.bezierCurveTo(x - s * 1.2, y, x - s * 0.6, y - s, x, y - s * 0.3);
  ctx.bezierCurveTo(x + s * 0.6, y - s, x + s * 1.2, y, x, y + s * 0.8);
  ctx.fill();
}

function drawHeartOutline(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.8);
  ctx.bezierCurveTo(x - s * 1.2, y, x - s * 0.6, y - s, x, y - s * 0.3);
  ctx.bezierCurveTo(x + s * 0.6, y - s, x + s * 1.2, y, x, y + s * 0.8);
  ctx.stroke();
}

export function drawTitle(ctx, time) {
  ctx.fillStyle = 'rgba(43, 26, 14, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText("GOBBLE'S", VIEW_W / 2, 130);
  ctx.fillText('GREAT ESCAPE', VIEW_W / 2, 190);
  ctx.fillStyle = '#fff';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('One turkey. One farmer. One Thanksgiving dinner to dodge.', VIEW_W / 2, 232);

  ctx.fillStyle = '#f6d9a0';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Run from the farmyard, through the barn, out of the kitchen —', VIEW_W / 2, 292);
  ctx.fillText('and reach the forest gate 1000 m away. Jump fences, dodge ovens', VIEW_W / 2, 318);
  ctx.fillText('and falling carving knives, eat corn to keep the farmer back.', VIEW_W / 2, 344);

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('Arrows / WASD — run    Space — flap (x2)    Shift / click — dash', VIEW_W / 2, 392);

  const pulse = 0.65 + Math.sin(time * 3) * 0.35;
  ctx.fillStyle = `rgba(255, 215, 0, ${pulse})`;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('PRESS ENTER OR CLICK TO RUN', VIEW_W / 2, 452);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, run, time) {
  ctx.fillStyle = 'rgba(43, 26, 14, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';

  if (run.endKind === 'escaped') {
    ctx.fillStyle = '#7fb069';
    ctx.font = 'bold 58px Georgia, serif';
    ctx.fillText('ESCAPED!', VIEW_W / 2, 160);
    ctx.fillStyle = '#fff';
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText('Gobble slips through the forest gate — no Thanksgiving dinner today.', VIEW_W / 2, 205);
  } else {
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 58px Georgia, serif';
    ctx.fillText('CAUGHT!', VIEW_W / 2, 160);
    ctx.fillStyle = '#fff';
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText('The farmer got his turkey. The oven was already warm...', VIEW_W / 2, 205);
  }

  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Score ' + run.score + '   •   Distance ' + run.distance.toFixed(0) + ' m', VIEW_W / 2, 268);
  ctx.fillStyle = '#f6d9a0';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Best score this session: ' + run.best, VIEW_W / 2, 302);

  const pulse = 0.65 + Math.sin(time * 3) * 0.35;
  ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW_W / 2, 380);
  ctx.textAlign = 'left';
}
