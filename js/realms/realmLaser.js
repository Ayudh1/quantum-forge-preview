/**
 * Level 6: Laser Chain (Stimulated Emission)
 * Only exact photon colors kick electrons up onto the glowing "Waiting Shelf".
 * Race to park most atoms before they leak back down, then fire one matching photon
 * and watch the stimulated emission cascade erupt into a coherent laser beam!
 */
export function createLaserRealm(api) {
  const COLORS = [
    { id: 'red', label: 'Red', hex: '#ff4d6d', glow: 'rgba(255, 77, 109, 0.7)' },
    { id: 'green', label: 'Green', hex: '#2ee59d', glow: 'rgba(46, 229, 157, 0.7)' },
    { id: 'blue', label: 'Blue', hex: '#38b6ff', glow: 'rgba(56, 182, 255, 0.7)' },
    { id: 'violet', label: 'Violet', hex: '#c084fc', glow: 'rgba(192, 132, 252, 0.7)' },
  ];

  const STAGES = [
    {
      name: 'Neon Glow Laser',
      atomCount: 8,
      needParked: 5,
      colorIds: ['red', 'green', 'blue'],
      activeTargets: ['red'], // Only Red matches Neon! Blue/Green bounce off!
      shelfLifeSec: 7.5,
      coach: 'Only <strong>Red</strong> matches these atoms! Park <strong>5+</strong> on the Waiting Shelf, then fire!',
    },
    {
      name: 'Ruby Crystal Laser',
      atomCount: 10,
      needParked: 7,
      colorIds: ['red', 'green', 'blue'],
      activeTargets: ['green', 'blue'],
      shelfLifeSec: 6.2,
      coach: 'Tap each atom\'s <strong>exact color</strong> fast before they leak down, then hit <strong>FIRE LASER!</strong>',
    },
    {
      name: 'Quantum Overdrive',
      atomCount: 12,
      needParked: 9,
      colorIds: ['red', 'green', 'blue', 'violet'],
      activeTargets: ['red', 'green', 'blue', 'violet'],
      shelfLifeSec: 5.8,
      coach: 'Race the leak! Match all <strong>4 exact colors</strong> to pack 9+ atoms, then trigger the mega beam!',
    },
  ];

  const cfg = STAGES[api.stageIndex] || STAGES[0];
  const colorMap = Object.fromEntries(COLORS.map((c) => [c.id, c]));

  const atoms = Array.from({ length: cfg.atomCount }, (_, i) => ({
    idx: i,
    colorId: cfg.activeTargets[i % cfg.activeTargets.length],
    parked: false,
    shelfTimer: 0,
    maxShelf: cfg.shelfLifeSec,
    flashAt: 0,
    beamHit: false,
  }));

  let pumpBolts = []; // visual photons zipping to atoms
  let cascadeBolts = []; // synchronized laser photons
  let combo = 0;
  let firingBeam = false;
  let beamProgress = 0;
  let firedCount = 0;
  let finished = false;
  let fireBtnEl = null;

  function getParkedCount() {
    return atoms.filter((a) => a.parked).length;
  }

  function getAtomPos(idx, w, h) {
    const cols = cfg.atomCount >= 12 ? 4 : cfg.atomCount >= 10 ? 5 : 4;
    const rows = Math.ceil(cfg.atomCount / cols);
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const padX = 46;
    const usableW = Math.max(120, w - padX * 2);
    const topMirrorY = Math.max(76, h * 0.21);
    const startY = topMirrorY + 46;
    const endY = h * 0.84;
    const x = cols === 1 ? w * 0.5 : padX + (usableW * col) / (cols - 1);
    const y = rows === 1 ? (startY + endY) * 0.5 : startY + ((endY - startY) * row) / (rows - 1);
    return { x, y };
  }

  function syncHud() {
    const parked = getParkedCount();
    const ready = parked >= cfg.needParked;
    api.setHud({
      goalTitle: `${cfg.name} (${parked}/${cfg.needParked} on Waiting Shelf)`,
      metricText: ready ? '⚡ READY!' : `${parked}/${cfg.atomCount} Parked`,
      progressPct: Math.min(100, Math.round((parked / cfg.needParked) * 100)),
      streakText: combo >= 3 ? `🔥 ${combo}x Pump` : '',
    });

    if (fireBtnEl && !finished && !firingBeam) {
      fireBtnEl.classList.toggle('is-disabled', !ready);
      fireBtnEl.innerHTML = ready
        ? `<span>⚡ FIRE LASER CASCADE! (${parked}x)</span>`
        : `<span>⚡ Park ${cfg.needParked - parked} More to Fire Laser</span>`;
    }
  }

  function pumpColor(colorId) {
    if (finished || firingBeam) return;
    api.setCoach('', '');
    const colObj = colorMap[colorId];
    const { w, h } = api.getSize();

    // Find unparked atom matching this exact color (or refresh lowest-timer parked atom of same color!)
    let target = atoms.find((a) => !a.parked && a.colorId === colorId);
    let refreshed = false;
    if (!target) {
      const sameColorParked = atoms.filter((a) => a.parked && a.colorId === colorId).sort((a, b) => a.shelfTimer - b.shelfTimer);
      if (sameColorParked.length > 0) {
        target = sameColorParked[0];
        refreshed = true;
      }
    }

    if (!target) {
      // Wrong energy step! Photon passes straight through without exciting any atom
      combo = 0;
      api.sound.playPhotonBlock();
      api.showToast(`${colObj.label} light passed right through! Only exact colors kick electrons up.`, 'warn');
      pumpBolts.push({
        x: w * 0.5,
        y: h * 0.94,
        tx: w * (0.25 + Math.random() * 0.5),
        ty: h * 0.1,
        color: colObj.hex,
        t: 0,
        miss: true,
      });
      syncHud();
      return;
    }

    const pos = getAtomPos(target.idx, w, h);
    target.parked = true;
    target.shelfTimer = target.maxShelf;
    target.flashAt = performance.now();
    combo += 1;

    pumpBolts.push({
      x: w * 0.5,
      y: h * 0.94,
      tx: pos.x,
      ty: pos.y - 16,
      color: colObj.hex,
      t: 0,
      miss: false,
    });

    api.sound.playComboHit(combo);
    api.spawnRing(pos.x, pos.y - 14, colObj.hex, 36);
    if (refreshed) {
      api.spawnFloatText('Refreshed!', pos.x, pos.y - 26, '#aef4ff');
    } else if (getParkedCount() === cfg.needParked) {
      api.sound.playShellSealed(2);
      api.spawnFloatText('⚡ SHELF FULL! FIRE!', w * 0.5, h * 0.38, '#ffe066');
    }
    syncHud();
  }

  function triggerLaserCascade() {
    if (finished || firingBeam) return;
    const parked = getParkedCount();
    if (parked < cfg.needParked) {
      api.sound.playRepelOrWarn();
      api.showToast(`Park at least ${cfg.needParked} atoms on the Waiting Shelf first!`, 'warn');
      return;
    }

    firingBeam = true;
    beamProgress = 0;
    firedCount = parked;
    api.triggerHitStop(45);
    api.triggerShake(9, 450);
    api.sound.playLaserCascade(parked);

    const { w, h } = api.getSize();
    const parkedAtoms = atoms.filter((a) => a.parked);
    parkedAtoms.forEach((a, order) => {
      const pos = getAtomPos(a.idx, w, h);
      cascadeBolts.push({
        x: pos.x,
        y: pos.y - 14,
        atom: a,
        delay: order * 0.055,
        t: 0,
      });
    });
    api.spawnFloatText(`⚡ ${parked}x LASER CHAIN!`, w * 0.5, h * 0.22, '#ffe066');
  }

  function renderControls() {
    const colorBtns = cfg.colorIds
      .map((cid) => {
        const c = colorMap[cid];
        return `
          <button type="button" class="realm-chip-btn" data-pump="${cid}" style="border-color:${c.hex}; box-shadow:0 4px 0 rgba(10,8,30,0.85), 0 0 12px ${c.glow};">
            <span style="width:11px;height:11px;border-radius:50%;background:${c.hex};box-shadow:0 0 8px ${c.hex};"></span>
            <span>${c.label}</span>
          </button>
        `;
      })
      .join('');

    const dock = api.setControlsHtml(`
      <button type="button" class="realm-big-hold-btn is-coral is-disabled" id="btn-laser-fire">
        <span>⚡ Park ${cfg.needParked} Atoms to Fire Laser</span>
      </button>
      <div class="realm-btn-row ${cfg.colorIds.length === 4 ? 'is-4' : 'is-3'}">
        ${colorBtns}
      </div>
    `);

    fireBtnEl = dock.querySelector('#btn-laser-fire');
    fireBtnEl?.addEventListener('click', triggerLaserCascade);

    dock.querySelectorAll('[data-pump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pumpColor(btn.getAttribute('data-pump'));
      });
    });
  }

  renderControls();
  syncHud();
  api.setCoach('PUMP', cfg.coach);

  return {
    update(dt, now, w, h) {
      // Leak timer on parked atoms (unless firing cascade!)
      if (!firingBeam && !finished) {
        let changed = false;
        for (const a of atoms) {
          if (a.parked) {
            a.shelfTimer -= dt;
            if (a.shelfTimer <= 0) {
              a.parked = false;
              a.shelfTimer = 0;
              changed = true;
              const pos = getAtomPos(a.idx, w, h);
              api.spawnFloatText('Leaked!', pos.x, pos.y + 12, '#ff8fab');
            }
          }
        }
        if (changed) syncHud();
      }

      for (const b of pumpBolts) b.t += dt * 4.8;
      pumpBolts = pumpBolts.filter((b) => b.t < 1);

      if (firingBeam && !finished) {
        beamProgress += dt * 1.15;
        for (const cb of cascadeBolts) {
          if (beamProgress >= cb.delay && !cb.atom.beamHit) {
            cb.atom.beamHit = true;
            cb.atom.parked = false;
            api.spawnRing(cb.x, cb.y, '#ffe066', 44);
          }
        }
        if (beamProgress >= 1.1) {
          finished = true;
          api.sound.playLevelUp();
          const starForged = firedCount >= cfg.atomCount - 1;
          api.showResult({
            won: true,
            kicker: starForged ? '★ Star-Forged Full Cavity!' : `Stage ${api.stageIndex + 1} Complete!`,
            title: `${firedCount}x Coherent Laser Beam!`,
            sub: 'One matching photon cloned itself across every waiting atom in perfect lockstep!',
            bestScore: firedCount * 100,
            starForged,
          });
        }
      }
    },

    draw(ctx, now, w, h) {
      // Mirrored Laser Cavity Frame
      const topMirrorY = Math.max(76, h * 0.21);
      const botMirrorY = h * 0.92;
      ctx.save();
      ctx.strokeStyle = 'rgba(182, 198, 255, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(16, topMirrorY, w - 32, botMirrorY - topMirrorY, 18);
      ctx.stroke();

      // Top Semi-Mirror (Output Coupler)
      ctx.fillStyle = firingBeam ? '#ffe066' : '#48e5ff';
      ctx.fillRect(w * 0.28, topMirrorY - 3, w * 0.44, 6);
      ctx.fillStyle = '#cfd8ff';
      ctx.font = '900 10px "SF Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LASER MIRROR OUTPUT', w * 0.5, topMirrorY - 11);

      // Draw each atom with Ground Orbit + Upper Waiting Shelf
      for (const a of atoms) {
        const { x, y } = getAtomPos(a.idx, w, h);
        const col = colorMap[a.colorId];

        // Upper "Waiting Shelf" platform
        ctx.strokeStyle = a.parked ? col.hex : 'rgba(182, 198, 255, 0.28)';
        ctx.lineWidth = a.parked ? 3 : 1.5;
        ctx.beginPath();
        ctx.moveTo(x - 18, y - 18);
        ctx.lineTo(x + 18, y - 18);
        ctx.stroke();

        // Ground shelf
        ctx.strokeStyle = 'rgba(182, 198, 255, 0.24)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x - 16, y + 14);
        ctx.lineTo(x + 16, y + 14);
        ctx.stroke();

        // Color step indicator dot between shelves
        ctx.fillStyle = col.hex;
        ctx.globalAlpha = a.parked ? 0.9 : 0.55;
        ctx.beginPath();
        ctx.arc(x, y - 2, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        // Electron orb (sits on Waiting Shelf if parked, else Ground!)
        const ey = a.parked ? y - 24 : y + 8;
        const glowR = a.parked ? 18 : 11;
        const eg = ctx.createRadialGradient(x, ey, 2, x, ey, glowR);
        eg.addColorStop(0, '#ffffff');
        eg.addColorStop(0.5, a.parked ? col.hex : '#64748b');
        eg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(x, ey, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = a.parked ? col.hex : '#94a3b8';
        ctx.beginPath();
        ctx.arc(x, ey, 7.5, 0, Math.PI * 2);
        ctx.fill();

        // Shrinking leak ring around parked electron
        if (a.parked) {
          const frac = Math.max(0, a.shelfTimer / a.maxShelf);
          ctx.strokeStyle = frac < 0.3 ? '#ff5e7e' : '#ffe066';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(x, ey, 11.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
          ctx.stroke();
        }
      }

      // Pump photon bolts
      for (const b of pumpBolts) {
        const bx = b.x + (b.tx - b.x) * b.t;
        const by = b.y + (b.ty - b.y) * b.t;
        ctx.fillStyle = b.color;
        ctx.globalAlpha = b.miss ? 0.5 : 1;
        ctx.beginPath();
        ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Blinding Coherent Laser Beam Cascade!
      if (firingBeam) {
        const intensity = Math.min(1, beamProgress * 1.8);
        const beamW = 14 + intensity * 26;
        const beamGrad = ctx.createLinearGradient(w * 0.5 - beamW, 0, w * 0.5 + beamW, 0);
        beamGrad.addColorStop(0, 'rgba(255, 77, 109, 0)');
        beamGrad.addColorStop(0.3, `rgba(255, 107, 139, ${0.75 * intensity})`);
        beamGrad.addColorStop(0.5, `rgba(255, 255, 255, ${0.98 * intensity})`);
        beamGrad.addColorStop(0.7, `rgba(255, 107, 139, ${0.75 * intensity})`);
        beamGrad.addColorStop(1, 'rgba(255, 77, 109, 0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(w * 0.5 - beamW, 0, beamW * 2, botMirrorY);

        // Synchronized wave crest lines racing upward
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let yy = botMirrorY; yy >= 0; yy -= 6) {
          const xx = w * 0.5 + Math.sin(yy * 0.14 + now * 0.04) * 8;
          if (yy === botMirrorY) ctx.moveTo(xx, yy);
          else ctx.lineTo(xx, yy);
        }
        ctx.stroke();
      }

      ctx.restore();
    },

    onPointerDown(x, y) {
      // Bonus touch interaction: tapping directly on an atom pumps its exact color!
      if (finished || firingBeam) return;
      const { w, h } = api.getSize();
      for (const a of atoms) {
        const pos = getAtomPos(a.idx, w, h);
        if (Math.hypot(x - pos.x, y - pos.y) < 30) {
          pumpColor(a.colorId);
          return;
        }
      }
    },
  };
}
