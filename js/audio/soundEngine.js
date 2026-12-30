import { store } from '../state/store.js';

class QuantumSoundEngine {
  constructor() {
    this.ctx = null;
    this.chargeOsc = null;
    this.chargeGain = null;
  }

  ensureCtx() {
    if (store.getState().muted) return null;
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

  vibrate(pattern) {
    try {
      if (!store.getState().muted && navigator.vibrate) navigator.vibrate(pattern);
    } catch {
      // Ignore
    }
  }

  playTone(freq, { type = 'sine', delay = 0, duration = 0.24, peak = 0.12, endFreq = null } = {}) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  playNoiseBurst(duration = 0.18, peak = 0.11, centerHz = 700) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = centerHz;
    filter.Q.value = 1.1;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(peak, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  startFuseCharge(durationSec = 0.9) {
    this.stopFuseCharge();
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const dur = Math.max(0.5, Math.min(3.2, durationSec));
    osc.frequency.setValueAtTime(125, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(540, ctx.currentTime + dur);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.095, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    this.chargeOsc = osc;
    this.chargeGain = gain;
  }

  stopFuseCharge() {
    if (this.chargeOsc && this.chargeGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.chargeGain.gain.cancelScheduledValues(now);
        this.chargeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        this.chargeOsc.stop(now + 0.06);
      } catch {
        // Ignore already stopped
      }
    }
    this.chargeOsc = null;
    this.chargeGain = null;
  }

  playTap() {
    this.playTone(500, { duration: 0.07, peak: 0.06, endFreq: 600 });
  }

  playEject() {
    this.playTone(360, { type: 'triangle', duration: 0.09, peak: 0.07, endFreq: 220 });
    this.vibrate(8);
  }

  playGeigerTick() {
    this.playTone(1180, { type: 'square', duration: 0.024, peak: 0.032, endFreq: 760 });
  }

  playQuarkDrop(count) {
    const scale = [329.63, 369.99, 440.0, 493.88, 554.37, 659.25, 739.99, 880.0];
    const hz = scale[(Math.max(1, count) - 1) % scale.length];
    this.playTone(hz, { type: 'sine', duration: 0.2, peak: 0.11, endFreq: hz * 1.05 });
    this.playTone(hz * 1.5, { type: 'triangle', delay: 0.02, duration: 0.14, peak: 0.045 });
    this.vibrate(10);
  }

  playGluonBind() {
    this.playNoiseBurst(0.14, 0.08, 900);
    this.playTone(261.63, { type: 'triangle', duration: 0.3, peak: 0.12, endFreq: 392.0 });
    this.playTone(523.25, { type: 'sine', delay: 0.06, duration: 0.34, peak: 0.11 });
    this.playTone(783.99, { type: 'sine', delay: 0.12, duration: 0.44, peak: 0.11 });
    this.vibrate([16, 26, 20]);
  }

  playElectronBloom(shellCount) {
    // Rising Balatro-style pitch climb across 2-8-8 shells!
    const semitones = Math.min(18, Math.max(0, shellCount - 1));
    const base = 392.0 * Math.pow(2, semitones / 12);
    this.playTone(base, { type: 'sine', duration: 0.28, peak: 0.095 });
    this.playTone(base * 1.5, { type: 'sine', delay: 0.05, duration: 0.3, peak: 0.06 });
    this.vibrate(12);
  }

  playShellSealed(shellNumber) {
    const chords = {
      1: [523.25, 659.25, 783.99],
      2: [587.33, 739.99, 880.0, 1174.66],
      3: [659.25, 830.61, 987.77, 1318.51],
    };
    const notes = chords[shellNumber] || chords[1];
    notes.forEach((hz, idx) => {
      this.playTone(hz, { type: 'sine', delay: idx * 0.045, duration: 0.45, peak: 0.09 });
    });
    this.vibrate([14, 20, 22]);
  }

  playTunnelFuse(isPerfect = false) {
    this.stopFuseCharge();
    this.playNoiseBurst(0.22, isPerfect ? 0.14 : 0.1, isPerfect ? 620 : 480);
    this.playTone(196.0, { type: 'triangle', duration: 0.28, peak: 0.14, endFreq: 392.0 });
    this.playTone(392.0, { type: 'sine', delay: 0.08, duration: 0.34, peak: 0.11 });
    this.playTone(523.25, { type: 'sine', delay: 0.15, duration: 0.4, peak: 0.11 });
    this.playTone(isPerfect ? 1046.5 : 783.99, { type: 'sine', delay: 0.22, duration: 0.5, peak: 0.11 });
    this.vibrate(isPerfect ? [24, 26, 36] : [18, 28, 24]);
  }

  playDiscovery() {
    [392.0, 493.88, 587.33, 783.99].forEach((hz, idx) => {
      this.playTone(hz, { delay: idx * 0.075, duration: 0.42, peak: 0.11 });
    });
    this.vibrate([14, 28, 22]);
  }

  playLevelUp() {
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66];
    notes.forEach((hz, idx) => {
      this.playTone(hz, { type: idx % 2 === 0 ? 'sine' : 'triangle', delay: idx * 0.075, duration: 0.45, peak: 0.11 });
    });
    this.vibrate([18, 28, 18, 28, 32]);
  }

  playSecret() {
    [523.25, 659.25, 783.99, 1046.5].forEach((hz, idx) => {
      this.playTone(hz, { type: 'triangle', delay: idx * 0.07, duration: 0.34, peak: 0.09 });
    });
    this.vibrate([14, 24, 14]);
  }

  playCodexPing() {
    this.playTone(783.99, { type: 'sine', delay: 0, duration: 0.28, peak: 0.1 });
    this.playTone(1046.5, { type: 'sine', delay: 0.07, duration: 0.32, peak: 0.1 });
    this.playTone(1567.98, { type: 'sine', delay: 0.14, duration: 0.46, peak: 0.09 });
    this.vibrate([14, 24, 18]);
  }

  playRepelOrWarn() {
    this.playTone(195, { type: 'triangle', duration: 0.11, peak: 0.11, endFreq: 135 });
    this.playTone(155, { type: 'triangle', delay: 0.09, duration: 0.14, peak: 0.09, endFreq: 115 });
    this.vibrate([18, 24, 18]);
  }

  playPhotonPass(step = 1) {
    const base = 580 + Math.min(8, step) * 70;
    this.playTone(base, { type: 'sine', duration: 0.08, peak: 0.055, endFreq: base * 1.12 });
  }

  playPhotonBlock() {
    this.playTone(180, { type: 'triangle', duration: 0.06, peak: 0.04, endFreq: 110 });
  }

  playLaserCascade(count = 6) {
    this.playNoiseBurst(0.24, 0.12, 1200);
    const steps = Math.min(10, Math.max(4, count));
    for (let i = 0; i < steps; i += 1) {
      const hz = 320 * Math.pow(1.12, i);
      this.playTone(hz, { type: 'sawtooth', delay: i * 0.032, duration: 0.18, peak: 0.055, endFreq: hz * 1.18 });
    }
    this.playTone(1046.5, { type: 'sine', delay: steps * 0.03, duration: 0.45, peak: 0.11 });
    this.vibrate([16, 20, 32]);
  }

  playComboHit(streak = 1) {
    const semi = Math.min(16, Math.max(0, streak - 1));
    const hz = 330 * Math.pow(2, semi / 12);
    this.playTone(hz, { type: 'triangle', duration: 0.12, peak: 0.095, endFreq: hz * 1.08 });
    this.playTone(hz * 1.5, { type: 'sine', delay: 0.025, duration: 0.11, peak: 0.05 });
    this.vibrate(10);
  }

  playGripBurst() {
    this.stopFuseCharge();
    this.playNoiseBurst(0.26, 0.15, 950);
    this.playTone(620, { type: 'sawtooth', duration: 0.22, peak: 0.09, endFreq: 140 });
    this.playTone(220, { type: 'triangle', delay: 0.04, duration: 0.25, peak: 0.1, endFreq: 85 });
    this.vibrate([30, 20, 45]);
  }

  playChillSnap() {
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((hz, idx) => {
      this.playTone(hz, { type: 'sine', delay: idx * 0.045, duration: 0.85, peak: 0.075 });
    });
    this.vibrate([18, 24, 34]);
  }

  playFlickHot() {
    this.playTone(440, { type: 'sine', duration: 0.09, peak: 0.07, endFreq: 760 });
    this.vibrate(8);
  }
}

export const soundEngine = new QuantumSoundEngine();
