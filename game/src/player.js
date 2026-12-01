// Upweather v2 — the player: wading the marsh, gathering, crafting,
// cooking and eating. One reed seed feeds you OR shelters you — choose.
import { CFG, costText } from './config.js';
import { nearestResource } from './world.js';

export function makePlayer() {
  return {
    x: CFG.W / 2, y: 560, dir: 1, moving: false,
    hp: CFG.HEALTH_MAX, hunger: CFG.HUNGER_MAX,
    inv: { reed: 0, shell: 0, pearl: 0, seed: 0, meal: 0 },
    built: { lantern: false, awning: false, kettle: false },
    signal: 0,
    flash: 0, // red hurt flash timer
  };
}

function has(inv, cost) {
  return Object.entries(cost).every(([k, v]) => inv[k] >= v);
}
function spend(inv, cost) {
  for (const [k, v] of Object.entries(cost)) inv[k] -= v;
}

// Try to craft one of the three buildables. Returns a message for the HUD.
export function tryCraft(p, key) {
  const recipe = CFG.RECIPES[key];
  if (!recipe) return null;
  if (p.built[key]) return `${recipe.name} already built.`;
  if (!has(p.inv, recipe.cost)) return `Need ${costText(recipe.cost)} for ${recipe.name}.`;
  spend(p.inv, recipe.cost);
  p.built[key] = true;
  return key === 'lantern'
    ? 'Kite-lantern built — it climbs the sky and starts signalling!'
    : `${recipe.name} built.`;
}

// Cook one seed into a meal (needs the glass kettle).
export function tryCook(p) {
  if (!p.built.kettle) return 'Build the glass kettle first (key 3).';
  if (p.inv.seed < 1) return 'No reed seed to cook.';
  p.inv.seed -= 1;
  p.inv.meal += 1;
  return 'Cooked a warm seed meal. (+34 hunger when eaten)';
}

// Eat a meal, or a raw seed if no meal is left.
export function tryEat(p) {
  if (p.inv.meal > 0) {
    p.inv.meal -= 1;
    p.hunger = Math.min(CFG.HUNGER_MAX, p.hunger + CFG.EAT_MEAL);
    return 'Ate a warm meal. Hunger restored.';
  }
  if (p.inv.seed > 0) {
    p.inv.seed -= 1;
    p.hunger = Math.min(CFG.HUNGER_MAX, p.hunger + CFG.EAT_SEED_RAW);
    return 'Ate a raw reed seed. (+12 — a meal would be better)';
  }
  return 'Nothing to eat. Gather reed seed (E).';
}

// Gather the nearest resource. Returns the pickup text or null.
export function tryGather(p, world) {
  const r = nearestResource(world, p.x, p.y);
  if (!r) return null;
  r.taken = true;
  r.respawn = CFG.RESPAWN_S;
  p.inv[r.kind] += 1;
  const label = { reed: 'ribbon reed', shell: 'cinder-shell', pearl: 'cloud pearl', seed: 'reed seed' }[r.kind];
  return { text: `+1 ${label}`, x: r.x, y: r.y - 18 };
}

// Move, drain hunger, charge the signal. Returns an event string or null.
export function tickPlayer(p, input, dt, weather) {
  const v = input.moveVector();
  p.moving = v.x !== 0 || v.y !== 0;
  if (v.x !== 0) p.dir = v.x > 0 ? 1 : -1;
  p.x = Math.min(CFG.WALL_R, Math.max(CFG.WALL_L, p.x + v.x * CFG.PLAYER_SPEED * dt));
  p.y = Math.min(CFG.FLOOR_BOTTOM, Math.max(CFG.FLOOR_TOP, p.y + v.y * CFG.PLAYER_SPEED * dt));
  p.flash = Math.max(0, p.flash - dt);

  // Hunger drains with the weather; the awning slows it at night.
  let drain = CFG.HUNGER_DRAIN_DAY;
  if (weather.phase === 'night') {
    drain = p.built.awning ? CFG.AWNING_NIGHT_DRAIN : CFG.HUNGER_DRAIN_NIGHT;
  }
  if (weather.storm) drain = CFG.HUNGER_DRAIN_STORM;
  p.hunger = Math.max(0, p.hunger - drain * dt);
  if (p.hunger <= 0) p.hp = Math.max(0, p.hp - CFG.STARVE_DPS * dt);

  // The lantern charges the vessel signal — the win condition's momentum.
  if (p.built.lantern && p.signal < 100) {
    const rate = weather.night === 5 && weather.phase === 'night'
      ? CFG.SIGNAL_NIGHT5
      : weather.phase === 'night' ? CFG.SIGNAL_NIGHT : CFG.SIGNAL_DAY;
    p.signal = Math.min(100, p.signal + rate * dt);
    if (p.signal >= 100) return 'signalled';
  }
  if (p.hp <= 0) return 'died';
  return null;
}
