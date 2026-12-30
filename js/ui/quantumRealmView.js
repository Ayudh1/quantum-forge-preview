import { QUANTUM_REALMS, getQuantumRealmById } from '../data/realmsData.js';
import { store } from '../state/store.js';
import { soundEngine } from '../audio/soundEngine.js';
import { openRealmFactModal, renderMuteIcon } from './codexModal.js';
import { createTunnelRealm } from '../realms/realmTunnel.js';
import { createPolarizeRealm } from '../realms/realmPolarize.js';
import { createSlitRealm } from '../realms/realmSlit.js';
import { createLaserRealm } from '../realms/realmLaser.js';
import { createGripRealm } from '../realms/realmGrip.js';
import { createChillRealm } from '../realms/realmChill.js';
import { createDecayRealm } from '../realms/realmDecay.js';

export function mountQuantumRealmView(container) {
  const initialState = store.getState();
  const realmId = initialState.activeRealmId || 'tunnel';
  const realm = getQuantumRealmById(realmId);
  let stageIndex = Math.max(0, Math.min(realm.totalStages - 1, initialState.activeRealmStage || 0));

  const realmIdx = QUANTUM_REALMS.findIndex((r) => r.id === realm.id);
  const nextRealm = realmIdx >= 0 && realmIdx + 1 < QUANTUM_REALMS.length ? QUANTUM_REALMS[realmIdx + 1] : null;

  const stageLabels =
    realm.id === 'decay'
      ? ['Boss: U-238', 'Endless']
      : Array.from({ length: realm.totalStages }, (_, idx) => `${idx + 1}`);

  container.innerHTML = `
    <div class="view-screen realm-screen" data-realm="${realm.id}">
      <header class="forge-topbar realm-topbar">
        <button type="button" class="back-btn" id="btn-realm-home">← Home</button>
        <div class="realm-title-pill is-${realm.accent}">
          <span class="realm-pill-icon">${realm.icon}</span>
          <span>L${realm.level} · ${realm.title}</span>
        </div>
        <div class="header-actions">
          <button type="button" class="icon-btn realm-fact-btn" id="btn-realm-fact" aria-label="Physics Fact" title="Real Physics">?</button>
          <button type="button" class="icon-btn" id="btn-realm-mute" aria-label="Toggle audio">
            ${renderMuteIcon(initialState.muted)}
          </button>
        </div>
      </header>

      <section class="realm-hud-card" id="realm-hud-card">
        <div class="realm-hud-top">
          <div class="realm-stage-pills" id="realm-stage-pills">
            ${realm.id !== 'decay' ? '<span class="realm-stage-prefix">Stage</span>' : ''}
            ${stageLabels
              .map(
                (lbl, idx) =>
                  `<button type="button" class="realm-stage-pill ${idx === stageIndex ? 'is-active' : ''}" data-stage="${idx}">${lbl}</button>`
              )
              .join('')}
          </div>
          <div class="realm-hud-right">
            <span class="realm-streak-pill is-hidden" id="realm-streak-pill"></span>
            <button type="button" class="clear-chamber-btn" id="btn-realm-reset" aria-label="Restart Stage">↺ Reset</button>
          </div>
        </div>
        <div class="realm-hud-goal-row">
          <span class="realm-goal-title" id="realm-goal-title">Loading...</span>
          <span class="realm-metric-badge" id="realm-metric-badge">0%</span>
        </div>
        <div class="realm-progress-track">
          <div class="realm-progress-fill is-${realm.accent}" id="realm-progress-fill" style="width:0%;"></div>
        </div>
      </section>

      <section class="chamber-arena realm-arena" id="realm-arena">
        <canvas id="realm-canvas" class="quantum-canvas realm-canvas"></canvas>
        <div class="coach-strip realm-coach is-hidden" id="realm-coach"></div>
        <div class="forge-toast" id="realm-toast"></div>
        <div class="win-pop-banner realm-result-banner" id="realm-result-banner" aria-live="assertive"></div>
      </section>

      <footer class="particle-drawer realm-controls-dock" id="realm-controls-dock"></footer>
    </div>
  `;

  const canvas = container.querySelector('#realm-canvas');
  const ctx = canvas.getContext('2d');
  const goalTitleEl = container.querySelector('#realm-goal-title');
  const metricBadgeEl = container.querySelector('#realm-metric-badge');
  const progressFillEl = container.querySelector('#realm-progress-fill');
  const streakPillEl = container.querySelector('#realm-streak-pill');
  const stagePillsEl = container.querySelector('#realm-stage-pills');
  const coachEl = container.querySelector('#realm-coach');
  const toastEl = container.querySelector('#realm-toast');
  const resultBannerEl = container.querySelector('#realm-result-banner');
  const controlsDockEl = container.querySelector('#realm-controls-dock');
  const muteBtn = container.querySelector('#btn-realm-mute');

  const reducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const bgStars = Array.from({ length: 32 }, (_, i) => ({
    xFrac: ((i * 37 + 13) % 97) / 97,
    yFrac: ((i * 53 + 29) % 97) / 97,
    r: 0.9 + (i % 3) * 0.65,
    phase: i * 1.13,
    hue: ['#ffe066', '#48e5ff', '#ff8fab', '#c77dff', '#72efdd'][i % 5],
  }));

  let rafId = 0;
  let lastFrameAt = performance.now();
  let canvasW = 360;
  let canvasH = 380;
  let toastTimer = 0;
  let hitStopUntil = 0;
  let shakeState = { intensity: 0, startedAt: 0, duration: 260 };
  let confetti = [];
  let floatTexts = [];
  let shockRings = [];
  let engine = null;
  let savedControlsHtml = '';
  let resultActive = false;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    if (w === canvasW && h === canvasH && canvas.width > 0) return;
    canvasW = w;
    canvasH = h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function refreshStagePills() {
    const prog = store.getState().realmProgress?.[realm.id] || {};
    const cleared = Array.isArray(prog.clearedStages) ? prog.clearedStages : [];
    stagePillsEl.querySelectorAll('.realm-stage-pill').forEach((btn) => {
      const idx = Number(btn.getAttribute('data-stage'));
      btn.classList.toggle('is-active', idx === stageIndex);
      btn.classList.toggle('is-cleared', cleared.includes(idx));
      const baseLbl = stageLabels[idx] || `Stage ${idx + 1}`;
      btn.textContent = cleared.includes(idx) ? `✓ ${baseLbl}` : baseLbl;
    });
  }

  function showToast(text, kind = 'ok') {
    window.clearTimeout(toastTimer);
    toastEl.textContent = text;
    toastEl.classList.remove('is-warn', 'is-secret', 'is-visible');
    if (kind === 'warn') toastEl.classList.add('is-warn');
    else if (kind === 'secret') toastEl.classList.add('is-secret');
    toastEl.classList.add('is-visible');
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  function spawnConfetti(originX, originY, count = 48) {
    const palette = ['#ffd93d', '#ff4d6d', '#2ee59d', '#38b6ff', '#c77dff', '#ffffff', '#ff9f43'];
    const now = performance.now();
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 1.8 + Math.random() * 4.5;
      confetti.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        size: 4 + Math.random() * 4.2,
        color: palette[i % palette.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.24,
        born: now,
        life: 1100 + Math.random() * 550,
      });
    }
  }

  function spawnFloatText(text, x, y, color = '#ffe066') {
    floatTexts.push({
      text,
      x,
      y,
      color,
      born: performance.now(),
      life: 950,
    });
  }

  function spawnRing(x, y, color = '#48e5ff', maxR = 76) {
    shockRings.push({
      x,
      y,
      color,
      maxR,
      born: performance.now(),
      life: 520,
    });
  }

  function triggerShake(intensity = 6, duration = 260) {
    if (reducedMotion) return;
    shakeState = { intensity, startedAt: performance.now(), duration };
  }

  function triggerHitStop(ms = 40) {
    if (reducedMotion) return;
    hitStopUntil = performance.now() + ms;
  }

  function hideResult() {
    resultActive = false;
    resultBannerEl.classList.remove('is-showing');
    resultBannerEl.innerHTML = '';
  }

  function showResult({
    won = true,
    kicker = 'Stage Complete!',
    title = 'Awesome!',
    sub = '',
    primaryLabel = null,
    onPrimary = null,
    secondaryLabel = 'Replay',
    onSecondary = null,
    bestScore = 0,
    starForged = false,
    bossCleared = false,
  }) {
    resultActive = true;
    if (won) {
      store.recordRealmStageClear(realm.id, stageIndex, { bestScore, starForged, bossCleared });
      refreshStagePills();
      spawnConfetti(canvasW * 0.5, canvasH * 0.42, 54);
    } else if (bestScore > 0) {
      store.recordRealmStageClear(realm.id, -1, { bestScore });
    }

    const hasNextStage = stageIndex + 1 < realm.totalStages;
    const nextStageLabel =
      realm.id === 'decay' ? stageLabels[stageIndex + 1] : `Stage ${stageIndex + 2}`;
    const defaultPrimaryLabel = won
      ? hasNextStage
        ? `Next: ${nextStageLabel} →`
        : nextRealm
          ? `Level ${nextRealm.level}: ${nextRealm.title} →`
          : 'Back to Home Hub'
      : 'Try Again ↺';

    const resolvedPrimaryLabel = primaryLabel || defaultPrimaryLabel;

    resultBannerEl.innerHTML = `
      <div class="win-pop-card ${won ? '' : 'is-retry-card'}">
        <div class="win-pop-kicker">${kicker}</div>
        <h3 class="win-pop-title">${title}</h3>
        ${sub ? `<p class="win-pop-sub">${sub}</p>` : ''}
      </div>
    `;
    resultBannerEl.classList.add('is-showing');

    controlsDockEl.innerHTML = `
      <div class="realm-result-actions">
        <button type="button" class="btn-primary" id="btn-realm-result-primary">${resolvedPrimaryLabel}</button>
        ${
          secondaryLabel
            ? `<button type="button" class="btn-secondary realm-result-sec" id="btn-realm-result-secondary">${secondaryLabel}</button>`
            : ''
        }
      </div>
    `;

    controlsDockEl.querySelector('#btn-realm-result-primary')?.addEventListener('click', () => {
      soundEngine.playTap();
      if (typeof onPrimary === 'function') {
        hideResult();
        onPrimary();
        return;
      }
      if (won) {
        if (hasNextStage) {
          mountStage(stageIndex + 1);
        } else if (nextRealm) {
          store.startRealm(nextRealm.id, 0);
        } else {
          store.setScreen('home');
        }
      } else {
        mountStage(stageIndex);
      }
    });

    controlsDockEl.querySelector('#btn-realm-result-secondary')?.addEventListener('click', () => {
      soundEngine.playTap();
      if (typeof onSecondary === 'function') {
        hideResult();
        onSecondary();
      } else {
        mountStage(stageIndex);
      }
    });
  }

  function createEngineForRealm(api) {
    if (realm.id === 'tunnel') return createTunnelRealm(api);
    if (realm.id === 'polarize') return createPolarizeRealm(api);
    if (realm.id === 'slit') return createSlitRealm(api);
    if (realm.id === 'laser') return createLaserRealm(api);
    if (realm.id === 'grip') return createGripRealm(api);
    if (realm.id === 'chill') return createChillRealm(api);
    if (realm.id === 'decay') return createDecayRealm(api);
    return createTunnelRealm(api);
  }

  function mountStage(nextIdx) {
    soundEngine.stopFuseCharge();
    if (engine && typeof engine.destroy === 'function') {
      engine.destroy();
    }
    stageIndex = Math.max(0, Math.min(realm.totalStages - 1, nextIdx));
    hideResult();
    confetti = [];
    floatTexts = [];
    shockRings = [];
    coachEl.classList.add('is-hidden');
    streakPillEl.classList.add('is-hidden');
    refreshStagePills();

    const api = {
      realm,
      stageIndex,
      getSize: () => ({ w: canvasW, h: canvasH }),
      setHud: ({ goalTitle, metricText, progressPct, streakText }) => {
        if (goalTitle !== undefined) goalTitleEl.textContent = goalTitle;
        if (metricText !== undefined) metricBadgeEl.textContent = metricText;
        if (progressPct !== undefined) {
          const pct = Math.max(0, Math.min(100, progressPct));
          progressFillEl.style.width = `${pct}%`;
        }
        if (streakText !== undefined) {
          if (streakText) {
            streakPillEl.textContent = streakText;
            streakPillEl.classList.remove('is-hidden');
          } else {
            streakPillEl.classList.add('is-hidden');
          }
        }
      },
      setCoach: (badge, htmlText, ready = false) => {
        if (!htmlText) {
          coachEl.classList.add('is-hidden');
          return;
        }
        coachEl.innerHTML = `<span class="coach-badge">${badge}</span><span>${htmlText}</span>`;
        coachEl.classList.toggle('is-ready', Boolean(ready));
        coachEl.classList.remove('is-hidden');
      },
      setControlsHtml: (html) => {
        savedControlsHtml = html;
        if (!resultActive) {
          controlsDockEl.innerHTML = html;
        }
        return controlsDockEl;
      },
      getControlsEl: () => controlsDockEl,
      showToast,
      showResult,
      hideResult,
      triggerShake,
      triggerHitStop,
      spawnConfetti,
      spawnFloatText,
      spawnRing,
      selectStage: (idx) => mountStage(idx),
      goNextRealm: () => {
        if (nextRealm) store.startRealm(nextRealm.id, 0);
        else store.setScreen('home');
      },
      sound: soundEngine,
      store,
    };

    engine = createEngineForRealm(api);
  }

  // Unified pointer + 2-finger pinch support on the canvas
  const activePointers = new Map();
  let lastPinchDist = null;

  function toCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  function onPointerDown(e) {
    if (resultActive) return;
    canvas.setPointerCapture?.(e.pointerId);
    const pt = toCanvasCoords(e);
    activePointers.set(e.pointerId, pt);
    if (activePointers.size === 2) {
      const pts = [...activePointers.values()];
      lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    }
    engine?.onPointerDown?.(pt.x, pt.y, e, activePointers.size);
  }

  function onPointerMove(e) {
    if (resultActive) return;
    const pt = toCanvasCoords(e);
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, pt);
      if (activePointers.size === 2) {
        const pts = [...activePointers.values()];
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (lastPinchDist !== null) {
          engine?.onPinch?.(dist - lastPinchDist, dist);
        }
        lastPinchDist = dist;
      }
    }
    engine?.onPointerMove?.(pt.x, pt.y, e, activePointers.size);
  }

  function onPointerUp(e) {
    const pt = toCanvasCoords(e);
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) lastPinchDist = null;
    if (!resultActive) {
      engine?.onPointerUp?.(pt.x, pt.y, e, activePointers.size);
    }
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);

  // Header & HUD button handlers
  container.querySelector('#btn-realm-home')?.addEventListener('click', () => {
    soundEngine.playTap();
    soundEngine.stopFuseCharge();
    store.setScreen('home');
  });

  container.querySelector('#btn-realm-fact')?.addEventListener('click', () => {
    soundEngine.playTap();
    openRealmFactModal(realm);
  });

  muteBtn?.addEventListener('click', () => {
    const m = store.toggleMute();
    muteBtn.innerHTML = renderMuteIcon(m);
    if (!m) soundEngine.playTap();
  });

  container.querySelector('#btn-realm-reset')?.addEventListener('click', () => {
    soundEngine.playEject();
    mountStage(stageIndex);
  });

  stagePillsEl.querySelectorAll('.realm-stage-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      const idx = Number(btn.getAttribute('data-stage'));
      mountStage(idx);
    });
  });

  function drawOverlayFx(now) {
    // Shockwave rings
    shockRings = shockRings.filter((r) => now - r.born < r.life);
    for (const r of shockRings) {
      const p = (now - r.born) / r.life;
      const rad = 10 + p * r.maxR;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p) * 0.85;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = Math.max(1.2, 4 * (1 - p));
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Confetti
    confetti = confetti.filter((c) => now - c.born < c.life);
    for (const c of confetti) {
      c.x += c.vx;
      c.y += c.vy;
      c.vy += 0.12;
      c.rot += c.vrot;
      const alpha = Math.max(0, 1 - (now - c.born) / c.life);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.size / 2, -c.size / 3, c.size, c.size * 0.65);
      ctx.restore();
    }

    // Floating callouts
    floatTexts = floatTexts.filter((f) => now - f.born < f.life);
    for (const f of floatTexts) {
      const p = (now - f.born) / f.life;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p * 1.15);
      ctx.font = '900 13.5px "SF Pro Rounded", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(12, 8, 36, 0.9)';
      ctx.lineWidth = 4;
      const yy = f.y - p * 34;
      ctx.strokeText(f.text, f.x, yy);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, yy);
      ctx.restore();
    }
  }

  function frame(now) {
    resizeCanvas();
    const rawDt = Math.min(0.05, Math.max(0.001, (now - lastFrameAt) / 1000));
    lastFrameAt = now;

    if (now >= hitStopUntil) {
      engine?.update?.(rawDt, now, canvasW, canvasH);
    }

    ctx.clearRect(0, 0, canvasW, canvasH);
    ctx.save();

    // Screen shake
    if (shakeState.intensity > 0 && now - shakeState.startedAt < shakeState.duration) {
      const p = 1 - (now - shakeState.startedAt) / shakeState.duration;
      const mag = shakeState.intensity * p;
      ctx.translate((Math.random() - 0.5) * 2 * mag, (Math.random() - 0.5) * 2 * mag);
    }

    // Cosmic starfield motes
    for (const s of bgStars) {
      const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.002 + s.phase));
      ctx.fillStyle = s.hue;
      ctx.globalAlpha = tw * 0.55;
      ctx.beginPath();
      ctx.arc(s.xFrac * canvasW, s.yFrac * canvasH, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    engine?.draw?.(ctx, now, canvasW, canvasH);
    drawOverlayFx(now);

    ctx.restore();
    rafId = window.requestAnimationFrame(frame);
  }

  mountStage(stageIndex);
  rafId = window.requestAnimationFrame(frame);

  return () => {
    window.cancelAnimationFrame(rafId);
    window.clearTimeout(toastTimer);
    window.removeEventListener('resize', resizeCanvas);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
    soundEngine.stopFuseCharge();
    engine?.destroy?.();
  };
}
