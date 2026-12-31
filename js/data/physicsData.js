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
    name: 'He Nucleus',
    chargeThirds: 6,
    chargeLabel: '+2p +2n',
    protons: 2,
    neutrons: 2,
    category: 'brick',
  },
  carbonBlock: {
    kind: 'carbonBlock',
    symbol: '¹²C',
    name: 'C Nucleus',
    chargeThirds: 18,
    chargeLabel: '+6p +6n',
    protons: 6,
    neutrons: 6,
    category: 'brick',
  },
  oxygenBlock: {
    kind: 'oxygenBlock',
    symbol: '¹⁶O',
    name: 'O Nucleus',
    chargeThirds: 24,
    chargeLabel: '+8p +8n',
    protons: 8,
    neutrons: 8,
    category: 'brick',
  },
  siliconBlock: {
    kind: 'siliconBlock',
    symbol: '²⁸Si',
    name: 'Si Nucleus',
    chargeThirds: 42,
    chargeLabel: '+14p +14n',
    protons: 14,
    neutrons: 14,
    category: 'brick',
  },
  ironBlock: {
    kind: 'ironBlock',
    symbol: '⁵⁶Fe',
    name: 'Fe Nucleus',
    chargeThirds: 78,
    chargeLabel: '+26p +30n',
    protons: 26,
    neutrons: 30,
    category: 'brick',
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

// Complete 118-element Periodic Table (Z = 1..118) with unique everyday facts & curiosity riddles!
// Format: Symbol|Name|TypicalNeutrons|Riddle|FunFact
const RAW_PERIODIC_TABLE = [
  'H|Hydrogen|0|The lightest atom in space, powering stars and half of every water drop.|Makes up 75% of all normal matter in the universe and fuels every shining star.',
  'He|Helium|2|Makes party balloons float and voices squeak with a full 2-electron inner cloud.|Stars fuse Hydrogen into Helium; its full 2-electron inner cloud makes it super calm.',
  'Li|Lithium|4|The lightest metal on Earth, hiding inside almost every phone and EV battery.|Opens the 2nd electron cloud (2, 1) and stores huge energy in rechargeable batteries.',
  'Be|Beryllium|5|Feather-light, ultra-stiff space metal that forms emeralds and telescope mirrors.|NASA built the James Webb Space Telescope\'s golden mirrors out of ultra-stiff Beryllium.',
  'B|Boron|6|Turns fireworks bright green and makes bulletproof glass and heat-proof kitchenware.|Harder than steel in crystal form, Boron strengthens lab glass and racing bike frames.',
  'C|Carbon|6|The building block of all life on Earth, forming both soft pencils and sparkling diamonds.|Its 4 outer electrons snap into endless chains to build DNA, trees, diamonds, and you!',
  'N|Nitrogen|7|Invisible gas that makes up 78% of the air filling your lungs right now.|Holds 5 electrons in its 2nd cloud and forms lightning-forged plant nutrients.',
  'O|Oxygen|8|Makes up 21% of Earth\'s air and teams up with Hydrogen to create water.|With 6 electrons in its 2nd cloud, Oxygen loves grabbing 2 more to spark fire and life.',
  'F|Fluorine|10|The hungriest electron-grabber of all, protecting your tooth enamel every morning.|Just 1 electron shy of a full 2nd cloud (2, 7), Fluorine makes non-stick coatings and toothpaste.',
  'Ne|Neon|10|Seals the entire 2nd cloud (2, 8) and lights up glowing red-orange city signs.|Completely calm on its own, Neon shines electric orange-red when zapped by electricity.',
  'Na|Sodium|12|Soft silvery metal that fizzes wildly in water and seasons your fries as table salt.|Opens the brand-new 3rd electron cloud (2, 8, 1) and pairs with Chlorine to make salt.',
  'Mg|Magnesium|12|Burns in dazzling white sparklers and sits right inside every green plant leaf.|Magnesium sits at the very heart of chlorophyll so plants can drink sunlight.',
  'Al|Aluminum|14|Feather-light silver metal wrapping airplanes, soda cans, and kitchen foil.|The most abundant metal in Earth\'s crust, once considered more precious than gold!',
  'Si|Silicon|14|Found in beach sand and carved into the microchips running every smartphone.|Shares 4 outer electrons in its 3rd cloud (2, 8, 4), making it the brain of modern computers.',
  'P|Phosphorus|16|Glows softly in the dark, lights match tips, and holds your DNA backbone together.|Every burst of energy inside your muscles runs on Phosphorus-powered ATP molecules.',
  'S|Sulfur|16|Bright yellow volcano crystal behind the famous smell of hot springs and rotten eggs.|Volcanoes vent pure yellow Sulfur crystals that also help curl hair and toughen rubber tires.',
  'Cl|Chlorine|18|Just 1 electron shy of sealing the 3rd cloud (2, 8, 7) and keeps swimming pools clean.|Pairs eagerly with Sodium to create harmless, tasty table salt from two wild elements.',
  'Ar|Argon|22|Seals the complete 2 · 8 · 8 cloud system and makes up nearly 1% of Earth\'s air.|Named from the Greek word for "lazy," Argon protects light bulb filaments and glows violet in plasma.',
  'K|Potassium|20|Famous banana mineral that fires tiny electrical sparks down your nerves.|Keeps your heartbeat steady and lets nerve cells send instant electrical messages.',
  'Ca|Calcium|20|Builds strong skeletons, seashells, pearl oysters, and white chalk cliffs.|Over 99% of your body\'s Calcium locks into your bones and teeth for strength.',
  'Sc|Scandium|24|Rare lightweight metal blended into aerospace frames and pro baseball bats.|Just a pinch of Scandium makes aluminum welds super tough for fighter jets and bikes.',
  'Ti|Titanium|26|Strong as steel at half the weight, used in spacecraft hulls and bright white paint.|Titanium resists ocean rust so well that surgeons safely use it for joint implants.',
  'V|Vanadium|28|Named after a Norse goddess of beauty for its rainbow colors in water; strengthens wrenches.|Makes spring steel nearly unbreakable in car axles and giant grid batteries.',
  'Cr|Chromium|28|Gives shiny chrome bumpers their mirror gleam and turns rubies deep red.|Its name means "color" because Chromium paints rubies red and emeralds rich green.',
  'Mn|Manganese|30|Essential steel toughener used in railway tracks, safes, and everyday AA batteries.|Without Manganese, modern steel would crack and shatter when rolled into beams.',
  'Fe|Iron|30|Forms Earth\'s giant magnetic core and turns your oxygen-carrying blood red.|The heaviest core regular stars can fuse; once a star fills with Iron, it explodes as a supernova!',
  'Co|Cobalt|32|Creates deep royal-blue stained glass and powers long-range electric car batteries.|Medieval miners named it after mischievous "kobold" goblins before realizing its brilliant blue pigment.',
  'Ni|Nickel|31|Magnetic silver metal hiding inside coins, guitar strings, and fallen iron meteorites.|Nickel teams up with Iron at the center of Earth to generate our protective magnetic shield.',
  'Cu|Copper|35|Reddish electric-highway metal running through home wiring and the green Statue of Liberty.|Copper was humanity\'s first worked metal and turns turquoise-green when weathered by rain.',
  'Zn|Zinc|35|Coats steel bridges to stop rust, powers sunscreens, and blends with Copper into brass.|Your immune system relies on tiny amounts of Zinc to heal scrapes and fight colds.',
  'Ga|Gallium|39|A shiny solid metal that literally melts into a silver puddle right in your warm hand.|Melts at just 30°C and powers fast-charging electronics and bright blue LEDs.',
  'Ge|Germanium|41|Crystal cousin of Silicon that built the world\'s very first working transistor.|Infrared night-vision lenses use transparent Germanium crystals to see heat in the dark.',
  'As|Arsenic|42|Famous mystery-novel poison that also helps high-speed laser chips shine.|Tiny ultra-pure doses of Gallium Arsenide power solar cells on Mars rovers.',
  'Se|Selenium|45|Named after the Moon; conducts electricity better when bright light shines on it.|Early photocopiers and light meters worked thanks to Selenium\'s light-sensing magic.',
  'Br|Bromine|45|One of only two elements that sits as a moody reddish-brown liquid at room temperature.|Named after its sharp smell, Bromine is harvested from salty ocean brines and ancient seas.',
  'Kr|Krypton|48|Not just Superman\'s home planet! A real noble gas glowing brilliant white in camera flashes.|Scientists once defined the exact length of a meter using crisp orange light from Krypton-86.',
  'Rb|Rubidium|48|Deep-red firework sparkler used inside ultra-precise atomic clocks and GPS.|Rubidium atoms tick so steadily they help satellites pinpoint your phone\'s exact location.',
  'Sr|Strontium|50|Paints Fourth of July fireworks blazing crimson red and powers glow-in-the-dark stickers.|Strontium aluminate crystals soak up daylight and glow bright green all night long.',
  'Y|Yttrium|50|Named after one tiny Swedish village; creates deep red LED phosphors and lab lasers.|Helps power high-temperature superconducting magnets that can levitate trains.',
  'Zr|Zirconium|51|Sparkles like affordable diamonds (cubic zirconia) and shields blazing jet engines.|Zircon crystals are Earth\'s oldest known minerals, surviving over 4.3 billion years!',
  'Nb|Niobium|52|Superconducting metal coiled inside hospital MRI magnets and CERN\'s particle collider.|When chilled near absolute zero, Niobium wires carry giant electric currents with zero resistance.',
  'Mo|Molybdenum|54|Ultra-high-melting metal toughening deep-sea drills and rocket nozzles.|Also sits inside tiny plant enzymes that pull Nitrogen straight out of thin air.',
  'Tc|Technetium|55|The very first man-made element ever forged, used safely inside hospital heart scans.|Every single isotope is radioactive, yet short-lived Technetium helps doctors image millions of patients.',
  'Ru|Ruthenium|57|Ultra-hard platinum cousin coating fountain-pen nibs and super-dense hard drives.|Tiny atom-thin layers of Ruthenium multiply how much data fits on spinning disks.',
  'Rh|Rhodium|58|One of the rarest, most mirror-bright metals on Earth, cleaning car exhaust silently.|More reflective than silver and harder than gold, Rhodium resists nearly every acid.',
  'Pd|Palladium|60|Spongy precious metal that can soak up 900 times its own volume of Hydrogen gas!|Purifies Hydrogen fuel and turns harmful car exhaust into water vapor and nitrogen.',
  'Ag|Silver|61|The absolute champion conductor of electricity and heat, shining in mirrors and coins.|Silver reflects over 95% of visible light and naturally fights bacteria on medical dressings.',
  'Cd|Cadmium|64|Creates vibrant painter\'s yellows and reds and tiny color-shifting quantum dots.|Quantum-dot TVs originally used nano-sized Cadmium crystals to shine ultra-pure colors.',
  'In|Indium|66|So soft you can chew it like gum, and makes every smartphone touchscreen sense your finger!|A transparent invisible layer of Indium Tin Oxide conducts electricity across phone glass.',
  'Sn|Tin|69|Ancient metal that mixed with Copper to launch the Bronze Age and "cries" when bent!|Bending a pure Tin bar creates an eerie crackling sound as its inner crystals snap.',
  'Sb|Antimony|71|Ancient Egyptian eyeliner mineral now used to keep fabrics and electronics flame-proof.|One of the rare metals that expands slightly as it freezes from liquid into solid.',
  'Te|Tellurium|76|Named after Earth itself, turning sunlight into power inside ultra-thin solar panels.|Rarer on Earth than gold, yet surprisingly common out in cosmic stardust.',
  'I|Iodine|74|Violet seaweed crystal added to table salt so your thyroid gland keeps energy humming.|When warmed, dark Iodine crystals skip liquid completely and burst into rich purple vapor.',
  'Xe|Xenon|77|Heavy noble gas that powers bright blue-white car headlights and real NASA ion thrusters!|Deep-space probes like Dawn shot glowing blue Xenon ions to cruise between asteroids.',
  'Cs|Cesium|78|Golden liquid-warm metal whose atomic wobble officially defines the exact length of 1 second.|One second is officially 9,192,631,770 microwave ticks of a Cesium-133 atom!',
  'Ba|Barium|81|Lights up dazzling emerald-green fireworks and helps doctors see X-ray shadows clearly.|Barium blocks X-rays so well that harmless chalky milkshakes illuminate internal X-rays.',
  'La|Lanthanum|82|Bends light sharply inside high-end camera lenses and hybrid car batteries.|Launches the famous Lanthanide row of rare-earth elements hiding in modern tech.',
  'Ce|Cerium|82|Throws hot sparks when scraped inside pocket flint lighters and polishes glass mirrors.|The most abundant of the rare-earth metals, named after the dwarf planet Ceres.',
  'Pr|Praseodymium|82|Tints glassblower safety goggles yellow-green to block blinding welding glare.|Teams up with Neodymium to craft super-strong aircraft engine magnets.',
  'Nd|Neodymium|84|Creates the strongest permanent magnets on Earth, hiding inside earbuds and wind turbines!|A tiny pebble-sized Neodymium magnet can lift a heavy steel wrench with ease.',
  'Pm|Promethium|84|Radioactive rare-earth element named after Prometheus, lighting tiny space batteries.|So unstable that less than a kilogram of natural Promethium exists in Earth\'s entire crust.',
  'Sm|Samarium|88|Builds high-heat super-magnets inside precision headphones and stealth electric motors.|Unlike Neodymium, Samarium magnets keep their pull even at scorching oven temperatures.',
  'Eu|Europium|89|Glows vivid red and blue under UV light to stop counterfeiting on Euro banknotes.|Phosphor dust made with Europium lit up generations of color TVs and bright LEDs.',
  'Gd|Gadolinium|93|Magnetic rare metal that sharpens hospital MRI brain scans and cools magnetic fridges.|Loses its magnetism right near room temperature, making it a neat physics lab star.',
  'Tb|Terbium|94|Shines brilliant green under UV light and makes speakers vibrate flat surfaces into sound.|Terbium alloys actually change shape slightly whenever a magnetic field switches on.',
  'Dy|Dysprosium|97|Name means "hard to get"; keeps EV motor magnets super strong when engines run hot.|Without a dash of Dysprosium, high-speed electric car magnets would lose their strength.',
  'Ho|Holmium|98|Holds the strongest magnetic pull of any natural element on the entire Periodic Table.|Concentrates magnetic fields inside precision medical lasers and lab magnets.',
  'Er|Erbium|99|Tints rosy-pink sunglasses and boosts internet light signals across undersea fiber cables!|Every trans-ocean web message gets re-amplified by glowing Erbium-doped glass fibers.',
  'Tm|Thulium|100|The rarest non-radioactive rare-earth metal, powering compact portable X-ray gadgets.|Named after mythical northern "Thule," Thulium shines cool blue under UV light.',
  'Yb|Ytterbium|103|Powers next-gen optical lattice clocks accurate to 1 second in the age of the universe!|Named after the same tiny Swedish village (Ytterby) as Yttrium, Terbium, and Erbium.',
  'Lu|Lutetium|104|Dense, rare finisher of the Lanthanides used inside high-resolution PET medical scanners.|Named after Lutetia, the ancient Roman name for Paris.',
  'Hf|Hafnium|106|Microscopic gate insulator inside modern computer CPUs and glowing plasma cutters.|Hafnium oxide layers just a few atoms thick keep billions of phone transistors from leaking.',
  'Ta|Tantalum|108|Acid-proof dark blue-grey metal storing charge in tiny smartphone capacitors.|So gentle inside the human body that surgeons craft skull plates and stents from it.',
  'W|Tungsten|110|Holds the highest melting point of any pure metal, glowing white-hot inside light bulbs!|Its symbol W comes from "Wolfram"; it stays solid past 3,400°C, hotter than lava!',
  'Re|Rhenium|111|One of Earth\'s rarest metals, keeping supersonic jet turbine blades from melting.|Single-crystal Rhenium superalloys survive screaming-hot jet exhaust hour after hour.',
  'Os|Osmium|114|The densest natural element on Earth: a single marble-sized ball feels shockingly heavy!|Named for its sharp odor, Osmium is twice as dense as lead and shines bluish-silver.',
  'Ir|Iridium|115|Ultra-rare asteroid metal found worldwide in the exact rock layer that ended the dinosaurs!|A thin Iridium stripe in 66-million-year-old clay proved a giant asteroid struck Earth.',
  'Pt|Platinum|117|Precious silvery metal prized in jewelry, clean fuel cells, and life-saving medicine.|So dense and unreactive that all the Platinum ever mined would fit inside one living room.',
  'Au|Gold|118|Forged in colliding neutron stars! Never rusts and stretches into invisible micro-wires.|A single gram of Gold can be hammered into a glowing transparent sheet 1 meter wide.',
  'Hg|Mercury|121|Famous "quicksilver" metal that flows as a shiny mirror liquid right at room temperature!|Relativistic fast-moving electrons make Mercury\'s atoms cling loosely so it melts at -39°C.',
  'Tl|Thallium|123|Named after its bright green light spectrum, once used in special infrared camera optics.|Its name comes from Greek "thallos" (green shoot) for its vivid emerald emission line.',
  'Pb|Lead|125|Heavy, soft blue-grey metal that blocks X-rays and powered ancient Roman plumbing.|Its Latin name "Plumbum" gave us both the symbol Pb and the English word "plumber."',
  'Bi|Bismuth|126|Grows jaw-dropping iridescent rainbow staircase crystals and calms upset stomachs!|Almost completely non-toxic for a heavy metal, Bismuth is the active ingredient in pink stomach medicine.',
  'Po|Polonium|125|Fiercely radioactive metal discovered by Marie Curie and named after her homeland, Poland.|Just a tiny speck generates so much heat it warmed lunar rover electronics on the cold Moon.',
  'At|Astatine|125|The rarest naturally occurring element on Earth: less than a teaspoon exists on the whole planet!|Decays so fast that any visible chunk would instantly vaporize from its own radiation heat.',
  'Rn|Radon|136|Heavy, invisible radioactive noble gas that seeps quietly up from underground granite rocks.|The densest gas in the noble family, formed naturally as underground Uranium slowly decays.',
  'Fr|Francium|136|Ultra-unstable heavy cousin of Sodium that lives for only 22 minutes before decaying.|Scientists can only trap a few thousand Francium atoms at a time inside laser cages.',
  'Ra|Radium|138|Marie Curie\'s famous glowing element that once painted vintage watch hands bright green.|Its eerie blue glow in the dark first revealed how much energy hides inside atomic nuclei.',
  'Ac|Actinium|138|Glows eerie pale blue in the dark from intense energy ionizing the air around it.|Launches the radioactive Actinide row and is being tested for precision cancer therapies.',
  'Th|Thorium|142|Named after Thor, the god of thunder; abundant nuclear fuel shining bright in vintage lanterns.|Three times more common in Earth\'s crust than Uranium, with huge clean-energy research interest.',
  'Pa|Protactinium|140|Scarce, silvery radioactive stepping-stone sitting between Thorium and Uranium.|So rare and fleeting that scientists only isolate milligrams at a time for physics studies.',
  'U|Uranium|146|Heavy atomic powerhouse packing 92 Protons; splits to release massive nuclear energy.|Named after planet Uranus; a single golf-ball-sized pellet holds as much energy as a trainload of coal!',
  'Np|Neptunium|144|The very first element ever forged beyond Uranium, named after deep-blue planet Neptune.|Created by bombarding Uranium with neutrons in 1940, opening the transuranium frontier.',
  'Pu|Plutonium|150|Warm-to-the-touch radioactive powerhouse that kept Voyager 1 running past our Solar System!|NASA\'s Mars Curiosity & Perseverance rovers run day and night on warm Plutonium-238 batteries.',
  'Am|Americium|148|Wait, you probably own this! A microscopic speck sits inside almost every home smoke detector.|Tiny alpha particles from Americium-241 sense invisible smoke molecules and sound the alarm.',
  'Cm|Curium|151|Honors Marie and Pierre Curie; Mars rovers bounced its alpha rays off rocks to read their chemistry!|Glows soft red in the dark from its own intense radioactive energy.',
  'Bk|Berkelium|150|Forged in Berkeley, California; scientists used it as a target to create Tennessine (#117)!|Only about one gram has ever been produced worldwide since its discovery in 1949.',
  'Cf|Californium|153|Emits millions of neutrons per second, starting nuclear reactors and scanning gold mines.|One of the most expensive substances ever made, costing millions of dollars per gram.',
  'Es|Einsteinium|153|Named after Albert Einstein after first being spotted in 1952 thermonuclear test debris.|Glows bright blue in pure lab samples and lasts just weeks before decaying.',
  'Fm|Fermium|157|Honors nuclear pioneer Enrico Fermi; the heaviest element ever created by neutron capture.|Every atom of Fermium has to be forged inside high-flux reactors or particle smashers.',
  'Md|Mendelevium|157|Honors Dmitri Mendeleev, the visionary who invented the Periodic Table itself!|Discovered atom-by-atom in 1955 when physicists spotted just 17 atoms.',
  'No|Nobelium|157|Named after Alfred Nobel; forged by smashing Carbon nuclei straight into Curium targets.|Lives for under an hour, studied one single atom at a time inside particle labs.',
  'Lr|Lawrencium|159|Named after Ernest Lawrence, inventor of the cyclotron particle accelerator.|Closes out the Actinide row with 103 Protons squeezed into its super-heavy core.',
  'Rf|Rutherfordium|163|Honors Ernest Rutherford, the physicist who discovered that atoms have a tiny dense core!|The first "superheavy" element past #103, existing for only seconds in particle colliders.',
  'Db|Dubnium|163|Named after the Russian nuclear research town of Dubna where superheavy atoms are forged.|Created by crashing Neon or Oxygen beams into heavy Actinide targets at near light speed.',
  'Sg|Seaborgium|165|Named after Glenn Seaborg, the first living person to have an element named in his honor!|Even though it lasts only seconds, chemists proved it behaves just like Tungsten.',
  'Bh|Bohrium|163|Honors Niels Bohr, who first explained why electrons jump between quantized energy steps.|Only a handful of Bohrium atoms have ever existed on planet Earth.',
  'Hs|Hassium|169|Named after the German state of Hesse where physicists forged it at the GSI collider.|Chemists actually measured a single Hassium molecule reacting with Oxygen before it vanished!',
  'Mt|Meitnerium|169|Honors Lise Meitner, the brilliant physicist who unlocked the mystery of nuclear fission.|Created by firing Iron-58 atoms straight into Bismuth-209 targets.',
  'Ds|Darmstadtium|171|Forged in Darmstadt, Germany; survives only milliseconds before snapping apart.|Predicted to be an ultra-dense silvery cousin of Platinum if you could ever hold a chunk.',
  'Rg|Roentgenium|171|Honors Wilhelm Röntgen, discoverer of X-rays; predicted to gleam like superheavy silver-gold.|Forged by smashing Nickel-64 beams into Bismuth targets.',
  'Cn|Copernicium|173|Honors Nicolaus Copernicus; relativistic electrons may make it an ultra-heavy gas or liquid!|Sits right under Mercury and behaves strangely because its inner electrons zip near light speed.',
  'Nh|Nihonium|173|Named after "Nihon" (Japan), the very first element discovered in Asia!|Took Japanese physicists 9 years of slamming Zinc into Bismuth to catch just 3 atoms.',
  'Fl|Flerovium|175|Sits near the fabled "Island of Stability" where superheavy cores might live much longer!|Relativistic quantum effects may make this Lead cousin behave almost like a noble gas.',
  'Mc|Moscovium|175|Forged by smashing Calcium-48 beams into Americium; flashes into existence for milliseconds.|Named after the Moscow region home to the Joint Institute for Nuclear Research.',
  'Lv|Livermorium|177|Honors Lawrence Livermore National Lab, forged by crashing Calcium-48 into Curium.|Decays in just a few dozen milliseconds into Flerovium and Copernicium.',
  'Ts|Tennessine|177|Named after Tennessee\'s Oak Ridge labs; the second-heaviest element ever created!|Sits below Iodine in the Halogen column, though extreme relativity may make it metallic.',
  'Og|Oganesson|176|The heavyweight champion (#118)! Named after Yuri Oganessian, finishing the entire 7th row!|Its 118 electrons move so fast near light speed that its cloud blurs into a strange quantum gas-solid!',
];

export const ELEMENT_FAMILIES = {
  nonmetal: {
    key: 'nonmetal',
    label: 'Nonmetal',
    color: '#2ee59d',
    bg: 'linear-gradient(155deg, #5ef5b8, #16a374)',
  },
  noble: {
    key: 'noble',
    label: 'Noble Gas',
    color: '#48e5ff',
    bg: 'linear-gradient(155deg, #74f2ff, #0ea5e9)',
  },
  alkali: {
    key: 'alkali',
    label: 'Alkali Metal',
    color: '#ff6b8b',
    bg: 'linear-gradient(155deg, #ff96ae, #e11d48)',
  },
  alkaline: {
    key: 'alkaline',
    label: 'Alkaline Earth',
    color: '#ff9f43',
    bg: 'linear-gradient(155deg, #ffc478, #ea580c)',
  },
  metalloid: {
    key: 'metalloid',
    label: 'Metalloid',
    color: '#2dd4bf',
    bg: 'linear-gradient(155deg, #5eead4, #0d9488)',
  },
  halogen: {
    key: 'halogen',
    label: 'Halogen',
    color: '#ffd93d',
    bg: 'linear-gradient(155deg, #ffec80, #d97706)',
  },
  post: {
    key: 'post',
    label: 'Post-Transition',
    color: '#60a5fa',
    bg: 'linear-gradient(155deg, #93c5fd, #2563eb)',
  },
  transition: {
    key: 'transition',
    label: 'Transition Metal',
    color: '#818cf8',
    bg: 'linear-gradient(155deg, #a5b4fc, #4f46e5)',
  },
  lanthanide: {
    key: 'lanthanide',
    label: 'Lanthanide',
    color: '#c084fc',
    bg: 'linear-gradient(155deg, #d8b4fe, #9333ea)',
  },
  actinide: {
    key: 'actinide',
    label: 'Actinide',
    color: '#f472b6',
    bg: 'linear-gradient(155deg, #f9a8d4, #db2777)',
  },
};

const FAMILY_SETS = {
  nonmetal: new Set([1, 6, 7, 8, 15, 16, 34]),
  noble: new Set([2, 10, 18, 36, 54, 86, 118]),
  alkali: new Set([3, 11, 19, 37, 55, 87]),
  alkaline: new Set([4, 12, 20, 38, 56, 88]),
  metalloid: new Set([5, 14, 32, 33, 51, 52]),
  halogen: new Set([9, 17, 35, 53, 85, 117]),
  post: new Set([13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116]),
};

function getElementFamilyKey(z) {
  if (z >= 57 && z <= 71) return 'lanthanide';
  if (z >= 89 && z <= 103) return 'actinide';
  for (const [key, set] of Object.entries(FAMILY_SETS)) {
    if (set.has(z)) return key;
  }
  return 'transition';
}

function getPeriodicPlacement(z) {
  if (z === 1) return { period: 1, group: 1, gridRow: 1, gridCol: 1 };
  if (z === 2) return { period: 1, group: 18, gridRow: 1, gridCol: 18 };
  if (z <= 4) return { period: 2, group: z - 2, gridRow: 2, gridCol: z - 2 };
  if (z <= 10) return { period: 2, group: z + 8, gridRow: 2, gridCol: z + 8 };
  if (z <= 12) return { period: 3, group: z - 10, gridRow: 3, gridCol: z - 10 };
  if (z <= 18) return { period: 3, group: z, gridRow: 3, gridCol: z };
  if (z <= 36) return { period: 4, group: z - 18, gridRow: 4, gridCol: z - 18 };
  if (z <= 54) return { period: 5, group: z - 36, gridRow: 5, gridCol: z - 36 };
  if (z <= 56) return { period: 6, group: z - 54, gridRow: 6, gridCol: z - 54 };
  if (z <= 71) return { period: 6, group: null, gridRow: 9, gridCol: z - 53 };
  if (z <= 86) return { period: 6, group: z - 68, gridRow: 6, gridCol: z - 68 };
  if (z <= 88) return { period: 7, group: z - 86, gridRow: 7, gridCol: z - 86 };
  if (z <= 103) return { period: 7, group: null, gridRow: 10, gridCol: z - 85 };
  return { period: 7, group: z - 100, gridRow: 7, gridCol: z - 100 };
}

export const PERIODIC_ELEMENTS = RAW_PERIODIC_TABLE.map((row, idx) => {
  const [symbol, name, typNStr, riddle, fact] = row.split('|');
  const z = idx + 1;
  const typicalNeutrons = Number(typNStr);
  const familyKey = getElementFamilyKey(z);
  const fam = ELEMENT_FAMILIES[familyKey];
  const place = getPeriodicPlacement(z);
  return {
    z,
    id: `el-${z}`,
    symbol,
    name,
    typicalNeutrons,
    riddle,
    fact,
    family: fam.key,
    familyLabel: fam.label,
    familyColor: fam.color,
    bg: fam.bg,
    spark: fam.color,
    period: place.period,
    group: place.group,
    gridRow: place.gridRow,
    gridCol: place.gridCol,
  };
});

export function getElementByProtons(z) {
  if (z < 1 || z > PERIODIC_ELEMENTS.length) return null;
  return PERIODIC_ELEMENTS[z - 1];
}

// 6 Bite-Sized Endowed Pokédex Sets with Functional Unlocks!
export const POKEDEX_SETS = [
  {
    id: 'set-stardust',
    title: 'Stardust Basics',
    zList: [1, 2, 3, 4],
    rewardBrick: 'heliumBlock',
    rewardLabel: 'Unlocks ⁴He Helium Nucleus Brick (+2p +2n) everywhere!',
  },
  {
    id: 'set-life',
    title: 'Breath of Life (CHNOPS)',
    zList: [1, 6, 7, 8, 15, 16],
    rewardBrick: 'carbonBlock',
    rewardLabel: 'Unlocks ¹²C Carbon Nucleus Brick (+6p +6n) in Sandbox!',
  },
  {
    id: 'set-neon',
    title: 'Neon Glows (Noble Gases)',
    zList: [2, 10, 18, 36],
    rewardBrick: 'oxygenBlock',
    rewardLabel: 'Unlocks ¹⁶O Oxygen Nucleus Brick (+8p +8n) in Sandbox!',
  },
  {
    id: 'set-tech',
    title: 'Earth & Tech Builders',
    zList: [5, 11, 12, 13, 14],
    rewardBrick: 'siliconBlock',
    rewardLabel: 'Unlocks ²⁸Si Silicon Nucleus Brick (+14p +14n) in Sandbox!',
  },
  {
    id: 'set-metals',
    title: 'Star & Precious Metals',
    zList: [26, 29, 47, 79],
    rewardBrick: 'ironBlock',
    rewardLabel: 'Unlocks ⁵⁶Fe Iron Nucleus Brick (+26p +30n) in Sandbox!',
  },
  {
    id: 'set-giants',
    title: 'Halogens & Cosmic Giants',
    zList: [9, 17, 20, 92],
    rewardBrick: null,
    rewardLabel: 'Earns the Cosmic Alchemist Crown badge!',
  },
];

// Curated pool of fun, recognizable elements for deterministic Daily Mystery Forge!
const DAILY_ELEMENT_POOL = [
  3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 26, 29, 36, 47, 79,
];

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getUtcDateKey(offsetDays = 0) {
  const now = new Date();
  const utc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offsetDays));
  const y = utc.getUTCFullYear();
  const m = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utc.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyPuzzleForDate(dateKey = getUtcDateKey(0)) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const epochDay = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  const launchDay = Math.floor(Date.UTC(2026, 11, 1) / 86400000); // Dec 1, 2026
  const puzzleNumber = Math.max(1, epochDay - launchDay + 1);
  const rng = mulberry32(epochDay * 2654435761);
  const z = DAILY_ELEMENT_POOL[Math.floor(rng() * DAILY_ELEMENT_POOL.length)];
  const el = getElementByProtons(z);
  const shells = getShellDistribution(z);
  const shellCount = shells.s4 > 0 ? 4 : shells.s3 > 0 ? 3 : shells.s2 > 0 ? 2 : 1;
  return {
    dateKey,
    puzzleNumber,
    z,
    element: el,
    shellCount,
    riddle: el.riddle,
    cloudHint:
      shellCount === 1
        ? 'Lives in the 1st inner cloud (1 to 2 electrons)'
        : shellCount === 2
          ? `Fills the 2nd electron cloud (${shells.s1} · ${shells.s2})`
          : shellCount === 3
            ? `Reaches the 3rd electron cloud (${shells.s1} · ${shells.s2} · ${shells.s3})`
            : 'Heavy element stretching past the 3rd cloud (19+ electrons)',
  };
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
 * Realistic neutron glue window so players feel nuclear stability naturally.
 */
export function getNucleusStability(protons, neutrons) {
  if (protons <= 0) return { ok: false, minN: 0, maxN: 0, typical: 0 };
  if (protons === 1) return { ok: neutrons >= 0 && neutrons <= 2, minN: 0, maxN: 2, typical: 0 };
  if (protons === 2) return { ok: neutrons >= 1 && neutrons <= 4, minN: 1, maxN: 4, typical: 2 };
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

export const ICONIC_ISOTOPES = {
  '1:1': { id: 'deuterium', symbol: '²H', name: 'Deuterium (H-2)', note: 'Heavy Hydrogen in ocean water!' },
  '1:2': { id: 'tritium', symbol: '³H', name: 'Tritium (H-3)', note: 'Glows in night-vision watches!' },
  '2:1': { id: 'helium3', symbol: '³He', name: 'Helium-3', note: 'Rare star fuel on the Moon!' },
  '6:8': { id: 'carbon14', symbol: '¹⁴C', name: 'Carbon-14', note: 'Nature\'s ancient artifact clock!' },
  '8:10': { id: 'oxygen18', symbol: '¹⁸O', name: 'Oxygen-18', note: 'Ice-core thermometer for ancient climate!' },
  '92:143': { id: 'uranium235', symbol: '²³⁵U', name: 'Uranium-235', note: 'Famous chain-reaction reactor isotope!' },
};

/**
 * Recognizes Story Elements, Special Isotopes, AND ANY Bonus Element (#3 Li through #118 Og)!
 */
export function identifyForgedAtom(protons, neutrons, electrons, isFused) {
  if (protons <= 0 || electrons !== protons) return null;
  if (protons >= 2 && !isFused) return null;

  if (protons === 1 && neutrons === 0) return { kind: 'core', id: 'hydrogen', symbol: '¹H', name: 'Hydrogen-1', z: 1 };
  if (protons === 1 && neutrons === 1) return { kind: 'core', id: 'deuterium', symbol: '²H', name: 'Deuterium (H-2)', z: 1 };
  if (protons === 1 && neutrons === 2) return { kind: 'core', id: 'tritium', symbol: '³H', name: 'Tritium (H-3)', z: 1 };
  if (protons === 2 && neutrons === 2) return { kind: 'core', id: 'helium', symbol: '⁴He', name: 'Helium-4', z: 2 };
  if (protons === 6 && neutrons === 6) return { kind: 'core', id: 'carbon', symbol: '¹²C', name: 'Carbon-12', z: 6 };

  if (protons === 2 && neutrons === 1) return { kind: 'secret', id: 'helium3', symbol: '³He', name: 'Helium-3', z: 2 };
  if (protons === 6 && neutrons === 8) return { kind: 'secret', id: 'carbon14', symbol: '¹⁴C', name: 'Carbon-14', z: 6 };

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

  const iconic = ICONIC_ISOTOPES[`${protons}:${neutrons}`] || null;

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
    detail: iconic ? `${iconic.name}: ${iconic.note} ${el.fact}` : el.fact,
    iconicIsotope: iconic,
    bg: el.bg,
    spark: el.spark,
  };
}

export function getOwnedElementZSet(state) {
  const owned = new Set();
  const disc = state.discovered || [];
  if (disc.includes('hydrogen') || disc.includes('deuterium') || disc.includes('tritium')) owned.add(1);
  if (disc.includes('helium') || disc.includes('helium3')) owned.add(2);
  if (disc.includes('carbon') || disc.includes('carbon14')) owned.add(6);
  (state.bonusElements || []).forEach((b) => owned.add(b.z));
  return owned;
}

export function getUnlockedBricks(state) {
  const ownedZ = getOwnedElementZSet(state);
  const bricks = [];
  // Helium Core unlocks automatically once Helium-4 is built OR Set 1 is completed
  if (ownedZ.has(2) || (state.discovered || []).includes('helium')) bricks.push('heliumBlock');
  POKEDEX_SETS.forEach((set) => {
    if (!set.rewardBrick) return;
    const complete = set.zList.every((z) => ownedZ.has(z));
    if (complete && !bricks.includes(set.rewardBrick)) bricks.push(set.rewardBrick);
  });
  return bricks;
}

export const LEVEL1_CORE_IDS = ['proton', 'neutron'];
export const LEVEL2_CORE_IDS = ['hydrogen', 'deuterium', 'tritium', 'helium', 'carbon'];
export const CORE_CODEX_IDS = [...LEVEL1_CORE_IDS, ...LEVEL2_CORE_IDS];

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
    kicker: 'Quick Guide · Atomic Nucleus',
    title: 'Protons Pick the Element, Neutrons Add Glue',
    body: 'The Nucleus sits at the heart of every atom. Count its Protons to name the element (1 = Hydrogen, 2 = Helium, 6 = Carbon, 8 = Oxygen). Larger nuclei pack more pushing Protons, so they take more energy and a longer hold to fuse!',
    formula: '1p⁺ = H  |  2p⁺ = He  |  6p⁺ = C  |  8p⁺ = O  |  10p⁺ = Ne',
    tip: 'Complete Pokédex Sets to unlock heavier Stellar Nucleus Bricks (Carbon, Oxygen, Silicon, Iron)!',
  },
  charge_atom: {
    kicker: 'Quick Guide · 2 · 8 · 8 Electron Clouds',
    title: 'Vast Empty Space & Fuzzy Electron Clouds',
    body: 'Real atoms are 99.9999% empty space! If the Nucleus were a tiny marble on a football pitch, the Electron Cloud would shimmer way out in the stadium stands. Each shell holds a strict max: 2 in the 1st Cloud, 8 in the 2nd, and 8 in the 3rd (2 · 8 · 8).',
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
    isOnboarding: true,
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
    isOnboarding: false,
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
    isOnboarding: true,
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
    isOnboarding: false,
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
    isOnboarding: false,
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
    isOnboarding: false,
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
    isOnboarding: false,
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
    tag: 'Coming Soon',
    previewBody:
      'Electrons can only jump between exact energy steps. Fire the exact color of light to bounce an electron cloud up and watch Neon light up!',
    previewMechanic:
      'In development for Wave 3! While you wait, solve Today\'s Mystery Forge and complete Pokédex Sets to unlock Carbon, Oxygen, Silicon, and Iron Fusion Bricks.',
  },
  {
    number: '04',
    title: 'Quantum Tunneling & Stars',
    subtitle: 'Leak probability waves right through impossible energy walls to ignite star cores.',
    tag: 'Coming Soon',
    previewBody:
      'In the quantum world, particles act like waves that can tunnel straight through solid barriers!',
    previewMechanic:
      'Tune wave probability width to tunnel through repulsion barriers and fuse heavy star elements.',
  },
  {
    number: '05',
    title: 'Double-Slit & Entanglement',
    subtitle: 'Send electron waves through two slits at once and flip entangled quantum twins.',
    tag: 'Coming Soon',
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
