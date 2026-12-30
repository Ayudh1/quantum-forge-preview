/**
 * Level 5: Particle Paint (Wave-Particle Duality / Double-Slit)
 * Tap or hold to fire electrons dot by dot and watch interference stripes emerge.
 * Toggle a physical electronic DETECTOR (never an eyeball!) at one slit and stripes vanish!
 * Puzzle mode: drag the slits so bright interference stripes hit golden targets (and Stage 3 uses the detector to win!).
 */
export function createSlitRealm(api) {
  const STAGES = [
    {
      name: 'Paint the Stripes',
      mode: 'discover',
      goalWaveDots: 36,
      goalDetectDots: 16,
      defaultGap: 0.22,
      defaultShift: 0,
      targets: [],
      hazards: [],
      coach: 'Hold <strong>Fire Electrons</strong> to paint wave stripes, then switch the <strong>Detector ON</strong>!',
    },
    {
      name: 'Aim the Bright Bands',
      mode: 'puzzle',
      goalHits: 24,
      defaultGap: 0.14,
      defaultShift: -0.1,
      targets: [0.22, 0.5, 0.78], // x fractions where bright fringes must land
      hazards: [0.36, 0.64],
      coach: 'Drag the <strong>Slit Gap</strong> until bright bands hit all 3 golden targets, then fire!',
    },
    {
      name: 'Collapse the Wave!',
      mode: 'collapse-puzzle',
      goalHits: 20,
      defaultGap: 0.28,
      defaultShift: 0,
      targets: [0.36, 0.64], // directly behind the two slits!
      hazards: [0.5, 0.2, 0.8], // center bright fringe is a hazard -> Detector ON wins!
      coach: 'Center wave stripes hit red hazards! Switch the <strong>Detector ON</strong> to collapse into 2 beams!',
    },
  ];

  const cfg = STAGES[api.stageIndex] || STAGES[0];

  let detectorOn = false;
  let slitGap = cfg.defaultGap; // 0.10 .. 0.36 of width
  let slitShift = cfg.defaultShift; // -0.14 .. 0.14 of width
  let firing = false;
  let fireTimer = 0;
  let electrons = []; // in-flight electrons
  let landedDots = []; // { xFrac, yOff, detected }
  let waveDots = 0;
  let detectDots = 0;
  let targetHits = [0, 0, 0];
  let hazardHits = 0;
  let finished = false;
  let draggingSlits = false;
  let dragStartX = 0;
  let dragStartShift = 0;

  function intensityAt(xFrac) {
    // Physical double-slit probability density (normalized roughly 0..1)
    const center = 0.5 + slitShift;
    const leftSlit = center - slitGap * 0.5;
    const rightSlit = center + slitGap * 0.5;
    if (detectorOn) {
      // Two classical Gaussian clumps directly behind leftSlit and rightSlit
      const sigma = 0.052;
      const g1 = Math.exp(-Math.pow((xFrac - leftSlit) / sigma, 2));
      const g2 = Math.exp(-Math.pow((xFrac - rightSlit) / sigma, 2));
      return Math.min(1, g1 + g2);
    }
    // Quantum interference: envelope * cos^2(k * slitGap * (x - center))
    const env = Math.exp(-Math.pow((xFrac - center) / 0.34, 2));
    const phase = Math.PI * (slitGap * 16.2) * (xFrac - center);
    const cosVal = Math.cos(phase);
    return env * cosVal * cosVal;
  }

  function sampleLandingX() {
    // Rejection sampling from real probability distribution intensityAt(x)
    for (let tries = 0; tries < 60; tries += 1) {
      const x = 0.06 + Math.random() * 0.88;
      if (Math.random() < intensityAt(x)) return x;
    }
    return 0.5 + slitShift;
  }

  function fireOneElectron() {
    if (finished) return;
    const { w, h } = api.getSize();
    const targetXFrac = sampleLandingX();
    const chosenSlitSide = Math.random() < 0.5 ? -1 : 1;
    electrons.push({
      x: w * 0.5,
      y: h * 0.88,
      startX: w * 0.5,
      startY: h * 0.88,
      slitY: h * 0.52,
      screenY: h * 0.16,
      targetXFrac,
      slitSide: chosenSlitSide,
      detected: detectorOn,
      t: 0,
    });
  }

  function getPuzzleTargetProgress() {
    if (cfg.mode === 'discover') {
      const p1 = Math.min(1, waveDots / cfg.goalWaveDots);
      const p2 = Math.min(1, detectDots / cfg.goalDetectDots);
      return Math.round((p1 * 0.6 + p2 * 0.4) * 100);
    }
    const perTarget = Math.ceil(cfg.goalHits / cfg.targets.length);
    const sum = cfg.targets.reduce((acc, _, i) => acc + Math.min(perTarget, targetHits[i] || 0), 0);
    return Math.min(100, Math.round((sum / (perTarget * cfg.targets.length)) * 100));
  }

  function syncHud() {
    const pct = getPuzzleTargetProgress();
    if (cfg.mode === 'discover') {
      const stepTxt =
        waveDots < cfg.goalWaveDots
          ? `Paint Wave Stripes (${waveDots}/${cfg.goalWaveDots})`
          : `Turn Detector ON (${detectDots}/${cfg.goalDetectDots})`;
      api.setHud({
        goalTitle: stepTxt,
        metricText: detectorOn ? '📡 Detector ON' : '🌊 Wave Mode',
        progressPct: pct,
        streakText: `${landedDots.length} Dots`,
      });
    } else {
      api.setHud({
        goalTitle: `${cfg.name} (${pct}%)`,
        metricText: detectorOn ? '📡 Detector ON' : '🌊 Wave Mode',
        progressPct: pct,
        streakText: hazardHits > 0 ? `⚠️ ${hazardHits} Hazard` : '★ Clean Aim',
      });
    }
  }

  function renderControls() {
    const dock = api.setControlsHtml(`
      ${
        cfg.mode !== 'discover'
          ? `<div class="realm-slider-box">
              <div class="realm-slider-head">
                <span>Slit Spacing (aim bright stripes!)</span>
                <strong id="slit-gap-val">${Math.round(slitGap * 100)} nm</strong>
              </div>
              <input type="range" min="11" max="34" step="1" value="${Math.round(slitGap * 100)}" class="realm-range" id="slit-gap-slider" />
            </div>`
          : ''
      }
      <div class="realm-btn-row">
        <button type="button" class="realm-big-hold-btn is-cyan" id="btn-slit-fire">
          <span>⚡ Hold to Fire</span>
        </button>
        <button type="button" class="realm-chip-btn ${detectorOn ? 'is-detector-on' : ''}" id="btn-slit-detector">
          <span>📡 Detector: ${detectorOn ? 'ON' : 'OFF'}</span>
        </button>
      </div>
    `);

    const fireBtn = dock.querySelector('#btn-slit-fire');
    if (fireBtn) {
      fireBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        firing = true;
        fireOneElectron();
        fireBtn.classList.add('is-holding');
        api.setCoach('', '');
      });
      const stop = () => {
        firing = false;
        fireBtn.classList.remove('is-holding');
      };
      fireBtn.addEventListener('pointerup', stop);
      fireBtn.addEventListener('pointercancel', stop);
      fireBtn.addEventListener('pointerleave', stop);
    }

    dock.querySelector('#btn-slit-detector')?.addEventListener('click', () => {
      detectorOn = !detectorOn;
      // Clear dots on switch so the contrast between stripes vs. 2 clumps is unmistakable!
      landedDots = [];
      if (cfg.mode !== 'discover') {
        targetHits = cfg.targets.map(() => 0);
        hazardHits = 0;
      }
      api.sound.playQuarkDrop(detectorOn ? 6 : 3);
      api.showToast(
        detectorOn
          ? '📡 Physical detector ON: wave collapsed into 2 straight piles!'
          : '🌊 Detector OFF: electrons ripple as interfering waves!',
        detectorOn ? 'secret' : 'ok'
      );
      renderControls();
      syncHud();
    });

    dock.querySelector('#slit-gap-slider')?.addEventListener('input', (e) => {
      slitGap = Number(e.target.value) / 100;
      landedDots = [];
      targetHits = cfg.targets.map(() => 0);
      const valEl = dock.querySelector('#slit-gap-val');
      if (valEl) valEl.textContent = `${Math.round(slitGap * 100)} nm`;
      syncHud();
    });
  }

  renderControls();
  syncHud();
  api.setCoach('PLAY', cfg.coach);

  return {
    update(dt, now, w) {
      if (firing && !finished) {
        fireTimer += dt;
        if (fireTimer >= 0.055) {
          fireTimer = 0;
          fireOneElectron();
        }
      }

      const center = 0.5 + slitShift;
      const leftSlitX = (center - slitGap * 0.5) * w;
      const rightSlitX = (center + slitGap * 0.5) * w;

      for (const el of electrons) {
        el.t += dt * 3.1;
        if (el.t < 0.48) {
          const p = el.t / 0.48;
          el.y = el.startY + (el.slitY - el.startY) * p;
          const slitX = el.slitSide < 0 ? leftSlitX : rightSlitX;
          el.x = el.detected ? el.startX + (slitX - el.startX) * p : w * 0.5;
        } else {
          const p = Math.min(1, (el.t - 0.48) / 0.52);
          el.y = el.slitY + (el.screenY - el.slitY) * p;
          const slitX = el.slitSide < 0 ? leftSlitX : rightSlitX;
          const startAfter = el.detected ? slitX : w * center;
          el.x = startAfter + (el.targetXFrac * w - startAfter) * p;
        }

        if (el.t >= 1) {
          landedDots.push({
            xFrac: el.targetXFrac,
            yOff: (Math.random() - 0.5) * 32,
            detected: el.detected,
          });
          if (landedDots.length > 260) landedDots.shift();

          if (Math.random() < 0.45) {
            api.sound.playPhotonPass(Math.round(el.targetXFrac * 7));
          }

          if (cfg.mode === 'discover') {
            if (el.detected) detectDots += 1;
            else waveDots += 1;
            if (waveDots === cfg.goalWaveDots && !detectorOn) {
              api.setCoach('NEXT', 'Stripes emerged! Now tap <strong>Detector: ON</strong> &amp; fire again!', true);
              api.sound.playShellSealed(1);
            }
            if (!finished && waveDots >= cfg.goalWaveDots && detectDots >= cfg.goalDetectDots) {
              finished = true;
              firing = false;
              api.sound.playLevelUp();
              api.showResult({
                won: true,
                kicker: 'Wave-Particle Mystery Solved!',
                title: 'Stripes Vanished on Measurement!',
                sub: 'Measuring which slit each electron took collapsed the wave. Next: aim the stripes!',
                starForged: true,
              });
            }
          } else {
            const perTarget = Math.ceil(cfg.goalHits / cfg.targets.length);
            cfg.targets.forEach((tx, idx) => {
              if (Math.abs(el.targetXFrac - tx) < 0.068) {
                targetHits[idx] = (targetHits[idx] || 0) + 1;
              }
            });
            cfg.hazards.forEach((hx) => {
              if (Math.abs(el.targetXFrac - hx) < 0.055) {
                hazardHits += 1;
              }
            });

            const allHit = cfg.targets.every((_, idx) => (targetHits[idx] || 0) >= perTarget);
            if (!finished && allHit) {
              finished = true;
              firing = false;
              api.sound.playLevelUp();
              const clean = hazardHits <= 4;
              api.showResult({
                won: true,
                kicker: clean ? '★ Star-Forged Wave Aim!' : `Stage ${api.stageIndex + 1} Cleared!`,
                title: cfg.mode === 'collapse-puzzle' ? 'Wave Collapsed on Target!' : 'All Targets Painted!',
                sub:
                  cfg.mode === 'collapse-puzzle'
                    ? 'Turning the physical detector ON eliminated the interference lobes and hit both targets cleanly!'
                    : 'Changing slit spacing steered the quantum interference stripes straight onto the targets!',
                bestScore: Math.max(10, 100 - hazardHits * 4),
                starForged: clean,
              });
            }
          }
          syncHud();
        }
      }

      electrons = electrons.filter((el) => el.t < 1);
    },

    draw(ctx, now, w, h) {
      const screenY = h * 0.16;
      const slitY = h * 0.52;
      const gunY = h * 0.89;
      const center = 0.5 + slitShift;
      const leftSlitX = (center - slitGap * 0.5) * w;
      const rightSlitX = (center + slitGap * 0.5) * w;
      const slitOpening = 16;

      // Top Phosphor Target Screen Box
      ctx.fillStyle = 'rgba(11, 9, 34, 0.92)';
      ctx.strokeStyle = 'rgba(72, 229, 255, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(14, screenY - 26, w - 28, 52, 13);
      ctx.fill();
      ctx.stroke();

      // Faint live intensity curve preview along top screen so puzzle aiming is crystal-clear
      ctx.save();
      ctx.beginPath();
      for (let px = 18; px <= w - 18; px += 4) {
        const val = intensityAt(px / w);
        const py = screenY + 20 - val * 34;
        if (px === 18) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = detectorOn ? 'rgba(255, 107, 139, 0.55)' : 'rgba(62, 240, 165, 0.48)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Puzzle Target & Hazard Pads on the Screen
      const perTarget = cfg.targets.length > 0 ? Math.ceil(cfg.goalHits / cfg.targets.length) : 1;
      cfg.hazards.forEach((hx) => {
        ctx.fillStyle = 'rgba(255, 77, 109, 0.28)';
        ctx.strokeStyle = '#ff4d6d';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(hx * w - 15, screenY - 22, 30, 44, 7);
        ctx.fill();
        ctx.stroke();
      });
      cfg.targets.forEach((tx, idx) => {
        const fillFrac = Math.min(1, (targetHits[idx] || 0) / perTarget);
        ctx.fillStyle = fillFrac >= 1 ? 'rgba(62, 240, 165, 0.34)' : 'rgba(255, 217, 61, 0.2)';
        ctx.strokeStyle = fillFrac >= 1 ? '#3ef0a5' : '#ffd93d';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(tx * w - 20, screenY - 24, 40, 48, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = fillFrac >= 1 ? '#3ef0a5' : '#ffe885';
        ctx.font = '900 10px "SF Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(fillFrac >= 1 ? '★' : `${Math.round(fillFrac * 100)}%`, tx * w, screenY - 32);
      });

      // Landed Electron Dots painted on Phosphor Screen
      for (const d of landedDots) {
        ctx.fillStyle = d.detected ? '#ff8fab' : '#6ef3ff';
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(d.xFrac * w, screenY + d.yOff * 0.6, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Subtle Quantum Wave Ripples (only when Detector is OFF!)
      if (!detectorOn) {
        ctx.save();
        for (let r = 0; r < 4; r += 1) {
          const rad = ((now * 0.065 + r * 36) % 145) + 12;
          const alpha = Math.max(0, 1 - rad / 155) * 0.26;
          ctx.strokeStyle = `rgba(72, 229, 255, ${alpha})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(leftSlitX, slitY, rad, Math.PI, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(rightSlitX, slitY, rad, Math.PI, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Metallic Double-Slit Barrier
      ctx.fillStyle = '#3b3378';
      ctx.strokeStyle = 'rgba(182, 198, 255, 0.55)';
      ctx.lineWidth = 1.8;
      const barH = 12;
      const segments = [
        [14, Math.max(14, leftSlitX - slitOpening * 0.5)],
        [leftSlitX + slitOpening * 0.5, Math.max(leftSlitX + slitOpening * 0.5, rightSlitX - slitOpening * 0.5)],
        [rightSlitX + slitOpening * 0.5, w - 14],
      ];
      for (const [x1, x2] of segments) {
        if (x2 - x1 > 2) {
          ctx.beginPath();
          ctx.roundRect(x1, slitY - barH / 2, x2 - x1, barH, 5);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Physical Electronic Detector Probe at Left Slit (hardware sensor, NEVER an eyeball!)
      const detX = Math.max(40, leftSlitX - 38);
      const detY = slitY + 24;
      ctx.save();
      ctx.fillStyle = detectorOn ? '#be123c' : 'rgba(42, 36, 94, 0.92)';
      ctx.strokeStyle = detectorOn ? '#ff8fab' : 'rgba(182, 198, 255, 0.48)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(detX - 28, detY - 11, 56, 22, 8);
      ctx.fill();
      ctx.stroke();
      // Sensor LED dot + crisp full SENSOR label
      ctx.fillStyle = detectorOn ? '#3ef0a5' : '#64748b';
      ctx.beginPath();
      ctx.arc(detX - 18, detY, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 8.5px "SF Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('SENSOR', detX - 11, detY + 0.5);

      if (detectorOn) {
        // Laser measurement beam scanning left slit
        ctx.strokeStyle = 'rgba(255, 94, 126, 0.85)';
        ctx.lineWidth = 2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(detX + 18, detY - 10);
        ctx.lineTo(leftSlitX, slitY);
        ctx.stroke();
      }
      ctx.restore();

      // In-flight electrons
      for (const el of electrons) {
        ctx.fillStyle = el.detected ? '#ff8fab' : '#6ef3ff';
        ctx.beginPath();
        ctx.arc(el.x, el.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Electron Gun at bottom
      ctx.fillStyle = '#24b6ff';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(w * 0.5 - 22, gunY - 12, 44, 24, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#032030';
      ctx.font = '900 11px "SF Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('e⁻ GUN', w * 0.5, gunY + 0.5);
    },

    onPointerDown(x, y) {
      const { h } = api.getSize();
      if (Math.abs(y - h * 0.52) < 38) {
        draggingSlits = true;
        dragStartX = x;
        dragStartShift = slitShift;
      } else {
        firing = true;
        fireOneElectron();
      }
    },

    onPointerMove(x) {
      if (!draggingSlits) return;
      const { w } = api.getSize();
      const deltaFrac = (x - dragStartX) / Math.max(1, w);
      slitShift = Math.max(-0.14, Math.min(0.14, dragStartShift + deltaFrac));
    },

    onPointerUp() {
      draggingSlits = false;
      firing = false;
    },
  };
}
