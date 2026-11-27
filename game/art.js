// All of the game's art is drawn in code: the turkey, the farmer, the farm,
// the barn, the kitchen, every obstacle and pickup. No image files are shipped.
const TAU = Math.PI * 2;

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

// ---------------------------------------------------------------- turkey
export function drawTurkey(ctx, t, time) {
  const x = t.x;
  const y = t.y; // feet position
  const run = t.grounded ? Math.sin(time * 14) * 4 : 0;
  ctx.save();
  if (t.invuln > 0 && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.45;

  if (t.sliding) {
    // Low slide: body flattened, legs kicked forward, tail up.
    ctx.translate(x, y - 14);
    ctx.fillStyle = '#8a5a2b';
    ellipse(ctx, 0, 0, 36, 16);
    ctx.fillStyle = '#6d4420';
    ellipse(ctx, -6, -4, 26, 10);
    ctx.fillStyle = '#e8b13c';
    ctx.beginPath();
    ctx.moveTo(28, -6); ctx.lineTo(44, -2); ctx.lineTo(28, 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d94f2b';
    ellipse(ctx, 30, -12, 7, 9);
    ctx.fillStyle = '#f4e3c2';
    ctx.beginPath(); ctx.arc(33, -14, 2.2, 0, TAU); ctx.fill();
    // Tail feathers fanned up behind.
    drawTailFan(ctx, -32, -8, 0.8);
    ctx.restore();
    return;
  }

  // Tail fan behind the body.
  drawTailFan(ctx, x - 30, y - 34, 1);
  // Legs.
  ctx.strokeStyle = '#e08a2e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const legSwing = t.grounded ? Math.sin(time * 14) * 8 : 6;
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 18); ctx.lineTo(x - 8 + legSwing, y);
  ctx.moveTo(x + 8, y - 18); ctx.lineTo(x + 8 - legSwing, y);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, x, y - 30 + run * 0.4, 34, 26);
  ctx.fillStyle = '#a06a35';
  ellipse(ctx, x + 4, y - 34 + run * 0.4, 26, 19);
  // Wing.
  ctx.fillStyle = '#6d4420';
  ctx.save();
  ctx.translate(x - 2, y - 30 + run * 0.4);
  ctx.rotate(-0.3 + Math.sin(time * 14) * 0.08);
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 11, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  // Neck and head.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x + 20, y - 62, 10, 26);
  ctx.fillStyle = '#7c4f24';
  ellipse(ctx, x + 28, y - 66, 13, 12);
  // Beak.
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.moveTo(x + 38, y - 68); ctx.lineTo(x + 50, y - 64); ctx.lineTo(x + 38, y - 60);
  ctx.closePath(); ctx.fill();
  // Wattle.
  ctx.fillStyle = '#d93a2b';
  ellipse(ctx, x + 38, y - 56, 4, 7);
  // Eye.
  ctx.fillStyle = '#1d1410';
  ctx.beginPath(); ctx.arc(x + 31, y - 69, 2.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x + 32, y - 70, 1, 0, TAU); ctx.fill();
  ctx.restore();
}

function drawTailFan(ctx, x, y, scale) {
  const colors = ['#c96a1e', '#d94f2b', '#e8b13c', '#a34d1c', '#e07830'];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI / 2 + (i - 2) * 0.42;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 26, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f4e3c2';
    ctx.beginPath();
    ctx.ellipse(0, -40, 3.5, 7, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- farmer
export function drawFarmer(ctx, f, time) {
  const x = f.x;
  const y = f.y;
  const running = f.state === 'chase' || f.state === 'lunge';
  const swing = running ? Math.sin(time * 12) * 9 : 0;
  ctx.save();
  // Legs (blue overalls).
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 46); ctx.lineTo(x - 6 + swing, y);
  ctx.moveTo(x + 6, y - 46); ctx.lineTo(x + 6 - swing, y);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#4a2f1a';
  ellipse(ctx, x - 6 + swing, y - 3, 9, 4);
  ellipse(ctx, x + 6 - swing, y - 3, 9, 4);
  // Shirt (red plaid) and overalls body.
  ctx.fillStyle = '#b83226';
  roundRect(ctx, x - 16, y - 92, 32, 50, 8);
  ctx.fillStyle = '#2e4a7a';
  ctx.fillRect(x - 13, y - 66, 26, 24);
  ctx.fillStyle = '#f4e3c2';
  ctx.fillRect(x - 13, y - 88, 4, 22);
  ctx.fillRect(x + 9, y - 88, 4, 22);
  // Arms: one holds the pitchfork, the other pumps.
  ctx.strokeStyle = '#b83226';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 12, y - 84);
  ctx.lineTo(x + 26, y - 58 + (running ? swing * 0.5 : 0));
  ctx.stroke();
  // Pitchfork.
  ctx.strokeStyle = '#8a8f96';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 26, y - 30); ctx.lineTo(x + 30, y - 104);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 24, y - 104); ctx.lineTo(x + 24, y - 118);
  ctx.moveTo(x + 30, y - 104); ctx.lineTo(x + 30, y - 118);
  ctx.moveTo(x + 36, y - 104); ctx.lineTo(x + 36, y - 118);
  ctx.stroke();
  // Head.
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, x, y - 104, 13, 13);
  // Mustache.
  ctx.fillStyle = '#5a3a1a';
  ellipse(ctx, x + 2, y - 98, 8, 3);
  // Nose.
  ctx.fillStyle = '#d89a6a';
  ellipse(ctx, x + 10, y - 104, 4, 3);
  // Straw hat.
  ctx.fillStyle = '#e8c85a';
  ellipse(ctx, x, y - 114, 20, 5);
  ctx.beginPath();
  ctx.ellipse(x, y - 120, 12, 7, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#b83226';
  ctx.fillRect(x - 12, y - 120, 24, 3);
  // Search state: a "?" bubble above his head.
  if (f.state === 'search') {
    ctx.fillStyle = '#ffffff';
    ellipse(ctx, x + 26, y - 142, 13, 13);
    ctx.fillStyle = '#2b1a10';
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', x + 26, y - 136);
  }
  if (f.state === 'lunge') {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', x + 2, y - 138);
  }
  ctx.restore();
}

// ------------------------------------------------------------- backgrounds
export function drawBackground(ctx, stage, scroll, time, w, h) {
  const groundY = 470;
  if (stage === 'farmyard') {
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#f7b733');
    sky.addColorStop(0.6, '#f9d976');
    sky.addColorStop(1, '#f7c873');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, groundY);
    // Sun.
    ctx.fillStyle = '#fff3b0';
    ellipse(ctx, 800, 70, 42, 42);
    ctx.fillStyle = '#ffe27a';
    ellipse(ctx, 800, 70, 32, 32);
    // Clouds (slow parallax).
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 3; i++) {
      const cx = ((i * 340 - scroll * 0.15) % 1100 + 1100) % 1100 - 80;
      ellipse(ctx, cx, 80 + i * 36, 46, 16);
      ellipse(ctx, cx + 30, 86 + i * 36, 34, 13);
    }
    // Distant barn and windmill (mid parallax).
    const bx = ((900 - scroll * 0.35) % 1400 + 1400) % 1400 - 200;
    ctx.fillStyle = '#a83226';
    ctx.fillRect(bx, groundY - 130, 150, 130);
    ctx.fillStyle = '#7c241a';
    ctx.beginPath();
    ctx.moveTo(bx - 10, groundY - 130);
    ctx.lineTo(bx + 75, groundY - 185);
    ctx.lineTo(bx + 160, groundY - 130);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4e3c2';
    ctx.fillRect(bx + 60, groundY - 70, 30, 70);
    // Fence line.
    ctx.fillStyle = '#8a6a42';
    for (let i = 0; i < 12; i++) {
      const fx = ((i * 90 - scroll) % 1080 + 1080) % 1080 - 20;
      ctx.fillRect(fx, groundY - 44, 8, 44);
    }
    ctx.fillRect(0, groundY - 40, w, 5);
    ctx.fillRect(0, groundY - 24, w, 5);
    // Grass.
    ctx.fillStyle = '#7a9a3a';
    ctx.fillRect(0, groundY, w, h - groundY);
    ctx.fillStyle = '#8fae4a';
    ctx.fillRect(0, groundY, w, 10);
    ctx.fillStyle = '#6d8a2e';
    for (let i = 0; i < 24; i++) {
      const gx = ((i * 97 - scroll * 1.4) % 1100 + 1100) % 1100 - 40;
      ctx.beginPath();
      ctx.moveTo(gx, groundY + 30 + (i % 5) * 8);
      ctx.lineTo(gx + 4, groundY + 18 + (i % 5) * 8);
      ctx.lineTo(gx + 8, groundY + 30 + (i % 5) * 8);
      ctx.closePath(); ctx.fill();
    }
  } else if (stage === 'barn') {
    // Wooden plank walls.
    ctx.fillStyle = '#6d4420';
    ctx.fillRect(0, 0, w, groundY);
    ctx.fillStyle = '#7d5230';
    for (let i = 0; i < 12; i++) ctx.fillRect(i * 82, 0, 76, groundY);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let i = 0; i < 12; i++) ctx.fillRect(i * 82 + 74, 0, 4, groundY);
    // Roof beams.
    ctx.fillStyle = '#4a2f1a';
    ctx.fillRect(0, 0, w, 26);
    ctx.save();
    ctx.translate(0, 26);
    ctx.rotate(0.12);
    ctx.fillRect(-40, 0, 1100, 16);
    ctx.restore();
    // Hanging lanterns with warm glow.
    for (let i = 0; i < 3; i++) {
      const lx = ((i * 330 - scroll * 0.4) % 1100 + 1100) % 1100 - 60;
      ctx.strokeStyle = '#3a2412';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(lx, 26); ctx.lineTo(lx, 96); ctx.stroke();
      const glow = ctx.createRadialGradient(lx, 118, 4, lx, 118, 70);
      glow.addColorStop(0, 'rgba(255, 210, 110, 0.55)');
      glow.addColorStop(1, 'rgba(255, 210, 110, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(lx - 70, 48, 140, 140);
      ctx.fillStyle = '#2b1a10';
      roundRect(ctx, lx - 12, 96, 24, 34, 6);
      ctx.fillStyle = '#ffd76e';
      ellipse(ctx, lx, 113, 7, 10);
    }
    // Hay bales stacked at the back.
    ctx.fillStyle = '#c99a3a';
    ellipse(ctx, 120, groundY - 26, 70, 26);
    ellipse(ctx, 830, groundY - 26, 70, 26);
    // Straw floor.
    ctx.fillStyle = '#c99a3a';
    ctx.fillRect(0, groundY, w, h - groundY);
    ctx.fillStyle = '#b3852f';
    for (let i = 0; i < 30; i++) {
      const sx = ((i * 113 - scroll) % 1100 + 1100) % 1100 - 40;
      ctx.fillRect(sx, groundY + 12 + (i % 4) * 14, 26, 3);
    }
  } else {
    // Kitchen: tiled wall, window, hanging pots, checkered floor.
    ctx.fillStyle = '#f4e3c2';
    ctx.fillRect(0, 0, w, groundY);
    ctx.strokeStyle = 'rgba(180, 120, 60, 0.35)';
    ctx.lineWidth = 2;
    for (let x = 0; x < w; x += 60) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, groundY); ctx.stroke();
    }
    for (let y = 0; y < groundY; y += 60) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    // Window with evening light.
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(90, 60, 190, 150);
    ctx.fillStyle = '#ffd76e';
    ctx.fillRect(100, 70, 170, 130);
    ctx.fillStyle = '#f7b733';
    ellipse(ctx, 230, 120, 26, 26);
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(180, 70, 10, 130);
    ctx.fillRect(100, 128, 170, 10);
    // Hanging pots and pans.
    for (let i = 0; i < 4; i++) {
      const px = 560 + i * 100;
      ctx.strokeStyle = '#5a3a1a';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, 70); ctx.stroke();
      ctx.fillStyle = i % 2 === 0 ? '#8a8f96' : '#3a3a3a';
      ellipse(ctx, px, 96, 30, 22);
      ctx.fillStyle = '#c9ced4';
      ellipse(ctx, px, 90, 26, 8);
    }
    // Checkered floor.
    for (let x = 0; x < w; x += 60) {
      for (let y = groundY; y < h; y += 35) {
        const odd = ((x / 60) + ((y - groundY) / 35)) % 2 === 0;
        ctx.fillStyle = odd ? '#e8d5b0' : '#b83226';
        ctx.fillRect(x, y, 60, 35);
      }
    }
  }
}

// ------------------------------------------------------------- obstacles
export function drawObstacle(ctx, ob, time) {
  const x = ob.x;
  const gy = 470;
  ctx.save();
  if (ob.type === 'fence') {
    ctx.fillStyle = '#f4efe4';
    for (let i = 0; i < 3; i++) {
      const px = x + i * 18;
      ctx.beginPath();
      ctx.moveTo(px, gy - 64);
      ctx.lineTo(px + 6, gy - 72);
      ctx.lineTo(px + 12, gy - 64);
      ctx.lineTo(px + 12, gy);
      ctx.lineTo(px, gy);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#e0d8c4';
    ctx.fillRect(x - 4, gy - 52, 62, 6);
    ctx.fillRect(x - 4, gy - 26, 62, 6);
  } else if (ob.type === 'haybale') {
    ctx.fillStyle = '#d9a83c';
    ellipse(ctx, x + 26, gy - 26, 30, 26);
    ctx.strokeStyle = '#a87c22';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x + 26, gy - 26, 18, 15, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + 26, gy - 26, 8, 7, 0, 0, TAU); ctx.stroke();
  } else if (ob.type === 'mud') {
    ctx.fillStyle = '#5a3a1a';
    ellipse(ctx, x + 40, gy - 4, 44, 9);
    ctx.fillStyle = '#7a5230';
    ellipse(ctx, x + 28, gy - 5, 16, 4);
    ellipse(ctx, x + 54, gy - 5, 12, 3);
  } else if (ob.type === 'branch') {
    // Low branch: slide under it.
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(x - 10, gy - 96, 90, 10);
    ctx.fillStyle = '#6d8a2e';
    for (let i = 0; i < 5; i++) {
      ellipse(ctx, x + i * 18, gy - 100, 14, 8);
    }
    ctx.fillStyle = '#c96a1e';
    ellipse(ctx, x + 20, gy - 108, 6, 5);
    ellipse(ctx, x + 60, gy - 106, 6, 5);
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x - 10, gy - 92); ctx.lineTo(x - 10, gy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 80, gy - 92); ctx.lineTo(x + 80, gy); ctx.stroke();
  } else if (ob.type === 'knife') {
    // Falling carving knife, with a telegraph shadow on the floor.
    const ky = ob.y;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ellipse(ctx, x + 10, gy - 2, 18, 5);
    ctx.save();
    ctx.translate(x + 10, ky);
    ctx.rotate(0.15 + Math.sin(time * 6) * 0.05);
    ctx.fillStyle = '#c9ced4';
    ctx.beginPath();
    ctx.moveTo(0, -34); ctx.lineTo(12, -8); ctx.lineTo(8, 6); ctx.lineTo(-4, 6); ctx.lineTo(-8, -10);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2b1a10';
    roundRect(ctx, -6, 6, 14, 26, 4);
    ctx.restore();
  } else if (ob.type === 'oven') {
    // The oven: a big box with a glowing door. Jump over it.
    ctx.fillStyle = '#8a8f96';
    roundRect(ctx, x, gy - 118, 96, 118, 8);
    ctx.fillStyle = '#3a3a3a';
    roundRect(ctx, x + 12, gy - 96, 72, 62, 6);
    const glow = 0.7 + Math.sin(time * 5) * 0.3;
    ctx.fillStyle = `rgba(255, ${Math.floor(120 + 60 * glow)}, 30, 0.9)`;
    roundRect(ctx, x + 20, gy - 88, 56, 46, 4);
    ctx.fillStyle = '#2b1a10';
    ctx.beginPath(); ctx.arc(x + 26, gy - 108, 4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 48, gy - 108, 4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 70, gy - 108, 4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd76e';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', x + 48, gy - 126);
  } else if (ob.type === 'pot') {
    // Rolling pot.
    const roll = ob.roll || 0;
    ctx.save();
    ctx.translate(x + 22, gy - 22);
    ctx.rotate(roll);
    ctx.fillStyle = '#3a3a3a';
    ellipse(ctx, 0, 0, 24, 20);
    ctx.fillStyle = '#8a8f96';
    ellipse(ctx, 0, -12, 22, 7);
    ctx.fillStyle = '#2b1a10';
    ellipse(ctx, 0, -14, 5, 4);
    ctx.restore();
  }
  ctx.restore();
}

export function drawBush(ctx, x, gy) {
  ctx.fillStyle = '#4a7a2e';
  ellipse(ctx, x, gy - 22, 34, 24);
  ellipse(ctx, x - 22, gy - 14, 22, 16);
  ellipse(ctx, x + 22, gy - 14, 22, 16);
  ctx.fillStyle = '#5d9438';
  ellipse(ctx, x - 8, gy - 30, 16, 12);
  ellipse(ctx, x + 10, gy - 28, 14, 11);
  ctx.fillStyle = '#c96a1e';
  ellipse(ctx, x - 14, gy - 34, 4, 4);
  ellipse(ctx, x + 16, gy - 36, 4, 4);
}

export function drawPickup(ctx, p, time) {
  const bob = Math.sin(time * 5 + p.x * 0.01) * 5;
  ctx.save();
  if (p.kind === 'corn') {
    ctx.translate(p.x, p.y + bob);
    ctx.fillStyle = '#f7c948';
    ellipse(ctx, 0, 0, 9, 15);
    ctx.fillStyle = '#e8a13c';
    for (let i = -1; i <= 1; i++) {
      ctx.fillRect(i * 5 - 1, -11, 2, 22);
    }
    ctx.fillStyle = '#5d9438';
    ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(-14, 18); ctx.lineTo(-2, 14); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(14, 18); ctx.lineTo(2, 14); ctx.closePath(); ctx.fill();
  } else if (p.kind === 'feather') {
    ctx.translate(p.x, p.y + bob);
    ctx.rotate(Math.sin(time * 3) * 0.3);
    ctx.fillStyle = '#e8b13c';
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 16, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.ellipse(0, -8, 3, 7, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#a87c22';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, 22); ctx.stroke();
  } else if (p.kind === 'pie') {
    ctx.translate(p.x, p.y + bob);
    ctx.fillStyle = '#c96a1e';
    ctx.beginPath(); ctx.moveTo(-14, 8); ctx.lineTo(14, 8); ctx.lineTo(0, -12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4e3c2';
    ctx.fillRect(-14, 8, 28, 5);
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath(); ctx.arc(0, -2, 3, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
