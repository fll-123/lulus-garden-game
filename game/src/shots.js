// The screenshot scenes behind ?shot=start|play|over. Each one plays the real
// rules forward from a fresh world, steered by a simple autopilot that picks the
// most useful plot — harvest ready crops, clear weeds, water dry crops, then
// plant — so each frame is what a real game looks like, and the same seed
// always gives the same frame.
import { DAY_LENGTH, DAYS_PER_SEASON, MAX_STAGE, STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 52;
const END_LIMIT_SECONDS = 60 * 12;

// Value of acting on a plot, minus a walking penalty so Lulu works the beds
// nearest her instead of marching back and forth across the garden.
function plotScore(world, index, day) {
  const plot = world.state.plots[index];
  const centre = world.plotCentre(index);
  const dist = Math.hypot(centre.x - world.state.lulu.x, centre.y - world.state.lulu.y);
  let value = 0;
  if (plot.weed) value = 100;
  else if (plot.crop && plot.crop.stage >= MAX_STAGE) value = 90;
  else if (!plot.crop) {
    // Fill the beds first: an empty bed beats watering while the garden is sparse.
    const planted = world.state.plots.filter((p) => p.crop).length;
    if (planted < 9) value = 85;
    else if (day >= 4) value = 50;
    else if (day >= 2) value = 45;
    else value = 40;
  } else if (plot.crop && plot.moisture < 0.5) value = 70;
  return value - dist * 0.15;
}

// Pick a seed that keeps the garden mixed: pumpkins go in early (they are
// slow), sunflowers from day 2, tomatoes once the beds fill, carrots to plug
// gaps. actOn falls back to the first seed in stock when the pick runs out.
function pickSeed(world, target) {
  const state = world.state;
  const planted = (type) => state.plots.filter((p) => p.crop && p.crop.type === type).length;
  if (state.day <= 2 && state.seeds.pumpkin > 0 && planted('pumpkin') < 2) return 'pumpkin';
  if (state.day >= 2 && state.seeds.sunflower > 0 && planted('sunflower') < 3) return 'sunflower';
  if (state.day >= 2 && state.seeds.tomato > 0 && planted('tomato') < 3) return 'tomato';
  if (state.day >= 4 && state.seeds.pumpkin > 0) return 'pumpkin';
  return 'carrot';
}

// Drive Lulu toward a plot and act when close; returns the move + action.
function autopilot(world) {
  const state = world.state;
  let target = -1;
  let bestScore = -1;
  for (let i = 0; i < state.plots.length; i += 1) {
    const s = plotScore(world, i, state.day);
    if (s > bestScore) { bestScore = s; target = i; }
  }
  const centre = world.plotCentre(target);
  const dx = centre.x - state.lulu.x;
  const dy = centre.y - state.lulu.y;
  const dist = Math.hypot(dx, dy);
  const move = { x: 0, y: 0 };
  if (dist > 46) {
    move.x = dx / dist;
    move.y = dy / dist;
    return { move, action: null };
  }
  return { move, action: { index: target, seed: pickSeed(world, target) } };
}

function runFor(world, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const { move, action } = autopilot(world);
    const events = world.step(STEP, move, action);
    if (events & EVENT_OVER) return true;
  }
  return false;
}

// Stand Lulu in front of a good-looking crop for the frame, watering can
// toward it: she ends up fully visible instead of half-hidden behind a bed.
function poseLulu(world) {
  const state = world.state;
  const ready = state.plots
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p.crop && p.crop.stage >= MAX_STAGE);
  const grown = state.plots
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p.crop && p.crop.stage >= 2);
  const pick = ready.length ? ready : grown;
  if (!pick.length) return;
  // The most central crop of the best group.
  pick.sort((a, b) => {
    const ca = world.plotCentre(a.i);
    const cb = world.plotCentre(b.i);
    return Math.abs(ca.x - 640) + Math.abs(ca.y - 330) - (Math.abs(cb.x - 640) + Math.abs(cb.y - 330));
  });
  const c = world.plotCentre(pick[0].i);
  state.lulu.x = Math.max(90, Math.min(1190, c.x - 30));
  state.lulu.y = c.y + 78;
  state.lulu.facing = 1;
}

/**
 * Set `world` to the named scene (start, play or over; any other name is start)
 * and return the screen to draw and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'over') {
    runFor(world, START_SECONDS);
    // Lulu peeks out at the lower left, clear of the title panel.
    world.state.lulu.x = 210;
    world.state.lulu.y = 690;
    world.state.lulu.facing = 1;
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'over') {
    runFor(world, END_LIMIT_SECONDS);
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  runFor(world, PLAY_SECONDS);
  poseLulu(world);
  return { screen: SCREEN_PLAY, best: world.state.score };
}
