// Upweather v2 — render the HUD: health and hunger bars, the night count,
// the vessel Signal meter, the inventory, the BUILD panel (with the seed
// food-or-shelter choice in its header) and the high-contrast warning banner.
import { CFG, costText } from './config.js';
import { phaseLabel } from './weather.js';

export function drawHud(ctx, G) {
  const p = G.player;
  drawBars(ctx, G);
  drawSignal(ctx, G);
  drawInventory(ctx, G);
  drawBuildPanel(ctx, G);
  drawBanner(ctx, G);
  drawMessages(ctx, G);
  drawControlsHint(ctx);
}

function bar(ctx, x, y, w, h, frac, fill, label) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,10,20,0.72)';
  roundRect(ctx, x - 4, y - 4, w + 8, h + 8, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x, y, w, h, 4); ctx.fill();
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, Math.max(0, w * frac), h, 4); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 6, y + h - 4);
  ctx.restore();
}

function drawBars(ctx, G) {
  const p = G.player;
  bar(ctx, 20, 18, 210, 16, p.hp / CFG.HEALTH_MAX,
    p.hp > 40 ? '#e0524a' : '#ff2e1f', `HEALTH ${Math.round(p.hp)}`);
  bar(ctx, 20, 46, 210, 16, p.hunger / CFG.HUNGER_MAX,
    p.hunger > 30 ? '#e0a83c' : '#ff7a2e', `HUNGER ${Math.round(p.hunger)}`);
  ctx.save();
  // Dark pill behind the night label so it reads on the pale day sky too.
  ctx.font = 'bold 15px sans-serif';
  const label = `NIGHT ${G.weather.night} / 5 — ${phaseLabel(G.weather)}${G.weather.storm ? ' · RAIN RISES' : ''}`;
  const lw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(6,10,20,0.66)';
  roundRect(ctx, 16, 72, lw + 16, 24, 6); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(label, 24, 89);
  ctx.restore();
}

function drawSignal(ctx, G) {
  const p = G.player;
  const x = CFG.W - 264, y = 18, w = 244, h = 18;
  ctx.save();
  ctx.fillStyle = 'rgba(6,10,20,0.72)';
  roundRect(ctx, x - 4, y - 4, w + 8, h + 26, 6); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(p.built.lantern ? 'SIGNAL — SKY-VESSEL' : 'SIGNAL — BUILD KITE-LANTERN (1)', x, y + 12);
  const frac = p.signal / 100;
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x, y + 18, w, h, 4); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fd4ff'); grad.addColorStop(1, '#ffd76a');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y + 18, Math.max(0, w * frac), h, 4); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(p.signal)}%`, x + w, y + 12);
  ctx.restore();
}

function drawInventory(ctx, G) {
  const p = G.player;
  const items = [
    ['reed', '🌿', 'Reed'], ['shell', '🐚', 'Shell'], ['pearl', '⚪', 'Pearl'],
    ['seed', '🌰', 'Seed'], ['meal', '🍲', 'Meal'],
  ];
  ctx.save();
  ctx.fillStyle = 'rgba(6,10,20,0.72)';
  roundRect(ctx, 16, CFG.H - 66, 330, 50, 8); ctx.fill();
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  let x = 28;
  for (const [key, icon, name] of items) {
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${icon} ${name} ${p.inv[key]}`, x, CFG.H - 34);
    x += key === 'reed' ? 74 : key === 'shell' ? 76 : key === 'pearl' ? 74 : key === 'seed' ? 72 : 62;
  }
  ctx.restore();
}

function drawBuildPanel(ctx, G) {
  const p = G.player;
  const x = CFG.W - 330, y = CFG.H - 158, w = 314, h = 142;
  ctx.save();
  ctx.fillStyle = 'rgba(6,10,20,0.78)';
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('BUILD — 1 seed = food OR shelter. Choose.', x + 12, y + 20);
  ctx.font = '13px sans-serif';
  const rows = [
    ['1', 'lantern', 'Kite-lantern'],
    ['2', 'awning', 'Reed awning'],
    ['3', 'kettle', 'Glass kettle'],
    ['4', 'cook', 'Cook a seed meal'],
  ];
  let ry = y + 42;
  for (const [key, id, name] of rows) {
    const done = id === 'cook' ? false : p.built[id];
    const afford = id === 'cook'
      ? p.built.kettle && p.inv.seed > 0
      : !done && Object.entries(CFG.RECIPES[id].cost).every(([k, v]) => p.inv[k] >= v);
    ctx.fillStyle = done ? '#7fe0a8' : afford ? '#ffffff' : 'rgba(255,255,255,0.55)';
    const cost = id === 'cook' ? '1 seed' : costText(CFG.RECIPES[id].cost);
    ctx.fillText(`[${key}] ${name} — ${cost}${done ? '  ✓ BUILT' : ''}`, x + 12, ry);
    ry += 22;
  }
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillText('E gather · Q eat · P pause · M mute', x + 12, ry + 4);
  ctx.restore();
}

// The warning banner: dark pill behind bright text, readable even when the
// screenshot is shrunk to a contact sheet.
function drawBanner(ctx, G) {
  if (!G.banner || G.t > G.banner.until) return;
  ctx.save();
  ctx.font = 'bold 22px sans-serif';
  const tw = ctx.measureText(G.banner.text).width;
  const x = (CFG.W - tw) / 2 - 22, y = 108, w = tw + 44, h = 42;
  ctx.fillStyle = 'rgba(8,8,16,0.88)';
  roundRect(ctx, x, y, w, h, 21); ctx.fill();
  ctx.strokeStyle = G.banner.color || '#ff5a46';
  ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, h, 21); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(G.banner.text, CFG.W / 2, y + 29);
  ctx.restore();
}

function drawMessages(ctx, G) {
  ctx.save();
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  let y = CFG.H - 84;
  for (let i = G.messages.length - 1; i >= 0; i--) {
    const m = G.messages[i];
    ctx.globalAlpha = Math.max(0, Math.min(1, m.until - G.t));
    ctx.fillStyle = '#ffe9a0';
    ctx.fillText(m.text, CFG.W / 2, y);
    y -= 20;
  }
  ctx.restore();
}

function drawControlsHint(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WASD / arrows move · E gather · 1/2/3 build · 4 cook · Q eat', CFG.W / 2, CFG.H - 8);
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
