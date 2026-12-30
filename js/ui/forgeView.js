import {
  CORE_CODEX_IDS,
  DISCOVERY_STYLES,
  LEVEL1_CORE_IDS,
  MISSIONS,
  PARTICLES,
  QCD_COLORS,
  formatChargeThirds,
  getCoreCodexCount,
  getLevel1Count,
} from '../data/physicsData.js';
import { store } from '../state/store.js';
import { soundEngine } from '../audio/soundEngine.js';
import { attachParticleControl } from '../input/touchController.js';
import { mountChamberCanvas } from './chamberCanvas.js';
import {
  openCodexModal,
  openLevelUpModal,
  openPhysicsTooltip,
  renderCodexPillInner,
  renderMuteIcon,
} from './codexModal.js';

function nextUnusedColor(quarks, currentColor) {
  const used = new Set(quarks.map((q) => q.color));
  for (const c of ['R', 'G', 'B']) {
    if (!used.has(c)) return c;
  }
  return currentColor;
}

export function mountForgeView(container) {
  let cleanups = [];
  let drawerCleanups = [];
  let toastTimer = null;
  let winBannerTimer = null;
  let pendingCelebration = null;
  let activeWinBanner = null;
  let displayedCoreCount = getCoreCodexCount(store.getState().discovered);
  let activeFlights = [];
  let chamberFx = null;
  let lastLevelRendered = null;

  container.innerHTML = `
    <div class="view-screen forge-screen" id="forge-screen">
      <header class="forge-hud">
        <div class="hud-left">
          <button type="button" class="icon-btn" id="btn-forge-back" aria-label="Back to level select">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
              <path d="M15 6L9 12L15 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <div class="hud-level-pill" id="hud-level-pill">LVL 1 · Building Blocks</div>
        </div>

        <div class="hud-controls">
          <button type="button" class="codex-pill-btn" id="btn-forge-codex" aria-label="Open Universe Codex"></button>
          <button type="button" class="icon-btn" id="btn-forge-mute" aria-label="Toggle audio">
            ${renderMuteIcon(store.getState().muted)}
          </button>
        </div>
      </header>

      <section class="goal-banner-card" id="goal-banner-card"></section>

      <section class="chamber-arena" id="chamber-arena">
        <div class="coach-strip" id="coach-strip"></div>
        <canvas class="quantum-canvas" id="quantum-canvas"></canvas>
        <div class="win-pop-banner" id="win-pop-banner" aria-live="assertive"></div>
        <div class="chamber-action-wrap" id="chamber-action-wrap"></div>
        <div class="forge-toast" id="forge-toast" role="status" aria-live="polite"></div>
      </section>

      <footer class="particle-drawer" id="particle-drawer"></footer>
    </div>
  `;

  const levelPillEl = container.querySelector('#hud-level-pill');
  const codexBtn = container.querySelector('#btn-forge-codex');
  const muteBtn = container.querySelector('#btn-forge-mute');
  const goalCardEl = container.querySelector('#goal-banner-card');
  const coachStripEl = container.querySelector('#coach-strip');
  const winPopEl = container.querySelector('#win-pop-banner');
  const canvasEl = container.querySelector('#quantum-canvas');
  const actionWrapEl = container.querySelector('#chamber-action-wrap');
  const toastEl = container.querySelector('#forge-toast');
  const drawerEl = container.querySelector('#particle-drawer');

  chamberFx = mountChamberCanvas(canvasEl);
  cleanups.push(() => chamberFx.destroy());

  function clearToast() {
    window.clearTimeout(toastTimer);
    toastEl.classList.remove('is-visible');
  }

  function clearWinBanner() {
    window.clearTimeout(winBannerTimer);
    activeWinBanner = null;
    winPopEl.classList.remove('is-showing');
  }

  function showToast(html, kind = 'ok', duration = 4200) {
    window.clearTimeout(toastTimer);
    toastEl.innerHTML = html;
    toastEl.className = `forge-toast is-visible is-${kind}`;
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, duration);
  }

  function shakeTile(kind) {
    const tile = drawerEl.querySelector(`[data-kind="${kind}"]`);
    if (!tile) return;
    tile.classList.remove('is-shaking');
    void tile.offsetWidth;
    tile.classList.add('is-shaking');
  }

  /**
   * Slow, glowing victory arc into the Codex (~2.15s flight AFTER the 1.5s centerpiece win banner):
   */
  function flyParticleToCodex(discoveryId, symbol, targetCoreCount, isSecret = false) {
    const chamberRect = canvasEl.getBoundingClientRect();
    const targetRect = codexBtn.getBoundingClientRect();
    if (!chamberRect.width || !targetRect.width) {
      displayedCoreCount = targetCoreCount;
      codexBtn.innerHTML = renderCodexPillInner(displayedCoreCount, CORE_CODEX_IDS.length);
      return;
    }

    const style = DISCOVERY_STYLES[discoveryId] || DISCOVERY_STYLES.proton;
    const startX = chamberRect.left + chamberRect.width / 2;
    const startY = chamberRect.top + chamberRect.height / 2;
    const endX = targetRect.left + targetRect.width / 2;
    const endY = targetRect.top + targetRect.height / 2;
    const ctrlX = Math.max(36, startX - 96);
    const ctrlY = Math.min(startY, endY) + (startY - endY) * 0.25;

    const orb = document.createElement('div');
    orb.className = 'codex-flight-orb';
    orb.textContent = symbol;
    orb.style.background = style.bg;
    orb.style.left = `${startX}px`;
    orb.style.top = `${startY}px`;
    document.body.appendChild(orb);

    const tag = document.createElement('div');
    tag.className = 'codex-flight-tag';
    tag.textContent = isSecret ? '★ BONUS TROPHY!' : '+1 CODEX SLOT!';
    tag.style.left = `${startX}px`;
    tag.style.top = `${startY - 52}px`;
    document.body.appendChild(tag);

    const holdMs = 580;
    const travelMs = 1520;
    const totalMs = holdMs + travelMs;
    const startedAt = performance.now();
    let sparkCount = 0;
    let rafHandle = 0;
    let canceled = false;

    const cleanup = () => {
      canceled = true;
      window.cancelAnimationFrame(rafHandle);
      orb.remove();
      tag.remove();
    };
    activeFlights.push(cleanup);

    function spawnSpark(x, y) {
      const sp = document.createElement('span');
      sp.className = 'codex-flight-spark';
      sp.style.left = `${x + (Math.random() - 0.5) * 14}px`;
      sp.style.top = `${y + (Math.random() - 0.5) * 14}px`;
      sp.style.background = style.spark;
      sp.style.boxShadow = `0 0 12px ${style.spark}`;
      document.body.appendChild(sp);
      window.setTimeout(() => sp.remove(), 760);
    }

    function step(now) {
      if (canceled) return;
      const elapsed = now - startedAt;

      if (elapsed < holdMs) {
        const p = elapsed / holdMs;
        const popScale = p < 0.4 ? 0.5 + (p / 0.4) * 0.8 : 1.3 - ((p - 0.4) / 0.6) * 0.1;
        orb.style.left = `${startX}px`;
        orb.style.top = `${startY - Math.sin(p * Math.PI) * 10}px`;
        orb.style.transform = `translate(-50%, -50%) scale(${popScale.toFixed(3)})`;
        tag.style.top = `${startY - 52 - p * 12}px`;
        tag.style.opacity = '1';
        rafHandle = window.requestAnimationFrame(step);
        return;
      }

      const raw = Math.min(1, (elapsed - holdMs) / travelMs);
      const t = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      const inv = 1 - t;
      const x = inv * inv * startX + 2 * inv * t * ctrlX + t * t * endX;
      const y = inv * inv * startY + 2 * inv * t * ctrlY + t * t * endY;
      const scale = 1.2 - 0.82 * t;

      orb.style.left = `${x}px`;
      orb.style.top = `${y}px`;
      orb.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      orb.style.opacity = raw > 0.9 ? `${Math.max(0, (1 - raw) * 10)}` : '1';

      tag.style.left = `${x}px`;
      tag.style.top = `${y - 44}px`;
      tag.style.opacity = raw < 0.42 ? `${Math.max(0, 1 - raw / 0.42)}` : '0';

      if (raw > sparkCount / 14 && sparkCount < 14) {
        sparkCount += 1;
        spawnSpark(x, y);
      }

      if (raw < 1) {
        rafHandle = window.requestAnimationFrame(step);
        return;
      }

      orb.remove();
      tag.remove();
      displayedCoreCount = targetCoreCount;
      codexBtn.innerHTML = renderCodexPillInner(displayedCoreCount, CORE_CODEX_IDS.length);
      codexBtn.classList.remove('is-popping');
      void codexBtn.offsetWidth;
      codexBtn.classList.add('is-popping');
      soundEngine.playCodexPing();
      window.setTimeout(() => codexBtn.classList.remove('is-popping'), 960);
    }

    rafHandle = window.requestAnimationFrame(step);
  }

  function getActiveMode(state) {
    if (state.playMode === 'sandbox') return state.sandboxTab;
    return MISSIONS[state.missionIndex]?.mode || 'quark';
  }

  /**
   * 1.5-second prominent centerpiece Win Banner BEFORE launching into Codex!
   */
  function triggerGuidedCelebration(mission, isNewCodex, isSecret = false, overrideConfig = null) {
    clearToast();
    clearWinBanner();
    chamberFx.triggerConfetti(mission?.id === 'mission-c12' ? 76 : 54);
    chamberFx.triggerWave('', 'rgba(255, 217, 61, ALPHA)');

    const cfg = overrideConfig || {
      id: mission.targetDiscoveryId,
      symbol: mission.targetDiscoveryId === 'proton' ? 'p⁺' : mission.targetDiscoveryId === 'neutron' ? 'n⁰' : mission.targetDiscoveryId === 'hydrogen' ? '¹H' : mission.targetDiscoveryId === 'deuterium' ? '²H' : mission.targetDiscoveryId === 'tritium' ? '³H' : mission.targetDiscoveryId === 'helium' ? '⁴He' : '¹²C',
      bannerKicker: mission.id === 'mission-c12' ? '★ ELEMENT OF LIFE FORGED ★' : mission.level === 1 ? '★ PARTICLE FORGED ★' : '★ ELEMENT FORGED ★',
      bannerTitle: mission.winBannerTitle,
      bannerSub: mission.winBannerSub,
      title: mission.winBannerTitle,
      fact: mission.fact,
      isNewCodex,
      isSecret,
      ctaLabel:
        mission.id === 'mission-neutron'
          ? 'Level Up: Forge Elements! →'
          : mission.id === 'mission-c12'
            ? 'Complete Level 2 & See Trophies →'
            : 'Now Forge Your Next Particle →',
      action: mission.id === 'mission-neutron' ? 'levelup' : 'advance',
    };

    const nextCore = getCoreCodexCount(store.getState().discovered);
    pendingCelebration = cfg;
    activeWinBanner = cfg;

    // Show prominent centerpiece banner right over the chamber!
    winPopEl.innerHTML = `
      <div class="win-pop-card">
        <div class="win-pop-kicker">${cfg.bannerKicker}</div>
        <h2 class="win-pop-title">${cfg.bannerTitle}</h2>
        <p class="win-pop-sub">${cfg.bannerSub}</p>
      </div>
    `;
    winPopEl.classList.add('is-showing');
    renderUI();

    // Hold centerpiece message proudly for 1.5 full seconds BEFORE animating into Codex!
    const holdDurationMs = mission?.id === 'mission-c12' ? 1800 : 1500;
    winBannerTimer = window.setTimeout(() => {
      winPopEl.classList.remove('is-showing');
      activeWinBanner = null;
      flyParticleToCodex(cfg.id, cfg.symbol, nextCore, cfg.isSecret);
    }, holdDurationMs);
  }

  /**
   * Computes beginner-proof interactive coaching copy + which button to spotlight!
   */
  function getBeginnerGuidance(state, mission, mode) {
    const { chamber, playMode } = state;
    if (pendingCelebration) return { text: '', ready: false, targetTile: null, targetColor: null };

    if (playMode === 'sandbox') {
      return {
        badge: 'SANDBOX',
        text:
          mode === 'quark'
            ? 'Mix <strong>Red + Green + Blue</strong> to make White, then tap <strong>Glue</strong>!'
            : 'Build any atom! Try <strong>2p + 1n + 2e</strong> (He-3) or <strong>6p + 8n + 6e</strong> (C-14)!',
        ready: false,
        targetTile: null,
        targetColor: null,
      };
    }

    if (mode === 'quark') {
      const quarks = chamber.quarks;
      const usedColors = new Set(quarks.map((q) => q.color));
      const hasDupColor = usedColors.size < quarks.length;
      const isWhite = quarks.length === 3 && usedColors.size === 3;
      const chargeThirds = quarks.reduce((s, q) => s + PARTICLES[q.kind].chargeThirds, 0);
      const ups = quarks.filter((q) => q.kind === 'up').length;
      const downs = quarks.filter((q) => q.kind === 'down').length;
      const missingColor = ['R', 'G', 'B'].find((c) => !usedColors.has(c)) || null;
      const missingColorName = missingColor ? QCD_COLORS[missingColor].name : '';

      if (hasDupColor) {
        return {
          badge: 'TIP',
          text: 'Two quarks share a color! Tap <strong>Clear</strong> and use 1 Red + 1 Green + 1 Blue for <strong>White</strong>.',
          ready: false,
          targetTile: null,
          targetColor: null,
        };
      }

      if (quarks.length === 3) {
        if (isWhite && chargeThirds === mission.targetChargeThirds) {
          return {
            badge: 'READY!',
            text: `White + Charge ${formatChargeThirds(chargeThirds)} locked! Tap <strong>Glue</strong> to forge your ${mission.particleName}!`,
            ready: true,
            targetTile: 'gluon',
            targetColor: null,
          };
        }
        return {
          badge: 'ALMOST!',
          text: `Charge is ${formatChargeThirds(chargeThirds)}, but ${mission.particleName} needs <strong>${formatChargeThirds(mission.targetChargeThirds)}</strong>. Tap <strong>Clear</strong> and try ${mission.id === 'mission-proton' ? '2 Up + 1 Down' : '1 Up + 2 Down'}!`,
          ready: false,
          targetTile: null,
          targetColor: null,
        };
      }

      // Level 1 Quest 1 (Proton): full interactive hand-holding step-by-step guide!
      if (mission.id === 'mission-proton') {
        const needUp = ups < 2;
        const nextTile = needUp ? 'up' : 'down';
        const nextLabel = needUp ? 'Up Quark (+2/3)' : 'Down Quark (-1/3)';
        const stepNum = quarks.length + 1;
        const colorSelectedMatch = chamber.selectedColor === missingColor;
        return {
          badge: `STEP ${stepNum}/4`,
          text: colorSelectedMatch
            ? `Tap <strong>${nextLabel}</strong> to drop a <strong>${missingColorName}</strong> quark!`
            : `First pick <strong>${missingColorName}</strong> below, then tap <strong>${nextLabel}</strong>!`,
          ready: false,
          targetTile: colorSelectedMatch ? nextTile : null,
          targetColor: colorSelectedMatch ? null : missingColor,
        };
      }

      // Level 1 Quest 2 (Neutron): clear friendly hint without over-spoiling
      const needDown = downs < 2;
      const nextTile = needDown ? 'down' : 'up';
      return {
        badge: `STEP ${quarks.length + 1}/4`,
        text: `Pick <strong>${missingColorName}</strong> and drop <strong>1 Up + 2 Down</strong> to reach Charge <strong>0</strong> + <strong>White</strong>!`,
        ready: false,
        targetTile: chamber.selectedColor === missingColor ? nextTile : null,
        targetColor: chamber.selectedColor === missingColor ? null : missingColor,
      };
    }

    // Level 2: Build Real Elements guidance!
    const pDiff = mission.targetProtons - chamber.protons;
    const nDiff = mission.targetNeutrons - chamber.neutrons;
    const eDiff = mission.targetElectrons - chamber.electrons;

    // Carbon-12 star-fusion Helium Core shortcut guide!
    if (mission.unlockHeliumBlock && (pDiff >= 2 && nDiff >= 2)) {
      const blocksLeft = Math.min(Math.floor(pDiff / 2), Math.floor(nDiff / 2));
      return {
        badge: 'STAR POWER',
        text: `Just like a star! Tap <strong>Helium Core (+2p +2n)</strong> ${blocksLeft === 1 ? '1 more time' : `${blocksLeft} times`} to build Carbon's core!`,
        ready: false,
        targetTile: 'heliumBlock',
        targetColor: null,
      };
    }

    if (pDiff > 0) {
      return {
        badge: 'STEP 1',
        text: `Tap <strong>Proton (+1)</strong> ${pDiff === 1 ? '1 time' : `${pDiff} times`} to build the center of ${mission.particleName}!`,
        ready: false,
        targetTile: 'proton',
        targetColor: null,
      };
    }

    if (nDiff > 0) {
      return {
        badge: mission.targetProtons === 1 ? 'ISOTOPE!' : 'STEP 2',
        text:
          mission.targetProtons === 1
            ? `Same 1 Proton = still Hydrogen! Add <strong>${nDiff} Neutron${nDiff > 1 ? 's' : ''}</strong> to make this heavier isotope.`
            : `Add <strong>${nDiff} Neutron${nDiff > 1 ? 's' : ''}</strong> to help glue the pushing Protons together!`,
        ready: false,
        targetTile: 'neutron',
        targetColor: null,
      };
    }

    if (mission.needsFuse && !chamber.nucleusFused) {
      return {
        badge: 'FUSE IT!',
        text: 'Protons push apart! Tap the glowing <strong>Fuse the Core!</strong> button below to lock them tight!',
        ready: true,
        targetTile: null,
        targetColor: null,
      };
    }

    if (eDiff > 0) {
      const ringNote =
        mission.id === 'mission-c12' && chamber.electrons >= 2
          ? ' (filling the outer ring!)'
          : '';
      return {
        badge: 'BALANCE',
        text: `Core ready! Tap <strong>Electron (-1)</strong> ${eDiff === 1 ? '1 time' : `${eDiff} times`} to balance Charge to <strong>0</strong>${ringNote}!`,
        ready: false,
        targetTile: 'electron',
        targetColor: null,
      };
    }

    return { badge: 'FORGE', text: '', ready: false, targetTile: null, targetColor: null };
  }

  function handleQuarkChamberAction(kind) {
    if (pendingCelebration) return false;
    const state = store.getState();
    const { chamber, playMode, missionIndex } = state;
    const mission = MISSIONS[missionIndex];

    if (kind === 'up' || kind === 'down') {
      if (chamber.quarks.length >= 3) {
        soundEngine.playRepelOrWarn();
        shakeTile(kind);
        showToast('<strong>3 quarks are already in!</strong> Tap <strong>Glue</strong> to bind them, or tap <strong>Clear</strong>.', 'warn', 3200);
        return false;
      }

      const color = chamber.selectedColor;
      const hadColorAlready = chamber.quarks.some((q) => q.color === color);
      const nextQuarks = [
        ...chamber.quarks,
        { id: `q-${Date.now()}-${Math.random()}`, kind, color, bornAt: performance.now() },
      ];
      const autoColor = nextUnusedColor(nextQuarks, color);
      store.updateChamber({ quarks: nextQuarks, selectedColor: autoColor, gluonBound: false });
      soundEngine.playQuarkDrop(nextQuarks.length);

      if (hadColorAlready) {
        showToast(
          `<strong>Duplicate ${QCD_COLORS[color].name}!</strong> Mix 1 Red + 1 Green + 1 Blue to make <strong>White</strong>. Tap Clear to reset.`,
          'warn',
          3600
        );
      } else {
        clearToast();
      }
      return true;
    }

    if (kind === 'gluon') {
      const quarks = chamber.quarks;
      if (quarks.length < 3) {
        soundEngine.playRepelOrWarn();
        shakeTile('gluon');
        store.recordMistake();
        showToast(
          `<strong>Need ${3 - quarks.length} more quark${3 - quarks.length > 1 ? 's' : ''}!</strong> Drop 3 quarks (Red + Green + Blue = White) before adding Glue.`,
          'warn',
          3400
        );
        return false;
      }

      const colors = new Set(quarks.map((q) => q.color));
      if (colors.size < 3) {
        soundEngine.playRepelOrWarn();
        shakeTile('gluon');
        store.recordMistake();
        showToast(
          '<strong>Not White yet!</strong> Glue only sticks when you mix <strong>1 Red + 1 Green + 1 Blue</strong>. Tap Clear and try again!',
          'warn',
          4000
        );
        return false;
      }

      const ups = quarks.filter((q) => q.kind === 'up').length;
      const downs = quarks.filter((q) => q.kind === 'down').length;
      store.updateChamber({ gluonBound: true });
      soundEngine.playGluonBind();

      // Proton: u + u + d (+1)
      if (ups === 2 && downs === 1) {
        const isNew = store.unlockDiscovery('proton');
        if (playMode === 'guided' && mission.id === 'mission-proton') {
          soundEngine.playDiscovery();
          triggerGuidedCelebration(mission, isNew, false);
        } else if (playMode === 'guided') {
          store.recordMistake();
          showToast(
            '<strong>That makes a Proton (+1)!</strong> Right now our goal is a <strong>Neutron (0)</strong>: try 1 Up + 2 Down!',
            'warn',
            4400
          );
          window.setTimeout(() => store.resetChamber(), 1400);
        } else {
          chamberFx.triggerConfetti(42);
          showToast('<strong>You created a Proton (p⁺)!</strong> Charge +1 and pure White!', 'ok', 4200);
          flyParticleToCodex('proton', 'p⁺', getCoreCodexCount(store.getState().discovered), false);
        }
        return true;
      }

      // Neutron: u + d + d (0)
      if (ups === 1 && downs === 2) {
        const isNew = store.unlockDiscovery('neutron');
        if (playMode === 'guided' && mission.id === 'mission-neutron') {
          soundEngine.playDiscovery();
          triggerGuidedCelebration(mission, isNew, false);
        } else if (playMode === 'guided') {
          store.recordMistake();
          showToast(
            '<strong>Nice! That makes a Neutron (0)!</strong> For this first goal, forge a <strong>Proton (+1)</strong> with 2 Up + 1 Down!',
            'warn',
            4400
          );
          window.setTimeout(() => store.resetChamber(), 1400);
        } else {
          chamberFx.triggerConfetti(42);
          showToast('<strong>You created a Neutron (n⁰)!</strong> Charge 0 and pure White!', 'ok', 4200);
          flyParticleToCodex('neutron', 'n⁰', getCoreCodexCount(store.getState().discovered), false);
        }
        return true;
      }

      // Bonus Discovery: Triple-Up (Delta++)
      if (ups === 3) {
        const isNew = store.unlockDiscovery('delta-pp');
        soundEngine.playSecret();
        chamberFx.triggerConfetti(48);
        if (playMode === 'guided') {
          triggerGuidedCelebration(mission, isNew, true, {
            id: 'delta-pp',
            symbol: 'Δ⁺⁺',
            bannerKicker: '★ BONUS DISCOVERY! ★',
            bannerTitle: 'Triple-Up Particle Found!',
            bannerSub: '3 Up Quarks = Charge +2 (Bonus Codex Trophy!)',
            title: 'Bonus Trophy: Triple-Up (Δ⁺⁺)!',
            fact: 'Three Up quarks pack a rare +2 charge! Logged as a Bonus Trophy in your Codex. Now try forging your main goal!',
            isNewCodex: isNew,
            isSecret: true,
            ctaLabel: `Back to Goal: ${mission.goalTitle} →`,
            action: 'reset',
          });
        } else {
          showToast('<strong>Bonus Discovery: Triple-Up (Δ⁺⁺)!</strong> Logged in your Codex!', 'secret', 4600);
          flyParticleToCodex('delta-pp', 'Δ⁺⁺', getCoreCodexCount(store.getState().discovered), true);
        }
        return true;
      }

      // Bonus Discovery: Triple-Down (Delta-)
      if (downs === 3) {
        const isNew = store.unlockDiscovery('delta-m');
        soundEngine.playSecret();
        chamberFx.triggerConfetti(48);
        if (playMode === 'guided') {
          triggerGuidedCelebration(mission, isNew, true, {
            id: 'delta-m',
            symbol: 'Δ⁻',
            bannerKicker: '★ BONUS DISCOVERY! ★',
            bannerTitle: 'Triple-Down Particle Found!',
            bannerSub: '3 Down Quarks = Charge -1 (Bonus Codex Trophy!)',
            title: 'Bonus Trophy: Triple-Down (Δ⁻)!',
            fact: 'Three Down quarks briefly form a rare -1 particle! Logged as a Bonus Trophy in your Codex. Now back to your main goal!',
            isNewCodex: isNew,
            isSecret: true,
            ctaLabel: `Back to Goal: ${mission.goalTitle} →`,
            action: 'reset',
          });
        } else {
          showToast('<strong>Bonus Discovery: Triple-Down (Δ⁻)!</strong> Logged in your Codex!', 'secret', 4600);
          flyParticleToCodex('delta-m', 'Δ⁻', getCoreCodexCount(store.getState().discovered), true);
        }
        return true;
      }
    }
    return false;
  }

  function checkAtomDiscovery(nextProtons, nextNeutrons, nextElectrons, isFused) {
    const state = store.getState();
    const { playMode, missionIndex } = state;
    const mission = MISSIONS[missionIndex];

    // Guided Mission completion check!
    if (playMode === 'guided' && mission.mode === 'atom') {
      const coreReady =
        nextProtons === mission.targetProtons &&
        nextNeutrons === mission.targetNeutrons &&
        (!mission.needsFuse || isFused);
      if (coreReady && nextElectrons === mission.targetElectrons) {
        const isNew = store.unlockDiscovery(mission.targetDiscoveryId);
        soundEngine.playDiscovery();
        triggerGuidedCelebration(mission, isNew, false);
        return true;
      }
      return false;
    }

    // Free Sandbox atom recognition (all 5 Level 2 elements + 2 Bonus isotopes!)
    if (nextProtons === nextElectrons && nextProtons > 0) {
      const catalogMatch = [
        { p: 1, n: 0, id: 'hydrogen', sym: '¹H', name: 'Hydrogen-1', secret: false },
        { p: 1, n: 1, id: 'deuterium', sym: '²H', name: 'Deuterium (H-2)', secret: false },
        { p: 1, n: 2, id: 'tritium', sym: '³H', name: 'Tritium (H-3)', secret: false },
        { p: 2, n: 1, id: 'helium3', sym: '³He', name: 'Helium-3 (Bonus!)', secret: true },
        { p: 2, n: 2, id: 'helium', sym: '⁴He', name: 'Helium-4', secret: false },
        { p: 6, n: 6, id: 'carbon', sym: '¹²C', name: 'Carbon-12', secret: false },
        { p: 6, n: 8, id: 'carbon14', sym: '¹⁴C', name: 'Carbon-14 (Bonus!)', secret: true },
      ].find((m) => m.p === nextProtons && m.n === nextNeutrons && (m.p === 1 || isFused));

      if (catalogMatch) {
        store.unlockDiscovery(catalogMatch.id);
        if (catalogMatch.secret) soundEngine.playSecret();
        else soundEngine.playDiscovery();
        chamberFx.triggerConfetti(54);
        showToast(
          catalogMatch.id === 'carbon'
            ? "<strong>You've forged Carbon, the building block of all life on Earth!</strong>"
            : `<strong>${catalogMatch.name} Forged!</strong> Logged in your Universe Codex!`,
          catalogMatch.secret ? 'secret' : 'ok',
          4800
        );
        flyParticleToCodex(
          catalogMatch.id,
          catalogMatch.sym,
          getCoreCodexCount(store.getState().discovered),
          catalogMatch.secret
        );
        return true;
      }
    }
    return false;
  }

  function handleAtomChamberAction(kind) {
    if (pendingCelebration) return false;
    const state = store.getState();
    const { chamber, playMode, missionIndex } = state;
    const mission = MISSIONS[missionIndex];

    // Golden Star-Fusion Helium Core (+2p, +2n) shortcut!
    if (kind === 'heliumBlock') {
      const maxP = playMode === 'guided' ? mission.targetProtons : 6;
      const maxN = playMode === 'guided' ? mission.targetNeutrons : 8;
      if (chamber.protons + 2 > maxP || chamber.neutrons + 2 > maxN) {
        soundEngine.playRepelOrWarn();
        shakeTile('heliumBlock');
        showToast('<strong>Core is full!</strong> Tap <strong>Fuse Core</strong> or add Electrons!', 'warn', 2800);
        return false;
      }
      const nextP = chamber.protons + 2;
      const nextN = chamber.neutrons + 2;
      store.updateChamber({
        protons: nextP,
        neutrons: nextN,
        nucleusFused: false,
        lastDropAt: performance.now(),
      });
      soundEngine.playQuarkDrop(nextP);
      clearToast();
      return true;
    }

    if (kind === 'proton') {
      const maxP = playMode === 'guided' ? mission.targetProtons : 6;
      if (chamber.protons >= maxP) {
        soundEngine.playRepelOrWarn();
        shakeTile('proton');
        showToast(
          playMode === 'guided'
            ? `<strong>${mission.particleName} only needs ${maxP} Proton${maxP > 1 ? 's' : ''}!</strong>`
            : '<strong>Max 6 Protons reached in Sandbox!</strong>',
          'warn',
          2800
        );
        return false;
      }
      const nextP = chamber.protons + 1;
      store.updateChamber({
        protons: nextP,
        nucleusFused: nextP === 1,
        lastDropAt: performance.now(),
      });
      soundEngine.playQuarkDrop(nextP);
      clearToast();
      return true;
    }

    if (kind === 'neutron') {
      if (chamber.protons === 0) {
        soundEngine.playRepelOrWarn();
        shakeTile('neutron');
        showToast('<strong>Drop a Proton first!</strong> Protons decide which element you are building.', 'warn', 3000);
        return false;
      }
      const maxN = playMode === 'guided' ? mission.targetNeutrons : 8;
      if (chamber.neutrons >= maxN) {
        soundEngine.playRepelOrWarn();
        shakeTile('neutron');
        showToast(
          playMode === 'guided'
            ? maxN === 0
              ? '<strong>Hydrogen-1 has 0 Neutrons!</strong> Tap <strong>Electron</strong> next to finish it!'
              : `<strong>${mission.particleName} only needs ${maxN} Neutron${maxN > 1 ? 's' : ''}!</strong>`
            : '<strong>Max 8 Neutrons reached in Sandbox!</strong>',
          'warn',
          3000
        );
        return false;
      }
      const nextN = chamber.neutrons + 1;
      const autoFused = chamber.protons === 1;
      store.updateChamber({
        neutrons: nextN,
        nucleusFused: autoFused ? true : chamber.nucleusFused,
        lastDropAt: performance.now(),
      });
      soundEngine.playQuarkDrop(nextN + 1);
      clearToast();
      return true;
    }

    if (kind === 'electron') {
      if (chamber.protons === 0) {
        soundEngine.playRepelOrWarn();
        shakeTile('electron');
        showToast('<strong>Build the center first!</strong> Drop a Proton so the Electron has something to orbit.', 'warn', 3000);
        return false;
      }
      if (chamber.protons >= 2 && !chamber.nucleusFused) {
        soundEngine.playRepelOrWarn();
        shakeTile('electron');
        showToast('<strong>Fuse the core first!</strong> Tap the glowing <strong>Fuse the Core!</strong> button in the chamber.', 'warn', 3200);
        return false;
      }
      if (playMode === 'guided' && chamber.neutrons < mission.targetNeutrons) {
        soundEngine.playRepelOrWarn();
        shakeTile('electron');
        showToast(`<strong>Finish the center first!</strong> Add ${mission.targetNeutrons - chamber.neutrons} more Neutron(s) for ${mission.particleName}.`, 'warn', 3200);
        return false;
      }
      if (chamber.electrons >= chamber.protons) {
        soundEngine.playRepelOrWarn();
        shakeTile('electron');
        showToast('<strong>Already balanced at Charge 0!</strong> Each Proton only needs 1 Electron.', 'warn', 2800);
        return false;
      }

      const nextE = chamber.electrons + 1;
      store.updateChamber({ electrons: nextE, lastDropAt: performance.now() });
      soundEngine.playElectronBloom(nextE);
      clearToast();
      checkAtomDiscovery(chamber.protons, chamber.neutrons, nextE, chamber.nucleusFused);
      return true;
    }
    return false;
  }

  function handleParticleUse(kind) {
    const mode = getActiveMode(store.getState());
    return mode === 'quark' ? handleQuarkChamberAction(kind) : handleAtomChamberAction(kind);
  }

  function renderUI() {
    drawerCleanups.forEach((fn) => fn());
    drawerCleanups = [];

    const state = store.getState();
    const { chamber, playMode, missionIndex, muted } = state;
    const mode = getActiveMode(state);
    const mission = MISSIONS[missionIndex] || MISSIONS[0];
    const currentLevel = playMode === 'sandbox' ? 0 : mission.level;

    // Top Level Badge (always unmistakable!)
    if (playMode === 'sandbox') {
      levelPillEl.className = 'hud-level-pill is-sandbox';
      levelPillEl.textContent = mode === 'quark' ? '🧪 SANDBOX · Quarks' : '🧪 SANDBOX · Elements';
    } else if (currentLevel === 1) {
      levelPillEl.className = 'hud-level-pill';
      levelPillEl.textContent = '★ LVL 1 · Quarks';
    } else {
      levelPillEl.className = 'hud-level-pill is-level-2';
      levelPillEl.textContent = '⚡ LVL 2 · Elements';
      if (lastLevelRendered === 1) {
        levelPillEl.classList.add('is-level-flash');
        window.setTimeout(() => levelPillEl.classList.remove('is-level-flash'), 1000);
      }
    }
    lastLevelRendered = currentLevel;

    codexBtn.innerHTML = renderCodexPillInner(displayedCoreCount, CORE_CODEX_IDS.length);
    muteBtn.innerHTML = renderMuteIcon(muted);

    // Compute Beginner Coach & Spotlights
    const guide = getBeginnerGuidance(state, mission, mode);
    if (guide.text && !pendingCelebration) {
      coachStripEl.className = `coach-strip ${guide.ready ? 'is-ready' : ''}`;
      coachStripEl.innerHTML = `<span class="coach-badge">${guide.badge}</span><span>${guide.text}</span>`;
    } else {
      coachStripEl.className = 'coach-strip is-hidden';
      coachStripEl.innerHTML = '';
    }

    // Integrated Goal Banner Card + Live RGB Light Mixer / Core Meters
    goalCardEl.className = `goal-banner-card ${currentLevel === 2 ? 'is-level-2' : ''}`;

    if (mode === 'quark') {
      const chargeThirds = chamber.quarks.reduce((s, q) => s + PARTICLES[q.kind].chargeThirds, 0);
      const goalThirds = playMode === 'guided' ? mission.targetChargeThirds : null;
      const chargeMet =
        chamber.quarks.length === 3 &&
        (playMode === 'guided' ? chargeThirds === goalThirds : chargeThirds % 3 === 0);

      const hasR = chamber.quarks.some((q) => q.color === 'R');
      const hasG = chamber.quarks.some((q) => q.color === 'G');
      const hasB = chamber.quarks.some((q) => q.color === 'B');
      const colorMet = chamber.quarks.length === 3 && hasR && hasG && hasB;

      const goalChargeStr = goalThirds !== null ? formatChargeThirds(goalThirds) : 'Whole';

      goalCardEl.innerHTML = `
        <div class="goal-banner-top">
          <div class="goal-title-wrap">
            <span class="goal-tag">GOAL</span>
            <h2 class="goal-title" id="hud-goal">${playMode === 'guided' ? mission.goalTitle : 'Free Quark Lab'}</h2>
          </div>
          ${playMode === 'guided' ? `<span class="goal-step-chip">${mission.levelStep}</span>` : ''}
          <button type="button" class="clear-chamber-btn" id="btn-clear-chamber" ${pendingCelebration ? 'style="visibility:hidden;"' : ''}>Clear</button>
        </div>

        <div class="goal-meters-row">
          <button type="button" class="rgb-mixer-btn ${colorMet ? 'is-met' : ''}" id="btn-tip-color" aria-label="Explain Red Green Blue White Color">
            <div class="readout-stack">
              <span class="readout-label">Color Mix · Goal: White</span>
              <span class="rgb-eq-row">
                <span class="rgb-orb-slot ${hasR ? 'is-R' : ''}">R</span>
                <span class="rgb-eq-op">+</span>
                <span class="rgb-orb-slot ${hasG ? 'is-G' : ''}">G</span>
                <span class="rgb-eq-op">+</span>
                <span class="rgb-orb-slot ${hasB ? 'is-B' : ''}">B</span>
                <span class="rgb-eq-op">=</span>
                <span class="rgb-white-chip ${colorMet ? 'is-white-lit' : ''}">${colorMet ? 'WHITE ✓' : 'WHITE'}</span>
              </span>
            </div>
            <span class="info-dot" aria-hidden="true">?</span>
          </button>

          <button type="button" class="readout-trigger ${chargeMet ? 'is-met' : ''}" id="btn-tip-charge" aria-label="Explain Electric Charge" style="flex:0.78;">
            <div class="readout-stack">
              <span class="readout-label">Charge</span>
              <span class="readout-val-row">
                <span class="readout-val ${chargeMet ? 'is-target' : ''}" id="readout-charge">${formatChargeThirds(chargeThirds)}</span>
                <span class="readout-goal ${chargeMet ? 'is-target' : ''}">→ ${goalChargeStr}${chargeMet ? ' ✓' : ''}</span>
              </span>
            </div>
            <span class="info-dot" aria-hidden="true">?</span>
          </button>
        </div>
      `;

      goalCardEl.querySelector('#btn-tip-charge')?.addEventListener('click', () => {
        soundEngine.playTap();
        openPhysicsTooltip('charge_quark');
      });
      goalCardEl.querySelector('#btn-tip-color')?.addEventListener('click', () => {
        soundEngine.playTap();
        openPhysicsTooltip('color_qcd');
      });
    } else {
      const netCharge = chamber.protons - chamber.electrons;
      const chargeStr = netCharge > 0 ? `+${netCharge}` : `${netCharge}`;
      const chargeMet =
        chamber.protons > 0 &&
        netCharge === 0 &&
        (playMode !== 'guided' || chamber.electrons === mission.targetElectrons);
      const coreMet =
        playMode === 'guided'
          ? chamber.protons === mission.targetProtons &&
            chamber.neutrons === mission.targetNeutrons &&
            (!mission.needsFuse || chamber.nucleusFused)
          : chamber.protons > 0 && (chamber.protons === 1 || chamber.nucleusFused);

      goalCardEl.innerHTML = `
        <div class="goal-banner-top">
          <div class="goal-title-wrap">
            <span class="goal-tag">GOAL</span>
            <h2 class="goal-title" id="hud-goal">${playMode === 'guided' ? mission.goalTitle : 'Free Element Lab'}</h2>
          </div>
          ${playMode === 'guided' ? `<span class="goal-step-chip">${mission.levelStep}</span>` : ''}
          <button type="button" class="clear-chamber-btn" id="btn-clear-chamber" ${pendingCelebration ? 'style="visibility:hidden;"' : ''}>Clear</button>
        </div>

        <div class="goal-meters-row">
          <button type="button" class="readout-trigger ${coreMet ? 'is-met' : ''}" id="btn-tip-core" aria-label="Explain Atom Core">
            <div class="readout-stack">
              <span class="readout-label">Center Core</span>
              <span class="readout-val-row">
                <span class="readout-val ${coreMet ? 'is-target' : ''}" id="readout-core">${chamber.protons}p⁺ ${chamber.neutrons}n⁰</span>
                <span class="readout-goal ${coreMet ? 'is-target' : ''}">${playMode === 'guided' ? `→ ${mission.targetCoreText}${coreMet ? ' ✓' : ''}` : ''}</span>
              </span>
            </div>
            <span class="info-dot" aria-hidden="true">?</span>
          </button>

          <button type="button" class="readout-trigger ${chargeMet ? 'is-met' : ''}" id="btn-tip-charge" aria-label="Explain Electrons and Charge">
            <div class="readout-stack">
              <span class="readout-label">Electrons · Charge</span>
              <span class="readout-val-row">
                <span class="readout-val ${chargeMet ? 'is-target' : ''}" id="readout-charge">${chamber.electrons}${playMode === 'guided' ? `/${mission.targetElectrons}` : ''} e⁻</span>
                <span class="readout-goal ${chargeMet ? 'is-target' : ''}">${chargeMet ? '0 ✓' : `(${chargeStr})`}</span>
              </span>
            </div>
            <span class="info-dot" aria-hidden="true">?</span>
          </button>
        </div>
      `;

      goalCardEl.querySelector('#btn-tip-core')?.addEventListener('click', () => {
        soundEngine.playTap();
        openPhysicsTooltip('core_atom');
      });
      goalCardEl.querySelector('#btn-tip-charge')?.addEventListener('click', () => {
        soundEngine.playTap();
        openPhysicsTooltip('charge_atom');
      });
    }

    goalCardEl.querySelector('#btn-clear-chamber')?.addEventListener('click', () => {
      soundEngine.playTap();
      store.resetChamber();
      clearToast();
    });

    // Chamber Fuse Core button (for Helium-4, Carbon-12, and multi-proton Sandbox cores!)
    const readyToFuseGuided =
      playMode === 'guided' &&
      mode === 'atom' &&
      mission.needsFuse &&
      !chamber.nucleusFused &&
      chamber.protons === mission.targetProtons &&
      chamber.neutrons === mission.targetNeutrons;

    const readyToFuseSandbox =
      playMode === 'sandbox' &&
      mode === 'atom' &&
      !chamber.nucleusFused &&
      chamber.protons >= 2 &&
      chamber.neutrons >= 1;

    if (!pendingCelebration && (readyToFuseGuided || readyToFuseSandbox)) {
      actionWrapEl.innerHTML = `
        <button type="button" class="fuse-action-btn" id="btn-tunnel-fuse">⚡ Fuse the Core!</button>
      `;
      actionWrapEl.querySelector('#btn-tunnel-fuse')?.addEventListener('click', () => {
        soundEngine.playTunnelFuse();
        chamberFx.triggerWave('', 'rgba(255, 224, 102, ALPHA)');
        chamberFx.triggerConfetti(28);
        store.updateChamber({ nucleusFused: true, lastDropAt: performance.now() });
        clearToast();
      });
    } else if (!pendingCelebration && playMode === 'sandbox') {
      actionWrapEl.innerHTML = `
        <button type="button" class="clear-chamber-btn" id="btn-switch-sandbox" style="padding:8px 14px;">
          Switch to ${mode === 'quark' ? 'Elements Lab (p⁺ n⁰ e⁻)' : 'Quarks Lab (u d g)'}
        </button>
      `;
      actionWrapEl.querySelector('#btn-switch-sandbox')?.addEventListener('click', () => {
        soundEngine.playTap();
        store.setSandboxTab(mode === 'quark' ? 'atom' : 'quark');
      });
    } else {
      actionWrapEl.innerHTML = '';
    }

    // Bottom Drawer OR Player-Paced Celebration Card
    if (pendingCelebration) {
      const cel = pendingCelebration;
      const badgeStyle = DISCOVERY_STYLES[cel.id] || DISCOVERY_STYLES.proton;
      const coreNow = getCoreCodexCount(store.getState().discovered);
      const kickerText = cel.isSecret
        ? '★ Bonus Trophy Logged in Codex'
        : cel.isNewCodex
          ? `✓ Added to Codex (${coreNow}/${CORE_CODEX_IDS.length})`
          : '✓ Forged & Verified!';

      drawerEl.innerHTML = `
        <div class="celebration-card ${cel.isSecret ? 'is-secret' : ''}" id="celebration-card">
          <div class="celebration-header">
            <div class="celebration-badge" style="background:${badgeStyle.bg};">${cel.symbol}</div>
            <div class="celebration-meta">
              <div class="celebration-kicker">${kickerText}</div>
              <h3 class="celebration-title">${cel.title}</h3>
            </div>
          </div>
          <p class="celebration-fact">${cel.fact}</p>
          <button type="button" class="${cel.action === 'levelup' ? 'btn-cyan' : 'btn-primary'}" id="btn-celebration-continue">${cel.ctaLabel}</button>
        </div>
      `;

      drawerEl.querySelector('#btn-celebration-continue')?.addEventListener('click', () => {
        soundEngine.playTap();
        const act = pendingCelebration?.action;
        pendingCelebration = null;
        clearWinBanner();
        clearToast();
        displayedCoreCount = getCoreCodexCount(store.getState().discovered);

        if (act === 'levelup') {
          chamberFx.triggerConfetti(72);
          openLevelUpModal(() => {
            store.advanceMission();
          });
        } else if (act === 'advance') {
          store.advanceMission();
        } else {
          store.resetChamber();
        }
      });
      return;
    }

    if (mode === 'quark') {
      const usedColors = new Set(chamber.quarks.map((q) => q.color));
      const tiles = [PARTICLES.up, PARTICLES.down, PARTICLES.gluon];
      const colorOptions = [
        { code: 'R', label: 'Red' },
        { code: 'G', label: 'Green' },
        { code: 'B', label: 'Blue' },
      ];

      drawerEl.innerHTML = `
        <div class="rgb-picker-panel">
          <div class="rgb-picker-head">
            <span><strong>Pick Color</strong> for Next Quark</span>
            <span>Mix <strong>R + G + B = White</strong></span>
          </div>
          <div class="rgb-picker-row">
            ${colorOptions
              .map((c) => {
                const isAct = chamber.selectedColor === c.code;
                const isUsed = usedColors.has(c.code);
                const isGuided = guide.targetColor === c.code;
                return `
                  <button type="button" class="rgb-btn ${isAct ? 'is-active' : ''} ${isUsed ? 'is-used' : ''} ${isGuided ? 'is-guided-color' : ''}" data-color="${c.code}" aria-label="${c.label} color">
                    <span class="dot"></span>
                    <span>${c.label}${isUsed ? ' ✓' : ''}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>

        <div class="drawer-grid">
          ${tiles
            .map((p) => {
              const guided = guide.targetTile === p.kind;
              return `
                <button type="button" class="particle-tile ${guided ? 'is-guided-target' : ''}" data-kind="${p.kind}" aria-label="${p.name} ${p.chargeLabel}">
                  ${guided ? '<span class="tile-tap-badge">TAP!</span>' : ''}
                  <span class="tile-orb is-${p.kind}">${p.symbol}</span>
                  <span class="tile-name">${p.name}</span>
                  <span class="tile-charge">${p.chargeLabel}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      `;

      drawerEl.querySelectorAll('.rgb-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundEngine.playTap();
          store.setSelectedColor(btn.getAttribute('data-color'));
        });
      });
    } else {
      const showHeliumBlock =
        playMode === 'sandbox' || (playMode === 'guided' && mission.unlockHeliumBlock);
      const tiles = showHeliumBlock
        ? [PARTICLES.heliumBlock, PARTICLES.proton, PARTICLES.neutron, PARTICLES.electron]
        : [PARTICLES.proton, PARTICLES.neutron, PARTICLES.electron];

      drawerEl.innerHTML = `
        <div class="drawer-grid ${showHeliumBlock ? 'is-four' : ''}">
          ${tiles
            .map((p) => {
              const guided = guide.targetTile === p.kind;
              return `
                <button type="button" class="particle-tile ${guided ? 'is-guided-target' : ''}" data-kind="${p.kind}" aria-label="${p.name} ${p.chargeLabel}">
                  ${guided ? '<span class="tile-tap-badge">TAP!</span>' : ''}
                  <span class="tile-orb is-${p.kind}">${p.symbol}</span>
                  <span class="tile-name">${p.name}</span>
                  <span class="tile-charge">${p.chargeLabel}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    }

    drawerEl.querySelectorAll('.particle-tile').forEach((tile) => {
      const kind = tile.getAttribute('data-kind');
      const unbind = attachParticleControl(tile, {
        onTap: () => handleParticleUse(kind),
        onDrop: (x, y) => {
          const rect = canvasEl.getBoundingClientRect();
          const inside = x >= rect.left - 18 && x <= rect.right + 18 && y >= rect.top - 18 && y <= rect.bottom + 18;
          if (!inside) return false;
          return handleParticleUse(kind);
        },
      });
      drawerCleanups.push(unbind);
    });
  }

  container.querySelector('#btn-forge-back')?.addEventListener('click', () => {
    soundEngine.playTap();
    clearWinBanner();
    store.setScreen('home');
  });

  codexBtn?.addEventListener('click', () => {
    soundEngine.playTap();
    openCodexModal();
  });

  muteBtn?.addEventListener('click', () => {
    const m = store.toggleMute();
    muteBtn.innerHTML = renderMuteIcon(m);
    if (!m) soundEngine.playTap();
  });

  const unsub = store.subscribe(() => {
    if (store.getState().screen === 'play') renderUI();
  });
  cleanups.push(unsub);

  renderUI();

  return () => {
    window.clearTimeout(toastTimer);
    clearWinBanner();
    activeFlights.forEach((fn) => fn());
    activeFlights = [];
    drawerCleanups.forEach((fn) => fn());
    cleanups.forEach((fn) => fn());
  };
}
