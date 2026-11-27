// Gobble Run tuning: canvas, physics, stages and the seeded random source.
// Every number the game balances on lives here, so tuning never touches logic.
export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 452;
export const GOAL_DISTANCE = 1500; // metres to the woods: escape!
export const START_LIVES = 3;

export const TUNING = {
  baseSpeed: 250,          // px/s at the start of a run
  speedPerMetre: 0.09,     // run gets faster the further you get
  maxSpeed: 430,
  jumpVelocity: -720,
  gravity: 1750,
  dashMultiplier: 1.65,
  dashSeconds: 0.55,
  dashCooldown: 2.2,
  hideSeconds: 1.6,
  farmerStartGap: 280,     // px behind the turkey
  farmerCreep: 7,          // px/s the farmer gains when you dawdle
  farmerCatchGap: 26,      // gap <= this and he grabs you
  cornGapBonus: 42,        // corn distracts him: he stops to peck
  hideGapBonus: 110,       // a good hide loses him completely
  hitGapPenalty: 55,       // stumbling lets him close in
  spawnGapMin: 300,        // px between hazards, shrinks with difficulty
  spawnGapMax: 560,
};

// One stage per stretch of the escape: the farmyard, the barn, the kitchen.
export const STAGES = [
  { name: 'The Farmyard', from: 0,    sky: ['#ffd98a', '#ff9e57'], ground: '#8a5a2b',
    grass: '#7fae4c', accent: '#c96f2e', hazards: ['fence', 'hay'] },
  { name: 'The Barn',     from: 500,  sky: ['#e8a56b', '#a35a3a'], ground: '#6b4423',
    grass: '#5d7d3a', accent: '#8a4a2b', hazards: ['fence', 'hay', 'knife'] },
  { name: 'The Kitchen',  from: 1000, sky: ['#f2b879', '#c96a4a'], ground: '#7a4a30',
    grass: '#8a6a4a', accent: '#b03024', hazards: ['fence', 'hay', 'knife', 'oven'] },
];

export function stageFor(distance) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distance >= s.from) stage = s;
  return stage;
}

// Deterministic PRNG (mulberry32) so screenshots and replays are reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, t) => a + (b - a) * t;
