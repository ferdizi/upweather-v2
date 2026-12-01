// Upweather v2 — creatures: the mirror skate and the storm eel.
// The skate announces every lunge: dashed ripples spread across the water
// for two seconds before it strikes. The eel hunts only during storms,
// reuses the same warn-then-lunge brain, but is faster and serpentine.
import { CFG } from './config.js';

export function makeSkate(x, y) {
  return {
    kind: 'skate', x, y, angle: 0, state: 'patrol', // patrol | warn | lunge | rest
    stateT: 0, tx: x, ty: y, warnX: x, warnY: y, cool: 0, speed: CFG.SKATE_SPEED,
  };
}

export function makeEel(x, y) {
  return {
    kind: 'eel', x, y, angle: 0, state: 'patrol',
    stateT: 0, tx: x, ty: y, warnX: x, warnY: y, cool: 0, speed: CFG.EEL_SPEED,
  };
}

// One creature's brain. Returns 'warn' the moment it starts announcing a lunge,
// 'hit' when its lunge reaches the player, else null.
export function tickCreature(c, dt, t, player, lanternBuilt, rng) {
  const isEel = c.kind === 'eel';
  const warnS = isEel ? CFG.EEL_WARN_S : CFG.SKATE_WARN_S;
  const lungeSpeed = isEel ? CFG.EEL_LUNGE_SPEED : CFG.SKATE_LUNGE_SPEED;
  const range = isEel ? 260 : CFG.SKATE_RANGE;
  c.stateT += dt;
  c.cool = Math.max(0, c.cool - dt);
  const dPlayer = Math.hypot(player.x - c.x, player.y - c.y);
  const repelled = lanternBuilt && !isEel && dPlayer < CFG.SKATE_REPEL;

  if (c.state === 'patrol') {
    // Drift toward the current waypoint; pick a new one on arrival.
    const d = Math.hypot(c.tx - c.x, c.ty - c.y);
    if (d < 24) {
      c.tx = 80 + rng() * (CFG.W - 160);
      c.ty = CFG.FLOOR_TOP + 40 + rng() * (CFG.FLOOR_BOTTOM - CFG.FLOOR_TOP - 80);
    }
    const a = Math.atan2(c.ty - c.y, c.tx - c.x);
    c.x += Math.cos(a) * c.speed * dt;
    c.y += Math.sin(a) * c.speed * dt;
    c.angle = a;
    if (!repelled && c.cool <= 0 && dPlayer < range) {
      c.state = 'warn'; c.stateT = 0;
      c.warnX = player.x; c.warnY = player.y;
      return 'warn';
    }
  } else if (c.state === 'warn') {
    // Frozen in place, ripples spreading — the dodge window.
    if (c.stateT >= warnS) {
      c.state = 'lunge'; c.stateT = 0;
      c.angle = Math.atan2(c.warnY - c.y, c.warnX - c.x);
    }
  } else if (c.state === 'lunge') {
    c.x += Math.cos(c.angle) * lungeSpeed * dt;
    c.y += Math.sin(c.angle) * lungeSpeed * dt;
    if (Math.hypot(player.x - c.x, player.y - c.y) < 34) {
      c.state = 'rest'; c.stateT = 0; c.cool = 4;
      return 'hit';
    }
    if (c.stateT > 0.9) { c.state = 'rest'; c.stateT = 0; c.cool = 3; }
  } else { // rest
    if (c.stateT > 1.2) { c.state = 'patrol'; c.stateT = 0; }
  }
  return null;
}
