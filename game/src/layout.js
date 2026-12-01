// Geometry of the 1280x800 playfield. One place owns every rectangle so the
// renderer and the click handler always agree on where things are.

export const W = 1280;
export const H = 800;

export const HUD = { x: 0, y: 0, w: 1280, h: 58 };
export const COINS_BOX = { x: 14, y: 10, w: 150, h: 38 };
export const DAY_BOX = { x: 174, y: 10, w: 210, h: 38 };
export const CALENDAR = { x: 396, y: 8, w: 330, h: 42 };
export const TANK_MINI = { x: 740, y: 10, w: 190, h: 38 };
export const PAUSE_BTN = { x: 946, y: 10, w: 96, h: 38 };
export const END_DAY_BTN = { x: 1052, y: 10, w: 214, h: 38 };

export const SEED_PANEL = { x: 10, y: 66, w: 188, h: 632 };
export const SEED_ITEM_H = 108;
export const SEED_ITEM_GAP = 8;

export const HARVEST_PANEL = { x: 1082, y: 66, w: 188, h: 632 };
export const SELL_BTN = { x: 1094, y: 392, w: 164, h: 40 };
export const TANK_BOX = { x: 1094, y: 452, w: 164, h: 96 };
export const REFILL_BTN = { x: 1094, y: 556, w: 164, h: 36 };
export const DRIP_BOX = { x: 1094, y: 600, w: 164, h: 86 };

export const GARDEN = { x: 206, y: 66, w: 868, h: 632 };
export const TERRACE_H = 206;
export const TERRACE_GAP = 4;
export const BED_W = 196;
export const BED_H = 128;
export const BED_GAP_X = 14;
export const BED_X0 = 224;
export const BED_Y0 = 96;

export const BOTTOM_BAR = { x: 0, y: 706, w: 1280, h: 94 };
export const CAN_BOX = { x: 14, y: 716, w: 330, h: 74 };
export const HINT_BOX = { x: 356, y: 716, w: 560, h: 74 };
export const MESSAGE_BOX = { x: 928, y: 716, w: 338, h: 74 };

export function bedRect(terrace, col) {
  return {
    x: BED_X0 + col * (BED_W + BED_GAP_X),
    y: BED_Y0 + terrace * TERRACE_H,
    w: BED_W,
    h: BED_H,
  };
}

export function seedItemRect(i) {
  return {
    x: SEED_PANEL.x + 8,
    y: SEED_PANEL.y + 34 + i * (SEED_ITEM_H + SEED_ITEM_GAP),
    w: SEED_PANEL.w - 16,
    h: SEED_ITEM_H,
  };
}

export function dripToggleRect(i) {
  return {
    x: DRIP_BOX.x + 8 + i * 52,
    y: DRIP_BOX.y + 44,
    w: 46,
    h: 30,
  };
}

export function inRect(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export const TITLE_START_BTN = { x: 490, y: 600, w: 300, h: 56 };
export const MODAL = { x: 390, y: 170, w: 500, h: 440 };
export const MODAL_BTN = { x: 540, y: 540, w: 200, h: 48 };
export const GAMEOVER_BTN = { x: 540, y: 560, w: 200, h: 48 };
