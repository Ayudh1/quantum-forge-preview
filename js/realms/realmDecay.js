import {
  ENDLESS_DECAY_ISOTOPES,
  U238_BOSS_CHAIN,
  U238_FINAL_STABLE,
} from '../data/realmsData.js';

/**
 * Level 9: Decay Rush (Radioactivity Arcade Mode)
 * Swipe LEFT for Alpha (⁴He chunk) or RIGHT for Beta (n⁰ -> p⁺ + e⁻) before the nucleus goes!
 * Stage 0: Boss Run riding Uranium-238 down all 14 real steps to stable Lead-206.
 * Stage 1: Endless Streak Rush across iconic radioactive isotopes.
 */
export function createDecayRealm(api) {
  const isBoss = api.stageIndex === 0;

  let stepIdx = 0;
  let currentIso = null;
  let streak = 0;
  let bestRunStreak = 0;
  let score = 0;
  let shields = 3;
  let timeLeft = 4.6;
  let maxTime = 4.6;
  let geigerTimer = 0;
  let stableLocked = false;
  let finished = false;
  let swipeStart = null;
  let swipeOffsetX = 0;
  let ejectParticles = []; // flying alpha ⁴He or beta e⁻ particles
  let nucleons = []; // visual cluster dots inside the nucleus

  function buildNucleonCluster(z, n) {
    const count = Math.min(34, Math.max(10, Math.round((z + n) / 7)));
    return Array.from({ length: count }, (_, i) => {
      const a = i * 2.3999632;
      const r = Math.sqrt((i + 0.5) / count) * 34;
      return {
        ox: Math.cos(a) * r,
        oy: Math.sin(a) * r,
        isProton: i % 2 === 0,
      };
    });
  }

  function pickNextIsotope() {
    if (isBoss) {
      if (stepIdx >= U238_BOSS_CHAIN.length) {
        stableLocked = true;
        currentIso = U238_FINAL_STABLE;
        nucleons = buildNucleonCluster(82, 124);
        return;
      }
      currentIso = U238_BOSS_CHAIN[stepIdx];
      // Escalate arcade pace slightly across the 14 steps (still super fair on mobile!)
      maxTime = Math.max(2.9, 5.2 - stepIdx * 0.14);
      timeLeft = maxTime;
      nucleons = buildNucleonCluster(currentIso.z, currentIso.n);
    } else {
      let next = ENDLESS_DECAY_ISOTOPES[Math.floor(Math.random() * ENDLESS_DECAY_ISOTOPES.length)];
      if (currentIso && next.symbol === currentIso.symbol) {
        next = ENDLESS_DECAY_ISOTOPES[(ENDLESS_DECAY_ISOTOPES.indexOf(next) + 1) % ENDLESS_DECAY_ISOTOPES.length];
      }
      currentIso = next;
      maxTime = Math.max(2.0, 4.6 - Math.min(18, streak) * 0.13);
      timeLeft = maxTime;
      nucleons = buildNucleonCluster(currentIso.z, currentIso.n);
    }
  }

  function syncHud() {
    const hearts = '❤️'.repeat(Math.max(0, shields)) + '🖤'.repeat(Math.max(0, 3 - shields));
    if (isBoss) {
      const pct = Math.min(100, Math.round((stepIdx / U238_BOSS_CHAIN.length) * 100));
      api.setHud({
        goalTitle: stableLocked
          ? '👑 Stable Lead-206 Reached!'
          : `Boss Run: ${currentIso.symbol} -> ²⁰⁶Pb (${stepIdx}/${U238_BOSS_CHAIN.length})`,
        metricText: hearts,
        progressPct: pct,
        streakText: streak >= 2 ? `🔥 ${streak}x` : '',
      });
    } else {
      const prevBest = api.store.getState().realmProgress?.decay?.bestScore || 0;
      const topBest = Math.max(prevBest, bestRunStreak);
      api.setHud({
        goalTitle: `Endless Rush · Streak ${streak} (Best ${topBest})`,
        metricText: hearts,
        progressPct: Math.min(100, Math.round((timeLeft / maxTime) * 100)),
        streakText: streak >= 2 ? `🔥 ${streak}x` : `Score ${score}`,
      });
    }
  }

  function spawnDecayBurst(type, w, h) {
    const cx = w * 0.5;
    const cy = h * 0.48;
    if (type === 'alpha') {
      // Heavy golden ⁴He cluster blasts LEFT!
      ejectParticles.push({
        kind: 'alpha',
        x: cx - 32,
        y: cy,
        vx: -280,
        vy: -35,
        alpha: 1,
      });
      api.spawnRing(cx - 26, cy, '#ffd93d', 64);
    } else {
      // Fast cyan electron e⁻ shoots RIGHT!
      ejectParticles.push({
        kind: 'beta',
        x: cx + 32,
        y: cy,
        vx: 340,
        vy: -25,
        alpha: 1,
      });
      api.spawnRing(cx + 26, cy, '#48e5ff', 64);
    }
  }

  function handleSwipeChoice(choice) {
    if (finished || stableLocked || !currentIso) return;
    api.setCoach('', '');
    const { w, h } = api.getSize();

    if (choice === currentIso.decay) {
      // CORRECT DECAY!
      streak += 1;
      bestRunStreak = Math.max(bestRunStreak, streak);
      score += 100 * Math.min(5, 1 + Math.floor(streak / 4));
      spawnDecayBurst(choice, w, h);
      api.sound.playComboHit(streak);
      api.triggerHitStop(22);

      const nextLabel = isBoss
        ? stepIdx + 1 < U238_BOSS_CHAIN.length
          ? U238_BOSS_CHAIN[stepIdx + 1].symbol
          : U238_FINAL_STABLE.symbol
        : currentIso.next;

      api.spawnFloatText(
        `${choice === 'alpha' ? '← α (⁴He)' : 'β (e⁻) →'} ${currentIso.symbol} → ${nextLabel}`,
        w * 0.5,
        h * 0.25,
        choice === 'alpha' ? '#ffe066' : '#6ef3ff'
      );

      stepIdx += 1;
      pickNextIsotope();
      syncHud();

      if (isBoss && stableLocked) {
        finished = true;
        api.sound.playLevelUp();
        api.triggerShake(8, 360);
        api.spawnRing(w * 0.5, h * 0.48, '#3ef0a5', 140);
        const perfect = shields === 3;
        api.showResult({
          won: true,
          kicker: perfect ? '★ Star-Forged Boss Clear!' : '👑 Boss Chain Complete!',
          title: 'Uranium-238 -> Stable Lead-206!',
          sub: `You rode all 14 real decays (8 Alpha, 6 Beta) down to rock-solid Lead-206 with ${bestRunStreak} max streak!`,
          primaryLabel: 'Play Endless Rush →',
          onPrimary: () => api.selectStage(1),
          secondaryLabel: 'Replay Boss Run',
          bestScore: bestRunStreak,
          starForged: perfect,
          bossCleared: true,
        });
      }
    } else {
      // WRONG DECAY!
      handleMiss(
        currentIso.decay === 'alpha'
          ? `${currentIso.symbol} had a golden ⁴He bulge: Swipe LEFT for Alpha!`
          : `${currentIso.symbol} had blue neutron sparks: Swipe RIGHT for Beta!`
      );
    }
  }

  function handleMiss(msg) {
    if (finished || stableLocked) return;
    shields -= 1;
    streak = 0;
    api.sound.playRepelOrWarn();
    api.triggerShake(9, 280);
    api.showToast(msg, 'warn');

    if (shields <= 0) {
      finished = true;
      if (isBoss) {
        api.showResult({
          won: false,
          kicker: `Reached Step ${stepIdx + 1}/14 (${currentIso.symbol})`,
          title: 'Nucleus Destabilized!',
          sub: 'Golden ⁴He bulge on Left = Alpha. Blue neutron sparks on Right = Beta!',
          primaryLabel: 'Retry U-238 Boss ↺',
          secondaryLabel: 'Try Endless Mode',
          onSecondary: () => api.selectStage(1),
          bestScore: bestRunStreak,
        });
      } else {
        const isWin = bestRunStreak >= 5;
        api.showResult({
          won: isWin,
          kicker: isWin ? '🔥 Awesome Arcade Run!' : 'Decay Rush Ended',
          title: `Best Streak: ${bestRunStreak} (${score} pts)`,
          sub: 'Swipe LEFT for golden Alpha (⁴He) or RIGHT for cyan Beta (e⁻) to build massive combos!',
          primaryLabel: 'Play Endless Again ↺',
          secondaryLabel: 'U-238 Boss Run',
          onSecondary: () => api.selectStage(0),
          bestScore: bestRunStreak,
          starForged: bestRunStreak >= 14,
        });
      }
    } else {
      // Reset timer for this nucleus so the player can recover cleanly
      timeLeft = maxTime;
      syncHud();
    }
  }

  function renderControls() {
    const dock = api.setControlsHtml(`
      <div class="realm-btn-row">
        <button type="button" class="realm-chip-btn is-alpha" id="btn-decay-alpha">
          <span>← α Alpha (⁴He)</span>
        </button>
        <button type="button" class="realm-chip-btn is-beta" id="btn-decay-beta">
          <span>β Beta (e⁻) →</span>
        </button>
      </div>
      <div class="realm-sub-note">
        Swipe the Nucleus LEFT/RIGHT or tap the buttons! Golden bulge = Alpha, Blue sparks = Beta.
      </div>
    `);

    dock.querySelector('#btn-decay-alpha')?.addEventListener('click', () => handleSwipeChoice('alpha'));
    dock.querySelector('#btn-decay-beta')?.addEventListener('click', () => handleSwipeChoice('beta'));
  }

  pickNextIsotope();
  renderControls();
  syncHud();
  api.setCoach(
    isBoss ? 'BOSS' : 'RUSH',
    'Golden <strong>⁴He bulge (Left)</strong> = Alpha · Blue <strong>n⁰ spark (Right)</strong> = Beta!'
  );

  return {
    update(dt) {
      if (!finished && !stableLocked) {
        timeLeft -= dt;
        // Geiger tick warning when instability is high
        const ratio = timeLeft / maxTime;
        if (ratio < 0.45) {
          geigerTimer += dt;
          const interval = 0.14 + ratio * 0.45;
          if (geigerTimer >= interval) {
            geigerTimer = 0;
            api.sound.playGeigerTick();
          }
        }
        if (timeLeft <= 0) {
          handleMiss(`${currentIso.symbol} decayed before you caught it! Swipe faster!`);
        } else if (!isBoss) {
          syncHud();
        }
      }

      swipeOffsetX *= 0.82;
      for (const ep of ejectParticles) {
        ep.x += ep.vx * dt;
        ep.y += ep.vy * dt;
        ep.alpha -= dt * 1.65;
      }
      ejectParticles = ejectParticles.filter((ep) => ep.alpha > 0);
    },

    draw(ctx, now, w, h) {
      const cx = w * 0.5 + swipeOffsetX;
      const cy = h * 0.48;
      const timerFrac = stableLocked ? 1 : Math.max(0, Math.min(1, timeLeft / maxTime));
      const wobble = stableLocked ? 0 : (1 - timerFrac) * 6.5;
      const wx = cx + Math.sin(now * 0.045) * wobble;
      const wy = cy + Math.cos(now * 0.052) * wobble;

      // Left / Right Directional Hint Chevrons
      ctx.save();
      ctx.font = '900 12px "SF Pro Rounded", sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = !stableLocked && currentIso.decay === 'alpha' ? 'rgba(255, 224, 102, 0.92)' : 'rgba(255, 224, 102, 0.28)';
      ctx.textAlign = 'left';
      ctx.fillText('← α', 16, cy);
      ctx.fillStyle = !stableLocked && currentIso.decay === 'beta' ? 'rgba(72, 229, 255, 0.92)' : 'rgba(72, 229, 255, 0.28)';
      ctx.textAlign = 'right';
      ctx.fillText('β →', w - 16, cy);
      ctx.restore();

      // Instability Geiger Countdown Ring around the Nucleus
      const ringR = 66;
      ctx.save();
      ctx.strokeStyle = 'rgba(182, 198, 255, 0.18)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(wx, wy, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = stableLocked ? '#3ef0a5' : timerFrac < 0.35 ? '#ff4d6d' : currentIso.decay === 'alpha' ? '#ffd93d' : '#48e5ff';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(wx, wy, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * timerFrac);
      ctx.stroke();
      ctx.restore();

      // Real Physics Visual Cue on the Nucleus!
      if (!stableLocked && currentIso) {
        if (currentIso.decay === 'alpha') {
          // ALPHA CUE: Golden ⁴He cluster visibly bulging & pulling off to the LEFT!
          const pull = 34 + Math.sin(now * 0.014) * 5;
          const bx = wx - pull;
          const bg = ctx.createRadialGradient(bx, wy, 2, bx, wy, 26);
          bg.addColorStop(0, '#fff7cc');
          bg.addColorStop(0.55, 'rgba(255, 217, 61, 0.85)');
          bg.addColorStop(1, 'rgba(255, 159, 67, 0)');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(bx, wy, 26, 0, Math.PI * 2);
          ctx.fill();

          // 4 mini nucleons clustered in the alpha bulge
          const offs = [
            [-5, -4, '#ff6b6b'],
            [5, -4, '#a5b4fc'],
            [-4, 5, '#a5b4fc'],
            [5, 5, '#ff6b6b'],
          ];
          for (const [ox, oy, col] of offs) {
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(bx + ox, wy + oy, 5.2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#ffe885';
          ctx.font = '900 10px "SF Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('⁴He', bx, wy - 19);
        } else {
          // BETA CUE: Cyan neutron-excess sparking on the RIGHT (n⁰ -> p⁺ + e⁻)!
          const sx = wx + 36 + Math.sin(now * 0.018) * 4;
          const sg = ctx.createRadialGradient(sx, wy, 2, sx, wy, 26);
          sg.addColorStop(0, '#ffffff');
          sg.addColorStop(0.5, 'rgba(72, 229, 255, 0.85)');
          sg.addColorStop(1, 'rgba(56, 182, 255, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(sx, wy, 26, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#6ef3ff';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(wx + 18, wy - 6);
          ctx.lineTo(sx - 4, wy + 2);
          ctx.lineTo(sx + 8, wy - 8);
          ctx.stroke();

          ctx.fillStyle = '#aef4ff';
          ctx.font = '900 10px "SF Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('n⁰→p⁺', sx + 2, wy - 19);
        }
      }

      // Main Nucleus Cluster
      const nucGrad = ctx.createRadialGradient(wx, wy, 4, wx, wy, 52);
      nucGrad.addColorStop(0, stableLocked ? 'rgba(62, 240, 165, 0.45)' : 'rgba(255, 107, 139, 0.28)');
      nucGrad.addColorStop(1, 'rgba(255, 107, 139, 0)');
      ctx.fillStyle = nucGrad;
      ctx.beginPath();
      ctx.arc(wx, wy, 52, 0, Math.PI * 2);
      ctx.fill();

      for (const n of nucleons) {
        ctx.fillStyle = stableLocked
          ? n.isProton
            ? '#3ef0a5'
            : '#a5f3fc'
          : n.isProton
            ? '#ff6b6b'
            : '#94a3b8';
        ctx.beginPath();
        ctx.arc(wx + n.ox, wy + n.oy, 6.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Center Isotope Emblem Badge
      ctx.fillStyle = 'rgba(14, 11, 42, 0.88)';
      ctx.strokeStyle = stableLocked ? '#3ef0a5' : '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(wx - 34, wy - 17, 68, 34, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 17px "SF Pro Rounded", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(currentIso.symbol, wx, wy + 0.5);

      // Isotope Name + Real Half-Life Label Below Nucleus
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 14.5px "SF Pro Rounded", sans-serif';
      ctx.fillText(currentIso.name, w * 0.5, cy + 92);
      ctx.fillStyle = '#cfd8ff';
      ctx.font = '800 11.5px "SF Mono", monospace';
      ctx.fillText(
        `${currentIso.z}p⁺ · ${currentIso.n}n⁰ · Half-life: ${currentIso.halfLife}`,
        w * 0.5,
        cy + 111
      );

      // Flying Ejected Alpha or Beta particles
      for (const ep of ejectParticles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ep.alpha);
        ctx.fillStyle = ep.kind === 'alpha' ? '#ffd93d' : '#48e5ff';
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, ep.kind === 'alpha' ? 14 : 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#151133';
        ctx.font = '900 10px "SF Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ep.kind === 'alpha' ? '⁴He' : 'e⁻', ep.x, ep.y + 0.5);
        ctx.restore();
      }
    },

    onPointerDown(x) {
      if (finished || stableLocked) return;
      swipeStart = x;
    },

    onPointerMove(x) {
      if (swipeStart === null || finished || stableLocked) return;
      swipeOffsetX = Math.max(-75, Math.min(75, x - swipeStart));
    },

    onPointerUp(x) {
      if (swipeStart === null || finished || stableLocked) return;
      const dx = x - swipeStart;
      swipeStart = null;
      if (dx <= -34) handleSwipeChoice('alpha');
      else if (dx >= 34) handleSwipeChoice('beta');
    },
  };
}
