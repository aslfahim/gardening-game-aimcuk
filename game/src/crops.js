// Crops, seasons and the economy of Terrace Tides.
// Every crop pays off on its own schedule: fast cheap lettuce versus slow
// valuable strawberries, and each season rewards one crop with faster growth
// and a better sale price, so the choice of what to plant now matters.

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = SEASONS.length * DAYS_PER_SEASON;

export const CROP_ORDER = ['lettuce', 'basil', 'tomato', 'chili', 'strawberry'];

export const CROPS = {
  lettuce: {
    key: 'lettuce', name: 'Lettuce', short: 'Lettuce', days: 1, seedCost: 2, sellPrice: 6,
    color: '#8ed081', dark: '#4c9a45', fruit: '#b8e986',
    bonusSeason: 'Spring', blurb: 'Fast & cheap — ready tomorrow',
  },
  basil: {
    key: 'basil', name: 'Basil', short: 'Basil', days: 2, seedCost: 4, sellPrice: 12,
    color: '#3fae5a', dark: '#1f7a37', fruit: '#7ed491',
    bonusSeason: 'Summer', blurb: 'Fragrant leaves, two days',
  },
  tomato: {
    key: 'tomato', name: 'Cherry Tomato', short: 'Tomato', days: 3, seedCost: 6, sellPrice: 22,
    color: '#e5484d', dark: '#8f2b2b', fruit: '#ff6b5e',
    bonusSeason: 'Summer', blurb: 'Summer favourite, three days',
  },
  chili: {
    key: 'chili', name: 'Chilli', short: 'Chilli', days: 4, seedCost: 8, sellPrice: 34,
    color: '#d63c2f', dark: '#7e1f16', fruit: '#ff5340',
    bonusSeason: 'Autumn', blurb: 'Slow burn, four days',
  },
  strawberry: {
    key: 'strawberry', name: 'Strawberry', short: 'Strawberry', days: 5, seedCost: 10, sellPrice: 48,
    color: '#ff5d8f', dark: '#b02a56', fruit: '#ff8fb0',
    bonusSeason: 'Winter', blurb: 'Winter jewel, five days',
  },
};

export const SEASON_BONUS = {
  Spring: 'lettuce',
  Summer: 'tomato',
  Autumn: 'chili',
  Winter: 'strawberry',
};

export const TANK_CAPACITY = 100;
export const CAN_CAPACITY = 30;
export const TANK_REFILL_AMOUNT = 50;
export const TANK_REFILL_COST = 8;
export const WATER_PER_WATERING = 10;
export const MOISTURE_PER_WATERING = 45;
export const DRIP_PER_TERRACE = 10;
export const DRIP_MOISTURE = 30;

export function seasonOfDay(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function isBonusCrop(cropKey, season) {
  return SEASON_BONUS[season] === cropKey;
}

export function salePrice(cropKey, season) {
  const base = CROPS[cropKey].sellPrice;
  return isBonusCrop(cropKey, season) ? Math.round(base * 1.5) : base;
}
