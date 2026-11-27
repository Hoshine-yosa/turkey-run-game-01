// Keyboard + mouse input: one place owns every key and click the game reads.
// Keys are edge-triggered (pressed this frame) or held, so the loop never
// misses a jump when the frame rate dips.
export class InputTracker {
  constructor(canvas) {
    this.keysDown = new Set();
    this.pressed = new Set();
    this.clicked = false;
    this.clickX = 0;
    this.clickY = 0;
    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ShiftLeft', 'ShiftRight'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.keysDown.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keysDown.delete(e.code));
    window.addEventListener('blur', () => { this.keysDown.clear(); this.pressed.clear(); });
    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      this.clicked = true;
      this.clickX = (e.clientX - r.left) * (canvas.width / r.width);
      this.clickY = (e.clientY - r.top) * (canvas.height / r.height);
    });
  }

  // True once for the frame the key went down, then consumed.
  takePressed(code) {
    if (this.pressed.has(code)) { this.pressed.delete(code); return true; }
    return false;
  }
  takeClick() {
    if (!this.clicked) return null;
    this.clicked = false;
    return { x: this.clickX, y: this.clickY };
  }
  held(code) { return this.keysDown.has(code); }
  endFrame() { this.pressed.clear(); this.clicked = false; }

  jumpQueued() { return this.takePressed('Space') || this.takePressed('ArrowUp') || this.takeClick() !== null; }
  dashQueued() { return this.takePressed('ShiftLeft') || this.takePressed('ShiftRight'); }
  hideHeld() { return this.held('ArrowDown') || this.held('KeyS'); }
  startQueued() { return this.takePressed('Enter') || this.takePressed('Space') || this.takeClick() !== null; }
}
