import {
  CODEX_CATALOG,
  CORE_CODEX_IDS,
  DISCOVERY_STYLES,
  LEVEL1_CORE_IDS,
  LEVEL2_CORE_IDS,
  getCoreCodexCount,
  getDailyPuzzleForDate,
  getElementByProtons,
  getLevel1Count,
  getLevel2Count,
  getUnlockedBricks,
  getUtcDateKey,
} from '../data/physicsData.js';
import { QUANTUM_REALMS } from '../data/realmsData.js';
import { store } from '../state/store.js';
import { soundEngine } from '../audio/soundEngine.js';
import {
  buildDailyShareText,
  openCodexModal,
  renderCodexPillInner,
  renderMuteIcon,
  shareTextWithFallback,
} from './codexModal.js';

export function mountHomeView(container) {
  const state = store.getState();
  const l1Count = getLevel1Count(state.discovered);
  const l2Count = getLevel2Count(state.discovered);
  const totalCore = getCoreCodexCount(state.discovered);
  const bonusCount = (state.bonusElements || []).length;
  const starCount = (state.starForged || []).length;
  const l1Done = l1Count >= LEVEL1_CORE_IDS.length;
  const l2Done = l2Count >= LEVEL2_CORE_IDS.length;
  const l1Pct = Math.round((l1Count / LEVEL1_CORE_IDS.length) * 100);
  const l2Pct = Math.round((l2Count / LEVEL2_CORE_IDS.length) * 100);

  const orbit = store.getWeeklyOrbitStats();
  const todayKey = getUtcDateKey(0);
  const todayPuzzle = getDailyPuzzleForDate(todayKey);
  const todayResult = state.dailyResults?.[todayKey] || null;
  const recentKeys = [
    { key: todayKey, label: 'Today' },
    { key: getUtcDateKey(-1), label: 'Yesterday' },
    { key: getUtcDateKey(-2), label: '2d ago' },
  ];

  const unlockedBricks = getUnlockedBricks(state);
  const pinnedEl = state.pinnedBountyZ ? getElementByProtons(state.pinnedBountyZ) : null;

  const l1Entries = CODEX_CATALOG.filter((c) => !c.secret && c.level === 1);
  const l2Entries = CODEX_CATALOG.filter((c) => !c.secret && c.level === 2);

  function renderOrbStrip(entries) {
    return `
      <div class="native-orb-strip">
        ${entries
          .map((entry) => {
            const filled = state.discovered.includes(entry.id);
            const orbBg = filled ? (DISCOVERY_STYLES[entry.id]?.bg || 'var(--accent-gold)') : '';
            return `
              <div class="native-orb-pill ${filled ? 'is-filled' : ''}" title="${entry.name}">
                <span class="native-orb-dot" style="${filled ? `background:${orbBg};` : ''}">${filled ? entry.symbol : '?'}</span>
                <span class="native-orb-lbl">${filled ? entry.shortName : '···'}</span>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  const orbitDotsHtml = [0, 1, 2]
    .map((idx) => `<span class="orbit-dot ${idx < orbit.weekDays ? 'is-lit' : ''}"></span>`)
    .join('');

  const realmProgress = state.realmProgress || {};
  const realmsHtml = QUANTUM_REALMS.map((lv) => {
    const prog = realmProgress[lv.id] || {};
    const clearedCount = Array.isArray(prog.clearedStages) ? prog.clearedStages.length : 0;
    const isAllCleared = clearedCount >= lv.totalStages;
    let ctaText = 'Play →';
    if (lv.id === 'decay') {
      if (prog.bossCleared && prog.bestScore > 0) ctaText = `👑 Best ${prog.bestScore}`;
      else if (prog.bossCleared) ctaText = '👑 Boss Cleared';
      else if (prog.bestScore > 0) ctaText = `🔥 Best ${prog.bestScore}`;
      else ctaText = 'Arcade →';
    } else if (clearedCount > 0) {
      ctaText = isAllCleared ? `★ ${clearedCount}/${lv.totalStages}` : `${clearedCount}/${lv.totalStages} →`;
    }
    return `
      <button type="button" class="realm-home-card ${lv.isArcade ? 'is-arcade-featured' : ''}" data-realm-id="${lv.id}" id="btn-realm-${lv.id}">
        <span class="realm-home-badge is-${lv.accent}">
          <span class="r-ico">${lv.icon}</span>
          <span>${lv.number}</span>
        </span>
        <div class="realm-home-meta">
          <h3>${lv.title}</h3>
          <span class="realm-home-tag">${lv.shortTag}</span>
        </div>
        <span class="realm-home-cta ${isAllCleared || prog.bossCleared ? 'is-cleared' : ''}">${ctaText}</span>
      </button>
    `;
  }).join('');

  container.innerHTML = `
    <div class="view-screen">
      <div class="view-scroll home-native-scroll">
        <header class="home-header is-single-row">
          <h1 class="brand-title is-single-row">Quantum Forge</h1>
          <div class="header-actions">
            <button type="button" class="codex-pill-btn" id="btn-open-codex" aria-label="Open Universe Codex">
              ${renderCodexPillInner(totalCore, CORE_CODEX_IDS.length, bonusCount)}
            </button>
            <button type="button" class="icon-btn" id="btn-home-mute" aria-label="Toggle audio">
              ${renderMuteIcon(state.muted)}
            </button>
          </div>
        </header>

        <div class="weekly-orbit-bar" id="weekly-orbit-bar">
          <div class="weekly-orbit-left">
            <div class="orbit-dots" aria-hidden="true">${orbitDotsHtml}</div>
            <span class="weekly-orbit-text">${Math.min(orbit.weekDays, orbit.weekGoal)}/${orbit.weekGoal} Weekly Orbit</span>
          </div>
          <span class="weekly-orbit-sub">${orbit.totalLabDays}d${starCount > 0 ? ` · ★ ${starCount}` : ''}</span>
        </div>

        <section class="daily-hero-card is-spacious" id="daily-mystery-card">
          <div class="hero-top">
            <span class="hero-kicker is-violet">📅 Daily #${todayPuzzle.puzzleNumber}</span>
            <span class="hero-stats">${todayResult ? (todayResult.solved ? `✓ ${todayResult.tries}/5` : 'Done') : '5 Tries'}</span>
          </div>
          <div class="daily-riddle-box">"${todayPuzzle.riddle}"</div>
          <div class="daily-archive-pills">
            ${recentKeys
              .map((d) => {
                const res = state.dailyResults?.[d.key];
                return `<button type="button" class="daily-day-btn ${res?.solved ? 'is-solved' : ''}" data-daily-key="${d.key}">${res?.solved ? '✓ ' : ''}${d.label}</button>`;
              })
              .join('')}
          </div>
          ${
            todayResult
              ? `<div class="celebration-actions-row">
                  <button type="button" class="btn-primary" id="btn-share-home-daily">Share Grid 📋</button>
                  <button type="button" class="btn-secondary" id="btn-replay-daily">Replay</button>
                </div>`
              : `<button type="button" class="btn-primary" id="btn-start-daily">Play Daily Mystery →</button>`
          }
        </section>

        <section class="hero-mission-card is-spacious" id="hero-level-1">
          <div class="hero-top">
            <span class="hero-kicker">★ Level 1</span>
            <span class="hero-stats">${l1Count}/${LEVEL1_CORE_IDS.length}</span>
          </div>
          <h2 class="hero-title">Quarks</h2>
          <div class="codex-progress-track">
            <div class="codex-progress-fill" style="width:${l1Pct}%;"></div>
          </div>
          ${renderOrbStrip(l1Entries)}
          <button type="button" class="btn-primary" id="btn-start-level-1">
            ${l1Done ? 'Replay Level 1' : 'Play Level 1 →'}
          </button>
        </section>

        <section class="hero-mission-card is-level-2-card is-spacious ${l1Done ? '' : 'is-locked-level'}" id="hero-level-2">
          <div class="hero-top">
            <span class="hero-kicker is-cyan">⚡ Level 2</span>
            <span class="hero-stats">${l2Done ? `★ ${l2Count}/${LEVEL2_CORE_IDS.length}` : l1Done ? `${l2Count}/${LEVEL2_CORE_IDS.length}` : 'Locked'}</span>
          </div>
          <h2 class="hero-title">Elements</h2>
          <div class="codex-progress-track">
            <div class="codex-progress-fill is-cyan" style="width:${l2Pct}%;"></div>
          </div>
          ${renderOrbStrip(l2Entries)}
          <button type="button" class="${l1Done ? 'btn-cyan' : 'btn-secondary'}" id="btn-start-level-2">
            ${l1Done ? (l2Done ? 'Replay Level 2' : 'Play Level 2 →') : 'Complete Level 1'}
          </button>
        </section>

        <button type="button" class="btn-secondary is-sandbox-cta" id="btn-start-sandbox">
          🧪 Sandbox &amp; Pokédex${pinnedEl ? ` · 🎯 #${pinnedEl.z}` : unlockedBricks.length > 0 ? ` · ${unlockedBricks.length} Bricks` : ''}
        </button>

        <div class="section-label">
          <h2>Quantum Realms</h2>
          <span>Levels 3 to 9</span>
        </div>
        <div class="roadmap-list">${realmsHtml}</div>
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

  container.querySelector('#btn-start-daily')?.addEventListener('click', () => {
    soundEngine.playTap();
    store.startDaily(todayKey);
  });

  container.querySelector('#btn-replay-daily')?.addEventListener('click', () => {
    soundEngine.playTap();
    store.startDaily(todayKey);
  });

  const shareHomeBtn = container.querySelector('#btn-share-home-daily');
  shareHomeBtn?.addEventListener('click', async () => {
    soundEngine.playTap();
    if (!todayResult) return;
    const text = buildDailyShareText(todayResult, store.getWeeklyOrbitStats());
    const status = await shareTextWithFallback(text);
    shareHomeBtn.textContent = `✓ ${status}`;
    window.setTimeout(() => {
      shareHomeBtn.textContent = 'Share Grid 📋';
    }, 2000);
  });

  container.querySelectorAll('.daily-day-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      store.startDaily(btn.getAttribute('data-daily-key'));
    });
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

  container.querySelectorAll('.realm-home-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playTap();
      const realmId = btn.getAttribute('data-realm-id');
      if (realmId) store.startRealm(realmId, 0);
    });
  });

  return () => {};
}
