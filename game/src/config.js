// Gobble's Great Escape — tuning and stage constants. One place for every
// number the game balances on, so a tune never means hunting through files.

export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 452;

export const ESCAPE_DISTANCE = 1000; // metres to the forest gate
export const START_LIVES = 3;

export const TURKEY = {
  x: 170,
  w: 58,
  h: 52,
  runSpeed: 300,
  jumpSpeed: 560,
  gravity: 1500,
  dashSpeed: 720,
  dashTime: 0.16,
  dashCooldown: 1.1,
};

export const FARMER = {
  startGap: 210, // pixels behind the turkey at the start of a run
  catchGap: 26, // gap at or below this means caught
  maxGap: 300,
  gainPerStumble: 62, // how much closer the farmer gets on a hit
  pushPerCorn: 4, // how much the farmer falls back per corn eaten
};

// Stages the turkey runs through: farmyard, barn, kitchen, then the gate.
export const STAGES = [
  { from: 0, to: 300, name: 'FARMYARD', sky: '#f6c453', hill: '#7fb069', ground: '#a9713f' },
  { from: 300, to: 650, name: 'THE BARN', sky: '#e8965a', hill: '#8a5a2b', ground: '#6e4520' },
  { from: 650, to: 1000, name: 'THE KITCHEN', sky: '#c96f4a', hill: '#5d3a3a', ground: '#7a3b2e' },
];

export const HAZARDS = {
  fence: { w: 26, h: 64, score: 5 },
  hay: { w: 54, h: 48, score: 5 },
  oven: { w: 78, h: 92, score: 15 },
  knife: { w: 20, h: 74, score: 15 },
  puddle: { w: 86, h: 12, score: 0 },
};

export const CORN_SCORE = 10;
export const GOLDEN_CORN_SCORE = 50;
