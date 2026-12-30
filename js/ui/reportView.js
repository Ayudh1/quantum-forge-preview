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
  const { mistakes, discovered } = store.getState();
  const accuracy = Math.max(20, Math.round((20 / (20 + mistakes)) * 100));
  const coreCount = getCoreCodexCount(discovered);
  const level2Entries = CODEX_CATALOG.filter((c) => !c.secret && c.level === 2);
  const secretsUnlocked = CODEX_CATALOG.filter((c) => c.secret && discovered.includes(c.id));

  container.innerHTML = `
    <div class="view-screen">
      <div class="view-scroll">
        <section class="discovery-banner">
          <div class="hero-kicker is-cyan">★ Level 2 Complete · Carbon Forged!</div>
          <h1>You've Forged Carbon, the Building Block of All Life on Earth!</h1>
          <p>From tiny colored quarks all the way to Carbon-12, you filled your Level 1 and Level 2 Codex and unlocked <strong>Level 3: Light, Neon &amp; Lasers</strong>!</p>
          <div class="metrics-row">
            <div class="metric-tile">
              <div class="m-val" id="report-accuracy">${accuracy}%</div>
              <div class="m-lbl">Forge Precision</div>
            </div>
            <div class="metric-tile">
              <div class="m-val" id="report-codex">${coreCount}/${CORE_CODEX_IDS.length} Core</div>
              <div class="m-lbl">+ ${secretsUnlocked.length}/4 Bonus Trophies</div>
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
          <strong>${secretsUnlocked.length > 0 ? `Bonus Discoveries Found (${secretsUnlocked.length}/4):` : '4 Bonus Discoveries Waiting in Sandbox:'}</strong>
          ${
            secretsUnlocked.length > 0
              ? secretsUnlocked.map((s) => `${s.name} (${s.symbol})`).join(', ')
              : 'Jump into Sandbox to discover Triple-Up (u+u+u), Triple-Down (d+d+d), Moon fuel Helium-3 (2p+1n+2e), and Carbon-14 (6p+8n+6e)!'
          }
        </div>

        <div class="report-actions">
          <button type="button" class="btn-primary" id="btn-report-codex">Inspect Full Universe Codex</button>
          <button type="button" class="btn-cyan" id="btn-report-sandbox">Play Free Particle Sandbox</button>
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
