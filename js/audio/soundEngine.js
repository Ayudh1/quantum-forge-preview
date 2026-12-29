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
    this.playTone(460, { duration: 0.07, peak: 0.06, endFreq: 540 });
  }

  playQuarkDrop(count) {
    const notes = [293.66, 369.99, 440.0];
    const hz = notes[(count - 1) % notes.length];
    this.playTone(hz, { type: 'sine', duration: 0.22, peak: 0.12 });
    this.playTone(hz * 1.5, { type: 'triangle', delay: 0.02, duration: 0.14, peak: 0.04 });
    this.vibrate(12);
  }

  playGluonBind() {
    this.playTone(220, { type: 'triangle', duration: 0.35, peak: 0.12, endFreq: 330 });
    this.playTone(440, { type: 'sine', delay: 0.06, duration: 0.36, peak: 0.1 });
    this.playTone(659.25, { type: 'sine', delay: 0.13, duration: 0.42, peak: 0.1 });
    this.vibrate([16, 30, 18]);
  }

  playElectronBloom(shellCount) {
    const base = shellCount >= 2 ? 587.33 : 493.88;
    this.playTone(base, { type: 'sine', duration: 0.36, peak: 0.1 });
    this.playTone(base * 1.5, { type: 'sine', delay: 0.08, duration: 0.4, peak: 0.07 });
    this.vibrate(15);
  }

  playTunnelFuse() {
    this.playTone(146.83, { type: 'triangle', duration: 0.32, peak: 0.14, endFreq: 293.66 });
    this.playTone(293.66, { type: 'sine', delay: 0.12, duration: 0.38, peak: 0.11 });
    this.playTone(440.0, { type: 'sine', delay: 0.2, duration: 0.42, peak: 0.11 });
    this.playTone(587.33, { type: 'sine', delay: 0.28, duration: 0.5, peak: 0.1 });
    this.vibrate([22, 35, 28]);
  }

  playDiscovery() {
    [392.0, 493.88, 587.33, 783.99].forEach((hz, idx) => {
      this.playTone(hz, { delay: idx * 0.08, duration: 0.42, peak: 0.1 });
    });
    this.vibrate([14, 30, 22]);
  }

  playSecret() {
    [523.25, 622.25, 783.99, 987.77].forEach((hz, idx) => {
      this.playTone(hz, { type: 'triangle', delay: idx * 0.07, duration: 0.34, peak: 0.08 });
    });
    this.vibrate([14, 24, 14]);
  }

  playCodexPing() {
    this.playTone(783.99, { type: 'sine', delay: 0, duration: 0.28, peak: 0.1 });
    this.playTone(1046.5, { type: 'sine', delay: 0.07, duration: 0.32, peak: 0.1 });
    this.playTone(1567.98, { type: 'sine', delay: 0.14, duration: 0.44, peak: 0.08 });
    this.vibrate([14, 24, 18]);
  }

  playRepelOrWarn() {
    this.playTone(185, { type: 'triangle', duration: 0.12, peak: 0.11, endFreq: 130 });
    this.playTone(150, { type: 'triangle', delay: 0.09, duration: 0.14, peak: 0.09, endFreq: 110 });
    this.vibrate([20, 26, 20]);
  }
}

export const soundEngine = new QuantumSoundEngine();
