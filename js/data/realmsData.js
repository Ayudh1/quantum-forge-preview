/**
 * Quantum Realms (Levels 3 to 9) catalog, real physics constants,
 * U-238 -> Pb-206 exact 14-step decay chain, and plain-English Fact cards.
 * Zero em-dashes or en-dashes in UI copy. Always say Nucleus (never Core).
 */

export const QUANTUM_REALMS = [
  {
    id: 'tunnel',
    number: '03',
    level: 3,
    title: 'Ignite the Sun',
    shortTag: 'Tunnelling',
    icon: '☀️',
    accent: 'gold',
    totalStages: 3,
    factKicker: 'Level 3 · Quantum Tunnelling',
    factTitle: 'How the Sun Cheats Its Own Wall',
    factBody:
      'Two protons repel each other like strong magnets. Even inside the Sun, protons are not hot enough to climb over that wall! Because tiny particles also act like spread-out waves, a small piece of the wave leaks right through the wall and appears on the other side, letting stars fuse and shine.',
    factFormula: 'More energy = higher tunnel chance, never 100%',
    factTip: 'Medium-strong shots give the best fusion chance per drop of energy, just like the real solar sweet spot.',
  },
  {
    id: 'polarize',
    number: '04',
    level: 4,
    title: 'Impossible Light',
    shortTag: 'Measurement',
    icon: '💎',
    accent: 'cyan',
    totalStages: 3,
    factKicker: 'Level 4 · Quantum Measurement',
    factTitle: 'Adding a Filter Brings Back Light',
    factBody:
      'Two crossed polarising filters block 100% of light. Slide a third filter at 45 degrees between them and about 25% of the light that passed the first filter suddenly comes back! Each filter does not just check a photon: it resets the photon into a new angle. Five middle filters in 15 degree steps coax about 66% through.',
    factFormula: 'Pass Chance = cos²(angle gap)',
    factTip: 'Space the middle filters evenly between 0° and 90° so every photon only faces tiny angle jumps.',
  },
  {
    id: 'slit',
    number: '05',
    level: 5,
    title: 'Particle Paint',
    shortTag: 'Double-Slit',
    icon: '🌊',
    accent: 'mint',
    totalStages: 3,
    factKicker: 'Level 5 · Wave-Particle Duality',
    factTitle: 'Every Dot Paints a Hidden Wave',
    factBody:
      'Even when fired one at a time, electrons travel like invisible waves through both slits and build bright and dark stripes on the screen. Switch on a physical detector at one slit and the wave collapses into two plain piles. It takes a real measurement device, never a human watching.',
    factFormula: 'Unmeasured = Wave Stripes | Measured = Two Piles',
    factTip: 'Wider slit gaps squeeze stripes closer together. On Stage 3, switching the detector ON is the winning move!',
  },
  {
    id: 'laser',
    number: '06',
    level: 6,
    title: 'Laser Chain',
    shortTag: 'Lasers',
    icon: '⚡',
    accent: 'coral',
    totalStages: 3,
    factKicker: 'Level 6 · Stimulated Emission',
    factTitle: 'One Photon Triggers an Avalanche',
    factBody:
      'Electrons only jump up when hit by their exact matching color of light. If you quickly park most atoms on a higher waiting shelf before they leak back down, a single matching photon nudges them to drop together in lockstep, cloning itself into a razor-sharp laser beam.',
    factFormula: 'Exact Color -> Waiting Shelf -> Synchronized Beam',
    factTip: 'Tap matching colors fast to park more than half the atoms, then hit FIRE LASER before they leak down!',
  },
  {
    id: 'grip',
    number: '07',
    level: 7,
    title: 'Grip',
    shortTag: 'Uncertainty',
    icon: '🌀',
    accent: 'violet',
    totalStages: 3,
    factKicker: 'Level 7 · Uncertainty Principle',
    factTitle: 'Why Atoms Never Collapse',
    factBody:
      'In the quantum world, you cannot pin a particle to an exact spot and freeze its motion at the same time. The tighter you squeeze its space, the wilder its speed becomes. That built-in restlessness pushes back and stops electrons from ever crashing into the tiny Nucleus!',
    factFormula: 'Tighter Space (Δx) = Wilder Speed (Δp)',
    factTip: 'Use one thumb on the Hold button OR pinch directly with two fingers on the ring!',
  },
  {
    id: 'chill',
    number: '08',
    level: 8,
    title: 'The Big Chill',
    shortTag: 'Super-Wave',
    icon: '❄️',
    accent: 'ice',
    totalStages: 3,
    factKicker: 'Level 8 · Bose-Einstein Condensate',
    factTitle: 'Hundreds of Atoms Become One Giant Wave',
    factBody:
      'Just like blowing across hot soup removes the fastest steam molecules, physicists flick the hottest atoms out of a magnetic trap so the rest settle billionths of a degree above absolute zero. Suddenly their waves overlap and snap into one giant glowing super-wave moving in total harmony.',
    factFormula: 'Remove Hot Atoms -> Waves Grow -> One Super-Wave',
    factTip: 'Swipe or tap the fast orange-red atoms out while keeping the slow icy-blue atoms inside the bowl!',
  },
  {
    id: 'decay',
    number: '09',
    level: 9,
    title: 'Decay Rush',
    shortTag: 'Arcade · Boss',
    icon: '☢️',
    accent: 'lime',
    totalStages: 2,
    isArcade: true,
    factKicker: 'Level 9 · Radioactive Decay',
    factTitle: 'Riding Uranium-238 Down to Stable Lead',
    factBody:
      'Oversized nuclei shed a heavy Helium-4 chunk (Alpha decay, -2 protons, -2 neutrons). Neutron-heavy nuclei flip one neutron into a proton and shoot out an electron (Beta decay). Real atoms decay randomly by half-life, never on a rigid clock, and Uranium-238 takes 14 real steps to reach rock-solid Lead-206.',
    factFormula: 'Alpha: -2p -2n (⁴He) | Beta: 1n -> 1p + e⁻',
    factTip: 'Golden bulging cluster on the left = Swipe Alpha. Blue neutron sparks on the right = Swipe Beta!',
  },
];

/**
 * Exact 14-step natural Uranium-238 -> Lead-206 radioactive decay chain.
 * 8 Alpha decays + 6 Beta-minus decays = 14 real physical transitions.
 */
export const U238_BOSS_CHAIN = [
  { symbol: '²³⁸U', name: 'Uranium-238', z: 92, n: 146, decay: 'alpha', halfLife: '4.5B yrs', cue: 'Oversized heavy nucleus' },
  { symbol: '²³⁴Th', name: 'Thorium-234', z: 90, n: 144, decay: 'beta', halfLife: '24 days', cue: 'Too many neutrons' },
  { symbol: '²³⁴Pa', name: 'Protactinium-234', z: 91, n: 143, decay: 'beta', halfLife: '1.2 min', cue: 'Neutron-rich imbalance' },
  { symbol: '²³⁴U', name: 'Uranium-234', z: 92, n: 142, decay: 'alpha', halfLife: '245k yrs', cue: 'Heavy nucleus bulge' },
  { symbol: '²³⁰Th', name: 'Thorium-230', z: 90, n: 140, decay: 'alpha', halfLife: '75k yrs', cue: 'Heavy nucleus bulge' },
  { symbol: '²²⁶Ra', name: 'Radium-226', z: 88, n: 138, decay: 'alpha', halfLife: '1,600 yrs', cue: 'Heavy nucleus bulge' },
  { symbol: '²²²Rn', name: 'Radon-222', z: 86, n: 136, decay: 'alpha', halfLife: '3.8 days', cue: 'Heavy gas nucleus' },
  { symbol: '²¹⁸Po', name: 'Polonium-218', z: 84, n: 134, decay: 'alpha', halfLife: '3.1 min', cue: 'Heavy nucleus bulge' },
  { symbol: '²¹⁴Pb', name: 'Lead-214', z: 82, n: 132, decay: 'beta', halfLife: '27 min', cue: 'Too many neutrons' },
  { symbol: '²¹⁴Bi', name: 'Bismuth-214', z: 83, n: 131, decay: 'beta', halfLife: '20 min', cue: 'Neutron-rich imbalance' },
  { symbol: '²¹⁴Po', name: 'Polonium-214', z: 84, n: 130, decay: 'alpha', halfLife: '164 µs', cue: 'Ultra-fast alpha kick' },
  { symbol: '²¹⁰Pb', name: 'Lead-210', z: 82, n: 128, decay: 'beta', halfLife: '22 yrs', cue: 'Too many neutrons' },
  { symbol: '²¹⁰Bi', name: 'Bismuth-210', z: 83, n: 127, decay: 'beta', halfLife: '5 days', cue: 'Neutron-rich imbalance' },
  { symbol: '²¹⁰Po', name: 'Polonium-210', z: 84, n: 126, decay: 'alpha', halfLife: '138 days', cue: 'Final heavy shed!' },
];

export const U238_FINAL_STABLE = {
  symbol: '²⁰⁶Pb',
  name: 'Lead-206',
  z: 82,
  n: 124,
  halfLife: 'Stable Forever',
};

/**
 * Iconic real radioactive isotopes for Endless Streak Rush.
 */
export const ENDLESS_DECAY_ISOTOPES = [
  { symbol: '¹⁴C', name: 'Carbon-14', z: 6, n: 8, decay: 'beta', halfLife: '5,730 yrs', next: '¹⁴N' },
  { symbol: '³H', name: 'Tritium', z: 1, n: 2, decay: 'beta', halfLife: '12.3 yrs', next: '³He' },
  { symbol: '²³⁸U', name: 'Uranium-238', z: 92, n: 146, decay: 'alpha', halfLife: '4.5B yrs', next: '²³⁴Th' },
  { symbol: '²³⁵U', name: 'Uranium-235', z: 92, n: 143, decay: 'alpha', halfLife: '704M yrs', next: '²³¹Th' },
  { symbol: '²²⁶Ra', name: 'Radium-226', z: 88, n: 138, decay: 'alpha', halfLife: '1,600 yrs', next: '²²²Rn' },
  { symbol: '²²²Rn', name: 'Radon-222', z: 86, n: 136, decay: 'alpha', halfLife: '3.8 days', next: '²¹⁸Po' },
  { symbol: '⁶⁰Co', name: 'Cobalt-60', z: 27, n: 33, decay: 'beta', halfLife: '5.3 yrs', next: '⁶⁰Ni' },
  { symbol: '¹³⁷Cs', name: 'Cesium-137', z: 55, n: 82, decay: 'beta', halfLife: '30 yrs', next: '¹³⁷Ba' },
  { symbol: '²¹⁰Po', name: 'Polonium-210', z: 84, n: 126, decay: 'alpha', halfLife: '138 days', next: '²⁰⁶Pb' },
  { symbol: '¹³¹I', name: 'Iodine-131', z: 53, n: 78, decay: 'beta', halfLife: '8 days', next: '¹³¹Xe' },
  { symbol: '²⁴¹Am', name: 'Americium-241', z: 95, n: 146, decay: 'alpha', halfLife: '432 yrs', next: '²³⁷Np' },
  { symbol: '⁹⁰Sr', name: 'Strontium-90', z: 38, n: 52, decay: 'beta', halfLife: '29 yrs', next: '⁹⁰Y' },
  { symbol: '²³⁹Pu', name: 'Plutonium-239', z: 94, n: 145, decay: 'alpha', halfLife: '24k yrs', next: '²³⁵U' },
  { symbol: '³²P', name: 'Phosphorus-32', z: 15, n: 17, decay: 'beta', halfLife: '14 days', next: '³²S' },
];

export function getQuantumRealmById(id) {
  return QUANTUM_REALMS.find((r) => r.id === id) || QUANTUM_REALMS[0];
}
