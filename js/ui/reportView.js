import {
  CODEX_CATALOG,
  CORE_CODEX_IDS,
  DISCOVERY_STYLES,
  getCoreCodexCount,
} from '../data/physicsData.js';
import { store } from '../state/store.js';
import { soundEngine } from '../audio/soundEngine.js';
import { openCodexModal } from './codexModal.js';

export function mountReportView(container) {
  const { mistakes, discovered, bonusElements = [] } = store.getState();
  const accuracy = Math.max(20, Math.round((20 / (20 + mistakes)) * 100));
  const coreCount = getCoreCodexCount(discovered);
  const level2Entries = CODEX_CATALOG.filter((c) => !c.secret && c.level === 2);

  container.innerHTML = `
    <div class="view-screen">
      <div class="view-scroll">
        <section class="discovery-banner">
          <div class="hero-kicker is-cyan">★ Level 2 Complete · Carbon Forged!</div>
          <h1>You've Forged Carbon, the Building Block of All Life on Earth!</h1>
          <p>Now jump into the Particle Sandbox to invent ANY element (#1 Hydrogen to #118 Oganesson) and fill up your Element Pokédex!</p>
          <div class="metrics-row">
            <div class="metric-tile">
              <div class="m-val" id="report-accuracy">${accuracy}%</div>
              <div class="m-lbl">Forge Precision</div>
            </div>
            <div class="metric-tile">
              <div class="m-val" id="report-codex">${coreCount}/${CORE_CODEX_IDS.length} Core</div>
              <div class="m-lbl">+ ${bonusElements.length} Bonus Pokédex Elements</div>
            </div>
          </div>
        </section>

        <div class="section-label">
          <h2>Level 2 Elements Forged</h2>
          <span>All 5 Complete!</span>
        </div>
        <div class="codex-grid">
          ${level2Entries
            .map(
              (entry) => `
            <div class="codex-item ${entry.id === 'carbon' ? 'is-featured' : ''}">
              <div class="codex-head">
                <span class="codex-orb" style="background:${DISCOVERY_STYLES[entry.id]?.bg || 'var(--accent-gold)'};">${entry.symbol}</span>
                <span class="codex-charge">${entry.charge}</span>
              </div>
              <h3 class="codex-name">${entry.name}</h3>
              <p class="codex-recipe">${entry.recipe}</p>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="sheet-callout" style="margin-top:10px;">
          <strong>${bonusElements.length > 0 ? `Bonus Pokédex Elements Created (${bonusElements.length}):` : 'Keep Creating Unlimited Elements:'}</strong>
          ${
            bonusElements.length > 0
              ? bonusElements.map((b) => `#${b.z} ${b.name} (${b.symbol})`).join(', ')
              : 'Try building #3 Lithium (3p 4n 3e), #8 Oxygen (8p 8n 8e), #10 Neon (10p 10n 10e), or #18 Argon (18p 22n 18e) to grow your Pokédex!'
          }
        </div>

        <div class="report-actions">
          <button type="button" class="btn-cyan" id="btn-report-sandbox">🧪 Build Unlimited Elements in Sandbox</button>
          <button type="button" class="btn-primary" id="btn-report-codex">Inspect Element Pokédex</button>
          <button type="button" class="btn-secondary" id="btn-report-home">Back to Level Select</button>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#btn-report-codex')?.addEventListener('click', () => {
    soundEngine.playTap();
    openCodexModal();
  });

  container.querySelector('#btn-report-sandbox')?.addEventListener('click', () => {
    soundEngine.playTap();
    store.startSandbox('atom');
  });

  container.querySelector('#btn-report-home')?.addEventListener('click', () => {
    soundEngine.playTap();
    store.setScreen('home');
  });

  return () => {};
}
