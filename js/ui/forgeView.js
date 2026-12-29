import {
  CORE_CODEX_IDS,
  DISCOVERY_STYLES,
  MISSIONS,
  PARTICLES,
  QCD_COLORS,
  formatChargeThirds,
  getCoreCodexCount,
} from '../data/physicsData.js';
import { store } from '../state/store.js';
import { soundEngine } from '../audio/soundEngine.js';
import { attachParticleControl } from '../input/touchController.js';
import { mountChamberCanvas } from './chamberCanvas.js';
import {
  openCodexModal,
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
  let pendingCelebration = null;
  let displayedCoreCount = getCoreCodexCount(store.getState().discovered);
  let activeFlights = [];
  let chamberFx = null;

  container.innerHTML = `
    <div class="view-screen forge-screen" id="forge-screen">
      <header class="forge-hud">
        <button type="button" class="icon-btn" id="btn-forge-back" aria-label="Back to home">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
            <path d="M15 6L9 12L15 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>

        <div class="hud-mission">
          <div class="hud-step-row" id="hud-step-row">Quest 1 of 4 · Codex Slot 1</div>
          <div class="hud-goal" id="hud-goal">Forge a Proton (p⁺)</div>
        </div>

        <div class="hud-controls">
          <button type="button" class="codex-pill-btn" id="btn-forge-codex" aria-label="Open Universe Codex"></button>
          <button type="button" class="icon-btn" id="btn-forge-mute" aria-label="Toggle audio">
            ${renderMuteIcon(store.getState().muted)}
          </button>
        </div>
      </header>

      <div class="physics-bar" id="physics-bar"></div>

      <section class="chamber-arena" id="chamber-arena">
        <div class="chamber-hint" id="chamber-hint"></div>
        <canvas class="quantum-canvas" id="quantum-canvas"></canvas>
        <div class="chamber-action-wrap" id="chamber-action-wrap"></div>
        <div class="forge-toast" id="forge-toast" role="status" aria-live="polite"></div>
      </section>

      <footer class="particle-drawer" id="particle-drawer"></footer>
    </div>
  `;

  const stepRowEl = container.querySelector('#hud-step-row');
  const goalEl = container.querySelector('#hud-goal');
  const codexBtn = container.querySelector('#btn-forge-codex');
  const muteBtn = container.querySelector('#btn-forge-mute');
  const physicsBarEl = container.querySelector('#physics-bar');
  const hintEl = container.querySelector('#chamber-hint');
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

  function showToast(html, kind = 'ok', duration = 4500) {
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
   * Slow, high-visibility victory flight (~2.25s total):
   * 1) 750ms proud showcase hover over the Quantum Chamber with a "+1 CODEX SLOT" tag
   * 2) 1450ms smooth wide Bezier arc flight trailing 14 glowing sparks into the Codex meter
   * 3) 920ms golden Codex pop burst + 3-note crystalline capture chime
   */
  function flyParticleToCodex(discoveryId, symbol, targetCoreCount, isSecret = false) {
    const canvasRect = canvasEl.getBoundingClientRect();
    const codexRect = codexBtn.getBoundingClientRect();
    if (!canvasRect.width || !codexRect.width) {
      displayedCoreCount = targetCoreCount;
      codexBtn.innerHTML = renderCodexPillInner(displayedCoreCount);
      return;
    }

    const style = DISCOVERY_STYLES[discoveryId] || DISCOVERY_STYLES.proton;
    const startX = canvasRect.left + canvasRect.width / 2;
    const startY = canvasRect.top + canvasRect.height / 2;
    const endX = codexRect.left + codexRect.width / 2;
    const endY = codexRect.top + codexRect.height / 2;
    const ctrlX = startX - 72;
    const ctrlY = (startY + endY) / 2 - 28;

    const orb = document.createElement('div');
    orb.className = 'codex-flight-orb';
    orb.textContent = symbol;
    orb.style.background = style.bg;
    orb.style.left = `${startX}px`;
    orb.style.top = `${startY}px`;
    orb.style.transform = 'translate(-50%, -50%) scale(0.45)';
    orb.style.opacity = '0';
    document.body.appendChild(orb);

    const tag = document.createElement('div');
    tag.className = 'codex-flight-tag';
    tag.textContent = isSecret ? '★ SECRET TROPHY' : '+1 CODEX SLOT';
    tag.style.left = `${startX}px`;
    tag.style.top = `${startY + 40}px`;
    tag.style.opacity = '0';
    document.body.appendChild(tag);

    const hoverMs = 760;
    const flightMs = 1480;
    const startTime = performance.now();
    let lastSparkStep = -1;
    let rafId = 0;

    const cancelFlight = () => {
      window.cancelAnimationFrame(rafId);
      orb.remove();
      tag.remove();
    };
    activeFlights.push(cancelFlight);

    function step(now) {
      const elapsed = now - startTime;

      if (elapsed < hoverMs) {
        const p = elapsed / hoverMs;
        const ease = 1 - Math.pow(1 - p, 3);
        const bob = Math.sin(p * Math.PI * 2) * 3;
        orb.style.opacity = `${Math.min(1, p * 3)}`;
        orb.style.top = `${(startY + bob).toFixed(1)}px`;
        orb.style.transform = `translate(-50%, -50%) scale(${(0.48 + ease * 0.68).toFixed(3)})`;
        tag.style.opacity = `${Math.min(1, p * 2.6)}`;
        tag.style.top = `${(startY + 40 + bob).toFixed(1)}px`;
        rafId = window.requestAnimationFrame(step);
        return;
      }

      const tRaw = Math.min(1, (elapsed - hoverMs) / flightMs);
      // Smooth cubic ease-in-out so launch and arrival feel weightless and visible
      const t = tRaw < 0.5 ? 4 * tRaw * tRaw * tRaw : 1 - Math.pow(-2 * tRaw + 2, 3) / 2;
      const omt = 1 - t;
      const x = omt * omt * startX + 2 * omt * t * ctrlX + t * t * endX;
      const y = omt * omt * startY + 2 * omt * t * ctrlY + t * t * endY;
      const scale = 1.16 - t * 0.72;

      orb.style.left = `${x.toFixed(1)}px`;
      orb.style.top = `${y.toFixed(1)}px`;
      orb.style.opacity = `${(1 - Math.max(0, (tRaw - 0.86) / 0.14)).toFixed(2)}`;
      orb.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(3)})`;

      // Fade floating badge gently out during early launch
      tag.style.opacity = `${Math.max(0, 1 - tRaw * 3.4).toFixed(2)}`;
      tag.style.top = `${(startY + 40 - tRaw * 24).toFixed(1)}px`;

      // Rich ribbon of 14 trailing stardust sparks along the slow curve
      const sparkStep = Math.floor(tRaw * 14);
      if (sparkStep > lastSparkStep && sparkStep < 14) {
        lastSparkStep = sparkStep;
        const spark = document.createElement('div');
        spark.className = 'codex-flight-spark';
        spark.style.background = style.spark;
        spark.style.left = `${x.toFixed(1)}px`;
        spark.style.top = `${y.toFixed(1)}px`;
        document.body.appendChild(spark);
        window.setTimeout(() => spark.remove(), 700);
      }

      if (tRaw < 1) {
        rafId = window.requestAnimationFrame(step);
        return;
      }

      orb.remove();
      tag.remove();
      displayedCoreCount = targetCoreCount;
      codexBtn.innerHTML = renderCodexPillInner(displayedCoreCount);
      codexBtn.classList.remove('is-popping');
      void codexBtn.offsetWidth;
      codexBtn.classList.add('is-popping');
      soundEngine.playCodexPing();
      window.setTimeout(() => codexBtn.classList.remove('is-popping'), 940);
    }

    rafId = window.requestAnimationFrame(step);
  }

  function unlockAndFly(discoveryId, symbol, isSecret = false) {
    const prevCore = getCoreCodexCount(store.getState().discovered);
    const isNewCodex = store.unlockDiscovery(discoveryId);
    const nextCore = getCoreCodexCount(store.getState().discovered);
    if (nextCore > prevCore) {
      displayedCoreCount = prevCore;
    }
    flyParticleToCodex(discoveryId, symbol, nextCore, isSecret);
    return isNewCodex;
  }

  function getActiveMode(state) {
    if (state.playMode === 'sandbox') return state.sandboxTab;
    return MISSIONS[state.missionIndex]?.mode || 'quark';
  }

  function triggerGuidedCelebration({ id, symbol, title, fact, isNewCodex, isSecret = false, ctaLabel, action }) {
    clearToast();
    pendingCelebration = { id, symbol, title, fact, isNewCodex, isSecret, ctaLabel, action };
    renderUI();
  }

  function handleQuarkChamberAction(kind) {
    if (pendingCelebration) return false;
    const state = store.getState();
    const { chamber, playMode, missionIndex } = state;
    const mission = MISSIONS[missionIndex];

    if (kind === 'up' || kind === 'down') {
      if (chamber.gluonBound) {
        showToast('Baryon locked! Tap <strong>Clear</strong> to start a fresh recipe.', 'ok', 2800);
        return false;
      }
      if (chamber.quarks.length >= 3) {
        soundEngine.playRepelOrWarn();
        shakeTile(kind);
        showToast('<strong>Chamber full (3 quarks):</strong> Fire a <strong>Gluon</strong> to bind them, or tap <strong>Clear</strong>.', 'warn', 3800);
        return false;
      }

      const added = {
        id: `${kind}-${Date.now()}-${Math.random()}`,
        kind,
        color: chamber.selectedColor,
      };
      const nextQuarks = [...chamber.quarks, added];
      const nextColor = nextUnusedColor(nextQuarks, chamber.selectedColor);
      soundEngine.playQuarkDrop(nextQuarks.length);
      store.updateChamber({ quarks: nextQuarks, selectedColor: nextColor });

      if (nextQuarks.length === 3) {
        const colors = new Set(nextQuarks.map((q) => q.color));
        const totalThirds = nextQuarks.reduce((s, q) => s + PARTICLES[q.kind].chargeThirds, 0);
        if (colors.size < 3) {
          soundEngine.playRepelOrWarn();
          showToast(
            '<strong>Color Clash!</strong> You need <strong>Red + Green + Blue = White</strong>. Tap <strong>Clear</strong> and use one of each color!',
            'warn',
            4600
          );
        } else {
          showToast(
            `<strong>Charge ${formatChargeThirds(totalThirds)} &amp; Pure White!</strong> Drop a <strong>Gluon</strong> now to lock it in!`,
            'ok',
            3800
          );
        }
      }
      return true;
    }

    if (kind === 'gluon') {
      if (chamber.quarks.length < 3) {
        soundEngine.playRepelOrWarn();
        shakeTile('gluon');
        store.recordMistake();
        const rem = 3 - chamber.quarks.length;
        showToast(
          `<strong>Almost ready!</strong> Drop ${rem} more quark${rem === 1 ? '' : 's'} first so the Gluon has a full trio to bind.`,
          'warn',
          3600
        );
        return false;
      }

      const colors = new Set(chamber.quarks.map((q) => q.color));
      if (colors.size < 3) {
        soundEngine.playRepelOrWarn();
        shakeTile('gluon');
        store.recordMistake();
        showToast(
          '<strong>Strong Force bounce!</strong> Duplicate colors cannot fuse. Balance <strong>Red + Green + Blue = White</strong> (tap <strong>Clear</strong> to retry).',
          'warn',
          4600
        );
        return false;
      }

      const ups = chamber.quarks.filter((q) => q.kind === 'up').length;
      const downs = chamber.quarks.filter((q) => q.kind === 'down').length;
      store.updateChamber({ gluonBound: true });
      soundEngine.playGluonBind();

      let forgedId = null;
      let symbol = '';
      let label = '';
      if (ups === 2 && downs === 1) {
        forgedId = 'proton';
        symbol = 'p⁺';
        label = 'Proton (p⁺)';
      } else if (ups === 1 && downs === 2) {
        forgedId = 'neutron';
        symbol = 'n⁰';
        label = 'Neutron (n⁰)';
      } else if (ups === 3) {
        forgedId = 'delta-pp';
        symbol = 'Δ⁺⁺';
        label = 'Delta++ (Δ⁺⁺)';
      } else if (downs === 3) {
        forgedId = 'delta-m';
        symbol = 'Δ⁻';
        label = 'Delta- (Δ⁻)';
      }

      const isSecret = forgedId === 'delta-pp' || forgedId === 'delta-m';
      const isNewCodex = unlockAndFly(forgedId, symbol, isSecret);

      if (isSecret) {
        soundEngine.playSecret();
        chamberFx.triggerWave(`Secret Trophy: ${label}`, 'rgba(242, 198, 109, ALPHA)');
        const fact =
          forgedId === 'delta-pp'
            ? 'Exotic collider trophy! Three Up quarks pack a +2 charge and vanish in under 10⁻²³ seconds.'
            : 'Exotic collider trophy! Three Down quarks snap together briefly at -1 charge before decaying.';

        if (playMode === 'guided') {
          triggerGuidedCelebration({
            id: forgedId,
            symbol,
            title: `Secret Trophy: ${label}`,
            fact,
            isNewCodex,
            isSecret: true,
            ctaLabel: 'Now Forge Your Next Particle →',
            action: 'reset',
          });
        } else {
          showToast(`<strong>Secret Trophy Unlocked: ${label}!</strong> ${fact}`, 'secret', 5400);
        }
        return true;
      }

      if (playMode === 'sandbox') {
        soundEngine.playDiscovery();
        chamberFx.triggerWave(`${label} Forged!`, 'rgba(255, 244, 214, ALPHA)');
        showToast(
          `<strong>${label} forged &amp; added to your Codex!</strong> Gluon energy makes ~99% of its mass. Tap <strong>Clear</strong> or switch to Atoms.`,
          'ok',
          5400
        );
        return true;
      }

      // Guided mission match!
      if (forgedId === mission.targetDiscoveryId) {
        soundEngine.playDiscovery();
        chamberFx.triggerWave(`${label} Forged!`, 'rgba(255, 244, 214, ALPHA)');
        const fact =
          forgedId === 'proton'
            ? 'Pure White + Charge +1 locked! Nearly 99% of a proton\'s mass comes from the buzzing energy of those gluon springs.'
            : 'Pure White + Charge 0 locked! Zero electric charge lets neutrons glue repelling protons together inside atoms.';
        triggerGuidedCelebration({
          id: forgedId,
          symbol,
          title: `${label} Forged!`,
          fact,
          isNewCodex,
          isSecret: false,
          ctaLabel: 'Now Forge Your Next Particle →',
          action: 'advance',
        });
        return true;
      }

      // Forged the OTHER valid nucleon early!
      store.recordMistake();
      chamberFx.triggerWave(`Bonus: ${label}!`, 'rgba(91, 192, 235, ALPHA)');
      const hintRecipe =
        mission.targetDiscoveryId === 'proton'
          ? 'Nice surprise! You logged Neutron early in your Codex. For this quest, aim for Charge +1 (u + u + d) and White!'
          : 'You forged another Proton! For this quest, aim for Charge 0 (u + d + d) and White!';
      triggerGuidedCelebration({
        id: forgedId,
        symbol,
        title: `Bonus Discovery: ${label}`,
        fact: hintRecipe,
        isNewCodex,
        isSecret: true,
        ctaLabel: 'Now Forge Your Next Particle →',
        action: 'reset',
      });
      return true;
    }

    return false;
  }

  function handleAtomChamberAction(kind) {
    if (pendingCelebration) return false;
    const state = store.getState();
    const { chamber, playMode, missionIndex } = state;
    const mission = MISSIONS[missionIndex];

    if (kind === 'proton') {
      if (playMode === 'guided' && mission.id === 'mission-hydrogen' && chamber.protons >= 1) {
        soundEngine.playRepelOrWarn();
        shakeTile('proton');
        store.recordMistake();
        showToast('<strong>Hold at 1 Proton!</strong> 1 Proton defines Hydrogen. Add <strong>1 Electron (-1)</strong> to balance Charge to 0!', 'warn', 4000);
        return false;
      }
      if (chamber.protons >= 2) {
        soundEngine.playRepelOrWarn();
        shakeTile('proton');
        showToast('<strong>Core at Helium max (2p⁺)!</strong> Add Neutrons or Electrons to complete the atom.', 'warn', 3600);
        return false;
      }

      const nextProtons = chamber.protons + 1;
      store.updateChamber({ protons: nextProtons, nucleusFused: false });

      if (nextProtons === 2) {
        soundEngine.playRepelOrWarn();
        showToast(
          '<strong>Repulsion spike!</strong> Two +1 protons push apart. Drop <strong>2 Neutrons</strong> for Strong Force glue!',
          'warn',
          4400
        );
      } else {
        soundEngine.playQuarkDrop(1);
        showToast(
          playMode === 'guided' && mission.id === 'mission-hydrogen'
            ? '<strong>Proton locked (+1)!</strong> Now drop <strong>1 Electron (-1)</strong> to hit neutral Charge 0!'
            : '<strong>Proton #1 placed!</strong> Drop a 2nd Proton and 2 Neutrons to build the Helium core.',
          'ok',
          3400
        );
      }
      return true;
    }

    if (kind === 'neutron') {
      if (chamber.protons === 0) {
        soundEngine.playRepelOrWarn();
        shakeTile('neutron');
        store.recordMistake();
        showToast('<strong>Drop a Proton first!</strong> Protons decide which element you are forging.', 'warn', 3600);
        return false;
      }
      if (chamber.neutrons >= 2) {
        soundEngine.playRepelOrWarn();
        shakeTile('neutron');
        showToast('<strong>2 Neutrons locked in!</strong> Ready to stabilize the Helium-4 core.', 'warn', 3000);
        return false;
      }

      const nextNeutrons = chamber.neutrons + 1;
      soundEngine.playQuarkDrop(2);
      store.updateChamber({ neutrons: nextNeutrons });

      if (chamber.protons === 1 && nextNeutrons === 1) {
        unlockAndFly('deuterium', '²H', true);
        soundEngine.playSecret();
        showToast(
          '<strong>Secret Trophy: Deuterium (²H) added to Codex!</strong> Heavy Hydrogen nucleus! Now add 1 Electron!',
          'secret',
          4600
        );
      } else if (chamber.protons === 2 && nextNeutrons === 2) {
        showToast(
          '<strong>2p⁺ + 2n⁰ aligned!</strong> Tap <strong>⚡ Tunnel &amp; Fuse Nucleus</strong> below to beat proton repulsion!',
          'ok',
          4400
        );
      }
      return true;
    }

    if (kind === 'electron') {
      if (chamber.protons === 0) {
        soundEngine.playRepelOrWarn();
        shakeTile('electron');
        store.recordMistake();
        showToast('<strong>Empty core!</strong> Drop a <strong>Proton (+1)</strong> first so the Electron has a nucleus to cling to.', 'warn', 3800);
        return false;
      }
      if (chamber.protons === 2 && !chamber.nucleusFused) {
        soundEngine.playRepelOrWarn();
        shakeTile('electron');
        showToast(
          chamber.neutrons < 2
            ? '<strong>Core repelling!</strong> Add <strong>2 Neutrons</strong> and tap <strong>Tunnel &amp; Fuse</strong> before adding Electrons.'
            : '<strong>Almost there!</strong> Tap <strong>⚡ Tunnel &amp; Fuse Nucleus</strong> below first to lock the core!',
          'warn',
          4200
        );
        return false;
      }

      if (chamber.electrons >= 2) {
        soundEngine.playSecret();
        chamberFx.triggerPauliBounce();
        unlockAndFly('pauli', '↑↓', true);
        showToast(
          '<strong>Secret Trophy: Pauli Exclusion!</strong> Shell 1s holds only 2 opposite-spin electrons (↑↓). A 3rd gets bumped out to Shell 2s!',
          'secret',
          5400
        );
        return false;
      }

      const nextElectrons = chamber.electrons + 1;
      soundEngine.playElectronBloom(nextElectrons);
      store.updateChamber({ electrons: nextElectrons });

      if (chamber.protons === 1 && nextElectrons === 1) {
        const isDeuterium = chamber.neutrons >= 1;
        const isNewCodex = unlockAndFly('hydrogen', '¹H', false);
        if (isDeuterium) store.unlockDiscovery('deuterium');
        chamberFx.triggerWave(isDeuterium ? 'Deuterium (²H)!' : 'Hydrogen (¹H)!', 'rgba(91, 192, 235, ALPHA)');

        if (playMode === 'guided' && mission.id === 'mission-hydrogen') {
          soundEngine.playDiscovery();
          triggerGuidedCelebration({
            id: isDeuterium ? 'deuterium' : 'hydrogen',
            symbol: isDeuterium ? '²H' : '¹H',
            title: isDeuterium ? 'Heavy Hydrogen (²H) Ignited!' : 'Hydrogen (¹H) Ignited!',
            fact: 'Neutral Charge 0 achieved! Watch that shimmering 1s quantum probability cloud surrounding your proton.',
            isNewCodex,
            isSecret: false,
            ctaLabel: 'Now Forge Your Next Particle →',
            action: 'advance',
          });
        } else {
          showToast('<strong>Hydrogen (¹H) added to Codex!</strong> Add a Neutron for Heavy Hydrogen, or build Helium-4.', 'ok', 4800);
        }
        return true;
      }

      if (chamber.protons === 2 && chamber.nucleusFused && nextElectrons === 2) {
        const isNewCodex = unlockAndFly('helium', '⁴He', false);
        chamberFx.triggerWave('Round 1 Codex Complete!', 'rgba(242, 198, 109, ALPHA)');

        if (playMode === 'guided' && mission.id === 'mission-helium') {
          soundEngine.playDiscovery();
          triggerGuidedCelebration({
            id: 'helium',
            symbol: '⁴He',
            title: 'Helium-4 (⁴He) Forged!',
            fact: 'All 4 Round 1 Codex slots are filled! Quantum tunneling fused the core and ↑↓ electrons sealed the 1s² shell.',
            isNewCodex,
            isSecret: false,
            ctaLabel: 'Claim Round 1 Complete →',
            action: 'advance',
          });
        } else {
          showToast('<strong>Helium-4 (⁴He) logged in Codex!</strong> Tap <strong>Electron</strong> a 3rd time to trigger Pauli Exclusion!', 'ok', 5400);
        }
        return true;
      }

      if (chamber.protons === 2 && nextElectrons === 1) {
        showToast('<strong>1s¹ cloud lit (↑)!</strong> Drop 1 more <strong>Electron (↓)</strong> to hit Charge 0 and complete the Round 1 Codex!', 'ok', 3600);
      }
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
    const mission = MISSIONS[missionIndex];

    codexBtn.innerHTML = renderCodexPillInner(displayedCoreCount);
    muteBtn.innerHTML = renderMuteIcon(muted);

    if (playMode === 'guided') {
      stepRowEl.textContent = mission.stepLabel;
      goalEl.textContent = mission.goalTitle;
      hintEl.textContent = pendingCelebration ? '' : mission.hint;
    } else {
      stepRowEl.textContent = 'Free Sandbox · Codex Hunt';
      goalEl.textContent = mode === 'quark' ? 'Quark Forge (u, d, g)' : 'Atom Forge (p⁺, n⁰, e⁻)';
      hintEl.textContent =
        mode === 'quark'
          ? 'Experiment freely! Aim for White (R+G+B) + Charge +1, 0, +2, or -1.'
          : 'Forge ¹H, ²H, ⁴He, or drop a 3rd Electron onto Helium for a hidden rule!';
    }

    // Interactive Physics Target Bar with tappable Charge & Color tooltips!
    if (mode === 'quark') {
      const chargeThirds = chamber.quarks.reduce((s, q) => s + PARTICLES[q.kind].chargeThirds, 0);
      const goalThirds = playMode === 'guided' ? mission.targetChargeThirds : null;
      const chargeMet =
        chamber.quarks.length === 3 &&
        (playMode === 'guided' ? chargeThirds === goalThirds : chargeThirds % 3 === 0);

      const colorCounts = { R: 0, G: 0, B: 0 };
      chamber.quarks.forEach((q) => { colorCounts[q.color] += 1; });
      const colorMet =
        chamber.quarks.length === 3 &&
        colorCounts.R === 1 &&
        colorCounts.G === 1 &&
        colorCounts.B === 1;

      const pips = ['R', 'G', 'B']
        .map((c) => {
          const cls = colorMet ? 'is-neutral' : colorCounts[c] > 0 ? `is-${c}` : '';
          return `<span class="qcd-pip ${cls}" title="${QCD_COLORS[c].name}"></span>`;
        })
        .join('');

      const goalChargeStr = goalThirds !== null ? formatChargeThirds(goalThirds) : 'Whole';

      physicsBarEl.innerHTML = `
        <button type="button" class="readout-trigger ${chargeMet ? 'is-met' : ''}" id="btn-tip-charge" aria-label="Explain Electric Charge">
          <div class="readout-stack">
            <span class="readout-label">Charge</span>
            <span class="readout-val-row">
              <span class="readout-val ${chargeMet ? 'is-target' : ''}" id="readout-charge">${formatChargeThirds(chargeThirds)}</span>
              <span class="readout-goal ${chargeMet ? 'is-target' : ''}">/ Aim ${goalChargeStr}${chargeMet ? ' ✓' : ''}</span>
            </span>
          </div>
          <span class="info-dot" aria-hidden="true">i</span>
        </button>

        <button type="button" class="readout-trigger ${colorMet ? 'is-met' : ''}" id="btn-tip-color" aria-label="Explain Quantum Color">
          <div class="readout-stack">
            <span class="readout-label">Color</span>
            <span class="readout-val-row">
              <span class="qcd-pips" aria-label="Quark color pips">${pips}</span>
              <span class="readout-goal ${colorMet ? 'is-target' : ''}">${colorMet ? 'White ✓' : '→ White'}</span>
            </span>
          </div>
          <span class="info-dot" aria-hidden="true">i</span>
        </button>

        <button type="button" class="clear-chamber-btn" id="btn-clear-chamber" ${pendingCelebration ? 'style="visibility:hidden;"' : ''}>Clear</button>
      `;

      physicsBarEl.querySelector('#btn-tip-charge')?.addEventListener('click', () => {
        soundEngine.playTap();
        openPhysicsTooltip('charge_quark');
      });
      physicsBarEl.querySelector('#btn-tip-color')?.addEventListener('click', () => {
        soundEngine.playTap();
        openPhysicsTooltip('color_qcd');
      });
    } else {
      const netCharge = chamber.protons - chamber.electrons;
      const chargeStr = netCharge > 0 ? `+${netCharge}` : `${netCharge}`;
      const chargeMet = chamber.protons > 0 && netCharge === 0;
      const coreGoalStr = playMode === 'guided' ? mission.targetCoreText : 'Nucleus';
      const coreMet =
        playMode === 'guided'
          ? chamber.protons === mission.targetProtons &&
            (mission.targetNeutrons === 0 || (chamber.neutrons === mission.targetNeutrons && chamber.nucleusFused))
          : chamber.protons > 0;

      physicsBarEl.innerHTML = `
        <button type="button" class="readout-trigger ${coreMet ? 'is-met' : ''}" id="btn-tip-core" aria-label="Explain Atomic Core">
          <div class="readout-stack">
            <span class="readout-label">Core</span>
            <span class="readout-val-row">
              <span class="readout-val ${coreMet ? 'is-target' : ''}" id="readout-core">${chamber.protons}p⁺ ${chamber.neutrons}n⁰</span>
              <span class="readout-goal ${coreMet ? 'is-target' : ''}">/ ${coreGoalStr}</span>
            </span>
          </div>
          <span class="info-dot" aria-hidden="true">i</span>
        </button>

        <button type="button" class="readout-trigger ${chargeMet ? 'is-met' : ''}" id="btn-tip-charge" aria-label="Explain Atom Charge">
          <div class="readout-stack">
            <span class="readout-label">Charge</span>
            <span class="readout-val-row">
              <span class="readout-val ${chargeMet ? 'is-target' : ''}" id="readout-charge">${chargeStr}</span>
              <span class="readout-goal ${chargeMet ? 'is-target' : ''}">/ Aim 0${chargeMet ? ' ✓' : ''}</span>
            </span>
          </div>
          <span class="info-dot" aria-hidden="true">i</span>
        </button>

        <button type="button" class="clear-chamber-btn" id="btn-clear-chamber" ${pendingCelebration ? 'style="visibility:hidden;"' : ''}>Clear</button>
      `;

      physicsBarEl.querySelector('#btn-tip-core')?.addEventListener('click', () => {
        soundEngine.playTap();
        openPhysicsTooltip('core_atom');
      });
      physicsBarEl.querySelector('#btn-tip-charge')?.addEventListener('click', () => {
        soundEngine.playTap();
        openPhysicsTooltip('charge_atom');
      });
    }

    physicsBarEl.querySelector('#btn-clear-chamber')?.addEventListener('click', () => {
      soundEngine.playTap();
      store.resetChamber();
      showToast('Chamber reset. Ready for your next build!', 'ok', 1600);
    });

    // Chamber overlay action button
    if (!pendingCelebration && mode === 'atom' && chamber.protons === 2 && chamber.neutrons === 2 && !chamber.nucleusFused) {
      actionWrapEl.innerHTML = `
        <button type="button" class="fuse-action-btn" id="btn-tunnel-fuse">⚡ Tunnel &amp; Fuse Nucleus</button>
      `;
      actionWrapEl.querySelector('#btn-tunnel-fuse')?.addEventListener('click', () => {
        soundEngine.playTunnelFuse();
        chamberFx.triggerWave('Quantum Tunneling Fusion!', 'rgba(242, 198, 109, ALPHA)');
        store.updateChamber({ nucleusFused: true });
        showToast(
          '<strong>Core Fused!</strong> Quantum tunneling conquered proton repulsion. Drop <strong>2 Electrons</strong> to hit Charge 0!',
          'ok',
          4400
        );
      });
    } else if (!pendingCelebration && playMode === 'sandbox') {
      actionWrapEl.innerHTML = `
        <button type="button" class="clear-chamber-btn" id="btn-switch-sandbox">
          Switch to ${mode === 'quark' ? 'Atom Forge (p⁺ n⁰ e⁻)' : 'Quark Forge (u d g)'}
        </button>
      `;
      actionWrapEl.querySelector('#btn-switch-sandbox')?.addEventListener('click', () => {
        soundEngine.playTap();
        store.setSandboxTab(mode === 'quark' ? 'atom' : 'quark');
      });
    } else {
      actionWrapEl.innerHTML = '';
    }

    // Player-Paced Mini-Success Celebration Card
    if (pendingCelebration) {
      const cel = pendingCelebration;
      const badgeStyle = DISCOVERY_STYLES[cel.id] || DISCOVERY_STYLES.proton;
      const coreNow = getCoreCodexCount(store.getState().discovered);
      const kickerText = cel.isSecret
        ? '★ Secret Trophy Logged in Codex'
        : cel.isNewCodex
          ? `✓ Codex Slot ${coreNow}/${CORE_CODEX_IDS.length} Filled`
          : '✓ Forged & Verified';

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
          <button type="button" class="btn-primary" id="btn-celebration-continue">${cel.ctaLabel}</button>
        </div>
      `;

      drawerEl.querySelector('#btn-celebration-continue')?.addEventListener('click', () => {
        soundEngine.playTap();
        displayedCoreCount = getCoreCodexCount(store.getState().discovered);
        const action = pendingCelebration.action;
        pendingCelebration = null;
        if (action === 'advance') {
          store.advanceMission();
        } else {
          store.resetChamber();
        }
      });
      return;
    }

    // Standard Bottom Fundamental Particle Drawer
    const drawerKinds = mode === 'quark' ? ['up', 'down', 'gluon'] : ['proton', 'neutron', 'electron'];
    const selectedColorHex = QCD_COLORS[chamber.selectedColor]?.hex || QCD_COLORS.R.hex;

    const topRightHtml =
      mode === 'quark'
        ? `
          <div class="qcd-picker" role="group" aria-label="Quark quantum color">
            <span>Color:</span>
            ${['R', 'G', 'B']
              .map(
                (c) =>
                  `<button type="button" class="qcd-swatch ${chamber.selectedColor === c ? 'is-selected' : ''}" data-color="${c}" id="swatch-${c}" aria-label="${QCD_COLORS[c].name} color charge">${c}</button>`
              )
              .join('')}
          </div>
        `
        : `<span style="font-size:0.72rem;color:var(--ink-secondary);">Tap or drag into chamber</span>`;

    drawerEl.innerHTML = `
      <div class="drawer-topbar">
        <span class="drawer-title">Particle Drawer</span>
        ${topRightHtml}
      </div>
      <div class="drawer-grid cols-3">
        ${drawerKinds
          .map((kind) => {
            const p = PARTICLES[kind];
            const showDot = kind === 'up' || kind === 'down';
            return `
              <button
                type="button"
                class="particle-tile"
                data-kind="${kind}"
                id="drawer-tile-${kind}"
                aria-label="${p.name}, charge ${p.chargeLabel}"
              >
                ${showDot ? `<span class="p-qcd-dot" style="background:${selectedColorHex};"></span>` : ''}
                <span class="p-sym">${p.symbol}</span>
                <span class="p-name">${p.name}</span>
                <span class="p-charge">${p.chargeLabel}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    `;

    drawerEl.querySelectorAll('.qcd-swatch').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundEngine.playTap();
        store.setSelectedColor(btn.getAttribute('data-color'));
      });
    });

    drawerEl.querySelectorAll('.particle-tile').forEach((tile) => {
      const kind = tile.getAttribute('data-kind');
      const detach = attachParticleControl(tile, {
        onDragStart: () => soundEngine.playTap(),
        onTap: () => handleParticleUse(kind),
        onDrop: (_dx, dy) => {
          const drawerTop = drawerEl.getBoundingClientRect().top;
          if (dy >= drawerTop + 8) return false;
          return handleParticleUse(kind);
        },
      });
      drawerCleanups.push(detach);
    });
  }

  container.querySelector('#btn-forge-back')?.addEventListener('click', () => {
    soundEngine.playTap();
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

  const unsub = store.subscribe((next) => {
    if (next.screen !== 'play') return;
    renderUI();
  });
  cleanups.push(unsub);
  cleanups.push(() => {
    activeFlights.forEach((fn) => fn());
    activeFlights = [];
    drawerCleanups.forEach((fn) => fn());
    window.clearTimeout(toastTimer);
  });

  renderUI();

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
