import {
  CODEX_CATALOG,
  CORE_CODEX_IDS,
  DISCOVERY_STYLES,
  MISSIONS,
  PARTICLES,
  QCD_COLORS,
  formatChargeThirds,
  getCoreCodexCount,
  getDailyPuzzleForDate,
  getElementByProtons,
  getNucleusStability,
  getShellDistribution,
  getUnlockedBricks,
  identifyForgedAtom,
} from '../data/physicsData.js';
import { store } from '../state/store.js';
import { soundEngine } from '../audio/soundEngine.js';
import { attachParticleControl } from '../input/touchController.js';
import { mountChamberCanvas } from './chamberCanvas.js';
import {
  buildDailyShareText,
  openCodexModal,
  openLevelUpModal,
  openPhysicsTooltip,
  renderCodexPillInner,
  renderMuteIcon,
  shareTextWithFallback,
} from './codexModal.js';

function nextUnusedColor(quarks, currentColor) {
  const used = new Set(quarks.map((q) => q.color));
  for (const c of ['R', 'G', 'B']) {
    if (!used.has(c)) return c;
  }
  return currentColor;
}

function getHoldDurationMs(protons) {
  return Math.round(Math.min(3000, 520 + Math.sqrt(Math.max(2, protons)) * 280));
}

export function mountForgeView(container) {
  let cleanups = [];
  let drawerCleanups = [];
  let toastTimer = null;
  let winBannerTimer = null;
  let pendingCelebration = null;
  let activeWinBanner = null;
  let displayedCoreCount = getCoreCodexCount(store.getState().discovered);
  let displayedBonusCount = (store.getState().bonusElements || []).length;
  let activeFlights = [];
  let chamberFx = null;
  let lastLevelRendered = null;
  let lastDrawerSignature = '';
  let fuseHoldRaf = 0;
  let fuseHolding = false;
  let fuseHoldStart = 0;

  container.innerHTML = `
    <div class="view-screen forge-screen" id="forge-screen">
      <header class="forge-hud">
        <div class="hud-left">
          <button type="button" class="icon-btn" id="btn-forge-back" aria-label="Back to level select">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
              <path d="M15 6L9 12L15 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <div class="hud-level-pill" id="hud-level-pill">★ LVL 1 · Quarks</div>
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
    chamberFx.setCelebratingShift(false);
  }

  function stopFuseHold() {
    if (fuseHoldRaf) {
      window.cancelAnimationFrame(fuseHoldRaf);
      fuseHoldRaf = 0;
    }
    fuseHolding = false;
    chamberFx.setFusionCharge(0);
    soundEngine.stopFuseCharge();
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

  function syncCodexPill() {
    codexBtn.innerHTML = renderCodexPillInner(
      displayedCoreCount,
      CORE_CODEX_IDS.length,
      displayedBonusCount
    );
  }

  function flyParticleToCodex(
    discoveryId,
    symbol,
    targetCoreCount,
    targetBonusCount,
    tagLabel = '+1 CODEX SLOT!',
    overrideStyle = null
  ) {
    const chamberRect = canvasEl.getBoundingClientRect();
    const targetRect = codexBtn.getBoundingClientRect();
    if (!chamberRect.width || !targetRect.width) {
      displayedCoreCount = targetCoreCount;
      displayedBonusCount = targetBonusCount;
      syncCodexPill();
      return;
    }

    const style = overrideStyle || DISCOVERY_STYLES[discoveryId] || DISCOVERY_STYLES.proton;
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
    tag.textContent = tagLabel;
    tag.style.left = `${startX}px`;
    tag.style.top = `${startY - 52}px`;
    document.body.appendChild(tag);

    const holdMs = 560;
    const travelMs = 1480;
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
      displayedBonusCount = targetBonusCount;
      syncCodexPill();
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
    if (state.playMode === 'daily') return 'atom';
    return MISSIONS[state.missionIndex]?.mode || 'quark';
  }

  function executeFusion(isPerfect = false) {
    stopFuseHold();
    const chamber = store.getState().chamber;
    const massShake = Math.min(9, 3 + Math.sqrt(chamber.protons + chamber.neutrons) * 0.9);
    soundEngine.playTunnelFuse(isPerfect);
    chamberFx.triggerHitStop(isPerfect ? 48 : 35);
    chamberFx.triggerShake(massShake, 280);
    chamberFx.triggerWave('', isPerfect ? 'rgba(62, 240, 165, ALPHA)' : 'rgba(255, 224, 102, ALPHA)');
    chamberFx.triggerConfetti(isPerfect ? 42 : 26);
    chamberFx.spawnFloatText(isPerfect ? '⚡ PERFECT FUSION!' : '⚡ NUCLEUS FUSED!', isPerfect ? '#3ef0a5' : '#ffe566');
    store.updateChamber({
      nucleusFused: true,
      fusedAt: performance.now(),
      lastDropAt: performance.now(),
    });
    clearToast();
  }

  /**
   * Bottom-anchored Win Banner BEFORE launching into the Codex so the created atom cloud is never covered!
   */
  function triggerGuidedCelebration(mission, isNewCodex, kindTag = 'core', overrideConfig = null) {
    clearToast();
    clearWinBanner();
    stopFuseHold();
    const isCarbon = (overrideConfig?.id || mission?.targetDiscoveryId) === 'carbon';
    chamberFx.triggerConfetti(isCarbon ? 76 : 54);
    chamberFx.triggerWave('', 'rgba(255, 217, 61, ALPHA)');

    const stNow = store.getState();
    const earnedStar =
      !overrideConfig &&
      stNow.playMode === 'guided' &&
      !stNow.missionUsedHint &&
      stNow.missionMistakes === 0 &&
      (!mission.isOnboarding || mission.id === 'mission-c12');

    if (earnedStar && mission?.targetDiscoveryId) {
      store.markStarForged(mission.targetDiscoveryId);
    }
    if (mission?.id === 'mission-c12' && stNow.chamber.usedTripleAlpha) {
      store.markStarForged('carbon');
    }

    const cfg = overrideConfig || {
      id: mission.targetDiscoveryId,
      symbol:
        mission.targetDiscoveryId === 'proton'
          ? 'p⁺'
          : mission.targetDiscoveryId === 'neutron'
            ? 'n⁰'
            : mission.targetDiscoveryId === 'hydrogen'
              ? '¹H'
              : mission.targetDiscoveryId === 'deuterium'
                ? '²H'
                : mission.targetDiscoveryId === 'tritium'
                  ? '³H'
                  : mission.targetDiscoveryId === 'helium'
                    ? '⁴He'
                    : '¹²C',
      bannerKicker:
        mission.id === 'mission-c12'
          ? '★ ELEMENT OF LIFE FORGED ★'
          : earnedStar
            ? '★ STAR-FORGED MASTERY ★'
            : mission.level === 1
              ? '★ PARTICLE FORGED ★'
              : '★ ELEMENT FORGED ★',
      bannerTitle: mission.winBannerTitle,
      bannerSub: earnedStar ? `${mission.winBannerSub} · ★ Star-Forged!` : mission.winBannerSub,
      cardSubTitle: `${mission.particleName} Discovery Note`,
      fact: mission.fact,
      isNewCodex,
      kindTag, // 'core' | 'bonusElement' | 'secretTrophy' | 'daily'
      flightTag: earnedStar ? '★ STAR-FORGED!' : '+1 CODEX SLOT!',
      ctaLabel:
        mission.id === 'mission-neutron'
          ? 'Level Up: Forge Elements! →'
          : mission.id === 'mission-c12'
            ? 'Complete Level 2 & See Trophies →'
            : 'Now Forge Your Next Particle →',
      action: mission.id === 'mission-neutron' ? 'levelup' : 'advance',
    };

    const stUpdated = store.getState();
    const nextCore = getCoreCodexCount(stUpdated.discovered);
    const nextBonus = (stUpdated.bonusElements || []).length;
    pendingCelebration = cfg;
    activeWinBanner = cfg;

    // Lift the shimmering atom & electron cloud cleanly above the bottom-anchored win banner!
    chamberFx.setCelebratingShift(true);
    winPopEl.innerHTML = `
      <div class="win-pop-card">
        <div class="win-pop-kicker">${cfg.bannerKicker}</div>
        <h2 class="win-pop-title">${cfg.bannerTitle}</h2>
        <p class="win-pop-sub">${cfg.bannerSub}</p>
      </div>
    `;
    winPopEl.classList.add('is-showing');
    lastDrawerSignature = '';
    renderUI();

    const holdDurationMs = isCarbon ? 2000 : 1700;
    winBannerTimer = window.setTimeout(() => {
      winPopEl.classList.remove('is-showing');
      activeWinBanner = null;
      chamberFx.setCelebratingShift(false);
      if (cfg.skipFlight) return;
      flyParticleToCodex(
        cfg.id,
        cfg.symbol,
        nextCore,
        nextBonus,
        cfg.flightTag || '+1 CODEX SLOT!',
        cfg.style || null
      );
    }, holdDurationMs);
  }

  /**
   * Wave 1 Fading Scaffolding:
   * - Mission 1 (Proton) and Mission 3 (H-1) give full interactive TAP! guidance automatically.
   * - All later missions fade out TAP! spotlights & auto-RGB unless player taps opt-in `? Hint`.
   * - Honest physical near-miss nudges activate naturally when 1 step away or unstable!
   */
  function getBeginnerGuidance(state, mission, mode) {
    const { chamber, playMode, hintEnabled } = state;
    if (pendingCelebration) return { text: '', ready: false, targetTile: null, targetColor: null };

    if (playMode === 'daily') {
      const puzzle = getDailyPuzzleForDate(state.dailyDateKey);
      const triesUsed = state.dailyAttempts.length;
      if (chamber.protons === 0) {
        return {
          badge: `TRY ${triesUsed + 1}/5`,
          text: `Read the riddle above &amp; forge your guess atom! (${puzzle.cloudHint})`,
          ready: false,
          targetTile: null,
          targetColor: null,
        };
      }
      const stab = getNucleusStability(chamber.protons, chamber.neutrons);
      if (chamber.protons >= 2 && !chamber.nucleusFused) {
        if (!stab.ok) {
          return {
            badge: 'UNSTABLE',
            text:
              chamber.neutrons < stab.minN
                ? `Your <strong>${chamber.protons}-Proton nucleus</strong> needs at least <strong>${stab.minN} Neutrons</strong> (~${stab.typical} is ideal) before fusing!`
                : `Too many Neutrons for <strong>${chamber.protons} Protons</strong>! Toggle <strong>-1</strong> to shed Neutrons.`,
            ready: false,
            targetTile: null,
            targetColor: null,
          };
        }
        return {
          badge: 'HOLD FUSE',
          text: `Press &amp; hold <strong>Hold to Fuse ${chamber.protons} Protons</strong> below, then balance to <strong>${chamber.protons} e⁻</strong>!`,
          ready: true,
          targetTile: null,
          targetColor: null,
        };
      }
      const needE = chamber.protons - chamber.electrons;
      if (needE > 0) {
        return {
          badge: 'CLOUD',
          text: `Add <strong>${needE} more e⁻</strong> to balance your <strong>${chamber.protons}-Proton</strong> cloud and check your guess!`,
          ready: false,
          targetTile: null,
          targetColor: null,
        };
      }
      return {
        badge: 'SUBMIT!',
        text: `Tap <strong>Check ${chamber.protons}-Proton Atom!</strong> below to test your daily guess!`,
        ready: true,
        targetTile: null,
        targetColor: null,
      };
    }

    if (playMode === 'sandbox') {
      if (mode === 'quark') {
        return {
          badge: 'SANDBOX',
          text: 'Mix <strong>Red + Green + Blue</strong> to make White, then tap <strong>Glue</strong>!',
          ready: false,
          targetTile: null,
          targetColor: null,
        };
      }
      if (chamber.protons === 0) {
        const bounty = state.pinnedBountyZ ? getElementByProtons(state.pinnedBountyZ) : null;
        return {
          badge: bounty ? `🎯 #${bounty.z}` : 'POKÉDEX',
          text: bounty
            ? `Bounty active! Forge <strong>#${bounty.z}</strong> from the riddle above!`
            : 'Build <strong>ANY element (#1 to #118)</strong>! Tap <strong>? Element</strong> anytime to check its name.',
          ready: false,
          targetTile: null,
          targetColor: null,
        };
      }
      const stab = getNucleusStability(chamber.protons, chamber.neutrons);
      if (chamber.protons >= 2 && !chamber.nucleusFused) {
        if (!stab.ok) {
          const diffN = stab.minN - chamber.neutrons;
          const nearMiss = diffN === 1 ? `Only <strong>1 Neutron shy</strong> of a stable ${chamber.protons}-Proton nucleus!` : null;
          return {
            badge: 'WOBBLE',
            text:
              nearMiss ||
              (chamber.neutrons < stab.minN
                ? `<strong>${chamber.protons} Protons</strong> need at least <strong>${stab.minN} Neutrons</strong> (~${stab.typical} is ideal)!`
                : `Too many Neutrons for <strong>${chamber.protons} Protons</strong>! Toggle <strong>-1</strong> to eject extras.`),
            ready: false,
            targetTile: null,
            targetColor: null,
          };
        }
        return {
          badge: 'HOLD FUSE',
          text: `Press &amp; hold <strong>Hold to Fuse ${chamber.protons} Protons</strong> until the golden ring locks!`,
          ready: true,
          targetTile: null,
          targetColor: null,
        };
      }
      const needE = chamber.protons - chamber.electrons;
      if (needE === 1 && (chamber.protons === 2 || chamber.protons === 10 || chamber.protons === 18)) {
        return {
          badge: 'SO CLOSE!',
          text: 'Just <strong>1 Electron</strong> away from sealing a full Noble Gas cloud!',
          ready: true,
          targetTile: null,
          targetColor: null,
        };
      }
      if (needE > 0) {
        return {
          badge: 'CLOUD',
          text: `Add <strong>${needE} more e⁻</strong> to balance your <strong>${chamber.protons}-Proton</strong> cloud (tap <strong>? Element</strong> for a hint)!`,
          ready: false,
          targetTile: null,
          targetColor: null,
        };
      }
      return {
        badge: 'EVOLVE!',
        text: `<strong>${chamber.protons}-Proton atom</strong> balanced! Add more Protons &amp; Neutrons right on top to evolve up the Periodic Table!`,
        ready: false,
        targetTile: null,
        targetColor: null,
      };
    }

    // Guided Mode (Level 1 & Level 2)
    const showSpotlight = Boolean(mission.isOnboarding || hintEnabled);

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
          badge: 'NEAR MISS',
          text: 'Two quarks share a color! Tap <strong>↺ Clear</strong> and pick 1 Red + 1 Green + 1 Blue for <strong>White</strong>.',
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
            targetTile: showSpotlight ? 'gluon' : null,
            targetColor: null,
          };
        }
        return {
          badge: 'SO CLOSE!',
          text: `Pure White achieved, but Charge is ${formatChargeThirds(chargeThirds)} (need <strong>${formatChargeThirds(mission.targetChargeThirds)}</strong>). Tap <strong>↺ Clear</strong> and adjust Up/Down!`,
          ready: false,
          targetTile: null,
          targetColor: null,
        };
      }

      // Mission 1 (Proton): full interactive onboarding!
      if (mission.isOnboarding) {
        const needUp = ups < 2;
        const nextTile = needUp ? 'up' : 'down';
        const nextLabel = needUp ? 'Up Quark (+2/3)' : 'Down Quark (-1/3)';
        const stepNum = quarks.length + 1;
        const colorSelectedMatch = chamber.selectedColor === missingColor;
        return {
          badge: `STEP ${stepNum}/4`,
          text: colorSelectedMatch
            ? `Tap <strong>${nextLabel}</strong> to drop a <strong>${missingColorName}</strong> quark!`
            : `Pick <strong>${missingColorName}</strong> below, then tap <strong>${nextLabel}</strong>!`,
          ready: false,
          targetTile: colorSelectedMatch ? nextTile : null,
          targetColor: colorSelectedMatch ? null : missingColor,
        };
      }

      // Mission 2 (Neutron): Training wheels off unless player taps `? Hint`!
      if (!hintEnabled) {
        return {
          badge: 'YOUR TURN',
          text: 'You got this! Pick 3 different colors (<strong>R + G + B = White</strong>) &amp; hit Charge <strong>0</strong>. Tap <strong>? Hint</strong> anytime.',
          ready: false,
          targetTile: null,
          targetColor: null,
        };
      }

      const needDown = downs < 2;
      const nextTile = needDown ? 'down' : 'up';
      const colorOk = chamber.selectedColor === missingColor;
      return {
        badge: 'HINT ON',
        text: colorOk
          ? `Drop <strong>${needDown ? 'Down (-1/3)' : 'Up (+2/3)'}</strong> in <strong>${missingColorName}</strong> (need 1 Up + 2 Down)!`
          : `First tap <strong>${missingColorName}</strong> below so all 3 mix to White!`,
        ready: false,
        targetTile: colorOk ? nextTile : null,
        targetColor: colorOk ? null : missingColor,
      };
    }

    // Level 2: Check if user is crafting a Bonus Pokédex Element off-script!
    const exploringBonus =
      chamber.protons > mission.targetProtons ||
      chamber.neutrons > mission.targetNeutrons;

    if (exploringBonus) {
      const stab = getNucleusStability(chamber.protons, chamber.neutrons);
      if (chamber.protons >= 2 && !chamber.nucleusFused) {
        if (!stab.ok) {
          return {
            badge: 'BONUS HUNT',
            text: `Building a <strong>${chamber.protons}-Proton nucleus</strong>! Add ~${stab.typical} Neutrons for Pokédex (or tap <strong>↺ Clear</strong> for ${mission.particleName}).`,
            ready: false,
            targetTile: null,
            targetColor: null,
          };
        }
        return {
          badge: 'BONUS HUNT',
          text: `Hold <strong>Hold to Fuse ${chamber.protons} Protons</strong> to unlock this Pokédex atom!`,
          ready: true,
          targetTile: null,
          targetColor: null,
        };
      }
      const needE = Math.max(0, chamber.protons - chamber.electrons);
      return {
        badge: 'BONUS HUNT',
        text: `Add <strong>${needE} more e⁻</strong> for Pokédex (tap <strong>? Element</strong> to peek, or <strong>↺ Clear</strong> for ${mission.particleName})!`,
        ready: false,
        targetTile: null,
        targetColor: null,
      };
    }

    const pDiff = mission.targetProtons - chamber.protons;
    const nDiff = mission.targetNeutrons - chamber.neutrons;
    const eDiff = mission.targetElectrons - chamber.electrons;

    if (mission.needsFuse && pDiff === 0 && nDiff === 0 && !chamber.nucleusFused) {
      return {
        badge: 'HOLD FUSE',
        text: `Protons push apart! Press &amp; hold <strong>Hold to Fuse ${chamber.protons} Protons</strong> until the golden ring locks!`,
        ready: true,
        targetTile: null,
        targetColor: null,
      };
    }

    if (nDiff === 1 && pDiff === 0 && mission.targetNeutrons >= 2) {
      return {
        badge: 'SO CLOSE!',
        text: `Just <strong>1 Neutron shy</strong> of ${mission.particleName}!`,
        ready: false,
        targetTile: showSpotlight ? 'neutron' : null,
        targetColor: null,
      };
    }

    // Fading scaffolding in Level 2: Mission 3 (H-1) guides automatically; Missions 4-7 stay crisp unless `? Hint` tapped!
    if (!showSpotlight) {
      if (mission.id === 'mission-c12' && chamber.protons === 0) {
        return {
          badge: 'STAR POWER',
          text: 'Forge <strong>6p⁺ 6n⁰</strong> (try <strong>He Nucleus</strong> 3× like a real star!), Hold-to-Fuse, then balance <strong>6 e⁻</strong>!',
          ready: false,
          targetTile: null,
          targetColor: null,
        };
      }
      return {
        badge: 'FORGE IT',
        text: `Build <strong>${mission.targetCoreText}</strong>${mission.needsFuse ? ' -> Hold-to-Fuse' : ''} -> balance with <strong>${mission.targetElectrons} e⁻</strong>. Tap <strong>? Hint</strong> if stuck!`,
        ready: false,
        targetTile: null,
        targetColor: null,
      };
    }

    if (mission.unlockHeliumBlock && pDiff >= 2 && nDiff >= 2) {
      const blocksLeft = Math.min(Math.floor(pDiff / 2), Math.floor(nDiff / 2));
      return {
        badge: 'HINT ON',
        text: `Tap <strong>He Nucleus (+2p +2n)</strong> ${blocksLeft === 1 ? '1 more time' : `${blocksLeft} times`} to build Carbon's nucleus!`,
        ready: false,
        targetTile: 'heliumBlock',
        targetColor: null,
      };
    }

    if (pDiff > 0) {
      return {
        badge: mission.isOnboarding ? 'STEP 1' : 'HINT ON',
        text: `Tap <strong>Proton (+1)</strong> ${pDiff === 1 ? '1 time' : `${pDiff} times`} to build the nucleus of ${mission.particleName}!`,
        ready: false,
        targetTile: 'proton',
        targetColor: null,
      };
    }

    if (nDiff > 0) {
      return {
        badge: mission.targetProtons === 1 ? 'ISOTOPE!' : 'HINT ON',
        text: `Add <strong>${nDiff} Neutron${nDiff > 1 ? 's' : ''}</strong> for ${mission.particleName}!`,
        ready: false,
        targetTile: 'neutron',
        targetColor: null,
      };
    }

    if (eDiff > 0) {
      return {
        badge: 'CLOUD',
        text: `Expect <strong>${mission.targetElectrons} e⁻</strong>! Tap <strong>Electron (-1)</strong> ${eDiff === 1 ? '1 time' : `${eDiff} times`} to hit Charge <strong>0</strong>!`,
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

      // Wave 1: Auto-advance RGB ONLY on Mission 1 (Proton onboarding); after Proton, player picks colors!
      const shouldAutoPickColor = playMode === 'guided' && mission?.isOnboarding;
      const nextColor = shouldAutoPickColor ? nextUnusedColor(nextQuarks, color) : color;

      store.updateChamber({ quarks: nextQuarks, selectedColor: nextColor, gluonBound: false });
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
      chamberFx.triggerHitStop(32);
      chamberFx.triggerShake(4.2, 220);

      if (ups === 2 && downs === 1) {
        const isNew = store.unlockDiscovery('proton');
        if (playMode === 'guided' && mission.id === 'mission-proton') {
          soundEngine.playDiscovery();
          triggerGuidedCelebration(mission, isNew, 'core');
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
          flyParticleToCodex(
            'proton',
            'p⁺',
            getCoreCodexCount(store.getState().discovered),
            (store.getState().bonusElements || []).length,
            '+1 CODEX SLOT!'
          );
        }
        return true;
      }

      if (ups === 1 && downs === 2) {
        const isNew = store.unlockDiscovery('neutron');
        if (playMode === 'guided' && mission.id === 'mission-neutron') {
          soundEngine.playDiscovery();
          triggerGuidedCelebration(mission, isNew, 'core');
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
          flyParticleToCodex(
            'neutron',
            'n⁰',
            getCoreCodexCount(store.getState().discovered),
            (store.getState().bonusElements || []).length,
            '+1 CODEX SLOT!'
          );
        }
        return true;
      }

      if (ups === 3) {
        const isNew = store.unlockDiscovery('delta-pp');
        soundEngine.playSecret();
        triggerGuidedCelebration(mission, isNew, 'secretTrophy', {
          id: 'delta-pp',
          symbol: 'Δ⁺⁺',
          bannerKicker: '★ SECRET QUARK TROPHY! ★',
          bannerTitle: 'Triple-Up Particle Found!',
          bannerSub: '3 Up Quarks = Charge +2',
          cardSubTitle: 'Bonus Collider Trophy (Δ⁺⁺)',
          fact: 'Three Up quarks pack a rare +2 charge! Logged under Bonus Quarks & Isotopes in your Codex.',
          isNewCodex: isNew,
          kindTag: 'secretTrophy',
          flightTag: '★ BONUS TROPHY!',
          ctaLabel: playMode === 'guided' ? `Back to Goal: ${mission.goalTitle} →` : 'Forge Another Particle →',
          action: 'reset',
        });
        return true;
      }

      if (downs === 3) {
        const isNew = store.unlockDiscovery('delta-m');
        soundEngine.playSecret();
        triggerGuidedCelebration(mission, isNew, 'secretTrophy', {
          id: 'delta-m',
          symbol: 'Δ⁻',
          bannerKicker: '★ SECRET QUARK TROPHY! ★',
          bannerTitle: 'Triple-Down Particle Found!',
          bannerSub: '3 Down Quarks = Charge -1',
          cardSubTitle: 'Bonus Collider Trophy (Δ⁻)',
          fact: 'Three Down quarks briefly form a rare -1 particle! Logged under Bonus Quarks & Isotopes in your Codex.',
          isNewCodex: isNew,
          kindTag: 'secretTrophy',
          flightTag: '★ BONUS TROPHY!',
          ctaLabel: playMode === 'guided' ? `Back to Goal: ${mission.goalTitle} →` : 'Forge Another Particle →',
          action: 'reset',
        });
        return true;
      }
    }
    return false;
  }

  function submitDailyGuess() {
    const state = store.getState();
    const { chamber } = state;
    const puzzle = getDailyPuzzleForDate(state.dailyDateKey);
    const guessEl = getElementByProtons(chamber.protons);
    if (!guessEl) return;

    const guessShells = getShellDistribution(chamber.electrons);
    const guessShellCount = guessShells.s4 > 0 ? 4 : guessShells.s3 > 0 ? 3 : guessShells.s2 > 0 ? 2 : 1;
    const verdict =
      chamber.protons === puzzle.z ? 'exact' : chamber.protons < puzzle.z ? 'low' : 'high';
    const shellMatch = guessShellCount === puzzle.shellCount;

    const { attempts, finished, solved, elapsedSec } = store.recordDailyAttempt(
      {
        z: chamber.protons,
        symbol: guessEl.symbol,
        name: guessEl.name,
        verdict,
        shellMatch,
      },
      verdict === 'exact'
    );

    if (solved) {
      // Also log the solved element in the Pokédex!
      const match = identifyForgedAtom(chamber.protons, chamber.neutrons, chamber.electrons, chamber.nucleusFused);
      if (match?.kind === 'bonusElement') store.unlockBonusElement(match);
      else if (match?.kind === 'core') store.unlockDiscovery(match.id);
      soundEngine.playDiscovery();
      const targetEl = puzzle.element;
      triggerGuidedCelebration(null, true, 'daily', {
        id: targetEl.id,
        symbol: targetEl.symbol,
        style: { bg: targetEl.bg, spark: targetEl.spark },
        bannerKicker: `★ DAILY MYSTERY #${puzzle.puzzleNumber} SOLVED! ★`,
        bannerTitle: `It's ${targetEl.name} (#${targetEl.z})!`,
        bannerSub: `Solved in ${attempts.length}/5 · ${elapsedSec}s`,
        cardSubTitle: `Daily #${puzzle.puzzleNumber} · #${targetEl.z} ${targetEl.name}`,
        fact: targetEl.fact,
        isNewCodex: true,
        kindTag: 'daily',
        dailyResult: {
          puzzleNumber: puzzle.puzzleNumber,
          solved: true,
          tries: attempts.length,
          elapsedSec,
          attempts,
        },
        flightTag: '★ DAILY SOLVED!',
        ctaLabel: 'Share Result Grid 📋',
        secondaryLabel: 'Back Home',
        action: 'dailyShare',
      });
      return;
    }

    if (finished) {
      soundEngine.playRepelOrWarn();
      const targetEl = puzzle.element;
      triggerGuidedCelebration(null, false, 'daily', {
        id: targetEl.id,
        symbol: targetEl.symbol,
        style: { bg: targetEl.bg, spark: targetEl.spark },
        bannerKicker: `DAILY #${puzzle.puzzleNumber} REVEAL`,
        bannerTitle: `Today's Atom was ${targetEl.name} (#${targetEl.z})`,
        bannerSub: `${targetEl.fact}`,
        cardSubTitle: `Answer: #${targetEl.z} ${targetEl.name}`,
        fact: targetEl.fact,
        isNewCodex: false,
        kindTag: 'daily',
        skipFlight: true,
        dailyResult: {
          puzzleNumber: puzzle.puzzleNumber,
          solved: false,
          tries: attempts.length,
          elapsedSec,
          attempts,
        },
        ctaLabel: 'Share Attempt Grid 📋',
        secondaryLabel: 'Back Home',
        action: 'dailyShare',
      });
      return;
    }

    // Proximity hint after wrong guess + keep chamber or clear cleanly for next try!
    soundEngine.playRepelOrWarn();
    const diff = Math.abs(puzzle.z - chamber.protons);
    const dirWord = verdict === 'low' ? 'Go HEAVIER (more Protons)!' : 'Go LIGHTER (fewer Protons)!';
    const proxWord = diff <= 2 ? '🔥 Super warm! Within 2 Protons!' : shellMatch ? '🟡 Right Electron Cloud shell!' : '🔵 Different Electron Cloud shell.';
    showToast(
      `<strong>Guess ${attempts.length}/5: ${guessEl.name} (#${chamber.protons})</strong> · ${dirWord} ${proxWord}`,
      'warn',
      5000
    );
  }

  function checkAtomDiscovery(nextProtons, nextNeutrons, nextElectrons, isFused) {
    const state = store.getState();
    const { playMode, missionIndex } = state;
    const mission = MISSIONS[missionIndex];

    // Daily mode waits for player to tap Submit Guess (or lets them inspect first!)
    if (playMode === 'daily') return false;

    // 1. Check active Guided Level 2 Mission match first!
    if (playMode === 'guided' && mission.mode === 'atom') {
      const coreReady =
        nextProtons === mission.targetProtons &&
        nextNeutrons === mission.targetNeutrons &&
        (!mission.needsFuse || isFused);
      if (coreReady && nextElectrons === mission.targetElectrons) {
        const isNew = store.unlockDiscovery(mission.targetDiscoveryId);
        soundEngine.playDiscovery();
        triggerGuidedCelebration(mission, isNew, 'core');
        return true;
      }
    }

    // 2. Dynamic Pokédex & Sandbox recognition (Elements #1 to #118 + Isotopes!)
    const match = identifyForgedAtom(nextProtons, nextNeutrons, nextElectrons, isFused);
    if (!match) return false;

    const nextEl = getElementByProtons(nextProtons + 1);
    const keepLabel = nextEl
      ? `Keep Building (+1p → #${nextEl.z}) →`
      : 'Keep Building →';

    if (match.kind === 'bonusElement') {
      const wasBounty = state.pinnedBountyZ === match.z;
      const { isNewElement, isNewIsotope } = store.unlockBonusElement(match);
      soundEngine.playSecret();
      triggerGuidedCelebration(mission, isNewElement || isNewIsotope, 'bonusElement', {
        id: match.id,
        symbol: match.symbol,
        style: { bg: match.bg, spark: match.spark },
        bannerKicker: wasBounty
          ? '🎯 BOUNTY CAPTURED! ★'
          : isNewElement
            ? '★ NEW POKÉDEX ELEMENT! ★'
            : isNewIsotope
              ? '★ NEW ISOTOPE LOGGED! ★'
              : '★ BONUS ELEMENT FORGED! ★',
        bannerTitle: `You've created ${match.name}!`,
        bannerSub: `Element #${match.z} (${match.massSymbol}) · Cloud: ${match.shellsText} e⁻`,
        cardSubTitle: `#${match.z} ${match.name} (${match.massSymbol})`,
        fact: `${match.detail} (${isNewElement ? 'Added to your Element Pokédex!' : isNewIsotope ? 'New isotope variant saved!' : 'Already in your Pokédex!'})`,
        isNewCodex: isNewElement || isNewIsotope,
        kindTag: 'bonusElement',
        flightTag: wasBounty ? '🎯 BOUNTY +1!' : isNewElement ? '★ POKÉDEX +1!' : '★ ISOTOPE +1!',
        ctaLabel: playMode === 'sandbox' ? keepLabel : `Back to Goal: ${mission.goalTitle} →`,
        secondaryLabel: playMode === 'sandbox' ? 'New Atom' : null,
        action: playMode === 'sandbox' ? 'keep' : 'reset',
      });
      return true;
    }

    if (match.kind === 'secret') {
      const isNew = store.unlockDiscovery(match.id);
      if (isNew) store.markStarForged(match.id);
      soundEngine.playSecret();
      const factText =
        match.id === 'helium3'
          ? 'Rare Helium-3 isotope! Light Helium-3 is scarce on Earth, but solar winds sprinkle it across the Moon.'
          : 'Nature\'s clock! Carbon-14 has 2 extra Neutrons and helps scientists date ancient artifacts.';
      triggerGuidedCelebration(mission, isNew, 'secretTrophy', {
        id: match.id,
        symbol: match.symbol,
        bannerKicker: '★ RARE ISOTOPE DISCOVERED! ★',
        bannerTitle: `You've created ${match.name}!`,
        bannerSub: `${nextProtons} Protons + ${nextNeutrons} Neutrons · ★ Star-Forged`,
        cardSubTitle: `Bonus Isotope: ${match.name} (${match.symbol})`,
        fact: factText,
        isNewCodex: isNew,
        kindTag: 'secretTrophy',
        flightTag: '★ RARE ISOTOPE!',
        ctaLabel: playMode === 'sandbox' ? keepLabel : `Back to Goal: ${mission.goalTitle} →`,
        secondaryLabel: playMode === 'sandbox' ? 'New Atom' : null,
        action: playMode === 'sandbox' ? 'keep' : 'reset',
      });
      return true;
    }

    if (match.kind === 'core') {
      const isNew = store.unlockDiscovery(match.id);
      soundEngine.playDiscovery();
      const storyMission = MISSIONS.find((m) => m.targetDiscoveryId === match.id);
      triggerGuidedCelebration(mission, isNew, 'core', {
        id: match.id,
        symbol: match.symbol,
        bannerKicker: match.id === 'carbon' ? '★ ELEMENT OF LIFE FORGED ★' : '★ ELEMENT FORGED ★',
        bannerTitle: storyMission?.winBannerTitle || `You've created ${match.name}!`,
        bannerSub: storyMission?.winBannerSub || `${nextProtons} Protons + ${nextNeutrons} Neutrons`,
        cardSubTitle: `${match.name} Discovery Note`,
        fact: storyMission?.fact || 'Logged in your Universe Codex!',
        isNewCodex: isNew,
        kindTag: 'core',
        flightTag: '+1 CODEX SLOT!',
        ctaLabel: playMode === 'sandbox' ? keepLabel : `Back to Goal: ${mission.goalTitle} →`,
        secondaryLabel: playMode === 'sandbox' ? 'New Atom' : null,
        action: playMode === 'sandbox' ? 'keep' : 'reset',
      });
      return true;
    }

    return false;
  }

  function handleAtomChamberAction(kind) {
    if (pendingCelebration) return false;
    const state = store.getState();
    const { chamber, playMode, batchStep, ejectMode } = state;
    const step = playMode === 'guided' ? 1 : batchStep;
    const removing = playMode !== 'guided' && ejectMode;
    const part = PARTICLES[kind];

    // Stellar Fusion Bricks (Helium, Carbon, Oxygen, Silicon, Iron Nucleus!)
    if (part && part.category === 'brick') {
      if (removing) {
        const nextP = Math.max(0, chamber.protons - part.protons * step);
        const nextN = Math.max(0, chamber.neutrons - part.neutrons * step);
        const nextE = Math.min(chamber.electrons, nextP);
        store.updateChamber({
          protons: nextP,
          neutrons: nextN,
          electrons: nextE,
          nucleusFused: nextP <= 1,
          lastDropAt: performance.now(),
        });
        soundEngine.playEject();
        return true;
      }
      const addP = part.protons * step;
      const addN = part.neutrons * step;
      if (chamber.protons + addP > 118) {
        soundEngine.playRepelOrWarn();
        shakeTile(kind);
        showToast('<strong>Max Element #118 (Oganesson) reached!</strong> Switch to ×1 or fuse your nucleus.', 'warn', 2800);
        return false;
      }
      const nextP = chamber.protons + addP;
      const nextN = chamber.neutrons + addN;
      const isTripleAlpha = kind === 'heliumBlock' && nextP === 6 && nextN === 6;
      store.updateChamber({
        protons: nextP,
        neutrons: nextN,
        nucleusFused: false,
        usedTripleAlpha: chamber.usedTripleAlpha || isTripleAlpha,
        lastDropAt: performance.now(),
      });
      soundEngine.playQuarkDrop(nextP);
      clearToast();
      return true;
    }

    if (kind === 'proton') {
      if (removing) {
        if (chamber.protons <= 0) return false;
        const nextP = Math.max(0, chamber.protons - step);
        const nextE = Math.min(chamber.electrons, nextP);
        store.updateChamber({
          protons: nextP,
          electrons: nextE,
          nucleusFused: nextP <= 1,
          lastDropAt: performance.now(),
        });
        soundEngine.playEject();
        return true;
      }
      if (chamber.protons >= 118) {
        soundEngine.playRepelOrWarn();
        shakeTile('proton');
        showToast('<strong>Element #118 is the heaviest known element!</strong>', 'warn', 2800);
        return false;
      }
      const nextP = Math.min(118, chamber.protons + step);
      store.updateChamber({
        protons: nextP,
        nucleusFused: nextP === 1,
        lastDropAt: performance.now(),
      });
      soundEngine.playQuarkDrop(nextP);
      if (nextP >= 2 && !getNucleusStability(nextP, chamber.neutrons).ok) {
        soundEngine.playGeigerTick();
      }
      clearToast();
      return true;
    }

    if (kind === 'neutron') {
      if (removing) {
        if (chamber.neutrons <= 0) return false;
        const nextN = Math.max(0, chamber.neutrons - step);
        store.updateChamber({
          neutrons: nextN,
          nucleusFused: chamber.protons <= 1,
          lastDropAt: performance.now(),
        });
        soundEngine.playEject();
        return true;
      }
      if (chamber.protons === 0) {
        soundEngine.playRepelOrWarn();
        shakeTile('neutron');
        store.recordMistake();
        showToast('<strong>Drop a Proton first!</strong> Protons decide which element you are creating.', 'warn', 3000);
        return false;
      }
      const nextN = Math.min(190, chamber.neutrons + step);
      const autoFused = chamber.protons === 1;
      store.updateChamber({
        neutrons: nextN,
        nucleusFused: autoFused ? true : false,
        lastDropAt: performance.now(),
      });
      soundEngine.playQuarkDrop(nextN + 1);
      if (chamber.protons >= 2 && !getNucleusStability(chamber.protons, nextN).ok) {
        soundEngine.playGeigerTick();
      }
      clearToast();
      return true;
    }

    if (kind === 'electron') {
      if (removing) {
        if (chamber.electrons <= 0) return false;
        const nextE = Math.max(0, chamber.electrons - step);
        store.updateChamber({ electrons: nextE, lastElectronAt: performance.now() });
        soundEngine.playEject();
        return true;
      }
      if (chamber.protons === 0) {
        soundEngine.playRepelOrWarn();
        shakeTile('electron');
        store.recordMistake();
        showToast('<strong>Build the nucleus first!</strong> Drop a Proton so the electron cloud can form around it.', 'warn', 3000);
        return false;
      }
      if (chamber.protons >= 2 && !chamber.nucleusFused) {
        soundEngine.playRepelOrWarn();
        shakeTile('electron');
        store.recordMistake();
        const stab = getNucleusStability(chamber.protons, chamber.neutrons);
        if (!stab.ok) {
          showToast(
            `<strong>Add Neutron glue first!</strong> ${chamber.protons} Protons need at least <strong>${stab.minN} Neutrons</strong> before fusing.`,
            'warn',
            3600
          );
        } else {
          showToast(
            `<strong>Hold to Fuse first!</strong> Press &amp; hold <strong>Hold to Fuse ${chamber.protons} Protons</strong> in the chamber.`,
            'warn',
            3200
          );
        }
        return false;
      }
      if (chamber.electrons >= chamber.protons) {
        soundEngine.playRepelOrWarn();
        shakeTile('electron');
        store.recordMistake();
        showToast('<strong>Cloud already balanced at Charge 0!</strong> Each Proton expects 1 Electron.', 'warn', 2800);
        return false;
      }

      const prevE = chamber.electrons;
      const nextE = Math.min(chamber.protons, chamber.electrons + step);
      store.updateChamber({
        electrons: nextE,
        lastDropAt: performance.now(),
        lastElectronAt: performance.now(),
      });

      // Shell-Sealing Harmonic Chime & Floating Shout at 2, 10, 18 electrons!
      if (prevE < 2 && nextE >= 2) {
        soundEngine.playShellSealed(1);
        chamberFx.spawnFloatText('★ INNER CLOUD SEALED (2/2)!', '#48e5ff');
      } else if (prevE < 10 && nextE >= 10) {
        soundEngine.playShellSealed(2);
        chamberFx.spawnFloatText('★ 2ND CLOUD SEALED (8/8)!', '#d8a6ff');
      } else if (prevE < 18 && nextE >= 18) {
        soundEngine.playShellSealed(3);
        chamberFx.spawnFloatText('★ 3RD CLOUD SEALED (8/8)!', '#3ef0a5');
      } else {
        soundEngine.playElectronBloom(nextE);
      }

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

  function bindHoldToFuse(btn, protons = 2) {
    if (!btn) return;
    const fillEl = btn.querySelector('.fuse-charge-fill');
    const labelEl = btn.querySelector('.fuse-btn-label');
    const origText = labelEl ? labelEl.textContent : `⚡ Hold to Fuse ${protons} Protons`;
    const holdDurationMs = getHoldDurationMs(protons);

    function finishHold(fromRelease) {
      if (!fuseHolding) return;
      const pct = Math.min(1, (performance.now() - fuseHoldStart) / holdDurationMs);
      stopFuseHold();
      btn.classList.remove('is-charging');
      if (fillEl) fillEl.style.width = '0%';
      if (labelEl) labelEl.textContent = origText;

      if (pct >= 0.68 || !fromRelease) {
        executeFusion(pct >= 0.68 && pct < 0.99);
      } else {
        soundEngine.playRepelOrWarn();
        showToast(
          `<strong>More energy needed!</strong> Hold longer to squeeze ${protons} Protons past their push!`,
          'warn',
          2800
        );
      }
    }

    btn.addEventListener('pointerdown', (e) => {
      if (fuseHolding) return;
      e.preventDefault();
      fuseHolding = true;
      fuseHoldStart = performance.now();
      btn.classList.add('is-charging');
      soundEngine.startFuseCharge(holdDurationMs / 1000);
      try {
        btn.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }

      function tick(now) {
        if (!fuseHolding) return;
        const pct = Math.min(1, (now - fuseHoldStart) / holdDurationMs);
        chamberFx.setFusionCharge(pct);
        if (fillEl) fillEl.style.width = `${Math.round(pct * 100)}%`;
        if (labelEl) {
          labelEl.textContent = pct >= 0.72 ? '⚡ RELEASE NOW!' : `⚡ Energy ${Math.round(pct * 100)}%...`;
        }
        if (pct >= 1) {
          finishHold(false);
          return;
        }
        fuseHoldRaf = window.requestAnimationFrame(tick);
      }
      fuseHoldRaf = window.requestAnimationFrame(tick);
    });

    btn.addEventListener('pointerup', () => finishHold(true));
    btn.addEventListener('pointercancel', () => {
      stopFuseHold();
      btn.classList.remove('is-charging');
      if (fillEl) fillEl.style.width = '0%';
      if (labelEl) labelEl.textContent = origText;
    });
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        executeFusion(true);
      }
    });
  }

  function renderUI() {
    const state = store.getState();
    const { chamber, playMode, missionIndex, muted, batchStep, ejectMode, hintEnabled } = state;
    const mode = getActiveMode(state);
    const mission = MISSIONS[missionIndex] || MISSIONS[0];
    const currentLevel = playMode === 'guided' ? mission.level : 0;

    // Top Level Badge
    if (playMode === 'daily') {
      const dp = getDailyPuzzleForDate(state.dailyDateKey);
      levelPillEl.className = 'hud-level-pill is-sandbox';
      levelPillEl.textContent = `📅 DAILY #${dp.puzzleNumber}`;
    } else if (playMode === 'sandbox') {
      levelPillEl.className = 'hud-level-pill is-sandbox';
      levelPillEl.textContent = mode === 'quark' ? '🧪 SANDBOX · Quarks' : '🧪 SANDBOX · Pokédex';
    } else if (currentLevel === 1) {
      levelPillEl.className = 'hud-level-pill';
      levelPillEl.textContent = '★ LVL 1 · Quarks';
    } else {
      levelPillEl.className = 'hud-level-pill is-level-2';
      levelPillEl.textContent = '⚡ LVL 2 · Elements';
      if (lastLevelRendered === 1) {
        levelPillEl.classList.add('is-level-flash');
        window.setTimeout(() => levelPillEl.classList.remove('is-level-flash'), 900);
      }
    }
    lastLevelRendered = currentLevel;

    syncCodexPill();
    muteBtn.innerHTML = renderMuteIcon(muted);

    // Beginner Coach Strip
    const guide = getBeginnerGuidance(state, mission, mode);
    if (guide.text && !pendingCelebration) {
      coachStripEl.className = `coach-strip ${guide.ready ? 'is-ready' : ''}`;
      coachStripEl.innerHTML = `<span class="coach-badge">${guide.badge}</span><span>${guide.text}</span>`;
    } else {
      coachStripEl.className = 'coach-strip is-hidden';
      coachStripEl.innerHTML = '';
    }

    goalCardEl.className = `goal-banner-card ${currentLevel === 2 || playMode === 'daily' || (playMode === 'sandbox' && mode === 'atom') ? 'is-level-2' : ''}`;

    const showHintBtn = playMode === 'guided' && !mission.isOnboarding && !pendingCelebration;
    const hintBtnHtml = showHintBtn
      ? `<button type="button" class="hint-pill-btn ${hintEnabled ? 'is-on' : ''}" id="btn-hint-toggle">${hintEnabled ? 'Hint ON' : '? Hint'}</button>`
      : '';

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
          ${hintBtnHtml}
          ${playMode === 'guided' ? `<button type="button" class="clear-chamber-btn" id="btn-clear-chamber" ${pendingCelebration ? 'style="visibility:hidden;"' : ''}>↺ Clear</button>` : ''}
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
      const liveEl = getElementByProtons(chamber.protons);
      const netCharge = chamber.protons - chamber.electrons;
      const chargeStr = netCharge > 0 ? `+${netCharge}` : `${netCharge}`;
      const expectedE =
        playMode === 'guided' && chamber.protons <= mission.targetProtons
          ? mission.targetElectrons
          : Math.max(chamber.protons, 0);
      const chargeMet = chamber.protons > 0 && netCharge === 0 && chamber.electrons === expectedE;
      const stab = getNucleusStability(chamber.protons, chamber.neutrons);
      const coreMet =
        playMode === 'guided'
          ? chamber.protons === mission.targetProtons &&
            chamber.neutrons === mission.targetNeutrons &&
            (!mission.needsFuse || chamber.nucleusFused)
          : chamber.protons > 0 && stab.ok && (chamber.protons === 1 || chamber.nucleusFused);

      const shells = getShellDistribution(chamber.electrons);
      const dailyPuzzle = playMode === 'daily' ? getDailyPuzzleForDate(state.dailyDateKey) : null;
      const pinnedEl = playMode === 'sandbox' && state.pinnedBountyZ ? getElementByProtons(state.pinnedBountyZ) : null;
      const exploringBonus =
        playMode === 'guided' &&
        (chamber.protons > mission.targetProtons || chamber.neutrons > mission.targetNeutrons);
      const showElementHintBtn =
        !pendingCelebration && chamber.protons > 0 && (playMode !== 'guided' || exploringBonus);
      const elementHintHtml = showElementHintBtn
        ? '<button type="button" class="element-hint-btn" id="btn-element-hint" aria-label="Check element name hint">? Element</button>'
        : '';

      const topTag = playMode === 'guided' ? 'GOAL' : playMode === 'daily' ? 'MYSTERY' : 'ATOM';
      const topHeadline =
        playMode === 'guided'
          ? mission.goalTitle
          : playMode === 'daily'
            ? chamber.protons > 0
              ? `Daily #${dailyPuzzle.puzzleNumber} · ${chamber.protons}p⁺`
              : `Daily Mystery #${dailyPuzzle.puzzleNumber}`
            : chamber.protons > 0
              ? `${chamber.protons} Proton${chamber.protons === 1 ? '' : 's'}`
              : 'Build Any Atom';

      const dailyRiddleRow =
        playMode === 'daily' && dailyPuzzle
          ? `<div class="daily-riddle-box" style="padding:6px 9px;font-size:11.5px;">"${dailyPuzzle.riddle}"</div>
             ${
               state.dailyAttempts.length > 0
                 ? `<div class="daily-attempts-strip">
                     ${state.dailyAttempts
                       .map(
                         (a) =>
                           `<span class="daily-attempt-chip ${a.verdict === 'exact' ? 'is-exact' : ''}">${a.symbol} ${a.verdict === 'exact' ? '🟢✨' : a.verdict === 'low' ? '⬆️' : '⬇️'}</span>`
                       )
                       .join('')}
                   </div>`
                 : ''
             }`
          : '';

      const bountyRow = pinnedEl
        ? `<div class="active-bounty-bar" id="active-bounty-bar">
            <span>🎯 <strong>Bounty #${pinnedEl.z}:</strong> "${pinnedEl.riddle}"</span>
            <button type="button" class="bounty-clear-x" id="btn-clear-bounty" aria-label="Clear bounty">✕</button>
          </div>`
        : '';

      goalCardEl.innerHTML = `
        <div class="goal-banner-top">
          <div class="goal-title-wrap">
            <span class="goal-tag">${topTag}</span>
            <h2 class="goal-title" id="hud-goal">${topHeadline}</h2>
          </div>
          ${elementHintHtml}
          ${exploringBonus ? '' : hintBtnHtml}
          ${playMode === 'guided' ? `<button type="button" class="clear-chamber-btn" id="btn-clear-chamber" ${pendingCelebration ? 'style="visibility:hidden;"' : ''}>↺ Clear</button>` : ''}
        </div>

        ${dailyRiddleRow}
        ${bountyRow}

        <div class="goal-meters-row">
          <button type="button" class="readout-trigger ${coreMet ? 'is-met' : ''}" id="btn-tip-core" aria-label="Explain Atomic Nucleus">
            <div class="readout-stack">
              <span class="readout-label">Nucleus</span>
              <span class="readout-val-row">
                <span class="readout-val ${coreMet ? 'is-target' : ''}" id="readout-core">${chamber.protons}p⁺ ${chamber.neutrons}n⁰</span>
                <span class="readout-goal ${coreMet ? 'is-target' : ''}">${
                  playMode === 'guided'
                    ? `→ ${mission.targetCoreText}${coreMet ? ' ✓' : ''}`
                    : coreMet
                      ? 'Fused ✓'
                      : ''
                }</span>
              </span>
            </div>
            <span class="info-dot" aria-hidden="true">?</span>
          </button>

          <button type="button" class="readout-trigger ${chargeMet ? 'is-met' : ''}" id="btn-tip-charge" aria-label="Explain 2-8-8 Electron Clouds">
            <div class="readout-stack">
              <span class="readout-label">Cloud Electrons</span>
              <span class="readout-val-row">
                <span class="readout-val ${chargeMet ? 'is-target' : ''}" id="readout-charge">${chamber.electrons}/${expectedE} e⁻</span>
                <span class="readout-goal ${chargeMet ? 'is-target' : ''}">${chargeMet ? '0 ✓' : `(${chargeStr})`}</span>
              </span>
            </div>
            <span class="info-dot" aria-hidden="true">?</span>
          </button>
        </div>

        <div class="cloud-shells-strip" id="cloud-shells-strip" aria-label="2-8-8 Electron Cloud Shells">
          <span class="cloud-shells-label">2·8·8 Clouds</span>
          <div class="cloud-shells-pills">
            <span class="shell-chip is-s1 ${shells.s1 > 0 ? 'is-active' : ''} ${shells.s1 >= 2 ? 'is-full' : ''}">1st: ${shells.s1}/2</span>
            <span class="shell-chip is-s2 ${shells.s2 > 0 ? 'is-active' : ''} ${shells.s2 >= 8 ? 'is-full' : ''}">2nd: ${shells.s2}/8</span>
            <span class="shell-chip is-s3 ${shells.s3 > 0 ? 'is-active' : ''} ${shells.s3 >= 8 ? 'is-full' : ''}">3rd: ${shells.s3}/8</span>
            ${shells.s4 > 0 ? `<span class="shell-chip is-s4 is-active">4+: ${shells.s4}</span>` : ''}
          </div>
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
      goalCardEl.querySelector('#btn-element-hint')?.addEventListener('click', () => {
        soundEngine.playTap();
        if (liveEl) {
          showToast(
            `<strong>Element Hint:</strong> ${chamber.protons} Proton${chamber.protons === 1 ? '' : 's'} = <strong>${liveEl.name} (${liveEl.symbol})</strong>!`,
            'ok',
            4200
          );
        }
      });
      goalCardEl.querySelector('#btn-clear-bounty')?.addEventListener('click', () => {
        soundEngine.playTap();
        store.setPinnedBounty(null);
      });
    }

    goalCardEl.querySelector('#btn-hint-toggle')?.addEventListener('click', () => {
      soundEngine.playTap();
      store.toggleHint();
    });

    goalCardEl.querySelector('#btn-clear-chamber')?.addEventListener('click', () => {
      soundEngine.playTap();
      stopFuseHold();
      store.resetChamber();
      clearToast();
    });

    // Chamber Action Button: Hold-to-Fuse OR Daily Guess Submit!
    const stabNow = getNucleusStability(chamber.protons, chamber.neutrons);
    const canFuseNow =
      mode === 'atom' &&
      !chamber.nucleusFused &&
      chamber.protons >= 2 &&
      stabNow.ok &&
      (playMode !== 'guided' ||
        (chamber.protons === mission.targetProtons && chamber.neutrons === mission.targetNeutrons && mission.needsFuse) ||
        chamber.protons > mission.targetProtons ||
        chamber.neutrons > mission.targetNeutrons);

    const canSubmitDaily =
      playMode === 'daily' &&
      !pendingCelebration &&
      chamber.protons > 0 &&
      chamber.electrons === chamber.protons &&
      (chamber.protons === 1 || chamber.nucleusFused);

    if (!pendingCelebration && canFuseNow) {
      const holdMs = getHoldDurationMs(chamber.protons);
      actionWrapEl.innerHTML = `
        <button type="button" class="fuse-action-btn" id="btn-tunnel-fuse" data-hold-ms="${holdMs}">
          <span class="fuse-charge-fill"></span>
          <span class="fuse-btn-label">⚡ Hold to Fuse ${chamber.protons} Protons</span>
        </button>
      `;
      bindHoldToFuse(actionWrapEl.querySelector('#btn-tunnel-fuse'), chamber.protons);
    } else if (canSubmitDaily) {
      actionWrapEl.innerHTML = `
        <button type="button" class="fuse-action-btn" id="btn-submit-daily">
          <span class="fuse-btn-label">🧪 Check ${chamber.protons}-Proton Atom!</span>
        </button>
      `;
      actionWrapEl.querySelector('#btn-submit-daily')?.addEventListener('click', () => {
        soundEngine.playTap();
        submitDailyGuess();
      });
    } else {
      actionWrapEl.innerHTML = '';
    }

    // Bottom Drawer OR Player-Paced Celebration Card
    if (pendingCelebration) {
      const cel = pendingCelebration;
      const badgeStyle = cel.style || DISCOVERY_STYLES[cel.id] || DISCOVERY_STYLES.proton;
      const stNow = store.getState();
      const coreNow = getCoreCodexCount(stNow.discovered);
      const bonusNow = (stNow.bonusElements || []).length;
      const secretCount = CODEX_CATALOG.filter((c) => c.secret && stNow.discovered.includes(c.id)).length;

      // Fixed secret kicker bug: clearly distinguishes Bonus Elements Pokédex vs Bonus Quarks & Isotopes!
      const kickerText =
        cel.kindTag === 'daily'
          ? `📅 Daily Mystery · Orbit ${store.getWeeklyOrbitStats().weekDays}/3`
          : cel.kindTag === 'bonusElement'
            ? `★ Element Pokédex (${bonusNow} Bonus Created)`
            : cel.kindTag === 'secretTrophy'
              ? `★ Bonus Trophy (${secretCount}/4 Found)`
              : cel.isNewCodex
                ? `✓ Added to Codex (${coreNow}/${CORE_CODEX_IDS.length})`
                : '✓ Forged & Verified!';

      const actionsHtml = cel.secondaryLabel
        ? `<div class="celebration-actions-row">
            <button type="button" class="${cel.action === 'keep' ? 'btn-cyan' : 'btn-primary'}" id="btn-celebration-primary">${cel.ctaLabel}</button>
            <button type="button" class="btn-secondary" id="btn-celebration-secondary">${cel.secondaryLabel}</button>
          </div>`
        : `<button type="button" class="${cel.action === 'levelup' ? 'btn-cyan' : 'btn-primary'}" id="btn-celebration-continue">${cel.ctaLabel}</button>`;

      drawerEl.innerHTML = `
        <div class="celebration-card ${cel.kindTag !== 'core' ? 'is-secret' : ''}" id="celebration-card">
          <div class="celebration-header">
            <div class="celebration-badge" style="background:${badgeStyle.bg};">${cel.symbol}</div>
            <div class="celebration-meta">
              <div class="celebration-kicker">${kickerText}</div>
              <h3 class="celebration-title">${cel.cardSubTitle || cel.title}</h3>
            </div>
          </div>
          <p class="celebration-fact">${cel.fact}</p>
          ${actionsHtml}
        </div>
      `;

      const primaryBtn =
        drawerEl.querySelector('#btn-celebration-continue') ||
        drawerEl.querySelector('#btn-celebration-primary');

      primaryBtn?.addEventListener('click', async () => {
        soundEngine.playTap();
        const act = pendingCelebration?.action;

        if (act === 'dailyShare' && pendingCelebration?.dailyResult) {
          const text = buildDailyShareText(pendingCelebration.dailyResult, store.getWeeklyOrbitStats());
          const res = await shareTextWithFallback(text);
          primaryBtn.textContent = `✓ ${res}`;
          return;
        }

        pendingCelebration = null;
        lastDrawerSignature = '';
        clearWinBanner();
        clearToast();
        displayedCoreCount = getCoreCodexCount(store.getState().discovered);
        displayedBonusCount = (store.getState().bonusElements || []).length;

        if (act === 'keep') {
          // Continuous Sandbox Evolution! Keep current atom in chamber and keep adding!
          renderUI();
        } else if (act === 'levelup') {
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

      drawerEl.querySelector('#btn-celebration-secondary')?.addEventListener('click', () => {
        soundEngine.playTap();
        const act = pendingCelebration?.action;
        pendingCelebration = null;
        lastDrawerSignature = '';
        clearWinBanner();
        clearToast();
        displayedCoreCount = getCoreCodexCount(store.getState().discovered);
        displayedBonusCount = (store.getState().bonusElements || []).length;
        if (act === 'dailyShare') {
          store.setScreen('home');
        } else {
          store.resetChamber();
        }
      });
      return;
    }

    // Determine drawer structure signature for Targeted In-Place DOM Patching (Wave 1 smoothness!)
    const unlockedBricks = getUnlockedBricks(state);
    const activeBrick = unlockedBricks.includes(state.activeBrick)
      ? state.activeBrick
      : unlockedBricks[0] || 'heliumBlock';
    const showBrickTile =
      playMode !== 'guided' ||
      mission.unlockHeliumBlock ||
      chamber.protons >= 3 ||
      unlockedBricks.includes('heliumBlock');

    const drawerSig = [
      playMode,
      mode,
      showBrickTile ? activeBrick : 'no-brick',
      playMode !== 'guided' ? unlockedBricks.join(',') : '',
    ].join('|');

    if (drawerSig !== lastDrawerSignature) {
      drawerCleanups.forEach((fn) => fn());
      drawerCleanups = [];
      lastDrawerSignature = drawerSig;

      const sandboxBarHtml =
        playMode !== 'guided'
          ? `<div class="sandbox-tools-row" style="justify-content:space-between;width:100%;">
              ${
                mode === 'atom'
                  ? `<div style="display:flex;align-items:center;gap:5px;">
                      <button type="button" class="eject-toggle-btn" id="btn-eject-toggle" aria-label="Remove particles mode">-1</button>
                      <div class="batch-pill-group" role="group" aria-label="Tap multiplier">
                        ${[1, 5, 10]
                          .map((n) => `<button type="button" class="batch-btn" data-batch="${n}">×${n}</button>`)
                          .join('')}
                      </div>
                    </div>`
                  : '<span style="font-size:11px;font-weight:800;color:var(--ink-secondary);">Free Quark Lab</span>'
              }
              <div style="display:flex;align-items:center;gap:5px;">
                <button type="button" class="drawer-clear-btn" id="btn-drawer-clear" aria-label="Clear chamber">↺ Clear</button>
                ${
                  playMode === 'sandbox'
                    ? `<button type="button" class="brick-chip" id="btn-switch-sandbox">${mode === 'quark' ? 'Atoms' : 'Quarks'}</button>`
                    : ''
                }
              </div>
            </div>`
          : '';

      const brickPickerHtml =
        playMode !== 'guided' && mode === 'atom' && unlockedBricks.length > 1
          ? `<div class="brick-picker-row" id="brick-picker-row">
              ${unlockedBricks
                .map((bk) => {
                  const p = PARTICLES[bk];
                  return `<button type="button" class="brick-chip ${bk === activeBrick ? 'is-active' : ''}" data-brick="${bk}">${p.symbol} ${p.chargeLabel}</button>`;
                })
                .join('')}
            </div>`
          : '';

      if (mode === 'quark') {
        const tiles = [PARTICLES.up, PARTICLES.down, PARTICLES.gluon];
        const colorOptions = [
          { code: 'R', label: 'Red' },
          { code: 'G', label: 'Green' },
          { code: 'B', label: 'Blue' },
        ];
        drawerEl.innerHTML = `
          ${sandboxBarHtml}
          <div class="rgb-picker-panel">
            <div class="rgb-picker-head">
              <span><strong>Pick Color</strong> for Next Quark</span>
              <span>Mix <strong>R + G + B = White</strong></span>
            </div>
            <div class="rgb-picker-row">
              ${colorOptions
                .map(
                  (c) => `
                <button type="button" class="rgb-btn" data-color="${c.code}" aria-label="${c.label} color">
                  <span class="dot"></span>
                  <span class="rgb-lbl">${c.label}</span>
                </button>`
                )
                .join('')}
            </div>
          </div>

          <div class="drawer-grid">
            ${tiles
              .map(
                (p) => `
              <button type="button" class="particle-tile" data-kind="${p.kind}" aria-label="${p.name} ${p.chargeLabel}">
                <span class="tile-tap-badge" style="display:none;">TAP!</span>
                <span class="tile-orb is-${p.kind}">${p.symbol}</span>
                <span class="tile-name">${p.name}</span>
                <span class="tile-charge">${p.chargeLabel}</span>
              </button>`
              )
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
        const brickParticle = PARTICLES[activeBrick] || PARTICLES.heliumBlock;
        const tiles = showBrickTile
          ? [brickParticle, PARTICLES.proton, PARTICLES.neutron, PARTICLES.electron]
          : [PARTICLES.proton, PARTICLES.neutron, PARTICLES.electron];

        drawerEl.innerHTML = `
          ${sandboxBarHtml}
          ${brickPickerHtml}
          <div class="drawer-grid ${showBrickTile ? 'is-four' : ''}">
            ${tiles
              .map(
                (p) => `
              <button type="button" class="particle-tile" data-kind="${p.kind}" aria-label="${p.name}">
                <span class="tile-tap-badge" style="display:none;">TAP!</span>
                <span class="tile-orb is-${p.kind}">${p.symbol}</span>
                <span class="tile-name">${p.name}</span>
                <span class="tile-charge">${p.chargeLabel}</span>
              </button>`
              )
              .join('')}
          </div>
        `;
      }

      drawerEl.querySelector('#btn-eject-toggle')?.addEventListener('click', () => {
        soundEngine.playTap();
        store.toggleEjectMode();
      });
      drawerEl.querySelector('#btn-drawer-clear')?.addEventListener('click', () => {
        soundEngine.playTap();
        stopFuseHold();
        store.resetChamber();
        clearToast();
      });
      drawerEl.querySelectorAll('.batch-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundEngine.playTap();
          store.setBatchStep(Number(btn.getAttribute('data-batch')));
        });
      });
      drawerEl.querySelectorAll('.brick-chip[data-brick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundEngine.playTap();
          store.setActiveBrick(btn.getAttribute('data-brick'));
        });
      });
      drawerEl.querySelector('#btn-switch-sandbox')?.addEventListener('click', () => {
        soundEngine.playTap();
        store.setSandboxTab(mode === 'quark' ? 'atom' : 'quark');
      });

      drawerEl.querySelectorAll('.particle-tile').forEach((tile) => {
        const kind = tile.getAttribute('data-kind');
        const unbind = attachParticleControl(tile, {
          onTap: () => handleParticleUse(kind),
          onDragMove: (x, y) => {
            const rect = canvasEl.getBoundingClientRect();
            const inside = x >= rect.left - 12 && x <= rect.right + 12 && y >= rect.top - 12 && y <= rect.bottom + 12;
            chamberFx.setDragHover(inside);
          },
          onDrop: (x, y) => {
            chamberFx.setDragHover(false);
            const rect = canvasEl.getBoundingClientRect();
            const inside = x >= rect.left - 18 && x <= rect.right + 18 && y >= rect.top - 18 && y <= rect.bottom + 18;
            if (!inside) return false;
            return handleParticleUse(kind);
          },
        });
        drawerCleanups.push(unbind);
      });
    }

    // Targeted In-Place DOM Patching (zero animation stutter on tap!)
    if (mode === 'quark') {
      const usedColors = new Set(chamber.quarks.map((q) => q.color));
      const colorNames = { R: 'Red', G: 'Green', B: 'Blue' };
      drawerEl.querySelectorAll('.rgb-btn').forEach((btn) => {
        const code = btn.getAttribute('data-color');
        const isUsed = usedColors.has(code);
        btn.classList.toggle('is-active', chamber.selectedColor === code);
        btn.classList.toggle('is-used', isUsed);
        btn.classList.toggle('is-guided-color', guide.targetColor === code);
        const lbl = btn.querySelector('.rgb-lbl');
        if (lbl) lbl.textContent = `${colorNames[code]}${isUsed ? ' ✓' : ''}`;
      });
    } else {
      const ejectBtn = drawerEl.querySelector('#btn-eject-toggle');
      if (ejectBtn) {
        ejectBtn.classList.toggle('is-ejecting', ejectMode);
        ejectBtn.textContent = ejectMode ? '-1 ON' : '-1';
      }
      drawerEl.querySelectorAll('.batch-btn').forEach((btn) => {
        const n = Number(btn.getAttribute('data-batch'));
        btn.classList.toggle('is-active', !ejectMode && batchStep === n);
      });
    }

    drawerEl.querySelectorAll('.particle-tile').forEach((tile) => {
      const kind = tile.getAttribute('data-kind');
      const p = PARTICLES[kind];
      const guided = guide.targetTile === kind;
      const isEject = playMode !== 'guided' && mode === 'atom' && ejectMode;
      tile.classList.toggle('is-guided-target', guided);
      tile.classList.toggle('is-eject-mode', isEject);
      const badge = tile.querySelector('.tile-tap-badge');
      if (badge) badge.style.display = guided ? '' : 'none';
      const chargeEl = tile.querySelector('.tile-charge');
      if (chargeEl && p) {
        if (isEject) {
          chargeEl.textContent = p.category === 'brick' ? `-${p.protons * batchStep}p -${p.neutrons * batchStep}n` : `-${batchStep}`;
        } else if (playMode !== 'guided' && batchStep > 1) {
          chargeEl.textContent =
            p.category === 'brick'
              ? `+${p.protons * batchStep}p +${p.neutrons * batchStep}n`
              : `${p.chargeLabel} ×${batchStep}`;
        } else {
          chargeEl.textContent = p.chargeLabel;
        }
      }
    });
  }

  container.querySelector('#btn-forge-back')?.addEventListener('click', () => {
    soundEngine.playTap();
    stopFuseHold();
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
    stopFuseHold();
    clearWinBanner();
    activeFlights.forEach((fn) => fn());
    activeFlights = [];
    drawerCleanups.forEach((fn) => fn());
    cleanups.forEach((fn) => fn());
  };
}
