/**
 * Level 8: The Big Chill (Bose-Einstein Condensate)
 * Swipe/flick (or tap) away the fastest fiery-red atoms from the magnetic trap
 * so the slow cold atoms settle colder and colder, their quantum waves grow,
 * and suddenly hundreds of dots snap into ONE giant glowing super-wave!
 */
export function createChillRealm(api) {
  const STAGES = [
    {
      name: 'First Freeze',
      totalAtoms: 30,
      hotFraction: 0.42,
      minSurvivors: 12,
      heatSpikeSec: 0, // calm first stage
      coach: '<strong>Swipe or tap</strong> the fast fiery-orange atoms out! Keep the icy-blue ones!',
    },
    {
      name: 'Thermal Spikes',
      totalAtoms: 38,
      hotFraction: 0.46,
      minSurvivors: 15,
      heatSpikeSec: 3.4,
      coach: 'Flick hot atoms fast! Stray heat warms an atom every few seconds.',
    },
    {
      name: 'Mega Condensate',
      totalAtoms: 48,
      hotFraction: 0.48,
      minSurvivors: 20,
      heatSpikeSec: 2.5,
      coach: 'Chill the giant cloud cleanly to snap 20+ atoms into a mega super-wave!',
    },
  ];

  const cfg = STAGES[api.stageIndex] || STAGES[0];

  let atoms = [];
  let flyingOut = [];
  let slashTrail = [];
  let swiping = false;
  let streak = 0;
  let heatTimer = 0;
  let condensed = false;
  let condenseAnim = 0; // 0 -> 1 smooth snap into giant wave!
  let finished = false;
  let initialized = false;

  function initAtoms(w, h) {
    initialized = true;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const bowlR = Math.min(w, h) * 0.36;
    atoms = [];
    for (let i = 0; i < cfg.totalAtoms; i += 1) {
      const isHot = i < Math.round(cfg.totalAtoms * cfg.hotFraction);
      const speed = isHot ? 115 + Math.random() * 85 : 18 + Math.random() * 34;
      const ang = Math.random() * Math.PI * 2;
      const r = Math.random() * (bowlR - 20);
      const a = Math.random() * Math.PI * 2;
      atoms.push({
        x: cx + Math.cos(a) * r,
        y: cy + Math.sin(a) * r,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        energy: isHot ? 0.72 + Math.random() * 0.28 : 0.08 + Math.random() * 0.22,
      });
    }
  }

  function getAvgEnergy() {
    if (atoms.length === 0) return 1;
    const sum = atoms.reduce((acc, a) => acc + a.energy, 0);
    return sum / atoms.length;
  }

  function getHotCount() {
    return atoms.filter((a) => a.energy >= 0.48).length;
  }

  function formatTemp(avgE) {
    if (condensed) return '45 nK · BEC!';
    if (avgE > 0.45) return `${Math.round(avgE * 340)} K`;
    if (avgE > 0.3) return `${Math.round((avgE - 0.28) * 180)} mK`;
    if (avgE > 0.2) return `${Math.max(1, Math.round((avgE - 0.18) * 90))} µK`;
    return `${Math.max(80, Math.round(avgE * 920))} nK`;
  }

  function syncHud() {
    const avgE = getAvgEnergy();
    const hotLeft = getHotCount();
    const coldProgress = condensed
      ? 100
      : Math.max(0, Math.min(99, Math.round((1 - Math.max(0, (avgE - 0.17) / 0.42)) * 100)));

    api.setHud({
      goalTitle: condensed
        ? '✨ Bose-Einstein Super-Wave Formed!'
        : `Flick Hot Atoms (${hotLeft} Hot · ${atoms.length} Total)`,
      metricText: `❄️ ${formatTemp(avgE)}`,
      progressPct: coldProgress,
      streakText: streak >= 3 ? `❄️ ${streak}x Chill` : '',
    });
  }

  function ejectAtomAt(idx, dirX, dirY) {
    const a = atoms[idx];
    if (!a) return;
    const wasHot = a.energy >= 0.45;
    atoms.splice(idx, 1);

    const len = Math.hypot(dirX, dirY) || 1;
    flyingOut.push({
      x: a.x,
      y: a.y,
      vx: (dirX / len) * 440,
      vy: (dirY / len) * 440,
      color: wasHot ? '#ff7b47' : '#6ef3ff',
      alpha: 1,
    });

    api.setCoach('', '');

    if (wasHot) {
      streak += 1;
      // Evaporative cooling! Removing a hot atom slightly cools collisions for the rest
      for (const rem of atoms) {
        if (rem.energy < 0.45) rem.energy = Math.max(0.06, rem.energy * 0.96);
      }
      api.sound.playFlickHot();
      api.spawnRing(a.x, a.y, '#ff9f43', 34);
      if (streak > 0 && streak % 4 === 0) {
        api.spawnFloatText(`❄️ ${streak}x EVAPORATIVE COOL!`, a.x, a.y - 16, '#7dd3fc');
      }
    } else {
      streak = 0;
      api.sound.playRepelOrWarn();
      api.spawnFloatText('Keep icy-blue ones!', a.x, a.y - 12, '#ff8fab');
    }

    // Check if too few cold atoms remain
    if (atoms.length < cfg.minSurvivors && !condensed && !finished) {
      finished = true;
      api.sound.playRepelOrWarn();
      api.showResult({
        won: false,
        kicker: 'Cloud Too Thin!',
        title: 'Not Enough Cold Atoms Left',
        sub: `Keep at least ${cfg.minSurvivors} icy-blue atoms inside the trap while flicking away the fiery-orange ones!`,
        primaryLabel: 'Try Again ↺',
        secondaryLabel: '',
      });
      return;
    }

    // Check BEC Phase Transition! (No hot atoms left & average energy cryogenic!)
    if (!condensed && getHotCount() === 0 && getAvgEnergy() <= 0.24) {
      condensed = true;
      condenseAnim = 0;
      api.triggerHitStop(60);
      api.triggerShake(7, 360);
      api.sound.playChillSnap();
      const { w, h } = api.getSize();
      api.spawnRing(w * 0.5, h * 0.5, '#7dd3fc', 150);
      api.spawnFloatText('❄️ SNAP! ONE GIANT WAVE!', w * 0.5, h * 0.24, '#e0f2fe');
    }

    syncHud();
  }

  function sweepPoint(x, y, prevX, prevY) {
    if (condensed || finished) return;
    const dx = x - prevX || (Math.random() - 0.5) * 20;
    const dy = y - prevY || -30;
    // Prefer hottest atom within generous finger radius (34px) so flicking feels awesome on mobile!
    let bestIdx = -1;
    let bestScore = -1;
    for (let i = 0; i < atoms.length; i += 1) {
      const d = Math.hypot(atoms[i].x - x, atoms[i].y - y);
      if (d <= 34) {
        const score = atoms[i].energy * 2 - d * 0.015;
        if (score > bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
    }
    if (bestIdx >= 0) {
      ejectAtomAt(bestIdx, dx, dy);
    }
  }

  function renderControls() {
    const dock = api.setControlsHtml(`
      <button type="button" class="realm-big-hold-btn is-cyan" id="btn-chill-skimmer">
        <span>❄️ Skim Hottest Atom (Quick-Flick)</span>
      </button>
      <div class="realm-sub-note">
        Swipe across fiery-orange atoms on screen (or tap Skim!) until the cloud snaps into one wave.
      </div>
    `);

    // Accessibility / 1-thumb quick-flick helper button alongside direct canvas swiping!
    dock.querySelector('#btn-chill-skimmer')?.addEventListener('click', () => {
      if (condensed || finished || atoms.length === 0) return;
      let hottestIdx = 0;
      for (let i = 1; i < atoms.length; i += 1) {
        if (atoms[i].energy > atoms[hottestIdx].energy) hottestIdx = i;
      }
      const { w, h } = api.getSize();
      const a = atoms[hottestIdx];
      ejectAtomAt(hottestIdx, a.x - w * 0.5, a.y - h * 0.5);
    });
  }

  renderControls();
  api.setCoach('FLICK', cfg.coach);

  return {
    update(dt, now, w, h) {
      if (!initialized && w > 20 && h > 20) {
        initAtoms(w, h);
        syncHud();
      }

      const cx = w * 0.5;
      const cy = h * 0.5;
      const bowlR = Math.min(w, h) * 0.37;

      // Occasional thermal heat spike on Stages 2 & 3
      if (cfg.heatSpikeSec > 0 && !condensed && !finished) {
        heatTimer += dt;
        if (heatTimer >= cfg.heatSpikeSec) {
          heatTimer = 0;
          const coldOnes = atoms.filter((a) => a.energy < 0.45);
          if (coldOnes.length > cfg.minSurvivors + 1) {
            const pick = coldOnes[Math.floor(Math.random() * coldOnes.length)];
            pick.energy = 0.85;
            const ang = Math.random() * Math.PI * 2;
            pick.vx = Math.cos(ang) * 165;
            pick.vy = Math.sin(ang) * 165;
            api.spawnRing(pick.x, pick.y, '#ff5e7e', 26);
            syncHud();
          }
        }
      }

      if (condensed) {
        condenseAnim = Math.min(1, condenseAnim + dt * 1.4);
        for (const a of atoms) {
          a.x += (cx - a.x) * Math.min(1, dt * 5.2);
          a.y += (cy - a.y) * Math.min(1, dt * 5.2);
        }
        if (!finished && condenseAnim >= 1) {
          finished = true;
          api.sound.playLevelUp();
          const starForged = atoms.length >= cfg.minSurvivors + 4;
          api.showResult({
            won: true,
            kicker: starForged ? '★ Star-Forged Super-Wave!' : `Stage ${api.stageIndex + 1} Complete!`,
            title: `${atoms.length} Atoms Snapped Into One Wave!`,
            sub: 'You cooled the cloud to billionths of a degree until every atom merged into a Bose-Einstein Condensate!',
            bestScore: atoms.length * 10,
            starForged,
          });
        }
      } else {
        for (const a of atoms) {
          const speedFactor = 0.35 + a.energy * 1.45;
          a.x += a.vx * dt * speedFactor;
          a.y += a.vy * dt * speedFactor;

          const dx = a.x - cx;
          const dy = a.y - cy;
          const dist = Math.hypot(dx, dy);
          if (dist > bowlR - 9) {
            const nx = dx / (dist || 1);
            const ny = dy / (dist || 1);
            a.x = cx + nx * (bowlR - 9);
            a.y = cy + ny * (bowlR - 9);
            const dot = a.vx * nx + a.vy * ny;
            a.vx -= 2 * dot * nx;
            a.vy -= 2 * dot * ny;
          }
        }
      }

      for (const f of flyingOut) {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.alpha -= dt * 2.2;
      }
      flyingOut = flyingOut.filter((f) => f.alpha > 0);

      for (const s of slashTrail) s.alpha -= dt * 4.5;
      slashTrail = slashTrail.filter((s) => s.alpha > 0);
    },

    draw(ctx, now, w, h) {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const bowlR = Math.min(w, h) * 0.37;
      const avgE = getAvgEnergy();
      const chillFactor = Math.max(0, Math.min(1, 1 - (avgE - 0.16) / 0.44));

      // Magnetic Cooling Trap Bowl
      const bgGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, bowlR);
      bgGrad.addColorStop(0, condensed ? 'rgba(125, 211, 252, 0.35)' : `rgba(56, 189, 248, ${0.08 + chillFactor * 0.18})`);
      bgGrad.addColorStop(1, 'rgba(14, 18, 56, 0.72)');
      ctx.fillStyle = bgGrad;
      ctx.strokeStyle = condensed ? '#e0f2fe' : `rgba(125, 211, 252, ${0.35 + chillFactor * 0.5})`;
      ctx.lineWidth = condensed ? 3 : 2;
      ctx.beginPath();
      ctx.arc(cx, cy, bowlR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // If condensed: draw ONE GIANT PULSING IRIDESCENT SUPER-WAVE!
      if (condensed) {
        const pulse = Math.sin(now * 0.0055) * 10;
        const superR = (38 + condenseAnim * (bowlR * 0.52)) + pulse;
        const wg = ctx.createRadialGradient(cx, cy, 4, cx, cy, superR * 1.45);
        wg.addColorStop(0, '#ffffff');
        wg.addColorStop(0.32, '#7dd3fc');
        wg.addColorStop(0.65, 'rgba(167, 139, 250, 0.65)');
        wg.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.arc(cx, cy, superR * 1.45, 0, Math.PI * 2);
        ctx.fill();

        // Coherent harmonic ripple rings breathing together
        for (let k = 0; k < 3; k += 1) {
          const rr = superR * (0.55 + k * 0.25) + Math.sin(now * 0.008 - k) * 5;
          ctx.strokeStyle = k === 0 ? '#ffffff' : 'rgba(125, 211, 252, 0.75)';
          ctx.lineWidth = 2.4 - k * 0.5;
          ctx.beginPath();
          ctx.arc(cx, cy, rr, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = '#0f172a';
        ctx.font = '900 12px "SF Pro Rounded", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ONE SUPER-WAVE', cx, cy);
      } else {
        // Draw Atoms: Hot = crisp fiery-orange sparks, Cold = growing fuzzy quantum wave halos!
        for (const a of atoms) {
          const isHot = a.energy >= 0.45;
          if (!isHot) {
            // Growing de Broglie wave halo as temperature drops!
            const haloR = 11 + chillFactor * 22 + Math.sin(now * 0.006 + a.x) * 2;
            const hg = ctx.createRadialGradient(a.x, a.y, 1, a.x, a.y, haloR);
            hg.addColorStop(0, 'rgba(224, 242, 254, 0.92)');
            hg.addColorStop(0.45, 'rgba(56, 189, 248, 0.45)');
            hg.addColorStop(1, 'rgba(167, 139, 250, 0)');
            ctx.fillStyle = hg;
            ctx.beginPath();
            ctx.arc(a.x, a.y, haloR, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Hot blazing outer warning ring so players spot targets in 0.1s!
            ctx.fillStyle = 'rgba(255, 107, 74, 0.32)';
            ctx.beginPath();
            ctx.arc(a.x, a.y, 15, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.fillStyle = isHot ? '#ff5e3a' : '#7dd3fc';
          ctx.beginPath();
          ctx.arc(a.x, a.y, isHot ? 8.2 : 5.2, 0, Math.PI * 2);
          ctx.fill();

          if (isHot) {
            ctx.fillStyle = '#fff5cc';
            ctx.beginPath();
            ctx.arc(a.x - 2, a.y - 2, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Ejected atoms flying out
      for (const f of flyingOut) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, f.alpha);
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Swipe slash ribbon (Fruit Ninja feel!)
      if (slashTrail.length > 1) {
        ctx.save();
        for (let i = 1; i < slashTrail.length; i += 1) {
          ctx.strokeStyle = '#ffe066';
          ctx.globalAlpha = Math.max(0, slashTrail[i].alpha);
          ctx.lineWidth = 4 * slashTrail[i].alpha;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(slashTrail[i - 1].x, slashTrail[i - 1].y);
          ctx.lineTo(slashTrail[i].x, slashTrail[i].y);
          ctx.stroke();
        }
        ctx.restore();
      }
    },

    onPointerDown(x, y) {
      swiping = true;
      slashTrail.push({ x, y, alpha: 1 });
      sweepPoint(x, y, x, y + 10);
    },

    onPointerMove(x, y) {
      if (!swiping) return;
      const prev = slashTrail[slashTrail.length - 1] || { x, y };
      slashTrail.push({ x, y, alpha: 1 });
      if (slashTrail.length > 14) slashTrail.shift();
      sweepPoint(x, y, prev.x, prev.y);
    },

    onPointerUp() {
      swiping = false;
    },
  };
}
