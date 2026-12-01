// Original canvas-drawn sprites: every plant stage, the watering can, the
// rooftop skyline and the drip lines. No image files anywhere.

import { CROPS } from './crops.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, y0, y1, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y0);
  ctx.lineTo(x, y1);
  ctx.stroke();
}

// Draw one crop at a growth stage (0 seed, 1 sprout, 2 growing, 3 mature).
// cx, cy is the soil line; s scales the plant.
export function drawCrop(ctx, cropKey, stage, cx, cy, s) {
  const crop = CROPS[cropKey];
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (stage === 0) {
    // Seed: two tiny seeds on the soil.
    ctx.fillStyle = '#e8d9a0';
    ctx.beginPath(); ctx.arc(-8, -3, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(7, -4, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath(); ctx.arc(-8, -3, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(7, -4, 1.5, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 1) {
    // Sprout: two small leaves.
    stem(ctx, 0, 0, -14, '#4c9a45');
    leaf(ctx, 0, -12, 16, -0.7, crop.color);
    leaf(ctx, 0, -12, 16, 0.7, crop.color);
  } else if (stage === 2) {
    // Growing: bushy leaves, no fruit yet.
    stem(ctx, 0, 0, -26, '#3d8a3a');
    leaf(ctx, 0, -20, 26, -0.9, crop.color);
    leaf(ctx, 0, -20, 26, -0.5, crop.dark);
    leaf(ctx, 0, -20, 26, 0.5, crop.dark);
    leaf(ctx, 0, -20, 26, 0.9, crop.color);
    leaf(ctx, 0, -8, 20, -0.3, crop.color);
    leaf(ctx, 0, -8, 20, 0.3, crop.dark);
  } else {
    // Mature: full plant with fruit, drawn per crop.
    if (cropKey === 'lettuce') {
      leaf(ctx, 0, -6, 34, -1.0, crop.color);
      leaf(ctx, 0, -6, 34, -0.55, crop.fruit);
      leaf(ctx, 0, -6, 34, 0, crop.color);
      leaf(ctx, 0, -6, 34, 0.55, crop.fruit);
      leaf(ctx, 0, -6, 34, 1.0, crop.color);
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.arc(0, -14, 11, 0, Math.PI * 2); ctx.fill();
    } else if (cropKey === 'basil') {
      stem(ctx, 0, 0, -30, '#2f7a34');
      leaf(ctx, 0, -24, 24, -0.9, crop.color);
      leaf(ctx, 0, -24, 24, -0.4, crop.fruit);
      leaf(ctx, 0, -24, 24, 0.4, crop.fruit);
      leaf(ctx, 0, -24, 24, 0.9, crop.color);
      leaf(ctx, 0, -34, 18, 0, crop.color);
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.arc(-8, -28, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(9, -26, 3, 0, Math.PI * 2); ctx.fill();
    } else if (cropKey === 'tomato') {
      stem(ctx, 0, 0, -32, '#3d8a3a');
      leaf(ctx, 0, -22, 24, -1.0, crop.color);
      leaf(ctx, 0, -22, 24, 1.0, crop.color);
      leaf(ctx, 0, -30, 20, -0.4, '#4c9a45');
      leaf(ctx, 0, -30, 20, 0.4, '#4c9a45');
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.arc(-11, -20, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(10, -28, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -14, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.arc(-13, -22, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(8, -30, 2, 0, Math.PI * 2); ctx.fill();
    } else if (cropKey === 'chili') {
      stem(ctx, 0, 0, -30, '#3d8a3a');
      leaf(ctx, 0, -22, 24, -0.9, '#4c9a45');
      leaf(ctx, 0, -22, 24, 0.9, '#4c9a45');
      leaf(ctx, 0, -30, 18, 0, '#4c9a45');
      for (const [dx, dy, ang] of [[-12, -18, 0.5], [11, -24, -0.5], [2, -30, 0.2]]) {
        ctx.save();
        ctx.translate(dx, dy);
        ctx.rotate(ang);
        ctx.fillStyle = crop.fruit;
        ctx.beginPath();
        ctx.ellipse(0, 0, 3.5, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (cropKey === 'strawberry') {
      leaf(ctx, 0, -8, 26, -0.9, crop.color);
      leaf(ctx, 0, -8, 26, -0.4, crop.dark);
      leaf(ctx, 0, -8, 26, 0.4, crop.dark);
      leaf(ctx, 0, -8, 26, 0.9, crop.color);
      for (const [dx, dy] of [[-11, -10], [10, -14], [0, -6]]) {
        ctx.fillStyle = crop.fruit;
        ctx.beginPath(); ctx.arc(dx, dy, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(dx - 2, dy - 2, 1, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(dx + 2, dy + 1, 1, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  ctx.restore();
}

// The watering can, drawn large enough to read as the tool in hand.
export function drawWateringCan(ctx, x, y, s, tilt = -0.12) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  // Spout
  ctx.strokeStyle = '#5b7d8c';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, -6);
  ctx.lineTo(-62, -26);
  ctx.stroke();
  // Rose (sprinkler head)
  ctx.fillStyle = '#7fa3b0';
  ctx.beginPath(); ctx.arc(-64, -28, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3f5a66';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(-68 + i * 2, -34 + (i % 2) * 3, 1.1, 0, Math.PI * 2); ctx.fill();
  }
  // Body
  const grad = ctx.createLinearGradient(0, -34, 0, 18);
  grad.addColorStop(0, '#7fc4d6');
  grad.addColorStop(1, '#3d8aa0');
  ctx.fillStyle = grad;
  roundRect(ctx, -34, -30, 66, 46, 10);
  ctx.fill();
  ctx.strokeStyle = '#2b6274';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Handle
  ctx.strokeStyle = '#5b7d8c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(34, -8, 14, -Math.PI * 0.5, Math.PI * 0.55);
  ctx.stroke();
  // Water shine
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  roundRect(ctx, -28, -24, 10, 34, 5);
  ctx.fill();
  ctx.restore();
}

export function drawDroplet(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#7fd4ff';
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.quadraticCurveTo(6, 2, 0, 6);
  ctx.quadraticCurveTo(-6, 2, 0, -7);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath(); ctx.arc(-1.5, 1, 1.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawSkyline(ctx, w, h, season) {
  // Rooftop city skyline at dusk; tint shifts with the season.
  const tints = {
    Spring: ['#ffd9a0', '#ff9e7d'],
    Summer: ['#ffe29a', '#ff8f5e'],
    Autumn: ['#ffc27a', '#e07a4e'],
    Winter: ['#cfe4ff', '#8fa8d8'],
  };
  const [c1, c2] = tints[season] || tints.Spring;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  // Sun / moon
  ctx.fillStyle = season === 'Winter' ? '#fff8e0' : '#fff3c4';
  ctx.beginPath(); ctx.arc(w - 130, 66, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,243,196,0.35)';
  ctx.beginPath(); ctx.arc(w - 130, 66, 44, 0, Math.PI * 2); ctx.fill();
  // Buildings
  ctx.fillStyle = 'rgba(70,60,90,0.55)';
  const buildings = [40, 90, 55, 120, 70, 100, 60, 130, 80, 95, 65, 110, 75, 85, 50, 105];
  let x = -10;
  for (const bw of buildings) {
    const bh = 60 + ((bw * 37) % 90);
    ctx.fillRect(x, h - bh, bw, bh);
    ctx.fillStyle = 'rgba(255,230,150,0.5)';
    for (let wy = h - bh + 12; wy < h - 12; wy += 22) {
      for (let wx = x + 8; wx < x + bw - 8; wx += 18) {
        if ((wx * 7 + wy * 13) % 5 < 2) ctx.fillRect(wx, wy, 7, 9);
      }
    }
    ctx.fillStyle = 'rgba(70,60,90,0.55)';
    x += bw + 6;
    if (x > w) break;
  }
}

export function drawTank(ctx, x, y, w, h, level, capacity) {
  roundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = '#2e4a56';
  ctx.fill();
  const frac = Math.max(0, Math.min(1, level / capacity));
  const waterH = (h - 10) * frac;
  ctx.save();
  roundRect(ctx, x + 5, y + 5 + (h - 10 - waterH), w - 10, waterH, 5);
  ctx.clip();
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#7fd4ff');
  grad.addColorStop(1, '#2b7fb8');
  ctx.fillStyle = grad;
  ctx.fillRect(x + 5, y + 5, w - 10, h - 10);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(x + 9, y + 8, 5, h - 16);
  ctx.restore();
  ctx.strokeStyle = '#d8e6ea';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.round(level)} / ${capacity} L`, x + w / 2, y + h / 2 + 4);
}
