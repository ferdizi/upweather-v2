// Upweather v2 — render the sky: gradient by time of day, stars, the
// cracked aurora, the moon, the approaching sky-vessel and the rain
// that falls UP. All light on the water is drawn from this sky.
import { CFG } from './config.js';
import { darkness } from './weather.js';

export function drawSky(ctx, G) {
  const { W, H } = CFG;
  const dark = darkness(G.weather);
  const storm = G.weather.storm;

  // Sky gradient: pale dawn gold by day, deep indigo by night.
  const sky = ctx.createLinearGradient(0, 0, 0, CFG.SKY_H + 60);
  if (dark < 0.3) { sky.addColorStop(0, '#ffe9b8'); sky.addColorStop(1, '#c9d8e8'); }
  else if (dark < 0.6) { sky.addColorStop(0, '#7a5a8c'); sky.addColorStop(1, '#e08a5a'); }
  else { sky.addColorStop(0, '#070b1e'); sky.addColorStop(1, '#16233f'); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, CFG.SKY_H + 60);

  // Stars, fading in as it gets dark.
  if (dark > 0.3) {
    ctx.fillStyle = `rgba(255,255,255,${0.75 * dark})`;
    for (const s of G.stars) {
      const tw = 0.5 + 0.5 * Math.sin(G.t * 1.7 + s.phase);
      ctx.globalAlpha = 0.75 * dark * tw;
      ctx.fillRect(s.x, s.y, s.r, s.r);
    }
    ctx.globalAlpha = 1;
  }

  // The cracked aurora: three ribbons that breathe slowly.
  drawAurora(ctx, G, dark);

  // Moon.
  const mx = 1050, my = 92;
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.65 * dark;
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.12 + 0.3 * dark;
  ctx.beginPath(); ctx.arc(mx, my, 52, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // The sky-vessel: a light that descends as the signal meter fills.
  drawVessel(ctx, G, dark);

  // Rain that falls UP — fast streaks in storms, gentle by day.
  drawRain(ctx, G, storm);
}

function drawAurora(ctx, G, dark) {
  const bands = [
    { base: 96, amp: 26, col: '127,224,168', w: 26 },
    { base: 138, amp: 34, col: '180,140,255', w: 34 },
    { base: 182, amp: 22, col: '127,212,255', w: 20 },
  ];
  ctx.save();
  ctx.globalAlpha = 0.16 + 0.5 * dark;
  ctx.lineCap = 'round';
  for (const b of bands) {
    ctx.strokeStyle = `rgba(${b.col},0.55)`;
    ctx.lineWidth = b.w;
    ctx.beginPath();
    for (let x = -20; x <= CFG.W + 20; x += 16) {
      const y = b.base
        + Math.sin(x * 0.006 + G.t * 0.35 + b.base) * b.amp
        + Math.sin(x * 0.017 - G.t * 0.22) * 9;
      if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawVessel(ctx, G, dark) {
  const s = G.player.signal / 100;
  // The vessel hangs high and far at 0%, low and bright as the signal fills.
  // It approaches on the right of the sky, clear of the kite-lantern at 640.
  const vx = 900 + Math.sin(G.t * 0.2) * 40;
  const vy = 210 - s * 150;
  const glow = 0.25 + s * 0.75;
  ctx.save();
  const g = ctx.createRadialGradient(vx, vy, 0, vx, vy, 26 + s * 60);
  g.addColorStop(0, `rgba(255,240,190,${0.85 * glow})`);
  g.addColorStop(0.35, `rgba(255,214,120,${0.4 * glow})`);
  g.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(vx, vy, 26 + s * 60, 0, Math.PI * 2); ctx.fill();
  // Little hull: a bright dash with two running lights.
  ctx.fillStyle = `rgba(255,246,214,${0.9 * glow})`;
  ctx.fillRect(vx - 16 - s * 10, vy - 3, 32 + s * 20, 6);
  ctx.fillStyle = `rgba(255,120,90,${0.9 * glow})`;
  ctx.fillRect(vx - 20 - s * 10, vy - 1, 3, 3);
  ctx.fillRect(vx + 17 + s * 10, vy - 1, 3, 3);
  if (s > 0.02) {
    ctx.fillStyle = `rgba(255,240,190,${0.75 * glow})`;
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SKY-VESSEL', vx, vy + 26);
  }
  ctx.restore();
}

function drawRain(ctx, G, storm) {
  const speed = 260 * G.weather.rainSpeed;
  const drops = storm ? 130 : 70;
  ctx.save();
  ctx.strokeStyle = storm ? 'rgba(190,220,255,0.5)' : 'rgba(190,220,255,0.28)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < drops; i++) {
    // Deterministic pseudo-random drops from the index alone.
    const fx = ((i * 97.13) % 1) * CFG.W;
    const fy = ((i * 57.71) % 1) * CFG.H;
    const y = ((fy - G.t * speed) % CFG.H + CFG.H) % CFG.H; // rises upward
    const len = storm ? 22 : 13;
    ctx.moveTo(fx, y);
    ctx.lineTo(fx + 2, y + len);
  }
  ctx.stroke();
  ctx.restore();
}
