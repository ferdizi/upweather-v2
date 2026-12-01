// Upweather v2 — render the marsh water: mirror surface, aurora
// reflections, bobbing lily pads, reeds, resources, the built structures,
// the creatures, the player and the ripples (dashed when a lunge is coming).
import { CFG } from './config.js';
import { darkness } from './weather.js';

export function drawWater(ctx, G) {
  const { W } = CFG;
  const dark = darkness(G.weather);

  // Mirror water: dark teal by day, near-black glass by night.
  const water = ctx.createLinearGradient(0, CFG.SKY_H, 0, CFG.H);
  if (dark < 0.3) { water.addColorStop(0, '#5d8a86'); water.addColorStop(1, '#2c4a4a'); }
  else if (dark < 0.6) { water.addColorStop(0, '#4a4a6e'); water.addColorStop(1, '#232338'); }
  else { water.addColorStop(0, '#101a2e'); water.addColorStop(1, '#05080f'); }
  ctx.fillStyle = water;
  ctx.fillRect(0, CFG.SKY_H, W, CFG.H - CFG.SKY_H);

  // Horizon glow where sky meets water.
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = dark < 0.6 ? '#ffd9a0' : '#3a5a8c';
  ctx.fillRect(0, CFG.SKY_H - 2, W, 4);
  ctx.restore();

  // Aurora reflections: vertical shimmer streaks on the mirror.
  for (const s of G.world.streaks) {
    const bob = Math.sin(G.t * 0.9 + s.phase) * 3;
    ctx.save();
    ctx.globalAlpha = dark < 0.3 ? 0.16 : 0.3;
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y + bob);
    ctx.lineTo(s.x + 4, s.y + s.len + bob);
    ctx.stroke();
    ctx.restore();
  }

  drawPads(ctx, G);
  drawReeds(ctx, G);
  drawResources(ctx, G);
  drawStructures(ctx, G);
  drawRipples(ctx, G);
  drawCreatures(ctx, G);
  drawPlayer(ctx, G);
  drawPickups(ctx, G);
}

function drawPads(ctx, G) {
  for (const p of G.world.pads) {
    const bob = Math.sin(G.t * 0.8 + p.phase) * 2.5;
    ctx.save();
    ctx.fillStyle = p.hue > 0.5 ? '#2f6b3a' : '#3a7d44';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + bob, p.r, p.r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    // Notch in the pad.
    ctx.fillStyle = 'rgba(5,10,16,0.9)';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y + bob);
    ctx.lineTo(p.x + p.r * 0.7, p.y + bob - p.r * 0.28);
    ctx.lineTo(p.x + p.r * 0.7, p.y + bob + p.r * 0.28);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

function drawReeds(ctx, G) {
  // Tall ribbon reeds stand at the water's edge and in clumps.
  for (const r of G.world.resources) {
    if (r.kind !== 'reed' || r.taken) continue;
    const sway = Math.sin(G.t * 1.1 + r.bob) * 5;
    ctx.save();
    ctx.strokeStyle = '#7fc97a';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let b = -1; b <= 1; b++) {
      ctx.beginPath();
      ctx.moveTo(r.x + b * 5, r.y + 4);
      ctx.quadraticCurveTo(r.x + b * 6 + sway, r.y - 18, r.x + b * 8 + sway * 1.6, r.y - 34 - Math.abs(b) * -4);
      ctx.stroke();
    }
    // Ribbon tip.
    ctx.fillStyle = '#c9f2a0';
    ctx.beginPath(); ctx.arc(r.x + sway * 1.6, r.y - 34, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawResources(ctx, G) {
  for (const r of G.world.resources) {
    if (r.taken || r.kind === 'reed') continue;
    const bob = Math.sin(G.t * 1.4 + r.bob) * 3;
    const x = r.x, y = r.y + bob;
    ctx.save();
    if (r.kind === 'shell') {
      // Cinder-shell: ember-orange half shell, glowing faintly.
      ctx.fillStyle = '#e07840';
      ctx.beginPath(); ctx.arc(x, y, 9, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ffb060';
      ctx.beginPath(); ctx.arc(x, y - 2, 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,150,70,0.5)';
      ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.stroke();
    } else if (r.kind === 'pearl') {
      // Cloud pearl: pale glowing orb that floats above the water.
      const g = ctx.createRadialGradient(x, y - 6, 0, x, y - 6, 16);
      g.addColorStop(0, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.5, 'rgba(200,220,255,0.5)');
      g.addColorStop(1, 'rgba(200,220,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y - 6, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x, y - 6, 6, 0, Math.PI * 2); ctx.fill();
    } else if (r.kind === 'seed') {
      // Reed seed: small amber pod with a sprout.
      ctx.fillStyle = '#d8a040';
      ctx.beginPath(); ctx.ellipse(x, y, 6, 8, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8fce6a';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 3, y - 13); ctx.stroke();
    }
    ctx.restore();
  }
}

function drawStructures(ctx, G) {
  const p = G.player;
  // The kite-lantern: a big glowing diamond kite in the sky, tethered down.
  if (p.built.lantern) {
    const kx = 640, ky = 128 + Math.sin(G.t * 0.6) * 6;
    ctx.save();
    const g = ctx.createRadialGradient(kx, ky, 0, kx, ky, 120);
    g.addColorStop(0, 'rgba(255,220,130,0.55)');
    g.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(kx, ky, 120, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.strokeStyle = '#fff2c0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(kx, ky - 52); ctx.lineTo(kx + 42, ky); ctx.lineTo(kx, ky + 52); ctx.lineTo(kx - 42, ky);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath(); ctx.arc(kx, ky, 12, 0, Math.PI * 2); ctx.fill();
    // Tether string down toward the marsh.
    ctx.strokeStyle = 'rgba(255,242,192,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(kx, ky + 52);
    ctx.quadraticCurveTo(kx + 40, ky + 160, 700, 330);
    ctx.stroke();
    ctx.restore();
  }
  // The reed awning: a woven canopy on poles at the water's edge.
  if (p.built.awning) {
    ctx.save();
    ctx.strokeStyle = '#8a6b3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(180, 420); ctx.lineTo(180, 356);
    ctx.moveTo(300, 420); ctx.lineTo(300, 356);
    ctx.stroke();
    ctx.fillStyle = '#6fae5e';
    ctx.beginPath();
    ctx.moveTo(164, 360); ctx.lineTo(316, 360); ctx.lineTo(296, 330); ctx.lineTo(184, 330);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4c7a3e';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(176 + i * 28, 358); ctx.lineTo(186 + i * 26, 332); ctx.stroke();
    }
    ctx.restore();
  }
  // The glass kettle: a round glass pot over a small fire, steaming.
  if (p.built.kettle) {
    const kx = 1010, ky = 470;
    const steam = Math.sin(G.t * 2.2) * 4;
    ctx.save();
    ctx.fillStyle = '#c96a2e';
    ctx.beginPath();
    ctx.moveTo(kx - 22, ky + 26); ctx.lineTo(kx - 12, ky + 6);
    ctx.lineTo(kx + 12, ky + 6); ctx.lineTo(kx + 22, ky + 26);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(180,220,255,0.55)';
    ctx.strokeStyle = 'rgba(220,240,255,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(kx, ky - 4, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7fd4a0';
    ctx.beginPath(); ctx.arc(kx, ky - 4, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(kx - 6 + steam, ky - 28);
    ctx.quadraticCurveTo(kx + 6 - steam, ky - 44, kx - 2 + steam, ky - 58);
    ctx.stroke();
    ctx.restore();
  }
}

function drawRipples(ctx, G) {
  for (const r of G.ripples) {
    ctx.save();
    if (r.dashed) {
      // The warning ripple: a DASHED ring, unmistakable at any size.
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = `rgba(255,90,70,${r.alpha})`;
      ctx.lineWidth = 3.5;
    } else {
      ctx.strokeStyle = `rgba(190,230,255,${r.alpha})`;
      ctx.lineWidth = 2;
    }
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawCreatures(ctx, G) {
  for (const c of G.skates) drawSkate(ctx, G, c);
  for (const c of G.eels) drawEel(ctx, G, c);
}

function drawSkate(ctx, G, c) {
  const wob = Math.sin(G.t * 3 + c.x * 0.02) * 4;
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(c.angle);
  // Mirror skate: a flat diamond ray with a pale belly, gliding under water.
  ctx.fillStyle = 'rgba(140,170,220,0.85)';
  ctx.beginPath();
  ctx.moveTo(26, 0); ctx.lineTo(0, -16 - wob); ctx.lineTo(-30, 0); ctx.lineTo(0, 16 + wob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(220,235,255,0.9)';
  ctx.beginPath();
  ctx.moveTo(14, 0); ctx.lineTo(0, -7); ctx.lineTo(-16, 0); ctx.lineTo(0, 7);
  ctx.closePath(); ctx.fill();
  // Tail.
  ctx.strokeStyle = 'rgba(140,170,220,0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-46, wob); ctx.stroke();
  // Eye.
  ctx.fillStyle = '#101826';
  ctx.beginPath(); ctx.arc(12, -5, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Warning glow while it announces a lunge.
  if (c.state === 'warn') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,90,70,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(c.x, c.y, 34 + Math.sin(G.t * 8) * 4, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

function drawEel(ctx, G, c) {
  // Storm eel: a long serpentine ribbon, violet and fast, storms only.
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(c.angle);
  ctx.strokeStyle = '#b48cff';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, Math.sin(G.t * 6) * 8);
  ctx.quadraticCurveTo(-10, -Math.sin(G.t * 6) * 10, 18, 0);
  ctx.stroke();
  ctx.fillStyle = '#e8dcff';
  ctx.beginPath(); ctx.arc(20, 0, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff5a46';
  ctx.beginPath(); ctx.arc(22, -2, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (c.state === 'warn') {
    ctx.save();
    ctx.strokeStyle = 'rgba(180,140,255,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(c.x, c.y, 30 + Math.sin(G.t * 10) * 4, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

function drawPlayer(ctx, G) {
  const p = G.player;
  const bob = p.moving ? Math.sin(G.t * 10) * 2 : Math.sin(G.t * 2) * 1.5;
  ctx.save();
  // Lantern glow around the player once the kite is built.
  if (p.built.lantern) {
    const g = ctx.createRadialGradient(p.x, p.y - 10, 0, p.x, p.y - 10, 70);
    g.addColorStop(0, 'rgba(255,220,130,0.4)');
    g.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(p.x, p.y - 10, 70, 0, Math.PI * 2); ctx.fill();
  }
  // Hurt flash ring.
  if (p.flash > 0) {
    ctx.strokeStyle = `rgba(255,60,50,${p.flash * 2})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y - 8, 26, 0, Math.PI * 2); ctx.stroke();
  }
  // Cloak body.
  ctx.fillStyle = '#3a5a8c';
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - 30 + bob);
  ctx.lineTo(p.x - 13, p.y + 8 + bob);
  ctx.lineTo(p.x + 13, p.y + 8 + bob);
  ctx.closePath(); ctx.fill();
  // Hooded head.
  ctx.fillStyle = '#2c4a70';
  ctx.beginPath(); ctx.arc(p.x, p.y - 30 + bob, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd9a8';
  ctx.beginPath(); ctx.arc(p.x + p.dir * 3, p.y - 29 + bob, 6.5, 0, Math.PI * 2); ctx.fill();
  // Little hand lantern.
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(p.x + p.dir * 14, p.y - 12 + bob, 4, 0, Math.PI * 2); ctx.fill();
  // Ripple under the player's feet.
  ctx.strokeStyle = 'rgba(200,230,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 10, 18 + Math.sin(G.t * 2) * 3, 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawPickups(ctx, G) {
  ctx.save();
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  for (const f of G.pickups) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    ctx.fillStyle = '#ffe9a0';
    ctx.fillText(f.text, f.x, f.y - (1.6 - f.life) * 30);
  }
  ctx.restore();
}
