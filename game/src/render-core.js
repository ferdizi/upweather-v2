// Upweather v2 — render core: one frame of the game, in order:
// sky, water, HUD, then the title / pause / win / lose screens on top.
import { drawSky } from './render-sky.js';
import { drawWater } from './render-water.js';
import { drawHud } from './render-hud.js';
import { drawTitle, drawPause, drawEnd } from './screens.js';

export function drawFrame(ctx, G) {
  drawSky(ctx, G);
  drawWater(ctx, G);
  drawHud(ctx, G);
  if (G.phase === 'title') drawTitle(ctx, G);
  else if (G.phase === 'paused') drawPause(ctx, G);
  else if (G.phase === 'won' || G.phase === 'lost') drawEnd(ctx, G);
}
