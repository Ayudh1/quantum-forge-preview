export const PARTICLES = {
  up: {
    kind: 'up',
    symbol: 'u',
    name: 'Up Quark',
    chargeThirds: 2,
    chargeLabel: '+2/3',
    category: 'quark',
  },
  down: {
    kind: 'down',
    symbol: 'd',
    name: 'Down Quark',
    chargeThirds: -1,
    chargeLabel: '-1/3',
    category: 'quark',
  },
  gluon: {
    kind: 'gluon',
    symbol: 'g',
    name: 'Glue',
    chargeThirds: 0,
    chargeLabel: 'Bind!',
    category: 'boson',
  },
  proton: {
    kind: 'proton',
    symbol: 'p⁺',
    name: 'Proton',
    chargeThirds: 3,
    chargeLabel: '+1',
    category: 'nucleon',
  },
  neutron: {
    kind: 'neutron',
    symbol: 'n⁰',
    name: 'Neutron',
    chargeThirds: 0,
    chargeLabel: '0',
    category: 'nucleon',
  },
  electron: {
    kind: 'electron',
    symbol: 'e⁻',
    name: 'Electron',
    chargeThirds: -3,
    chargeLabel: '-1',
    category: 'lepton',
  },
  heliumBlock: {
    kind: 'heliumBlock',
    symbol: '⁴He',
    name: 'Helium Core',
    chargeThirds: 6,
    chargeLabel: '+2p +2n',
    category: 'nucleon',
  },
};

export const QCD_COLORS = {
  R: { code: 'R', name: 'Red', hex: '#ff4d6d', glow: 'rgba(255, 77, 109, 0.65)' },
  G: { code: 'G', name: 'Green', hex: '#2ee59d', glow: 'rgba(46, 229, 157, 0.65)' },
  B: { code: 'B', name: 'Blue', hex: '#38b6ff', glow: 'rgba(56, 182, 255, 0.65)' },
};

export const DISCOVERY_STYLES = {
  proton: { bg: 'linear-gradient(155deg, #ff9a9e, #ff5864)', spark: '#ff7b89' },
  neutron: { bg: 'linear-gradient(155deg, #d8e0ff, #8c9eff)', spark: '#b5c3ff' },
  hydrogen: { bg: 'linear-gradient(155deg, #8ef0ff, #24b6ff)', spark: '#6ee7ff' },
  deuterium: { bg: 'linear-gradient(155deg, #80ffe5, #18c29c)', spark: '#5ef2d2' },
  tritium: { bg: 'linear-gradient(155deg, #c2ff70, #38cf73)', spark: '#98f56c' },
  helium: { bg: 'linear-gradient(155deg, #ffe875, #ffaa24)', spark: '#ffd93d' },
  carbon: { bg: 'linear-gradient(155deg, #e0aaff, #7b2cbf)', spark: '#c77dff' },
  'delta-pp': { bg: 'linear-gradient(155deg, #ffd166, #ef476f)', spark: '#ff9e7d' },
  'delta-m': { bg: 'linear-gradient(155deg, #72efdd, #4895ef)', spark: '#64dfdf' },
  helium3: { bg: 'linear-gradient(155deg, #fff1a8, #f77f00)', spark: '#ffd166' },
  carbon14: { bg: 'linear-gradient(155deg, #b8f2e6, #5e60ce)', spark: '#80ed99' },
};

export const LEVEL1_CORE_IDS = ['proton', 'neutron'];
export const LEVEL2_CORE_IDS = ['hydrogen', 'deuterium', 'tritium', 'helium', 'carbon'];
export const CORE_CODEX_IDS = [...LEVEL1_CORE_IDS, ...LEVEL2_CORE_IDS];

export const CODEX_CATALOG = [
  {
    id: 'proton',
    level: 1,
    symbol: 'p⁺',
    name: 'Proton',
    shortName: 'Proton',
    charge: '+1',
    recipe: '2 Up + 1 Down (White) + Glue',
    secret: false,
    detail: 'The anchor of every atom! Its 3 quarks mix Red + Green + Blue into White and stay locked tight by buzzing Strong Glue (Gluons).',
  },
  {
    id: 'neutron',
    level: 1,
    symbol: 'n⁰',
    name: 'Neutron',
    shortName: 'Neutron',
    charge: '0',
    recipe: '1 Up + 2 Down (White) + Glue',
    secret: false,
    detail: 'Zero electric charge! Neutrons slip between pushing protons and add extra glue so heavier elements stay together.',
  },
  {
    id: 'hydrogen',
    level: 2,
    symbol: '¹H',
    name: 'Hydrogen-1',
    shortName: 'H-1',
    charge: '0',
    recipe: '1 Proton + 1 Electron',
    secret: false,
    detail: 'The lightest and most common atom in the universe! Roughly 75% of all normal matter in stars and water is Hydrogen.',
  },
  {
    id: 'deuterium',
    level: 2,
    symbol: '²H',
    name: 'Deuterium (H-2)',
    shortName: 'H-2',
    charge: '0',
    recipe: '1 Proton + 1 Neutron + 1 Electron',
    secret: false,
    detail: 'Heavy Hydrogen! Adding 1 Neutron keeps it Hydrogen (still 1 Proton), creating a heavier twin called an isotope. Found naturally in Earth\'s oceans!',
  },
  {
    id: 'tritium',
    level: 2,
    symbol: '³H',
    name: 'Tritium (H-3)',
    shortName: 'H-3',
    charge: '0',
    recipe: '1 Proton + 2 Neutrons + 1 Electron',
    secret: false,
    detail: 'Super-heavy Hydrogen! With 1 Proton and 2 Neutrons, Tritium gives off a gentle glow used in real night-vision watches and exit signs.',
  },
  {
    id: 'helium',
    level: 2,
    symbol: '⁴He',
    name: 'Helium-4',
    shortName: 'He-4',
    charge: '0',
    recipe: '2 Protons + 2 Neutrons + 2 Electrons',
    secret: false,
    detail: 'Star fuel! Adding a 2nd Proton jumps you to a brand-new element. Its 2 electrons completely fill the inner ring, making Helium super calm and stable.',
  },
  {
    id: 'carbon',
    level: 2,
    symbol: '¹²C',
    name: 'Carbon-12',
    shortName: 'C-12',
    charge: '0',
    recipe: '6 Protons + 6 Neutrons + 6 Electrons',
    secret: false,
    detail: 'The building block of all life on Earth! Stars fuse 3 Helium cores to forge Carbon. Its 4 outer electrons snap together with other atoms to build DNA, trees, diamonds, and you!',
  },
  {
    id: 'delta-pp',
    level: 1,
    symbol: 'Δ⁺⁺',
    name: 'Triple-Up Particle',
    shortName: 'Δ⁺⁺',
    charge: '+2',
    recipe: '3 Up Quarks (White) + Glue',
    secret: true,
    detail: 'Bonus collider trophy! Three Up quarks add up to +2 charge and flash into existence inside particle smashers for a tiny fraction of a second.',
  },
  {
    id: 'delta-m',
    level: 1,
    symbol: 'Δ⁻',
    name: 'Triple-Down Particle',
    shortName: 'Δ⁻',
    charge: '-1',
    recipe: '3 Down Quarks (White) + Glue',
    secret: true,
    detail: 'Bonus collider trophy! Three Down quarks add up to -1 charge before bursting apart into a neutron and a tiny pion.',
  },
  {
    id: 'helium3',
    level: 2,
    symbol: '³He',
    name: 'Helium-3',
    shortName: 'He-3',
    charge: '0',
    recipe: '2 Protons + 1 Neutron + 2 Electrons',
    secret: true,
    detail: 'Rare Helium isotope! Light Helium-3 is scarce on Earth, but solar winds have sprinkled it across the Moon\'s dust.',
  },
  {
    id: 'carbon14',
    level: 2,
    symbol: '¹⁴C',
    name: 'Carbon-14',
    shortName: 'C-14',
    charge: '0',
    recipe: '6 Protons + 8 Neutrons + 6 Electrons',
    secret: true,
    detail: 'Nature\'s stopwatch! Carbon-14 has 2 extra Neutrons and slowly ticks away over thousands of years, letting scientists measure the age of ancient artifacts.',
  },
];

export const PHYSICS_TOOLTIPS = {
  charge_quark: {
    kicker: 'Quick Guide · Electric Charge',
    title: 'How Quark Charge Adds Up',
    body: 'Think of Charge like simple math points. An Up quark gives +2/3 and a Down quark gives -1/3. Nature only lets complete particles exist when your 3 quarks add up to a clean whole number like +1 (Proton) or 0 (Neutron).',
    formula: 'Proton: +2/3 + 2/3 - 1/3 = +1   |   Neutron: +2/3 - 1/3 - 1/3 = 0',
    tip: 'Watch the Charge pill inside the Goal box: it lights up bright green as soon as you hit the target!',
  },
  color_qcd: {
    kicker: 'Quick Guide · Mix R + G + B = White',
    title: 'Why You Need Red + Green + Blue = White',
    body: 'Quarks are not actually painted, but their glue force works just like colored stage lights! Mix 1 Red + 1 Green + 1 Blue light together and they blend into pure White. Only a pure White trio of quarks can stick together with Glue!',
    formula: 'Red + Green + Blue = Pure White (Ready to Glue!)',
    tip: 'Pick a different color before each quark so all three R, G, and B slots light up and turn White!',
  },
  core_atom: {
    kicker: 'Quick Guide · Atom Center (Nucleus)',
    title: 'Protons Pick the Element, Neutrons Make Isotopes',
    body: 'Count the Protons to name the element: 1 Proton is ALWAYS Hydrogen, 2 is Helium, and 6 is Carbon! Adding extra Neutrons keeps it the same element, just a heavier cousin called an isotope.',
    formula: '1p⁺ = Hydrogen (H-1, H-2, H-3)  |  2p⁺ = Helium  |  6p⁺ = Carbon',
    tip: 'On Carbon, tap the golden Helium Core tile (2p+2n) 3 times just like a real star!',
  },
  charge_atom: {
    kicker: 'Quick Guide · Balancing Electrons',
    title: 'Match Every Proton With an Electron',
    body: 'Each Proton is +1 and each Electron is -1. Drop one Electron for every Proton so the total charge reaches 0 (balanced!). The inner ring holds 2 electrons, and extra electrons open a glowing outer ring.',
    formula: 'Protons (+1) + Electrons (-1) = 0 (Balanced Atom!)',
    tip: 'Carbon has 6 electrons: 2 fill the inner ring, and 4 light up the outer ring where life\'s bonds happen!',
  },
};

export const MISSIONS = [
  {
    id: 'mission-proton',
    level: 1,
    levelStep: '1 of 2',
    particleName: 'Proton',
    goalTitle: 'Forge a Proton',
    mode: 'quark',
    targetChargeThirds: 3,
    targetDiscoveryId: 'proton',
    winBannerTitle: "You've just created a Proton!",
    winBannerSub: 'Charge +1 · Pure White (Red + Green + Blue)',
    fact: 'Awesome job! Two Up quarks (+2/3 each) and one Down quark (-1/3) mixed into pure White and locked together with Glue to build a Proton!',
  },
  {
    id: 'mission-neutron',
    level: 1,
    levelStep: '2 of 2',
    particleName: 'Neutron',
    goalTitle: 'Forge a Neutron',
    mode: 'quark',
    targetChargeThirds: 0,
    targetDiscoveryId: 'neutron',
    winBannerTitle: "You've just created a Neutron!",
    winBannerSub: 'Charge 0 · Pure White (Red + Green + Blue)',
    fact: 'Level 1 complete! One Up quark (+2/3) and two Down quarks (-1/3 each) balanced to Charge 0. You now own both building blocks of every atom!',
  },
  {
    id: 'mission-h1',
    level: 2,
    levelStep: '1 of 5',
    particleName: 'Hydrogen-1',
    goalTitle: 'Forge Hydrogen-1',
    mode: 'atom',
    targetProtons: 1,
    targetNeutrons: 0,
    targetElectrons: 1,
    needsFuse: false,
    unlockHeliumBlock: false,
    targetCoreText: '1p⁺ 0n⁰',
    targetDiscoveryId: 'hydrogen',
    winBannerTitle: "You've just created Hydrogen-1!",
    winBannerSub: '1 Proton + 1 Electron · Simplest Atom in Space',
    fact: 'Your first element! One Proton at the center and one Electron around it make Hydrogen-1, the fuel of every star in the night sky.',
  },
  {
    id: 'mission-h2',
    level: 2,
    levelStep: '2 of 5',
    particleName: 'Deuterium (H-2)',
    goalTitle: 'Forge Hydrogen-2',
    mode: 'atom',
    targetProtons: 1,
    targetNeutrons: 1,
    targetElectrons: 1,
    needsFuse: false,
    unlockHeliumBlock: false,
    targetCoreText: '1p⁺ 1n⁰',
    targetDiscoveryId: 'deuterium',
    winBannerTitle: "You've just created Deuterium!",
    winBannerSub: 'Hydrogen Isotope (H-2) · 1 Proton + 1 Neutron',
    fact: 'Same 1 Proton, so it is still Hydrogen! Adding 1 Neutron created a heavier twin called an isotope. Deuterium is "Heavy Hydrogen" in Earth\'s oceans.',
  },
  {
    id: 'mission-h3',
    level: 2,
    levelStep: '3 of 5',
    particleName: 'Tritium (H-3)',
    goalTitle: 'Forge Hydrogen-3',
    mode: 'atom',
    targetProtons: 1,
    targetNeutrons: 2,
    targetElectrons: 1,
    needsFuse: false,
    unlockHeliumBlock: false,
    targetCoreText: '1p⁺ 2n⁰',
    targetDiscoveryId: 'tritium',
    winBannerTitle: "You've just created Tritium!",
    winBannerSub: 'Hydrogen Isotope (H-3) · 1 Proton + 2 Neutrons',
    fact: 'All 3 Hydrogen isotopes unlocked! Tritium packs 2 Neutrons into Hydrogen and powers real glow-in-the-dark watch dials and exit signs.',
  },
  {
    id: 'mission-he4',
    level: 2,
    levelStep: '4 of 5',
    particleName: 'Helium-4',
    goalTitle: 'Forge Helium-4',
    mode: 'atom',
    targetProtons: 2,
    targetNeutrons: 2,
    targetElectrons: 2,
    needsFuse: true,
    unlockHeliumBlock: false,
    targetCoreText: '2p⁺ 2n⁰',
    targetDiscoveryId: 'helium',
    winBannerTitle: "You've just created Helium-4!",
    winBannerSub: 'Brand-New Element · Full Inner Electron Ring',
    fact: 'Adding a 2nd Proton changed the element! Stars fuse 2 Protons and 2 Neutrons into Helium-4, and its 2 electrons completely fill the inner ring.',
  },
  {
    id: 'mission-c12',
    level: 2,
    levelStep: '5 of 5',
    particleName: 'Carbon-12',
    goalTitle: 'Forge Carbon-12',
    mode: 'atom',
    targetProtons: 6,
    targetNeutrons: 6,
    targetElectrons: 6,
    needsFuse: true,
    unlockHeliumBlock: true,
    targetCoreText: '6p⁺ 6n⁰',
    targetDiscoveryId: 'carbon',
    winBannerTitle: "You've forged Carbon!",
    winBannerSub: 'The building block of all life on Earth!',
    fact: "You've forged Carbon, the building block of all life on Earth! Just like inside giant stars, 3 Helium cores fused into 6 Protons + 6 Neutrons, and 4 electrons lit up the outer ring!",
  },
];

export const ROADMAP_LEVELS = [
  {
    number: '03',
    title: 'Light, Neon & Lasers',
    subtitle: 'Shoot colored light packets to make Neon signs glow and charge a laser beam.',
    tag: 'Level 3',
    previewBody:
      'Electrons can only jump between exact energy steps. Fire the exact color of light to bounce an electron up and watch Neon light up!',
    previewMechanic:
      'Level 3 unlocks once you forge Carbon and fill the Level 2 Codex.',
  },
  {
    number: '04',
    title: 'Shape Water & Molecules',
    subtitle: 'Snap Hydrogen, Carbon, and Oxygen together to build Water and Air.',
    tag: 'Level 4',
    previewBody:
      'Atoms share outer electrons to click together like cosmic LEGO bricks, shaping Water (H₂O) into its exact 104.5° bend.',
    previewMechanic:
      'Combine your forged elements into Water (H₂O), Oxygen (O₂), and Carbon Dioxide (CO₂).',
  },
  {
    number: '05',
    title: 'Antimatter & Quantum Waves',
    subtitle: 'Trap mirror-twin particles and watch electrons surf through two slits at once.',
    tag: 'Level 5',
    previewBody:
      'Every particle has an opposite-charge mirror twin. Keep them floating in a magnetic cage and explore wave-particle mysteries!',
    previewMechanic:
      'Build Anti-Hydrogen and bend real quantum wave patterns toward targets.',
  },
];

export function formatChargeThirds(thirds) {
  if (thirds === 0) return '0';
  if (thirds % 3 === 0) {
    const whole = thirds / 3;
    return whole > 0 ? `+${whole}` : `${whole}`;
  }
  return thirds > 0 ? `+${thirds}/3` : `${thirds}/3`;
}

export function getLevel1Count(discovered) {
  return LEVEL1_CORE_IDS.filter((id) => discovered.includes(id)).length;
}

export function getLevel2Count(discovered) {
  return LEVEL2_CORE_IDS.filter((id) => discovered.includes(id)).length;
}

export function getCoreCodexCount(discovered) {
  return CORE_CODEX_IDS.filter((id) => discovered.includes(id)).length;
}
