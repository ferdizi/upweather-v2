// Upweather v2 — main loop: wire input, audio, world, weather, creatures
// and the player together; one fixed frame of logic, then one draw.
// ?shot=cover|day2|night4|storm&seed=N renders a frozen staged scene.
import { CFG } from './config.js';
import { mulberry32 } from './random.js';
import { Input } from './input.js';
import { AudioBox } from './audio.js';
import { makeWorld, tickWorld } from './world.js';
import { makeWeather, tickWeather } from './weather.js';
import { makeSkate, makeEel, tickCreature } from './creatures.js';
import { makePlayer, tickPlayer, tryGather, tryCraft, tryCook, tryEat } from './player.js';
import { drawFrame } from './render-core.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '7', 10) || 7;
const rng = mulberry32(seed);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const G = {
  t: 0,
  seed,
  phase: 'title', // title | play | paused | won | lost
  weather: makeWeather(),
  world: makeWorld(rng),
  player: makePlayer(),
  skates: [makeSkate(900, 420)],
  eels: [],
  ripples: [],
  pickups: [],
  messages: [],
  banner: null,
  stars: [],
  shot: null,
  frozen: false,
};
for (let i = 0; i < 90; i++) {
  G.stars.push({ x: (i * 137.5) % CFG.W, y: (i * 61.3) % 220, r: (i % 3) + 1, phase: i * 0.7 });
}

const input = new Input();
const audio = new AudioBox();

if (params.get('shot')) applyShot(G, params.get('shot'));

function say(text) {
  G.messages.push({ text, until: G.t + 4 });
  if (G.messages.length > 3) G.messages.shift();
}

function warnBanner(text, color) {
  G.banner = { text, until: G.t + 2.4, color };
  audio.warn();
}

function spawnRipple(x, y, dashed) {
  G.ripples.push({ x, y, r: 8, alpha: 0.85, dashed: !!dashed, warn: !!dashed });
}

function step(dt) {
  G.t += dt;
  const w = G.weather;
  const p = G.player;

  // Storm eels exist only while it storms.
  if (w.storm && G.eels.length === 0) G.eels.push(makeEel(300 + rng() * 600, 420 + rng() * 180));
  if (!w.storm) G.eels = [];

  const event = tickWeather(w, dt);
  if (event === 'dusk') say('Dusk — the skates grow bold.');
  if (event === 'night') say(`Night ${w.night} — hunger drains faster.`);
  if (event === 'dawn') say(`Dawn of day ${w.night}. You survived the night.`);
  if (event === 'storm') { say('STORM — rain rises! Pearls bloom, hunger bites.'); warnBanner('STORM — RAIN RISES!', '#7fd4ff'); }
  if (event === 'calm') say('The storm passes.');

  tickWorld(G.world, rng, dt, w.storm);

  // Creatures: warn, lunge, hit.
  for (const c of [...G.skates, ...G.eels]) {
    const res = tickCreature(c, dt, G.t, p, p.built.lantern, rng);
    if (res === 'warn') {
      spawnRipple(c.x, c.y, true);
      warnBanner(c.kind === 'eel' ? 'STORM EEL HUNTING — DODGE THE RIPPLE!' : 'SKATE LUNGING — DODGE THE RIPPLE!',
        c.kind === 'eel' ? '#b48cff' : '#ff5a46');
    } else if (res === 'hit') {
      p.hp = Math.max(0, p.hp - (c.kind === 'eel' ? CFG.EEL_HIT : CFG.SKATE_HIT));
      p.flash = 0.5;
      audio.hurt();
      say(c.kind === 'eel' ? `The storm eel bites! -${CFG.EEL_HIT} health.` : `The skate hits! -${CFG.SKATE_HIT} health.`);
    }
  }

  // Ambient ripples from patrol movement, and ripple growth.
  if (Math.random() < dt * 2) {
    const c = G.skates[0];
    if (c) spawnRipple(c.x, c.y, false);
  }
  for (const r of G.ripples) { r.r += dt * (r.warn ? 90 : 40); r.alpha -= dt * 0.45; }
  G.ripples = G.ripples.filter((r) => r.alpha > 0 && r.r < 220);
  for (const f of G.pickups) f.life -= dt * 0.7;
  G.pickups = G.pickups.filter((f) => f.life > 0);
  G.messages = G.messages.filter((m) => m.until > G.t);

  // Player actions.
  if (input.wasPressed('e')) {
    const got = tryGather(p, G.world);
    if (got) { G.pickups.push({ text: got.text, x: got.x, y: got.y, life: 1.6 }); audio.pickup(); }
  }
  if (input.wasPressed('1')) { const m = tryCraft(p, 'lantern'); if (m) { say(m); if (p.built.lantern) audio.craft(); } }
  if (input.wasPressed('2')) { const m = tryCraft(p, 'awning'); if (m) { say(m); if (p.built.awning) audio.craft(); } }
  if (input.wasPressed('3')) { const m = tryCraft(p, 'kettle'); if (m) { say(m); if (p.built.kettle) audio.craft(); } }
  if (input.wasPressed('4')) { const m = tryCook(p); if (m) { say(m); if (p.inv.meal > 0) audio.cook(); } }
  if (input.wasPressed('q')) { const m = tryEat(p); if (m) { say(m); audio.eat(); } }

  const ev = tickPlayer(p, input, dt, w);
  if (ev === 'signalled') { G.phase = 'won'; audio.win(); }
  if (ev === 'died') { G.phase = 'lost'; }
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (input.wasPressed('m')) {
    const muted = audio.toggleMute();
    say(muted ? 'Muted.' : 'Sound on.');
  }
  if (G.phase === 'title' && (input.wasPressed('Enter') || input.wasPressed(' '))) {
    G.phase = 'play'; audio.unlock();
  } else if (G.phase === 'play' && input.wasPressed('p')) {
    G.phase = 'paused';
  } else if (G.phase === 'paused' && input.wasPressed('p')) {
    G.phase = 'play';
  } else if ((G.phase === 'won' || G.phase === 'lost') && input.wasPressed('r')) {
    location.reload();
  }

  if (G.phase === 'play' && !G.frozen) step(dt);
  drawFrame(ctx, G);
  input.endFrame();
  requestAnimationFrame(loop);
}

drawFrame(ctx, G);
requestAnimationFrame(loop);
