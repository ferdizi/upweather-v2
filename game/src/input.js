// Upweather v2 — keyboard input: movement keys, action keys, pause and mute.
// Tracks held keys and single-press events so the game loop reads clean input.
export class Input {
  constructor() {
    this.held = new Set();
    this.pressed = new Set(); // consumed by the game each frame
    this.anyKey = false;
    window.addEventListener('keydown', (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (!e.repeat) this.pressed.add(k);
      this.held.add(k);
      this.anyKey = true;
    });
    window.addEventListener('keyup', (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      this.held.delete(k);
    });
    window.addEventListener('blur', () => this.held.clear());
  }

  // Movement vector from WASD / arrows, normalised.
  moveVector() {
    let x = 0, y = 0;
    if (this.held.has('a') || this.held.has('ArrowLeft')) x -= 1;
    if (this.held.has('d') || this.held.has('ArrowRight')) x += 1;
    if (this.held.has('w') || this.held.has('ArrowUp')) y -= 1;
    if (this.held.has('s') || this.held.has('ArrowDown')) y += 1;
    if (x !== 0 && y !== 0) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
    return { x, y };
  }

  // True once for a key pressed since the last frame; consumes it.
  wasPressed(key) {
    if (this.pressed.has(key)) { this.pressed.delete(key); return true; }
    return false;
  }

  endFrame() { this.pressed.clear(); }
}
