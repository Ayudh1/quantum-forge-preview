import { store } from '../state/store.js';

class QuantumSoundEngine {
  constructor() {
    this.ctx = null;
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

  playTap() {
    this.playTone(500, { duration: 0.07, peak: 0.06, endFreq: 600 });
  }

  playQuarkDrop(count) {
    const notes = [329.63, 392.0, 523.25, 587.33, 659.25, 783.99];
    const hz = notes[(Math.max(1, count) - 1) % notes.length];
    this.playTone(hz, { type: 'sine', duration: 0.2, peak: 0.12, endFreq: hz * 1.06 });
    this.playTone(hz * 1.5, { type: 'triangle', delay: 0.02, duration: 0.14, peak: 0.05 });
    this.vibrate(12);
  }

  playGluonBind() {
    this.playTone(261.63, { type: 'triangle', duration: 0.3, peak: 0.12, endFreq: 392.0 });
    this.playTone(523.25, { type: 'sine', delay: 0.06, duration: 0.34, peak: 0.11 });
    this.playTone(783.99, { type: 'sine', delay: 0.12, duration: 0.44, peak: 0.11 });
    this.vibrate([16, 28, 20]);
  }

  playElectronBloom(shellCount) {
    const scale = [440, 493.88, 587.33, 659.25, 783.99, 880];
    const base = scale[(Math.max(1, shellCount) - 1) % scale.length];
    this.playTone(base, { type: 'sine', duration: 0.32, peak: 0.1 });
    this.playTone(base * 1.5, { type: 'sine', delay: 0.06, duration: 0.34, peak: 0.07 });
    this.vibrate(14);
  }

  playTunnelFuse() {
    this.playTone(196.0, { type: 'triangle', duration: 0.3, peak: 0.14, endFreq: 392.0 });
    this.playTone(392.0, { type: 'sine', delay: 0.1, duration: 0.36, peak: 0.11 });
    this.playTone(523.25, { type: 'sine', delay: 0.18, duration: 0.4, peak: 0.11 });
    this.playTone(783.99, { type: 'sine', delay: 0.26, duration: 0.5, peak: 0.1 });
    this.vibrate([20, 32, 26]);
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
}

export const soundEngine = new QuantumSoundEngine();
