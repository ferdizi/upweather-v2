// Upweather v2 — configuration: every tunable number for the game lives here.
// Rain falls UP over a salt-mirror marsh under a cracked aurora. Survive 5 nights.
export const CFG = {
  W: 1280,
  H: 720,
  // The walkable water band: sky above, marsh water below.
  SKY_H: 250,
  FLOOR_TOP: 300,
  FLOOR_BOTTOM: 696,
  WALL_L: 36,
  WALL_R: 1244,

  PLAYER_SPEED: 185,
  PLAYER_RADIUS: 16,

  // Survival clocks (seconds).
  DAY_LEN: 45,
  DUSK_LEN: 10,
  NIGHT_LEN: 45,
  STORM_LEN: 22,
  HUNGER_MAX: 100,
  HEALTH_MAX: 100,
  HUNGER_DRAIN_DAY: 0.55,
  HUNGER_DRAIN_NIGHT: 0.9,
  HUNGER_DRAIN_STORM: 1.35,
  AWNING_NIGHT_DRAIN: 0.45, // awning slows hunger at night
  STARVE_DPS: 2.5,
  SKATE_HIT: 15,
  EEL_HIT: 12,

  // Crafting recipes.
  RECIPES: {
    lantern: { name: 'Kite-lantern', cost: { reed: 2, shell: 1 },
      blurb: 'repels skates, signals the sky-vessel' },
    awning: { name: 'Reed awning', cost: { reed: 2, seed: 3 },
      blurb: 'slows hunger at night' },
    kettle: { name: 'Glass kettle', cost: { shell: 2, pearl: 1 },
      blurb: 'cooks seeds into meals' },
  },
  COOK_COST: { seed: 1 },
  EAT_MEAL: 34,
  EAT_SEED_RAW: 12,

  // Signal: the lantern charges the vessel meter, faster at night.
  SIGNAL_DAY: 0.55,
  SIGNAL_NIGHT: 1.5,
  SIGNAL_NIGHT5: 3.0,

  // Creatures.
  SKATE_SPEED: 70,
  SKATE_LUNGE_SPEED: 330,
  SKATE_WARN_S: 2.0,
  SKATE_RANGE: 230,
  SKATE_REPEL: 270, // lantern keeps skates this far away
  EEL_SPEED: 120,
  EEL_LUNGE_SPEED: 380,
  EEL_WARN_S: 1.0,

  // World density.
  REED_COUNT: 26,
  SHELL_COUNT: 14,
  PEARL_COUNT: 8,
  SEED_COUNT: 16,
  PAD_COUNT: 22,

  RESPAWN_S: 6,
  PEARL_BLOOM_STORM_S: 2.5,
};

// Costs as a short string for the BUILD panel, e.g. "2 reed + 1 shell".
export function costText(cost) {
  return Object.entries(cost).map(([k, v]) => `${v} ${k}`).join(' + ');
}
