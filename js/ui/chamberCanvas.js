import { QCD_COLORS } from '../data/physicsData.js';
import { store } from '../state/store.js';

/**
 * Real-time 60fps Quantum Observatory Canvas:
 * - Subtle concentric CERN-style detector chamber rings & vacuum micro-sparkles
 * - Vibrating QCD Red/Green/Blue quarks linked by animated sinusoidal Gluon springs
 * - Atomic nucleus with live electrostatic proton-proton repulsion arcs before tunneling fusion
 * - Genuine animated 1s Quantum Electron Probability Density Cloud (not Bohr rings!)
 * - Pauli Exclusion deflection wave & Forge Discovery shockwaves
 */
export function mountChamberCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { destroy: () => {}, triggerPauliBounce: () => {}, triggerWave: () => {} };

  // Deterministic pseudo-random quantum cloud sample points (3D radial exponential distribution for 1s orbital)
  const cloudSamples = Array.from({ length: 140 }, (_, i) => {
    const u1 = ((i * 73 + 19) % 100) / 100;
    const u2 = ((i * 41 + 37) % 100) / 100;
    const theta = i * 2.3999632; // Golden angle
    const radiusFactor = 0.24 + Math.pow(u1, 0.72) * 0.88;
    const speed = (i % 2 === 0 ? 1 : -1) * (0.00035 + u2 * 0.00045);
    const twinklePhase = i * 1.17;
    const size = 1.25 + (i % 3) * 0.65;
    return { theta, radiusFactor, speed, twinklePhase, size };
  });

  const vacuumDust = Array.from({ length: 28 }, (_, i) => ({
    angle: (i / 28) * Math.PI * 2,
    dist: 0.35 + ((i * 29) % 60) / 100,
    phase: i * 0.83,
    r: 1 + (i % 3) * 0.55,
  }));

  let rafId = 0;
  let activeWave = null; // { color, label, startedAt }
  let pauliFx = null; // { startedAt }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize);

  function drawGluonSpring(x1, y1, x2, y2, now, color, amplitude = 5.5) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 4) return;
    const nx = -dy / len;
    const ny = dx / len;
    const steps = 26;

    ctx.beginPath();
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const envelope = Math.sin(t * Math.PI);
      const wave = Math.sin(t * Math.PI * 7 - now * 0.012) * amplitude * envelope;
      const px = x1 + dx * t + nx * wave;
      const py = y1 + dy * t + ny * wave;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  function drawRepulsionArc(x1, y1, x2, y2, now) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 10) return;
    const nx = -dy / len;
    const ny = dx / len;
    ctx.beginPath();
    for (let i = 0; i <= 14; i += 1) {
      const t = i / 14;
      const env = Math.sin(t * Math.PI);
      const jag = Math.sin(i * 3.1 + now * 0.025) * 6.5 * env;
      const px = x1 + dx * t + nx * jag;
      const py = y1 + dy * t + ny * jag;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = 'rgba(240, 138, 101, 0.8)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  function drawDetectorRings(cx, cy, maxR, now) {
    // Subtle central observatory condenser illumination
    const bgGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR * 1.12);
    bgGlow.addColorStop(0, 'rgba(54, 109, 148, 0.17)');
    bgGlow.addColorStop(0.55, 'rgba(20, 44, 64, 0.09)');
    bgGlow.addColorStop(1, 'rgba(9, 16, 24, 0)');
    ctx.fillStyle = bgGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 1.12, 0, Math.PI * 2);
    ctx.fill();

    // Concentric circular particle detector rings (never a square grid)
    [0.34, 0.66, 0.96].forEach((ratio, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * ratio, 0, Math.PI * 2);
      ctx.strokeStyle = idx === 1 ? 'rgba(160, 198, 224, 0.12)' : 'rgba(160, 198, 224, 0.07)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Subtle polar ticks
    ctx.strokeStyle = 'rgba(160, 198, 224, 0.12)';
    ctx.lineWidth = 1;
    for (let a = 0; a < 4; a += 1) {
      const ang = (a * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * (maxR * 0.91), cy + Math.sin(ang) * (maxR * 0.91));
      ctx.lineTo(cx + Math.cos(ang) * (maxR * 1.01), cy + Math.sin(ang) * (maxR * 1.01));
      ctx.stroke();
    }

    // Gentle vacuum fluctuation sparkles
    for (const d of vacuumDust) {
      const a = d.angle + now * 0.00005;
      const r = maxR * d.dist;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      const alpha = 0.08 + 0.12 * (0.5 + 0.5 * Math.sin(now * 0.0016 + d.phase));
      ctx.fillStyle = `rgba(180, 218, 240, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawQuarkChamber(cx, cy, maxR, chamber, now) {
    const quarks = chamber.quarks;
    if (quarks.length === 0) {
      // Soft inviting empty energy well
      ctx.beginPath();
      ctx.arc(cx, cy, 42 + Math.sin(now * 0.0025) * 3, 0, Math.PI * 2);
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(242, 198, 109, 0.36)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(164, 186, 203, 0.72)';
      ctx.font = '600 12px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Tap or drop quarks here', cx, cy + 4);
      return;
    }

    const orbitR = chamber.gluonBound ? 28 : quarks.length === 1 ? 0 : 48;
    const positions = quarks.map((q, idx) => {
      const baseAngle = (idx / quarks.length) * Math.PI * 2 - Math.PI / 2 + now * (chamber.gluonBound ? 0.0016 : 0.00055);
      const jitterX = Math.sin(now * 0.0055 + idx * 2.1) * (chamber.gluonBound ? 3.2 : 2.2);
      const jitterY = Math.cos(now * 0.0062 + idx * 1.7) * (chamber.gluonBound ? 3.2 : 2.2);
      return {
        q,
        x: cx + Math.cos(baseAngle) * orbitR + jitterX,
        y: cy + Math.sin(baseAngle) * orbitR + jitterY,
      };
    });

    const colorSet = new Set(quarks.map((q) => q.color));
    const isColorNeutral = quarks.length === 3 && colorSet.size === 3;

    // Color-neutral white-gold hadron halo when R + G + B balanced & Gluon bound!
    if (chamber.gluonBound && isColorNeutral) {
      const shellR = 66 + Math.sin(now * 0.004) * 3;
      const halo = ctx.createRadialGradient(cx, cy, 12, cx, cy, shellR);
      halo.addColorStop(0, 'rgba(255, 244, 214, 0.34)');
      halo.addColorStop(0.68, 'rgba(242, 198, 109, 0.16)');
      halo.addColorStop(1, 'rgba(242, 198, 109, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, shellR, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, 56, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 244, 214, 0.65)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Draw Gluon springs (bound) or faint dashed strong-force attraction (unbound)
    if (positions.length >= 2) {
      for (let i = 0; i < positions.length; i += 1) {
        for (let j = i + 1; j < positions.length; j += 1) {
          const p1 = positions[i];
          const p2 = positions[j];
          if (chamber.gluonBound) {
            drawGluonSpring(p1.x, p1.y, p2.x, p2.y, now, 'rgba(255, 236, 173, 0.85)', 5.2);
          } else {
            ctx.beginPath();
            ctx.setLineDash([4, 4]);
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            const duplicate = p1.q.color === p2.q.color;
            ctx.strokeStyle = duplicate ? 'rgba(238, 128, 102, 0.65)' : 'rgba(160, 198, 224, 0.3)';
            ctx.lineWidth = duplicate ? 1.8 : 1.2;
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }
      }
    }

    // Render each quark orb with its real QCD Color aura
    for (const { q, x, y } of positions) {
      const qcd = QCD_COLORS[q.color] || QCD_COLORS.R;
      const orbR = 20;

      const aura = ctx.createRadialGradient(x, y, 4, x, y, orbR * 1.85);
      aura.addColorStop(0, qcd.glow);
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(x, y, orbR * 1.85, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x, y, orbR, 0, Math.PI * 2);
      ctx.fillStyle = qcd.hex;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.stroke();

      // Quark letter & charge
      ctx.fillStyle = q.color === 'R' ? '#fff7f5' : '#06151c';
      ctx.font = '800 15px SF Mono, ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(q.kind === 'up' ? 'u' : 'd', x, y - 3);
      ctx.font = '700 8.5px SF Mono, ui-monospace, monospace';
      ctx.fillText(q.kind === 'up' ? '+2/3' : '-1/3', x, y + 9);
    }
    ctx.textBaseline = 'alphabetic';
  }

  function drawElectronCloud(cx, cy, maxR, electrons, now) {
    if (electrons <= 0) return;
    const cloudR = Math.min(maxR * 0.88, 114);
    const densityBoost = electrons >= 2 ? 1.45 : 1;

    // Soft radial 1s probability density envelope
    const grad = ctx.createRadialGradient(cx, cy, 18, cx, cy, cloudR);
    grad.addColorStop(0, `rgba(91, 192, 235, ${(0.22 * densityBoost).toFixed(2)})`);
    grad.addColorStop(0.55, `rgba(91, 192, 235, ${(0.11 * densityBoost).toFixed(2)})`);
    grad.addColorStop(1, 'rgba(91, 192, 235, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, cloudR, 0, Math.PI * 2);
    ctx.fill();

    // Shimmering quantum probability sample speckles
    const count = electrons >= 2 ? 136 : 74;
    for (let i = 0; i < count; i += 1) {
      const s = cloudSamples[i];
      const ang = s.theta + now * s.speed;
      const breathe = 1 + Math.sin(now * 0.002 + s.twinklePhase) * 0.05;
      const r = cloudR * s.radiusFactor * breathe;
      const px = cx + Math.cos(ang) * r;
      const py = cy + Math.sin(ang) * r;
      const alpha = (0.22 + 0.58 * (0.5 + 0.5 * Math.sin(now * 0.0045 + s.twinklePhase))) * (1.05 - s.radiusFactor * 0.45);
      ctx.fillStyle = electrons >= 2 && i % 2 === 0
        ? `rgba(174, 232, 255, ${alpha.toFixed(3)})`
        : `rgba(91, 192, 235, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle 1s shell label at top edge of cloud
    ctx.fillStyle = 'rgba(155, 223, 250, 0.92)';
    ctx.font = '700 10.5px SF Mono, ui-monospace, monospace';
    ctx.textAlign = 'center';
    const spinText = electrons >= 2 ? '1s² Cloud · ↑↓ FULL' : '1s¹ Probability Cloud · ↑';
    ctx.fillText(spinText, cx, cy - cloudR + 12);
  }

  function drawNucleonOrb(x, y, kind) {
    const r = 17;
    const isProton = kind === 'proton';

    const glow = ctx.createRadialGradient(x, y, 2, x, y, r * 1.7);
    glow.addColorStop(0, isProton ? 'rgba(240, 138, 101, 0.48)' : 'rgba(158, 179, 194, 0.35)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = isProton ? '#ee8660' : '#95aab9';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = isProton ? '#ffd6c4' : '#dce8f0';
    ctx.stroke();

    // Subtle inner 3-quark hint dots!
    const miniColors = ['#ea6159', '#4cc98d', '#4ea5eb'];
    miniColors.forEach((col, i) => {
      const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 3, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    ctx.fillStyle = isProton ? '#240b03' : '#08141c';
    ctx.font = '800 12px SF Mono, ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isProton ? 'p⁺' : 'n⁰', x, y + 0.5);
    ctx.textBaseline = 'alphabetic';
  }

  function drawAtomChamber(cx, cy, maxR, chamber, now) {
    const { protons, neutrons, electrons, nucleusFused } = chamber;
    const totalNucleons = protons + neutrons;

    if (totalNucleons === 0 && electrons === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, 44 + Math.sin(now * 0.0025) * 3, 0, Math.PI * 2);
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(91, 192, 235, 0.4)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(164, 186, 203, 0.75)';
      ctx.font = '600 12px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Drop Protons to form a nucleus', cx, cy + 4);
      return;
    }

    // Draw 1s Electron probability cloud BEHIND the nucleus so nucleus shines cleanly in the center
    drawElectronCloud(cx, cy, maxR, electrons, now);

    // Draw nucleons
    const items = [];
    for (let i = 0; i < protons; i += 1) items.push('proton');
    for (let i = 0; i < neutrons; i += 1) items.push('neutron');

    // Repelling protons visual! (2 protons before fusion)
    const isRepelling = protons >= 2 && !nucleusFused;

    if (totalNucleons === 1) {
      const jx = Math.sin(now * 0.004) * 1.6;
      const jy = Math.cos(now * 0.0045) * 1.6;
      drawNucleonOrb(cx + jx, cy + jy, items[0]);
    } else if (isRepelling) {
      // Push protons visibly apart horizontally with live repulsion lightning arcs!
      const p1x = cx - 44 - Math.sin(now * 0.008) * 3;
      const p2x = cx + 44 + Math.sin(now * 0.008) * 3;
      drawRepulsionArc(p1x + 18, cy, p2x - 18, cy, now);

      drawNucleonOrb(p1x, cy, 'proton');
      drawNucleonOrb(p2x, cy, 'proton');

      // Place any added neutrons hovering cleanly above/below ready to glue!
      for (let n = 0; n < neutrons; n += 1) {
        const ny = n === 0 ? cy - 42 : cy + 42;
        const nx = cx + Math.sin(now * 0.004 + n * 2) * 5;
        drawNucleonOrb(nx, ny, 'neutron');
      }

      ctx.fillStyle = '#f7c1a8';
      ctx.font = '700 10.5px SF Mono, ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        neutrons >= 2 ? 'Ready to Tunnel & Fuse!' : 'p⁺ ↔ p⁺ Electric Repulsion!',
        cx,
        cy + (neutrons >= 2 ? 78 : 44)
      );
    } else {
      // Tightly bound nucleus cluster (Deuterium, Helium-3, or fused Helium-4)
      const clusterR = totalNucleons === 2 ? 15 : 17;
      // Soft strong-force core glow
      const coreGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 44);
      coreGlow.addColorStop(0, 'rgba(242, 198, 109, 0.34)');
      coreGlow.addColorStop(1, 'rgba(242, 198, 109, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 44, 0, Math.PI * 2);
      ctx.fill();

      items.forEach((kind, idx) => {
        const ang = (idx / items.length) * Math.PI * 2 + now * 0.0009;
        const x = cx + Math.cos(ang) * clusterR;
        const y = cy + Math.sin(ang) * clusterR;
        drawNucleonOrb(x, y, kind);
      });
    }
  }

  function frame(now) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2 + 4;
    const maxR = Math.min(w, h) * 0.44;
    const state = store.getState();

    drawDetectorRings(cx, cy, maxR, now);

    const activeMode =
      state.playMode === 'sandbox'
        ? state.sandboxTab
        : state.missionIndex < 2
          ? 'quark'
          : 'atom';

    if (activeMode === 'quark') {
      drawQuarkChamber(cx, cy, maxR, state.chamber, now);
    } else {
      drawAtomChamber(cx, cy, maxR, state.chamber, now);
    }

    // Pauli Exclusion deflection pulse
    if (pauliFx) {
      const elapsed = now - pauliFx.startedAt;
      if (elapsed > 950) {
        pauliFx = null;
      } else {
        const p = elapsed / 950;
        const cloudR = Math.min(maxR * 0.88, 114);
        ctx.beginPath();
        ctx.arc(cx, cy, cloudR + p * 18, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(242, 198, 109, ${(1 - p) * 0.85})`;
        ctx.lineWidth = 3 * (1 - p);
        ctx.stroke();

        // Deflected 3rd electron arcing away
        const ex = cx + cloudR + p * 44;
        const ey = cy - 20 - p * 36;
        ctx.fillStyle = `rgba(91, 192, 235, ${1 - p})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Expanding discovery shockwave ring
    if (activeWave) {
      const elapsed = now - activeWave.startedAt;
      if (elapsed > 1100) {
        activeWave = null;
      } else {
        const t = elapsed / 1100;
        const radius = 24 + t * (maxR * 1.15);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = activeWave.color.replace('ALPHA', (1 - t).toFixed(2));
        ctx.lineWidth = 4 * (1 - t);
        ctx.stroke();

        if (activeWave.label) {
          ctx.fillStyle = `rgba(255, 244, 214, ${Math.min(1, (1 - t) * 1.6).toFixed(2)})`;
          ctx.font = '700 15px Iowan Old Style, Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText(activeWave.label, cx, cy - 68 - t * 22);
        }
      }
    }

    rafId = window.requestAnimationFrame(frame);
  }

  rafId = window.requestAnimationFrame(frame);

  return {
    triggerPauliBounce() {
      pauliFx = { startedAt: performance.now() };
    },
    triggerWave(label, color = 'rgba(242, 198, 109, ALPHA)') {
      activeWave = { label, color, startedAt: performance.now() };
    },
    destroy() {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    },
  };
}
