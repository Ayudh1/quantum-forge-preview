import {
  CODEX_CATALOG,
  CORE_CODEX_IDS,
  DISCOVERY_STYLES,
  getCoreCodexCount,
  getUnlockedBricks,
  getUtcDateKey,
} from '../data/physicsData.js';
import { store } from '../state/store.js';
import { soundEngine } from '../audio/soundEngine.js';
import { openCodexModal } from './codexModal.js';

export function mountReportView(container) {
  const state = store.getState();
  const { mistakes, discovered, bonusElements = [], starForged = [], bestAccuracy, completions } = state;
  const accuracy = Math.max(20, Math.round((20 / (20 + mistakes)) * 100));
  const coreCount = getCoreCodexCount(discovered);
  const level2Entries = CODEX_CATALOG.filter((c) => !c.secret && c.level === 2);
  const unlockedBricks = getUnlockedBricks(state);

  container.innerHTML = `
    <div class="view-screen">
      <div class="view-scroll">
        <section class="discovery-banner">
          <div class="hero-kicker is-cyan">★ Level 2 Complete · Carbon Forged!</div>
          <h1>You've Forged Carbon, the Building Block of All Life on Earth!</h1>
          <p>Next up: solve Today's Daily Mystery Atom or complete Pokédex Sets in Sandbox to unlock Carbon, Oxygen, Silicon, and Iron Fusion Bricks!</p>
          <div class="metrics-row">
            <div class="metric-tile">
              <div class="m-val" id="report-accuracy">${accuracy}%</div>
              <div class="m-lbl">Precision (Best ${Math.max(bestAccuracy || 0, accuracy)}% · Run #${Math.max(1, completions || 1)})</div>
            </div>
            <div class="metric-tile">
              <div class="m-val" id="report-codex">${coreCount}/${CORE_CODEX_IDS.length} Core</div>
              <div class="m-lbl">+ ${bonusElements.length} Pokédex · ★ ${starForged.length} Star-Forged</div>
            </div>
          </div>
        </section>

        <div class="section-label">
          <h2>Level 2 Elements Forged</h2>
          <span>All 5 Complete!</span>
        </div>
        <div class="codex-grid">
          ${level2Entries
            .map((entry) => {
              const isStar = starForged.includes(entry.id);
              return `
                <div class="codex-item ${entry.id === 'carbon' ? 'is-featured' : ''} ${isStar ? 'is-star-forged' : ''}">
                  <div class="codex-head">
                    <span class="codex-orb" style="background:${DISCOVERY_STYLES[entry.id]?.bg || 'var(--accent-gold)'};">${entry.symbol}</span>
                    <span class="codex-charge">${isStar ? '★ Star-Forged' : entry.charge}</span>
                  </div>
                  <h3 class="codex-name">${entry.name}</h3>
                  <p class="codex-recipe">${entry.recipe}</p>
                </div>
              `;
            })
            .join('')}
        </div>

        <div class="sheet-callout" style="margin-top:10px;">
          <strong>Star Fusion Bricks Unlocked (${unlockedBricks.length}):</strong>
          Complete <strong>Pokédex Sets</strong> inside the Codex to unlock faster Fusion Bricks (` +
    '⁴He, ¹²C, ¹⁶O, ²⁸Si, ⁵⁶Fe' +
    `) and pin mystery elements as Bounties!
        </div>

        <div class="report-actions">
          <button type="button" class="btn-primary" id="btn-report-level3">☀️ Continue to Level 3: Ignite the Sun →</button>
          <button type="button" class="btn-cyan" id="btn-report-daily">📅 Play Today's Mystery Forge →</button>
          <button type="button" class="btn-secondary" id="btn-report-sandbox">🧪 Build Unlimited Pokédex Elements</button>
          <button type="button" class="btn-secondary" id="btn-report-codex">Inspect Pokédex Sets &amp; Bounties</button>
          <button type="button" class="btn-secondary" id="btn-report-home">Back to Home Hub</button>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#btn-report-level3')?.addEventListener('click', () => {
    soundEngine.playTap();
    store.startRealm('tunnel', 0);
  });

  container.querySelector('#btn-report-daily')?.addEventListener('click', () => {
    soundEngine.playTap();
    store.startDaily(getUtcDateKey(0));
  });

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
