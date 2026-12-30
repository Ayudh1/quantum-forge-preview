import {
  MISSIONS,
  QCD_COLORS,
  getNucleusStability,
  getShellDistribution,
} from '../data/physicsData.js';
import { store } from '../state/store.js';

/**
 * Playful 60fps Cosmic Toybox Quantum Canvas (Wave 1+2 Juice Edition):
 * - Hold-to-Fuse inward compression + golden Sweet-Spot Ring + spring-implosion lerp
 * - 40ms Hit-Stop + mass-scaled damped screen shake (honors prefers-reduced-motion)
 * - Magnetic drag-over chamber glow + nuclear instability wobble aura
 * - Floating celebratory callouts ("⚡ PERFECT FUSION!", "★ INNER CLOUD SEALED!")
 * - Realistic shimmering 2 · 8 · 8 Quantum Electron Probability Clouds
 * - Dynamic mode dispatch (no hardcoded missionIndex <= 1!)
 */
export function mountChamberCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      destroy: () => {},
      triggerWave: () => {},
      triggerConfetti: () => {},
      triggerShake: () => {},
      triggerHitStop: () => {},
      spawnFloatText: () => {},
      setFusionCharge: () => {},
      setDragHover: () => {},
    };
  }

  const reducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function buildCloudField(count, minFrac, maxFrac, seedOffset) {
    return Array.from({ length: count }, (_, i) => {
      const s = i + seedOffset;
      const u1 = ((s * 73 + 19) % 100) / 100;
      const u2 = ((s * 41 + 37) % 100) / 100;
      const u3 = ((s * 29 + 11) % 100) / 100;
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

  const shell1Field = buildCloudField(115, 0.87, 1.03, 1);
  const shell2Field = buildCloudField(175, 0.9, 1.03, 200);
  const shell3Field = buildCloudField(185, 0.92, 1.03, 500);
  const shell4Field = buildCloudField(95, 0.98, 1.05, 800);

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
  let floatTexts = [];
  let shakeState = { intensity: 0, startedAt: 0, duration: 280 };
  let hitStopUntil = 0;
  let fusionCharge = 0; // 0..1 while player holds Fuse Core!
  let dragHover = false;
  let celebratingMode = false;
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

  function drawRepulsionArc(x1, y1, x2, y2, now, intensity = 1) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 8) return;
    const nx = -dy / len;
    const ny = dx / len;
    ctx.beginPath();
    for (let i = 0; i <= 12; i += 1) {
      const t = i / 12;
      const env = Math.sin(t * Math.PI);
      const jag = Math.sin(i * 3.2 + now * (0.028 + intensity * 0.02)) * (6.5 + intensity * 3.5) * env;
      const px = x1 + dx * t + nx * jag;
      const py = y1 + dy * t + ny * jag;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = intensity > 1.3 ? 'rgba(255, 229, 102, 0.95)' : 'rgba(255, 117, 148, 0.9)';
    ctx.lineWidth = 2 + intensity * 0.7;
    ctx.stroke();
  }

  function drawCosmicStage(cx, cy, maxR, now) {
    const bgGlow = ctx.createRadialGradient(cx, cy, 8, cx, cy, maxR * 1.18);
    bgGlow.addColorStop(0, dragHover ? 'rgba(72, 229, 255, 0.32)' : 'rgba(130, 96, 255, 0.22)');
    bgGlow.addColorStop(0.55, 'rgba(56, 182, 255, 0.09)');
    bgGlow.addColorStop(1, 'rgba(18, 14, 52, 0)');
    ctx.fillStyle = bgGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 1.18, 0, Math.PI * 2);
    ctx.fill();

    // Magnetic Drop Target Ring when dragging any particle over the chamber!
    if (dragHover) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * 0.96 + Math.sin(now * 0.012) * 3, 0, Math.PI * 2);
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = 'rgba(255, 229, 102, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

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

  function drawQuantumElectronClouds(cx, cy, maxR, chamber, now) {
    const shells = getShellDistribution(chamber.electrons);
    // Push clouds to the very outer perimeter so the massive empty void around the tiny nucleus is unmistakable!
    const r1 = maxR * 0.74;
    const r2 = maxR * 0.87;
    const r3 = maxR * 0.99;

    const ringSpecs = [
      { r: r1, cap: 2, filled: shells.s1, rgb: '72, 229, 255', label: '2' },
      { r: r2, cap: 8, filled: shells.s2, rgb: '199, 125, 255', label: '8' },
      { r: r3, cap: 8, filled: shells.s3, rgb: '62, 240, 165', label: '8' },
    ];

    if (shells.s4 > 0) {
      const fillRatio = Math.min(1, shells.s4 / 12);
      const r4 = r3 + 8;
      const g4 = ctx.createRadialGradient(cx, cy, r3 * 0.94, cx, cy, r4 + 10);
      g4.addColorStop(0, 'rgba(255, 217, 61, 0)');
      g4.addColorStop(0.55, `rgba(255, 217, 61, ${(0.14 + fillRatio * 0.16).toFixed(3)})`);
      g4.addColorStop(1, 'rgba(255, 217, 61, 0)');
      ctx.fillStyle = g4;
      ctx.beginPath();
      ctx.arc(cx, cy, r4 + 10, 0, Math.PI * 2);
      ctx.fill();

      const activeDots = Math.min(shell4Field.length, Math.max(18, shells.s4 * 12));
      for (let i = 0; i < activeDots; i += 1) {
        const pt = shell4Field[i];
        const flicker = Math.pow(0.5 + 0.5 * Math.sin(now * pt.freq + pt.phase), 2.1);
        if (flicker < 0.12) continue;
        const dist = r3 * pt.radiusFrac;
        const x = cx + Math.cos(pt.angle) * dist + Math.sin(now * 0.004 + pt.phase) * pt.jitterAmp;
        const y = cy + Math.sin(pt.angle) * dist + Math.cos(now * 0.004 + pt.phase) * pt.jitterAmp;
        ctx.fillStyle = `rgba(255, 229, 102, ${(flicker * 0.8).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (shells.s3 > 0) {
      const f3 = shells.s3 / 8;
      const breath = 1 + Math.sin(now * 0.0028) * 0.018;
      const g3 = ctx.createRadialGradient(cx, cy, r3 * 0.88, cx, cy, r3 * 1.07 * breath);
      g3.addColorStop(0, 'rgba(62, 240, 165, 0)');
      g3.addColorStop(0.52, `rgba(62, 240, 165, ${(0.1 + f3 * 0.24).toFixed(3)})`);
      g3.addColorStop(0.84, `rgba(62, 240, 165, ${(0.05 + f3 * 0.14).toFixed(3)})`);
      g3.addColorStop(1, 'rgba(62, 240, 165, 0)');
      ctx.fillStyle = g3;
      ctx.beginPath();
      ctx.arc(cx, cy, r3 * 1.07 * breath, 0, Math.PI * 2);
      ctx.fill();

      const activeDots = Math.round(28 + f3 * (shell3Field.length - 28));
      for (let i = 0; i < activeDots; i += 1) {
        const pt = shell3Field[i];
        const flicker = Math.pow(0.5 + 0.5 * Math.sin(now * pt.freq + pt.phase), 2.2);
        if (flicker < 0.1) continue;
        const dist = r3 * pt.radiusFrac;
        const x = cx + Math.cos(pt.angle) * dist + Math.sin(now * 0.0038 + pt.phase) * pt.jitterAmp;
        const y = cy + Math.sin(pt.angle) * dist + Math.cos(now * 0.0042 + pt.phase) * pt.jitterAmp;
        ctx.fillStyle = `rgba(116, 255, 200, ${(flicker * (0.44 + f3 * 0.45)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, pt.size * (0.85 + flicker * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (shells.s2 > 0) {
      const f2 = shells.s2 / 8;
      const breath = 1 + Math.sin(now * 0.0032 + 1.1) * 0.018;
      const g2 = ctx.createRadialGradient(cx, cy, r2 * 0.86, cx, cy, r2 * 1.08 * breath);
      g2.addColorStop(0, 'rgba(199, 125, 255, 0)');
      g2.addColorStop(0.5, `rgba(199, 125, 255, ${(0.11 + f2 * 0.25).toFixed(3)})`);
      g2.addColorStop(0.84, `rgba(167, 139, 250, ${(0.06 + f2 * 0.14).toFixed(3)})`);
      g2.addColorStop(1, 'rgba(199, 125, 255, 0)');
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.arc(cx, cy, r2 * 1.08 * breath, 0, Math.PI * 2);
      ctx.fill();

      const activeDots = Math.round(28 + f2 * (shell2Field.length - 28));
      for (let i = 0; i < activeDots; i += 1) {
        const pt = shell2Field[i];
        const flicker = Math.pow(0.5 + 0.5 * Math.sin(now * pt.freq + pt.phase), 2.1);
        if (flicker < 0.1) continue;
        const dist = r2 * pt.radiusFrac;
        const x = cx + Math.cos(pt.angle) * dist + Math.sin(now * 0.0041 + pt.phase) * pt.jitterAmp;
        const y = cy + Math.sin(pt.angle) * dist + Math.cos(now * 0.0037 + pt.phase) * pt.jitterAmp;
        ctx.fillStyle = `rgba(224, 178, 255, ${(flicker * (0.46 + f2 * 0.45)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, pt.size * (0.85 + flicker * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (shells.s1 > 0) {
      const f1 = shells.s1 / 2;
      const breath = 1 + Math.sin(now * 0.0036 + 2.2) * 0.02;
      // Hollow inner gradient: 0% opacity across the vast empty space around the nucleus!
      const g1 = ctx.createRadialGradient(cx, cy, r1 * 0.8, cx, cy, r1 * 1.09 * breath);
      g1.addColorStop(0, 'rgba(72, 229, 255, 0)');
      g1.addColorStop(0.55, `rgba(72, 229, 255, ${(0.14 + f1 * 0.24).toFixed(3)})`);
      g1.addColorStop(0.84, `rgba(72, 229, 255, ${(0.06 + f1 * 0.12).toFixed(3)})`);
      g1.addColorStop(1, 'rgba(72, 229, 255, 0)');
      ctx.fillStyle = g1;
      ctx.beginPath();
      ctx.arc(cx, cy, r1 * 1.09 * breath, 0, Math.PI * 2);
      ctx.fill();

      const activeDots = Math.round(48 + f1 * (shell1Field.length - 48));
      for (let i = 0; i < activeDots; i += 1) {
        const pt = shell1Field[i];
        const flicker = Math.pow(0.5 + 0.5 * Math.sin(now * pt.freq + pt.phase), 2.0);
        if (flicker < 0.1) continue;
        const dist = r1 * pt.radiusFrac;
        const x = cx + Math.cos(pt.angle) * dist + Math.sin(now * 0.0046 + pt.phase) * pt.jitterAmp;
        const y = cy + Math.sin(pt.angle) * dist + Math.cos(now * 0.0044 + pt.phase) * pt.jitterAmp;
        ctx.fillStyle = `rgba(145, 244, 255, ${(flicker * (0.5 + f1 * 0.44)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, pt.size * (0.85 + flicker * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (chamber.lastElectronAt && now - chamber.lastElectronAt < 480) {
      const t = (now - chamber.lastElectronAt) / 480;
      const targetShellR = shells.s4 > 0 ? r3 + 8 : shells.s3 > 0 ? r3 : shells.s2 > 0 ? r2 : r1;
      const targetRgb = shells.s4 > 0 ? '255, 217, 61' : shells.s3 > 0 ? '62, 240, 165' : shells.s2 > 0 ? '199, 125, 255' : '72, 229, 255';
      const rippleR = targetShellR * (0.84 + t * 0.22);
      ctx.beginPath();
      ctx.arc(cx, cy, rippleR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${targetRgb}, ${((1 - t) * 0.85).toFixed(3)})`;
      ctx.lineWidth = 3.5 * (1 - t) + 0.8;
      ctx.stroke();
    }

    ctx.save();
    for (const spec of ringSpecs) {
      const isFull = spec.filled >= spec.cap;
      const isActive = spec.filled > 0;
      ctx.beginPath();
      ctx.arc(cx, cy, spec.r, 0, Math.PI * 2);
      ctx.setLineDash(isFull ? [] : [4, 5]);
      ctx.strokeStyle = `rgba(${spec.rgb}, ${isFull ? 0.55 : isActive ? 0.38 : 0.16})`;
      ctx.lineWidth = isFull ? 1.8 : 1.1;
      ctx.stroke();
      ctx.setLineDash([]);

      const lx = cx + Math.cos(-0.74) * spec.r;
      const ly = cy + Math.sin(-0.74) * spec.r;
      ctx.fillStyle = isActive ? 'rgba(18, 14, 52, 0.92)' : 'rgba(18, 14, 52, 0.72)';
      ctx.beginPath();
      ctx.arc(lx, ly, 8.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(${spec.rgb}, ${isActive ? 0.75 : 0.32})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.fillStyle = isActive ? `rgba(${spec.rgb}, 1)` : 'rgba(182, 198, 255, 0.58)';
      ctx.font = '900 8.2px SF Mono, ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(spec.label, lx, ly + 0.5);
    }

    // Subtle scientific emptiness cue inside the dark vacuum gap once electrons appear!
    if (chamber.electrons > 0 && r1 >= 72) {
      const voidY = cy + r1 * 0.52;
      ctx.fillStyle = 'rgba(182, 198, 255, 0.42)';
      ctx.font = '800 9px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('99.9999% empty space', cx, voidY);
    }
    ctx.restore();
  }

  function drawAtomChamber(cx, cy, maxR, chamber, now) {
    const totalNucleons = chamber.protons + chamber.neutrons;

    if (totalNucleons === 0 && chamber.electrons === 0) {
      drawQuantumElectronClouds(cx, cy, maxR, chamber, now);

      const pulseR = 32 + Math.sin(now * 0.003) * 2.5;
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

    drawQuantumElectronClouds(cx, cy, maxR, chamber, now);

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
    const stab = getNucleusStability(chamber.protons, chamber.neutrons);
    const unstableWobble = chamber.protons >= 2 && !stab.ok;

    // Smooth spring-implosion lerp for 360ms right after fusion!
    const fuseAge = chamber.fusedAt ? Math.min(1, (now - chamber.fusedAt) / 360) : 1;
    const implosionEase = chamber.nucleusFused ? 1 - Math.pow(1 - fuseAge, 3) : 0;

    // Keep nucleons readable while repelling, then collapse into a tiny dense pinpoint nucleus once fused!
    const repelR =
      interleaved.length <= 4
        ? 11
        : interleaved.length <= 14
          ? 7.8
          : interleaved.length <= 32
            ? 5.6
            : 4.5;
    const fusedR =
      interleaved.length === 1
        ? 6.2
        : interleaved.length <= 4
          ? 4.8
          : interleaved.length <= 14
            ? 3.6
            : interleaved.length <= 32
              ? 2.7
              : 2.2;
    const baseR = repelling ? repelR : repelR + (fusedR - repelR) * implosionEase;

    const dropBounce = chamber.lastDropAt ? Math.min(1, (now - chamber.lastDropAt) / 260) : 1;
    const popScale = dropBounce < 1 ? 0.92 + 0.12 * Math.sin(dropBounce * Math.PI) : 1;

    // While Holding-to-Fuse (fusionCharge 0..1), nucleons visibly compress inward against tension!
    const squeezeFactor = repelling ? 1 - fusionCharge * 0.72 : 1;

    const coords = interleaved.map((n, i) => {
      if (interleaved.length === 1) {
        return { ...n, x: cx, y: cy };
      }
      const spreadBase = Math.min(maxR * 0.28, interleaved.length <= 4 ? 22 : 28);
      const repAng = (i / interleaved.length) * Math.PI * 2 + now * (0.0007 + fusionCharge * 0.0025);
      const repRing = (i % 2 === 0 ? spreadBase : spreadBase * 0.54) * squeezeFactor;
      const wobbleAmp = unstableWobble ? 4.2 : 1.9 + fusionCharge * 2.8;
      const jitX = Math.sin(now * (unstableWobble ? 0.036 : 0.022) + i * 2.1) * wobbleAmp;
      const jitY = Math.cos(now * (unstableWobble ? 0.038 : 0.024) + i * 1.7) * wobbleAmp;
      const repX = cx + Math.cos(repAng) * repRing + jitX;
      const repY = cy + Math.sin(repAng) * repRing + jitY;

      // Ultra-compact fused pinpoint nucleus cluster at the dead center
      const dist = i === 0 ? 0 : Math.sqrt(i) * (fusedR * 0.86);
      const ang = i * 2.3999632 + now * 0.00045;
      const fusedX = cx + Math.cos(ang) * dist;
      const fusedY = cy + Math.sin(ang) * dist;

      if (repelling) {
        return { ...n, x: repX, y: repY };
      }
      // Smooth implosion lerp from repelling -> tiny fused nucleus!
      return {
        ...n,
        x: repX + (fusedX - repX) * implosionEase,
        y: repY + (fusedY - repY) * implosionEase,
      };
    });

    // Unstable neutron-balance warning halo (gentle amber pulse!)
    if (unstableWobble) {
      const warnR = 38 + Math.sin(now * 0.015) * 4;
      const warnGrad = ctx.createRadialGradient(cx, cy, 6, cx, cy, warnR);
      warnGrad.addColorStop(0, 'rgba(255, 117, 148, 0.28)');
      warnGrad.addColorStop(1, 'rgba(255, 117, 148, 0)');
      ctx.fillStyle = warnGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, warnR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hold-to-Fuse Golden Sweet-Spot Compression Ring!
    if (repelling && fusionCharge > 0.02) {
      const outerRingR = Math.max(18, 54 * (1 - fusionCharge * 0.58));
      const inSweetSpot = fusionCharge >= 0.72;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.strokeStyle = inSweetSpot ? 'rgba(62, 240, 165, 0.95)' : 'rgba(255, 217, 61, 0.52)';
      ctx.lineWidth = inSweetSpot ? 3.2 : 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, outerRingR, 0, Math.PI * 2);
      ctx.strokeStyle = inSweetSpot ? '#3ef0a5' : '#ffe566';
      ctx.lineWidth = 3;
      ctx.stroke();

      if (inSweetSpot) {
        ctx.fillStyle = '#3ef0a5';
        ctx.font = '900 10.5px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚡ RELEASE FOR PERFECT FUSION!', cx, cy - 36);
      }
      ctx.restore();
    }

    if (repelling) {
      const protonCoords = coords.filter((c) => c.kind === 'proton');
      const maxArcs = Math.min(protonCoords.length, 4);
      for (let i = 0; i < maxArcs; i += 1) {
        const a = protonCoords[i];
        const b = protonCoords[(i + 1) % maxArcs];
        if (a && b && a !== b) drawRepulsionArc(a.x, a.y, b.x, b.y, now, 1 + fusionCharge * 1.4);
      }
    } else if (totalNucleons >= 1) {
      const glowR = totalNucleons <= 4 ? 18 : 24;
      const coreGlow = ctx.createRadialGradient(cx, cy, 2, cx, cy, glowR);
      coreGlow.addColorStop(0, 'rgba(255, 224, 102, 0.52)');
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
        baseR >= 8.5 ? (isP ? 'p⁺' : 'n⁰') : '',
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

    // Floating tactile callout texts ("⚡ PERFECT FUSION!", "★ CLOUD SEALED!")
    if (floatTexts.length > 0) {
      floatTexts = floatTexts.filter((ft) => now - ft.born < ft.life);
      for (const ft of floatTexts) {
        const t = (now - ft.born) / ft.life;
        const y = ft.y - t * 38;
        const alpha = t < 0.72 ? 1 : Math.max(0, 1 - (t - 0.72) / 0.28);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '900 13px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(12, 9, 36, 0.75)';
        ctx.fillText(ft.text, ft.x, y + 1.5);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, y);
        ctx.restore();
      }
    }
  }

  function renderFrame(now) {
    if (now < hitStopUntil) {
      rafId = window.requestAnimationFrame(renderFrame);
      return;
    }

    resize();
    const w = lastW || canvas.getBoundingClientRect().width;
    const h = lastH || canvas.getBoundingClientRect().height;
    ctx.clearRect(0, 0, w, h);

    // Damped mass-scaled screen shake (respects prefers-reduced-motion)
    let shakeX = 0;
    let shakeY = 0;
    if (!reducedMotion && shakeState.intensity > 0) {
      const elapsed = now - shakeState.startedAt;
      if (elapsed < shakeState.duration) {
        const decay = 1 - elapsed / shakeState.duration;
        const mag = shakeState.intensity * decay;
        shakeX = (Math.random() * 2 - 1) * mag;
        shakeY = (Math.random() * 2 - 1) * mag;
      } else {
        shakeState.intensity = 0;
      }
    }
    if (!reducedMotion && fusionCharge > 0.2) {
      const humShake = fusionCharge * 2.2;
      shakeX += (Math.random() * 2 - 1) * humShake;
      shakeY += (Math.random() * 2 - 1) * humShake;
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);

    const cx = w / 2;
    const cy = celebratingMode ? Math.max(74, (h - 92) / 2) : h / 2 + 8;
    lastCx = cx;
    lastCy = cy;
    const usableH = celebratingMode ? Math.max(114, h - 104) : Math.max(138, h - 72);
    const maxR = Math.min(w * (celebratingMode ? 0.42 : 0.47), usableH * 0.48);

    drawCosmicStage(cx, cy, maxR, now);

    const state = store.getState();
    const activeMode =
      state.playMode === 'sandbox'
        ? state.sandboxTab
        : state.playMode === 'daily'
          ? 'atom'
          : MISSIONS[state.missionIndex]?.mode || 'quark';

    if (activeMode === 'quark') {
      drawQuarkChamber(cx, cy, maxR, state.chamber, now);
    } else {
      drawAtomChamber(cx, cy, maxR, state.chamber, now);
    }

    drawEffects(cx, cy, maxR, now);
    ctx.restore();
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
    triggerShake(intensity = 5, duration = 260) {
      if (reducedMotion) return;
      shakeState = { intensity: Math.min(10, intensity), startedAt: performance.now(), duration };
    },
    triggerHitStop(ms = 40) {
      if (reducedMotion) return;
      hitStopUntil = performance.now() + ms;
    },
    spawnFloatText(text, color = '#ffe566') {
      floatTexts.push({ text, color, x: lastCx, y: lastCy - 26, born: performance.now(), life: 1150 });
    },
    setFusionCharge(val) {
      fusionCharge = Math.max(0, Math.min(1, val));
    },
    setDragHover(isHover) {
      dragHover = Boolean(isHover);
    },
    setCelebratingShift(active) {
      celebratingMode = Boolean(active);
    },
    destroy() {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    },
  };
}
