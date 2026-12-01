// Game actions: planting, watering, harvesting, buying, selling, the water
// tank, drip lines, and ending the day (growth, rain, seasons, totals).

import {
  CROPS, CROP_ORDER, TANK_CAPACITY, CAN_CAPACITY, TANK_REFILL_AMOUNT,
  TANK_REFILL_COST, WATER_PER_WATERING, MOISTURE_PER_WATERING,
  DRIP_PER_TERRACE, DRIP_MOISTURE, TOTAL_DAYS, seasonOfDay, isBonusCrop,
  salePrice,
} from './crops.js';
import { createState, season, isMature, bedStage, setMessage } from './state.js';
import {
  sfxPlant, sfxWater, sfxHarvest, sfxCoin, sfxError, sfxRain,
  sfxDayEnd, sfxSeasonEnd, sfxClick,
} from './audio.js';

export function restartGame(state) {
  const fresh = createState();
  fresh.screen = 'play';
  fresh.message = 'A fresh rooftop! Pick a seed and plant it.';
  return fresh;
}

export function selectSeed(state, key) {
  if (state.tool === key) {
    buySeed(state, key);
    return;
  }
  state.tool = key;
  state.selectedSeed = key;
  setMessage(state, `${CROPS[key].name} seeds in hand — click an empty bed to plant. (Click again to buy more.)`);
  sfxClick();
}

export function buySeed(state, key) {
  const crop = CROPS[key];
  if (state.coins < crop.seedCost) {
    setMessage(state, `Not enough coins for ${crop.name} seeds (${crop.seedCost}c). Sell some harvest!`);
    sfxError();
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[key] += 1;
  state.today.spent += crop.seedCost;
  state.stats.spent += crop.seedCost;
  setMessage(state, `Bought 1 ${crop.name} seed for ${crop.seedCost}c.`);
  sfxCoin();
  return true;
}

export function plantBed(state, t, c) {
  const bed = state.beds[t][c];
  const key = state.tool;
  if (!CROPS[key]) return false;
  if (bed.crop) {
    setMessage(state, 'That bed is already planted. Water it or wait for harvest.');
    sfxError();
    return false;
  }
  if (state.seeds[key] <= 0) {
    setMessage(state, `No ${CROPS[key].name} seeds left — click the seed again to buy more.`);
    sfxError();
    return false;
  }
  state.seeds[key] -= 1;
  bed.crop = key;
  bed.growth = 0;
  bed.moisture = Math.max(bed.moisture, 30);
  state.stats.planted += 1;
  setMessage(state, `Planted ${CROPS[key].name} on Terrace ${'ABC'[t]}. Keep it watered!`);
  sfxPlant();
  return true;
}

export function waterBed(state, t, c) {
  const bed = state.beds[t][c];
  if (!bed.crop) {
    setMessage(state, 'Nothing planted there yet — pick a seed first.');
    sfxError();
    return false;
  }
  if (isMature(bed)) {
    setMessage(state, 'That crop is ready — click it to harvest, no more water needed!');
    sfxError();
    return false;
  }
  if (state.canWater < WATER_PER_WATERING) {
    setMessage(state, 'The can is empty! Press C to refill it from the tank.');
    sfxError();
    return false;
  }
  state.canWater -= WATER_PER_WATERING;
  bed.moisture = Math.min(100, bed.moisture + MOISTURE_PER_WATERING);
  state.today.waterUsed += WATER_PER_WATERING;
  state.seasonStats.waterUsed += WATER_PER_WATERING;
  state.stats.watered += 1;
  state.stats.waterUsed += WATER_PER_WATERING;
  setMessage(state, `Watered the ${CROPS[bed.crop].name}. Moisture ${Math.round(bed.moisture)}%.`);
  sfxWater();
  return true;
}

export function harvestBed(state, t, c) {
  const bed = state.beds[t][c];
  if (!bed.crop || !isMature(bed)) return false;
  const key = bed.crop;
  state.harvest[key] += 1;
  state.today.harvested += 1;
  state.seasonStats.harvested += 1;
  state.stats.harvested += 1;
  state.beds[t][c] = { crop: null, growth: 0, moisture: Math.max(20, bed.moisture - 10), dripFed: false };
  setMessage(state, `Harvested ${CROPS[key].name}! Sell it from the harvest basket.`);
  sfxHarvest();
  return true;
}

export function refillCan(state) {
  const need = CAN_CAPACITY - state.canWater;
  if (need <= 0) {
    setMessage(state, 'The can is already full.');
    return false;
  }
  if (state.tank <= 0) {
    setMessage(state, 'The tank is empty! Refill it (8c) or wait for rain.');
    sfxError();
    return false;
  }
  const amount = Math.min(need, state.tank);
  state.tank -= amount;
  state.canWater += amount;
  setMessage(state, `Refilled the can with ${Math.round(amount)}L from the tank.`);
  sfxClick();
  return true;
}

export function refillTank(state) {
  if (state.tank >= TANK_CAPACITY) {
    setMessage(state, 'The tank is already full.');
    return false;
  }
  if (state.coins < TANK_REFILL_COST) {
    setMessage(state, `Refilling the tank costs ${TANK_REFILL_COST}c — not enough coins.`);
    sfxError();
    return false;
  }
  state.coins -= TANK_REFILL_COST;
  state.tank = Math.min(TANK_CAPACITY, state.tank + TANK_REFILL_AMOUNT);
  state.today.spent += TANK_REFILL_COST;
  state.stats.spent += TANK_REFILL_COST;
  setMessage(state, `Tank refilled +${TANK_REFILL_AMOUNT}L for ${TANK_REFILL_COST}c.`);
  sfxCoin();
  return true;
}

export function sellHarvest(state) {
  let total = 0;
  let count = 0;
  for (const key of CROP_ORDER) {
    total += state.harvest[key] * salePrice(key, season(state));
    count += state.harvest[key];
    state.harvest[key] = 0;
  }
  if (count === 0) {
    setMessage(state, 'Nothing to sell yet — harvest a mature crop first.');
    sfxError();
    return false;
  }
  state.coins += total;
  state.today.earned += total;
  state.seasonStats.earned += total;
  state.stats.earned += total;
  setMessage(state, `Sold ${count} crops for ${total}c!`);
  sfxCoin();
  return true;
}

export function toggleDrip(state, t) {
  state.dripOn[t] = !state.dripOn[t];
  setMessage(state, `Drip line on Terrace ${'ABC'[t]} ${state.dripOn[t] ? 'ON — it will sip the tank each day' : 'OFF'}.`);
  sfxClick();
}

export function clickBed(state, t, c) {
  const bed = state.beds[t][c];
  if (bed.crop && isMature(bed)) return harvestBed(state, t, c);
  if (state.tool === 'can') return waterBed(state, t, c);
  return plantBed(state, t, c);
}

function applyDrip(state) {
  for (let t = 0; t < 3; t++) {
    if (!state.dripOn[t] || state.tank < DRIP_PER_TERRACE) continue;
    state.tank -= DRIP_PER_TERRACE;
    state.today.waterUsed += DRIP_PER_TERRACE;
    state.seasonStats.waterUsed += DRIP_PER_TERRACE;
    state.stats.waterUsed += DRIP_PER_TERRACE;
    for (let c = 0; c < 4; c++) {
      const bed = state.beds[t][c];
      if (bed.crop) bed.moisture = Math.min(100, bed.moisture + DRIP_MOISTURE);
      bed.dripFed = true;
    }
  }
}

function growBeds(state) {
  const seasonNow = season(state);
  for (let t = 0; t < 3; t++) {
    for (let c = 0; c < 4; c++) {
      const bed = state.beds[t][c];
      if (!bed.crop) {
        bed.moisture = Math.max(0, bed.moisture - 10);
        continue;
      }
      const bonus = isBonusCrop(bed.crop, seasonNow);
      let gain = 0;
      if (bed.moisture >= 50) gain = bonus ? 1.5 : 1;
      else if (bed.moisture >= 25) gain = 0.5;
      else gain = 0.25;
      bed.growth = Math.min(CROPS[bed.crop].days, bed.growth + gain);
      bed.moisture = Math.max(0, bed.moisture - 25);
    }
  }
}

export function endDay(state) {
  if (state.screen !== 'play') return;
  const day = state.day;
  const wasSeasonEnd = day % 7 === 0;
  const seasonNow = season(state);

  applyDrip(state);
  growBeds(state);

  // Rain: 1 in 4 days, free water for beds and tank.
  const rained = Math.random() < 0.25;
  if (rained) {
    for (let t = 0; t < 3; t++) {
      for (let c = 0; c < 4; c++) {
        state.beds[t][c].moisture = Math.min(100, state.beds[t][c].moisture + 25);
      }
    }
    state.tank = Math.min(TANK_CAPACITY, state.tank + 15);
    state.stats.rainDays += 1;
    sfxRain();
  }
  state.today.rain = rained;
  state.today.days = 1;
  state.stats.daysPlayed += 1;

  if (day >= TOTAL_DAYS) {
    state.finalTotals = {
      coins: state.coins,
      harvested: state.stats.harvested,
      earned: state.stats.earned,
      waterUsed: state.stats.waterUsed,
      rainDays: state.stats.rainDays,
      score: state.coins + state.stats.harvested * 2,
    };
    state.screen = 'gameover';
    sfxSeasonEnd();
    return;
  }

  state.day += 1;
  const totals = { ...state.today };
  state.today = { harvested: 0, earned: 0, spent: 0, waterUsed: 0, rain: false };
  if (wasSeasonEnd) {
    state.seasonTotals = {
      season: seasonNow, days: 7,
      harvested: state.seasonStats.harvested,
      earned: state.seasonStats.earned,
      spent: state.stats.spent - (state.seasonSpentMark || 0),
      waterUsed: state.seasonStats.waterUsed,
      rain: rained,
    };
    state.seasonStats = { harvested: 0, earned: 0, waterUsed: 0 };
    state.seasonSpentMark = state.stats.spent;
    state.screen = 'seasonend';
    sfxSeasonEnd();
  } else {
    state.dayTotals = { ...totals, day };
    state.screen = 'dayend';
    sfxDayEnd();
  }
  const nextSeason = seasonOfDay(state.day);
  setMessage(state, rained ? `Day ${day} done — it rained! Beds and tank topped up.` : `Day ${day} done. Welcome to day ${state.day} of ${nextSeason}.`);
}

export function continueFromModal(state) {
  if (state.screen === 'dayend' || state.screen === 'seasonend') {
    state.screen = 'play';
    sfxClick();
  }
}
