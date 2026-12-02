// Lulu's Little Garden — fixed-step loop, screens, input wiring, shot mode.
import { STEP, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_DAY, EVENT_OVER, EVENT_SOUND } from './world.js';
import { createInput } from './input.js';
import { createSound } from './sound.js';
import { drawGarden, SCREEN_OVER, SCREEN_PAUSE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

const random = createRandom(seed);
const world = createWorld(random);
const input = createInput(canvas);
const sound = createSound();

let screen = SCREEN_TITLE;
let time = 0;
let best = 0;
let accumulator = 0;
let last = performance.now();

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT);
  canvas.width = Math.round(VIEW_WIDTH * scale);
  canvas.height = Math.round(VIEW_HEIGHT * scale);
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function updateStatus() {
  const s = world.state;
  const ready = s.plots.filter((p) => p.crop && p.crop.stage >= 3).length;
  status.textContent = `Lulu's Little Garden. Day ${s.day} of 7, score ${s.score}, `
    + `${ready} crops ready, seeds carrot ${s.seeds.carrot} tomato ${s.seeds.tomato} sunflower ${s.seeds.sunflower} pumpkin ${s.seeds.pumpkin}. `
    + (screen === SCREEN_OVER ? `Season over. Final score ${s.score}.` : 'Arrows or WASD move, Space acts on a plot, 1 2 3 4 pick a seed.');
}

function playSoundFor(action) {
  if (action === 'plant') sound.plant();
  else if (action === 'water') sound.water();
  else if (action === 'harvest') sound.harvest();
  else if (action === 'weed') sound.weed();
}

function startGame() {
  world.reset();
  screen = SCREEN_PLAY;
  sound.click();
}

function frame(now) {
  const elapsed = Math.min(0.25, (now - last) / 1000);
  last = now;
  time += elapsed;
  input.updateMove();
  const pressed = input.takePressed();
  const click = input.takeClick();

  if (pressed.has('p') || pressed.has('P')) {
    if (screen === SCREEN_PLAY) screen = SCREEN_PAUSE;
    else if (screen === SCREEN_PAUSE) screen = SCREEN_PLAY;
  }
  if (pressed.has('r') || pressed.has('R')) {
    if (screen !== SCREEN_TITLE) startGame();
  }

  if (screen === SCREEN_TITLE) {
    if (pressed.has(' ') || pressed.has('Enter') || click) startGame();
  } else if (screen === SCREEN_OVER) {
    if (pressed.has('r') || pressed.has('R') || pressed.has(' ') || click) startGame();
  } else if (screen === SCREEN_PAUSE) {
    if (click) screen = SCREEN_PLAY;
  } else {
    // Playing: one action per Space press or click, then the fixed steps.
    let action = null;
    if (pressed.has(' ')) {
      action = { index: world.nearestPlot(world.state.lulu.x, world.state.lulu.y), seed: input.state.seed };
    } else if (click) {
      const scaleX = VIEW_WIDTH / canvas.width;
      const scaleY = VIEW_HEIGHT / canvas.height;
      const lx = click.x * scaleX;
      const ly = click.y * scaleY;
      const index = world.nearestPlot(lx, ly);
      const centre = world.plotCentre(index);
      if (Math.hypot(centre.x - lx, centre.y - ly) < 130) {
        action = { index, seed: input.state.seed };
      }
    }
    accumulator += elapsed;
    let guard = 0;
    while (accumulator >= STEP && guard < 8) {
      accumulator -= STEP;
      guard += 1;
      const events = world.step(STEP, input.state.move, action);
      action = null;
      if (events & EVENT_SOUND) playSoundFor(world.state.lastAction);
      if (events & EVENT_DAY) sound.day();
      if (events & EVENT_OVER) {
        screen = SCREEN_OVER;
        best = Math.max(best, world.state.score);
        sound.over();
        break;
      }
    }
  }

  // Nearest plot highlight for the renderer.
  world.state.nearestIndex = world.nearestPlot(world.state.lulu.x, world.state.lulu.y);

  ctx.setTransform(canvas.width / VIEW_WIDTH, 0, 0, canvas.height / VIEW_HEIGHT, 0, 0);
  drawGarden(ctx, world.state, screen, input.state.seed, time);
  updateStatus();
  requestAnimationFrame(frame);
}

if (shotName) {
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  best = staged.best;
  world.state.best = best;
  // One still frame for the screenshot, then signal readiness.
  ctx.setTransform(canvas.width / VIEW_WIDTH, 0, 0, canvas.height / VIEW_HEIGHT, 0, 0);
  drawGarden(ctx, world.state, screen, input.state.seed, 1.2);
  updateStatus();
  window.__shotReady = true;
} else {
  requestAnimationFrame(frame);
}
