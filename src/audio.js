// Web Audio API synthesizer for authentic 2004 N-Gage QD tactile key clicks & back-speaker tones.
// §4: D-pad is duller. OK is cleaner. Number keys are tighter and slightly higher.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  _click(freq, duration, gainPeak, type = 'triangle') {
    const ctx = this._ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(80, freq * 0.45), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.005);
  }

  _tone(freq, startOffset, duration, gainPeak, type = 'square') {
    const ctx = this._ensure();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    // Small back-speaker bandpass character
    filter.type = 'bandpass';
    filter.frequency.value = Math.min(2600, Math.max(700, freq * 1.1));
    filter.Q.value = 1.1;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.006);
    gain.gain.setValueAtTime(gainPeak, Math.max(now + 0.006, now + duration - 0.012));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  playKey(family) {
    if (family === 'dpad') this._click(240, 0.026, 0.08, 'triangle');
    else if (family === 'ok') this._click(680, 0.022, 0.075, 'triangle');
    else if (family === 'menu') this._click(560, 0.024, 0.07, 'sine');
    else if (family === 'soft') this._click(820, 0.018, 0.06, 'triangle');
    else this._click(1040, 0.016, 0.055, 'triangle');
  }

  playConfirm() {
    this._tone(880, 0, 0.045, 0.04);
    this._tone(1174, 0.048, 0.055, 0.035);
  }

  playBack() {
    this._tone(587, 0, 0.045, 0.035);
  }

  playDisabled() {
    this._tone(220, 0, 0.07, 0.04, 'sawtooth');
  }

  playEat() {
    this._tone(660, 0, 0.04, 0.04);
    this._tone(990, 0.04, 0.055, 0.04);
  }

  playGameOver() {
    this._tone(330, 0, 0.09, 0.045);
    this._tone(262, 0.095, 0.11, 0.045);
    this._tone(196, 0.21, 0.18, 0.04);
  }

  playWin() {
    this._tone(523, 0, 0.07, 0.04);
    this._tone(659, 0.075, 0.07, 0.04);
    this._tone(784, 0.15, 0.07, 0.04);
    this._tone(1046, 0.225, 0.18, 0.045);
  }
}
