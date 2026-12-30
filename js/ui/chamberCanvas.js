import { QCD_COLORS } from '../data/physicsData.js';
import { store } from '../state/store.js';

/**
 * Playful 60fps Cosmic Toybox Quantum Canvas:
 * - Vibrant starry twilight cosmos with soft glowing nebula rings
 * - Bouncy spring-in drops for quarks, nucleons, and electrons
 * - Visual R + G + B -> Pure White starlight burst + golden Gluon springs
 * - Multi-nucleon 3D-shaded cluster packing up to Carbon-12 & Carbon-14
 * - Genuine 2-Shell Quantum Electron Clouds (Inner 1s ring up to 2 + Outer 2s/2p ring up to 8)
 * - Joyful confetti burst physics on every forge discovery!
 */
export function mountChamberCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { destroy: () => {}, triggerWave: () => {}, triggerConfetti: () => {} };

  const innerCloud = Array.from({ length: 90 }, (_, i) => {
    const u1 = ((i * 73 + 19) % 100) / 100;
    const u2 = ((i * 41 + 37) % 100) / 100;
    return {
      theta: i * 2.3999632,
      radiusFactor: 0.28 + Math.pow(u1, 0.72) * 0.65,
      speed: (i % 2 === 0 ? 1 : -1) * (0.00045 + u2 * 0.00045),
      twinkle: i * 1.17,
      size: 1.4 + (i % 3) * 0.65,
    };
  });

  const outerCloud = Array.from({ length: 110 }, (_, i) => {
    const u1 = ((i * 59 + 13) % 100) / 100;
    const u2 = ((i * 31 + 29) % 100) / 100;
    return {
      theta: i * 2.3999632 + 0.8,
      radiusFactor: 0.72 + u1 * 0.34,
      speed: (i % 2 === 0 ? -1 : 1) * (0.00032 + u2 * 0.00038),
      twinkle: i * 0.91,
      size: 1.4 + (i % 3) * 0.7,
    };
  });

  const starMotes = Array.from({ length: 34 }, (_, i) => ({
    angle: (i / 34) * Math.PI * 2,
    dist: 0.3 + ((i * 37) % 68) / 100,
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
    bgGlow.addColorStop(0, 'rgba(130, 96, 255, 0.24)');
    bgGlow.addColorStop(0.55, 'rgba(56, 182, 255, 0.1)');
    bgGlow.addColorStop(1, 'rgba(18, 14, 52, 0)');
    ctx.fillStyle = bgGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 1.18, 0, Math.PI * 2);
    ctx.fill();

    // Soft playful cosmic arena rings
    [0.44, 0.84].forEach((ratio, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * ratio, 0, Math.PI * 2);
      ctx.strokeStyle = idx === 0 ? 'rgba(182, 198, 255, 0.14)' : 'rgba(72, 229, 255, 0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // Colorful twinkling starlight motes
    for (const d of starMotes) {
      const a = d.angle + now * 0.00008;
      const r = maxR * d.dist;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      const alpha = 0.2 + 0.4 * (0.5 + 0.5 * Math.sin(now * 0.0024 + d.phase));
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

    // Playful glossy toy highlight
    const shine = ctx.createRadialGradient(x - r * 0.32, y - r * 0.34, 1, x, y, r);
    shine.addColorStop(0, 'rgba(255, 255, 255, 0.52)');
    shine.addColorStop(0.45, 'rgba(255, 255, 255, 0.08)');
    shine.addColorStop(1, 'rgba(0, 0, 0, 0.2)');
    ctx.fillStyle = shine;
    ctx.fill();

    ctx.lineWidth = 2.2;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (sublabel) {
      ctx.font = `900 ${Math.max(11, Math.round(r * 0.72))}px SF Mono, ui-monospace, monospace`;
      ctx.fillText(label, x, y - r * 0.16);
      ctx.font = `800 ${Math.max(8, Math.round(r * 0.38))}px SF Mono, ui-monospace, monospace`;
      ctx.fillText(sublabel, x, y + r * 0.42);
    } else {
      ctx.font = `900 ${Math.max(9.5, Math.round(r * 0.78))}px SF Mono, ui-monospace, monospace`;
      ctx.fillText(label, x, y + 0.5);
    }
    ctx.restore();
  }

  function drawQuarkChamber(cx, cy, maxR, chamber, now) {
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

    // Pure White light-mixing glow when R + G + B combine!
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

    // Gluon springs or dashed attraction links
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

    // Render glossy bouncy Quark orbs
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

  function drawElectronShells(cx, cy, maxR, electrons, showOuterGuide, now) {
    const innerR = Math.min(maxR * 0.56, 70);
    const outerR = Math.min(maxR * 0.9, 108);
    const innerElectrons = Math.min(2, electrons);
    const outerElectrons = Math.max(0, electrons - 2);
    const showOuter = outerElectrons > 0 || showOuterGuide;

    // Soft dashed orbital guide rings so shells feel super clear and gamey
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = innerElectrons >= 2 ? 'rgba(72, 229, 255, 0.55)' : 'rgba(72, 229, 255, 0.28)';
    ctx.lineWidth = innerElectrons >= 2 ? 2 : 1.3;
    ctx.stroke();

    if (showOuter) {
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.strokeStyle = outerElectrons > 0 ? 'rgba(199, 125, 255, 0.58)' : 'rgba(199, 125, 255, 0.24)';
      ctx.lineWidth = outerElectrons > 0 ? 2 : 1.3;
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    if (electrons <= 0) return;

    // Inner 1s probability density cloud
    const innerGrad = ctx.createRadialGradient(cx, cy, 16, cx, cy, innerR + 16);
    innerGrad.addColorStop(0, 'rgba(72, 229, 255, 0.24)');
    innerGrad.addColorStop(0.65, 'rgba(72, 229, 255, 0.12)');
    innerGrad.addColorStop(1, 'rgba(72, 229, 255, 0)');
    ctx.fillStyle = innerGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, innerR + 16, 0, Math.PI * 2);
    ctx.fill();

    for (const s of innerCloud) {
      const a = s.theta + now * s.speed;
      const rr = innerR * s.radiusFactor;
      const x = cx + Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr;
      const alpha = (0.14 + 0.34 * (0.5 + 0.5 * Math.sin(now * 0.004 + s.twinkle))) * (innerElectrons >= 2 ? 1.2 : 0.85);
      ctx.fillStyle = `rgba(110, 243, 255, ${Math.min(0.82, alpha).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Inner electron glowing beads (up to 2)
    for (let i = 0; i < innerElectrons; i += 1) {
      const ang = now * 0.0019 + i * Math.PI;
      const ex = cx + Math.cos(ang) * innerR;
      const ey = cy + Math.sin(ang) * innerR;
      const eGlow = ctx.createRadialGradient(ex, ey, 2, ex, ey, 16);
      eGlow.addColorStop(0, 'rgba(72, 229, 255, 0.85)');
      eGlow.addColorStop(1, 'rgba(72, 229, 255, 0)');
      ctx.fillStyle = eGlow;
      ctx.beginPath();
      ctx.arc(ex, ey, 16, 0, Math.PI * 2);
      ctx.fill();
      drawGlossyOrb(ex, ey, 8.5, '#48e5ff', '#ffffff', 'e⁻', '', '#032030');
    }

    // Outer 2s/2p probability cloud & electrons (Carbon's 4 outer life-building electrons!)
    if (outerElectrons > 0) {
      const outerGrad = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR + 18);
      outerGrad.addColorStop(0, 'rgba(199, 125, 255, 0.04)');
      outerGrad.addColorStop(0.6, 'rgba(199, 125, 255, 0.16)');
      outerGrad.addColorStop(1, 'rgba(199, 125, 255, 0)');
      ctx.fillStyle = outerGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR + 18, 0, Math.PI * 2);
      ctx.fill();

      for (const s of outerCloud) {
        const a = s.theta + now * s.speed;
        const rr = outerR * s.radiusFactor;
        const x = cx + Math.cos(a) * rr;
        const y = cy + Math.sin(a) * rr;
        const alpha = 0.12 + 0.3 * (0.5 + 0.5 * Math.sin(now * 0.0036 + s.twinkle));
        ctx.fillStyle = `rgba(216, 174, 255, ${Math.min(0.75, alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < outerElectrons; i += 1) {
        const ang = -now * 0.0013 + (i / outerElectrons) * Math.PI * 2;
        const ex = cx + Math.cos(ang) * outerR;
        const ey = cy + Math.sin(ang) * outerR;
        const eGlow = ctx.createRadialGradient(ex, ey, 2, ex, ey, 16);
        eGlow.addColorStop(0, 'rgba(216, 150, 255, 0.85)');
        eGlow.addColorStop(1, 'rgba(216, 150, 255, 0)');
        ctx.fillStyle = eGlow;
        ctx.beginPath();
        ctx.arc(ex, ey, 16, 0, Math.PI * 2);
        ctx.fill();
        drawGlossyOrb(ex, ey, 8.5, '#c77dff', '#ffffff', 'e⁻', '', '#1e0638');
      }
    }
  }

  function drawAtomChamber(cx, cy, maxR, chamber, showOuterGuide, now) {
    const totalNucleons = chamber.protons + chamber.neutrons;

    if (totalNucleons === 0 && chamber.electrons === 0) {
      const pulseR = 46 + Math.sin(now * 0.003) * 4;
      ctx.beginPath();
      ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
      ctx.setLineDash([7, 6]);
      ctx.strokeStyle = 'rgba(72, 229, 255, 0.58)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(232, 238, 255, 0.86)';
      ctx.font = '800 12.5px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Build Your Atom Here', cx, cy - 3);
      ctx.fillStyle = 'rgba(72, 229, 255, 0.92)';
      ctx.font = '800 10.5px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('Tap Protons, Neutrons & Electrons', cx, cy + 14);
      return;
    }

    drawElectronShells(cx, cy, maxR, chamber.electrons, showOuterGuide, now);

    const nucleons = [];
    for (let i = 0; i < chamber.protons; i += 1) nucleons.push({ kind: 'proton', idx: i });
    for (let i = 0; i < chamber.neutrons; i += 1) nucleons.push({ kind: 'neutron', idx: i });

    // Interleave protons & neutrons cleanly for pretty Carbon-12 / Helium clusters
    const interleaved = [];
    let pi = 0;
    let ni = 0;
    while (pi < chamber.protons || ni < chamber.neutrons) {
      if (pi < chamber.protons) interleaved.push({ kind: 'proton', idx: pi++ });
      if (ni < chamber.neutrons) interleaved.push({ kind: 'neutron', idx: ni++ });
    }

    const repelling = chamber.protons >= 2 && !chamber.nucleusFused;
    const baseR = totalNucleons <= 4 ? 15.5 : 11.2;
    const dropBounce = chamber.lastDropAt ? Math.min(1, (now - chamber.lastDropAt) / 260) : 1;
    const popScale = dropBounce < 1 ? 0.9 + 0.14 * Math.sin(dropBounce * Math.PI) : 1;

    const coords = interleaved.map((n, i) => {
      if (interleaved.length === 1) {
        return { ...n, x: cx, y: cy };
      }
      if (repelling) {
        const spread = totalNucleons <= 4 ? 32 : 42;
        const ang = (i / interleaved.length) * Math.PI * 2 + now * 0.0007;
        const ring = i % 2 === 0 ? spread : spread * 0.52;
        const jitter = Math.sin(now * 0.02 + i * 2.1) * 3;
        return { ...n, x: cx + Math.cos(ang) * ring + jitter, y: cy + Math.sin(ang) * ring - jitter };
      }
      // Tight golden-spiral raspberry nucleus packing
      const dist = i === 0 ? 0 : Math.sqrt(i) * (baseR * 0.92);
      const ang = i * 2.3999632 + now * 0.00045;
      return {
        ...n,
        x: cx + Math.cos(ang) * dist,
        y: cy + Math.sin(ang) * dist,
      };
    });

    // Repulsion lightning arcs when protons push apart before Fuse Core!
    if (repelling) {
      const protonCoords = coords.filter((c) => c.kind === 'proton');
      const maxArcs = Math.min(protonCoords.length, 4);
      for (let i = 0; i < maxArcs; i += 1) {
        const a = protonCoords[i];
        const b = protonCoords[(i + 1) % maxArcs];
        if (a && b && a !== b) drawRepulsionArc(a.x, a.y, b.x, b.y, now);
      }
    } else if (totalNucleons >= 2) {
      const glowR = totalNucleons <= 4 ? 42 : 52;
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
        'rgba(255, 255, 255, 0.85)',
        isP ? 'p⁺' : 'n⁰',
        '',
        isP ? '#2b060a' : '#11143b'
      );
    }

    // Ring count legend on multi-shell atoms (Carbon!)
    if (chamber.electrons > 2 || showOuterGuide) {
      const inCount = Math.min(2, chamber.electrons);
      const outCount = Math.max(0, chamber.electrons - 2);
      ctx.fillStyle = 'rgba(218, 228, 255, 0.82)';
      ctx.font = '800 10.5px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Inner Ring: ${inCount}/2  ·  Outer Ring: ${outCount}/8`, cx, cy + Math.min(maxR * 0.9, 108) + 18);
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

    // Update & render joyful confetti particles!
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
    const cy = h / 2 + 12;
    lastCx = cx;
    lastCy = cy;
    const maxR = Math.min(w, h) * 0.43;

    drawCosmicStage(cx, cy, maxR, now);

    const state = store.getState();
    const isQuark =
      state.playMode === 'sandbox'
        ? state.sandboxTab === 'quark'
        : state.missionIndex <= 1;

    const showOuterGuide = !isQuark && (state.missionIndex === 6 || state.chamber.protons >= 3);

    if (isQuark) {
      drawQuarkChamber(cx, cy, maxR, state.chamber, now);
    } else {
      drawAtomChamber(cx, cy, maxR, state.chamber, showOuterGuide, now);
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
