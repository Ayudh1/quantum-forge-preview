import { QCD_COLORS, getShellDistribution } from '../data/physicsData.js';
import { store } from '../state/store.js';

/**
 * Playful 60fps Cosmic Toybox Quantum Canvas:
 * - Vibrant starry twilight cosmos with soft glowing nebula rings
 * - Bouncy spring-in drops for quarks & nucleons
 * - Visual R + G + B -> Pure White starlight burst + golden Gluon springs
 * - Multi-nucleon 3D-shaded cluster packing supporting Elements #1 through #118
 * - Realistic shimmering 2 · 8 · 8 Quantum Electron Probability Clouds (NO circling planet balls!)
 * - Expanding quantum wave pulse on electron drops + joyful confetti bursts!
 */
export function mountChamberCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { destroy: () => {}, triggerWave: () => {}, triggerConfetti: () => {} };

  // Deterministic quantum probability field samples for each 2 · 8 · 8 shell
  // Points twinkle & flicker in place across the probability distribution (|psi|^2), never orbiting like planets!
  function buildCloudField(count, minFrac, maxFrac, seedOffset) {
    return Array.from({ length: count }, (_, i) => {
      const s = i + seedOffset;
      const u1 = ((s * 73 + 19) % 100) / 100;
      const u2 = ((s * 41 + 37) % 100) / 100;
      const u3 = ((s * 29 + 11) % 100) / 100;
      // Soft radial peak near the shell's highest probability band
      const bandT = (u1 + u2) * 0.5;
      return {
        angle: s * 2.3999632 + u3 * 0.6,
        radiusFrac: minFrac + bandT * (maxFrac - minFrac),
        phase: s * 1.37,
        freq: 0.0022 + u2 * 0.0034,
        jitterAmp: 1.5 + u3 * 2.6,
        size: 1.45 + (i % 4) * 0.72,
      };
    });
  }

  const shell1Field = buildCloudField(110, 0.34, 0.98, 1);
  const shell2Field = buildCloudField(180, 0.64, 0.99, 200);
  const shell3Field = buildCloudField(180, 0.76, 1.0, 500);
  const shell4Field = buildCloudField(90, 0.98, 1.12, 800);

  const starMotes = Array.from({ length: 34 }, (_, i) => ({
    angle: (i / 34) * Math.PI * 2,
    dist: 0.32 + ((i * 37) % 66) / 100,
    phase: i * 0.92,
    r: 1.1 + (i % 3) * 0.65,
    hue: ['#ffe066', '#48e5ff', '#ff8fab', '#c77dff', '#72efdd'][i % 5],
  }));

  let rafId = 0;
  let activeWave = null;
  let confetti = [];
  let lastCx = 180;
  let lastCy = 140;
  let lastW = 0;
  let lastH = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    if (w === lastW && h === lastH) return;
    lastW = w;
    lastH = h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize);

  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const clamped = Math.max(0, Math.min(1, t));
    return 1 + c3 * Math.pow(clamped - 1, 3) + c1 * Math.pow(clamped - 1, 2);
  }

  function spawnConfetti(originX, originY, count = 52) {
    const palette = ['#ffd93d', '#ff4d6d', '#2ee59d', '#38b6ff', '#c77dff', '#ffffff', '#ff9f43'];
    const now = performance.now();
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 1.8 + Math.random() * 4.4;
      confetti.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        size: 4 + Math.random() * 4.5,
        color: palette[i % palette.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.24,
        born: now,
        life: 1100 + Math.random() * 700,
      });
    }
  }

  function drawGluonSpring(x1, y1, x2, y2, now, color, amplitude = 6) {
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
      const wave = Math.sin(t * Math.PI * 7 - now * 0.013) * amplitude * envelope;
      const px = x1 + dx * t + nx * wave;
      const py = y1 + dy * t + ny * wave;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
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
    for (let i = 0; i <= 12; i += 1) {
      const t = i / 12;
      const env = Math.sin(t * Math.PI);
      const jag = Math.sin(i * 3.2 + now * 0.028) * 7 * env;
      const px = x1 + dx * t + nx * jag;
      const py = y1 + dy * t + ny * jag;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = 'rgba(255, 117, 148, 0.9)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  function drawCosmicStage(cx, cy, maxR, now) {
    const bgGlow = ctx.createRadialGradient(cx, cy, 8, cx, cy, maxR * 1.18);
    bgGlow.addColorStop(0, 'rgba(130, 96, 255, 0.22)');
    bgGlow.addColorStop(0.55, 'rgba(56, 182, 255, 0.09)');
    bgGlow.addColorStop(1, 'rgba(18, 14, 52, 0)');
    ctx.fillStyle = bgGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 1.18, 0, Math.PI * 2);
    ctx.fill();

    for (const d of starMotes) {
      const a = d.angle + now * 0.00007;
      const r = maxR * d.dist;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      const alpha = 0.18 + 0.36 * (0.5 + 0.5 * Math.sin(now * 0.0022 + d.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = d.hue;
      ctx.beginPath();
      ctx.arc(x, y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawGlossyOrb(x, y, r, fillHex, strokeColor, label, sublabel, textColor) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fillHex;
    ctx.fill();

    const shine = ctx.createRadialGradient(x - r * 0.32, y - r * 0.34, 1, x, y, r);
    shine.addColorStop(0, 'rgba(255, 255, 255, 0.52)');
    shine.addColorStop(0.45, 'rgba(255, 255, 255, 0.08)');
    shine.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
    ctx.fillStyle = shine;
    ctx.fill();

    ctx.lineWidth = r >= 10 ? 2.1 : 1.4;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();

    if (label) {
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (sublabel) {
        ctx.font = `900 ${Math.max(11, Math.round(r * 0.72))}px SF Mono, ui-monospace, monospace`;
        ctx.fillText(label, x, y - r * 0.16);
        ctx.font = `800 ${Math.max(8, Math.round(r * 0.38))}px SF Mono, ui-monospace, monospace`;
        ctx.fillText(sublabel, x, y + r * 0.42);
      } else if (r >= 8.5) {
        ctx.font = `900 ${Math.max(8.5, Math.round(r * 0.76))}px SF Mono, ui-monospace, monospace`;
        ctx.fillText(label, x, y + 0.5);
      }
    }
    ctx.restore();
  }

  function drawQuarkChamber(cx, cy, maxR, chamber, now) {
    // Soft arena guide rings for Quark Forge
    [0.48, 0.88].forEach((ratio, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * ratio, 0, Math.PI * 2);
      ctx.strokeStyle = idx === 0 ? 'rgba(182, 198, 255, 0.15)' : 'rgba(72, 229, 255, 0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    const quarks = chamber.quarks;
    if (quarks.length === 0) {
      const pulseR = 46 + Math.sin(now * 0.0032) * 4;
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, pulseR * 1.45);
      glow.addColorStop(0, 'rgba(255, 217, 61, 0.16)');
      glow.addColorStop(1, 'rgba(255, 217, 61, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, pulseR * 1.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
      ctx.setLineDash([7, 6]);
      ctx.strokeStyle = 'rgba(255, 217, 61, 0.58)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(232, 238, 255, 0.85)';
      ctx.font = '800 12.5px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Drop 3 Quarks Here', cx, cy - 3);
      ctx.fillStyle = 'rgba(255, 217, 61, 0.9)';
      ctx.font = '800 10.5px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('R + G + B = White!', cx, cy + 14);
      return;
    }

    const orbitR = chamber.gluonBound ? 31 : quarks.length === 1 ? 0 : 50;
    const positions = quarks.map((q, idx) => {
      const baseAngle =
        (idx / quarks.length) * Math.PI * 2 -
        Math.PI / 2 +
        now * (chamber.gluonBound ? 0.002 : 0.0007);
      const jitterX = Math.sin(now * 0.006 + idx * 2.1) * (chamber.gluonBound ? 3.2 : 2.4);
      const jitterY = Math.cos(now * 0.0066 + idx * 1.7) * (chamber.gluonBound ? 3.2 : 2.4);
      const dropAge = q.bornAt ? (now - q.bornAt) / 320 : 1;
      const scale = dropAge < 1 ? easeOutBack(dropAge) : 1;
      return {
        q,
        scale,
        x: cx + Math.cos(baseAngle) * orbitR + jitterX,
        y: cy + Math.sin(baseAngle) * orbitR + jitterY,
      };
    });

    const colorSet = new Set(quarks.map((q) => q.color));
    const isColorNeutral = quarks.length === 3 && colorSet.size === 3;

    if (isColorNeutral) {
      const shellR = chamber.gluonBound ? 78 + Math.sin(now * 0.005) * 4 : 68 + Math.sin(now * 0.004) * 3;
      const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, shellR);
      halo.addColorStop(0, chamber.gluonBound ? 'rgba(255, 255, 255, 0.72)' : 'rgba(255, 255, 255, 0.42)');
      halo.addColorStop(0.55, chamber.gluonBound ? 'rgba(255, 224, 102, 0.34)' : 'rgba(255, 255, 255, 0.16)');
      halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, shellR, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, chamber.gluonBound ? 62 : 58, 0, Math.PI * 2);
      ctx.strokeStyle = chamber.gluonBound ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 255, 255, 0.48)';
      ctx.lineWidth = chamber.gluonBound ? 2.6 : 1.8;
      ctx.stroke();

      if (!chamber.gluonBound) {
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 10.5px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('☀ PURE WHITE! ADD GLUE', cx, cy + 76);
      }
    }

    if (positions.length >= 2) {
      for (let i = 0; i < positions.length; i += 1) {
        for (let j = i + 1; j < positions.length; j += 1) {
          const p1 = positions[i];
          const p2 = positions[j];
          if (chamber.gluonBound) {
            drawGluonSpring(p1.x, p1.y, p2.x, p2.y, now, '#ffe566', 5.8);
          } else {
            ctx.beginPath();
            ctx.setLineDash([5, 5]);
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            const duplicate = p1.q.color === p2.q.color;
            ctx.strokeStyle = duplicate ? 'rgba(255, 107, 139, 0.85)' : 'rgba(196, 212, 255, 0.42)';
            ctx.lineWidth = duplicate ? 2.4 : 1.5;
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }
      }
    }

    for (const { q, x, y, scale } of positions) {
      const qcd = QCD_COLORS[q.color] || QCD_COLORS.R;
      const orbR = 23 * scale;

      const aura = ctx.createRadialGradient(x, y, 4, x, y, orbR * 1.9);
      aura.addColorStop(0, qcd.glow);
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(x, y, orbR * 1.9, 0, Math.PI * 2);
      ctx.fill();

      drawGlossyOrb(
        x,
        y,
        orbR,
        qcd.hex,
        'rgba(255, 255, 255, 0.88)',
        q.kind === 'up' ? 'u' : 'd',
        q.kind === 'up' ? '+2/3' : '-1/3',
        q.color === 'R' ? '#ffffff' : '#081b26'
      );
    }
  }

  /**
   * Realistic Shimmering Quantum Electron Probability Clouds across the 2 · 8 · 8 Shells!
   * Instead of planet-like beads orbiting in circles, each occupied shell glows as a
   * fuzzy radial probability density cloud with flickering quantum detection flashes.
   */
  function drawQuantumElectronClouds(cx, cy, maxR, chamber, now) {
    const shells = getShellDistribution(chamber.electrons);
    const r1 = Math.min(maxR * 0.5, 56);
    const r2 = Math.min(maxR * 0.78, 86);
    const r3 = Math.min(maxR * 1.04, 114);

    // Subtle concentric 2 · 8 · 8 shell capacity halos (always visible in Atom mode so 2 · 8 · 8 is unmistakable!)
    const ringSpecs = [
      { r: r1, cap: 2, filled: shells.s1, rgb: '72, 229, 255', label: '2' },
      { r: r2, cap: 8, filled: shells.s2, rgb: '199, 125, 255', label: '8' },
      { r: r3, cap: 8, filled: shells.s3, rgb: '62, 240, 165', label: '8' },
    ];

    // Draw volumetric probability density fogs from outer to inner
    // Shell 4+ (Golden outer valence haze for Z > 18)
    if (shells.s4 > 0) {
      const fillRatio = Math.min(1, shells.s4 / 12);
      const r4 = r3 + 16;
      const g4 = ctx.createRadialGradient(cx, cy, r3 * 0.9, cx, cy, r4 + 12);
      g4.addColorStop(0, 'rgba(255, 217, 61, 0)');
      g4.addColorStop(0.55, `rgba(255, 217, 61, ${(0.12 + fillRatio * 0.16).toFixed(3)})`);
      g4.addColorStop(1, 'rgba(255, 217, 61, 0)');
      ctx.fillStyle = g4;
      ctx.beginPath();
      ctx.arc(cx, cy, r4 + 12, 0, Math.PI * 2);
      ctx.fill();

      const activeDots = Math.min(shell4Field.length, Math.max(18, shells.s4 * 12));
      for (let i = 0; i < activeDots; i += 1) {
        const pt = shell4Field[i];
        const flicker = Math.pow(0.5 + 0.5 * Math.sin(now * pt.freq + pt.phase), 2.1);
        if (flicker < 0.12) continue;
        const dist = r3 * pt.radiusFrac;
        const x = cx + Math.cos(pt.angle) * dist + Math.sin(now * 0.004 + pt.phase) * pt.jitterAmp;
        const y = cy + Math.sin(pt.angle) * dist + Math.cos(now * 0.004 + pt.phase) * pt.jitterAmp;
        ctx.fillStyle = `rgba(255, 229, 102, ${(flicker * 0.78).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Shell 3 Probability Cloud (3s/3p, Mint Green, holds up to 8 electrons)
    if (shells.s3 > 0) {
      const f3 = shells.s3 / 8;
      const breath = 1 + Math.sin(now * 0.0028) * 0.03;
      const g3 = ctx.createRadialGradient(cx, cy, r2 * 0.88, cx, cy, r3 * 1.1 * breath);
      g3.addColorStop(0, 'rgba(62, 240, 165, 0)');
      g3.addColorStop(0.52, `rgba(62, 240, 165, ${(0.09 + f3 * 0.22).toFixed(3)})`);
      g3.addColorStop(0.84, `rgba(62, 240, 165, ${(0.05 + f3 * 0.14).toFixed(3)})`);
      g3.addColorStop(1, 'rgba(62, 240, 165, 0)');
      ctx.fillStyle = g3;
      ctx.beginPath();
      ctx.arc(cx, cy, r3 * 1.1 * breath, 0, Math.PI * 2);
      ctx.fill();

      const activeDots = Math.round(24 + f3 * (shell3Field.length - 24));
      for (let i = 0; i < activeDots; i += 1) {
        const pt = shell3Field[i];
        const flicker = Math.pow(0.5 + 0.5 * Math.sin(now * pt.freq + pt.phase), 2.2);
        if (flicker < 0.1) continue;
        const dist = r3 * pt.radiusFrac;
        const x = cx + Math.cos(pt.angle) * dist + Math.sin(now * 0.0038 + pt.phase) * pt.jitterAmp;
        const y = cy + Math.sin(pt.angle) * dist + Math.cos(now * 0.0042 + pt.phase) * pt.jitterAmp;
        ctx.fillStyle = `rgba(116, 255, 200, ${(flicker * (0.42 + f3 * 0.45)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, pt.size * (0.85 + flicker * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Shell 2 Probability Cloud (2s/2p, Electric Violet, holds up to 8 electrons)
    if (shells.s2 > 0) {
      const f2 = shells.s2 / 8;
      const breath = 1 + Math.sin(now * 0.0032 + 1.1) * 0.03;
      const g2 = ctx.createRadialGradient(cx, cy, r1 * 0.85, cx, cy, r2 * 1.12 * breath);
      g2.addColorStop(0, 'rgba(199, 125, 255, 0)');
      g2.addColorStop(0.5, `rgba(199, 125, 255, ${(0.1 + f2 * 0.24).toFixed(3)})`);
      g2.addColorStop(0.84, `rgba(167, 139, 250, ${(0.06 + f2 * 0.14).toFixed(3)})`);
      g2.addColorStop(1, 'rgba(199, 125, 255, 0)');
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.arc(cx, cy, r2 * 1.12 * breath, 0, Math.PI * 2);
      ctx.fill();

      const activeDots = Math.round(24 + f2 * (shell2Field.length - 24));
      for (let i = 0; i < activeDots; i += 1) {
        const pt = shell2Field[i];
        const flicker = Math.pow(0.5 + 0.5 * Math.sin(now * pt.freq + pt.phase), 2.1);
        if (flicker < 0.1) continue;
        const dist = r2 * pt.radiusFrac;
        const x = cx + Math.cos(pt.angle) * dist + Math.sin(now * 0.0041 + pt.phase) * pt.jitterAmp;
        const y = cy + Math.sin(pt.angle) * dist + Math.cos(now * 0.0037 + pt.phase) * pt.jitterAmp;
        ctx.fillStyle = `rgba(224, 178, 255, ${(flicker * (0.45 + f2 * 0.45)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, pt.size * (0.85 + flicker * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Shell 1 Probability Cloud (1s, Electric Cyan, holds up to 2 electrons)
    if (shells.s1 > 0) {
      const f1 = shells.s1 / 2;
      const breath = 1 + Math.sin(now * 0.0036 + 2.2) * 0.035;
      const g1 = ctx.createRadialGradient(cx, cy, 8, cx, cy, r1 * 1.16 * breath);
      g1.addColorStop(0, `rgba(72, 229, 255, ${(0.22 + f1 * 0.2).toFixed(3)})`);
      g1.addColorStop(0.58, `rgba(72, 229, 255, ${(0.12 + f1 * 0.18).toFixed(3)})`);
      g1.addColorStop(1, 'rgba(72, 229, 255, 0)');
      ctx.fillStyle = g1;
      ctx.beginPath();
      ctx.arc(cx, cy, r1 * 1.16 * breath, 0, Math.PI * 2);
      ctx.fill();

      const activeDots = Math.round(45 + f1 * (shell1Field.length - 45));
      for (let i = 0; i < activeDots; i += 1) {
        const pt = shell1Field[i];
        const flicker = Math.pow(0.5 + 0.5 * Math.sin(now * pt.freq + pt.phase), 2.0);
        if (flicker < 0.1) continue;
        const dist = r1 * pt.radiusFrac;
        const x = cx + Math.cos(pt.angle) * dist + Math.sin(now * 0.0046 + pt.phase) * pt.jitterAmp;
        const y = cy + Math.sin(pt.angle) * dist + Math.cos(now * 0.0044 + pt.phase) * pt.jitterAmp;
        ctx.fillStyle = `rgba(145, 244, 255, ${(flicker * (0.48 + f1 * 0.44)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, pt.size * (0.85 + flicker * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Expanding quantum probability ripple whenever a new electron enters the cloud!
    if (chamber.lastElectronAt && now - chamber.lastElectronAt < 480) {
      const t = (now - chamber.lastElectronAt) / 480;
      const targetShellR = shells.s4 > 0 ? r3 + 12 : shells.s3 > 0 ? r3 : shells.s2 > 0 ? r2 : r1;
      const targetRgb = shells.s4 > 0 ? '255, 217, 61' : shells.s3 > 0 ? '62, 240, 165' : shells.s2 > 0 ? '199, 125, 255' : '72, 229, 255';
      const rippleR = targetShellR * (0.72 + t * 0.36);
      ctx.beginPath();
      ctx.arc(cx, cy, rippleR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${targetRgb}, ${((1 - t) * 0.85).toFixed(3)})`;
      ctx.lineWidth = 3.5 * (1 - t) + 0.8;
      ctx.stroke();
    }

    // Concentric 2 · 8 · 8 subtle boundary guides + tiny capacity tags on top-right diagonal
    ctx.save();
    for (const spec of ringSpecs) {
      const isFull = spec.filled >= spec.cap;
      const isActive = spec.filled > 0;
      ctx.beginPath();
      ctx.arc(cx, cy, spec.r, 0, Math.PI * 2);
      ctx.setLineDash(isFull ? [] : [4, 5]);
      ctx.strokeStyle = `rgba(${spec.rgb}, ${isFull ? 0.55 : isActive ? 0.38 : 0.17})`;
      ctx.lineWidth = isFull ? 1.8 : 1.15;
      ctx.stroke();
      ctx.setLineDash([]);

      // Tiny orbital capacity pill (2, 8, 8) positioned cleanly at -42 deg diagonal
      const lx = cx + Math.cos(-0.74) * spec.r;
      const ly = cy + Math.sin(-0.74) * spec.r;
      ctx.fillStyle = isActive ? 'rgba(18, 14, 52, 0.92)' : 'rgba(18, 14, 52, 0.72)';
      ctx.beginPath();
      ctx.arc(lx, ly, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(${spec.rgb}, ${isActive ? 0.75 : 0.32})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.fillStyle = isActive ? `rgba(${spec.rgb}, 1)` : 'rgba(182, 198, 255, 0.58)';
      ctx.font = '900 8.5px SF Mono, ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(spec.label, lx, ly + 0.5);
    }
    ctx.restore();
  }

  function drawAtomChamber(cx, cy, maxR, chamber, now) {
    const totalNucleons = chamber.protons + chamber.neutrons;

    if (totalNucleons === 0 && chamber.electrons === 0) {
      drawQuantumElectronClouds(cx, cy, maxR, chamber, now);

      const pulseR = 36 + Math.sin(now * 0.003) * 3;
      ctx.beginPath();
      ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = 'rgba(72, 229, 255, 0.65)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(240, 245, 255, 0.92)';
      ctx.font = '800 11.5px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Build Your Atom', cx, cy - 2);
      ctx.fillStyle = 'rgba(72, 229, 255, 0.92)';
      ctx.font = '800 9.5px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('2 · 8 · 8 Clouds', cx, cy + 12);
      return;
    }

    // Draw the 2 · 8 · 8 Quantum Electron Clouds behind the nucleus!
    drawQuantumElectronClouds(cx, cy, maxR, chamber, now);

    // Interleave protons & neutrons cleanly; cap visual beads at 48 for smooth 60fps even on Gold (#79)
    const maxDraw = 48;
    const scaleRatio = totalNucleons > maxDraw ? maxDraw / totalNucleons : 1;
    const drawP = Math.max(chamber.protons > 0 ? 1 : 0, Math.round(chamber.protons * scaleRatio));
    const drawN = Math.max(chamber.neutrons > 0 ? 1 : 0, Math.round(chamber.neutrons * scaleRatio));
    const interleaved = [];
    let pi = 0;
    let ni = 0;
    while (pi < drawP || ni < drawN) {
      if (pi < drawP) interleaved.push({ kind: 'proton', idx: pi++ });
      if (ni < drawN) interleaved.push({ kind: 'neutron', idx: ni++ });
    }

    const repelling = chamber.protons >= 2 && !chamber.nucleusFused;
    const baseR =
      interleaved.length <= 4
        ? 14.5
        : interleaved.length <= 14
          ? 10.2
          : interleaved.length <= 32
            ? 7.2
            : 5.8;

    const dropBounce = chamber.lastDropAt ? Math.min(1, (now - chamber.lastDropAt) / 260) : 1;
    const popScale = dropBounce < 1 ? 0.92 + 0.12 * Math.sin(dropBounce * Math.PI) : 1;

    const coords = interleaved.map((n, i) => {
      if (interleaved.length === 1) {
        return { ...n, x: cx, y: cy };
      }
      if (repelling) {
        const spread = Math.min(maxR * 0.36, interleaved.length <= 4 ? 28 : 34);
        const ang = (i / interleaved.length) * Math.PI * 2 + now * 0.0007;
        const ring = i % 2 === 0 ? spread : spread * 0.52;
        const jitter = Math.sin(now * 0.02 + i * 2.1) * 2.6;
        return { ...n, x: cx + Math.cos(ang) * ring + jitter, y: cy + Math.sin(ang) * ring - jitter };
      }
      // Compact golden-spiral cluster staying neatly inside Shell 1
      const dist = i === 0 ? 0 : Math.sqrt(i) * (baseR * 0.88);
      const ang = i * 2.3999632 + now * 0.00045;
      return {
        ...n,
        x: cx + Math.cos(ang) * dist,
        y: cy + Math.sin(ang) * dist,
      };
    });

    if (repelling) {
      const protonCoords = coords.filter((c) => c.kind === 'proton');
      const maxArcs = Math.min(protonCoords.length, 4);
      for (let i = 0; i < maxArcs; i += 1) {
        const a = protonCoords[i];
        const b = protonCoords[(i + 1) % maxArcs];
        if (a && b && a !== b) drawRepulsionArc(a.x, a.y, b.x, b.y, now);
      }
    } else if (totalNucleons >= 2) {
      const glowR = totalNucleons <= 4 ? 36 : 42;
      const coreGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, glowR);
      coreGlow.addColorStop(0, 'rgba(255, 224, 102, 0.42)');
      coreGlow.addColorStop(1, 'rgba(255, 224, 102, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const c of coords) {
      const isP = c.kind === 'proton';
      drawGlossyOrb(
        c.x,
        c.y,
        baseR * popScale,
        isP ? '#ff6b6b' : '#a5b4fc',
        'rgba(255, 255, 255, 0.84)',
        baseR >= 9 ? (isP ? 'p⁺' : 'n⁰') : '',
        '',
        isP ? '#2b060a' : '#11143b'
      );
    }
  }

  function drawEffects(cx, cy, maxR, now) {
    if (activeWave) {
      const elapsed = now - activeWave.startedAt;
      if (elapsed > 1100) {
        activeWave = null;
      } else {
        const t = elapsed / 1100;
        const r = 24 + t * (maxR * 1.15);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = activeWave.color.replace('ALPHA', (1 - t).toFixed(2));
        ctx.lineWidth = 4 * (1 - t) + 1;
        ctx.stroke();
      }
    }

    if (confetti.length > 0) {
      confetti = confetti.filter((p) => now - p.born < p.life);
      for (const p of confetti) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.vx *= 0.985;
        p.rot += p.vrot;
        const alpha = Math.max(0, 1 - (now - p.born) / p.life);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
  }

  function renderFrame(now) {
    resize();
    const w = lastW || canvas.getBoundingClientRect().width;
    const h = lastH || canvas.getBoundingClientRect().height;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2 + 8;
    lastCx = cx;
    lastCy = cy;
    const usableH = Math.max(130, h - 86);
    const maxR = Math.min(w * 0.44, usableH * 0.48);

    drawCosmicStage(cx, cy, maxR, now);

    const state = store.getState();
    const isQuark =
      state.playMode === 'sandbox'
        ? state.sandboxTab === 'quark'
        : state.missionIndex <= 1;

    if (isQuark) {
      drawQuarkChamber(cx, cy, maxR, state.chamber, now);
    } else {
      drawAtomChamber(cx, cy, maxR, state.chamber, now);
    }

    drawEffects(cx, cy, maxR, now);
    rafId = window.requestAnimationFrame(renderFrame);
  }

  rafId = window.requestAnimationFrame(renderFrame);

  return {
    triggerWave(label, color = 'rgba(255, 217, 61, ALPHA)') {
      activeWave = { label, color, startedAt: performance.now() };
    },
    triggerConfetti(count = 52) {
      spawnConfetti(lastCx, lastCy, count);
    },
    destroy() {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    },
  };
}
