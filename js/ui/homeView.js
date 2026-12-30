import {
  CODEX_CATALOG,
  CORE_CODEX_IDS,
  DISCOVERY_STYLES,
  LEVEL1_CORE_IDS,
  LEVEL2_CORE_IDS,
  ROADMAP_LEVELS,
  getCoreCodexCount,
  getLevel1Count,
  getLevel2Count,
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
  const l1Count = getLevel1Count(state.discovered);
  const l2Count = getLevel2Count(state.discovered);
  const totalCore = getCoreCodexCount(state.discovered);
  const bonusCount = (state.bonusElements || []).length;
  const l1Done = l1Count >= LEVEL1_CORE_IDS.length;
  const l2Done = l2Count >= LEVEL2_CORE_IDS.length;
  const l1Pct = Math.round((l1Count / LEVEL1_CORE_IDS.length) * 100);
  const l2Pct = Math.round((l2Count / LEVEL2_CORE_IDS.length) * 100);

  const l1Entries = CODEX_CATALOG.filter((c) => !c.secret && c.level === 1);
  const l2Entries = CODEX_CATALOG.filter((c) => !c.secret && c.level === 2);

  function renderSlots(entries, isFive = false) {
    return `
      <div class="hero-slot-row ${isFive ? 'is-five' : ''}">
        ${entries
          .map((entry) => {
            const filled = state.discovered.includes(entry.id);
            const orbBg = filled ? (DISCOVERY_STYLES[entry.id]?.bg || 'var(--accent-gold)') : '';
            return `
              <div class="hero-slot ${filled ? 'is-filled' : ''}">
                <span class="hero-slot-orb" style="${filled ? `background:${orbBg};` : ''}">${filled ? entry.symbol : '?'}</span>
                <span class="hero-slot-name">${filled ? entry.shortName : 'Locked'}</span>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  const roadmapHtml = ROADMAP_LEVELS.map((lv) => {
    const isL3Unlocked = lv.number === '03' && l2Done;
    return `
      <button type="button" class="roadmap-card" data-roadmap-num="${lv.number}" id="roadmap-lv-${lv.number}">
        <span class="roadmap-num">${lv.number}</span>
        <div class="roadmap-meta">
          <h3>${lv.title}</h3>
          <p>${lv.subtitle}</p>
        </div>
        <span class="roadmap-tag" style="${isL3Unlocked ? 'color:var(--accent-mint);border-color:var(--line-mint);' : ''}">
          ${isL3Unlocked ? 'Unlocked!' : 'Locked'}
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
            <p class="brand-sub">Mix quarks, build 2 · 8 · 8 electron clouds, and collect elements like a Pokédex!</p>
          </div>
          <div class="header-actions">
            <button type="button" class="codex-pill-btn" id="btn-open-codex" aria-label="Open Universe Codex">
              ${renderCodexPillInner(totalCore, CORE_CODEX_IDS.length, bonusCount)}
            </button>
            <button type="button" class="icon-btn" id="btn-home-mute" aria-label="Toggle audio">
              ${renderMuteIcon(state.muted)}
            </button>
          </div>
        </header>

        <section class="hero-mission-card" id="hero-level-1">
          <div class="hero-top">
            <span class="hero-kicker">★ Level 1 · Learn Quarks</span>
            <span class="hero-stats">${l1Done ? '✓ Complete!' : `${l1Count}/${LEVEL1_CORE_IDS.length} Built`}</span>
          </div>
          <div>
            <h2 class="hero-title">Build Atom Building Blocks</h2>
            <p class="hero-desc">Mix Red + Green + Blue quarks into White and forge a Proton and Neutron.</p>
          </div>

          <div class="hero-codex-box">
            <div class="hero-codex-head">
              <strong>Level 1 Codex</strong>
              <span>${l1Count}/${LEVEL1_CORE_IDS.length} Filled</span>
            </div>
            <div class="codex-progress-track">
              <div class="codex-progress-fill" style="width:${l1Pct}%;"></div>
            </div>
            ${renderSlots(l1Entries, false)}
          </div>

          <button type="button" class="btn-primary" id="btn-start-level-1">
            ${l1Done ? 'Replay Level 1: Quarks' : 'Play Level 1: Learn Quarks →'}
          </button>
        </section>

        <section class="hero-mission-card is-level-2-card ${l1Done ? '' : 'is-locked-level'}" id="hero-level-2">
          <div class="hero-top">
            <span class="hero-kicker is-cyan">⚡ Level 2 · Build Elements</span>
            <span class="hero-stats">${l2Done ? '★ Complete!' : l1Done ? `${l2Count}/${LEVEL2_CORE_IDS.length} Built` : 'Complete Lvl 1'}</span>
          </div>
          <div>
            <h2 class="hero-title">Forge Real Elements &amp; Pokédex</h2>
            <p class="hero-desc">Craft Hydrogen isotopes, Helium-4, and Carbon, plus invent ANY bonus element you want!</p>
          </div>

          <div class="hero-codex-box">
            <div class="hero-codex-head">
              <strong>Level 2 Story Codex</strong>
              <span>${l2Count}/${LEVEL2_CORE_IDS.length} Filled${bonusCount > 0 ? ` · +${bonusCount} Bonus` : ''}</span>
            </div>
            <div class="codex-progress-track">
              <div class="codex-progress-fill is-cyan" style="width:${l2Pct}%;"></div>
            </div>
            ${renderSlots(l2Entries, true)}
          </div>

          <button type="button" class="${l1Done ? 'btn-cyan' : 'btn-secondary'}" id="btn-start-level-2">
            ${l1Done ? (l2Done ? 'Replay Level 2: Elements' : 'Play Level 2: Build Elements →') : 'Start Level 1 First to Unlock'}
          </button>
        </section>

        <button type="button" class="btn-secondary" id="btn-start-sandbox">
          🧪 Particle Sandbox &amp; Element Pokédex${bonusCount > 0 ? ` (${bonusCount} Bonus)` : ''}
        </button>

        <div class="section-label">
          <h2>Coming Up Next</h2>
          <span>Quantum Physics Realms</span>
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

  container.querySelector('#btn-start-level-1')?.addEventListener('click', () => {
    soundEngine.playTap();
    store.startLevel(1);
  });

  container.querySelector('#btn-start-level-2')?.addEventListener('click', () => {
    soundEngine.playTap();
    store.startLevel(l1Done ? 2 : 1);
  });

  container.querySelector('#btn-start-sandbox')?.addEventListener('click', () => {
    soundEngine.playTap();
    store.startSandbox('atom');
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
