// Game state: coins, calendar, water tank, beds, inventories, totals.
// Water and soil carry between days: moisture, tank level and drip settings
// persist, so yesterday's watering still matters tomorrow.

import {
  CROP_ORDER, CROPS, TOTAL_DAYS, TANK_CAPACITY, CAN_CAPACITY,
  seasonOfDay, dayInSeason,
} from './crops.js';

export function emptyBed() {
  return { crop: null, growth: 0, moisture: 55, dripFed: false };
}

export function createState() {
  const beds = [];
  for (let t = 0; t < 3; t++) {
    const row = [];
    for (let c = 0; c < 4; c++) row.push(emptyBed());
    beds.push(row);
  }
  const seeds = {};
  const harvest = {};
  for (const key of CROP_ORDER) {
    seeds[key] = 0;
    harvest[key] = 0;
  }
  seeds.lettuce = 4;
  seeds.basil = 3;
  seeds.tomato = 3;
  seeds.chili = 2;
  seeds.strawberry = 2;
  return {
    screen: 'title', // title | play | pause | dayend | seasonend | gameover
    day: 1,
    coins: 40,
    tank: 80,
    canWater: CAN_CAPACITY,
    seeds,
    harvest,
    beds,
    dripOn: [true, true, true],
    tool: 'can', // 'can' | seed key
    selectedSeed: 'tomato',
    message: 'Welcome to Terrace Tides! Pick a seed, plant it, water it.',
    messageTimer: 0,
    rainToday: false,
    dayTotals: null,
    seasonTotals: null,
    finalTotals: null,
    today: { harvested: 0, earned: 0, spent: 0, waterUsed: 0, rain: false },
    seasonSpentMark: 0,
    stats: {
      planted: 0, watered: 0, harvested: 0, earned: 0, spent: 0,
      waterUsed: 0, rainDays: 0, daysPlayed: 0,
    },
    seasonStats: { harvested: 0, earned: 0, waterUsed: 0 },
    hover: null,
    mouse: { x: 0, y: 0 },
    startedAt: Date.now(),
  };
}

export function season(state) {
  return seasonOfDay(state.day);
}

export function dayInSeasonOf(state) {
  return dayInSeason(state.day);
}

export function isLastDay(state) {
  return state.day >= TOTAL_DAYS;
}

export function isSeasonEnd(state) {
  return dayInSeasonOf(state) === 7;
}

export function bedStage(bed) {
  if (!bed.crop) return -1;
  const need = CROPS[bed.crop].days;
  if (bed.growth >= need) return 3;
  const frac = bed.growth / need;
  if (frac < 0.25) return 0;
  if (frac < 0.6) return 1;
  return 2;
}

export function isMature(bed) {
  return bed.crop !== null && bedStage(bed) === 3;
}

export function totalHarvestCount(state) {
  return CROP_ORDER.reduce((n, k) => n + state.harvest[k], 0);
}

export function setMessage(state, text) {
  state.message = text;
  state.messageTimer = 6;
}
