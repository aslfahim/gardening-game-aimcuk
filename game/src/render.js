// Renderer: draws the whole rooftop garden — HUD with coins, day, season
// calendar and water tank; seed and harvest inventories; three terraces of
// beds; the watering can in hand; and the title / pause / day-end overlays.

import { CROPS, CROP_ORDER, SEASONS, DAYS_PER_SEASON, TANK_CAPACITY, CAN_CAPACITY, isBonusCrop, salePrice } from './crops.js';
import * as L from './layout.js';
import { bedStage, isMature, totalHarvestCount, season, dayInSeasonOf } from './state.js';
import { drawCrop, drawWateringCan, drawDroplet, drawSkyline, drawTank, roundRect } from './sprites.js';

const FONT = '"Trebuchet MS", Verdana, sans-serif';

function panel(ctx, r, fill, stroke) {
  ctx.fillStyle = fill;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function text(ctx, s, x, y, size, color, align = 'left', bold = true) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold' : ''} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function button(ctx, r, label, bg, fg, size = 16) {
  ctx.fillStyle = bg;
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, r.x + r.w / 2, r.y + r.h / 2 + size * 0.36, size, fg, 'center');
}

function coinIcon(ctx, x, y, r) {
  ctx.fillStyle = '#f7c948';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#b8860b';
  ctx.font = `bold ${Math.round(r * 1.1)}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('C', x, y + r * 0.4);
}

export function render(ctx, state) {
  const W = L.W, H = L.H;
  ctx.clearRect(0, 0, W, H);

  // Sky + skyline behind everything.
  drawSkyline(ctx, W, H, season(state));

  // Terrace deck: warm rooftop floor under the garden.
  ctx.fillStyle = 'rgba(122, 82, 52, 0.85)';
  roundRect(ctx, L.GARDEN.x - 6, L.GARDEN.y - 6, L.GARDEN.w + 12, L.GARDEN.h + 12, 12);
  ctx.fill();

  renderGarden(ctx, state);
  renderHud(ctx, state);
  renderSeedPanel(ctx, state);
  renderHarvestPanel(ctx, state);
  renderBottomBar(ctx, state);

  if (state.screen === 'title') renderTitle(ctx, state);
  else if (state.screen === 'pause') renderPause(ctx, state);
  else if (state.screen === 'dayend') renderDayEnd(ctx, state);
  else if (state.screen === 'seasonend') renderSeasonEnd(ctx, state);
  else if (state.screen === 'gameover') renderGameOver(ctx, state);
}

function renderGarden(ctx, state) {
  const names = ['TERRACE A', 'TERRACE B', 'TERRACE C'];
  for (let t = 0; t < 3; t++) {
    const y0 = L.BED_Y0 + t * L.TERRACE_H;
    // Wooden planter frame.
    ctx.fillStyle = '#8a5a33';
    roundRect(ctx, L.BED_X0 - 10, y0 - 34, 4 * L.BED_W + 3 * L.BED_GAP_X + 20, L.BED_H + 52, 10);
    ctx.fill();
    ctx.fillStyle = '#6e4525';
    roundRect(ctx, L.BED_X0 - 10, y0 - 34, 4 * L.BED_W + 3 * L.BED_GAP_X + 20, 22, 8);
    ctx.fill();
    text(ctx, names[t], L.BED_X0 - 2, y0 - 18, 14, '#ffe9c4');
    const drip = state.dripOn[t];
    text(ctx, drip ? '💧 DRIP LINE ON' : 'DRIP OFF', L.BED_X0 + 700, y0 - 18, 13, drip ? '#9fe8ff' : '#d8c9a8', 'right');
    // Drip pipe above the beds.
    ctx.strokeStyle = '#4a4a52';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(L.BED_X0 - 4, y0 - 8);
    ctx.lineTo(L.BED_X0 + 4 * L.BED_W + 3 * L.BED_GAP_X + 4, y0 - 8);
    ctx.stroke();
    if (drip) {
      for (let c = 0; c < 4; c++) {
        const bx = L.BED_X0 + c * (L.BED_W + L.BED_GAP_X) + L.BED_W / 2;
        drawDroplet(ctx, bx, y0 + 2, 0.9);
      }
    }
    for (let c = 0; c < 4; c++) {
      renderBed(ctx, state, t, c);
    }
  }
}

function renderBed(ctx, state, t, c) {
  const bed = state.beds[t][c];
  const r = L.bedRect(t, c);
  const hovered = state.hover && state.hover.type === 'bed' && state.hover.t === t && state.hover.c === c;
  // Soil.
  ctx.fillStyle = hovered ? '#5d3d24' : '#4a2f1c';
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.strokeStyle = hovered ? '#ffd76a' : '#2e1d10';
  ctx.lineWidth = hovered ? 3 : 2;
  ctx.stroke();
  // Soil texture dots.
  ctx.fillStyle = 'rgba(255,220,170,0.18)';
  for (let i = 0; i < 8; i++) {
    const dx = 14 + ((i * 53 + t * 31 + c * 17) % (r.w - 28));
    const dy = 12 + ((i * 29 + c * 13) % (r.h - 40));
    ctx.beginPath(); ctx.arc(r.x + dx, r.y + dy, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  if (bed.crop) {
    const stage = bedStage(bed);
    const mature = stage === 3;
    if (mature) {
      ctx.fillStyle = 'rgba(255,215,106,0.28)';
      roundRect(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 8);
      ctx.fill();
    }
    drawCrop(ctx, bed.crop, stage, r.x + r.w / 2, r.y + r.h - 26, 1.15);
    const crop = CROPS[bed.crop];
    text(ctx, crop.name.toUpperCase(), r.x + r.w / 2, r.y + 18, 12, '#ffe9c4', 'center');
    if (mature) {
      text(ctx, '★ READY — CLICK TO HARVEST ★', r.x + r.w / 2, r.y + r.h - 6, 11, '#ffd76a', 'center');
    } else {
      const need = crop.days;
      const pct = Math.min(100, Math.round((bed.growth / need) * 100));
      text(ctx, `growing ${pct}% · ${crop.days}d crop`, r.x + r.w / 2, r.y + r.h - 6, 11, '#e8dcc0', 'center');
    }
  } else {
    text(ctx, 'EMPTY BED', r.x + r.w / 2, r.y + r.h / 2 - 6, 14, 'rgba(255,233,196,0.65)', 'center');
    text(ctx, 'pick a seed, click to plant', r.x + r.w / 2, r.y + r.h / 2 + 14, 11, 'rgba(255,233,196,0.5)', 'center');
  }
  // Moisture bar.
  const bw = r.w - 20;
  const bx = r.x + 10;
  const by = r.y + r.h - 44;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, bx, by, bw, 7, 3);
  ctx.fill();
  const mfrac = Math.max(0, Math.min(1, bed.moisture / 100));
  ctx.fillStyle = mfrac < 0.25 ? '#ff7a5c' : '#5ec8f2';
  roundRect(ctx, bx, by, bw * mfrac, 7, 3);
  ctx.fill();
  if (bed.moisture < 25 && bed.crop) {
    text(ctx, 'DRY!', r.x + r.w - 8, r.y + 18, 12, '#ff9a7a', 'right');
  }
}

function renderHud(ctx, state) {
  panel(ctx, L.HUD, 'rgba(24, 44, 28, 0.94)', '#3a5a40');
  // Coins.
  coinIcon(ctx, L.COINS_BOX.x + 14, L.COINS_BOX.y + 19, 12);
  text(ctx, `${state.coins}`, L.COINS_BOX.x + 32, L.COINS_BOX.y + 26, 20, '#ffd76a');
  text(ctx, 'coins', L.COINS_BOX.x + 32 + String(state.coins).length * 12 + 8, L.COINS_BOX.y + 26, 13, '#cfe3c8');
  // Day + season.
  text(ctx, `DAY ${state.day} / 28`, L.DAY_BOX.x + 6, L.DAY_BOX.y + 16, 15, '#ffffff');
  text(ctx, `${season(state)} · Day ${dayInSeasonOf(state)} of 7`, L.DAY_BOX.x + 6, L.DAY_BOX.y + 33, 12, '#bfe3b0');
  // Season calendar strip.
  const cal = L.CALENDAR;
  text(ctx, `SEASON CALENDAR · ${season(state).toUpperCase()}`, cal.x, cal.y - 0 + 12, 10, '#bfe3b0');
  const cellW = 42;
  for (let d = 0; d < DAYS_PER_SEASON; d++) {
    const cx = cal.x + d * (cellW + 4);
    const cy = cal.y + 16;
    const done = d < dayInSeasonOf(state) - 1;
    const current = d === dayInSeasonOf(state) - 1;
    ctx.fillStyle = current ? '#ffd76a' : done ? '#5da864' : 'rgba(255,255,255,0.16)';
    roundRect(ctx, cx, cy, cellW, 22, 5);
    ctx.fill();
    text(ctx, `${d + 1}`, cx + cellW / 2, cy + 16, 12, current ? '#3a2a00' : '#ffffff', 'center');
  }
  // Tank mini gauge.
  const tm = L.TANK_MINI;
  text(ctx, 'TANK', tm.x, tm.y + 14, 11, '#bfe3b0');
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, tm.x + 44, tm.y + 6, 110, 14, 5);
  ctx.fill();
  ctx.fillStyle = '#5ec8f2';
  roundRect(ctx, tm.x + 44, tm.y + 6, 110 * (state.tank / TANK_CAPACITY), 14, 5);
  ctx.fill();
  text(ctx, `${Math.round(state.tank)}L`, tm.x + 160, tm.y + 18, 12, '#ffffff');
  text(ctx, `CAN ${Math.round(state.canWater)}L`, tm.x, tm.y + 33, 11, '#9fe8ff');
  // Buttons.
  button(ctx, L.PAUSE_BTN, state.screen === 'pause' ? 'RESUME' : 'PAUSE  P', '#3a5a40', '#ffffff', 14);
  button(ctx, L.END_DAY_BTN, 'END DAY  ⏎', '#c98a2b', '#ffffff', 16);
}

function renderSeedPanel(ctx, state) {
  const p = L.SEED_PANEL;
  panel(ctx, p, 'rgba(24, 44, 28, 0.92)', '#3a5a40');
  text(ctx, '🌱 SEED INVENTORY', p.x + 10, p.y + 22, 15, '#ffffff');
  text(ctx, 'click a seed to plant it', p.x + 10, p.y + 38, 11, '#bfe3b0', 'left', false);
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const key = CROP_ORDER[i];
    const crop = CROPS[key];
    const r = L.seedItemRect(i);
    const selected = state.tool === key;
    ctx.fillStyle = selected ? 'rgba(255,215,106,0.28)' : 'rgba(255,255,255,0.07)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd76a' : 'rgba(255,255,255,0.18)';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    // Mini plant sprite.
    drawCrop(ctx, key, 3, r.x + 26, r.y + 78, 0.85);
    text(ctx, `${i + 1}  ${crop.name}${isBonusCrop(key, season(state)) ? ' ★' : ''}`, r.x + 52, r.y + 24, 15, '#ffffff');
    text(ctx, `seeds ×${state.seeds[key]}`, r.x + 52, r.y + 46, 13, state.seeds[key] > 0 ? '#bfe3b0' : '#ff9a7a');
    text(ctx, `${crop.days}d · sells ${crop.sellPrice}c`, r.x + 52, r.y + 66, 12, '#e8dcc0', 'left', false);
    text(ctx, `buy 1 for ${crop.seedCost}c`, r.x + 52, r.y + 88, 12, '#ffd76a', 'left', false);
  }
}

function renderHarvestPanel(ctx, state) {
  const p = L.HARVEST_PANEL;
  panel(ctx, p, 'rgba(24, 44, 28, 0.92)', '#3a5a40');
  text(ctx, '🧺 HARVEST', p.x + 10, p.y + 22, 15, '#ffffff');
  text(ctx, `in the basket: ${totalHarvestCount(state)}`, p.x + 10, p.y + 38, 11, '#bfe3b0', 'left', false);
  let totalValue = 0;
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const key = CROP_ORDER[i];
    const crop = CROPS[key];
    const y = p.y + 58 + i * 30;
    const value = salePrice(key, season(state));
    totalValue += state.harvest[key] * value;
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    roundRect(ctx, p.x + 8, y, p.w - 16, 26, 6);
    ctx.fill();
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(p.x + 22, y + 13, 7, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.short, p.x + 36, y + 17, 12, '#ffffff');
    text(ctx, `×${state.harvest[key]}`, p.x + p.w - 62, y + 17, 13, '#ffd76a', 'right');
    text(ctx, `${value}c`, p.x + p.w - 12, y + 17, 12, '#e8dcc0', 'right');
  }
  text(ctx, `basket value: ${totalValue}c`, p.x + 10, p.y + 58 + 5 * 30 + 8, 13, '#ffd76a');
  button(ctx, L.SELL_BTN, totalValue > 0 ? `SELL HARVEST  +${totalValue}c` : 'SELL HARVEST', totalValue > 0 ? '#c98a2b' : '#555', '#ffffff', 14);
  // Water tank.
  text(ctx, '💧 WATER TANK', L.TANK_BOX.x, L.TANK_BOX.y - 6, 13, '#ffffff');
  drawTank(ctx, L.TANK_BOX.x, L.TANK_BOX.y, 56, L.TANK_BOX.h, state.tank, TANK_CAPACITY);
  text(ctx, 'Drip lines sip the tank', L.TANK_BOX.x + 66, L.TANK_BOX.y + 22, 11, '#bfe3b0', 'left', false);
  text(ctx, 'every day. Rain refills', L.TANK_BOX.x + 66, L.TANK_BOX.y + 40, 11, '#bfe3b0', 'left', false);
  text(ctx, 'it for free.', L.TANK_BOX.x + 66, L.TANK_BOX.y + 58, 11, '#bfe3b0', 'left', false);
  text(ctx, 'Tap water costs coins.', L.TANK_BOX.x + 66, L.TANK_BOX.y + 76, 11, '#bfe3b0', 'left', false);
  button(ctx, L.REFILL_BTN, 'REFILL TANK +50L  (8c)', '#2b7fb8', '#ffffff', 13);
  // Drip toggles.
  text(ctx, 'DRIP LINES', L.DRIP_BOX.x, L.DRIP_BOX.y - 2, 12, '#ffffff');
  text(ctx, 'auto-water each terrace', L.DRIP_BOX.x, L.DRIP_BOX.y + 14, 10, '#bfe3b0', 'left', false);
  for (let t = 0; t < 3; t++) {
    const r = L.dripToggleRect(t);
    button(ctx, r, 'ABC'[t], state.dripOn[t] ? '#2b7fb8' : '#555', '#ffffff', 14);
    text(ctx, state.dripOn[t] ? 'ON' : 'OFF', r.x + r.w / 2, r.y + r.h + 14, 10, state.dripOn[t] ? '#9fe8ff' : '#999', 'center');
  }
}

function renderBottomBar(ctx, state) {
  const bar = L.BOTTOM_BAR;
  panel(ctx, bar, 'rgba(24, 44, 28, 0.94)', '#3a5a40');
  // Watering can in hand.
  const cb = L.CAN_BOX;
  ctx.fillStyle = state.tool === 'can' ? 'rgba(255,215,106,0.22)' : 'rgba(255,255,255,0.06)';
  roundRect(ctx, cb.x, cb.y, cb.w, cb.h, 8);
  ctx.fill();
  ctx.strokeStyle = state.tool === 'can' ? '#ffd76a' : 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 2;
  ctx.stroke();
  drawWateringCan(ctx, cb.x + 52, cb.y + 42, 0.85);
  text(ctx, 'IN HAND: WATERING CAN', cb.x + 96, cb.y + 26, 14, '#ffffff');
  if (state.tool === 'can') text(ctx, 'click a planted bed to water it', cb.x + 96, cb.y + 46, 11, '#bfe3b0', 'left', false);
  else text(ctx, `holding ${CROPS[state.tool].name} seeds — W for can`, cb.x + 96, cb.y + 46, 11, '#ffd76a', 'left', false);
  // Can water bar.
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, cb.x + 96, cb.y + 56, 180, 9, 4);
  ctx.fill();
  ctx.fillStyle = '#5ec8f2';
  roundRect(ctx, cb.x + 96, cb.y + 56, 180 * (state.canWater / CAN_CAPACITY), 9, 4);
  ctx.fill();
  text(ctx, `${Math.round(state.canWater)}L in can`, cb.x + 282, cb.y + 65, 11, '#9fe8ff');
  // Hints.
  const hb = L.HINT_BOX;
  text(ctx, 'HOW TO PLAY', hb.x + 8, hb.y + 22, 13, '#ffffff');
  text(ctx, '1–5 pick seed · W watering can · click bed to plant / water / harvest', hb.x + 8, hb.y + 42, 12, '#e8dcc0', 'left', false);
  text(ctx, 'C refill can from tank · Space end day · P pause · R restart', hb.x + 8, hb.y + 60, 12, '#e8dcc0', 'left', false);
  // Message.
  const mb = L.MESSAGE_BOX;
  text(ctx, 'GARDENER SAYS', mb.x + 8, mb.y + 22, 12, '#ffd76a');
  wrapText(ctx, state.message, mb.x + 8, mb.y + 42, mb.w - 16, 13, '#ffffff');
}

function wrapText(ctx, s, x, y, maxW, size, color) {
  ctx.fillStyle = color;
  ctx.font = `${size}px ${FONT}`;
  ctx.textAlign = 'left';
  const words = s.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += size + 4;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(10, 20, 12, 0.72)';
  ctx.fillRect(0, 0, L.W, L.H);
}

function renderTitle(ctx, state) {
  dim(ctx);
  // Title card.
  ctx.fillStyle = '#f4ead2';
  roundRect(ctx, 290, 60, 700, 680, 16);
  ctx.fill();
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, 'TERRACE TIDES', 640, 140, 54, '#2e5d33', 'center');
  text(ctx, 'a rooftop vertical garden game', 640, 178, 20, '#6e4525', 'center', false);
  // Hero drawing: can watering a tomato bed.
  ctx.fillStyle = '#4a2f1c';
  roundRect(ctx, 470, 230, 340, 110, 10);
  ctx.fill();
  drawCrop(ctx, 'tomato', 3, 560, 330, 1.3);
  drawCrop(ctx, 'lettuce', 2, 660, 330, 1.2);
  drawCrop(ctx, 'strawberry', 3, 740, 330, 1.2);
  drawWateringCan(ctx, 600, 250, 1.1, 0.15);
  drawDroplet(ctx, 545, 285, 1.2);
  drawDroplet(ctx, 560, 305, 1.0);
  const lines = [
    'Plant seeds on three rooftop terraces.',
    'Water with your can — or let the drip lines sip the tank.',
    'Mind the tank: rain is free, tap water costs coins.',
    'Crops pay off on different schedules; each season',
    'crowns one crop with faster growth and a better price.',
    '28 days, 4 seasons. Grow the richest rooftop garden!',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 380 + i * 24, 16, '#3a3a3a', 'center', false));
  text(ctx, '1–5 seeds · W can · click to plant / water / harvest · Space end day', 640, 560, 14, '#6e4525', 'center', false);
  button(ctx, L.TITLE_START_BTN, '▶  START GARDENING', '#2e7d33', '#ffffff', 20);
  text(ctx, 'an original game — art, sound and code made for this bounty', 640, 700, 12, '#8a8a8a', 'center', false);
}

function renderPause(ctx, state) {
  dim(ctx);
  ctx.fillStyle = '#f4ead2';
  roundRect(ctx, L.MODAL.x, L.MODAL.y - 40, L.MODAL.w, 220, 16);
  ctx.fill();
  text(ctx, '⏸  PAUSED', 640, L.MODAL.y + 20, 36, '#2e5d33', 'center');
  text(ctx, 'The garden waits for you.', 640, L.MODAL.y + 60, 16, '#6e4525', 'center', false);
  text(ctx, 'P or click RESUME to keep gardening · R to restart', 640, L.MODAL.y + 92, 14, '#3a3a3a', 'center', false);
  button(ctx, { x: 540, y: L.MODAL.y + 110, w: 200, h: 48 }, 'RESUME', '#2e7d33', '#ffffff', 18);
}

function totalsLines(state, t) {
  return [
    `Days played: ${t.days ?? 1}`,
    `Crops harvested: ${t.harvested}`,
    `Coins earned: ${t.earned}`,
    `Coins spent: ${t.spent}`,
    `Water used: ${t.waterUsed}L${t.rain ? '  ·  ☔ it rained today!' : ''}`,
  ];
}

function renderDayEnd(ctx, state) {
  dim(ctx);
  const t = state.dayTotals;
  ctx.fillStyle = '#f4ead2';
  roundRect(ctx, L.MODAL.x, L.MODAL.y, L.MODAL.w, L.MODAL.h, 16);
  ctx.fill();
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, `DAY ${t.day} COMPLETE`, 640, L.MODAL.y + 48, 32, '#2e5d33', 'center');
  text(ctx, `${season(state)} · day ${dayInSeasonOf(state)} of 7`, 640, L.MODAL.y + 80, 16, '#6e4525', 'center', false);
  totalsLines(state, t).forEach((line, i) => text(ctx, line, 640, L.MODAL.y + 130 + i * 30, 17, '#3a3a3a', 'center', false));
  text(ctx, `Coins now: ${state.coins}   ·   Tank: ${Math.round(state.tank)}L`, 640, L.MODAL.y + 300, 17, '#2e5d33', 'center');
  text(ctx, 'The beds kept their moisture — water carries to tomorrow.', 640, L.MODAL.y + 336, 13, '#6e4525', 'center', false);
  button(ctx, L.MODAL_BTN, 'NEXT DAY  ⏎', '#2e7d33', '#ffffff', 18);
}

function renderSeasonEnd(ctx, state) {
  dim(ctx);
  const t = state.seasonTotals;
  ctx.fillStyle = '#f4ead2';
  roundRect(ctx, L.MODAL.x, L.MODAL.y, L.MODAL.w, L.MODAL.h, 16);
  ctx.fill();
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, `${t.season.toUpperCase()} IS OVER`, 640, L.MODAL.y + 48, 32, '#2e5d33', 'center');
  text(ctx, `season totals — ${t.season}`, 640, L.MODAL.y + 80, 16, '#6e4525', 'center', false);
  totalsLines(state, t).forEach((line, i) => text(ctx, line, 640, L.MODAL.y + 130 + i * 30, 17, '#3a3a3a', 'center', false));
  const next = SEASONS[(SEASONS.indexOf(t.season) + 1) % SEASONS.length];
  text(ctx, `Next up: ${next} — its star crop is ${CROPS[Object.keys(CROPS).find((k) => CROPS[k].bonusSeason === next)].name}.`, 640, L.MODAL.y + 300, 15, '#2e5d33', 'center', false);
  text(ctx, `Coins now: ${state.coins}`, 640, L.MODAL.y + 336, 17, '#2e5d33', 'center');
  button(ctx, L.MODAL_BTN, `START ${next.toUpperCase()}  ⏎`, '#2e7d33', '#ffffff', 18);
}

function renderGameOver(ctx, state) {
  dim(ctx);
  const t = state.finalTotals;
  ctx.fillStyle = '#f4ead2';
  roundRect(ctx, L.MODAL.x, L.MODAL.y - 20, L.MODAL.w, 480, 16);
  ctx.fill();
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, '🌻 HARVEST FESTIVAL 🌻', 640, L.MODAL.y + 30, 30, '#2e5d33', 'center');
  text(ctx, '28 days, 4 seasons — the rooftop garden is complete!', 640, L.MODAL.y + 64, 15, '#6e4525', 'center', false);
  const lines = [
    `Final coins: ${t.coins}`,
    `Crops harvested: ${t.harvested}`,
    `Coins earned: ${t.earned}`,
    `Water used: ${t.waterUsed}L over ${t.rainDays} rainy days`,
    `FINAL SCORE: ${t.score}`,
  ];
  lines.forEach((line, i) => text(ctx, line, 640, L.MODAL.y + 116 + i * 32, i === 4 ? 22 : 17, i === 4 ? '#c98a2b' : '#3a3a3a', 'center'));
  const rank = t.score >= 400 ? 'Master Rooftop Gardener!' : t.score >= 250 ? 'Fine Terrace Keeper!' : t.score >= 120 ? 'Promising Sprout!' : 'Keep watering — the garden believes in you!';
  text(ctx, rank, 640, L.MODAL.y + 300, 18, '#2e5d33', 'center');
  button(ctx, L.GAMEOVER_BTN, 'PLAY AGAIN  R', '#2e7d33', '#ffffff', 18);
}
