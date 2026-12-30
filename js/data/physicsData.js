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

// Complete 118-element Periodic Table (Z = 1..118) for unlimited Pokédex crafting!
const RAW_PERIODIC_TABLE = [
  'H|Hydrogen|0', 'He|Helium|2', 'Li|Lithium|4', 'Be|Beryllium|5', 'B|Boron|6', 'C|Carbon|6',
  'N|Nitrogen|7', 'O|Oxygen|8', 'F|Fluorine|10', 'Ne|Neon|10', 'Na|Sodium|12', 'Mg|Magnesium|12',
  'Al|Aluminum|14', 'Si|Silicon|14', 'P|Phosphorus|16', 'S|Sulfur|16', 'Cl|Chlorine|18', 'Ar|Argon|22',
  'K|Potassium|20', 'Ca|Calcium|20', 'Sc|Scandium|24', 'Ti|Titanium|26', 'V|Vanadium|28', 'Cr|Chromium|28',
  'Mn|Manganese|30', 'Fe|Iron|30', 'Co|Cobalt|32', 'Ni|Nickel|31', 'Cu|Copper|35', 'Zn|Zinc|35',
  'Ga|Gallium|39', 'Ge|Germanium|41', 'As|Arsenic|42', 'Se|Selenium|45', 'Br|Bromine|45', 'Kr|Krypton|48',
  'Rb|Rubidium|48', 'Sr|Strontium|50', 'Y|Yttrium|50', 'Zr|Zirconium|51', 'Nb|Niobium|52', 'Mo|Molybdenum|54',
  'Tc|Technetium|55', 'Ru|Ruthenium|57', 'Rh|Rhodium|58', 'Pd|Palladium|60', 'Ag|Silver|61', 'Cd|Cadmium|64',
  'In|Indium|66', 'Sn|Tin|69', 'Sb|Antimony|71', 'Te|Tellurium|76', 'I|Iodine|74', 'Xe|Xenon|77',
  'Cs|Cesium|78', 'Ba|Barium|81', 'La|Lanthanum|82', 'Ce|Cerium|82', 'Pr|Praseodymium|82', 'Nd|Neodymium|84',
  'Pm|Promethium|84', 'Sm|Samarium|88', 'Eu|Europium|89', 'Gd|Gadolinium|93', 'Tb|Terbium|94', 'Dy|Dysprosium|97',
  'Ho|Holmium|98', 'Er|Erbium|99', 'Tm|Thulium|100', 'Yb|Ytterbium|103', 'Lu|Lutetium|104', 'Hf|Hafnium|106',
  'Ta|Tantalum|108', 'W|Tungsten|110', 'Re|Rhenium|111', 'Os|Osmium|114', 'Ir|Iridium|115', 'Pt|Platinum|117',
  'Au|Gold|118', 'Hg|Mercury|121', 'Tl|Thallium|123', 'Pb|Lead|125', 'Bi|Bismuth|126', 'Po|Polonium|125',
  'At|Astatine|125', 'Rn|Radon|136', 'Fr|Francium|136', 'Ra|Radium|138', 'Ac|Actinium|138', 'Th|Thorium|142',
  'Pa|Protactinium|140', 'U|Uranium|146', 'Np|Neptunium|144', 'Pu|Plutonium|150', 'Am|Americium|148', 'Cm|Curium|151',
  'Bk|Berkelium|150', 'Cf|Californium|153', 'Es|Einsteinium|153', 'Fm|Fermium|157', 'Md|Mendelevium|157', 'No|Nobelium|157',
  'Lr|Lawrencium|159', 'Rf|Rutherfordium|163', 'Db|Dubnium|163', 'Sg|Seaborgium|165', 'Bh|Bohrium|163', 'Hs|Hassium|169',
  'Mt|Meitnerium|169', 'Ds|Darmstadtium|171', 'Rg|Roentgenium|171', 'Cn|Copernicium|173', 'Nh|Nihonium|173', 'Fl|Flerovium|175',
  'Mc|Moscovium|175', 'Lv|Livermorium|177', 'Ts|Tennessine|177', 'Og|Oganesson|176',
];

const ELEMENT_FACTS = {
  3: 'The lightest metal on Earth! Lithium opens the 2nd electron cloud (2, 1) and powers modern phone and EV batteries.',
  4: 'Super stiff, feather-light space metal! NASA uses Beryllium mirrors inside the James Webb Space Telescope.',
  5: 'Hard as rock! Boron strengthens bulletproof fiberglass, heat-proof lab glass, and green fireworks.',
  7: 'Makes up 78% of the air you breathe right now! Nitrogen holds 5 electrons in its 2nd cloud (2, 5).',
  8: 'Breath of life! Oxygen has 6 electrons in its 2nd cloud (2, 6), making it eager to grab Hydrogen and form Water!',
  9: 'The most reactive element of all! Fluorine is just 1 electron shy of a full 2nd cloud (2, 7) and protects tooth enamel.',
  10: 'Bright city glow! Neon completely seals its 2nd electron cloud (2, 8), making it ultra-calm until electricity lights it fiery orange-red.',
  11: 'Opens the brand-new 3rd electron cloud (2, 8, 1)! Sodium pairs with Chlorine to create everyday table salt.',
  12: 'Dazzling white sparkler! Magnesium sits right at the heart of plant chlorophyll so leaves can drink sunlight.',
  13: 'Earth\'s most abundant metal! Lightweight Aluminum builds airplanes, soda cans, and shiny spacecraft hulls.',
  14: 'The brain of every computer and smartphone! Silicon shares 4 outer electrons in its 3rd cloud (2, 8, 4), just like Carbon.',
  15: 'Glows in the dark and builds your DNA backbone! Phosphorus stores energy inside every living cell.',
  16: 'Bright yellow volcano crystal! Sulfur gives hot springs their famous smell and helps build proteins.',
  17: 'Just 1 electron shy of sealing the 3rd cloud (2, 8, 7)! Chlorine keeps swimming pools clean and teams with Sodium to make salt.',
  18: 'Seals the entire 2 · 8 · 8 cloud system! Argon makes up nearly 1% of Earth\'s air and glows cool electric violet in plasma lamps.',
  19: 'Banana power! Potassium sends tiny electrical signals down your nerves so your muscles can move.',
  20: 'Bone and seashell builder! Calcium keeps skeletons strong and forms white chalk cliffs.',
  26: 'Heart of our planet and your blood! Iron carries oxygen in red blood cells and is the heaviest core forged inside regular stars.',
  29: 'Electric highway! Copper carries power through homes, phones, and green statues like the Statue of Liberty.',
  47: 'The best reflector and electrical conductor of any metal! Silver shines in mirrors and solar panels.',
  79: 'Forged in colliding neutron stars! Gold never rusts and is so soft a single gram can stretch into a 2-kilometer wire.',
  92: 'Heavy atomic powerhouse! Uranium packs 92 Protons into a huge nucleus that powers nuclear reactors.',
};

const BONUS_GRADIENTS = [
  { bg: 'linear-gradient(155deg, #ff9ebb, #ff4d79)', spark: '#ff7aa2' },
  { bg: 'linear-gradient(155deg, #74f2ce, #1fb896)', spark: '#56e8c0' },
  { bg: 'linear-gradient(155deg, #8ec5ff, #3b82f6)', spark: '#73b3ff' },
  { bg: 'linear-gradient(155deg, #ffe380, #f59e0b)', spark: '#ffd24d' },
  { bg: 'linear-gradient(155deg, #d8b4fe, #9333ea)', spark: '#c084fc' },
  { bg: 'linear-gradient(155deg, #99f6e4, #0d9488)', spark: '#5eead4' },
];

export const PERIODIC_ELEMENTS = RAW_PERIODIC_TABLE.map((row, idx) => {
  const [symbol, name, typNStr] = row.split('|');
  const z = idx + 1;
  const typicalNeutrons = Number(typNStr);
  const style = BONUS_GRADIENTS[idx % BONUS_GRADIENTS.length];
  return {
    z,
    id: `el-${z}`,
    symbol,
    name,
    typicalNeutrons,
    bg: style.bg,
    spark: style.spark,
    fact:
      ELEMENT_FACTS[z] ||
      `Element #${z} (${name}) has ${z} Protons in its core and ${z} Electrons filling its quantum cloud shells!`,
  };
});

export function getElementByProtons(z) {
  if (z < 1 || z > PERIODIC_ELEMENTS.length) return null;
  return PERIODIC_ELEMENTS[z - 1];
}

/**
 * Exact 2 · 8 · 8 electron cloud distribution (plus 4th outer valence shell for Z > 18).
 */
export function getShellDistribution(electrons) {
  const e = Math.max(0, electrons);
  const s1 = Math.min(2, e);
  const s2 = Math.min(8, Math.max(0, e - 2));
  const s3 = Math.min(8, Math.max(0, e - 10));
  const s4 = Math.max(0, e - 18);
  return { s1, s2, s3, s4, total: e };
}

/**
 * Realistic neutron glue window so players learn why heavier nuclei need Neutrons,
 * while staying forgiving enough for fun experimentation across Elements 1..118.
 */
export function getNucleusStability(protons, neutrons) {
  if (protons <= 0) return { ok: false, minN: 0, maxN: 0 };
  if (protons === 1) return { ok: neutrons >= 0 && neutrons <= 2, minN: 0, maxN: 2 };
  if (protons === 2) return { ok: neutrons >= 1 && neutrons <= 4, minN: 1, maxN: 4 };
  const el = getElementByProtons(protons);
  const typical = el ? el.typicalNeutrons : Math.round(protons * 1.25);
  const minN = Math.max(protons - 2, Math.floor(typical * 0.72));
  const maxN = Math.max(protons + 4, Math.ceil(typical * 1.45) + 2);
  return {
    ok: neutrons >= minN && neutrons <= maxN,
    minN,
    maxN,
    typical,
  };
}

/**
 * Recognizes Story Elements, Special Isotopes, AND ANY Bonus Element (#3 Li through #118 Og)!
 */
export function identifyForgedAtom(protons, neutrons, electrons, isFused) {
  if (protons <= 0 || electrons !== protons) return null;
  if (protons >= 2 && !isFused) return null;

  // Story Level 2 elements & signature isotopes
  if (protons === 1 && neutrons === 0) return { kind: 'core', id: 'hydrogen', symbol: '¹H', name: 'Hydrogen-1', z: 1 };
  if (protons === 1 && neutrons === 1) return { kind: 'core', id: 'deuterium', symbol: '²H', name: 'Deuterium (H-2)', z: 1 };
  if (protons === 1 && neutrons === 2) return { kind: 'core', id: 'tritium', symbol: '³H', name: 'Tritium (H-3)', z: 1 };
  if (protons === 2 && neutrons === 2) return { kind: 'core', id: 'helium', symbol: '⁴He', name: 'Helium-4', z: 2 };
  if (protons === 6 && neutrons === 6) return { kind: 'core', id: 'carbon', symbol: '¹²C', name: 'Carbon-12', z: 6 };

  // Special named bonus isotopes
  if (protons === 2 && neutrons === 1) return { kind: 'secret', id: 'helium3', symbol: '³He', name: 'Helium-3', z: 2 };
  if (protons === 6 && neutrons === 8) return { kind: 'secret', id: 'carbon14', symbol: '¹⁴C', name: 'Carbon-14', z: 6 };

  // Unlimited Bonus Pokédex Elements (Element #3 Lithium through #118 Oganesson, plus any extra stable isotopes!)
  const el = getElementByProtons(protons);
  if (!el) return null;
  const stab = getNucleusStability(protons, neutrons);
  if (!stab.ok) return null;

  const mass = protons + neutrons;
  const shells = getShellDistribution(electrons);
  const shellStr =
    shells.s4 > 0
      ? `${shells.s1} · ${shells.s2} · ${shells.s3} · ${shells.s4}`
      : shells.s3 > 0
        ? `${shells.s1} · ${shells.s2} · ${shells.s3}`
        : shells.s2 > 0
          ? `${shells.s1} · ${shells.s2}`
          : `${shells.s1}`;

  return {
    kind: 'bonusElement',
    id: `el-${protons}`,
    z: protons,
    symbol: el.symbol,
    massSymbol: `${mass}${el.symbol}`,
    name: el.name,
    massNumber: mass,
    protons,
    neutrons,
    electrons,
    shellsText: shellStr,
    recipe: `${protons}p⁺ + ${neutrons}n⁰ + ${electrons}e⁻ (${shellStr})`,
    detail: el.fact,
    bg: el.bg,
    spark: el.spark,
  };
}

export const LEVEL1_CORE_IDS = ['proton', 'neutron'];
export const LEVEL2_CORE_IDS = ['hydrogen', 'deuterium', 'tritium', 'helium', 'carbon'];
export const CORE_CODEX_IDS = [...LEVEL1_CORE_IDS, ...LEVEL2_CORE_IDS];

// Showcase 2-8-8 Pokédex bonus slots (#3..#18 excluding #6 Carbon which is in Level 2 Core)
export const POKEDEX_BONUS_Z_LIST = [3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];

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
    z: 1,
    symbol: '¹H',
    name: 'Hydrogen-1',
    shortName: 'H-1',
    charge: '0',
    recipe: '1 Proton + 1 Electron (Cloud: 1)',
    secret: false,
    detail: 'The lightest and most common atom in the universe! Its single electron shimmers as a misty quantum cloud around the proton.',
  },
  {
    id: 'deuterium',
    level: 2,
    z: 1,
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
    z: 1,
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
    z: 2,
    symbol: '⁴He',
    name: 'Helium-4',
    shortName: 'He-4',
    charge: '0',
    recipe: '2 Protons + 2 Neutrons + 2 Electrons (Cloud: 2)',
    secret: false,
    detail: 'Star fuel! Adding a 2nd Proton jumps you to a brand-new element. Its 2 electrons completely fill the inner cloud shell, making Helium super calm and stable.',
  },
  {
    id: 'carbon',
    level: 2,
    z: 6,
    symbol: '¹²C',
    name: 'Carbon-12',
    shortName: 'C-12',
    charge: '0',
    recipe: '6 Protons + 6 Neutrons + 6 Electrons (Cloud: 2 · 4)',
    secret: false,
    detail: 'The building block of all life on Earth! Stars fuse 3 Helium cores to forge Carbon. Its 4 electrons in the 2nd cloud snap together with other atoms to build DNA, trees, diamonds, and you!',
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
    title: 'Protons Pick the Element, Neutrons Add Glue',
    body: 'Count the Protons to name the element: 1 is Hydrogen, 2 is Helium, 6 is Carbon, 8 is Oxygen, 10 is Neon, and so on! You can even build extra bonus elements for your Pokédex anytime!',
    formula: '1p⁺ = H  |  2p⁺ = He  |  6p⁺ = C  |  8p⁺ = O  |  10p⁺ = Ne',
    tip: 'Keep adding Protons and Neutrons to discover Bonus Elements like Lithium, Oxygen, Neon, or Argon!',
  },
  charge_atom: {
    kicker: 'Quick Guide · 2 · 8 · 8 Electron Clouds',
    title: 'Why Electrons Form Fuzzy Clouds (Not Orbiting Balls)',
    body: 'Real electrons do not circle like tiny planets! They spread out as a shimmering quantum cloud of probability around the center. Each cloud shell has a strict capacity: 2 in the Inner Cloud, 8 in the 2nd Cloud, and 8 in the 3rd Cloud (2 · 8 · 8).',
    formula: 'Shell 1: max 2  |  Shell 2: max 8  |  Shell 3: max 8',
    tip: 'Expect 1 Electron for every Proton to balance your atom to Charge 0!',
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
    winBannerSub: '1 Proton + 1 Electron Cloud · Simplest Atom in Space',
    fact: 'Your first element! One Proton at the center and one shimmering Electron cloud make Hydrogen-1, the fuel of every star in the night sky.',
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
    winBannerSub: 'Brand-New Element · Full Inner Electron Cloud (2/2)',
    fact: 'Adding a 2nd Proton changed the element! Stars fuse 2 Protons and 2 Neutrons into Helium-4, filling the entire inner electron cloud (2/2).',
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
    fact: "You've forged Carbon, the building block of all life on Earth! Just like inside giant stars, 3 Helium cores fused into 6 Protons + 6 Neutrons, filling the Inner Cloud (2/2) and lighting up 4 electrons in the 2nd Cloud (4/8)!",
  },
];

export const ROADMAP_LEVELS = [
  {
    number: '03',
    title: 'Light, Neon & Lasers',
    subtitle: 'Shoot colored light packets to make Neon signs glow and charge a laser beam.',
    tag: 'Level 3',
    previewBody:
      'Electrons can only jump between exact energy steps. Fire the exact color of light to bounce an electron cloud up and watch Neon light up!',
    previewMechanic:
      'Level 3 unlocks once you forge Carbon and fill the Level 2 Codex.',
  },
  {
    number: '04',
    title: 'Quantum Tunneling & Stars',
    subtitle: 'Leak probability waves right through impossible energy walls to ignite star cores.',
    tag: 'Level 4',
    previewBody:
      'In the quantum world, particles act like waves that can tunnel straight through solid barriers!',
    previewMechanic:
      'Tune wave probability width to tunnel through repulsion barriers and fuse heavy star elements.',
  },
  {
    number: '05',
    title: 'Double-Slit & Entanglement',
    subtitle: 'Send electron waves through two slits at once and flip entangled quantum twins.',
    tag: 'Level 5',
    previewBody:
      'Unobserved electrons ripple through both slits as interfering waves. Peek with a detector and the wave collapses into straight dots!',
    previewMechanic:
      'Aim interference peaks at targets, toggle detectors, and flip linked twin particles.',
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
