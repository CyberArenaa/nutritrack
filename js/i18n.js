const fr = {
  photosPack: 'Photos des produits', photosPackText: 'Ajoute les photos de tes produits depuis le fichier nutritrack-photos.json (elles restent sur ce téléphone).', photosPackBtn: 'Importer les photos', photosAdded: '{n} photos ajoutées ✓',
  lock: 'Verrouillage', lockOn: 'Ouvrir avec Face ID / empreinte', lockHint: "Protège l'app : Face ID, empreinte ou code à 4 chiffres à chaque ouverture.", lockBioOk: 'Face ID / empreinte activé (code de secours prêt).', lockPinOnly: 'Code à 4 chiffres activé (Face ID indisponible ici).', lockSetupBio: "Choisis d'abord un code de secours à 4 chiffres, puis ton téléphone demandera Face ID / l'empreinte.", lockSetupNoBio: "Face ID / empreinte n'est pas disponible ici (il faut l'app installée depuis un lien https). Le code à 4 chiffres sera utilisé.", newPin: 'Code (4 chiffres)', newPin2: 'Confirmer le code', lockActivate: 'Activer', pin4: 'Le code doit avoir 4 chiffres', pinMismatch: 'Les deux codes sont différents', lockEnabled: 'Face ID activé ✓', lockPinOnlyToast: 'Code activé ✓', lockOffQ: 'Désactiver le verrouillage ?', unlock: 'Déverrouiller', tapFaceId: 'Touchez pour utiliser Face ID', usePin: 'Utiliser le code', useFaceId: 'Utiliser Face ID', enterPin: 'Entrez votre code', wrongPin: 'Code incorrect', bioFailed: 'Non reconnu. Réessayez.',
  intro: 'Intro', introClassic: 'Classique', introPower: 'Power-up', introMedia: 'Ma vidéo / GIF', introPick: 'Choisir une vidéo ou un GIF', introPreview: "Voir l'intro", introNone: 'Aucun fichier choisi', introTooBig: 'Fichier trop lourd (max 40 MB)', introHint: 'Touchez l’écran pour passer l’intro.',
  welcome: 'Bienvenue', welcomeBack: 'Bon retour', yourName: 'Ton prénom', hiMorning: 'Bonjour', hiEvening: 'Bonsoir', profile: 'Profil',
  tab_today: "Aujourd'hui", tab_foods: 'Aliments', tab_weight: 'Poids', tab_reports: 'Rapports', tab_settings: 'Réglages',
  today: "Aujourd'hui", yesterday: 'Hier', tomorrow: 'Demain',
  kcal: 'Calories', p: 'Protéines', c: 'Glucides', f: 'Lipides', water: 'Eau',
  pS: 'P', cS: 'G', fS: 'L',
  consumed: 'Consommé', remaining: 'restantes', over: 'en trop', goal: 'Objectif',
  leftG: 'reste {n} g',
  breakfast: 'Petit-déjeuner', lunch: 'Déjeuner', dinner: 'Dîner', snack: 'Collations',
  add: 'Ajouter', save: 'Enregistrer', cancel: 'Annuler', delete: 'Supprimer', confirm: 'Confirmer', close: 'Fermer',
  search: 'Rechercher un aliment…', all: 'Tous', favorites: 'Favoris',
  emptyMeal: 'Rien pour le moment',
  whatAte: "Mangé aujourd'hui", emptyDay: 'Rien encore. Choisis un aliment plus bas 👇', addFood: 'Ajouter un aliment', validate: 'Valider ✓',
  afterMeal: 'Après ce repas : reste {k} kcal · {p} g prot.',
  afterOver: 'Après ce repas : {k} kcal au-dessus · {p} g prot. restants',
  addTo: 'Ajouter à', enterQty: 'Entre la quantité', added: 'Ajouté ✓', saved: 'Enregistré ✓', deleted: 'Supprimé',
  formula: '({q} ÷ 100) × valeur pour 100',
  formulaUnit: '{q} × valeur par unité',
  unitS: 'unité(s)', per100g: '100 g', per100ml: '100 ml', perUnit: '1 unité',
  copyMeal: "Copier depuis un autre jour", saveAsFav: 'Enregistrer comme repas favori', addFav: 'Ajouter un repas favori',
  clearMeal: 'Vider ce repas', clearMealQ: 'Supprimer tous les aliments de ce repas ?',
  favMeals: 'Repas favoris', noFavMeals: "Aucun repas favori. Ouvre le menu ⋯ d'un repas pour l'enregistrer.",
  favMealName: 'Nom du repas favori', copyBtn: 'Copier {n} aliment(s)', sourceDay: 'Jour source', sourceMeal: 'Repas source',
  nothingThere: 'Rien dans ce repas ce jour-là.',
  incompleteDay: 'Certaines valeurs (G/L) manquent sur une étiquette : totaux marqués *.',
  estShort: 'estimation',
  // water
  custom: 'Autre', waterLog: "Historique de l'eau", history: 'Historique', ml: 'ml', addWater: "Ajouter de l'eau",
  // foods
  newFood: 'Nouvel aliment', editFood: "Modifier l'aliment", name: 'Nom', brand: 'Marque (optionnel)',
  basis: 'Valeurs nutritionnelles pour', category: 'Catégorie', state: 'État', serving: 'Portion habituelle',
  estimate: 'Valeurs estimées (pas mon étiquette)', estimateHint: "Valeurs génériques estimées. Remplace-les par l'étiquette de ton produit.",
  labelPerServing: "Les valeurs de l'étiquette sont pour 1 portion (conversion auto en /100)",
  kcalCheck: 'Attention : P×4 + G×4 + L×9 = {m} kcal, différent des calories saisies.',
  unknownHint: 'Laisse vide si inconnu (ne pas inventer).',
  needName: 'Le nom est obligatoire', needKcalP: 'Calories et protéines obligatoires', needServing: 'Indique la portion (g/ml)',
  invalidNum: 'Valeur invalide', deleteFoodQ: "Supprimer cet aliment ? L'historique déjà enregistré reste intact.",
  noFoods: 'Aucun aliment trouvé.', fav: 'Favori', photo: 'Photo du produit', takePhoto: 'Prendre / choisir une photo',
  removePhoto: 'Retirer la photo', note: 'Note',
  cat_protein: 'Protéines', cat_carbs: 'Féculents', cat_dairy: 'Laitiers', cat_fruitveg: 'Fruits & légumes',
  cat_snack: 'Snacks', cat_supplement: 'Compléments', cat_other: 'Autres',
  st_raw: 'cru', st_cooked: 'cuit', st_canned_drained: 'conserve égouttée', st_canned_net: 'conserve poids net', st_ready: 'prêt',
  // weight
  addWeight: 'Enregistrer mon poids', date: 'Date', current: 'Actuel', weekAvg: 'Moy. cette semaine', lastWeekAvg: 'Moy. semaine passée',
  change: 'Variation', target: 'Objectif', toGo: 'reste {n} kg', progress: 'Progression', noWeights: 'Aucune pesée pour le moment.',
  setTarget: 'Définis ton poids objectif dans Réglages.', start: 'Départ', reached: 'Objectif atteint 🎉', editWeight: 'Modifier la pesée',
  deleteWeightQ: 'Supprimer cette pesée ?', avg7: 'moyenne 7 j', range: 'Période',
  // reports
  week: 'Semaine', daysLogged: '{n}/7 jours enregistrés', avgKcal: 'Calories / jour', avgP: 'Protéines / jour',
  avgC: 'Glucides / jour', avgF: 'Lipides / jour', kcalDays: 'Jours calories OK', pDays: 'Jours protéines OK',
  weightChange: 'Variation du poids', avgWater: 'Eau / jour', summary: 'Résumé',
  kcalRule: 'Calories OK = jour enregistré entre {lo} et {hi} kcal.',
  sumNoData: "Aucun repas enregistré cette semaine.",
  sumKcal: 'Moyenne {k} kcal/jour ({d} vs objectif).', sumP: 'Protéines : {p} g/jour en moyenne, objectif atteint {n} jour(s).',
  sumW: 'Poids : {w} kg vs semaine passée.', sumWNone: 'Pas assez de pesées pour comparer.',
  noData: '—',
  // settings
  language: 'Langue', targets: 'Objectifs journaliers', dailyKcal: 'Calories (kcal)', dailyP: 'Protéines (g)', dailyC: 'Glucides (g)',
  dailyF: 'Lipides (g)', dailyWater: 'Eau (ml)', targetWeight: 'Poids objectif (kg)', macroSum: 'P×4 + G×4 + L×9 = {k} kcal',
  backup: 'Sauvegarde', exportBtn: 'Exporter (JSON)', importBtn: 'Restaurer un fichier', lastBackup: 'Dernière sauvegarde : {d}', never: 'jamais',
  importQ: 'Remplacer TOUTES les données actuelles par celles du fichier ?', imported: 'Données restaurées ✓', invalidFile: 'Fichier invalide',
  exported: 'Sauvegarde créée ✓', backupNag: 'Pense à faire une sauvegarde (dernière : {d}).', backupNow: 'Sauvegarder',
  reset: 'Effacer toutes les données', resetQ: 'Tout effacer ? Fais une sauvegarde avant. Action irréversible.', resetQ2: 'Vraiment sûr ?',
  storage: 'Stockage', persisted: 'Protégé (le navigateur ne le videra pas)', notPersisted: 'Non protégé : installe l’app et fais des sauvegardes',
  used: 'Utilisé : {n}', about: 'À propos', aboutText: '100 % hors-ligne. Aucun compte, aucun cloud, aucun suivi. Données stockées seulement sur cet appareil.',
  updateReady: 'Nouvelle version disponible', reload: 'Mettre à jour', offlineReady: 'Prêt hors-ligne ✓',
  install: "Installer l'app", installText: "Android (Chrome) : menu ⋮ → « Installer l'application ». iPhone (Safari) : bouton Partager → « Sur l'écran d'accueil ».",
};


const en = {
  photosPack: 'Product photos', photosPackText: 'Add your product photos from the nutritrack-photos.json file (they stay on this phone).', photosPackBtn: 'Import photos', photosAdded: '{n} photos added ✓',
  lock: 'App lock', lockOn: 'Open with Face ID / fingerprint', lockHint: 'Protect the app: Face ID, fingerprint or a 4-digit code every time it opens.', lockBioOk: 'Face ID / fingerprint on (backup code ready).', lockPinOnly: '4-digit code on (Face ID not available here).', lockSetupBio: 'First choose a 4-digit backup code, then your phone will ask for Face ID / fingerprint.', lockSetupNoBio: 'Face ID / fingerprint is not available here (the app must be installed from an https link). The 4-digit code will be used.', newPin: 'Code (4 digits)', newPin2: 'Confirm code', lockActivate: 'Turn on', pin4: 'The code must have 4 digits', pinMismatch: 'The two codes are different', lockEnabled: 'Face ID on ✓', lockPinOnlyToast: 'Code on ✓', lockOffQ: 'Turn off the lock?', unlock: 'Unlock', tapFaceId: 'Tap to use Face ID', usePin: 'Use code', useFaceId: 'Use Face ID', enterPin: 'Enter your code', wrongPin: 'Wrong code', bioFailed: 'Not recognised. Try again.',
  intro: 'Intro', introClassic: 'Classic', introPower: 'Power-up', introMedia: 'My video / GIF', introPick: 'Choose a video or GIF', introPreview: 'Preview intro', introNone: 'No file chosen', introTooBig: 'File too big (max 40 MB)', introHint: 'Tap the screen to skip the intro.',
  welcome: 'Welcome', welcomeBack: 'Welcome back', yourName: 'Your name', hiMorning: 'Good morning', hiEvening: 'Good evening', profile: 'Profile',
  tab_today: 'Today', tab_foods: 'Foods', tab_weight: 'Weight', tab_reports: 'Reports', tab_settings: 'Settings',
  today: 'Today', yesterday: 'Yesterday', tomorrow: 'Tomorrow',
  kcal: 'Calories', p: 'Protein', c: 'Carbs', f: 'Fat', water: 'Water',
  pS: 'P', cS: 'C', fS: 'F',
  consumed: 'Eaten', remaining: 'left', over: 'over', goal: 'Goal',
  leftG: '{n} g left',
  breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snacks',
  add: 'Add', save: 'Save', cancel: 'Cancel', delete: 'Delete', confirm: 'Confirm', close: 'Close',
  search: 'Search a food…', all: 'All', favorites: 'Favorites',
  emptyMeal: 'Nothing yet',
  whatAte: 'Eaten today', emptyDay: 'Nothing yet. Pick a food below 👇', addFood: 'Add a food', validate: 'Done ✓',
  afterMeal: 'After this meal: {k} kcal · {p} g protein left',
  afterOver: 'After this meal: {k} kcal over · {p} g protein left',
  addTo: 'Add to', enterQty: 'Enter the quantity', added: 'Added ✓', saved: 'Saved ✓', deleted: 'Deleted',
  formula: '({q} ÷ 100) × value per 100',
  formulaUnit: '{q} × value per unit',
  unitS: 'unit(s)', per100g: '100 g', per100ml: '100 ml', perUnit: '1 unit',
  copyMeal: 'Copy from another day', saveAsFav: 'Save as favorite meal', addFav: 'Add a favorite meal',
  clearMeal: 'Clear this meal', clearMealQ: 'Remove every food from this meal?',
  favMeals: 'Favorite meals', noFavMeals: 'No favorite meals yet.',
  favMealName: 'Favorite meal name', copyBtn: 'Copy {n} food(s)', sourceDay: 'Source day', sourceMeal: 'Source meal',
  nothingThere: 'Nothing in that meal on that day.',
  incompleteDay: 'Some label values (C/F) are missing: totals marked *.',
  estShort: 'estimate',
  custom: 'Other', waterLog: 'Water history', history: 'History', ml: 'ml', addWater: 'Add water',
  newFood: 'New food', editFood: 'Edit food', name: 'Name', brand: 'Brand (optional)',
  basis: 'Nutrition values per', category: 'Category', state: 'State', serving: 'Usual portion',
  estimate: 'Estimated values (not my label)', estimateHint: 'Generic values (USDA). Replace them with your product label if you have it.',
  labelPerServing: 'Label values are for 1 serving (auto-converted to /100)',
  kcalCheck: 'Careful: P×4 + C×4 + F×9 = {m} kcal, different from the calories entered.',
  unknownHint: 'Leave empty if unknown (never guess).',
  needName: 'Name is required', needKcalP: 'Calories and protein are required', needServing: 'Enter the serving (g/ml)',
  invalidNum: 'Invalid value', deleteFoodQ: 'Delete this food? History already logged stays the same.',
  noFoods: 'No food found.', fav: 'Favorite', photo: 'Product photo', takePhoto: 'Take / choose a photo',
  removePhoto: 'Remove photo', note: 'Note',
  cat_protein: 'Protein', cat_carbs: 'Carbs', cat_dairy: 'Dairy', cat_fruitveg: 'Fruit & veg',
  cat_snack: 'Snacks', cat_supplement: 'Supplements', cat_other: 'Other',
  st_raw: 'raw', st_cooked: 'cooked', st_canned_drained: 'canned, drained', st_canned_net: 'canned, net weight', st_ready: 'ready',
  addWeight: 'Log my weight', date: 'Date', current: 'Current', weekAvg: 'This week avg', lastWeekAvg: 'Last week avg',
  change: 'Change', target: 'Target', toGo: '{n} kg to go', progress: 'Progress', noWeights: 'No weigh-ins yet.',
  setTarget: 'Set your target weight in Settings.', start: 'Start', reached: 'Target reached 🎉', editWeight: 'Edit weigh-in',
  deleteWeightQ: 'Delete this weigh-in?', avg7: '7-day average', range: 'Range',
  week: 'Week', daysLogged: '{n}/7 days logged', avgKcal: 'Calories / day', avgP: 'Protein / day',
  avgC: 'Carbs / day', avgF: 'Fat / day', kcalDays: 'Calorie days OK', pDays: 'Protein days OK',
  weightChange: 'Weight change', avgWater: 'Water / day', summary: 'Summary',
  kcalRule: 'Calories OK = logged day between {lo} and {hi} kcal.',
  sumNoData: 'No meals logged this week.',
  sumKcal: 'Average {k} kcal/day ({d} vs goal).', sumP: 'Protein: {p} g/day on average, goal hit {n} day(s).',
  sumW: 'Weight: {w} kg vs last week.', sumWNone: 'Not enough weigh-ins to compare.',
  noData: '—',
  language: 'Language', targets: 'Daily targets', dailyKcal: 'Calories (kcal)', dailyP: 'Protein (g)', dailyC: 'Carbs (g)',
  dailyF: 'Fat (g)', dailyWater: 'Water (ml)', targetWeight: 'Target weight (kg)', macroSum: 'P×4 + C×4 + F×9 = {k} kcal',
  backup: 'Backup', exportBtn: 'Export (JSON)', importBtn: 'Restore a file', lastBackup: 'Last backup: {d}', never: 'never',
  importQ: 'Replace ALL current data with the file?', imported: 'Data restored ✓', invalidFile: 'Invalid file',
  exported: 'Backup created ✓', backupNag: 'Remember to back up (last: {d}).', backupNow: 'Back up',
  reset: 'Erase all data', resetQ: 'Erase everything? Back up first. This cannot be undone.', resetQ2: 'Really sure?',
  storage: 'Storage', persisted: 'Protected (the browser will not clear it)', notPersisted: 'Not protected: install the app and back up',
  used: 'Used: {n}', about: 'About', aboutText: '100% offline. No account, no cloud, no tracking. Data stays on this device only.',
  updateReady: 'New version available', reload: 'Update', offlineReady: 'Ready offline ✓',
  install: 'Install the app', installText: 'Android (Chrome): menu ⋮ → “Install app”. iPhone (Safari): Share → “Add to Home Screen”.',
};

const D = { fr, en };
let cur = 'fr';

export function setLang(l) {
  cur = D[l] ? l : 'fr';
  const el = document.documentElement;
  el.lang = cur;
  el.dir = 'ltr';
}
export const getLang = () => cur;
export const locale = () => ({ fr: 'fr-FR', en: 'en-GB' })[cur];

export function t(k, vars) {
  let s = D[cur][k] ?? fr[k] ?? k;
  if (vars) for (const x in vars) s = s.split('{' + x + '}').join(vars[x]);
  return s;
}

export const WEEKDAYS = {
  fr: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
};
export const weekdayShort = i => WEEKDAYS[cur][i];
