import {
  CODEX_CATALOG,
  CORE_CODEX_IDS,
  DISCOVERY_STYLES,
  LEVEL1_CORE_IDS,
  LEVEL2_CORE_IDS,
  PHYSICS_TOOLTIPS,
  POKEDEX_BONUS_Z_LIST,
  getCoreCodexCount,
  getElementByProtons,
  getLevel1Count,
  getLevel2Count,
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
  const bonusMap = new Map(bonusElements.map((b) => [b.z, b]));

  const l1Count = getLevel1Count(discovered);
  const l2Count = getLevel2Count(discovered);
  const totalCore = getCoreCodexCount(discovered);
  const totalPct = Math.round((totalCore / CORE_CODEX_IDS.length) * 100);
  const allComplete = totalCore >= CORE_CODEX_IDS.length;

  const l1Items = CODEX_CATALOG.filter((e) => !e.secret && e.level === 1);
  const l2Items = CODEX_CATALOG.filter((e) => !e.secret && e.level === 2);
  const secretItems = CODEX_CATALOG.filter((e) => e.secret);
  const secretsFound = secretItems.filter((e) => discovered.includes(e.id)).length;

  // Build Pokédex slot list: all 15 remaining 2-8-8 elements (#3..#18 except #6) + any #19..#118 elements discovered!
  const extraHighZ = bonusElements.filter((b) => b.z > 18).map((b) => b.z);
  const pokedexZList = [...POKEDEX_BONUS_Z_LIST, ...extraHighZ];

  let selectedKey =
    (bonusElements[bonusElements.length - 1] && `bonus:${bonusElements[bonusElements.length - 1].z}`) ||
    [...l1Items, ...l2Items, ...secretItems].find((e) => discovered.includes(e.id))?.id ||
    null;

  function renderCard(entry) {
    const unlocked = discovered.includes(entry.id);
    const orbBg = unlocked ? (DISCOVERY_STYLES[entry.id]?.bg || 'var(--accent-gold)') : '';
    return `
      <button
        type="button"
        class="codex-item ${unlocked ? (entry.secret ? 'is-secret' : '') : 'is-locked'} ${entry.id === 'carbon' ? 'is-featured' : ''}"
        data-entry-key="${entry.id}"
        ${unlocked ? '' : 'disabled'}
      >
        <div class="codex-head">
          <span class="codex-orb" style="${unlocked ? `background:${orbBg};` : ''}">${unlocked ? entry.symbol : '?'}</span>
          <span class="codex-charge">${unlocked ? entry.charge : entry.secret ? 'Bonus' : 'Empty'}</span>
        </div>
        <h4 class="codex-name">${unlocked ? entry.name : entry.secret ? 'Hidden Bonus' : 'Forge to Unlock'}</h4>
        <p class="codex-recipe">${unlocked ? entry.recipe : entry.secret ? 'Experiment in Sandbox to discover.' : `Level ${entry.level} Codex slot.`}</p>
      </button>
    `;
  }

  function renderPokedexSlot(z) {
    const el = getElementByProtons(z);
    if (!el) return '';
    const found = bonusMap.get(z);
    if (found) {
      return `
        <button type="button" class="codex-item is-secret" data-entry-key="bonus:${z}">
          <div class="codex-head">
            <span class="codex-orb" style="background:${el.bg};">${el.symbol}</span>
            <span class="codex-charge">#${z}</span>
          </div>
          <h4 class="codex-name">${el.name}</h4>
          <p class="codex-recipe">${found.shellsText} e⁻</p>
        </button>
      `;
    }
    return `
      <button type="button" class="codex-item is-locked" disabled>
        <div class="codex-head">
          <span class="codex-orb">?</span>
          <span class="codex-charge">#${z}</span>
        </div>
        <h4 class="codex-name">???</h4>
        <p class="codex-recipe">${z}p⁺ · ~${el.typicalNeutrons}n⁰</p>
      </button>
    `;
  }

  function getDetailHtml() {
    if (!selectedKey) return '';
    if (selectedKey.startsWith('bonus:')) {
      const z = Number(selectedKey.slice(6));
      const found = bonusMap.get(z);
      const el = getElementByProtons(z);
      if (found && el) {
        return `<div class="codex-detail-drawer" id="codex-detail-drawer"><strong>#${z} ${el.name} (${found.massSymbol}):</strong> ${el.fact}<br><span style="color:var(--accent-gold);font-weight:800;">Recipe: ${found.recipe}</span></div>`;
      }
      return '';
    }
    const entry = CODEX_CATALOG.find((e) => e.id === selectedKey);
    if (!entry) return '';
    return `<div class="codex-detail-drawer" id="codex-detail-drawer"><strong>${entry.name} (${entry.symbol}):</strong> ${entry.detail}</div>`;
  }

  function renderModalContent() {
    modalRoot.innerHTML = `
      <div class="sheet-card" role="dialog" aria-modal="true" aria-labelledby="codex-modal-title" id="codex-dialog">
        <div class="sheet-kicker">Universe Codex · Element Pokédex</div>
        <h3 id="codex-modal-title">${allComplete ? 'Story Complete · Fill Your Pokédex!' : 'Collect Elements Like a Pokédex'}</h3>

        <div class="codex-unlock-banner ${allComplete ? 'is-complete' : ''}">
          <div class="codex-unlock-top">
            <strong>${allComplete ? '★ Story Core Filled (7/7)' : l1Count < LEVEL1_CORE_IDS.length ? 'Level 1 Progress' : 'Level 2 Progress'}</strong>
            <span>${totalCore}/${CORE_CODEX_IDS.length} Story · +${bonusElements.length} Bonus</span>
          </div>
          <div class="codex-progress-track">
            <div class="codex-progress-fill" style="width:${totalPct}%;"></div>
          </div>
          <p class="codex-unlock-sub">
            ${
              bonusElements.length > 0
                ? `Awesome! You've discovered ${bonusElements.length} bonus element${bonusElements.length === 1 ? '' : 's'} beyond the main levels. Keep forging any element (#1 to #118) in Level 2 or Sandbox!`
                : 'Build Protons, Neutrons, and Story Elements to level up, OR craft ANY extra element (#3 Lithium to #118 Oganesson) to grow your Pokédex!'
            }
          </p>
        </div>

        ${getDetailHtml()}

        <div class="codex-section-title">
          <span>Level 1 · Building Blocks</span>
          <span>${l1Count}/${LEVEL1_CORE_IDS.length}</span>
        </div>
        <div class="codex-grid">${l1Items.map(renderCard).join('')}</div>

        <div class="codex-section-title">
          <span>Level 2 · Story Elements</span>
          <span>${l2Count}/${LEVEL2_CORE_IDS.length}</span>
        </div>
        <div class="codex-grid">${l2Items.map(renderCard).join('')}</div>

        <div class="codex-section-title">
          <span>Bonus Elements Pokédex (2 · 8 · 8 &amp; Beyond)</span>
          <span>${bonusElements.length} Created</span>
        </div>
        <div class="codex-grid is-pokedex" id="pokedex-bonus-grid">${pokedexZList.map(renderPokedexSlot).join('')}</div>

        <div class="codex-section-title">
          <span>Bonus Quarks &amp; Isotopes</span>
          <span>${secretsFound}/${secretItems.length}</span>
        </div>
        <div class="codex-grid">${secretItems.map(renderCard).join('')}</div>

        <button type="button" class="btn-primary" id="btn-close-codex">Back to Forge</button>
      </div>
    `;

    modalRoot.querySelectorAll('.codex-item:not(.is-locked)').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundEngine.playTap();
        selectedKey = btn.getAttribute('data-entry-key');
        renderModalContent();
      });
    });

    modalRoot.querySelector('#btn-close-codex')?.addEventListener('click', () => {
      soundEngine.playTap();
      close();
    });
  }

  const close = () => {
    modalRoot.classList.remove('is-open');
    modalRoot.setAttribute('aria-hidden', 'true');
    modalRoot.innerHTML = '';
  };

  modalRoot.setAttribute('aria-hidden', 'false');
  modalRoot.classList.add('is-open');
  renderModalContent();
  modalRoot.onclick = (e) => {
    if (e.target === modalRoot) close();
  };
}

export function openRoadmapPreview(level) {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  const l2Done = getLevel2Count(store.getState().discovered) >= LEVEL2_CORE_IDS.length;
  const unlockedLevel3 = level.number === '03' && l2Done;

  modalRoot.setAttribute('aria-hidden', 'false');
  modalRoot.classList.add('is-open');
  modalRoot.innerHTML = `
    <div class="sheet-card" role="dialog" aria-modal="true" aria-labelledby="roadmap-preview-title">
      <div class="sheet-kicker">${level.tag} · ${unlockedLevel3 ? 'Unlocked · Coming Soon' : 'Fill Level 2 Codex to Unlock'}</div>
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
