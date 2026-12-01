// Upweather v2 — the marsh world: ribbon reed, cinder-shell, cloud pearl,
// reed seed, lily pads and the mirror reflections that fill the water.
// Resources respawn elsewhere after a delay; pearls bloom faster in storms.
import { CFG } from './config.js';
import { range } from './random.js';

export function makeWorld(rng) {
  const world = { resources: [], pads: [], streaks: [] };
  const kinds = [
    ['reed', CFG.REED_COUNT], ['shell', CFG.SHELL_COUNT],
    ['pearl', CFG.PEARL_COUNT], ['seed', CFG.SEED_COUNT],
  ];
  for (const [kind, n] of kinds) {
    for (let i = 0; i < n; i++) world.resources.push(spawnResource(rng, kind, world.resources));
  }
  for (let i = 0; i < CFG.PAD_COUNT; i++) {
    world.pads.push({
      x: range(rng, 60, CFG.W - 60), y: range(rng, CFG.FLOOR_TOP + 30, CFG.FLOOR_BOTTOM - 20),
      r: range(rng, 14, 30), phase: rng() * Math.PI * 2, hue: rng(),
    });
  }
  // Vertical aurora reflections shimmering on the mirror water.
  for (let i = 0; i < 26; i++) {
    world.streaks.push({
      x: range(rng, 40, CFG.W - 40), y: range(rng, CFG.FLOOR_TOP + 10, CFG.FLOOR_BOTTOM),
      len: range(rng, 30, 90), phase: rng() * Math.PI * 2,
      color: ['#7fe0a8', '#b48cff', '#7fd4ff', '#ffd27f'][i % 4],
    });
  }
  return world;
}

function freeSpot(rng, taken) {
  for (let tries = 0; tries < 40; tries++) {
    const x = range(rng, 60, CFG.W - 60);
    const y = range(rng, CFG.FLOOR_TOP + 24, CFG.FLOOR_BOTTOM - 16);
    if (taken.every((r) => Math.hypot(r.x - x, r.y - y) > 46)) return { x, y };
  }
  return { x: range(rng, 60, CFG.W - 60), y: range(rng, CFG.FLOOR_TOP + 24, CFG.FLOOR_BOTTOM - 16) };
}

export function spawnResource(rng, kind, taken) {
  const spot = freeSpot(rng, taken || []);
  return { kind, x: spot.x, y: spot.y, bob: rng() * Math.PI * 2, respawn: 0, taken: false };
}

// Nearest gatherable resource within reach of the player.
export function nearestResource(world, x, y, reach = 46) {
  let best = null, bestD = reach;
  for (const r of world.resources) {
    if (r.taken) continue;
    const d = Math.hypot(r.x - x, r.y - y);
    if (d < bestD) { bestD = d; best = r; }
  }
  return best;
}

// Respawn timers tick down; pearls bloom back faster while it storms.
export function tickWorld(world, rng, dt, storm) {
  for (const r of world.resources) {
    if (!r.taken) continue;
    const rate = (r.kind === 'pearl' && storm) ? CFG.PEARL_BLOOM_STORM_S : CFG.RESPAWN_S;
    r.respawn -= dt * (CFG.RESPAWN_S / rate);
    if (r.respawn <= 0) {
      const spot = freeSpot(rng, world.resources);
      r.x = spot.x; r.y = spot.y; r.taken = false; r.respawn = 0;
    }
  }
}
