// Terrace Tides — entry point. Owns the canvas, the game loop and the
// ?shot= staging used for screenshots. No network requests: all art and
// sound are drawn and synthesized in code.

import { createState } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = createState();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShot(state, shot);

attachInput(canvas, () => state, (next) => { state = next; });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (state.messageTimer > 0) state.messageTimer -= dt;
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
