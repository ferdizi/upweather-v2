// Upweather v2 — tiny procedural sound: no audio files, every blip is
// synthesised with WebAudio so the game ships zero assets and zero network.
export class AudioBox {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { /* no audio */ }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() { this.muted = !this.muted; return this.muted; }

  // One soft sine blip: freq in Hz, dur in seconds, gain 0..1.
  blip(freq, dur = 0.12, gain = 0.08, type = 'sine') {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq * 0.6), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  pickup() { this.blip(660, 0.1, 0.07); setTimeout(() => this.blip(880, 0.12, 0.06), 60); }
  craft() { this.blip(330, 0.14, 0.08, 'triangle'); setTimeout(() => this.blip(495, 0.16, 0.07, 'triangle'), 90); }
  cook() { this.blip(520, 0.1, 0.06, 'triangle'); setTimeout(() => this.blip(780, 0.14, 0.05, 'triangle'), 110); }
  eat() { this.blip(440, 0.08, 0.07); setTimeout(() => this.blip(392, 0.1, 0.06), 80); }
  hurt() { this.blip(140, 0.25, 0.12, 'sawtooth'); }
  warn() { this.blip(196, 0.2, 0.09, 'square'); setTimeout(() => this.blip(185, 0.2, 0.08, 'square'), 160); }
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.blip(f, 0.3, 0.07), i * 130)); }
}
