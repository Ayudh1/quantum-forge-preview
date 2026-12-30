/**
 * Level 3: Ignite the Sun (Quantum Tunnelling)
 * Hold to charge a proton, release at the repulsion wall around another proton.
 * Never enough energy to climb over, yet the probability wave leaks through.
 * Trade-off: many cheap weak shots vs. medium Gamow sweet-spot shots vs. expensive heavy shots.
 */
export function createTunnelRealm(api) {
  const STAGES = [
    {
      name: 'Red Dwarf',
      goalFusions: 2,
      maxEnergy: 100,
      barrierStrength: 0.92,
      wallThickness: 28,
      starHue: '#ff8a4c',
    },
    {
      name: 'Our Sun',
      goalFusions: 3,
      maxEnergy: 100,
      barrierStrength: 1.08,
      wallThickness: 34,
      starHue: '#ffd93d',
    },
    {
      name: 'Blue Giant',
      goalFusions: 4,
      maxEnergy: 110,
      barrierStrength: 1.24,
      wallThickness: 40,
      starHue: '#6ef3ff',
    },
  ];

  const cfg = STAGES[api.stageIndex] || STAGES[0];

  let energy = cfg.maxEnergy;
  let fusions = 0;
  let shotsFired = 0;
  let streak = 0;
  let consecutiveBounces = 0;
  let charging = false;
  let charge = 0; // 0..1
  let shot = null; // active flying proton
  let starGlow = 0;
  let starGlowTarget = 0;
  let finished = false;
  let holdBtnEl = null;

  function calcEnergyCost(c) {
    // Nonlinear cost: weak shots are super cheap (8), sweet spot ~22, max overcharge burns 52!
    return Math.round(8 + Math.pow(c, 1.55) * 44);
  }

  function calcTunnelChance(c) {
    // Real Gamow-style WKB exponential rise: weak = tiny, sweet spot ~0.35-0.48, max < 0.72
    const exponent = -3.15 * cfg.barrierStrength * (1 - c * 0.84);
    const raw = Math.exp(exponent);
    return Math.max(0.05, Math.min(0.74, raw));
  }

  function syncHud() {
    const pct = Math.round((fusions / cfg.goalFusions) * 100);
    api.setHud({
      goalTitle: `Ignite ${cfg.name} (${fusions}/${cfg.goalFusions} Fusions)`,
      metricText: `⚡ ${Math.max(0, Math.round(energy))} Energy`,
      progressPct: pct,
      streakText: streak >= 2 ? `🔥 ${streak}x Tunnel` : '',
    });
  }

  function renderControls() {
    const dock = api.setControlsHtml(`
      <button type="button" class="realm-big-hold-btn" id="btn-tunnel-hold">
        <span>☀️ Hold to Charge Proton</span>
      </button>
      <div class="realm-sub-note" id="tunnel-sub-note">
        Hold &amp; release! Balance weak cheap shots vs. strong shots before energy runs out.
      </div>
    `);
    holdBtnEl = dock.querySelector('#btn-tunnel-hold');
    if (holdBtnEl) {
      holdBtnEl.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        beginCharge();
      });
      holdBtnEl.addEventListener('pointerup', (e) => {
        e.preventDefault();
        releaseCharge();
      });
      holdBtnEl.addEventListener('pointercancel', () => cancelCharge());
      holdBtnEl.addEventListener('pointerleave', () => {
        if (charging) releaseCharge();
      });
    }
  }

  function beginCharge() {
    if (finished || shot || energy < 8) return;
    charging = true;
    charge = 0.08;
    holdBtnEl?.classList.add('is-holding');
    api.setCoach('', '');
    api.sound.startFuseCharge(1.25);
  }

  function cancelCharge() {
    if (!charging) return;
    charging = false;
    charge = 0;
    holdBtnEl?.classList.remove('is-holding');
    api.sound.stopFuseCharge();
  }

  function releaseCharge() {
    if (!charging || finished) return;
    charging = false;
    holdBtnEl?.classList.remove('is-holding');
    api.sound.stopFuseCharge();

    const maxAffordable = energy;
    let c = Math.max(0.08, Math.min(1, charge));
    let cost = calcEnergyCost(c);
    while (cost > maxAffordable && c > 0.08) {
      c = Math.max(0.08, c - 0.05);
      cost = calcEnergyCost(c);
    }
    if (cost > energy) cost = energy;
    energy = Math.max(0, energy - cost);
    shotsFired += 1;

    const baseChance = calcTunnelChance(c);
    // Subtle fairness boost only on medium+ shots after consecutive bounces (never lets zero-power spam cheese)
    const fairBoost = c >= 0.35 ? Math.min(0.18, consecutiveBounces * 0.08) : 0;
    const willTunnel = Math.random() < Math.min(0.84, baseChance + fairBoost);

    const { w, h } = api.getSize();
    const startY = h * 0.84;
    const wallY = h * 0.48;
    const targetY = h * 0.24;

    shot = {
      x: w * 0.5,
      y: startY,
      startY,
      wallY,
      targetY,
      charge: c,
      chance: baseChance,
      willTunnel,
      phase: 'fly', // fly | squeeze | tunnel | bounce
      t: 0,
      trail: [],
    };
    charge = 0;
    api.sound.playTap();
    syncHud();
  }

  function checkLossIfStuck() {
    if (finished || fusions >= cfg.goalFusions) return;
    if (energy < 8) {
      finished = true;
      api.sound.playRepelOrWarn();
      api.showResult({
        won: false,
        kicker: 'Out of Proton Energy',
        title: `${cfg.name} Stayed Dark`,
        sub: 'Tip: Medium-strong shots near the golden sweet spot give the best tunnel odds per energy!',
        primaryLabel: 'Try Again ↺',
        secondaryLabel: '',
      });
    }
  }

  renderControls();
  syncHud();
  api.setCoach('HOLD', 'Charge a proton &amp; release at the repulsion wall!');

  return {
    update(dt, now, w, h) {
      starGlow += (starGlowTarget - starGlow) * Math.min(1, dt * 4.5);

      if (charging) {
        const nextC = Math.min(1, charge + dt * 0.82);
        if (calcEnergyCost(nextC) <= energy) {
          charge = nextC;
        }
        const cost = calcEnergyCost(charge);
        const pct = Math.round(calcTunnelChance(charge) * 100);
        if (holdBtnEl) {
          holdBtnEl.innerHTML = `<span>⚡ Release! (${pct}% Tunnel · -${cost} Energy)</span>`;
        }
      } else if (holdBtnEl && !finished) {
        holdBtnEl.innerHTML = `<span>☀️ Hold to Charge Proton</span>`;
      }

      if (!shot) return;

      shot.trail.push({ x: shot.x, y: shot.y, alpha: 1 });
      if (shot.trail.length > 18) shot.trail.shift();
      for (const tr of shot.trail) tr.alpha *= 0.88;

      if (shot.phase === 'fly') {
        shot.t += dt * (2.6 + shot.charge * 1.4);
        const p = Math.min(1, shot.t);
        shot.y = shot.startY + (shot.wallY + cfg.wallThickness * 0.5 - shot.startY) * p;
        if (p >= 1) {
          shot.phase = 'squeeze';
          shot.t = 0;
          api.triggerHitStop(32);
        }
      } else if (shot.phase === 'squeeze') {
        shot.t += dt * 4.8;
        if (shot.t >= 1) {
          if (shot.willTunnel) {
            shot.phase = 'tunnel';
            shot.t = 0;
            api.sound.playTunnelFuse(shot.charge >= 0.4 && shot.charge <= 0.72);
            api.spawnRing(w * 0.5, shot.wallY, '#48e5ff', 88);
            api.spawnFloatText('⚡ TUNNELLED THROUGH!', w * 0.5, shot.wallY - 22, '#6ef3ff');
          } else {
            shot.phase = 'bounce';
            shot.t = 0;
            streak = 0;
            consecutiveBounces += 1;
            api.sound.playRepelOrWarn();
            api.triggerShake(4, 180);
            api.spawnFloatText('Wall Repelled!', w * 0.5, shot.wallY + 26, '#ff8fab');
            syncHud();
          }
        }
      } else if (shot.phase === 'tunnel') {
        shot.t += dt * 2.9;
        const p = Math.min(1, shot.t);
        shot.y = shot.wallY + (shot.targetY - shot.wallY) * p;
        if (p >= 1) {
          fusions += 1;
          streak += 1;
          consecutiveBounces = 0;
          starGlowTarget = Math.min(1, fusions / cfg.goalFusions);
          api.triggerShake(7 + fusions * 2, 300);
          api.spawnRing(w * 0.5, shot.targetY, cfg.starHue, 110);
          api.spawnConfetti(w * 0.5, shot.targetY, 22);
          api.spawnFloatText(
            fusions >= cfg.goalFusions ? '☀️ STAR IGNITED!' : `✨ FUSION ${fusions}/${cfg.goalFusions}!`,
            w * 0.5,
            shot.targetY - 28,
            '#ffe066'
          );
          shot = null;
          syncHud();

          if (fusions >= cfg.goalFusions) {
            finished = true;
            api.sound.playLevelUp();
            const starForged = energy >= 25;
            api.showResult({
              won: true,
              kicker: starForged ? '★ Star-Forged Efficiency!' : `Stage ${api.stageIndex + 1} Complete!`,
              title: `${cfg.name} Is Shining!`,
              sub: `Tunnelled ${cfg.goalFusions} protons with ${Math.round(energy)} energy left. That is how the real Sun burns!`,
              bestScore: Math.round(energy),
              starForged,
            });
          } else {
            checkLossIfStuck();
          }
        }
      } else if (shot.phase === 'bounce') {
        shot.t += dt * 2.5;
        const p = Math.min(1, shot.t);
        shot.y = shot.wallY + cfg.wallThickness * 0.5 + p * (h * 0.28);
        shot.x = w * 0.5 + Math.sin(p * Math.PI) * 28 * (shotsFired % 2 === 0 ? 1 : -1);
        if (p >= 1) {
          shot = null;
          checkLossIfStuck();
        }
      }
    },

    draw(ctx, now, w, h) {
      const cx = w * 0.5;
      const wallY = h * 0.48;
      const targetY = h * 0.24;
      const launchY = h * 0.84;

      // Growing Star Core at Top
      const starR = 24 + starGlow * 34 + Math.sin(now * 0.005) * (2 + starGlow * 3);
      const auraR = starR * (2.2 + starGlow * 1.3);
      const starGrad = ctx.createRadialGradient(cx, targetY, 4, cx, targetY, auraR);
      starGrad.addColorStop(0, starGlow > 0.1 ? '#ffffff' : 'rgba(255, 180, 120, 0.55)');
      starGrad.addColorStop(0.28, cfg.starHue);
      starGrad.addColorStop(0.65, `rgba(255, 159, 67, ${0.12 + starGlow * 0.42})`);
      starGrad.addColorStop(1, 'rgba(255, 159, 67, 0)');
      ctx.fillStyle = starGrad;
      ctx.beginPath();
      ctx.arc(cx, targetY, auraR, 0, Math.PI * 2);
      ctx.fill();

      // Solar flare rays when ignited or glowing
      if (starGlow > 0.2) {
        ctx.save();
        ctx.translate(cx, targetY);
        ctx.rotate(now * 0.0007);
        const rays = 12;
        for (let i = 0; i < rays; i += 1) {
          const ang = (i / rays) * Math.PI * 2;
          ctx.strokeStyle = cfg.starHue;
          ctx.globalAlpha = starGlow * 0.42;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * (starR + 4), Math.sin(ang) * (starR + 4));
          ctx.lineTo(Math.cos(ang) * (starR + 18 + starGlow * 28), Math.sin(ang) * (starR + 18 + starGlow * 28));
          ctx.stroke();
        }
        ctx.restore();
      }

      // Target Proton inside the Star Nucleus
      const tpGrad = ctx.createRadialGradient(cx - 4, targetY - 4, 2, cx, targetY, 17);
      tpGrad.addColorStop(0, '#ffffff');
      tpGrad.addColorStop(0.5, '#ff7b89');
      tpGrad.addColorStop(1, '#c22b38');
      ctx.fillStyle = tpGrad;
      ctx.beginPath();
      ctx.arc(cx, targetY, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 12px "SF Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('p⁺', cx, targetY + 0.5);

      // Electric Repulsion Wall (Potential Barrier)
      const wallHalf = cfg.wallThickness * 0.5;
      const wallGrad = ctx.createLinearGradient(0, wallY - wallHalf, 0, wallY + wallHalf);
      wallGrad.addColorStop(0, 'rgba(56, 182, 255, 0.14)');
      wallGrad.addColorStop(0.5, 'rgba(72, 229, 255, 0.52)');
      wallGrad.addColorStop(1, 'rgba(56, 182, 255, 0.14)');
      ctx.fillStyle = wallGrad;
      ctx.fillRect(18, wallY - wallHalf, w - 36, cfg.wallThickness);

      ctx.strokeStyle = 'rgba(120, 238, 255, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(18, wallY - wallHalf);
      ctx.lineTo(w - 18, wallY - wallHalf);
      ctx.moveTo(18, wallY + wallHalf);
      ctx.lineTo(w - 18, wallY + wallHalf);
      ctx.stroke();

      // Label on wall
      ctx.fillStyle = 'rgba(210, 248, 255, 0.9)';
      ctx.font = '800 10.5px "SF Pro Rounded", sans-serif';
      ctx.fillText('⚡ REPULSION WALL (TOO HIGH TO CLIMB!)', cx, wallY);

      // Live Energy Bar on Left Edge
      const barX = 16;
      const barTop = h * 0.58;
      const barH = h * 0.3;
      const barW = 10;
      ctx.fillStyle = 'rgba(15, 12, 42, 0.8)';
      ctx.strokeStyle = 'rgba(182, 198, 255, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(barX, barTop, barW, barH, 6);
      ctx.fill();
      ctx.stroke();

      const fillFrac = Math.max(0, Math.min(1, energy / cfg.maxEnergy));
      const fillH = barH * fillFrac;
      ctx.fillStyle = fillFrac < 0.25 ? '#ff5e7e' : '#ffd93d';
      ctx.beginPath();
      ctx.roundRect(barX + 1.5, barTop + barH - fillH + 1.5, barW - 3, Math.max(0, fillH - 3), 5);
      ctx.fill();

      // If charging: draw leaking quantum wave tail piercing THROUGH the wall!
      if (charging) {
        const chance = calcTunnelChance(charge);
        const sweet = charge >= 0.42 && charge <= 0.72;
        const waveAmp = 8 + charge * 18;
        ctx.save();
        ctx.strokeStyle = sweet ? '#ffd93d' : '#6ef3ff';
        ctx.lineWidth = 2.6;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        for (let yy = launchY - 18; yy >= targetY + 18; yy -= 4) {
          let decay = 1;
          if (yy < wallY + wallHalf && yy > wallY - wallHalf) {
            const throughFrac = (wallY + wallHalf - yy) / cfg.wallThickness;
            decay = Math.exp(-throughFrac * (2.6 - charge * 1.6));
          } else if (yy <= wallY - wallHalf) {
            decay = chance * 0.95;
          }
          const xx = cx + Math.sin(yy * 0.13 - now * 0.015) * waveAmp * decay;
          if (yy === launchY - 18) ctx.moveTo(xx, yy);
          else ctx.lineTo(xx, yy);
        }
        ctx.stroke();

        // Charge percentage callout
        ctx.globalAlpha = 1;
        ctx.fillStyle = sweet ? '#ffe066' : '#aef4ff';
        ctx.font = '900 13px "SF Mono", monospace';
        ctx.fillText(`${Math.round(chance * 100)}% Tunnel Chance`, cx, wallY - wallHalf - 16);
        if (sweet) {
          ctx.fillStyle = '#3ef0a5';
          ctx.font = '900 10.5px "SF Pro Rounded", sans-serif';
          ctx.fillText('★ SOLAR SWEET SPOT', cx, wallY - wallHalf - 32);
        }
        ctx.restore();
      }

      // Launcher Proton at Bottom (when no shot in flight)
      if (!shot) {
        const pulse = charging ? 1 + charge * 0.32 + Math.sin(now * 0.03) * 0.05 : 1 + Math.sin(now * 0.005) * 0.04;
        const r = 17 * pulse;
        if (charging) {
          ctx.strokeStyle = charge >= 0.42 && charge <= 0.72 ? '#ffd93d' : '#ff9f43';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, launchY, r + 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * charge);
          ctx.stroke();
        }
        const pGrad = ctx.createRadialGradient(cx - 4, launchY - 4, 2, cx, launchY, r);
        pGrad.addColorStop(0, '#fff5cc');
        pGrad.addColorStop(0.45, '#ff6b6b');
        pGrad.addColorStop(1, '#c22b38');
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.arc(cx, launchY, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 12px "SF Mono", monospace';
        ctx.fillText('p⁺', cx, launchY + 0.5);
      } else {
        // Draw flying / tunnelling proton
        for (const tr of shot.trail) {
          ctx.fillStyle = shot.phase === 'tunnel' ? '#6ef3ff' : '#ff8fab';
          ctx.globalAlpha = tr.alpha * 0.45;
          ctx.beginPath();
          ctx.arc(tr.x, tr.y, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        const isGhost = shot.phase === 'tunnel' && shot.y > wallY - wallHalf - 8;
        ctx.save();
        ctx.globalAlpha = isGhost ? 0.65 : 1;
        ctx.fillStyle = isGhost ? '#6ef3ff' : '#ff6b6b';
        ctx.beginPath();
        ctx.arc(shot.x, shot.y, isGhost ? 19 : 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 11.5px "SF Mono", monospace';
        ctx.fillText(isGhost ? 'ψ' : 'p⁺', shot.x, shot.y + 0.5);
        ctx.restore();
      }
    },

    onPointerDown() {
      beginCharge();
    },
    onPointerUp() {
      releaseCharge();
    },
    destroy() {
      api.sound.stopFuseCharge();
    },
  };
}
