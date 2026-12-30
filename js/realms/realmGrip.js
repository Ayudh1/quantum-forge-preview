/**
 * Level 7: Grip (Heisenberg Uncertainty Principle)
 * Hold to squeeze (OR pinch with two fingers directly on the ring!).
 * The tighter you confine the particle's space, the wilder its speed thrashes,
 * until it bursts out! That same quantum restlessness stops electrons collapsing into the Nucleus.
 */
export function createGripRealm(api) {
  const STAGES = [
    {
      name: 'Feel the Pushback',
      mode: 'burst',
      goalDesc: 'Squeeze tight until the particle bursts out!',
      coach: '<strong>Hold to Squeeze</strong> (or 2-finger pinch) until the particle thrashes free!',
    },
    {
      name: 'Hold the Sweet Spot',
      mode: 'balance',
      targetTime: 3.0,
      zoneMin: 0.44,
      zoneMax: 0.68,
      goalDesc: 'Hold inside the Golden Zone for 3.0s without bursting!',
      coach: 'Pulse <strong>Hold &amp; Release</strong> to keep the ring inside the pulsing Golden Zone!',
    },
    {
      name: 'Why Atoms Stay Huge',
      mode: 'atom',
      goalDesc: 'Try to crush the electron into the tiny Nucleus!',
      coach: 'Squeeze the electron toward the <strong>Nucleus</strong> and watch uncertainty fight back!',
    },
  ];

  const cfg = STAGES[api.stageIndex] || STAGES[0];

  let squeeze = 0.08; // 0 (wide relaxed) -> 1 (crushed -> burst!)
  let holding = false;
  let burstOut = false;
  let burstTimer = 0;
  let holdZoneSec = 0;
  let finished = false;
  let holdBtnEl = null;

  // Particle position relative to chamber center
  let px = 12;
  let py = -8;
  let vx = 85;
  let vy = 62;
  let trail = [];
  let shards = [];

  function syncHud() {
    const spacePct = Math.max(4, Math.round((1 - squeeze) * 100));
    const wildPct = Math.min(999, Math.round(12 + Math.pow(squeeze, 2.2) * 320));
    let prog = Math.round(squeeze * 100);
    if (cfg.mode === 'balance') {
      prog = Math.min(100, Math.round((holdZoneSec / cfg.targetTime) * 100));
    }
    api.setHud({
      goalTitle: cfg.mode === 'balance' ? `${cfg.name} (${holdZoneSec.toFixed(1)}s / ${cfg.targetTime.toFixed(1)}s)` : cfg.goalDesc,
      metricText: `Space ${spacePct}% · Speed ${wildPct}%`,
      progressPct: prog,
      streakText: squeeze > 0.72 ? '⚡ WILD!' : '',
    });
  }

  function triggerBurst(w, h) {
    if (burstOut) return;
    burstOut = true;
    burstTimer = 0;
    holding = false;
    holdBtnEl?.classList.remove('is-holding');
    api.sound.playGripBurst();
    api.triggerHitStop(45);
    api.triggerShake(11, 380);
    api.spawnRing(w * 0.5, h * 0.48, '#ff6b8b', 130);

    // Burst shards flying outward
    const ang = Math.atan2(vy, vx);
    vx = Math.cos(ang) * 520;
    vy = Math.sin(ang) * 520;
    shards = Array.from({ length: 16 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 16;
      return {
        x: w * 0.5 + Math.cos(a) * 30,
        y: h * 0.48 + Math.sin(a) * 30,
        vx: Math.cos(a) * (120 + Math.random() * 140),
        vy: Math.sin(a) * (120 + Math.random() * 140),
        alpha: 1,
      };
    });

    if (cfg.mode === 'burst') {
      api.spawnFloatText('💥 UNCERTAINTY BURST!', w * 0.5, h * 0.24, '#ffe066');
    } else if (cfg.mode === 'atom') {
      api.spawnFloatText('✨ ELECTRON PUSHED BACK!', w * 0.5, h * 0.22, '#6ef3ff');
    } else {
      api.spawnFloatText('💥 Squeezed Too Tight!', w * 0.5, h * 0.24, '#ff8fab');
    }
  }

  function startHold() {
    if (finished || burstOut) return;
    holding = true;
    holdBtnEl?.classList.add('is-holding');
    api.setCoach('', '');
    api.sound.startFuseCharge(1.8);
  }

  function stopHold() {
    holding = false;
    holdBtnEl?.classList.remove('is-holding');
    api.sound.stopFuseCharge();
  }

  function renderControls() {
    const dock = api.setControlsHtml(`
      <button type="button" class="realm-big-hold-btn is-violet" id="btn-grip-hold">
        <span>🌀 Hold to Squeeze Trap</span>
      </button>
      <div class="realm-sub-note">
        Hold the button (or pinch with 2 fingers on the ring!) to shrink the particle's space.
      </div>
    `);
    holdBtnEl = dock.querySelector('#btn-grip-hold');
    if (holdBtnEl) {
      holdBtnEl.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        startHold();
      });
      holdBtnEl.addEventListener('pointerup', (e) => {
        e.preventDefault();
        stopHold();
      });
      holdBtnEl.addEventListener('pointercancel', stopHold);
      holdBtnEl.addEventListener('pointerleave', stopHold);
    }
  }

  renderControls();
  syncHud();
  api.setCoach('GRIP', cfg.coach);

  return {
    update(dt, now, w, h) {
      const maxR = Math.min(w, h) * 0.36;
      const minR = 24;

      if (!burstOut && !finished) {
        if (holding) {
          squeeze = Math.min(1, squeeze + dt * 0.44);
        } else {
          squeeze = Math.max(0.06, squeeze - dt * 0.38);
        }

        const trapR = maxR - (maxR - minR) * squeeze;

        // Heisenberg Uncertainty: tighter space -> speed skyrockets!
        const speedMult = 1 + Math.pow(squeeze, 2.15) * 9.5;
        const curSpeed = Math.hypot(vx, vy) || 1;
        const targetSpeed = 105 * speedMult;
        vx = (vx / curSpeed) * targetSpeed;
        vy = (vy / curSpeed) * targetSpeed;

        px += vx * dt;
        py += vy * dt;

        // Bounce wildly off the shrinking confinement ring
        const dist = Math.hypot(px, py);
        if (dist > trapR - 8) {
          const nx = px / (dist || 1);
          const ny = py / (dist || 1);
          px = nx * (trapR - 8);
          py = ny * (trapR - 8);
          const dot = vx * nx + vy * ny;
          vx -= 2 * dot * nx + (Math.random() - 0.5) * 80 * squeeze;
          vy -= 2 * dot * ny + (Math.random() - 0.5) * 80 * squeeze;
          if (squeeze > 0.55) {
            api.triggerShake(1.2 + squeeze * 3.2, 70);
          }
        }

        trail.push({ x: w * 0.5 + px, y: h * 0.48 + py, alpha: 1 });
        if (trail.length > 22) trail.shift();
        for (const t of trail) t.alpha *= 0.86;

        // Stage 2: Sweet Spot balance timer
        if (cfg.mode === 'balance') {
          if (squeeze >= cfg.zoneMin && squeeze <= cfg.zoneMax) {
            holdZoneSec += dt;
            if (holdZoneSec >= cfg.targetTime) {
              finished = true;
              stopHold();
              api.sound.playLevelUp();
              api.showResult({
                won: true,
                kicker: '★ Star-Forged Quantum Grip!',
                title: 'Balanced Uncertainty!',
                sub: 'You held the particle right on the edge of quantum restlessness for 3 full seconds!',
                bestScore: 100,
                starForged: true,
              });
            }
          } else {
            holdZoneSec = Math.max(0, holdZoneSec - dt * 0.45);
          }
        }

        // Burst threshold!
        if (squeeze >= 0.96) {
          triggerBurst(w, h);
        }

        syncHud();
      } else if (burstOut) {
        burstTimer += dt;
        px += vx * dt;
        py += vy * dt;
        for (const s of shards) {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.alpha = Math.max(0, s.alpha - dt * 1.3);
        }

        if (!finished && burstTimer >= 0.72) {
          finished = true;
          if (cfg.mode === 'burst') {
            api.sound.playDiscovery();
            api.showResult({
              won: true,
              kicker: 'Uncertainty Principle Unlocked!',
              title: 'It Burst Right Out!',
              sub: 'Pinning a particle into a tiny spot forces its speed to explode. Next: balance the golden zone!',
              starForged: true,
            });
          } else if (cfg.mode === 'atom') {
            api.sound.playLevelUp();
            api.showResult({
              won: true,
              kicker: '★ Why Atoms Are 99.9999% Empty!',
              title: 'The Electron Refused to Crash!',
              sub: 'Squeezing an electron into the tiny Nucleus makes it thrash so wildly it always puffs back out into a wide cloud!',
              bestScore: 100,
              starForged: true,
            });
          } else {
            api.sound.playRepelOrWarn();
            api.showResult({
              won: false,
              kicker: 'Trap Shattered!',
              title: 'Squeezed Too Tight!',
              sub: 'Release slightly before it bursts to hold inside the glowing Golden Zone for 3 seconds!',
              primaryLabel: 'Try Again ↺',
              secondaryLabel: '',
            });
          }
        }
      }
    },

    draw(ctx, now, w, h) {
      const cx = w * 0.5;
      const cy = h * 0.48;
      const maxR = Math.min(w, h) * 0.36;
      const minR = 24;
      const trapR = maxR - (maxR - minR) * squeeze;

      // Stage 2: Pulsing Golden Target Zone Band
      if (cfg.mode === 'balance') {
        const outerZ = maxR - (maxR - minR) * cfg.zoneMin;
        const innerZ = maxR - (maxR - minR) * cfg.zoneMax;
        const inZone = squeeze >= cfg.zoneMin && squeeze <= cfg.zoneMax;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, outerZ, 0, Math.PI * 2);
        ctx.arc(cx, cy, innerZ, 0, Math.PI * 2, true);
        ctx.fillStyle = inZone ? 'rgba(62, 240, 165, 0.24)' : 'rgba(255, 217, 61, 0.14)';
        ctx.fill();
        ctx.strokeStyle = inZone ? '#3ef0a5' : 'rgba(255, 217, 61, 0.65)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(cx, cy, outerZ, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, innerZ, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Stage 3: Tiny Center Nucleus + Outer Empty-Space Ring!
      if (cfg.mode === 'atom') {
        // Stable outer electron cloud boundary after burst
        ctx.save();
        ctx.strokeStyle = burstOut ? 'rgba(72, 229, 255, 0.7)' : 'rgba(72, 229, 255, 0.22)';
        ctx.lineWidth = burstOut ? 3 : 1.5;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Tiny glowing center Nucleus
        ctx.fillStyle = '#ff6b6b';
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe5ec';
        ctx.font = '900 9.5px "SF Pro Rounded", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Nucleus', cx, cy + 19);
      }

      // Confinement Trap Ring (vibrates intensely as squeeze rises!)
      if (!burstOut) {
        const vib = squeeze > 0.4 ? Math.sin(now * 0.08) * squeeze * 3.5 : 0;
        ctx.save();
        ctx.strokeStyle = squeeze > 0.78 ? '#ff5e7e' : squeeze > 0.45 ? '#ffd93d' : '#a78bfa';
        ctx.lineWidth = 3.5 + squeeze * 2.5;
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 12 + squeeze * 18;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(14, trapR + vib), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Shards on Burst
      for (const s of shards) {
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = '#ffd93d';
        ctx.beginPath();
        ctx.arc(s.x, s.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Thrashing Particle Trail
      ctx.save();
      for (let i = 1; i < trail.length; i += 1) {
        ctx.strokeStyle = squeeze > 0.72 ? '#ff6b8b' : '#6ef3ff';
        ctx.globalAlpha = trail[i].alpha * 0.65;
        ctx.lineWidth = 2 + (i / trail.length) * 3.5;
        ctx.beginPath();
        ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
        ctx.lineTo(trail[i].x, trail[i].y);
        ctx.stroke();
      }
      ctx.restore();

      // Particle Orb
      const drawX = cx + px;
      const drawY = cy + py;
      const orbColor = squeeze > 0.75 ? '#ff5e7e' : '#48e5ff';
      const g = ctx.createRadialGradient(drawX, drawY, 2, drawX, drawY, 18);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.5, orbColor);
      g.addColorStop(1, 'rgba(72, 229, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(drawX, drawY, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 10.5px "SF Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cfg.mode === 'atom' ? 'e⁻' : 'q', drawX, drawY + 0.5);

      // Dual Live Uncertainty Bars along Bottom of Canvas (hidden on win banner so zero overlap!)
      if (!finished) {
        const barY = h * 0.9;
        const halfW = Math.min(132, w * 0.36);

        // Left Bar: Space (Δx) shrinking
        ctx.fillStyle = 'rgba(15, 11, 44, 0.8)';
        ctx.beginPath();
        ctx.roundRect(16, barY, halfW, 11, 6);
        ctx.fill();
        ctx.fillStyle = '#a78bfa';
        ctx.beginPath();
        ctx.roundRect(16, barY, Math.max(8, halfW * (1 - squeeze)), 11, 6);
        ctx.fill();
        ctx.fillStyle = '#cfd8ff';
        ctx.font = '800 10px "SF Pro Rounded", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('Space (Tight)', 16, barY - 8);

        // Right Bar: Speed (Δp) exploding!
        const rx = w - 16 - halfW;
        ctx.fillStyle = 'rgba(15, 11, 44, 0.8)';
        ctx.beginPath();
        ctx.roundRect(rx, barY, halfW, 11, 6);
        ctx.fill();
        const speedFill = Math.min(1, 0.1 + Math.pow(squeeze, 1.8) * 0.95);
        ctx.fillStyle = squeeze > 0.72 ? '#ff5e7e' : '#ffd93d';
        ctx.beginPath();
        ctx.roundRect(rx, barY, halfW * speedFill, 11, 6);
        ctx.fill();
        ctx.fillStyle = '#ffe885';
        ctx.textAlign = 'right';
        ctx.fillText('Restlessness (Wild!)', w - 16, barY - 8);
      }
    },

    onPointerDown(_x, _y, _e, pointerCount) {
      if (pointerCount === 1) startHold();
    },
    onPointerUp(_x, _y, _e, pointerCount) {
      if (pointerCount === 0) stopHold();
    },
    onPinch(deltaDist) {
      // Real 2-finger pinch directly controls trap squeeze!
      if (finished || burstOut) return;
      holding = false;
      api.setCoach('', '');
      squeeze = Math.max(0.06, Math.min(1, squeeze - deltaDist * 0.0045));
      syncHud();
    },
    destroy() {
      api.sound.stopFuseCharge();
    },
  };
}
