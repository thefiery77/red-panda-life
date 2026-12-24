/**
 * Gentle procedural Web Audio synthesizer for cozy interactions (purrs, chimes, kisses, ornaments).
 * Zero external audio files required; unlocks gracefully on first user gesture.
 */
export class CozyAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) this.stopRain();
    else if (this._rainWanted) this.startRain();
  }

  startRain() {
    this._rainWanted = true;
    if (this.muted || this._rainNode) return;
    const ctx = this._ensure();
    if (!ctx) return;
    // Soft filtered noise for cozy light rain ambiance
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.4;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1150;

    const gain = ctx.createGain();
    gain.gain.value = 0.025;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    this._rainNode = { noise, gain };
  }

  stopRain() {
    this._rainWanted = false;
    if (!this._rainNode) return;
    try {
      this._rainNode.noise.stop();
    } catch {
      // ignore
    }
    this._rainNode = null;
  }

  _tone(freq, duration = 0.2, type = 'sine', volume = 0.06, delay = 0, slideTo = null) {
    const ctx = this._ensure();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPet() {
    this._tone(420, 0.16, 'triangle', 0.045, 0, 520);
    this._tone(580, 0.22, 'sine', 0.04, 0.06, 660);
  }

  playKiss() {
    this._tone(520, 0.12, 'sine', 0.055, 0, 740);
    this._tone(660, 0.14, 'sine', 0.05, 0.12, 880);
    this._tone(990, 0.24, 'triangle', 0.035, 0.22, 1046);
  }

  playSnack() {
    this._tone(360, 0.1, 'triangle', 0.05, 0, 480);
    this._tone(520, 0.14, 'triangle', 0.045, 0.09, 600);
  }

  playBell() {
    this._tone(1046, 0.45, 'sine', 0.04, 0);
    this._tone(1568, 0.38, 'sine', 0.025, 0.04);
    this._tone(1318, 0.42, 'sine', 0.03, 0.18);
  }

  playClickSoft() {
    this._tone(480, 0.08, 'sine', 0.03, 0, 390);
  }

  playSparkle() {
    const notes = [784, 987, 1175, 1568];
    notes.forEach((f, i) => this._tone(f, 0.25, 'sine', 0.028, i * 0.055));
  }
}
