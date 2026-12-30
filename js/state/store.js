import { MISSIONS, getDailyPuzzleForDate, getUtcDateKey } from '../data/physicsData.js';

const STORAGE_KEY = 'qf_progress_v3';
const LEGACY_KEY = 'qf_progress_v2';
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
    lastElectronAt: 0,
    nucleusFused: false,
    fusedAt: 0,
    usedTripleAlpha: false,
    selectedColor: 'R',
    forgedFlash: null,
  };
}

class ForgeStore {
  constructor() {
    const saved =
      loadJson(STORAGE_KEY, null) ||
      loadJson(LEGACY_KEY, {
        discovered: [],
        bonusElements: [],
        bestAccuracy: 0,
        completions: 0,
      });

    this.state = {
      screen: 'home', // home | play | report | realm
      activeRealmId: 'tunnel', // tunnel | polarize | slit | laser | grip | chill | decay
      activeRealmStage: 0,
      realmProgress: saved.realmProgress && typeof saved.realmProgress === 'object' ? saved.realmProgress : {},
      playMode: 'guided', // guided | sandbox | daily
      sandboxTab: 'quark', // quark | atom
      batchStep: 1, // 1 | 5 | 10
      ejectMode: false, // true => tapping removes particles (-1)
      activeBrick: 'heliumBlock', // selected Stellar Nucleus Brick in Sandbox
      hintEnabled: false, // opt-in ? Hint toggle for non-onboarding quests
      missionUsedHint: false,
      missionMistakes: 0,
      pinnedBountyZ: saved.pinnedBountyZ || null,
      muted: Boolean(loadJson(STORAGE_MUTE, false)),
      discovered: Array.isArray(saved.discovered) ? saved.discovered : [],
      bonusElements: Array.isArray(saved.bonusElements) ? saved.bonusElements : [],
      starForged: Array.isArray(saved.starForged) ? saved.starForged : [],
      activeDates: Array.isArray(saved.activeDates) ? saved.activeDates : [],
      dailyResults: saved.dailyResults && typeof saved.dailyResults === 'object' ? saved.dailyResults : {},
      dailyDateKey: getUtcDateKey(0),
      dailyAttempts: [], // [{ z, name, symbol, verdict: 'high'|'low'|'exact', shellMatch: boolean }]
      dailyStartedAt: 0,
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
      bonusElements: this.state.bonusElements,
      starForged: this.state.starForged,
      activeDates: this.state.activeDates,
      dailyResults: this.state.dailyResults,
      pinnedBountyZ: this.state.pinnedBountyZ,
      realmProgress: this.state.realmProgress,
      bestAccuracy: this.state.bestAccuracy,
      completions: this.state.completions,
    });
  }

  recordActiveToday() {
    const today = getUtcDateKey(0);
    if (this.state.activeDates.includes(today)) return;
    this.state = {
      ...this.state,
      activeDates: [...this.state.activeDates, today],
    };
    this.persistProgress();
  }

  getWeeklyOrbitStats() {
    const dates = new Set(this.state.activeDates || []);
    let weekDays = 0;
    for (let i = 0; i < 7; i += 1) {
      if (dates.has(getUtcDateKey(-i))) weekDays += 1;
    }
    return {
      weekDays,
      weekGoal: 3,
      totalLabDays: dates.size,
    };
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

  toggleHint() {
    const next = !this.state.hintEnabled;
    this.state = {
      ...this.state,
      hintEnabled: next,
      missionUsedHint: this.state.missionUsedHint || next,
    };
    this.emit();
    return next;
  }

  setBatchStep(step) {
    this.state = { ...this.state, batchStep: step, ejectMode: false };
    this.emit();
  }

  toggleEjectMode() {
    this.state = { ...this.state, ejectMode: !this.state.ejectMode };
    this.emit();
  }

  setActiveBrick(brickKind) {
    this.state = { ...this.state, activeBrick: brickKind };
    this.emit();
  }

  setPinnedBounty(z) {
    this.state = { ...this.state, pinnedBountyZ: z || null };
    this.persistProgress();
    this.emit();
  }

  startLevel(levelNum = 1) {
    const startIdx = levelNum === 2 ? MISSIONS.findIndex((m) => m.level === 2) : 0;
    this.state = {
      ...this.state,
      screen: 'play',
      playMode: 'guided',
      batchStep: 1,
      ejectMode: false,
      hintEnabled: false,
      missionUsedHint: false,
      missionMistakes: 0,
      missionIndex: startIdx >= 0 ? startIdx : 0,
      mistakes: 0,
      chamber: createFreshChamber(),
    };
    this.emit();
  }

  startGuidedRun() {
    this.startLevel(1);
  }

  startSandbox(tab = 'atom', bountyZ = undefined) {
    this.state = {
      ...this.state,
      screen: 'play',
      playMode: 'sandbox',
      sandboxTab: tab,
      batchStep: 1,
      ejectMode: false,
      hintEnabled: false,
      pinnedBountyZ: bountyZ !== undefined ? bountyZ : this.state.pinnedBountyZ,
      chamber: createFreshChamber(),
    };
    if (bountyZ !== undefined) this.persistProgress();
    this.emit();
  }

  startDaily(dateKey = getUtcDateKey(0)) {
    const prev = this.state.dailyResults[dateKey];
    this.state = {
      ...this.state,
      screen: 'play',
      playMode: 'daily',
      dailyDateKey: dateKey,
      dailyAttempts: prev?.attempts ? [...prev.attempts] : [],
      dailyStartedAt: Date.now(),
      batchStep: 1,
      ejectMode: false,
      hintEnabled: false,
      chamber: createFreshChamber(),
    };
    this.emit();
  }

  startRealm(realmId, stageIndex = 0) {
    this.state = {
      ...this.state,
      screen: 'realm',
      activeRealmId: realmId,
      activeRealmStage: stageIndex,
    };
    this.emit();
  }

  recordRealmStageClear(realmId, stageIndex, { bestScore = 0, starForged = false, bossCleared = false } = {}) {
    const prev = this.state.realmProgress?.[realmId] || {
      clearedStages: [],
      bestScore: 0,
      starForged: false,
      bossCleared: false,
    };
    const clearedSet = new Set(Array.isArray(prev.clearedStages) ? prev.clearedStages : []);
    if (stageIndex >= 0) clearedSet.add(stageIndex);
    const updated = {
      clearedStages: [...clearedSet].sort((a, b) => a - b),
      bestScore: Math.max(prev.bestScore || 0, bestScore || 0),
      starForged: Boolean(prev.starForged || starForged),
      bossCleared: Boolean(prev.bossCleared || bossCleared),
    };
    this.state = {
      ...this.state,
      realmProgress: {
        ...(this.state.realmProgress || {}),
        [realmId]: updated,
      },
    };
    if (updated.starForged) {
      this.markStarForged(`realm-${realmId}`);
    }
    this.recordActiveToday();
    this.persistProgress();
    this.emit();
    return updated;
  }

  recordDailyAttempt(attempt, solved = false) {
    const dateKey = this.state.dailyDateKey;
    const puzzle = getDailyPuzzleForDate(dateKey);
    const attempts = [...this.state.dailyAttempts, attempt];
    const finished = solved || attempts.length >= 5;
    const elapsedSec = Math.max(1, Math.round((Date.now() - (this.state.dailyStartedAt || Date.now())) / 1000));

    let nextResults = this.state.dailyResults;
    if (finished) {
      nextResults = {
        ...this.state.dailyResults,
        [dateKey]: {
          puzzleNumber: puzzle.puzzleNumber,
          z: puzzle.z,
          solved,
          tries: attempts.length,
          elapsedSec,
          attempts,
        },
      };
    }

    this.state = {
      ...this.state,
      dailyAttempts: attempts,
      dailyResults: nextResults,
    };
    if (solved) this.recordActiveToday();
    this.persistProgress();
    this.emit();
    return { attempts, finished, solved, elapsedSec };
  }

  setSandboxTab(tab) {
    this.state = {
      ...this.state,
      sandboxTab: tab,
      batchStep: 1,
      ejectMode: false,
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
      ejectMode: false,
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
    this.state = {
      ...this.state,
      mistakes: this.state.mistakes + 1,
      missionMistakes: this.state.missionMistakes + 1,
    };
    this.emit();
  }

  markStarForged(id) {
    if (!id || this.state.starForged.includes(id)) return false;
    this.state = {
      ...this.state,
      starForged: [...this.state.starForged, id],
    };
    this.persistProgress();
    this.emit();
    return true;
  }

  unlockDiscovery(id) {
    if (this.state.discovered.includes(id)) return false;
    this.state = {
      ...this.state,
      discovered: [...this.state.discovered, id],
    };
    this.recordActiveToday();
    this.persistProgress();
    this.emit();
    return true;
  }

  /**
   * Adds newly created Bonus Elements (#3 Li through #118 Og) AND tracks distinct isotopes!
   */
  unlockBonusElement(entry) {
    if (!entry || !entry.id) return { isNewElement: false, isNewIsotope: false };
    const idx = this.state.bonusElements.findIndex((b) => b.id === entry.id);

    if (idx >= 0) {
      const existing = this.state.bonusElements[idx];
      const existingIsos = Array.isArray(existing.isotopes)
        ? existing.isotopes
        : [existing.massSymbol];
      if (existingIsos.includes(entry.massSymbol)) {
        return { isNewElement: false, isNewIsotope: false };
      }
      const updated = {
        ...existing,
        isotopes: [...existingIsos, entry.massSymbol],
      };
      const nextList = [...this.state.bonusElements];
      nextList[idx] = updated;
      this.state = { ...this.state, bonusElements: nextList };
      if (entry.iconicIsotope) this.markStarForged(entry.id);
      this.recordActiveToday();
      this.persistProgress();
      this.emit();
      return { isNewElement: false, isNewIsotope: true };
    }

    const clean = {
      id: entry.id,
      z: entry.z,
      symbol: entry.symbol,
      massSymbol: entry.massSymbol,
      name: entry.name,
      massNumber: entry.massNumber,
      protons: entry.protons,
      neutrons: entry.neutrons,
      electrons: entry.electrons,
      shellsText: entry.shellsText,
      recipe: entry.recipe,
      detail: entry.detail,
      isotopes: [entry.massSymbol],
    };
    const clearPinned = this.state.pinnedBountyZ === entry.z ? null : this.state.pinnedBountyZ;
    this.state = {
      ...this.state,
      pinnedBountyZ: clearPinned,
      bonusElements: [...this.state.bonusElements, clean].sort((a, b) => a.z - b.z),
    };
    if (entry.iconicIsotope) this.markStarForged(entry.id);
    this.recordActiveToday();
    this.persistProgress();
    this.emit();
    return { isNewElement: true, isNewIsotope: true };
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
      hintEnabled: false,
      missionUsedHint: false,
      missionMistakes: 0,
      ejectMode: false,
      chamber: createFreshChamber(),
    };
    this.emit();
    return false;
  }
}

export const store = new ForgeStore();
