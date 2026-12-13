// Tideledger Angler — world data: 8 waters, 72 fish, 24 gear, 36 quests, 6 derbies.
// Every count in the entry title is a real array length defined in this file.

// ---------- Waters (8) ----------
export const WATERS = [
  { id: 'pond', name: 'Willowmere Pond', kind: 'Pond', unlockLevel: 1, boatTier: 0, depth: 4,
    sky: ['#7ec8e3', '#dff3e4'], water: ['#3f9d8f', '#14524e'], hill: '#5d8a5a', accent: '#ffd66e',
    blurb: 'A lily-dotted millpond where every angler learns the cast.' },
  { id: 'river', name: 'Bramblebrook River', kind: 'River', unlockLevel: 2, boatTier: 0, depth: 6,
    sky: ['#8fd0f0', '#e8f6da'], water: ['#3a8fb7', '#174e6b'], hill: '#4c7a52', accent: '#ffb35c',
    blurb: 'Fast riffles and shaded pools; fish hold behind the stones.' },
  { id: 'lake', name: 'Suncup Lake', kind: 'Lake', unlockLevel: 3, boatTier: 1, depth: 12,
    sky: ['#6fb7e8', '#fdeec9'], water: ['#2f7fc4', '#123f6e'], hill: '#5b7f6e', accent: '#ffe08a',
    blurb: 'A broad spring-fed lake with a famous dawn rise.' },
  { id: 'fen', name: 'Marshlight Fen', kind: 'Fen', unlockLevel: 4, boatTier: 1, depth: 5,
    sky: ['#a8c8a0', '#eef3d8'], water: ['#5d8f6a', '#24483a'], hill: '#6d8a5a', accent: '#d8f79a',
    blurb: 'Mist, reeds and slow black water full of ambush hunters.' },
  { id: 'coast', name: 'Gullwing Coast', kind: 'Coast', unlockLevel: 5, boatTier: 2, depth: 18,
    sky: ['#7cc4e8', '#eaf7ff'], water: ['#2e9db8', '#0f5a72'], hill: '#8a9a7a', accent: '#ffffff',
    blurb: 'Surf, rock pools and gulls that steal your bait if you blink.' },
  { id: 'reef', name: 'Coralspire Reef', kind: 'Reef', unlockLevel: 6, boatTier: 2, depth: 24,
    sky: ['#5fc8d8', '#e0fbf2'], water: ['#25b3a6', '#0b5f63'], hill: '#3a8a7a', accent: '#ff9d7a',
    blurb: 'Warm shallows over coral towers; colour everywhere.' },
  { id: 'tarn', name: 'Frostpeak Tarn', kind: 'Tarn', unlockLevel: 7, boatTier: 3, depth: 15,
    sky: ['#b8d4ec', '#f4f9ff'], water: ['#4a7fb8', '#1c3a5e'], hill: '#9ab4c8', accent: '#e8f4ff',
    blurb: 'A cold mountain mirror. Slow fish, enormous ones.' },
  { id: 'deep', name: 'The Umbral Deep', kind: 'Deep', unlockLevel: 8, boatTier: 3, depth: 60,
    sky: ['#1c2a52', '#3a4a7a'], water: ['#1a3a6e', '#050f28'], hill: '#26355e', accent: '#8ef2ff',
    blurb: 'Night water over a trench. Things glow down there.' },
];

// ---------- Fish (72 = 8 waters x 9; the 9th in each water is its legendary boss) ----------
// Row: [name, rarity, minKg, maxKg, pricePerKg, fight 1-10, runSpeed, colourA, colourB, pattern, timePref]
const FISH_ROWS = [
  // Willowmere Pond
  ['Pond Perch', 'common', 0.1, 0.9, 6, 2, 0.6, '#c8a24a', '#7a5c22', 'stripes', 'day'],
  ['Mirror Carp', 'common', 0.4, 3.2, 8, 3, 0.5, '#b87333', '#6e3f16', 'scales', 'any'],
  ['Golden Rudd', 'uncommon', 0.1, 0.6, 14, 2, 0.8, '#e8b93e', '#a8741a', 'plain', 'dawn'],
  ['Tench', 'uncommon', 0.3, 2.4, 12, 3, 0.4, '#5a7a3a', '#2f4420', 'plain', 'dusk'],
  ['Pond Pike', 'rare', 0.8, 6.5, 20, 6, 0.9, '#4a6e3a', '#22381a', 'spots', 'day'],
  ['Silver Bream', 'common', 0.2, 1.4, 7, 2, 0.6, '#c8ccd4', '#7a808c', 'scales', 'any'],
  ['Crucian Carp', 'uncommon', 0.2, 1.8, 11, 3, 0.5, '#a8783a', '#5e421e', 'scales', 'dawn'],
  ['Eel of the Reeds', 'rare', 0.4, 2.8, 22, 5, 0.7, '#3a4a3a', '#141f14', 'plain', 'night'],
  ['OLD MOTHER MIRROR', 'legendary', 8, 14, 60, 9, 0.8, '#e8c95e', '#8a6420', 'scales', 'dawn'],
  // Bramblebrook River
  ['Brown Trout', 'common', 0.2, 2.2, 16, 4, 0.9, '#8a5c33', '#4a2f16', 'spots', 'day'],
  ['Grayling', 'uncommon', 0.2, 1.2, 18, 4, 1.0, '#7a8aa8', '#3a4a68', 'stripes', 'dawn'],
  ['River Chub', 'common', 0.3, 2.6, 9, 3, 0.7, '#6e7a5a', '#3a422c', 'scales', 'any'],
  ['Barbel', 'uncommon', 0.6, 4.5, 15, 5, 0.6, '#a88a5a', '#5e4a2a', 'plain', 'dusk'],
  ['Rainbow Trout', 'rare', 0.3, 3.0, 24, 6, 1.1, '#c88a9a', '#5a7a8a', 'stripes', 'day'],
  ['Dace', 'common', 0.05, 0.4, 6, 1, 0.9, '#b8bcc4', '#6e727c', 'plain', 'day'],
  ['River Pike', 'rare', 1.0, 8.0, 22, 7, 1.0, '#527a3e', '#263c1c', 'spots', 'dusk'],
  ['Atlantic Salmon', 'epic', 1.5, 9.5, 38, 8, 1.2, '#b8c4cc', '#5a6e7a', 'spots', 'dawn'],
  ['THE BRAMBLE KING', 'legendary', 10, 16, 70, 10, 1.1, '#d8b45e', '#7a5c1e', 'spots', 'dusk'],
  // Suncup Lake
  ['Lake Perch', 'common', 0.2, 1.6, 9, 3, 0.7, '#c89a3e', '#7a5a1e', 'stripes', 'day'],
  ['Common Carp', 'common', 0.8, 7.0, 10, 4, 0.5, '#9a7a4a', '#54402a', 'scales', 'any'],
  ['Zander', 'uncommon', 0.6, 5.0, 20, 5, 0.8, '#8a8a6e', '#4a4a38', 'stripes', 'dusk'],
  ['Lake Trout', 'rare', 0.8, 6.0, 26, 6, 1.0, '#7a9a8a', '#3a5a4a', 'spots', 'dawn'],
  ['Catfish', 'epic', 2.0, 18.0, 24, 8, 0.6, '#4a4a5e', '#22222e', 'plain', 'night'],
  ['Roach', 'common', 0.1, 0.8, 6, 2, 0.7, '#c4b8a8', '#7a6e5a', 'scales', 'day'],
  ['Golden Orfe', 'uncommon', 0.2, 1.0, 16, 3, 0.9, '#e8a83e', '#a86a1a', 'plain', 'day'],
  ['Northern Pike', 'rare', 1.2, 9.0, 24, 7, 1.0, '#4e7a42', '#243c1e', 'spots', 'day'],
  ['SUNCUP SOVEREIGN', 'legendary', 12, 20, 75, 10, 0.9, '#f0d06e', '#9a7a24', 'stripes', 'dawn'],
  // Marshlight Fen
  ['Fen Tench', 'common', 0.3, 2.0, 11, 3, 0.4, '#5e7a42', '#2f4420', 'plain', 'dusk'],
  ['Marsh Eel', 'uncommon', 0.4, 3.0, 20, 5, 0.7, '#3e4e3e', '#182218', 'plain', 'night'],
  ['Rudd of the Fen', 'common', 0.1, 0.7, 8, 2, 0.8, '#c89a4a', '#7a5c22', 'plain', 'day'],
  ['Fen Pike', 'rare', 1.0, 7.5, 23, 7, 0.9, '#466e38', '#1f3618', 'spots', 'dusk'],
  ['Black Bream', 'uncommon', 0.3, 1.8, 13, 3, 0.6, '#5a5e66', '#2a2c30', 'scales', 'any'],
  ['Willow Carp', 'uncommon', 0.6, 4.8, 12, 4, 0.5, '#8a6e42', '#4a3a22', 'scales', 'dawn'],
  ['Mist Catfish', 'epic', 2.5, 15.0, 27, 8, 0.6, '#3e4450', '#1c1f26', 'plain', 'night'],
  ['Spined Loach', 'common', 0.05, 0.3, 9, 1, 0.8, '#a89a7a', '#5e5440', 'stripes', 'day'],
  ['THE LANTERN EEL', 'legendary', 6, 11, 80, 9, 0.9, '#aee89a', '#3a6e2a', 'glow', 'night'],
  // Gullwing Coast
  ['Sea Bass', 'uncommon', 0.5, 5.5, 28, 6, 1.0, '#a8b4bc', '#54626e', 'plain', 'dawn'],
  ['Mackerel', 'common', 0.2, 1.2, 10, 3, 1.1, '#4a7a9a', '#1e3a52', 'stripes', 'day'],
  ['Pollack', 'common', 0.4, 3.4, 12, 4, 0.9, '#6e7a52', '#383f28', 'plain', 'day'],
  ['Grey Mullet', 'uncommon', 0.4, 2.8, 14, 4, 0.8, '#9aa4aa', '#565e64', 'scales', 'any'],
  ['Conger Eel', 'rare', 1.5, 12.0, 22, 7, 0.7, '#4e5a52', '#22281f', 'plain', 'night'],
  ['Wrasse', 'common', 0.2, 1.6, 13, 3, 0.8, '#7a5a8a', '#3a2a44', 'spots', 'day'],
  ['Garfish', 'rare', 0.3, 1.8, 20, 5, 1.2, '#5aa88a', '#24543e', 'plain', 'day'],
  ['Tope Shark', 'epic', 3.0, 20.0, 30, 9, 1.1, '#7a8894', '#3a444e', 'plain', 'dusk'],
  ['THE GULLWING LEVIATHAN', 'legendary', 18, 30, 90, 10, 1.0, '#c8d4da', '#5a6e7a', 'plain', 'dawn'],
  // Coralspire Reef
  ['Parrotfish', 'uncommon', 0.3, 2.2, 26, 4, 0.9, '#3ec8a8', '#1a7a64', 'scales', 'day'],
  ['Blue Tang', 'common', 0.1, 0.5, 18, 2, 1.0, '#3a6ee8', '#1a348a', 'plain', 'day'],
  ['Clownfish', 'common', 0.05, 0.3, 16, 1, 0.8, '#f08a3e', '#a84e14', 'stripes', 'day'],
  ['Moray Eel', 'rare', 1.0, 6.0, 30, 7, 0.8, '#5a7a3a', '#2a3c1a', 'spots', 'night'],
  ['Grouper', 'epic', 2.0, 16.0, 34, 8, 0.6, '#8a6e5a', '#46382a', 'spots', 'day'],
  ['Snapper', 'uncommon', 0.4, 3.0, 24, 5, 0.9, '#e86a5a', '#8a2e22', 'plain', 'dusk'],
  ['Butterflyfish', 'common', 0.05, 0.4, 17, 2, 0.9, '#f2d24e', '#b89a1e', 'stripes', 'day'],
  ['Barracuda', 'rare', 1.2, 9.0, 32, 8, 1.3, '#9ab4bc', '#4a5e66', 'stripes', 'day'],
  ['THE CORAL CROWN', 'legendary', 10, 18, 95, 10, 1.0, '#ff9d7a', '#a84a2a', 'spots', 'dusk'],
  // Frostpeak Tarn
  ['Arctic Char', 'uncommon', 0.3, 2.6, 28, 5, 1.0, '#c87a6a', '#6e3428', 'spots', 'day'],
  ['Tarn Trout', 'common', 0.2, 1.8, 18, 4, 0.9, '#8a6e4a', '#46341e', 'spots', 'dawn'],
  ['Burbot', 'rare', 0.8, 6.5, 24, 6, 0.6, '#6e6a52', '#363224', 'spots', 'night'],
  ['Whitefish', 'common', 0.3, 2.0, 15, 3, 0.8, '#c4ccd2', '#6e7a82', 'scales', 'day'],
  ['Pike of the Tarn', 'rare', 1.5, 10.0, 27, 7, 0.9, '#4e7250', '#22382a', 'spots', 'dusk'],
  ['Grayling of Frost', 'uncommon', 0.2, 1.4, 22, 4, 1.0, '#8aa4bc', '#42566e', 'stripes', 'dawn'],
  ['Vendace', 'common', 0.1, 0.6, 14, 2, 0.9, '#b4c2ca', '#5e6e78', 'plain', 'day'],
  ['Lake Sturgeon', 'epic', 4.0, 28.0, 36, 9, 0.7, '#7a7e72', '#3a3c34', 'scales', 'night'],
  ['THE FROSTPEAK ELDER', 'legendary', 20, 34, 100, 10, 0.8, '#eaf4ff', '#7a9ab8', 'scales', 'dawn'],
  // The Umbral Deep
  ['Lanternfish', 'common', 0.05, 0.4, 30, 2, 0.9, '#3a5a8a', '#16263e', 'glow', 'night'],
  ['Viperfish', 'uncommon', 0.1, 0.8, 38, 4, 1.1, '#4a3a6e', '#1e1430', 'glow', 'night'],
  ['Hatchetfish', 'common', 0.05, 0.3, 26, 1, 0.9, '#8aa4b4', '#3e505e', 'glow', 'night'],
  ['Anglerfish', 'rare', 0.5, 4.0, 48, 6, 0.6, '#3a3a44', '#14141a', 'glow', 'night'],
  ['Gulper Eel', 'rare', 0.8, 5.5, 44, 6, 0.7, '#2a2a3e', '#0e0e18', 'glow', 'night'],
  ['Oarfish', 'epic', 5.0, 22.0, 55, 8, 0.8, '#c8b8c8', '#6e5a6e', 'stripes', 'night'],
  ['Dragonfish', 'uncommon', 0.1, 0.7, 40, 4, 1.0, '#5a2a3a', '#241016', 'glow', 'night'],
  ['Coelacanth', 'epic', 6.0, 30.0, 65, 9, 0.6, '#3a5a7a', '#16283e', 'scales', 'night'],
  ['THE UMBRAL SOVEREIGN', 'legendary', 25, 45, 120, 10, 0.9, '#8ef2ff', '#1a4a6e', 'glow', 'night'],
];

export const FISH = FISH_ROWS.map((row, i) => ({
  id: i,
  name: row[0], rarity: row[1], minKg: row[2], maxKg: row[3], pricePerKg: row[4],
  fight: row[5], runSpeed: row[6], colourA: row[7], colourB: row[8], pattern: row[9], timePref: row[10],
  water: Math.floor(i / 9),
  blurb: row[1] === 'legendary' ? 'A named legend of these waters. One per water, and it knows your name.'
    : row[1] === 'epic' ? 'A heavyweight. Clear your schedule and check your line.'
    : row[1] === 'rare' ? 'Seldom seen, always remembered.'
    : row[1] === 'uncommon' ? 'A welcome sight on a good day.'
    : 'Honest, plentiful, and fine eating.',
}));

export const RARITY_ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
export const RARITY_COLOUR = { common: '#b8c4cc', uncommon: '#7ad88a', rare: '#5ab8f0', epic: '#c88af0', legendary: '#ffd24e' };

// ---------- Gear (24 = 6 rods + 6 lures + 4 boats + 8 tackle) ----------
export const GEAR = [
  { id: 'rod1', slot: 'rod', name: 'Willow Switch Rod', price: 0, cast: 1.0, tension: 1.0, blurb: 'Bent from the pond bank. It works.' },
  { id: 'rod2', slot: 'rod', name: 'Bamboo Cane Rod', price: 120, cast: 1.15, tension: 1.1, blurb: 'Longer casts, softer hands.' },
  { id: 'rod3', slot: 'rod', name: 'Carbon Brook Rod', price: 350, cast: 1.3, tension: 1.25, blurb: 'Feather light, reads every nibble.' },
  { id: 'rod4', slot: 'rod', name: 'Lake Tournament Rod', price: 800, cast: 1.45, tension: 1.4, blurb: 'Built for derby mornings.' },
  { id: 'rod5', slot: 'rod', name: 'Deepwater Winch Rod', price: 1600, cast: 1.6, tension: 1.6, blurb: 'For fish that argue back.' },
  { id: 'rod6', slot: 'rod', name: 'Tideledger Master Rod', price: 3200, cast: 1.8, tension: 1.9, blurb: 'The rod the legends respect.' },
  { id: 'lure1', slot: 'lure', name: 'Bread Crust', price: 0, bite: 1.0, rare: 0.0, blurb: 'The oldest trick in the book.' },
  { id: 'lure2', slot: 'lure', name: 'Garden Worms', price: 60, bite: 1.15, rare: 0.02, blurb: 'Dug at dawn, gone by dusk.' },
  { id: 'lure3', slot: 'lure', name: 'Copper Spinner', price: 220, bite: 1.3, rare: 0.04, blurb: 'Flashes like a fleeing fry.' },
  { id: 'lure4', slot: 'lure', name: 'Feather Fly Box', price: 500, bite: 1.45, rare: 0.07, blurb: 'Twelve flies, tied by hand.' },
  { id: 'lure5', slot: 'lure', name: 'Glow Jig Set', price: 1100, bite: 1.6, rare: 0.11, blurb: 'For night water and deep trenches.' },
  { id: 'lure6', slot: 'lure', name: 'Legendary Moonlure', price: 2400, bite: 1.8, rare: 0.16, blurb: 'It hums, very slightly, at dusk.' },
  { id: 'boat0', slot: 'boat', name: 'Bank & Boots', price: 0, boatTier: 0, blurb: 'Shore fishing. Dry socks optional.' },
  { id: 'boat1', slot: 'boat', name: 'Flat-Bottom Skiff', price: 400, boatTier: 1, blurb: 'Opens the lake and the fen.' },
  { id: 'boat2', slot: 'boat', name: 'Gullwing Dinghy', price: 1200, boatTier: 2, blurb: 'Opens the coast and the reef.' },
  { id: 'boat3', slot: 'boat', name: 'Trench Runner', price: 2600, boatTier: 3, blurb: 'Opens the tarn and the Umbral Deep.' },
  { id: 'tack1', slot: 'tackle', name: 'Braided Line', price: 90, line: 1.2, luck: 0.0, blurb: 'Fewer snap-offs, longer fights won.' },
  { id: 'tack2', slot: 'tackle', name: 'Steel Leader', price: 180, line: 1.35, luck: 0.0, blurb: 'Pike-proof. Mostly.' },
  { id: 'tack3', slot: 'tackle', name: 'Barbless Hooks', price: 150, line: 1.0, luck: 0.03, blurb: 'Kind hooks, cleaner releases, bonus XP.' },
  { id: 'tack4', slot: 'tackle', name: 'Landing Net', price: 260, line: 1.1, luck: 0.02, blurb: 'The last metre stops being a gamble.' },
  { id: 'tack5', slot: 'tackle', name: 'Bite Alarm', price: 320, line: 1.0, luck: 0.04, blurb: 'A longer hook window on every bite.' },
  { id: 'tack6', slot: 'tackle', name: 'Drag Washer Kit', price: 550, line: 1.5, luck: 0.0, blurb: 'Smooth drag, calm hands.' },
  { id: 'tack7', slot: 'tackle', name: 'Lucky Creel', price: 700, line: 1.0, luck: 0.07, blurb: 'Fish keep longer, prices run kinder.' },
  { id: 'tack8', slot: 'tackle', name: 'Master Angler Kit', price: 1500, line: 1.7, luck: 0.08, blurb: 'Everything, fitted, labelled, ready.' },
];

// ---------- Quests (36) ----------
function buildQuests() {
  const quests = [];
  const add = (name, kind, target, reward, detail) => quests.push({ id: quests.length, name, kind, target, reward, detail });
  WATERS.forEach((w, i) => add(`First Casts: ${w.name}`, 'catchInWater', 5, 40 + i * 25, `Catch 5 fish in ${w.name}.`));
  WATERS.forEach((w, i) => add(`Local Legend: ${w.name}`, 'speciesInWater', 6, 90 + i * 40, `Log 6 different species in ${w.name}.`));
  add('A Full Creel', 'totalCatches', 10, 50, 'Catch 10 fish in total.');
  add('A Busy Week', 'totalCatches', 50, 200, 'Catch 50 fish in total.');
  add('A Season of Fish', 'totalCatches', 150, 600, 'Catch 150 fish in total.');
  add('Heavy Lifting', 'totalKg', 25, 120, 'Land 25 kg of fish in total.');
  add('Serious Tonnage', 'totalKg', 100, 400, 'Land 100 kg of fish in total.');
  add('A Whale of a Tale', 'singleKg', 8, 250, 'Land a single fish of 8 kg or more.');
  add('Something Rare', 'rarity', 1, 100, 'Catch any rare fish.');
  add('Epic Proportions', 'epic', 1, 300, 'Catch any epic fish.');
  add('Name the Legend', 'legendary', 1, 800, 'Catch any legendary boss fish.');
  add('Perfect Hands', 'perfect', 5, 180, 'Land 5 perfect catches (tension kept in the green).');
  add('Dawn Patrol', 'dawnCatches', 8, 140, 'Catch 8 fish at dawn.');
  add('Night Owl', 'nightCatches', 8, 160, 'Catch 8 fish at night.');
  add('Rain or Shine', 'rainCatches', 6, 130, 'Catch 6 fish in the rain.');
  add('The Collector', 'species', 24, 350, 'Log 24 different species in the Log Book.');
  add('Half the Book', 'species', 36, 600, 'Log 36 different species in the Log Book.');
  add('Every Water Tasted', 'watersVisited', 8, 500, 'Catch a fish in all 8 waters.');
  add('Derby Debut', 'derbyWins', 1, 250, 'Win any fishing derby.');
  add('Derby Champion', 'derbyWins', 3, 700, 'Win 3 fishing derbies.');
  add('Market Day', 'coinsEarned', 1000, 200, 'Earn 1,000 coins from selling fish.');
  add('Monster Hunter', 'singleKg', 15, 650, 'Land a single fish of 15 kg or more.');
  return quests;
}
export const QUESTS = buildQuests();

// ---------- Derbies (6) ----------
export const RIVALS = ['Mabel Finch', 'Old Tomas', 'Priya Nair', 'Captain Rue', 'Hob the Netter', 'Sister Wren', 'Young Cole'];
export const DERBIES = [
  { id: 0, name: 'Dawn Derby', water: 2, metric: 'heaviest', casts: 12, prize: 300, blurb: 'Heaviest single fish before the sun is high.' },
  { id: 1, name: 'Creel Count Cup', water: 0, metric: 'most', casts: 15, prize: 250, blurb: 'Most fish landed, any size.' },
  { id: 2, name: 'River Rush', water: 1, metric: 'heaviest', casts: 12, prize: 350, blurb: 'The brook runs fast; so must you.' },
  { id: 3, name: 'Rarity Roundup', water: 5, metric: 'rarest', casts: 12, prize: 500, blurb: 'Rarest catch takes the purse.' },
  { id: 4, name: 'Night Watch Trophy', water: 3, metric: 'heaviest', casts: 10, prize: 450, blurb: 'Fen fish bite after dark. So do the midges.' },
  { id: 5, name: 'Grand Tideledger Cup', water: 4, metric: 'heaviest', casts: 15, prize: 1000, blurb: 'The coast, the gulls, the glory.' },
];

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const TIMES = ['Dawn', 'Morning', 'Midday', 'Afternoon', 'Dusk', 'Night'];
export const WEATHERS = [
  { name: 'Clear', bite: 1.0, icon: '☀' },
  { name: 'Breezy', bite: 1.1, icon: '≋' },
  { name: 'Overcast', bite: 1.2, icon: '☁' },
  { name: 'Rain', bite: 1.35, icon: '☂' },
  { name: 'Mist', bite: 1.15, icon: '≡' },
];

export function fishInWater(waterIndex) {
  return FISH.filter((f) => f.water === waterIndex);
}

export function gearBySlot(slot) {
  return GEAR.filter((g) => g.slot === slot);
}
