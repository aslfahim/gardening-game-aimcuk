// Mouse and keyboard input: hit-testing every panel, bed and button, and
// mapping keys to tools and game commands.

import * as L from './layout.js';
import { CROP_ORDER } from './crops.js';
import {
  selectSeed, buySeed, clickBed, refillCan, refillTank, sellHarvest,
  toggleDrip, endDay, continueFromModal, restartGame,
} from './actions.js';
import { ensureAudio, sfxClick, sfxError } from './audio.js';
import { setMessage } from './state.js';

function canvasPos(canvas, e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * L.W,
    y: ((e.clientY - rect.top) / rect.height) * L.H,
  };
}

function updateHover(state, x, y) {
  state.mouse = { x, y };
  state.hover = null;
  if (state.screen !== 'play') return;
  for (let t = 0; t < 3; t++) {
    for (let c = 0; c < 4; c++) {
      if (L.inRect(L.bedRect(t, c), x, y)) {
        state.hover = { type: 'bed', t, c };
        return;
      }
    }
  }
}

export function attachInput(canvas, getState, setState) {
  canvas.addEventListener('mousemove', (e) => {
    const p = canvasPos(canvas, e);
    updateHover(getState(), p.x, p.y);
  });

  canvas.addEventListener('click', (e) => {
    ensureAudio();
    const p = canvasPos(canvas, e);
    const state = getState();
    handleClick(state, p.x, p.y, setState);
  });

  window.addEventListener('keydown', (e) => {
    const state = getState();
    if (e.key === 'm' || e.key === 'M') return;
    handleKey(state, e.key, setState);
  });
}

function handleClick(state, x, y, setState) {
  // Title screen.
  if (state.screen === 'title') {
    if (L.inRect(L.TITLE_START_BTN, x, y)) {
      state.screen = 'play';
      ensureAudio();
      sfxClick();
    }
    return;
  }
  // Pause overlay.
  if (state.screen === 'pause') {
    if (L.inRect({ x: 540, y: L.MODAL.y + 110, w: 200, h: 48 }, x, y) || L.inRect(L.PAUSE_BTN, x, y)) {
      state.screen = 'play';
      sfxClick();
    }
    return;
  }
  // Day / season end modals.
  if (state.screen === 'dayend' || state.screen === 'seasonend') {
    if (L.inRect(L.MODAL_BTN, x, y)) continueFromModal(state);
    return;
  }
  // Game over.
  if (state.screen === 'gameover') {
    if (L.inRect(L.GAMEOVER_BTN, x, y)) setState(restartGame(state));
    return;
  }
  // In play: HUD buttons first.
  if (L.inRect(L.PAUSE_BTN, x, y)) {
    state.screen = 'pause';
    sfxClick();
    return;
  }
  if (L.inRect(L.END_DAY_BTN, x, y)) {
    endDay(state);
    return;
  }
  // Seed inventory: click selects, click again buys.
  for (let i = 0; i < CROP_ORDER.length; i++) {
    if (L.inRect(L.seedItemRect(i), x, y)) {
      selectSeed(state, CROP_ORDER[i]);
      return;
    }
  }
  // Harvest panel.
  if (L.inRect(L.SELL_BTN, x, y)) { sellHarvest(state); return; }
  if (L.inRect(L.REFILL_BTN, x, y)) { refillTank(state); return; }
  if (L.inRect(L.TANK_BOX, x, y)) { refillCan(state); return; }
  for (let t = 0; t < 3; t++) {
    if (L.inRect(L.dripToggleRect(t), x, y)) { toggleDrip(state, t); return; }
  }
  // Watering can in hand: click to pick the can.
  if (L.inRect(L.CAN_BOX, x, y)) {
    state.tool = 'can';
    setMessage(state, 'Watering can in hand — click a planted bed to water it.');
    sfxClick();
    return;
  }
  // Beds.
  for (let t = 0; t < 3; t++) {
    for (let c = 0; c < 4; c++) {
      if (L.inRect(L.bedRect(t, c), x, y)) {
        clickBed(state, t, c);
        return;
      }
    }
  }
}

function handleKey(state, key, setState) {
  if (state.screen === 'title') {
    if (key === 'Enter' || key === ' ') {
      state.screen = 'play';
      ensureAudio();
      sfxClick();
    }
    return;
  }
  if (state.screen === 'dayend' || state.screen === 'seasonend') {
    if (key === 'Enter' || key === ' ') continueFromModal(state);
    return;
  }
  if (state.screen === 'gameover') {
    if (key === 'r' || key === 'R' || key === 'Enter') setState(restartGame(state));
    return;
  }
  if (state.screen === 'pause') {
    if (key === 'p' || key === 'P' || key === 'Escape') { state.screen = 'play'; sfxClick(); }
    if (key === 'r' || key === 'R') setState(restartGame(state));
    return;
  }
  // Playing.
  if (key >= '1' && key <= '5') {
    selectSeed(state, CROP_ORDER[Number(key) - 1]);
    return;
  }
  if (key === 'w' || key === 'W') {
    state.tool = 'can';
    setMessage(state, 'Watering can in hand — click a planted bed to water it.');
    sfxClick();
    return;
  }
  if (key === 'c' || key === 'C') { refillCan(state); return; }
  if (key === 'b' || key === 'B') { buySeed(state, state.selectedSeed); return; }
  if (key === 'p' || key === 'P' || key === 'Escape') { state.screen = 'pause'; sfxClick(); return; }
  if (key === 'r' || key === 'R') { setState(restartGame(state)); return; }
  if (key === ' ' || key === 'Enter') { endDay(state); return; }
}
