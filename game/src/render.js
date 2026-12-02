// Lulu's Little Garden — all drawing: the garden, Lulu, the HUD and the screens.
import {
  CROPS, CROP_ORDER, DAY_LENGTH, DAYS_PER_SEASON, MAX_STAGE, PLOT_COLS,
  SEASON_NAME, VIEW_HEIGHT, VIEW_WIDTH,
} from './config.js';
import { plotCentre, plotRect } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_OVER = 'over';

const SKY_TOP = '#8ec9e8';
const SKY_BOTTOM = '#e8f3d8';
const GRASS = '#7cbf5a';
const GRASS_DARK = '#68a94e';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLeaf(ctx, x, y, size, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 3, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One crop plant, drawn for its stage: seed dots, sprout, leaves, then fruit.
function drawCrop(ctx, x, y, crop) {
  const info = CROPS[crop.type];
  const base = y + 34;
  if (crop.stage === 0) {
    ctx.fillStyle = '#5d4037';
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.arc(x + dx, base - 6, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  ctx.strokeStyle = '#2f7d3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, base);
  ctx.lineTo(x, base - 14 - crop.stage * 12);
  ctx.stroke();
  const top = base - 14 - crop.stage * 12;
  if (crop.stage === 1) {
    drawLeaf(ctx, x - 6, top + 6, 14, -0.7, info.leaf);
    drawLeaf(ctx, x + 6, top + 6, 14, 0.7, info.leaf);
  } else if (crop.stage === 2) {
    drawLeaf(ctx, x - 10, top + 10, 20, -0.8, info.leaf);
    drawLeaf(ctx, x + 10, top + 10, 20, 0.8, info.leaf);
    drawLeaf(ctx, x, top + 2, 18, 0, '#4caf50');
  } else {
    drawLeaf(ctx, x - 12, top + 12, 22, -0.8, info.leaf);
    drawLeaf(ctx, x + 12, top + 12, 22, 0.8, info.leaf);
    drawLeaf(ctx, x, top + 4, 20, 0, '#4caf50');
    ctx.fillStyle = info.colour;
    if (crop.type === 'carrot') {
      ctx.beginPath();
      ctx.moveTo(x - 10, base - 26);
      ctx.lineTo(x + 10, base - 26);
      ctx.lineTo(x, base - 6);
      ctx.closePath();
      ctx.fill();
    } else if (crop.type === 'tomato') {
      for (const [dx, dy] of [[-11, -18], [11, -22], [0, -12]]) {
        ctx.beginPath();
        ctx.arc(x + dx, base + dy, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (crop.type === 'sunflower') {
      // A tall bright flower head, the tallest plant in the garden.
      ctx.strokeStyle = '#2f7d3a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x, base);
      ctx.lineTo(x, base - 52);
      ctx.stroke();
      for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * Math.PI * 2;
        ctx.fillStyle = '#ffc61a';
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 13, base - 54 + Math.sin(a) * 13, 8, 5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#6d4c41';
      ctx.beginPath();
      ctx.arc(x, base - 54, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8d6e63';
      for (const [dx, dy] of [[-4, -3], [4, -3], [0, 4]]) {
        ctx.beginPath();
        ctx.arc(x + dx, base - 54 + dy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.beginPath();
      ctx.ellipse(x, base - 16, 18, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c96a00';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, base - 28);
      ctx.quadraticCurveTo(x + 4, base - 34, x + 8, base - 32);
      ctx.stroke();
    }
  }
  // A ready crop sparkles so it reads even on a small contact sheet.
  if (crop.stage >= MAX_STAGE) {
    ctx.fillStyle = '#fff176';
    for (const [dx, dy] of [[-18, -34], [16, -40], [0, -46]]) {
      const s = 3;
      ctx.beginPath();
      ctx.moveTo(x + dx, base + dy - s);
      ctx.lineTo(x + dx + s, base + dy);
      ctx.lineTo(x + dx, base + dy + s);
      ctx.lineTo(x + dx - s, base + dy);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawWeed(ctx, x, y, t) {
  const sway = Math.sin(t * 2 + x) * 3;
  ctx.strokeStyle = '#33691e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const angle of [-0.6, -0.2, 0.2, 0.6]) {
    ctx.beginPath();
    ctx.moveTo(x, y + 30);
    ctx.quadraticCurveTo(x + Math.sin(angle) * 14 + sway, y + 8, x + Math.sin(angle) * 22 + sway, y - 8);
    ctx.stroke();
  }
}

// Lulu the capybara, golden and chubby, orange on her head, watering can in paw.
function drawLulu(ctx, x, y, facing, t) {
  const bob = Math.sin(t * 6) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing, 1);
  // Tail-side body.
  ctx.fillStyle = '#f2b234';
  ctx.beginPath();
  ctx.ellipse(0, 0, 42, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly.
  ctx.fillStyle = '#fdf3d0';
  ctx.beginPath();
  ctx.ellipse(6, 8, 26, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.fillStyle = '#f7c44e';
  ctx.beginPath();
  ctx.arc(30, -22, 22, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.fillStyle = '#e8a91c';
  ctx.beginPath();
  ctx.arc(18, -40, 7, 0, Math.PI * 2);
  ctx.arc(40, -42, 7, 0, Math.PI * 2);
  ctx.fill();
  // Orange on her head.
  ctx.fillStyle = '#ff8c1a';
  ctx.beginPath();
  ctx.arc(30, -46, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2f7d3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(30, -54);
  ctx.quadraticCurveTo(36, -60, 42, -56);
  ctx.stroke();
  // Face.
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(36, -26, 2.6, 0, Math.PI * 2);
  ctx.arc(46, -26, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6d4c41';
  ctx.beginPath();
  ctx.ellipse(41, -16, 5, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Watering can in her front paws.
  ctx.fillStyle = '#4aa3df';
  roundRect(ctx, 34, -6, 30, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#357ab8';
  ctx.fillRect(34, -6, 30, 5);
  ctx.strokeStyle = '#357ab8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(64, 2);
  ctx.quadraticCurveTo(78, -6, 76, -14);
  ctx.stroke();
  ctx.fillStyle = '#7cc4ef';
  ctx.beginPath();
  ctx.arc(76, -15, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlot(ctx, plot, index, highlight, t) {
  const r = plotRect(index);
  const wet = plot.moisture;
  const soil = `rgb(${Math.round(122 - wet * 45)}, ${Math.round(84 - wet * 28)}, ${Math.round(52 - wet * 18)})`;
  ctx.fillStyle = soil;
  roundRect(ctx, r.x, r.y, r.width, r.height, 12);
  ctx.fill();
  ctx.strokeStyle = highlight ? '#ffd54f' : '#5d4037';
  ctx.lineWidth = highlight ? 4 : 2;
  roundRect(ctx, r.x, r.y, r.width, r.height, 12);
  ctx.stroke();
  // Soil rows.
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 2;
  for (const dy of [r.height / 3, (2 * r.height) / 3]) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + dy);
    ctx.lineTo(r.x + r.width - 10, r.y + dy);
    ctx.stroke();
  }
  // Wet soil glistens.
  if (wet > 0.6) {
    ctx.fillStyle = 'rgba(174, 214, 241, 0.55)';
    for (const [dx, dy] of [[30, 26], [120, 60], [160, 30], [70, 90]]) {
      ctx.beginPath();
      ctx.ellipse(r.x + dx, r.y + dy, 9, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const c = plotCentre(index);
  if (plot.crop) drawCrop(ctx, c.x, c.y, plot.crop);
  if (plot.weed) drawWeed(ctx, c.x, c.y, t);
  if (plot.crop && plot.crop.stage >= MAX_STAGE) {
    ctx.fillStyle = '#ffd54f';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('READY!', c.x, r.y + 18);
  }
}

function drawHud(ctx, state, selected) {
  ctx.fillStyle = 'rgba(27, 60, 32, 0.82)';
  ctx.fillRect(0, 0, VIEW_WIDTH, 64);
  // Season calendar, left.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(SEASON_NAME.toUpperCase(), 18, 26);
  for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
    const x = 18 + d * 34;
    const done = d + 1 < state.day;
    const now = d + 1 === state.day;
    ctx.fillStyle = now ? '#ffd54f' : done ? '#81c784' : 'rgba(255,255,255,0.25)';
    roundRect(ctx, x, 34, 28, 22, 5);
    ctx.fill();
    ctx.fillStyle = now ? '#3a2a1a' : '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d + 1), x + 14, 50);
  }
  ctx.fillStyle = '#c8e6c9';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Day ${Math.min(state.day, DAYS_PER_SEASON)} / ${DAYS_PER_SEASON}`, 268, 50);
  // Day progress bar.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 268, 56, 120, 5, 2);
  ctx.fill();
  ctx.fillStyle = '#ffd54f';
  roundRect(ctx, 268, 56, 120 * Math.min(1, state.dayTime / DAY_LENGTH), 5, 2);
  ctx.fill();

  // Score, centre.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SCORE  ${state.score}`, VIEW_WIDTH / 2, 32);
  ctx.fillStyle = '#ffd54f';
  ctx.font = '15px sans-serif';
  ctx.fillText(`BEST ${Math.max(state.best, state.score)}`, VIEW_WIDTH / 2, 54);

  // Seed + harvest inventory, right (four crops, tight columns).
  let x = VIEW_WIDTH - 380;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('SEEDS', x, 22);
  ctx.fillText('HARVEST', x + 175, 22);
  CROP_ORDER.forEach((type, i) => {
    const info = CROPS[type];
    const sx = x + i * 44;
    ctx.font = '18px sans-serif';
    ctx.fillText(info.seed, sx, 50);
    ctx.fillStyle = selected === type ? '#ffd54f' : '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`×${state.seeds[type]}`, sx + 20, 50);
    const hx = x + 175 + i * 44;
    ctx.font = '18px sans-serif';
    ctx.fillText(info.seed, hx, 50);
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`×${state.harvest[type]}`, hx + 20, 50);
  });
  // Rainy-day tag, next to the calendar.
  if (state.day === state.rainDay) {
    ctx.fillStyle = '#aed6f1';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('☔ Rainy day', 410, 26);
  }
}

function drawPanel(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(20, 40, 22, 0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#fff8e1';
  roundRect(ctx, 320, 200, 640, 400, 24);
  ctx.fill();
  ctx.strokeStyle = '#f08c0a';
  ctx.lineWidth = 5;
  roundRect(ctx, 320, 200, 640, 400, 24);
  ctx.stroke();
  ctx.fillStyle = '#3a2a1a';
  ctx.font = 'bold 46px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW_WIDTH / 2, 268);
  ctx.font = '21px sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, VIEW_WIDTH / 2, 320 + i * 38));
}

export function drawGarden(ctx, state, screen, selected, time) {
  // Sky and sun.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  sky.addColorStop(0, SKY_TOP);
  sky.addColorStop(0.55, SKY_BOTTOM);
  sky.addColorStop(1, '#d9edc0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#ffe082';
  ctx.beginPath();
  ctx.arc(1150, 110, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy, s] of [[180, 110, 1], [520, 90, 0.8], [880, 130, 1.1]]) {
    const drift = ((time * 6 + cx) % 1400) - 100;
    ctx.beginPath();
    ctx.ellipse(drift, cy, 52 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(drift + 34 * s, cy + 6, 38 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rainy day: grey-blue tint and falling streaks over the garden.
  const rainy = state.day === state.rainDay && screen !== SCREEN_OVER;
  if (rainy) {
    ctx.fillStyle = 'rgba(70, 100, 130, 0.16)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.strokeStyle = 'rgba(174, 214, 241, 0.75)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 42; i += 1) {
      const rx = (i * 97 + time * 160) % 1340 - 30;
      const ry = (i * 53 + time * 320) % 620;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 8, ry + 24);
      ctx.stroke();
    }
  }
  // Hills and fence.
  ctx.fillStyle = '#8fc97a';
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.quadraticCurveTo(320, 90, 640, 140);
  ctx.quadraticCurveTo(960, 185, 1280, 130);
  ctx.lineTo(1280, 200);
  ctx.lineTo(0, 200);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a1887f';
  ctx.fillRect(0, 96, VIEW_WIDTH, 8);
  for (let x = 40; x < VIEW_WIDTH; x += 90) ctx.fillRect(x, 84, 8, 34);
  // Grass.
  ctx.fillStyle = GRASS;
  ctx.fillRect(0, 130, VIEW_WIDTH, VIEW_HEIGHT - 130);
  ctx.fillStyle = GRASS_DARK;
  for (let x = 30; x < VIEW_WIDTH; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 800);
    ctx.lineTo(x + 6, 786);
    ctx.lineTo(x + 12, 800);
    ctx.fill();
  }
  // Wild daisies along the bottom of the garden.
  for (const [fx, fy] of [[80, 700], [1220, 690], [980, 760], [240, 780], [1140, 790], [620, 800]]) {
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.arc(fx, fy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // A butterfly drifting over the grass (never on rainy days).
  if (!rainy) {
    const bx = 260 + ((time * 26) % 760);
    const by = 700 + Math.sin(time * 1.4) * 14;
    const flap = Math.sin(time * 14) * 0.5;
    ctx.fillStyle = '#ff8fb3';
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(flap * 0.3);
    ctx.beginPath();
    ctx.ellipse(-7, -4, 8, 6, -0.5, 0, Math.PI * 2);
    ctx.ellipse(7, -4, 8, 6, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f06292';
    ctx.beginPath();
    ctx.ellipse(0, 0, 3, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Beds.
  const nearest = state.nearestIndex ?? -1;
  state.plots.forEach((plot, i) => drawPlot(ctx, plot, i, i === nearest, time));
  // Water droplets and harvest bursts (not on the title screen, keep it clean).
  ctx.fillStyle = '#4aa3df';
  for (const d of state.droplets) {
    ctx.beginPath();
    ctx.arc(d.x, d.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const b of state.bursts || []) {
    ctx.globalAlpha = Math.max(0, Math.min(1, b.life));
    ctx.fillStyle = b.colour;
    const s = 4;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y - s);
    ctx.lineTo(b.x + s, b.y);
    ctx.lineTo(b.x, b.y + s);
    ctx.lineTo(b.x - s, b.y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (screen !== SCREEN_TITLE) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px sans-serif';
    for (const p of state.popups) {
      ctx.globalAlpha = Math.min(1, p.life);
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(30, 40, 20, 0.9)';
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.colour;
      ctx.fillText(p.text, p.x, p.y);
    }
  }
  ctx.globalAlpha = 1;
  // Lulu.
  drawLulu(ctx, state.lulu.x, state.lulu.y, state.lulu.facing, time);
  // HUD.
  drawHud(ctx, state, selected);
  // Hint line.
  ctx.fillStyle = 'rgba(27, 60, 32, 0.75)';
  ctx.fillRect(0, VIEW_HEIGHT - 34, VIEW_WIDTH, 34);
  ctx.fillStyle = '#e8f5e9';
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Move: ← → ↑ ↓ or WASD   •   Act on a plot: Space or click   •   Pick a seed: 1 carrot  2 tomato  3 sunflower  4 pumpkin   •   P pause   •   R restart', VIEW_WIDTH / 2, VIEW_HEIGHT - 12);

  if (screen === SCREEN_TITLE) {
    drawPanel(ctx, "LULU'S LITTLE GARDEN", [
      'Plant seeds, water them, and harvest before the season ends.',
      'Carrot +10 (fast)  •  Tomato +25  •  Sunflower +35',
      'Pumpkin +50 (slow) — a harvest gives a seed back.',
      'Rainy days water every bed for free.',
      'Weeds stall your crops — clear them for +2.',
      'Harvest in a row for combo bonuses.',
      'Water keeps soil wet; dry soil stops growth.',
      'Click or press Space to start',
    ], '#f08c0a');
  } else if (screen === SCREEN_PAUSE) {
    drawPanel(ctx, 'PAUSED', ['Take a breath, gardener.', 'Press P or click to keep going'], '#f08c0a');
  } else if (screen === SCREEN_OVER) {
    const total = CROP_ORDER.reduce((n, t) => n + state.harvest[t], 0);
    drawPanel(ctx, 'SEASON OVER', [
      `FINAL SCORE  ${state.score}`,
      `BEST  ${Math.max(state.best, state.score)}`,
      `You harvested ${total} crops in ${DAYS_PER_SEASON} days`,
      `Carrots ${state.harvest.carrot}  •  Tomatoes ${state.harvest.tomato}`,
      `Sunflowers ${state.harvest.sunflower}  •  Pumpkins ${state.harvest.pumpkin}`,
      'Press R or click to play again',
    ], '#f08c0a');
  }
}
