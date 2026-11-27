// Tiny synthesized sound bank: every effect is a WebAudio oscillator, so the
// game ships no audio files and stays silent until the player first interacts.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  tone(freq, seconds, type = 'sine', volume = 0.16, slideTo = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  gobble() { // two-note cluck for a jump
    this.tone(520, 0.09, 'square', 0.10, 380);
    setTimeout(() => this.tone(660, 0.08, 'square', 0.09, 500), 70);
  }
  cluck() { this.tone(880, 0.07, 'triangle', 0.14, 1200); }   // corn pickup
  thud() { this.tone(140, 0.22, 'sawtooth', 0.20, 55); }      // hitting a hazard
  spotted() { // rising alarm when the farmer closes in
    this.tone(300, 0.12, 'sawtooth', 0.12, 620);
    setTimeout(() => this.tone(300, 0.12, 'sawtooth', 0.12, 620), 130);
  }
  fanfare() { // escaped!
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.16), i * 130));
  }
  caughtSting() { [392, 311, 233].forEach((f, i) => setTimeout(() => this.tone(f, 0.25, 'sawtooth', 0.13), i * 160)); }
}
