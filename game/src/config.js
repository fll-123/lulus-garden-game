// Lulu's Little Garden — shared constants.
// Logical playfield is 1280x853; the renderer scales it to the window.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 853;
export const STEP = 1 / 60;

export const DAYS_PER_SEASON = 7;
export const DAY_LENGTH = 24; // seconds of play per day
export const SEASON_NAME = 'Spring';

export const LULU_SPEED = 300; // px per second
export const LULU_RADIUS = 34;

// Garden beds: 3 rows x 4 plots.
export const PLOT_WIDTH = 196;
export const PLOT_HEIGHT = 118;
export const PLOT_GAP_X = 26;
export const PLOT_GAP_Y = 30;
export const BEDS_X = 116;
export const BEDS_Y = 150;
export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;

// Crop types: growSeconds is watered seconds per growth stage (3 stages).
export const CROPS = {
  carrot: { name: 'Carrot', seed: '🥕', points: 10, growSeconds: 5, colour: '#e8710a', leaf: '#3f9e4d' },
  tomato: { name: 'Tomato', seed: '🍅', points: 25, growSeconds: 8, colour: '#d9392b', leaf: '#2f7d3a' },
  sunflower: { name: 'Sunflower', seed: '🌻', points: 35, growSeconds: 10, colour: '#ffc61a', leaf: '#2e7d32' },
  pumpkin: { name: 'Pumpkin', seed: '🎃', points: 50, growSeconds: 12, colour: '#f08c0a', leaf: '#2e7d32' },
};
export const CROP_ORDER = ['carrot', 'tomato', 'sunflower', 'pumpkin'];
export const STAGE_NAMES = ['seed', 'sprout', 'growing', 'ready'];
export const MAX_STAGE = 3;

export const WEED_CLEAR_POINTS = 2;
export const COMBO_WINDOW = 4; // seconds between harvests to keep a combo
export const COMBO_BONUS = 5;
export const SEED_START = { carrot: 6, tomato: 4, sunflower: 3, pumpkin: 2 };
export const SEED_DAILY = { carrot: 1, tomato: 1, sunflower: 1, pumpkin: 1 };
export const SEED_MAX = 9;
export const MOISTURE_DECAY = 0.045; // per second
export const MOISTURE_GROW_MIN = 0.15;
// One day of the season is rainy (chosen by the seeded random at season
// start): the rain tops every plot's soil up, so nothing needs watering.
export const RAIN_DAY_MIN = 2;
export const RAIN_DAY_MAX = 4;
