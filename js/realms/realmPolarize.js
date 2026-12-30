/**
 * Level 4: Impossible Light (Quantum Measurement & Polarisation)
 * Two crossed filters (0° & 90°) block all light.
 * Insert 1 filter at 45° -> ~25% of light after Filter 1 comes back!
 * Insert 5 middle filters in 15° steps -> ~66% (two-thirds!) gets through!
 * Photons fire one at a time so every photon visibly passes or dies.
 */
export function createPolarizeRealm(api) {
  const STAGES = [
    {
      name: 'Break the Dark',
      maxMiddle: 1,
      targetPct: 20,
      goalPhotons: 14,
      idealAngles: [45],
      coach: 'Tap <strong>+ Add Filter</strong> &amp; rotate it to <strong>45°</strong> to bring light back!',
    },
    {
      name: 'Light Ladder',
      maxMiddle: 3,
      targetPct: 45,
      goalPhotons: 18,
      idealAngles: [23, 45, 68],
      coach: 'Add <strong>3 filters</strong> &amp; space their angles evenly between 0° and 90°!',
    },
    {
      name: 'Quantum Staircase',
      maxMiddle: 5,
      targetPct: 60,
      goalPhotons: 22,
      idealAngles: [15, 30, 45, 60, 75],
      coach: 'Add <strong>5 middle filters</strong> in <strong>15° steps</strong> to coax two-thirds through!',
    },
  ];

  const cfg = STAGES[api.stageIndex] || STAGES[0];

  let middleFilters = []; // [{ angle: number }]
  let selectedIdx = -1;
  let photons = [];
  let sparks = [];
  let autoFire = true;
  let fireAccum = 0;
  let passedCount = 0;
  let totalAfterFirst = 0;
  let recentPassed = 0;
  let finished = false;
  let draggingCanvas = false;

  function getAllFilters() {
    return [
      { angle: 0, fixed: true, label: '0°' },
      ...middleFilters.map((f, idx) => ({ angle: f.angle, fixed: false, midIdx: idx, label: `${Math.round(f.angle)}°` })),
      { angle: 90, fixed: true, label: '90°' },
    ];
  }

  function calcTheoryTransmission() {
    const all = getAllFilters();
    let prob = 1;
    for (let i = 1; i < all.length; i += 1) {
      const diffRad = ((all[i].angle - all[i - 1].angle) * Math.PI) / 180;
      const c = Math.cos(diffRad);
      prob *= c * c;
    }
    return prob; // fraction of light passing first filter
  }

  function syncHud() {
    const pct = Math.round(calcTheoryTransmission() * 100);
    const goalProgress = Math.min(100, Math.round((recentPassed / cfg.goalPhotons) * 100));
    api.setHud({
      goalTitle: `${cfg.name} (Need ≥${cfg.targetPct}% · ${recentPassed}/${cfg.goalPhotons} Photons)`,
      metricText: `✨ ${pct}% Pass`,
      progressPct: goalProgress,
      streakText: `${middleFilters.length}/${cfg.maxMiddle} Filters`,
    });
  }

  function getBeamBounds(h) {
    const startY = h * 0.91;
    const endY = Math.max(78, h * 0.2);
    return { startY, endY };
  }

  function spawnPhoton(w, h) {
    const all = getAllFilters();
    const { startY, endY } = getBeamBounds(h);
    const filterYs = all.map((_, i) => startY - 24 - ((startY - endY - 48) * i) / (all.length - 1));
    photons.push({
      x: w * 0.5 + (Math.random() - 0.5) * 10,
      y: startY,
      angle: 0, // polarized at 0° right after bottom filter
      nextFilterIdx: 0,
      filterYs,
      alive: true,
      passedAll: false,
    });
  }

  function addFilter() {
    if (finished || middleFilters.length >= cfg.maxMiddle) return;
    const idx = middleFilters.length;
    // Start slightly off ideal angle so the player gets the tactile joy of rotating it into focus!
    const ideal = cfg.idealAngles[idx] || 45;
    const offset = idx % 2 === 0 ? -15 : 15;
    const startAngle = Math.max(5, Math.min(85, ideal + offset));
    middleFilters.push({ angle: startAngle });
    selectedIdx = middleFilters.length - 1;
    recentPassed = 0;
    api.sound.playQuarkDrop(middleFilters.length + 2);
    api.setCoach('', '');
    renderControls();
    syncHud();
  }

  function updateSelectedAngle(newDeg) {
    if (selectedIdx < 0 || selectedIdx >= middleFilters.length) return;
    const clamped = Math.max(0, Math.min(90, Math.round(newDeg)));
    const prev = middleFilters[selectedIdx].angle;
    middleFilters[selectedIdx].angle = clamped;
    const ideal = cfg.idealAngles[selectedIdx];
    if (ideal !== undefined && Math.abs(clamped - ideal) <= 2 && Math.abs(prev - ideal) > 2) {
      api.sound.playPhotonPass(selectedIdx + 3);
      api.spawnFloatText(`★ ${ideal}° LOCK!`, api.getSize().w * 0.5, api.getSize().h * 0.45, '#ffe066');
    }
    const angleValEl = api.getControlsEl().querySelector('#polarize-angle-val');
    if (angleValEl) angleValEl.textContent = `${clamped}°`;
    const sliderEl = api.getControlsEl().querySelector('#polarize-slider');
    if (sliderEl && Number(sliderEl.value) !== clamped) sliderEl.value = String(clamped);
    syncHud();
  }

  function renderControls() {
    const hasSelected = selectedIdx >= 0 && selectedIdx < middleFilters.length;
    const selAngle = hasSelected ? middleFilters[selectedIdx].angle : 45;
    const canAdd = middleFilters.length < cfg.maxMiddle;

    const filterBtns = middleFilters
      .map(
        (f, i) =>
          `<button type="button" class="realm-chip-btn ${i === selectedIdx ? 'is-active' : ''}" data-mid="${i}">F${i + 1}: ${f.angle}°</button>`
      )
      .join('');

    const dock = api.setControlsHtml(`
      ${
        hasSelected
          ? `<div class="realm-slider-box">
              <div class="realm-slider-head">
                <span>Rotate Filter F${selectedIdx + 1} (or drag on screen)</span>
                <strong id="polarize-angle-val">${selAngle}°</strong>
              </div>
              <input type="range" min="0" max="90" step="1" value="${selAngle}" class="realm-range" id="polarize-slider" />
            </div>`
          : `<div class="realm-sub-note">Two crossed filters (0° &amp; 90°) block 100% of light. Slide a filter between them!</div>`
      }
      <div class="realm-btn-row ${middleFilters.length >= 2 ? 'is-3' : ''}">
        ${
          canAdd
            ? `<button type="button" class="realm-chip-btn is-active" id="btn-add-filter">+ Add Filter (${middleFilters.length}/${cfg.maxMiddle})</button>`
            : `<button type="button" class="realm-chip-btn" id="btn-step-even">✨ Even 15° Steps</button>`
        }
        <button type="button" class="realm-chip-btn" id="btn-pulse-photon">⚡ Fire 1</button>
        ${middleFilters.length >= 2 ? `<button type="button" class="realm-chip-btn ${autoFire ? 'is-active' : ''}" id="btn-toggle-stream">${autoFire ? 'Stream: ON' : 'Stream: OFF'}</button>` : ''}
      </div>
      ${middleFilters.length > 1 ? `<div class="realm-btn-row ${middleFilters.length >= 4 ? 'is-4' : 'is-3'}">${filterBtns}</div>` : ''}
    `);

    dock.querySelector('#btn-add-filter')?.addEventListener('click', addFilter);
    dock.querySelector('#btn-pulse-photon')?.addEventListener('click', () => {
      const { w, h } = api.getSize();
      spawnPhoton(w, h);
      api.sound.playTap();
    });
    dock.querySelector('#btn-toggle-stream')?.addEventListener('click', () => {
      autoFire = !autoFire;
      api.sound.playTap();
      renderControls();
    });
    dock.querySelector('#btn-step-even')?.addEventListener('click', () => {
      middleFilters.forEach((f, idx) => {
        f.angle = cfg.idealAngles[idx] || Math.round(((idx + 1) * 90) / (middleFilters.length + 1));
      });
      api.sound.playShellSealed(2);
      renderControls();
      syncHud();
    });
    dock.querySelector('#polarize-slider')?.addEventListener('input', (e) => {
      updateSelectedAngle(Number(e.target.value));
      // Keep filter chip label synced without rebuilding slider
      const chip = dock.querySelector(`[data-mid="${selectedIdx}"]`);
      if (chip) chip.textContent = `F${selectedIdx + 1}: ${middleFilters[selectedIdx].angle}°`;
    });
    dock.querySelectorAll('[data-mid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedIdx = Number(btn.getAttribute('data-mid'));
        api.sound.playTap();
        renderControls();
      });
    });
  }

  renderControls();
  syncHud();
  api.setCoach('TRY IT', cfg.coach);

  return {
    update(dt, now, w, h) {
      if (autoFire && !finished) {
        fireAccum += dt;
        if (fireAccum >= 0.24) {
          fireAccum = 0;
          spawnPhoton(w, h);
        }
      }

      const speed = Math.max(190, h * 0.62);
      const all = getAllFilters();
      const topY = getBeamBounds(h).endY;

      for (const p of photons) {
        if (!p.alive) continue;
        p.y -= speed * dt;

        // Check crossing next filter
        if (p.nextFilterIdx < all.length) {
          const fy = p.filterYs[p.nextFilterIdx];
          if (p.y <= fy) {
            const targetAngle = all[p.nextFilterIdx].angle;
            if (p.nextFilterIdx === 0) {
              // First filter sets baseline polarization 0°
              p.angle = targetAngle;
              totalAfterFirst += 1;
              p.nextFilterIdx += 1;
            } else {
              const diffRad = ((targetAngle - p.angle) * Math.PI) / 180;
              const passProb = Math.cos(diffRad) * Math.cos(diffRad);
              if (Math.random() < passProb) {
                // Quantum state projection! Photon now has the filter's new angle!
                p.angle = targetAngle;
                p.nextFilterIdx += 1;
                sparks.push({ x: p.x, y: fy, color: '#3ef0a5', born: now, life: 280 });
              } else {
                p.alive = false;
                sparks.push({ x: p.x, y: fy, color: '#ff5e7e', born: now, life: 360 });
                if (Math.random() < 0.25) api.sound.playPhotonBlock();
              }
            }
          }
        }

        if (p.alive && p.y <= topY) {
          p.alive = false;
          p.passedAll = true;
          passedCount += 1;
          const theoryPct = Math.round(calcTheoryTransmission() * 100);
          if (theoryPct >= cfg.targetPct) {
            recentPassed += 1;
          }
          api.sound.playPhotonPass(Math.min(7, recentPassed));
          sparks.push({ x: p.x, y: topY, color: '#ffe066', born: now, life: 450 });
          syncHud();

          if (!finished && theoryPct >= cfg.targetPct && recentPassed >= cfg.goalPhotons) {
            finished = true;
            api.sound.playLevelUp();
            api.spawnRing(w * 0.5, topY, '#ffe066', 105);
            const starForged = theoryPct >= cfg.targetPct + 4;
            api.showResult({
              won: true,
              kicker: starForged ? '★ Star-Forged Precision!' : `Stage ${api.stageIndex + 1} Complete!`,
              title: `${theoryPct}% Light Restored!`,
              sub:
                api.stageIndex === 0
                  ? 'One 45° filter brought back ~25% of the light between two blocked walls!'
                  : api.stageIndex === 2
                    ? 'Five middle filters in 15° steps coaxed ~66% (two-thirds!) straight through!'
                    : 'Every filter reset the photon angle so the next jump became easy!',
              bestScore: theoryPct,
              starForged,
            });
          }
        }
      }

      photons = photons.filter((p) => p.alive);
      sparks = sparks.filter((s) => now - s.born < s.life);
    },

    draw(ctx, now, w, h) {
      const cx = w * 0.5;
      const { startY, endY } = getBeamBounds(h);
      const all = getAllFilters();
      const theoryPct = Math.round(calcTheoryTransmission() * 100);

      // Vertical faint beam guide
      ctx.save();
      ctx.strokeStyle = theoryPct > 5 ? `rgba(255, 224, 102, ${0.12 + (theoryPct / 100) * 0.35})` : 'rgba(182, 198, 255, 0.1)';
      ctx.lineWidth = 4;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.moveTo(cx, startY);
      ctx.lineTo(cx, endY);
      ctx.stroke();
      ctx.restore();

      // Top Light Receiver Crystal
      const glowAlpha = Math.min(1, 0.15 + (theoryPct / 100) * 0.95);
      const recGrad = ctx.createRadialGradient(cx, endY, 4, cx, endY, 44);
      recGrad.addColorStop(0, `rgba(255, 245, 180, ${glowAlpha})`);
      recGrad.addColorStop(0.5, `rgba(72, 229, 255, ${glowAlpha * 0.55})`);
      recGrad.addColorStop(1, 'rgba(72, 229, 255, 0)');
      ctx.fillStyle = recGrad;
      ctx.beginPath();
      ctx.arc(cx, endY, 44, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = theoryPct >= cfg.targetPct ? '#ffe066' : 'rgba(160, 178, 225, 0.45)';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, endY, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#151133';
      ctx.font = '900 10.5px "SF Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${theoryPct}%`, cx, endY + 0.5);

      // Draw each Polarizing Filter Disc
      const plateW = Math.min(220, w - 76);
      const plateH = 22;
      all.forEach((f, idx) => {
        const fy = startY - 24 - ((startY - endY - 48) * idx) / (all.length - 1);
        const isSel = !f.fixed && f.midIdx === selectedIdx;

        ctx.save();
        ctx.fillStyle = f.fixed ? 'rgba(28, 24, 72, 0.9)' : isSel ? 'rgba(92, 68, 24, 0.92)' : 'rgba(42, 48, 114, 0.88)';
        ctx.strokeStyle = f.fixed ? 'rgba(182, 198, 255, 0.55)' : isSel ? '#ffd93d' : '#48e5ff';
        ctx.lineWidth = isSel ? 2.6 : 1.8;
        ctx.beginPath();
        ctx.roundRect(cx - plateW / 2, fy - plateH / 2, plateW, plateH, 11);
        ctx.fill();
        ctx.stroke();

        // Draw crisp polarization bars rotated by f.angle
        const rad = (f.angle * Math.PI) / 180;
        const barCount = 9;
        ctx.strokeStyle = f.fixed ? 'rgba(205, 220, 255, 0.7)' : isSel ? '#ffe885' : '#aef4ff';
        ctx.lineWidth = 2;
        for (let b = 0; b < barCount; b += 1) {
          const bx = cx - plateW * 0.36 + (plateW * 0.72 * b) / (barCount - 1);
          const dx = Math.cos(rad) * 8;
          const dy = Math.sin(rad) * 7.5;
          ctx.beginPath();
          ctx.moveTo(bx - dx, fy - dy);
          ctx.lineTo(bx + dx, fy + dy);
          ctx.stroke();
        }

        // Angle pill on right side
        ctx.fillStyle = isSel ? '#ffe066' : '#cfd8ff';
        ctx.font = '900 11px "SF Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(f.fixed ? `🔒 ${f.label}` : `F${f.midIdx + 1} ${f.label}`, cx + plateW / 2 + 8, fy + 0.5);
        ctx.restore();
      });

      // Draw Live Single Photons with visible polarization orientation bars
      for (const p of photons) {
        const rad = (p.angle * Math.PI) / 180;
        const dx = Math.cos(rad) * 9;
        const dy = Math.sin(rad) * 9;
        ctx.save();
        ctx.strokeStyle = '#ffe066';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(p.x - dx, p.y - dy);
        ctx.lineTo(p.x + dx, p.y + dy);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Pass / Die Sparks
      for (const s of sparks) {
        const prog = (now - s.born) / s.life;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - prog);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 5 + prog * 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Bottom Emitter Label
      ctx.fillStyle = '#ffe066';
      ctx.font = '900 11px "SF Pro Rounded", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('☀️ PHOTON EMITTER', cx, h * 0.95);
    },

    onPointerDown(x, y) {
      if (finished || middleFilters.length === 0) return;
      const { h } = api.getSize();
      const { startY, endY } = getBeamBounds(h);
      const all = getAllFilters();
      // Select closest middle filter if tapped near it
      let bestMid = selectedIdx;
      let bestDist = 42;
      all.forEach((f, idx) => {
        if (f.fixed) return;
        const fy = startY - 24 - ((startY - endY - 48) * idx) / (all.length - 1);
        const d = Math.abs(y - fy);
        if (d < bestDist) {
          bestDist = d;
          bestMid = f.midIdx;
        }
      });
      if (bestMid !== selectedIdx && bestMid >= 0) {
        selectedIdx = bestMid;
        api.sound.playTap();
        renderControls();
      }
      draggingCanvas = true;
    },

    onPointerMove(x) {
      if (!draggingCanvas || selectedIdx < 0) return;
      const { w } = api.getSize();
      const frac = Math.max(0, Math.min(1, (x - 36) / Math.max(1, w - 72)));
      updateSelectedAngle(frac * 90);
    },

    onPointerUp() {
      draggingCanvas = false;
    },
  };
}
