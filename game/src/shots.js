// Screenshot staging: ?shot= presets put the garden into a rich, fixed
// state so each screenshot is a real render of the game's own code.

import { CROPS, CROP_ORDER } from './crops.js';

function setBed(state, t, c, crop, growth, moisture) {
  state.beds[t][c] = { crop, growth, moisture, dripFed: true };
}

function presetGarden(state) {
  // Terrace A: tomato ready, chili growing, basil sprout, lettuce seed.
  setBed(state, 0, 0, 'tomato', 3, 62);
  setBed(state, 0, 1, 'chili', 2.6, 48);
  setBed(state, 0, 2, 'basil', 0.6, 70);
  setBed(state, 0, 3, 'lettuce', 0.1, 55);
  // Terrace B: strawberry growing, tomato sprout, lettuce ready, one empty.
  setBed(state, 1, 0, 'strawberry', 3.4, 58);
  setBed(state, 1, 1, 'tomato', 1.2, 22);
  setBed(state, 1, 2, 'lettuce', 1, 44);
  state.beds[1][3] = { crop: null, growth: 0, moisture: 40, dripFed: false };
  // Terrace C: chili ready, basil growing, tomato seed, strawberry sprout.
  setBed(state, 2, 0, 'chili', 4, 66);
  setBed(state, 2, 1, 'basil', 1.4, 52);
  setBed(state, 2, 2, 'tomato', 0.2, 60);
  setBed(state, 2, 3, 'strawberry', 1.1, 35);
  state.seeds = { lettuce: 3, basil: 2, tomato: 4, chili: 1, strawberry: 2 };
  state.harvest = { lettuce: 3, basil: 1, tomato: 2, chili: 0, strawberry: 1 };
}

export function applyShot(state, shot) {
  if (!shot || shot === 'title') {
    state.screen = 'title';
    return;
  }
  if (shot === 'cover') {
    presetGarden(state);
    state.day = 5;
    state.coins = 86;
    state.tank = 62;
    state.canWater = 20;
    state.tool = 'can';
    state.screen = 'play';
    state.message = 'Drip lines watered the terraces this morning — two crops are ready to harvest!';
    return;
  }
  if (shot === 'water') {
    presetGarden(state);
    state.day = 3;
    state.coins = 54;
    state.tank = 48;
    state.canWater = 12;
    state.tool = 'can';
    state.screen = 'play';
    state.message = 'The tomatoes on Terrace B are thirsty — water them before the sun dries the soil!';
    return;
  }
  if (shot === 'harvest') {
    presetGarden(state);
    state.day = 6;
    state.coins = 132;
    state.tank = 71;
    state.canWater = 30;
    state.dayTotals = { day: 6, days: 1, harvested: 5, earned: 74, spent: 16, waterUsed: 60, rain: true };
    state.screen = 'dayend';
    state.message = 'Day 6 complete — 5 crops harvested and sold for 74 coins!';
    return;
  }
  // 'play' or anything else: a plain mid-game state.
  presetGarden(state);
  state.day = 4;
  state.coins = 63;
  state.screen = 'play';
}
