// Starting food list. Values are per 100 g / 100 ml, or per unit (basis 'unit').
// L(...) = values from YOUR labels (exact). E(...) = generic estimate: flagged in the
// app until you replace it with your own product label. null = unknown on the label.
const base = (id, name, brand, basis, kcal, p, c, f, serving, category, state, extra = {}) => ({
  id: 'seed-' + id, name, brand, basis, kcal, p, c, f, serving, category, state,
  fav: false, estimate: false, created: 0, updated: 0, ...extra,
});
const L = (...a) => base(...a);
const E = (...a) => ({ ...base(...a), estimate: true });

export const SEED_FOODS = [
  // --- your labels ---
  // YOUR label: 1 scoop 30 g = 106 kcal, 25 g protein (carbs/fat not given)
  L('whey', 'Iso Zero 100% Whey Chocolat', 'Eric Favre', 'g', (106 * 100) / 30, (25 * 100) / 30, null, null, 30, 'supplement', 'ready',
    { fav: true, note: '1 scoop 30 g = 106 kcal · 25 g P (ton étiquette)' }),
  L('milk', 'Lait écrémé', '', 'ml', 32, 3.1, null, null, 200, 'dairy', 'ready', { fav: true }),
  L('zott', 'Protein Drink Plus Vanille', 'Zott', 'ml', 76, 10.8, 6.3, 0.1, 250, 'dairy', 'ready',
    { fav: true, note: '250 ml = 190 kcal, 27 g P, 15.75 g G, 0.25 g L' }),
  L('bar', 'Protein Bar Coconut Milk', 'NeoSupps', 'unit', 260, 20, 23, 11, 1, 'snack', 'ready', { fav: true, note: '1 barre = 65 g' }),
  L('creatine', 'Créatine', '', 'g', 0, 0, 0, 0, 3, 'supplement', 'ready'),
  // --- generic estimates (replace with your labels) ---
  E('banana', 'Banane', '', 'g', 89, 1.1, 22.8, 0.3, 100, 'fruitveg', 'raw', { fav: true }),
  E('oats', "Flocons d'avoine", 'Chofan', 'g', 379, 13.2, 67.7, 6.5, 40, 'carbs', 'raw', { fav: true }),
  E('chicken_raw', 'Blanc de poulet', '', 'g', 120, 22.5, 0, 2.6, 150, 'protein', 'raw', { hide: true }),
  E('chicken_ck', 'Blanc de poulet', '', 'g', 165, 31, 0, 3.6, 150, 'protein', 'cooked', { fav: true, note: 'USDA 171477' }),
  E('turkey_ck', 'Blanc de dinde', '', 'g', 147, 30.1, 0, 2.1, 150, 'protein', 'cooked', { fav: true, note: 'USDA 171496' }),
  E('turkey_raw', 'Blanc de dinde', '', 'g', 114, 23.7, 0.1, 1.5, 150, 'protein', 'raw', { hide: true }),
  E('egg_ck', 'Œuf dur', '', 'g', 155, 12.6, 1.1, 10.6, 50, 'protein', 'cooked', { fav: true, note: 'USDA 173424 · 1 œuf ≈ 50 g' }),
  E('egg', 'Œuf entier', '', 'g', 143, 12.6, 0.7, 9.5, 50, 'protein', 'raw', { hide: true }),
  E('eggwhite', "Blanc d'œuf", '', 'g', 52, 10.9, 0.7, 0.2, 100, 'protein', 'raw'),
  E('sardine', "Sardines à l'huile", '', 'g', 208, 24.6, 0, 11.5, 100, 'protein', 'canned_drained', { fav: true }),
  E('tuna', 'Thon au naturel', '', 'g', 116, 25.5, 0, 0.8, 100, 'protein', 'canned_drained'),
  E('kefta_ck', 'Kefta (bœuf haché 15 %)', '', 'g', 256, 27.7, 0, 15.3, 150, 'protein', 'cooked', { fav: true, note: 'USDA 174034' }),
  E('kefta', 'Kefta (bœuf haché 15 %)', '', 'g', 215, 18.6, 0, 15, 150, 'protein', 'raw', { hide: true }),
  E('beef_ck', 'Bœuf maigre (5 %)', '', 'g', 193, 29.2, 0, 7.6, 150, 'protein', 'cooked', { note: 'USDA 174028' }),
  E('beef', 'Bœuf maigre (5 %)', '', 'g', 137, 21.4, 0, 5, 150, 'protein', 'raw', { hide: true }),
  E('rice_raw', 'Riz blanc', '', 'g', 365, 7.1, 80, 0.7, 75, 'carbs', 'raw', { hide: true }),
  E('rice_ck', 'Riz blanc', '', 'g', 130, 2.7, 28.2, 0.3, 200, 'carbs', 'cooked', { fav: true }),
  E('potato_boiled', 'Pomme de terre bouillie', '', 'g', 86, 1.7, 20, 0.1, 200, 'carbs', 'cooked', { fav: true }),
  E('potato_raw', 'Pomme de terre', '', 'g', 77, 2, 17.5, 0.1, 200, 'carbs', 'raw', { hide: true }),
  E('granola', 'Granola banane', '', 'g', 471, 10.4, 64.4, 20.2, 40, 'carbs', 'ready', { fav: true }),
  E('bread', 'Pain blanc', '', 'g', 265, 9, 49, 3.2, 50, 'carbs', 'ready'),
  E('ricecake', 'Galette de riz', '', 'g', 387, 8.2, 81.5, 2.8, 9, 'snack', 'ready'),
  // official, copag.ma: Perly fromage frais, per 100 g
  L('perly', 'Perly Nature', 'Jaouda', 'g', 97, 8, 9.4, 3, 85, 'dairy', 'ready', { fav: true, note: 'Fromage frais nature (vert) · 1 pot = 85 g · copag.ma' }),
  E('pb', 'Beurre de cacahuète', '', 'g', 588, 25, 20, 50, 15, 'snack', 'ready'),
  E('choco85', 'Chocolat noir 85 %', '', 'g', 584, 12.5, 19, 46, 10, 'snack', 'ready'),
  E('fries', 'Frites', '', 'g', 312, 3.4, 41.4, 14.7, 150, 'carbs', 'cooked'),
  E('tomato', 'Tomate', '', 'g', 18, 0.9, 3.9, 0.2, 100, 'fruitveg', 'raw'),
  E('lettuce', 'Laitue', '', 'g', 15, 1.4, 2.9, 0.2, 50, 'fruitveg', 'raw'),
  E('cucumber', 'Concombre', '', 'g', 15, 0.7, 3.6, 0.1, 100, 'fruitveg', 'raw'),
  E('lentils_raw', 'Lentilles (3des)', '', 'g', 352, 24.6, 63.4, 1.1, 60, 'carbs', 'raw', { hide: true }),
  E('lentils_ck', 'Lentilles (3des)', '', 'g', 116, 9, 20.1, 0.4, 200, 'carbs', 'cooked', { fav: true }),
  E('sardine_fresh', 'Sardines fraîches', '', 'g', 150, 20, 0, 7.7, 150, 'protein', 'raw', { hide: true }),
  E('sardine_grill', 'Sardines fraîches grillées', '', 'g', 199, 25, 0, 11, 150, 'protein', 'cooked', { fav: true }),
  E('basmati_raw', 'Riz basmati', '', 'g', 350, 8, 78, 0.6, 75, 'carbs', 'raw', { hide: true }),
  E('basmati_ck', 'Riz basmati', '', 'g', 121, 3.5, 25.2, 0.4, 200, 'carbs', 'cooked', { fav: true }),
];

/** Bump when new starter foods are added: existing users get the new ones, never overwritten. */
export const SEED_VERSION = 8;

export const SEED_TEMPLATES = [
  {
    id: 'seed-tpl-breakfast', name: 'Ftour dyali', meal: 'breakfast',
    items: [['banana', 100], ['oats', 40], ['milk', 200], ['whey', 30]].map(([id, qty]) => ({ foodId: 'seed-' + id, qty })),
  },
];

// Bundled product photos (free licences, see img/CREDITS.md). Your own photo always wins.
export const SEED_IMG = Object.fromEntries(
  ["banana", "bar", "whey", "basmati_ck", "basmati_raw", "beef", "bread", "chicken_ck", "chicken_raw", "choco85", "creatine", "cucumber", "egg", "eggwhite", "fries", "granola", "kefta", "lentils_ck", "lentils_raw", "lettuce", "milk", "oats", "pb", "perly", "potato_boiled", "potato_raw", "rice_ck", "rice_raw", "ricecake", "sardine", "sardine_fresh", "sardine_grill", "tomato", "tuna", "turkey_raw", "zott", "turkey_ck", "kefta_ck", "beef_ck", "egg_ck"]
    .map(id => ['seed-' + id, `img/foods/${id}.jpg`]));
