// Lulu's Little Garden — the rules: beds, crops, water, weeds, days, score.
// A plot holds one crop (or nothing), a moisture level, and maybe a weed.
// A crop grows only while its soil is wet; a weed stalls it until cleared.
import {
  BEDS_X, BEDS_Y, COMBO_BONUS, COMBO_WINDOW, CROP_ORDER, CROPS, DAY_LENGTH,
  DAYS_PER_SEASON, LULU_SPEED, MAX_STAGE, MOISTURE_DECAY, MOISTURE_GROW_MIN,
  PLOT_COLS, PLOT_GAP_X, PLOT_GAP_Y, PLOT_HEIGHT, PLOT_ROWS, PLOT_WIDTH,
  RAIN_DAY_MAX, RAIN_DAY_MIN, SEED_DAILY, SEED_MAX, SEED_START, VIEW_HEIGHT,
  VIEW_WIDTH, WEED_CLEAR_POINTS,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_DAY = 1;
export const EVENT_OVER = 2;
export const EVENT_SOUND = 4;

export function plotCentre(index) {
  const col = index % PLOT_COLS;
  const row = Math.floor(index / PLOT_COLS);
  return {
    x: BEDS_X + col * (PLOT_WIDTH + PLOT_GAP_X) + PLOT_WIDTH / 2,
    y: BEDS_Y + row * (PLOT_HEIGHT + PLOT_GAP_Y) + PLOT_HEIGHT / 2,
  };
}

export function plotRect(index) {
  const col = index % PLOT_COLS;
  const row = Math.floor(index / PLOT_COLS);
  return {
    x: BEDS_X + col * (PLOT_WIDTH + PLOT_GAP_X),
    y: BEDS_Y + row * (PLOT_HEIGHT + PLOT_GAP_Y),
    width: PLOT_WIDTH,
    height: PLOT_HEIGHT,
  };
}

function freshPlot() {
  return { crop: null, moisture: 0.35, weed: false };
}

function freshCrop(type) {
  return { type, progress: 0, stage: 0 };
}

export function createWorld(random) {
  const state = {
    day: 1,
    dayTime: 0,
    score: 0,
    best: 0,
    seeds: { ...SEED_START },
    harvest: { carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0 },
    plots: [],
    lulu: { x: VIEW_WIDTH / 2, y: VIEW_HEIGHT - 90, facing: 1 },
    combo: 0,
    comboTimer: 0,
    over: false,
    popups: [],
    droplets: [],
    bursts: [],
    rainDay: random.int(RAIN_DAY_MIN, RAIN_DAY_MAX),
    lastHarvestAt: -999,
    time: 0,
  };
  for (let i = 0; i < PLOT_COLS * PLOT_ROWS; i += 1) state.plots.push(freshPlot());

  function popup(x, y, text, colour) {
    state.popups.push({ x, y, text, colour, life: 1.2 });
  }

  function nearestPlot(x, y) {
    let bestIndex = 0;
    let bestDist = Infinity;
    for (let i = 0; i < state.plots.length; i += 1) {
      const c = plotCentre(i);
      const d = (c.x - x) * (c.x - x) + (c.y - y) * (c.y - y);
      if (d < bestDist) { bestDist = d; bestIndex = i; }
    }
    return bestIndex;
  }

  function plant(index, type) {
    const plot = state.plots[index];
    if (plot.crop || plot.weed || state.seeds[type] <= 0) return false;
    plot.crop = freshCrop(type);
    state.seeds[type] -= 1;
    const c = plotCentre(index);
    popup(c.x, c.y - 20, `${CROPS[type].name} planted`, '#2e7d32');
    return true;
  }

  function water(index) {
    const plot = state.plots[index];
    if (plot.weed) return false;
    if (!plot.crop) {
      plot.moisture = Math.min(1, plot.moisture + 0.4);
      return true;
    }
    plot.moisture = 1;
    const c = plotCentre(index);
    for (let i = 0; i < 8; i += 1) {
      state.droplets.push({
        x: c.x + random.range(-50, 50), y: c.y - 50, vy: random.range(160, 260), life: 0.6,
      });
    }
    return true;
  }

  function clearWeed(index) {
    const plot = state.plots[index];
    if (!plot.weed) return false;
    plot.weed = false;
    state.score += WEED_CLEAR_POINTS;
    const c = plotCentre(index);
    popup(c.x, c.y - 20, `+${WEED_CLEAR_POINTS} weed cleared`, '#6d4c41');
    return true;
  }

  function harvest(index) {
    const plot = state.plots[index];
    if (!plot.crop || plot.crop.stage < MAX_STAGE || plot.weed) return false;
    const type = plot.crop.type;
    let points = CROPS[type].points;
    if (state.time - state.lastHarvestAt <= COMBO_WINDOW) {
      state.combo += 1;
      points += state.combo * COMBO_BONUS;
    } else {
      state.combo = 0;
    }
    state.lastHarvestAt = state.time;
    state.score += points;
    state.harvest[type] += 1;
    if (type === 'pumpkin') state.seeds.pumpkin = Math.min(SEED_MAX, state.seeds.pumpkin + 1);
    const c = plotCentre(index);
    popup(c.x, c.y - 30, `+${points}`, '#f08c0a');
    // A little burst of petals and stars over the harvested plot.
    for (let i = 0; i < 10; i += 1) {
      const a = random.range(0, Math.PI * 2);
      const sp = random.range(40, 110);
      state.bursts.push({
        x: c.x, y: c.y - 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
        life: 0.9, colour: i % 2 ? '#ffd54f' : CROPS[type].colour,
      });
    }
    plot.crop = null;
    plot.moisture = 0.4;
    return true;
  }

  // The smart action for a plot: weed first, then harvest, water, or plant.
  function actOn(index, selected) {
    const plot = state.plots[index];
    if (plot.weed) return clearWeed(index) ? 'weed' : null;
    if (plot.crop && plot.crop.stage >= MAX_STAGE) return harvest(index) ? 'harvest' : null;
    if (plot.crop) return water(index) ? 'water' : null;
    const type = selected && state.seeds[selected] > 0 ? selected : CROP_ORDER.find((t) => state.seeds[t] > 0);
    if (!type) return null;
    return plant(index, type) ? 'plant' : null;
  }

  function startDay() {
    const rainy = state.day === state.rainDay;
    for (const plot of state.plots) {
      // Rain tops every bed up; on a dry morning the soil keeps a little damp.
      plot.moisture = rainy ? 1 : Math.max(plot.moisture, 0.3);
    }
    if (rainy) {
      popup(VIEW_WIDTH / 2, 210, '☔ Rainy day — the rain waters everything!', '#4aa3df');
    }
    for (const type of CROP_ORDER) {
      state.seeds[type] = Math.min(SEED_MAX, state.seeds[type] + SEED_DAILY[type]);
    }
    // A couple of weeds creep in overnight.
    const weedCount = random.int(1, 2);
    for (let i = 0; i < weedCount; i += 1) {
      const plot = state.plots[random.int(0, state.plots.length - 1)];
      plot.weed = true;
    }
  }

  function endDay() {
    state.day += 1;
    state.dayTime = 0;
    state.combo = 0;
    if (state.day > DAYS_PER_SEASON) {
      state.over = true;
      state.best = Math.max(state.best, state.score);
      return EVENT_OVER;
    }
    startDay();
    return EVENT_DAY;
  }

  // Move Lulu by (dx, dy) in [-1, 1] each, run one fixed step, and return events.
  function step(dt, move, action) {
    if (state.over) return EVENT_OVER;
    state.time += dt;
    state.dayTime += dt;
    state.comboTimer = Math.max(0, state.comboTimer - dt);

    const lulu = state.lulu;
    const nx = lulu.x + move.x * LULU_SPEED * dt;
    const ny = lulu.y + move.y * LULU_SPEED * dt;
    lulu.x = Math.max(60, Math.min(VIEW_WIDTH - 60, nx));
    lulu.y = Math.max(110, Math.min(VIEW_HEIGHT - 70, ny));
    if (move.x !== 0) lulu.facing = move.x > 0 ? 1 : -1;

    let events = EVENT_NONE;
    if (action) {
      const done = actOn(action.index, action.seed);
      if (done) {
        state.lastAction = done;
        events |= EVENT_SOUND;
      }
    }

    const rainy = state.day === state.rainDay;
    for (const plot of state.plots) {
      // Rain keeps the soil wet all day, so nothing dries out.
      if (!rainy) plot.moisture = Math.max(0, plot.moisture - MOISTURE_DECAY * dt);
      if (plot.crop && !plot.weed && plot.moisture > MOISTURE_GROW_MIN) {
        const crop = plot.crop;
        crop.progress += dt / CROPS[crop.type].growSeconds;
        crop.stage = Math.min(MAX_STAGE, Math.floor(crop.progress));
      }
    }

    for (const drop of state.droplets) {
      drop.y += drop.vy * dt;
      drop.life -= dt;
    }
    state.droplets = state.droplets.filter((d) => d.life > 0);
    for (const b of state.bursts) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 160 * dt;
      b.life -= dt;
    }
    state.bursts = state.bursts.filter((b) => b.life > 0);
    for (const p of state.popups) {
      p.y -= 30 * dt;
      p.life -= dt;
    }
    state.popups = state.popups.filter((p) => p.life > 0);

    if (state.dayTime >= DAY_LENGTH) events |= endDay();
    return events;
  }

  function reset() {
    const best = state.best;
    const fresh = createWorld(random);
    Object.assign(state, fresh.state);
    state.best = best;
  }

  return { state, step, actOn, nearestPlot, plotCentre, plotRect, reset, startDay };
}
