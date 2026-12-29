import {
  CODEX_CATALOG,
  CORE_CODEX_IDS,
  DISCOVERY_STYLES,
  ROADMAP_LEVELS,
  getCoreCodexCount,
} from '../data/physicsData.js';
import { store } from '../state/store.js';
import { soundEngine } from '../audio/soundEngine.js';
import {
  openCodexModal,
  openRoadmapPreview,
  renderCodexPillInner,
  renderMuteIcon,
} from './codexModal.js';

export function mountHomeView(container) {
  const state = store.getState();
  const coreCount = getCoreCodexCount(state.discovered);
  const corePct = Math.round((coreCount / CORE_CODEX_IDS.length) * 100);
  const isRound1Filled = coreCount >= CORE_CODEX_IDS.length;

  const coreEntries = CODEX_CATALOG.filter((c) => !c.secret);
  const slotsHtml = coreEntries
    .map((entry) => {
      const filled = state.discovered.includes(entry.id);
      const orbBg = filled ? (DISCOVERY_STYLES[entry.id]?.bg || 'var(--accent-primary)') : '';
      return `
        <div class="hero-slot ${filled ? 'is-filled' : ''}">
          <span class="hero-slot-orb" style="${filled ? `background:${orbBg};` : ''}">${filled ? entry.symbol : '?'}</span>
          <span class="hero-slot-name">${filled ? entry.name : 'Locked'}</span>
        </div>
      `;
    })
    .join('');

  const roadmapHtml = ROADMAP_LEVELS.map((lv) => {
    const isRound2Unlocked = lv.number === '02' && isRound1Filled;
    return `
      <button type="button" class="roadmap-card" data-roadmap-num="${lv.number}" id="roadmap-lv-${lv.number}">
        <span class="roadmap-num">${lv.number}</span>
        <div class="roadmap-meta">
          <h3>${lv.title}</h3>
          <p>${lv.subtitle}</p>
        </div>
        <span class="roadmap-tag" style="${isRound2Unlocked ? 'color:var(--accent-primary);border-color:var(--line-warm);' : ''}">
          ${isRound2Unlocked ? 'Unlocked!' : 'Locked'}
        </span>
      </button>
    `;
  }).join('');

  container.innerHTML = `
    <div class="view-screen">
      <div class="view-scroll">
        <header class="home-header">
          <div>
            <h1 class="brand-title">Quantum Forge</h1>
            <p class="brand-sub">Smash quarks, spark atoms, and fill your Universe Codex to unlock new rounds.</p>
          </div>
          <div class="header-actions">
            <button type="button" class="codex-pill-btn" id="btn-open-codex" aria-label="Open Universe Codex">
              ${renderCodexPillInner(coreCount)}
            </button>
            <button type="button" class="icon-btn" id="btn-home-mute" aria-label="Toggle audio">
              ${renderMuteIcon(state.muted)}
            </button>
          </div>
        </header>

        <section class="hero-mission-card" id="hero-level-1">
          <div class="hero-top">
            <span class="hero-kicker">Round 01 · Forge Matter</span>
            <span class="hero-stats">${isRound1Filled ? '★ Codex Complete' : `${coreCount}/4 Codex Filled`}</span>
          </div>
          <div>
            <h2 class="hero-title">From Quarks to Your First Atoms</h2>
            <p class="hero-desc">Fill all 4 Round 1 Codex slots to unlock Round 2: Light, Neon &amp; Lasers.</p>
          </div>

          <div class="hero-codex-box" id="hero-codex-preview">
            <div class="hero-codex-head">
              <strong>Round 1 Codex Goal</strong>
              <span>${coreCount}/${CORE_CODEX_IDS.length} Filled</span>
            </div>
            <div class="codex-progress-track">
              <div class="codex-progress-fill" style="width:${corePct}%;"></div>
            </div>
            <div class="hero-slot-row">${slotsHtml}</div>
          </div>

          <div class="report-actions">
            <button type="button" class="btn-primary" id="btn-start-guided">
              ${isRound1Filled ? 'Replay Round 1: Forge Matter' : 'Play Round 1: Fill the Codex'}
            </button>
            <button type="button" class="btn-secondary" id="btn-start-sandbox">Free Particle Sandbox</button>
          </div>
        </section>

        <div class="section-label">
          <h2>Next Rounds</h2>
          <span>Fill Codex to Unlock</span>
        </div>
        <div class="roadmap-list">${roadmapHtml}</div>
      </div>
    </div>
  `;

  container.querySelector('#btn-open-codex')?.addEventListener('click', () => {
    soundEngine.playTap();
    openCodexModal();
  });

  const muteBtn = container.querySelector('#btn-home-mute');
  muteBtn?.addEventListener('click', () => {
    const m = store.toggleMute();
    muteBtn.innerHTML = renderMuteIcon(m);
    if (!m) soundEngine.playTap();
  });

  container.querySelector('#btn-start-guided')?.addEventListener('click', () => {
    soundEngine.playTap();
    store.startGuidedRun();
  });

  container.querySelector('#btn-start-sandbox')?.addEventListener('click', () => {
    soundEngine.playTap();
    store.startSandbox('quark');
  });

  container.querySelectorAll('.roadmap-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      const num = btn.getAttribute('data-roadmap-num');
      const lv = ROADMAP_LEVELS.find((item) => item.number === num);
      if (lv) openRoadmapPreview(lv);
    });
  });

  return () => {};
}
