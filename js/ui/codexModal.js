import {
  CODEX_CATALOG,
  CORE_CODEX_IDS,
  DISCOVERY_STYLES,
  PHYSICS_TOOLTIPS,
  getCoreCodexCount,
} from '../data/physicsData.js';
import { store } from '../state/store.js';
import { soundEngine } from '../audio/soundEngine.js';

export function renderMuteIcon(muted) {
  if (muted) {
    return `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M11 5L6 9H3V15H6L11 19V5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
      <line x1="16" y1="9" x2="21" y2="15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <line x1="21" y1="9" x2="16" y2="15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
  }
  return `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M11 5L6 9H3V15H6L11 19V5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    <path d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <path d="M18.6 6C21.2 8.8 21.2 15.2 18.6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}

export function renderCodexPillInner(coreCount) {
  const pips = [0, 1, 2, 3]
    .map((idx) => `<span class="codex-pill-pip ${idx < coreCount ? 'is-filled' : ''}"></span>`)
    .join('');
  return `<span>Codex</span><span class="codex-pill-pips" aria-hidden="true">${pips}</span><span>${coreCount}/${CORE_CODEX_IDS.length}</span>`;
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
      <div class="sheet-callout"><strong>Pro Tip:</strong> ${tip.tip}</div>
      <button type="button" class="btn-primary" id="btn-close-tooltip">Got It, Back to Forge</button>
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

export function openCodexModal() {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  const discovered = store.getState().discovered;
  const coreCount = getCoreCodexCount(discovered);
  const corePct = Math.round((coreCount / CORE_CODEX_IDS.length) * 100);
  const isComplete = coreCount >= CORE_CODEX_IDS.length;

  const coreItems = CODEX_CATALOG.filter((e) => !e.secret);
  const secretItems = CODEX_CATALOG.filter((e) => e.secret);
  const secretsFound = secretItems.filter((e) => discovered.includes(e.id)).length;
  let selectedId = coreItems.find((e) => discovered.includes(e.id))?.id || null;

  function renderCard(entry) {
    const unlocked = discovered.includes(entry.id);
    const orbBg = unlocked ? (DISCOVERY_STYLES[entry.id]?.bg || 'var(--accent-primary)') : '';
    return `
      <button
        type="button"
        class="codex-item ${unlocked ? (entry.secret ? 'is-secret' : '') : 'is-locked'}"
        data-entry-id="${entry.id}"
        ${unlocked ? '' : 'disabled'}
      >
        <div class="codex-head">
          <span class="codex-orb" style="${unlocked ? `background:${orbBg};` : ''}">${unlocked ? entry.symbol : '?'}</span>
          <span class="codex-charge">${unlocked ? entry.charge : entry.secret ? 'Secret' : 'Empty Slot'}</span>
        </div>
        <h4 class="codex-name">${unlocked ? entry.name : entry.secret ? 'Hidden Trophy' : 'Forge to Unlock'}</h4>
        <p class="codex-recipe">${unlocked ? entry.recipe : entry.secret ? 'Experiment in the chamber to reveal.' : 'Fill this Round 1 Codex slot.'}</p>
      </button>
    `;
  }

  function renderModalContent() {
    const detailEntry = selectedId ? CODEX_CATALOG.find((e) => e.id === selectedId) : null;
    const detailHtml = detailEntry
      ? `<div class="codex-detail-drawer" id="codex-detail-drawer"><strong>${detailEntry.name} (${detailEntry.symbol}):</strong> ${detailEntry.detail}</div>`
      : '';

    modalRoot.innerHTML = `
      <div class="sheet-card" role="dialog" aria-modal="true" aria-labelledby="codex-modal-title" id="codex-dialog">
        <div class="sheet-kicker">Universe Codex · Round 1 Collection</div>
        <h3 id="codex-modal-title">${isComplete ? 'Round 1 Codex Filled!' : 'Fill the Codex to Unlock Round 2'}</h3>

        <div class="codex-unlock-banner ${isComplete ? 'is-complete' : ''}">
          <div class="codex-unlock-top">
            <strong>${isComplete ? '★ Round 2 Unlocked: Light, Neon & Lasers' : 'Round 2 Unlock Progress'}</strong>
            <span>${coreCount}/${CORE_CODEX_IDS.length} Core</span>
          </div>
          <div class="codex-progress-track">
            <div class="codex-progress-fill" style="width:${corePct}%;"></div>
          </div>
          <p class="codex-unlock-sub">
            ${
              isComplete
                ? 'Every Round 1 Core particle is logged! Hunt the 4 bonus trophies below or replay anytime.'
                : `Forge ${CORE_CODEX_IDS.length - coreCount} more core ${CORE_CODEX_IDS.length - coreCount === 1 ? 'particle' : 'particles'} to complete Round 1 and unlock the next era.`
            }
          </p>
        </div>

        ${detailHtml}

        <div class="codex-section-title">
          <span>Round 1 Core Slots</span>
          <span>${coreCount}/4 Filled</span>
        </div>
        <div class="codex-grid">${coreItems.map(renderCard).join('')}</div>

        <div class="codex-section-title">
          <span>Bonus Secret Trophies</span>
          <span>${secretsFound}/4 Found</span>
        </div>
        <div class="codex-grid">${secretItems.map(renderCard).join('')}</div>

        <button type="button" class="btn-primary" id="btn-close-codex">Back to Chamber</button>
      </div>
    `;

    modalRoot.querySelectorAll('.codex-item:not(.is-locked)').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundEngine.playTap();
        selectedId = btn.getAttribute('data-entry-id');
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
  const coreCount = getCoreCodexCount(store.getState().discovered);
  const unlockedRound2 = level.number === '02' && coreCount >= CORE_CODEX_IDS.length;

  modalRoot.setAttribute('aria-hidden', 'false');
  modalRoot.classList.add('is-open');
  modalRoot.innerHTML = `
    <div class="sheet-card" role="dialog" aria-modal="true" aria-labelledby="roadmap-preview-title">
      <div class="sheet-kicker">${level.tag} · ${unlockedRound2 ? 'Unlocked · In Development' : 'Fill Codex to Unlock'}</div>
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
