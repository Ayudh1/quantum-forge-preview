import { MISSIONS } from '../data/physicsData.js';

const STORAGE_KEY = 'qf_progress_v2';
const STORAGE_MUTE = 'qf_muted_v1';

function loadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, val) {
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore restricted storage
  }
}

function createFreshChamber() {
  return {
    quarks: [], // { id, kind: 'up'|'down', color: 'R'|'G'|'B', bornAt }
    gluonBound: false,
    protons: 0,
    neutrons: 0,
    electrons: 0,
    lastDropAt: 0,
    nucleusFused: false,
    selectedColor: 'R',
    forgedFlash: null,
  };
}

class ForgeStore {
  constructor() {
    const saved = loadJson(STORAGE_KEY, {
      discovered: [],
      bestAccuracy: 0,
      completions: 0,
    });
    this.state = {
      screen: 'home', // home | play | report
      playMode: 'guided', // guided | sandbox
      sandboxTab: 'quark', // quark | atom
      muted: Boolean(loadJson(STORAGE_MUTE, false)),
      discovered: Array.isArray(saved.discovered) ? saved.discovered : [],
      bestAccuracy: saved.bestAccuracy || 0,
      completions: saved.completions || 0,
      missionIndex: 0,
      mistakes: 0,
      chamber: createFreshChamber(),
    };
    this.listeners = new Set();
  }

  getState() {
    return this.state;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    for (const fn of this.listeners) fn(this.state);
  }

  persistProgress() {
    saveJson(STORAGE_KEY, {
      discovered: this.state.discovered,
      bestAccuracy: this.state.bestAccuracy,
      completions: this.state.completions,
    });
  }

  setScreen(screen) {
    this.state = { ...this.state, screen };
    this.emit();
  }

  toggleMute() {
    const muted = !this.state.muted;
    saveJson(STORAGE_MUTE, muted);
    this.state = { ...this.state, muted };
    this.emit();
    return muted;
  }

  startLevel(levelNum = 1) {
    const startIdx = levelNum === 2 ? MISSIONS.findIndex((m) => m.level === 2) : 0;
    this.state = {
      ...this.state,
      screen: 'play',
      playMode: 'guided',
      missionIndex: startIdx >= 0 ? startIdx : 0,
      mistakes: 0,
      chamber: createFreshChamber(),
    };
    this.emit();
  }

  startGuidedRun() {
    this.startLevel(1);
  }

  startSandbox(tab = 'quark') {
    this.state = {
      ...this.state,
      screen: 'play',
      playMode: 'sandbox',
      sandboxTab: tab,
      chamber: createFreshChamber(),
    };
    this.emit();
  }

  setSandboxTab(tab) {
    this.state = {
      ...this.state,
      sandboxTab: tab,
      chamber: createFreshChamber(),
    };
    this.emit();
  }

  setSelectedColor(color) {
    this.state = {
      ...this.state,
      chamber: { ...this.state.chamber, selectedColor: color },
    };
    this.emit();
  }

  resetChamber() {
    this.state = {
      ...this.state,
      chamber: createFreshChamber(),
    };
    this.emit();
  }

  updateChamber(patch) {
    this.state = {
      ...this.state,
      chamber: { ...this.state.chamber, ...patch },
    };
    this.emit();
  }

  recordMistake() {
    if (this.state.playMode !== 'guided') return;
    this.state = { ...this.state, mistakes: this.state.mistakes + 1 };
    this.emit();
  }

  unlockDiscovery(id) {
    if (this.state.discovered.includes(id)) return false;
    this.state = {
      ...this.state,
      discovered: [...this.state.discovered, id],
    };
    this.persistProgress();
    this.emit();
    return true;
  }

  advanceMission() {
    const nextIndex = this.state.missionIndex + 1;
    if (nextIndex >= MISSIONS.length) {
      const accuracy = Math.max(20, Math.round((20 / (20 + this.state.mistakes)) * 100));
      this.state = {
        ...this.state,
        screen: 'report',
        bestAccuracy: Math.max(this.state.bestAccuracy, accuracy),
        completions: this.state.completions + 1,
      };
      this.persistProgress();
      this.emit();
      return true;
    }

    this.state = {
      ...this.state,
      missionIndex: nextIndex,
      chamber: createFreshChamber(),
    };
    this.emit();
    return false;
  }
}

export const store = new ForgeStore();
