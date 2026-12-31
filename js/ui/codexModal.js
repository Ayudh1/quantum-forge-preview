import {
  CODEX_CATALOG,
  CORE_CODEX_IDS,
  DISCOVERY_STYLES,
  ELEMENT_FAMILIES,
  LEVEL1_CORE_IDS,
  LEVEL2_CORE_IDS,
  PERIODIC_ELEMENTS,
  PHYSICS_TOOLTIPS,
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
  const pinnedBountyZ = state.pinnedBountyZ || null;

  const l1Count = getLevel1Count(discovered);
  const l2Count = getLevel2Count(discovered);
  const totalCore = getCoreCodexCount(discovered);
  const totalPct = Math.round((ownedZ.size / PERIODIC_ELEMENTS.length) * 100);

  const l1Items = CODEX_CATALOG.filter((e) => !e.secret && e.level === 1);
  const l2Items = CODEX_CATALOG.filter((e) => !e.secret && e.level === 2);
  const secretItems = CODEX_CATALOG.filter((e) => e.secret);
  const secretsFound = secretItems.filter((e) => discovered.includes(e.id)).length;

  let activeTab = 'table'; // 'table' | 'sets' | 'story'
  let tableZoomed = false; // false = Full Map (all 18 cols fit), true = Zoom (tappable swipeable tiles)
  let activeFamily = null; // optional family filter highlight on the Periodic Table
  let selectedZ =
    pinnedBountyZ ||
    bonusElements[bonusElements.length - 1]?.z ||
    (ownedZ.has(6) ? 6 : ownedZ.has(2) ? 2 : ownedZ.has(1) ? 1 : 1);
  let selectedStoryKey =
    [...l1Items, ...l2Items, ...secretItems].find((e) => discovered.includes(e.id))?.id ||
    l1Items[0]?.id ||
    'proton';

  const close = () => {
    modalRoot.classList.remove('is-open');
    modalRoot.setAttribute('aria-hidden', 'true');
    modalRoot.innerHTML = '';
  };

  function isElementStarred(z) {
    if (starForged.includes(`el-${z}`)) return true;
    if (z === 1 && (starForged.includes('hydrogen') || starForged.includes('deuterium') || starForged.includes('tritium'))) return true;
    if (z === 2 && (starForged.includes('helium') || starForged.includes('helium3'))) return true;
    if (z === 6 && (starForged.includes('carbon') || starForged.includes('carbon14'))) return true;
    return false;
  }

  function getCoreElementIsotopes(z) {
    const list = [];
    if (z === 1) {
      if (discovered.includes('hydrogen')) list.push('¹H');
      if (discovered.includes('deuterium')) list.push('²H');
      if (discovered.includes('tritium')) list.push('³H');
    } else if (z === 2) {
      if (discovered.includes('helium')) list.push('⁴He');
      if (discovered.includes('helium3')) list.push('³He');
    } else if (z === 6) {
      if (discovered.includes('carbon')) list.push('¹²C');
      if (discovered.includes('carbon14')) list.push('¹⁴C');
    }
    return list;
  }

  function renderPeriodicTableCells() {
    const cells = PERIODIC_ELEMENTS.map((el) => {
      const forged = ownedZ.has(el.z);
      const isStar = forged && isElementStarred(el.z);
      const isBounty = !forged && pinnedBountyZ === el.z;
      const isSelected = selectedZ === el.z;
      const isDimmed = activeFamily && el.family !== activeFamily;
      const isHighlighted = activeFamily && el.family === activeFamily;
      const classes = [
        'pt-cell',
        forged ? 'is-forged' : 'is-empty',
        isStar ? 'is-star' : '',
        isBounty ? 'is-bounty' : '',
        isSelected ? 'is-selected' : '',
        isDimmed ? 'is-dimmed' : '',
        isHighlighted ? 'is-fam-lit' : '',
      ]
        .filter(Boolean)
        .join(' ');
      const style = `grid-row:${el.gridRow};grid-column:${el.gridCol};--fam-color:${el.familyColor};--fam-bg:${el.bg};`;
      const aria = forged
        ? `Element ${el.z} ${el.name} (${el.symbol}), forged`
        : `Empty slot ${el.z}, ${el.familyLabel}, tap for riddle`;
      return `
        <button
          type="button"
          class="${classes}"
          style="${style}"
          data-pt-z="${el.z}"
          data-pt-family="${el.family}"
          aria-label="${aria}"
        >
          <span class="pt-num">${el.z}</span>
          ${forged ? `<span class="pt-sym">${el.symbol}</span>` : isBounty ? '<span class="pt-bounty-dot" aria-hidden="true">🎯</span>' : '<span class="pt-empty-mark" aria-hidden="true"></span>'}
          ${isStar ? '<span class="pt-star" aria-hidden="true">★</span>' : ''}
        </button>
      `;
    }).join('');

    // Authentic 57-71 / 89-103 series markers in Column 3 and row labels in f-block
    const markers = `
      <button type="button" class="pt-marker" style="grid-row:6;grid-column:3;--fam-color:${ELEMENT_FAMILIES.lanthanide.color};" data-pt-jump="57" aria-label="Jump to Lanthanides 57 to 71">57+</button>
      <button type="button" class="pt-marker" style="grid-row:7;grid-column:3;--fam-color:${ELEMENT_FAMILIES.actinide.color};" data-pt-jump="89" aria-label="Jump to Actinides 89 to 103">89+</button>
      <div class="pt-f-spacer" style="grid-row:8;grid-column:1 / -1;" aria-hidden="true"></div>
      <div class="pt-f-label" style="grid-row:9;grid-column:1 / span 3;color:${ELEMENT_FAMILIES.lanthanide.color};">57-71</div>
      <div class="pt-f-label" style="grid-row:10;grid-column:1 / span 3;color:${ELEMENT_FAMILIES.actinide.color};">89-103</div>
    `;

    return cells + markers;
  }

  function renderInspectorHtml(z) {
    const el = getElementByProtons(z);
    if (!el) return '';
    const forged = ownedZ.has(z);
    const found = bonusMap.get(z);
    const isStar = forged && isElementStarred(z);
    const isPinned = pinnedBountyZ === z;
    const posLabel = el.group ? `Row ${el.period} · Col ${el.group}` : `Row ${el.period} · ${el.familyLabel}s`;

    if (forged) {
      const mergedIso = new Set([...getCoreElementIsotopes(z), ...(found?.isotopes || [])]);
      const isoStr = mergedIso.size > 0 ? ` · Isotopes: ${[...mergedIso].join(', ')}` : '';
      const recipeText = found
        ? found.recipe
        : `${z}p⁺ + ${el.typicalNeutrons}n⁰ + ${z}e⁻`;
      return `
        <div class="pt-inspector-head">
          <button type="button" class="pt-step-btn" id="btn-pt-prev" aria-label="Previous element">◀</button>
          <div class="pt-inspector-title-wrap">
            <span class="pt-inspector-orb" style="background:${el.bg};">${el.symbol}</span>
            <div class="pt-inspector-meta">
              <div class="pt-inspector-name-row">
                <strong>#${z} ${el.name}</strong>
                ${isStar ? '<span class="star-stamp">★ Star</span>' : ''}
              </div>
              <div class="pt-inspector-tags">
                <span class="pt-fam-tag" style="border-color:${el.familyColor};color:${el.familyColor};">${el.familyLabel}</span>
                <span>${posLabel}</span>
              </div>
            </div>
          </div>
          <button type="button" class="pt-step-btn" id="btn-pt-next" aria-label="Next element">▶</button>
        </div>
        <p class="pt-inspector-body">${el.fact}</p>
        <div class="pt-inspector-recipe">✓ Forged · ${recipeText}${isoStr}</div>
      `;
    }

    return `
      <div class="pt-inspector-head">
        <button type="button" class="pt-step-btn" id="btn-pt-prev" aria-label="Previous element">◀</button>
        <div class="pt-inspector-title-wrap">
          <span class="pt-inspector-orb is-empty-orb">?</span>
          <div class="pt-inspector-meta">
            <div class="pt-inspector-name-row">
              <strong>Empty Slot #${z}</strong>
              <span class="pt-empty-pill">Not Forged</span>
            </div>
            <div class="pt-inspector-tags">
              <span class="pt-fam-tag" style="border-color:${el.familyColor};color:${el.familyColor};">${el.familyLabel}</span>
              <span>${posLabel}</span>
            </div>
          </div>
        </div>
        <button type="button" class="pt-step-btn" id="btn-pt-next" aria-label="Next element">▶</button>
      </div>
      <p class="pt-inspector-body">"${el.riddle}"</p>
      <button type="button" class="bounty-pin-btn" id="btn-pin-bounty" data-pin-z="${z}">
        ${isPinned ? `🎯 Pinned! Forge #${z} in Sandbox →` : `🎯 Hunt #${z} in Sandbox →`}
      </button>
    `;
  }

  function renderFamilyLegendHtml() {
    return Object.values(ELEMENT_FAMILIES)
      .map((fam) => {
        const count = PERIODIC_ELEMENTS.filter((e) => e.family === fam.key && ownedZ.has(e.z)).length;
        const total = PERIODIC_ELEMENTS.filter((e) => e.family === fam.key).length;
        const isActive = activeFamily === fam.key;
        return `
          <button
            type="button"
            class="pt-legend-chip ${isActive ? 'is-active' : ''}"
            data-legend-family="${fam.key}"
            style="--fam-color:${fam.color};"
          >
            <span class="pt-legend-dot"></span>
            <span>${fam.label}</span>
            <span class="pt-legend-count">${count}/${total}</span>
          </button>
        `;
      })
      .join('');
  }

  function renderStoryCard(entry) {
    const unlocked = discovered.includes(entry.id);
    const isStar = starForged.includes(entry.id);
    const orbBg = unlocked ? (DISCOVERY_STYLES[entry.id]?.bg || 'var(--accent-gold)') : '';
    return `
      <button
        type="button"
        class="codex-item ${unlocked ? (entry.secret ? 'is-secret' : '') : 'is-locked'} ${isStar ? 'is-star-forged' : ''} ${entry.id === 'carbon' ? 'is-featured' : ''} ${selectedStoryKey === entry.id ? 'is-selected' : ''}"
        data-story-key="${entry.id}"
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

  function renderSetSlotTile(z) {
    const el = getElementByProtons(z);
    if (!el) return '';
    const unlocked = ownedZ.has(z);
    const isStar = unlocked && isElementStarred(z);
    if (unlocked) {
      return `
        <button type="button" class="codex-item is-secret ${isStar ? 'is-star-forged' : ''} ${selectedZ === z ? 'is-selected' : ''}" data-set-z="${z}">
          <div class="codex-head">
            <span class="codex-orb" style="background:${el.bg};">${el.symbol}</span>
            <span class="codex-charge">${isStar ? '★' : `#${z}`}</span>
          </div>
          <h4 class="codex-name">${el.name}</h4>
        </button>
      `;
    }
    return `
      <button type="button" class="codex-item is-locked-clickable ${selectedZ === z ? 'is-selected' : ''}" data-set-z="${z}">
        <div class="codex-head">
          <span class="codex-orb">?</span>
          <span class="codex-charge">#${z}</span>
        </div>
        <h4 class="codex-name">Empty #${z}</h4>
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
          <div class="pokedex-set-slots">${set.zList.map((z) => renderSetSlotTile(z)).join('')}</div>
        </div>
      `;
    }).join('');
  }

  function renderStoryDetail(key) {
    const entry = CODEX_CATALOG.find((e) => e.id === key);
    if (!entry) return 'Tap any forged card below to inspect its discovery note.';
    const isStar = starForged.includes(entry.id);
    return `<strong>${entry.name} (${entry.symbol})${isStar ? ' · ★ Star-Forged' : ''}:</strong> ${entry.detail}`;
  }

  function scrollSelectedTileIntoView() {
    if (!tableZoomed) return;
    const cell = modalRoot.querySelector(`[data-pt-z="${selectedZ}"]`);
    if (cell && typeof cell.scrollIntoView === 'function') {
      cell.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }

  function bindInspectorEvents(container) {
    if (!container) return;
    container.querySelector('#btn-pt-prev')?.addEventListener('click', () => {
      soundEngine.playTap();
      selectedZ = selectedZ <= 1 ? PERIODIC_ELEMENTS.length : selectedZ - 1;
      patchTableSelection(true);
    });
    container.querySelector('#btn-pt-next')?.addEventListener('click', () => {
      soundEngine.playTap();
      selectedZ = selectedZ >= PERIODIC_ELEMENTS.length ? 1 : selectedZ + 1;
      patchTableSelection(true);
    });
    container.querySelector('#btn-pin-bounty')?.addEventListener('click', (e) => {
      soundEngine.playTap();
      const z = Number(e.currentTarget.getAttribute('data-pin-z'));
      close();
      store.startSandbox('atom', z);
    });
  }

  function patchTableSelection(shouldScroll = false) {
    const inspector = modalRoot.querySelector('#codex-detail-drawer');
    if (inspector) {
      inspector.innerHTML = renderInspectorHtml(selectedZ);
      bindInspectorEvents(inspector);
    }
    modalRoot.querySelectorAll('[data-pt-z]').forEach((btn) => {
      const z = Number(btn.getAttribute('data-pt-z'));
      const fam = btn.getAttribute('data-pt-family');
      btn.classList.toggle('is-selected', z === selectedZ);
      btn.classList.toggle('is-dimmed', Boolean(activeFamily && fam !== activeFamily));
      btn.classList.toggle('is-fam-lit', Boolean(activeFamily && fam === activeFamily));
    });
    modalRoot.querySelectorAll('[data-set-z]').forEach((btn) => {
      btn.classList.toggle('is-selected', Number(btn.getAttribute('data-set-z')) === selectedZ);
    });
    modalRoot.querySelectorAll('[data-legend-family]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-legend-family') === activeFamily);
    });
    if (shouldScroll) scrollSelectedTileIntoView();
  }

  function renderBody() {
    const bodyEl = modalRoot.querySelector('#codex-tab-body');
    if (!bodyEl) return;

    modalRoot.querySelectorAll('[data-codex-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-codex-tab') === activeTab);
    });

    if (activeTab === 'table') {
      bodyEl.innerHTML = `
        <div class="pt-toolbar">
          <div class="pt-progress-wrap">
            <div class="pt-progress-top">
              <strong>${ownedZ.size} / ${PERIODIC_ELEMENTS.length} Forged</strong>
              <span>${totalPct}%</span>
            </div>
            <div class="codex-progress-track" style="height:6px;">
              <div class="codex-progress-fill is-cyan" style="width:${Math.max(2, totalPct)}%;"></div>
            </div>
          </div>
          <div class="pt-view-toggle" role="group" aria-label="Periodic table zoom mode">
            <button type="button" class="pt-mode-btn ${!tableZoomed ? 'is-active' : ''}" id="btn-pt-fit">Full Map</button>
            <button type="button" class="pt-mode-btn ${tableZoomed ? 'is-active' : ''}" id="btn-pt-zoom">Zoom</button>
          </div>
        </div>

        ${
          tableZoomed
            ? `<div class="pt-zone-bar" aria-label="Jump to periodic table section">
                <button type="button" class="pt-zone-pill" data-zone-col="1">1-2 Left</button>
                <button type="button" class="pt-zone-pill" data-zone-col="6">3-12 Metals</button>
                <button type="button" class="pt-zone-pill" data-zone-col="15">13-18 Right</button>
                <button type="button" class="pt-zone-pill" data-zone-f="1">f-Block</button>
              </div>`
            : ''
        }

        <div class="pt-viewport ${tableZoomed ? 'is-zoomed' : 'is-fit'}" id="pt-viewport">
          <div class="pt-grid ${tableZoomed ? 'is-zoomed' : 'is-fit'}" id="pt-grid" role="grid" aria-label="Periodic Table of Elements">
            ${renderPeriodicTableCells()}
          </div>
        </div>

        <div class="codex-detail-drawer is-pt-inspector" id="codex-detail-drawer">
          ${renderInspectorHtml(selectedZ)}
        </div>

        <div class="pt-legend-wrap">
          <div class="pt-legend-head">
            <span>Tap a family to highlight</span>
            ${activeFamily ? '<button type="button" class="pt-clear-fam-btn" id="btn-clear-family">Show All</button>' : ''}
          </div>
          <div class="pt-legend-row" id="pt-family-legend">${renderFamilyLegendHtml()}</div>
        </div>
      `;

      bodyEl.querySelector('#btn-pt-fit')?.addEventListener('click', () => {
        if (!tableZoomed) return;
        soundEngine.playTap();
        tableZoomed = false;
        renderBody();
      });
      bodyEl.querySelector('#btn-pt-zoom')?.addEventListener('click', () => {
        if (tableZoomed) return;
        soundEngine.playTap();
        tableZoomed = true;
        renderBody();
        window.requestAnimationFrame(() => scrollSelectedTileIntoView());
      });

      bodyEl.querySelectorAll('[data-zone-col]').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundEngine.playTap();
          const col = Number(btn.getAttribute('data-zone-col'));
          const vp = bodyEl.querySelector('#pt-viewport');
          if (!vp) return;
          const frac = (col - 1) / 17;
          vp.scrollTo({ left: Math.round((vp.scrollWidth - vp.clientWidth) * frac), behavior: 'smooth' });
        });
      });
      bodyEl.querySelector('[data-zone-f]')?.addEventListener('click', () => {
        soundEngine.playTap();
        if (selectedZ < 57 || (selectedZ > 71 && selectedZ < 89) || selectedZ > 103) {
          selectedZ = 57;
          patchTableSelection(true);
        } else {
          scrollSelectedTileIntoView();
        }
      });

      bodyEl.querySelectorAll('[data-pt-z]').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundEngine.playTap();
          selectedZ = Number(btn.getAttribute('data-pt-z'));
          patchTableSelection(false);
        });
      });
      bodyEl.querySelectorAll('[data-pt-jump]').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundEngine.playTap();
          selectedZ = Number(btn.getAttribute('data-pt-jump'));
          patchTableSelection(true);
        });
      });
      bodyEl.querySelectorAll('[data-legend-family]').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundEngine.playTap();
          const fam = btn.getAttribute('data-legend-family');
          activeFamily = activeFamily === fam ? null : fam;
          if (activeFamily) {
            const current = getElementByProtons(selectedZ);
            if (!current || current.family !== activeFamily) {
              const famEls = PERIODIC_ELEMENTS.filter((e) => e.family === activeFamily);
              const nextTarget = famEls.find((e) => !ownedZ.has(e.z)) || famEls[0];
              if (nextTarget) selectedZ = nextTarget.z;
            }
          }
          renderBody();
          if (activeFamily) window.requestAnimationFrame(() => scrollSelectedTileIntoView());
        });
      });
      bodyEl.querySelector('#btn-clear-family')?.addEventListener('click', () => {
        soundEngine.playTap();
        activeFamily = null;
        renderBody();
      });

      bindInspectorEvents(bodyEl.querySelector('#codex-detail-drawer'));
      return;
    }

    if (activeTab === 'sets') {
      bodyEl.innerHTML = `
        <div class="codex-detail-drawer is-pt-inspector" id="codex-detail-drawer">
          ${renderInspectorHtml(selectedZ)}
        </div>
        <div class="codex-section-title">
          <span>Complete Sets to Unlock Nucleus Bricks</span>
          <span>6 Sets</span>
        </div>
        ${renderSetsHtml()}
      `;
      bodyEl.querySelectorAll('[data-set-z]').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundEngine.playTap();
          selectedZ = Number(btn.getAttribute('data-set-z'));
          patchTableSelection(false);
        });
      });
      bindInspectorEvents(bodyEl.querySelector('#codex-detail-drawer'));
      return;
    }

    // Story & Bonus Quarks/Isotopes tab
    bodyEl.innerHTML = `
      <div class="codex-detail-drawer" id="story-detail-drawer">
        ${renderStoryDetail(selectedStoryKey)}
      </div>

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
        <span>Bonus Quarks &amp; Isotopes</span>
        <span>${secretsFound}/${secretItems.length}</span>
      </div>
      <div class="codex-grid">${secretItems.map(renderStoryCard).join('')}</div>
    `;

    bodyEl.querySelectorAll('[data-story-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        soundEngine.playTap();
        selectedStoryKey = btn.getAttribute('data-story-key');
        const sd = bodyEl.querySelector('#story-detail-drawer');
        if (sd) sd.innerHTML = renderStoryDetail(selectedStoryKey);
        bodyEl.querySelectorAll('[data-story-key]').forEach((b) => {
          b.classList.toggle('is-selected', b.getAttribute('data-story-key') === selectedStoryKey);
        });
      });
    });
  }

  modalRoot.setAttribute('aria-hidden', 'false');
  modalRoot.classList.add('is-open');
  modalRoot.innerHTML = `
    <div class="sheet-card is-codex-sheet" role="dialog" aria-modal="true" aria-labelledby="codex-modal-title" id="codex-dialog">
      <div class="codex-modal-topbar">
        <div>
          <div class="sheet-kicker">Universe Codex · ${totalCore}/${CORE_CODEX_IDS.length} Story · ★ ${starForged.length}</div>
          <h3 id="codex-modal-title">Periodic Table Pokédex</h3>
        </div>
        <button type="button" class="codex-close-x" id="btn-close-codex-x" aria-label="Close Codex">✕</button>
      </div>

      <div class="codex-tabs" role="tablist" aria-label="Codex sections">
        <button type="button" class="codex-tab-btn is-active" role="tab" data-codex-tab="table">Periodic Table</button>
        <button type="button" class="codex-tab-btn" role="tab" data-codex-tab="sets">Sets (6)</button>
        <button type="button" class="codex-tab-btn" role="tab" data-codex-tab="story">Story</button>
      </div>

      <div class="codex-tab-body" id="codex-tab-body"></div>

      <button type="button" class="btn-primary" id="btn-close-codex">Back to Forge</button>
    </div>
  `;

  modalRoot.querySelectorAll('[data-codex-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-codex-tab');
      if (next === activeTab) return;
      soundEngine.playTap();
      activeTab = next;
      renderBody();
    });
  });

  modalRoot.querySelector('#btn-close-codex')?.addEventListener('click', () => {
    soundEngine.playTap();
    close();
  });
  modalRoot.querySelector('#btn-close-codex-x')?.addEventListener('click', () => {
    soundEngine.playTap();
    close();
  });

  renderBody();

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
