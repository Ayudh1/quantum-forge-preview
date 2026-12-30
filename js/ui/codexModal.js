import {
  CODEX_CATALOG,
  CORE_CODEX_IDS,
  DISCOVERY_STYLES,
  LEVEL1_CORE_IDS,
  LEVEL2_CORE_IDS,
  PHYSICS_TOOLTIPS,
  POKEDEX_BONUS_Z_LIST,
  POKEDEX_SETS,
  getCoreCodexCount,
  getElementByProtons,
  getLevel1Count,
  getLevel2Count,
  getOwnedElementZSet,
} from '../data/physicsData.js';
import { store } from '../state/store.js';
import { soundEngine } from '../audio/soundEngine.js';

export function renderMuteIcon(muted) {
  if (muted) {
    return `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M11 5L6 9H3V15H6L11 19V5Z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="16" y1="9" x2="21" y2="15" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="21" y1="9" x2="16" y2="15" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`;
  }
  return `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M11 5L6 9H3V15H6L11 19V5Z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M18.6 6C21.2 8.8 21.2 15.2 18.6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`;
}

export function renderCodexPillInner(coreCount, totalSlots = CORE_CODEX_IDS.length, bonusCount = 0) {
  const pct = Math.min(100, Math.round((coreCount / Math.max(1, totalSlots)) * 100));
  const bonusTag = bonusCount > 0 ? `<span class="codex-bonus-plus">+${bonusCount}</span>` : '';
  return `<span>Codex</span><span class="codex-mini-bar" aria-hidden="true"><span class="codex-mini-fill" style="width:${pct}%;"></span></span><span>${coreCount}/${totalSlots}</span>${bonusTag}`;
}

export function buildDailyShareText(result, orbitStats) {
  const grid = (result.attempts || [])
    .map((a) => {
      if (a.verdict === 'exact') return '🟢✨';
      const arrow = a.verdict === 'low' ? '⬆️' : '⬇️';
      const dot = a.shellMatch ? '🟡' : '🔵';
      return `${dot}${arrow}`;
    })
    .join(' ');
  const triesStr = result.solved ? `${result.tries}/5` : 'X/5';
  const shareUrl =
    typeof window !== 'undefined' && window.location && /^https?:/.test(window.location.href)
      ? window.location.origin + window.location.pathname
      : 'https://ayudh1.github.io/quantum-forge-preview/';
  return [
    `Quantum Forge Daily #${result.puzzleNumber} ⚛️ ${triesStr}`,
    grid,
    `⚡ ${result.elapsedSec || 12}s | 🌟 ${orbitStats.weekDays}/${orbitStats.weekGoal} Weekly Orbit`,
    shareUrl,
  ].join('\n');
}

export async function shareTextWithFallback(text) {
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Quantum Forge Daily', text });
      return 'Shared!';
    }
  } catch {
    // Fall back to clipboard
  }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return 'Copied to clipboard!';
    }
  } catch {
    // Final fallback textarea copy
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } catch {
    // Ignore
  }
  ta.remove();
  return 'Copied to clipboard!';
}

export function openPhysicsTooltip(topicKey) {
  const modalRoot = document.getElementById('modal-root');
  const tip = PHYSICS_TOOLTIPS[topicKey];
  if (!modalRoot || !tip) return;

  modalRoot.setAttribute('aria-hidden', 'false');
  modalRoot.classList.add('is-open');
  modalRoot.innerHTML = `
    <div class="sheet-card" role="dialog" aria-modal="true" aria-labelledby="tooltip-modal-title" id="physics-tooltip-dialog">
      <div class="sheet-kicker">${tip.kicker}</div>
      <h3 id="tooltip-modal-title">${tip.title}</h3>
      <p>${tip.body}</p>
      <div class="tooltip-formula">${tip.formula}</div>
      <div class="sheet-callout"><strong>Tip:</strong> ${tip.tip}</div>
      <button type="button" class="btn-primary" id="btn-close-tooltip">Got It, Back to Forge!</button>
    </div>
  `;

  const close = () => {
    modalRoot.classList.remove('is-open');
    modalRoot.setAttribute('aria-hidden', 'true');
    modalRoot.innerHTML = '';
  };

  modalRoot.querySelector('#btn-close-tooltip')?.addEventListener('click', () => {
    soundEngine.playTap();
    close();
  });
  modalRoot.onclick = (e) => {
    if (e.target === modalRoot) close();
  };
}

export function openRealmFactModal(realm) {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot || !realm) return;

  modalRoot.setAttribute('aria-hidden', 'false');
  modalRoot.classList.add('is-open');
  modalRoot.innerHTML = `
    <div class="sheet-card" role="dialog" aria-modal="true" aria-labelledby="realm-fact-title" id="realm-fact-dialog">
      <div class="sheet-kicker">${realm.factKicker}</div>
      <h3 id="realm-fact-title">${realm.factTitle}</h3>
      <p>${realm.factBody}</p>
      <div class="tooltip-formula">${realm.factFormula}</div>
      <div class="sheet-callout"><strong>Play Tip:</strong> ${realm.factTip}</div>
      <button type="button" class="btn-primary" id="btn-close-realm-fact">Got It, Keep Playing!</button>
    </div>
  `;

  const close = () => {
    modalRoot.classList.remove('is-open');
    modalRoot.setAttribute('aria-hidden', 'true');
    modalRoot.innerHTML = '';
  };

  modalRoot.querySelector('#btn-close-realm-fact')?.addEventListener('click', () => {
    soundEngine.playTap();
    close();
  });
  modalRoot.onclick = (e) => {
    if (e.target === modalRoot) close();
  };
}

export function openLevelUpModal(onStartLevel2) {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;

  soundEngine.playLevelUp();
  modalRoot.setAttribute('aria-hidden', 'false');
  modalRoot.classList.add('is-open');
  modalRoot.innerHTML = `
    <div class="levelup-card" role="dialog" aria-modal="true" aria-labelledby="levelup-title" id="levelup-dialog">
      <div class="levelup-pills">
        <span class="lvl-chip-old">✓ Level 1 Complete</span>
        <span class="lvl-chip-arrow">→</span>
        <span class="lvl-chip-new">★ Level 2 Unlocked</span>
      </div>
      <h2 class="levelup-title" id="levelup-title">LEVEL UP!</h2>
      <div class="levelup-orbs" aria-hidden="true">
        <div class="levelup-orb-wrap">
          <span class="levelup-orb" style="background:${DISCOVERY_STYLES.proton.bg};">p⁺</span>
          <span>Proton</span>
        </div>
        <div class="levelup-orb-wrap">
          <span class="levelup-orb" style="background:${DISCOVERY_STYLES.neutron.bg};">n⁰</span>
          <span>Neutron</span>
        </div>
      </div>
      <p class="levelup-body">
        Now that you've forged the basic building blocks of an atom, let's now forge elements!
      </p>
      <div class="levelup-next-preview">
        <strong>Level 2 Mission:</strong> Craft all 3 Hydrogen isotopes, Helium-4, and Carbon-12, plus discover any Bonus Elements you want for your Pokédex!
      </div>
      <button type="button" class="btn-cyan" id="btn-enter-level-2">Start Level 2: Build Elements →</button>
    </div>
  `;

  modalRoot.querySelector('#btn-enter-level-2')?.addEventListener('click', () => {
    soundEngine.playTap();
    modalRoot.classList.remove('is-open');
    modalRoot.setAttribute('aria-hidden', 'true');
    modalRoot.innerHTML = '';
    if (onStartLevel2) onStartLevel2();
  });
  modalRoot.onclick = null;
}

export function openCodexModal() {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  const state = store.getState();
  const discovered = state.discovered;
  const bonusElements = state.bonusElements || [];
  const starForged = state.starForged || [];
  const bonusMap = new Map(bonusElements.map((b) => [b.z, b]));
  const ownedZ = getOwnedElementZSet(state);

  const l1Count = getLevel1Count(discovered);
  const l2Count = getLevel2Count(discovered);
  const totalCore = getCoreCodexCount(discovered);
  const totalPct = Math.round((totalCore / CORE_CODEX_IDS.length) * 100);
  const allComplete = totalCore >= CORE_CODEX_IDS.length;

  const l1Items = CODEX_CATALOG.filter((e) => !e.secret && e.level === 1);
  const l2Items = CODEX_CATALOG.filter((e) => !e.secret && e.level === 2);
  const secretItems = CODEX_CATALOG.filter((e) => e.secret);
  const secretsFound = secretItems.filter((e) => discovered.includes(e.id)).length;

  const extraHighZ = bonusElements.filter((b) => b.z > 18).map((b) => b.z);
  const pokedexZList = [...POKEDEX_BONUS_Z_LIST, ...extraHighZ];

  let selectedKey =
    (bonusElements[bonusElements.length - 1] && `el:${bonusElements[bonusElements.length - 1].z}`) ||
    [...l1Items, ...l2Items, ...secretItems].find((e) => discovered.includes(e.id))?.id ||
    'el:8';

  const close = () => {
    modalRoot.classList.remove('is-open');
    modalRoot.setAttribute('aria-hidden', 'true');
    modalRoot.innerHTML = '';
  };

  function renderStoryCard(entry) {
    const unlocked = discovered.includes(entry.id);
    const isStar = starForged.includes(entry.id);
    const orbBg = unlocked ? (DISCOVERY_STYLES[entry.id]?.bg || 'var(--accent-gold)') : '';
    return `
      <button
        type="button"
        class="codex-item ${unlocked ? (entry.secret ? 'is-secret' : '') : 'is-locked'} ${isStar ? 'is-star-forged' : ''} ${entry.id === 'carbon' ? 'is-featured' : ''} ${selectedKey === entry.id ? 'is-selected' : ''}"
        data-entry-key="${entry.id}"
        ${unlocked ? '' : 'disabled'}
      >
        <div class="codex-head">
          <span class="codex-orb" style="${unlocked ? `background:${orbBg};` : ''}">${unlocked ? entry.symbol : '?'}</span>
          <span class="codex-charge">${isStar ? '★ Star' : unlocked ? entry.charge : entry.secret ? 'Bonus' : 'Empty'}</span>
        </div>
        <h4 class="codex-name">${unlocked ? entry.name : entry.secret ? 'Hidden Bonus' : 'Forge to Unlock'}</h4>
        <p class="codex-recipe">${unlocked ? entry.recipe : entry.secret ? 'Experiment in Sandbox to discover.' : `Level ${entry.level} Codex slot.`}</p>
      </button>
    `;
  }

  function renderElementTile(z, compact = true) {
    const el = getElementByProtons(z);
    if (!el) return '';
    const unlocked = ownedZ.has(z);
    const found = bonusMap.get(z);
    const isStar = starForged.includes(`el-${z}`) || (z === 6 && starForged.includes('carbon'));
    const key = `el:${z}`;

    if (unlocked) {
      const isoCount = found?.isotopes?.length || 1;
      const subText = found ? `${found.shellsText} e⁻${isoCount > 1 ? ` · ${isoCount} iso` : ''}` : `Element #${z}`;
      return `
        <button type="button" class="codex-item is-secret ${isStar ? 'is-star-forged' : ''} ${selectedKey === key ? 'is-selected' : ''}" data-entry-key="${key}">
          <div class="codex-head">
            <span class="codex-orb" style="background:${el.bg};">${el.symbol}</span>
            <span class="codex-charge">${isStar ? '★' : `#${z}`}</span>
          </div>
          <h4 class="codex-name">${el.name}</h4>
          ${compact ? `<p class="codex-recipe">${subText}</p>` : ''}
        </button>
      `;
    }
    // Locked Pokédex card: clickable curiosity silhouette (NO spoiled p/n recipe!)
    return `
      <button type="button" class="codex-item is-locked-clickable ${selectedKey === key ? 'is-selected' : ''}" data-entry-key="${key}">
        <div class="codex-head">
          <span class="codex-orb">?</span>
          <span class="codex-charge">#${z}</span>
        </div>
        <h4 class="codex-name">Mystery #${z}</h4>
        ${compact ? '<p class="codex-recipe">Tap for riddle</p>' : ''}
      </button>
    `;
  }

  function renderSetsHtml() {
    return POKEDEX_SETS.map((set) => {
      const have = set.zList.filter((z) => ownedZ.has(z)).length;
      const total = set.zList.length;
      const complete = have >= total;
      const pct = Math.round((have / total) * 100);
      return `
        <div class="pokedex-set-card ${complete ? 'is-complete' : ''}">
          <div class="pokedex-set-head">
            <span>${complete ? '★ ' : ''}${set.title}</span>
            <span style="color:${complete ? 'var(--accent-mint)' : 'var(--accent-gold)'};">${have}/${total}</span>
          </div>
          <div class="codex-progress-track" style="height:6px;">
            <div class="codex-progress-fill ${complete ? 'is-cyan' : ''}" style="width:${pct}%;"></div>
          </div>
          <div class="pokedex-set-reward">${complete ? '✓ Unlocked: ' : 'Reward: '}${set.rewardLabel}</div>
          <div class="pokedex-set-slots">${set.zList.map((z) => renderElementTile(z, false)).join('')}</div>
        </div>
      `;
    }).join('');
  }

  function buildDetailContent(key) {
    if (!key) return '';
    if (key.startsWith('el:')) {
      const z = Number(key.slice(3));
      const el = getElementByProtons(z);
      if (!el) return '';
      const unlocked = ownedZ.has(z);
      const found = bonusMap.get(z);
      if (unlocked) {
        const isoList = found?.isotopes?.length ? ` · Isotopes: ${found.isotopes.join(', ')}` : '';
        return `
          <strong>#${z} ${el.name} (${el.symbol}):</strong> ${el.fact}
          <div style="margin-top:5px;color:var(--accent-gold);font-weight:800;">
            ${found ? `Recipe: ${found.recipe}${isoList}` : `Core Element #${z} unlocked!`}
          </div>
        `;
      }
      const isPinned = store.getState().pinnedBountyZ === z;
      return `
        <strong>Mystery Element #${z} (Locked Riddle):</strong> "${el.riddle}"
        <button type="button" class="bounty-pin-btn" id="btn-pin-bounty" data-pin-z="${z}">
          ${isPinned ? `🎯 Pinned! Jump to Sandbox to Forge #${z} →` : `🎯 Pin #${z} as Bounty & Hunt in Sandbox →`}
        </button>
      `;
    }
    const entry = CODEX_CATALOG.find((e) => e.id === key);
    if (!entry) return '';
    const isStar = starForged.includes(entry.id);
    return `
      <strong>${entry.name} (${entry.symbol})${isStar ? ' · ★ Star-Forged' : ''}:</strong> ${entry.detail}
    `;
  }

  function updateDetailInPlace() {
    const drawer = modalRoot.querySelector('#codex-detail-drawer');
    if (drawer) {
      drawer.innerHTML = buildDetailContent(selectedKey);
      drawer.querySelector('#btn-pin-bounty')?.addEventListener('click', (e) => {
        soundEngine.playTap();
        const z = Number(e.currentTarget.getAttribute('data-pin-z'));
        close();
        store.startSandbox('atom', z);
      });
    }
    modalRoot.querySelectorAll('[data-entry-key]').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.getAttribute('data-entry-key') === selectedKey);
    });
  }

  modalRoot.setAttribute('aria-hidden', 'false');
  modalRoot.classList.add('is-open');
  modalRoot.innerHTML = `
    <div class="sheet-card" role="dialog" aria-modal="true" aria-labelledby="codex-modal-title" id="codex-dialog">
      <div class="sheet-kicker">Universe Codex · Element Pokédex</div>
      <h3 id="codex-modal-title">${allComplete ? 'Complete Sets to Unlock Star Bricks!' : 'Collect Elements Like a Pokédex'}</h3>

      <div class="codex-unlock-banner ${allComplete ? 'is-complete' : ''}">
        <div class="codex-unlock-top">
          <strong>${allComplete ? '★ Story Core Filled (7/7)' : l1Count < LEVEL1_CORE_IDS.length ? 'Level 1 Progress' : 'Level 2 Progress'}</strong>
          <span>${ownedZ.size}/118 Elements · ★ ${starForged.length}</span>
        </div>
        <div class="codex-progress-track">
          <div class="codex-progress-fill" style="width:${totalPct}%;"></div>
        </div>
        <p class="codex-unlock-sub">
          Tap any glowing card for its fact, or tap any <strong>Mystery ?</strong> silhouette to read its riddle and pin it as a Sandbox Bounty!
        </p>
      </div>

      <div class="codex-detail-drawer" id="codex-detail-drawer"></div>

      <div class="codex-section-title">
        <span>Pokédex Element Sets (Unlock Fusion Bricks!)</span>
        <span>6 Sets</span>
      </div>
      ${renderSetsHtml()}

      <div class="codex-section-title">
        <span>Level 1 · Building Blocks</span>
        <span>${l1Count}/${LEVEL1_CORE_IDS.length}</span>
      </div>
      <div class="codex-grid">${l1Items.map(renderStoryCard).join('')}</div>

      <div class="codex-section-title">
        <span>Level 2 · Story Elements</span>
        <span>${l2Count}/${LEVEL2_CORE_IDS.length}</span>
      </div>
      <div class="codex-grid">${l2Items.map(renderStoryCard).join('')}</div>

      <div class="codex-section-title">
        <span>2 · 8 · 8 &amp; Beyond Pokédex Grid</span>
        <span>${bonusElements.length} Bonus Created</span>
      </div>
      <div class="codex-grid is-pokedex" id="pokedex-bonus-grid">${pokedexZList.map((z) => renderElementTile(z, true)).join('')}</div>

      <div class="codex-section-title">
        <span>Bonus Quarks &amp; Isotopes</span>
        <span>${secretsFound}/${secretItems.length}</span>
      </div>
      <div class="codex-grid">${secretItems.map(renderStoryCard).join('')}</div>

      <button type="button" class="btn-primary" id="btn-close-codex">Back to Forge</button>
    </div>
  `;

  // In-place detail drawer updates (preserves scroll position smoothly!)
  modalRoot.querySelectorAll('[data-entry-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      soundEngine.playTap();
      selectedKey = btn.getAttribute('data-entry-key');
      updateDetailInPlace();
    });
  });

  modalRoot.querySelector('#btn-close-codex')?.addEventListener('click', () => {
    soundEngine.playTap();
    close();
  });

  updateDetailInPlace();

  modalRoot.onclick = (e) => {
    if (e.target === modalRoot) close();
  };
}

export function openRoadmapPreview(level) {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;

  modalRoot.setAttribute('aria-hidden', 'false');
  modalRoot.classList.add('is-open');
  modalRoot.innerHTML = `
    <div class="sheet-card" role="dialog" aria-modal="true" aria-labelledby="roadmap-preview-title">
      <div class="sheet-kicker">Level ${level.number} · ${level.tag}</div>
      <h3 id="roadmap-preview-title">${level.title}</h3>
      <p>${level.previewBody}</p>
      <div class="sheet-callout">${level.previewMechanic}</div>
      <button type="button" class="btn-primary" id="btn-close-roadmap">Back to Quantum Forge</button>
    </div>
  `;

  const close = () => {
    modalRoot.classList.remove('is-open');
    modalRoot.setAttribute('aria-hidden', 'true');
    modalRoot.innerHTML = '';
  };

  modalRoot.querySelector('#btn-close-roadmap')?.addEventListener('click', () => {
    soundEngine.playTap();
    close();
  });
  modalRoot.onclick = (e) => {
    if (e.target === modalRoot) close();
  };
}
