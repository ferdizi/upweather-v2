// Upweather v2 — weather and the day-night cycle: day, dusk, night, and
// storms that roll in at random. Storms are "rain rises": the rain falls
// upward faster, pearls bloom faster, hunger drains quicker.
import { CFG } from './config.js';

export function makeWeather() {
  return {
    phase: 'day',       // 'day' | 'dusk' | 'night'
    phaseT: 0,          // seconds inside the current phase
    night: 1,           // 1..5
    storm: false,
    stormT: 0,
    stormIn: 18 + Math.random() * 25, // seconds until the next storm may roll in
    rainSpeed: 1,
  };
}

// Advance the cycle. Returns a short event string when a phase changes.
export function tickWeather(w, dt) {
  w.phaseT += dt;
  const len = w.phase === 'day' ? CFG.DAY_LEN : w.phase === 'dusk' ? CFG.DUSK_LEN : CFG.NIGHT_LEN;
  let event = null;
  if (w.phaseT >= len) {
    w.phaseT = 0;
    if (w.phase === 'day') { w.phase = 'dusk'; event = 'dusk'; }
    else if (w.phase === 'dusk') { w.phase = 'night'; event = 'night'; }
    else {
      w.phase = 'day';
      w.night = Math.min(5, w.night + 1);
      event = 'dawn';
    }
  }
  // Storms roll in at random, more often at night.
  if (!w.storm) {
    w.stormIn -= dt * (w.phase === 'night' ? 1.6 : 1);
    if (w.stormIn <= 0) { w.storm = true; w.stormT = 0; event = 'storm'; }
  } else {
    w.stormT += dt;
    if (w.stormT >= CFG.STORM_LEN) {
      w.storm = false;
      w.stormIn = 20 + Math.random() * 30;
      event = 'calm';
    }
  }
  w.rainSpeed = w.storm ? 2.6 : w.phase === 'night' ? 1.4 : 1;
  return event;
}

// 0 = high noon, 1 = deep night. Drives sky colour, stars and light.
export function darkness(w) {
  if (w.phase === 'day') return 0.12 + 0.1 * Math.sin((w.phaseT / CFG.DAY_LEN) * Math.PI);
  if (w.phase === 'dusk') return 0.2 + 0.5 * (w.phaseT / CFG.DUSK_LEN);
  return w.storm ? 0.95 : 0.85;
}

export function phaseLabel(w) {
  if (w.storm) return 'STORM';
  if (w.phase === 'day') return 'DAY';
  if (w.phase === 'dusk') return 'DUSK';
  return 'NIGHT';
}
