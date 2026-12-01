// Upweather v2 — deterministic screenshot states: ?shot=cover|day2|night4|storm
// Each shot freezes the game at a fixed time with a staged scene, so the four
// screenshots tell the 5-night arc and every one shows the character, the
// bars, the inventory, something gathered, something built and a threat.
import { CFG } from './config.js';
import { makeSkate, makeEel } from './creatures.js';

// Give the player a staged inventory (gathered) and built items.
function stagePlayer(G, inv, built, signal, hp = 82, hunger = 64) {
  Object.assign(G.player.inv, inv);
  Object.assign(G.player.built, built);
  G.player.signal = signal;
  G.player.hp = hp;
  G.player.hunger = hunger;
}

function stageSkateLunge(G, x, y, warnX, warnY) {
  const s = makeSkate(x, y);
  s.state = 'warn'; s.stateT = 0.4; s.warnX = warnX; s.warnY = warnY;
  G.skates = [s];
  // The dashed warning ripple spreading from the skate.
  G.ripples.push({ x, y, r: 60, alpha: 0.9, dashed: true, warn: true });
  G.banner = { text: 'SKATE LUNGING — DODGE THE RIPPLE!', until: 9999, color: '#ff5a46' };
}

export function applyShot(G, name) {
  G.shot = name;
  G.frozen = true;
  G.t = 12.0; // fixed time: bobbing, aurora and rain are identical every run
  G.phase = 'play';
  G.messages = [];
  G.pickups = [];

  if (name === 'cover') {
    // NIGHT 3, kite-lantern built and LIT in the sky, awning + kettle built,
    // a skate lunging with a clear dashed ripple, vessel light approaching.
    G.weather.phase = 'night'; G.weather.phaseT = 20; G.weather.night = 3;
    G.weather.storm = false;
    G.player.x = 560; G.player.y = 520;
    stagePlayer(G, { reed: 3, shell: 2, pearl: 1, seed: 4, meal: 1 },
      { lantern: true, awning: true, kettle: true }, 55);
    stageSkateLunge(G, 830, 560, 640, 540);
    G.eels = [];
  } else if (name === 'day2') {
    // DAY 2, gathering with a visible "+1" pickup text, a skate patrolling
    // in daylight — the day shot carries a threat too. The awning is already
    // built (shelter first), so this shot shows something built as well.
    G.weather.phase = 'day'; G.weather.phaseT = 25; G.weather.night = 2;
    G.weather.storm = false;
    G.player.x = 470; G.player.y = 480;
    stagePlayer(G, { reed: 1, shell: 1, pearl: 0, seed: 1, meal: 0 },
      { lantern: false, awning: true, kettle: false }, 0);
    G.pickups.push({ text: '+1 ribbon reed', x: 500, y: 440, life: 1 });
    const s = makeSkate(900, 480);
    s.tx = 700; s.ty = 520;
    G.skates = [s];
    G.eels = [];
  } else if (name === 'night4') {
    // NIGHT 4, cooking at the glass kettle: steam, awning overhead,
    // signal high, a skate circling the lantern's light.
    G.weather.phase = 'night'; G.weather.phaseT = 30; G.weather.night = 4;
    G.weather.storm = false;
    G.player.x = 960; G.player.y = 540;
    stagePlayer(G, { reed: 1, shell: 1, pearl: 0, seed: 3, meal: 1 },
      { lantern: true, awning: true, kettle: true }, 78, 74, 41);
    G.messages.push({ text: 'Cooked a warm seed meal. (+34 hunger when eaten)', until: 9999 });
    const s = makeSkate(760, 620);
    s.tx = 900; s.ty = 600;
    G.skates = [s];
    G.eels = [];
  } else if (name === 'storm') {
    // STORM: rain rising fast, lantern light, a SECOND threat — the storm
    // eel hunting while pearls bloom on the mirror.
    G.weather.phase = 'night'; G.weather.phaseT = 10; G.weather.night = 5;
    G.weather.storm = true; G.weather.stormT = 6;
    G.player.x = 430; G.player.y = 540;
    stagePlayer(G, { reed: 4, shell: 3, pearl: 2, seed: 2, meal: 2 },
      { lantern: true, awning: true, kettle: true }, 92, 68, 52);
    const s = makeSkate(950, 430);
    s.tx = 800; s.ty = 500;
    G.skates = [s];
    const e = makeEel(700, 600);
    e.state = 'warn'; e.stateT = 0.3; e.warnX = 470; e.warnY = 550;
    G.eels = [e];
    G.ripples.push({ x: 700, y: 600, r: 46, alpha: 0.85, dashed: true, warn: true });
    G.banner = { text: 'STORM EEL HUNTING — DODGE THE RIPPLE!', until: 9999, color: '#b48cff' };
  }
}
