// The screenshot scenes behind ?shot=start|play|over. Each one plays the real
// rules forward from a fresh world, steered by a simple autopilot that picks the
// most useful plot — harvest ready crops, clear weeds, water dry crops, then
// plant — so each frame is what a real game looks like, and the same seed
// always gives the same frame.
import { DAY_LENGTH, DAYS_PER_SEASON, MAX_STAGE, STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 30;
const END_LIMIT_SECONDS = 60 * 12;

function plotScore(world, index, day) {
  const plot = world.state.plots[index];
  if (plot.weed) return 100;
  if (plot.crop && plot.crop.stage >= MAX_STAGE) return 90;
  // Fill the beds first: an empty bed beats watering while the garden is sparse.
  const planted = world.state.plots.filter((p) => p.crop).length;
  if (!plot.crop) {
    if (planted < 9) return 85;
    if (day >= 4) return 50;
    if (day >= 2) return 45;
    return 40;
  }
  if (plot.crop && plot.moisture < 0.5) return 70;
  return 0;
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
  const seed = state.day >= 4 ? 'pumpkin' : state.day >= 2 ? 'tomato' : 'carrot';
  return { move, action: { index: target, seed } };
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

/**
 * Set `world` to the named scene (start, play or over; any other name is start)
 * and return the screen to draw and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'over') {
    runFor(world, START_SECONDS);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'over') {
    runFor(world, END_LIMIT_SECONDS);
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  runFor(world, PLAY_SECONDS);
  return { screen: SCREEN_PLAY, best: world.state.score };
}
