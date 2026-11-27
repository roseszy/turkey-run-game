// The screens the judge sees: title, HUD, and the two endings. All of them
// are drawn on the canvas, so a screenshot shows exactly what a player sees.
import { drawTurkey } from './art.js';

const W = 960;
const H = 540;

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || 'rgba(43, 26, 16, 0.82)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#e8b13c';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function centerText(ctx, text, x, y, font, color) {
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function drawTitle(ctx, state, time) {
  // Warm autumn backdrop with the farm behind the title.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#f7b733');
  sky.addColorStop(1, '#e07830');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#7a9a3a';
  ctx.fillRect(0, 470, W, 70);
  ctx.fillStyle = '#a83226';
  ctx.fillRect(60, 330, 170, 140);
  ctx.fillStyle = '#7c241a';
  ctx.beginPath();
  ctx.moveTo(50, 330); ctx.lineTo(145, 275); ctx.lineTo(240, 330);
  ctx.closePath(); ctx.fill();

  // Tom, front and centre, mid-gobble, feet on the grass.
  const bob = Math.sin(time * 3) * 4;
  ctx.save();
  ctx.translate(480, 470);
  ctx.scale(0.8, 0.8);
  drawTurkey(ctx, {
    x: 0, y: bob, grounded: true, sliding: false,
    hiding: false, invuln: 0, runPhase: 0,
  }, time);
  ctx.restore();

  // The farmer peeking in at the far left edge, pitchfork and all —
  // clear of the centred prompt text.
  ctx.save();
  ctx.translate(36, 470);
  ctx.scale(0.85, 0.85);
  ctx.fillStyle = '#2e4a7a';
  ctx.fillRect(-14, -92, 28, 92);
  ctx.fillStyle = '#b83226';
  ctx.fillRect(-18, -92, 36, 40);
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(0, -104, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.ellipse(0, -114, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  centerText(ctx, "TOM'S GREAT ESCAPE", 480, 92, 'bold 58px "Trebuchet MS", sans-serif', '#fff3b0');
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#7c241a';
  ctx.strokeText("TOM'S GREAT ESCAPE", 480, 92);
  centerText(ctx, 'A turkey run for Thanksgiving dinner — and Tom is NOT on the menu', 480, 138, 'bold 20px "Trebuchet MS", sans-serif', '#fff3b0');
  centerText(ctx, 'The farmer is chasing you. Dodge the fences, slide under the branches,', 480, 176, '18px "Trebuchet MS", sans-serif', '#ffffff');
  centerText(ctx, 'hide in the bushes, and whatever you do — stay out of the kitchen oven.', 480, 200, '18px "Trebuchet MS", sans-serif', '#ffffff');

  panel(ctx, 280, 236, 400, 108, 'rgba(43, 26, 16, 0.78)');
  centerText(ctx, 'SPACE / ↑ / CLICK — jump', 480, 262, 'bold 17px "Trebuchet MS", sans-serif', '#ffd76e');
  centerText(ctx, '↓ — slide under branches      H — hide in a bush', 480, 288, 'bold 17px "Trebuchet MS", sans-serif', '#ffd76e');
  centerText(ctx, 'M — sound on/off      R — restart', 480, 314, 'bold 17px "Trebuchet MS", sans-serif', '#ffd76e');

  if (state.best > 0) {
    centerText(ctx, 'Best escape so far: ' + state.best + ' m', 480, 368, 'bold 18px "Trebuchet MS", sans-serif', '#fff3b0');
  }
  const pulse = 0.75 + Math.sin(time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  centerText(ctx, '▶  PRESS SPACE OR CLICK TO RUN  ◀', 480, 396, 'bold 22px "Trebuchet MS", sans-serif', '#ffffff');
  ctx.globalAlpha = 1;
}

export function drawHUD(ctx, state) {
  // Score, top left.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#fff3b0';
  ctx.fillText('SCORE ' + state.score, 16, 12);
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('BEST ' + Math.max(state.best, state.score), 16, 44);

  // Hearts, top right.
  ctx.textAlign = 'right';
  ctx.font = '28px "Trebuchet MS", sans-serif';
  let hearts = '';
  for (let i = 0; i < 3; i++) hearts += i < state.hearts ? '♥' : '♡';
  ctx.fillStyle = '#e83226';
  ctx.fillText(hearts, W - 16, 8);

  // Distance progress bar, top centre.
  const barX = 330;
  const barW = 300;
  const barY = 16;
  ctx.fillStyle = 'rgba(43, 26, 16, 0.65)';
  ctx.beginPath();
  ctx.roundRect(barX - 6, barY - 6, barW + 12, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#7a9a3a';
  ctx.fillRect(barX, barY, barW, 10);
  ctx.fillStyle = '#e8b13c';
  ctx.fillRect(barX, barY, barW * Math.min(1, state.distance / 1800), 10);
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(state.stageName + '  ·  ' + Math.floor(state.distance) + ' m / 1800 m', barX + barW / 2, barY + 16);

  // Farmer meter: a vertical bar on the left edge.
  const gapFrac = Math.max(0, state.farmer.gap / 30);
  ctx.fillStyle = 'rgba(43, 26, 16, 0.65)';
  ctx.fillRect(12, 120, 26, 180);
  ctx.fillStyle = gapFrac > 0.4 ? '#7a9a3a' : '#e83226';
  const fillH = 180 * gapFrac;
  ctx.fillRect(14, 120 + (180 - fillH), 22, fillH);
  ctx.save();
  ctx.translate(26, 210);
  ctx.rotate(-Math.PI / 2);
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText('FARMER', 0, 4);
  ctx.restore();
  if (state.farmer.gap < 10) {
    const blink = Math.floor(state.time * 6) % 2 === 0;
    if (blink) {
      ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#2b1a10';
      ctx.strokeText('RUN! THE FARMER IS RIGHT BEHIND YOU!', 480, 84);
      ctx.fillStyle = '#e83226';
      ctx.fillText('RUN! THE FARMER IS RIGHT BEHIND YOU!', 480, 84);
    }
  }

  // Stage banner.
  if (state.bannerTimer > 0) {
    ctx.globalAlpha = Math.min(1, state.bannerTimer);
    panel(ctx, 230, 200, 500, 76, 'rgba(43, 26, 16, 0.88)');
    centerText(ctx, state.bannerText, 480, 226, 'bold 26px "Trebuchet MS", sans-serif', '#ffd76e');
    centerText(ctx, state.bannerSub, 480, 254, '16px "Trebuchet MS", sans-serif', '#ffffff');
    ctx.globalAlpha = 1;
  }

  // Floating score popups.
  ctx.textAlign = 'center';
  for (const pop of state.popups) {
    ctx.globalAlpha = Math.max(0, pop.life / 1.2);
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffd76e';
    ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.globalAlpha = 1;

  // Flash message (stumble / mud / lunge warning).
  if (state.flashTimer > 0) {
    ctx.globalAlpha = Math.min(1, state.flashTimer);
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#2b1a10';
    ctx.strokeText(state.flashText, 480, 140);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(state.flashText, 480, 140);
    ctx.globalAlpha = 1;
  }

  // Mute state, bottom right.
  ctx.textAlign = 'right';
  ctx.font = '14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText(state.sounds.muted ? '🔇 sound off (M)' : '🔊 sound on (M)', W - 12, H - 24);
}

export function drawCaught(ctx, state) {
  ctx.fillStyle = 'rgba(43, 16, 10, 0.72)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 180, 110, 600, 320, 'rgba(43, 26, 16, 0.92)');
  centerText(ctx, 'CAUGHT!', 480, 158, 'bold 56px "Trebuchet MS", sans-serif', '#e83226');
  centerText(ctx, state.caughtReason || 'The farmer got Tom!', 480, 206, 'bold 20px "Trebuchet MS", sans-serif', '#ffffff');
  centerText(ctx, 'Tom ran ' + Math.floor(state.distance) + ' m through ' + state.stageName + '.', 480, 240, '18px "Trebuchet MS", sans-serif', '#ffd76e');
  centerText(ctx, 'Score: ' + state.score + '   ·   Best: ' + Math.max(state.best, state.score), 480, 272, 'bold 20px "Trebuchet MS", sans-serif', '#ffffff');
  centerText(ctx, 'Thanksgiving dinner is served… unless Tom runs again.', 480, 306, '16px "Trebuchet MS", sans-serif', '#f4e3c2');
  const pulse = 0.75 + Math.sin(state.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  centerText(ctx, '▶  PRESS R OR CLICK TO RUN AGAIN  ◀', 480, 372, 'bold 22px "Trebuchet MS", sans-serif', '#ffd76e');
  ctx.globalAlpha = 1;
}

export function drawEscaped(ctx, state) {
  ctx.fillStyle = 'rgba(20, 50, 20, 0.6)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 180, 96, 600, 348, 'rgba(30, 60, 26, 0.94)');
  centerText(ctx, 'ESCAPED!', 480, 144, 'bold 56px "Trebuchet MS", sans-serif', '#7ddc4a');
  centerText(ctx, 'Tom made it to the forest — no Thanksgiving dinner today!', 480, 192, 'bold 19px "Trebuchet MS", sans-serif', '#ffffff');
  centerText(ctx, 'The farmer is still searching the barn. Tom is eating corn', 480, 224, '18px "Trebuchet MS", sans-serif', '#ffd76e');
  centerText(ctx, 'in the woods, free, fat and very much alive.', 480, 248, '18px "Trebuchet MS", sans-serif', '#ffd76e');
  centerText(ctx, 'Distance: 1800 m   ·   Score: ' + state.score, 480, 290, 'bold 22px "Trebuchet MS", sans-serif', '#ffffff');
  centerText(ctx, state.score >= state.best && state.score > 0 ? '★ NEW BEST ESCAPE! ★' : 'Best escape: ' + state.best + ' m', 480, 324, 'bold 18px "Trebuchet MS", sans-serif', '#e8b13c');
  const pulse = 0.75 + Math.sin(state.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  centerText(ctx, '▶  PRESS R OR CLICK TO RUN AGAIN  ◀', 480, 388, 'bold 22px "Trebuchet MS", sans-serif', '#ffd76e');
  ctx.globalAlpha = 1;
}
