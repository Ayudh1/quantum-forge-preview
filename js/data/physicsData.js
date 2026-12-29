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
    name: 'Gluon',
    chargeThirds: 0,
    chargeLabel: 'Bind',
    category: 'boson',
  },
  electron: {
    kind: 'electron',
    symbol: 'e⁻',
    name: 'Electron',
    chargeThirds: -3,
    chargeLabel: '-1',
    category: 'lepton',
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
};

export const QCD_COLORS = {
  R: { code: 'R', name: 'Red', hex: '#ea6159', glow: 'rgba(234, 97, 89, 0.55)' },
  G: { code: 'G', name: 'Green', hex: '#4cc98d', glow: 'rgba(76, 201, 141, 0.55)' },
  B: { code: 'B', name: 'Blue', hex: '#4ea5eb', glow: 'rgba(78, 165, 235, 0.55)' },
};

export const DISCOVERY_STYLES = {
  proton: { bg: 'linear-gradient(155deg, #f9b092, #e0714a)', spark: '#f5a17e' },
  neutron: { bg: 'linear-gradient(155deg, #d2e0ea, #879fae)', spark: '#bdd0de' },
  hydrogen: { bg: 'linear-gradient(155deg, #8ee0ff, #42a8db)', spark: '#7ad4f7' },
  helium: { bg: 'linear-gradient(155deg, #ffe294, #e6b44c)', spark: '#f5d278' },
  'delta-pp': { bg: 'linear-gradient(155deg, #ffe294, #e08f43)', spark: '#f2c66d' },
  'delta-m': { bg: 'linear-gradient(155deg, #98e8dc, #4aa69a)', spark: '#79d9ca' },
  deuterium: { bg: 'linear-gradient(155deg, #9ee2ff, #4f99d1)', spark: '#82d5f7' },
  pauli: { bg: 'linear-gradient(155deg, #ffe294, #5bc0eb)', spark: '#f2c66d' },
};

export const CORE_CODEX_IDS = ['proton', 'neutron', 'hydrogen', 'helium'];

export const CODEX_CATALOG = [
  {
    id: 'proton',
    symbol: 'p⁺',
    name: 'Proton',
    charge: '+1',
    recipe: 'u + u + d (White) + Gluon',
    secret: false,
    detail: 'The anchor of every atom! Almost 99% of a proton\'s mass does not come from its 3 quarks, it comes from the buzzing pure energy of the gluon springs locking them together.',
  },
  {
    id: 'neutron',
    symbol: 'n⁰',
    name: 'Neutron',
    charge: '0',
    recipe: 'u + d + d (White) + Gluon',
    secret: false,
    detail: 'With zero electric charge, neutrons sneak right between repelling protons and add Strong Force glue so heavier elements can exist without blowing apart.',
  },
  {
    id: 'hydrogen',
    symbol: '¹H',
    name: 'Hydrogen',
    charge: '0',
    recipe: '1 p⁺ + 1 e⁻ (1s¹ cloud)',
    secret: false,
    detail: 'Roughly 75% of all normal matter in the universe is Hydrogen. Its electron never orbits on a flat track; it shimmers as a 3D probability cloud around the proton.',
  },
  {
    id: 'helium',
    symbol: '⁴He',
    name: 'Helium-4',
    charge: '0',
    recipe: '2 p⁺ + 2 n⁰ + 2 e⁻ (↑↓)',
    secret: false,
    detail: 'Star fuel! Stars overcome proton repulsion via quantum tunneling to fuse Helium-4. Its two opposite-spin electrons completely seal the 1s² shell.',
  },
  {
    id: 'delta-pp',
    symbol: 'Δ⁺⁺',
    name: 'Delta++ Baryon',
    charge: '+2',
    recipe: 'u + u + u (White) + Gluon',
    secret: true,
    detail: 'Exotic collider trophy! Three Up quarks pack a +2 charge and survive for less than a sextillionth of a second before decaying into a proton and a pion.',
  },
  {
    id: 'delta-m',
    symbol: 'Δ⁻',
    name: 'Delta- Baryon',
    charge: '-1',
    recipe: 'd + d + d (White) + Gluon',
    secret: true,
    detail: 'Exotic collider trophy! Three Down quarks snap together briefly into a -1 baryon before bursting into a neutron and a negative pion.',
  },
  {
    id: 'deuterium',
    symbol: '²H',
    name: 'Deuterium (Heavy H)',
    charge: '0',
    recipe: '1 p⁺ + 1 n⁰ + 1 e⁻',
    secret: true,
    detail: 'Heavy Hydrogen! Found naturally in Earth\'s oceans and prized as real-world fuel in fusion energy experiments.',
  },
  {
    id: 'pauli',
    symbol: '↑↓',
    name: 'Pauli Exclusion',
    charge: 'Rule',
    recipe: '3rd e⁻ bounced off 1s² shell',
    secret: true,
    detail: 'The quantum rule that creates all of chemistry! No two electrons can share the exact same state, so once 1s holds spin-up and spin-down, every extra electron gets bumped to higher shells.',
  },
];

export const PHYSICS_TOOLTIPS = {
  charge_quark: {
    kicker: 'Quantum Field Guide · Electric Charge',
    title: 'Why Charge Needs to Hit +1 or 0',
    body: 'Quarks carry fractional electric charges: an Up quark (u) is +2/3 and a Down quark (d) is -1/3. Nature never lets fractional charges roam free, so your 3 quarks must add up to a clean whole number like +1 (Proton) or 0 (Neutron).',
    formula: 'u (+2/3) + u (+2/3) + d (-1/3) = +1',
    tip: 'Watch the Charge badge in the top bar: it flashes green the moment you hit the target!',
  },
  color_qcd: {
    kicker: 'Quantum Field Guide · Quantum Color',
    title: 'Why Your Aim Is Pure White (R + G + B)',
    body: 'Quarks are not really painted! Physicists call their Strong Force charge "color" (Red, Green, Blue) because, just like mixing RGB light beams, 3 quarks can only lock together when 1 Red + 1 Green + 1 Blue cancel out to pure White (color-neutral).',
    formula: 'Red + Green + Blue = White (Stable!)',
    tip: 'If two quarks share the same color, the Strong Force rejects the Gluon. Use one of each!',
  },
  core_atom: {
    kicker: 'Quantum Field Guide · Atomic Nucleus',
    title: 'Protons Set the Element, Neutrons Add Glue',
    body: 'The number of Protons (p⁺) decides which element you are forging: 1 Proton is always Hydrogen, 2 Protons is always Helium. Because +1 protons push apart electrically, Neutrons (n⁰) add extra Strong Force glue to keep the core together.',
    formula: '1 p⁺ = Hydrogen   |   2 p⁺ + 2 n⁰ = Helium Core',
    tip: 'When 2 Protons repel, drop 2 Neutrons and tap Tunnel & Fuse to lock the nucleus!',
  },
  charge_atom: {
    kicker: 'Quantum Field Guide · Neutral Atoms',
    title: 'Balance Every +1 Proton With a -1 Electron',
    body: 'Each Proton brings a +1 charge, and each Electron brings a -1 charge. When total charge hits 0, your atom is electrically neutral and stable, wrapped in a shimmering 1s quantum probability cloud.',
    formula: 'Protons (+1) + Electrons (-1) = 0 (Neutral)',
    tip: 'Try adding a 3rd electron onto a full 2-electron Helium cloud to uncover a hidden quantum rule!',
  },
};

export const MISSIONS = [
  {
    id: 'mission-proton',
    stepLabel: 'Quest 1 of 4 · Codex Slot 1',
    goalTitle: 'Forge a Proton (p⁺)',
    hint: 'Goal: Hit Charge +1 and White color (R+G+B), then drop a Gluon to seal it!',
    mode: 'quark',
    targetChargeThirds: 3,
    targetCoreText: '3 Quarks',
    targetDiscoveryId: 'proton',
  },
  {
    id: 'mission-neutron',
    stepLabel: 'Quest 2 of 4 · Codex Slot 2',
    goalTitle: 'Forge a Neutron (n⁰)',
    hint: 'Goal: Hit Charge 0 and White color (R+G+B), then fire a Gluon to bind it!',
    mode: 'quark',
    targetChargeThirds: 0,
    targetCoreText: '3 Quarks',
    targetDiscoveryId: 'neutron',
  },
  {
    id: 'mission-hydrogen',
    stepLabel: 'Quest 3 of 4 · Codex Slot 3',
    goalTitle: 'Ignite Hydrogen (¹H)',
    hint: 'Goal: Place 1 Proton (+1), then balance to Charge 0 with 1 Electron!',
    mode: 'atom',
    targetChargeThirds: 0,
    targetProtons: 1,
    targetNeutrons: 0,
    targetCoreText: '1p⁺',
    targetDiscoveryId: 'hydrogen',
  },
  {
    id: 'mission-helium',
    stepLabel: 'Quest 4 of 4 · Final Slot!',
    goalTitle: 'Fuse Helium-4 (⁴He)',
    hint: 'Goal: Fuse 2p⁺ + 2n⁰ via Quantum Tunneling, then balance to Charge 0 with 2 Electrons!',
    mode: 'atom',
    targetChargeThirds: 0,
    targetProtons: 2,
    targetNeutrons: 2,
    targetCoreText: '2p⁺ 2n⁰',
    targetDiscoveryId: 'helium',
  },
];

export const ROADMAP_LEVELS = [
  {
    number: '02',
    title: 'Light, Neon & Lasers',
    subtitle: 'Fire exact-color Photons to trigger quantum leaps and charge up a laser beam.',
    tag: 'Round 2',
    previewBody:
      'Electrons only snap onto exact energy rungs. Fire the exact Photon color to blast an electron upward and make Neon glow; wrong colors pass straight through untouched!',
    previewMechanic:
      'Round 2 unlocks once all 4 Round 1 Codex slots are filled. Tune Photon wavelengths to light up Neon and chain stimulated laser bursts.',
  },
  {
    number: '03',
    title: 'Shape Water & Molecules',
    subtitle: 'Merge Hydrogen and Oxygen electron clouds into life-giving 104.5° water.',
    tag: 'Round 3',
    previewBody:
      'Chemistry is really quantum probability clouds sharing space. Oxygen\'s unshared electron pairs bend Water (H₂O) into its exact 104.5° angle.',
    previewMechanic:
      'Snap Hydrogen, Oxygen, and Carbon atoms together to forge Water (H₂O), Oxygen (O₂), and Methane (CH₄) in your Codex.',
  },
  {
    number: '04',
    title: 'Antimatter Containment',
    subtitle: 'Trap Antihydrogen in magnetic fields and unleash E = mc² gamma bursts.',
    tag: 'Round 4',
    previewBody:
      'Every particle has an opposite-charge mirror twin. Letting matter touch antimatter converts 100% of their mass into pure twin gamma photons.',
    previewMechanic:
      'Build Anti-protons and Positrons inside a floating magnetic cage without touching the walls.',
  },
  {
    number: '05',
    title: 'Double-Slit & Entanglement',
    subtitle: 'Bend electron waves through dual slits and toggle detectors to collapse them.',
    tag: 'Round 5',
    previewBody:
      'Unobserved electrons ripple through both slits as interfering waves. Drop a path detector and the wave collapses instantaneously into straight-line particles.',
    previewMechanic:
      'Aim probability interference peaks at targets, toggle observation detectors, and trigger entangled twin switches.',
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

export function getCoreCodexCount(discovered) {
  return CORE_CODEX_IDS.filter((id) => discovered.includes(id)).length;
}
