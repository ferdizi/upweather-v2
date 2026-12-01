// Upweather v2 — screens: title, pause, win and lose overlays.
// The title tells the whole game in one glance: gather, craft, survive.
import { CFG } from './config.js';
import { roundRect } from './render-hud.js';

function dim(ctx, a = 0.55) {
  ctx.save();
  ctx.fillStyle = `rgba(4,6,14,${a})`;
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.restore();
}

function panel(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,10,22,0.85)';
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,0.5)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.restore();
}

export function drawTitle(ctx, G) {
  dim(ctx, 0.5);
  panel(ctx, 290, 130, 700, 440);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('UPWEATHER', CFG.W / 2, 210);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px sans-serif';
  ctx.fillText('Rain falls UP over a salt-mirror marsh.', CFG.W / 2, 252);
  ctx.fillText('Gather. Craft. Signal the sky-vessel. Survive 5 nights.', CFG.W / 2, 282);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#cfe8ff';
  const lines = [
    '🌿 Ribbon reed  ·  🐚 Cinder-shell  ·  ⚪ Cloud pearl  ·  🌰 Reed seed',
    '1 Kite-lantern — repels skates, signals the vessel',
    '2 Reed awning — slows hunger at night   ·   3 Glass kettle — cooks meals',
    'One reed seed feeds you OR shelters you — choose.',
    'The mirror skate announces every lunge with ripples. Dodge the ripple!',
    'Storms make pearls bloom — but hunger drains faster.',
  ];
  let y = 330;
  for (const line of lines) { ctx.fillText(line, CFG.W / 2, y); y += 26; }
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Press ENTER to begin  ·  WASD move · E gather · 1/2/3 build · 4 cook · Q eat', CFG.W / 2, 520);
  ctx.restore();
}

export function drawPause(ctx, G) {
  dim(ctx, 0.6);
  panel(ctx, 440, 260, 400, 160);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('PAUSED', CFG.W / 2, 320);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#cfe8ff';
  ctx.fillText('P resume · M mute · R restart', CFG.W / 2, 360);
  ctx.restore();
}

export function drawEnd(ctx, G) {
  const won = G.phase === 'won';
  dim(ctx, 0.55);
  panel(ctx, 340, 220, 600, 260);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#ffd76a' : '#ff6a5a';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(won ? 'THE VESSEL ANSWERS!' : 'THE MARSH KEEPS YOU', CFG.W / 2, 290);
  ctx.fillStyle = '#ffffff';
  ctx.font = '18px sans-serif';
  ctx.fillText(
    won
      ? `Signal 100% — the sky-vessel descends on night ${G.weather.night}. You survived.`
      : 'Your light goes out over the mirror water. The skate circles on.',
    CFG.W / 2, 332);
  ctx.fillStyle = '#cfe8ff';
  ctx.font = '16px sans-serif';
  ctx.fillText(`Nights survived: ${G.weather.night} · Signal: ${Math.round(G.player.signal)}%`, CFG.W / 2, 372);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Press R to play again', CFG.W / 2, 420);
  ctx.restore();
}
