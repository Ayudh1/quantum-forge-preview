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
  const accuracy = Math.max(15, Math.round((12 / (12 + mistakes)) * 100));
  const coreCount = getCoreCodexCount(discovered);
  const coreUnlocked = CODEX_CATALOG.filter((c) => !c.secret);
  const secretsUnlocked = CODEX_CATALOG.filter((c) => c.secret && discovered.includes(c.id));

  container.innerHTML = `
    <div class="view-screen">
      <div class="view-scroll">
        <section class="discovery-banner">
          <div class="hero-kicker">★ Round 1 Codex Filled · 4/4 Core</div>
          <h1>${mistakes === 0 ? 'Master of the Quantum Forge' : 'Round 1 Codex Complete!'}</h1>
          <p>Every Round 1 Core slot is locked in. You unlocked <strong>Round 2: Light, Neon &amp; Lasers</strong>!</p>
          <div class="metrics-row">
            <div class="metric-tile">
              <div class="m-val" id="report-accuracy">${accuracy}%</div>
              <div class="m-lbl">Forge Precision</div>
            </div>
            <div class="metric-tile">
              <div class="m-val" id="report-codex">${coreCount}/${CORE_CODEX_IDS.length} Core</div>
              <div class="m-lbl">+ ${secretsUnlocked.length}/4 Secret Trophies</div>
            </div>
          </div>
        </section>

        <div class="section-label">
          <h2>Round 1 Codex Collection</h2>
          <span>All 4 Slots Filled</span>
        </div>
        <div class="codex-grid">
          ${coreUnlocked
            .map(
              (entry) => `
            <div class="codex-item">
              <div class="codex-head">
                <span class="codex-orb" style="background:${DISCOVERY_STYLES[entry.id]?.bg || 'var(--accent-primary)'};">${entry.symbol}</span>
                <span class="codex-charge">${entry.charge}</span>
              </div>
              <h3 class="codex-name">${entry.name}</h3>
              <p class="codex-recipe">${entry.recipe}</p>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="sheet-callout">
          <strong>${secretsUnlocked.length > 0 ? `Secret Trophies Collected (${secretsUnlocked.length}/4):` : '4 Hidden Trophies Waiting in Sandbox:'}</strong>
          ${
            secretsUnlocked.length > 0
              ? secretsUnlocked.map((s) => `${s.name} (${s.symbol})`).join(', ')
              : 'Jump into Sandbox and experiment with u+u+u (Δ⁺⁺), d+d+d (Δ⁻), Heavy Hydrogen (²H), or a 3rd Electron on Helium!'
          }
        </div>

        <div class="report-actions">
          <button type="button" class="btn-primary" id="btn-report-codex">Inspect Completed Codex</button>
          <button type="button" class="btn-secondary" id="btn-report-sandbox">Hunt Secret Trophies in Sandbox</button>
          <button type="button" class="btn-secondary" id="btn-report-home">Back to Universe Roadmap</button>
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
