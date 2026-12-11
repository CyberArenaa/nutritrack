# NutriTrack: suivi nutrition 100 % hors-ligne

Une PWA (application web installable) sans compte, sans cloud, sans API. Toutes les données (aliments, photos,
repas, poids, eau, réglages) sont stockées dans **IndexedDB**, sur ton téléphone uniquement.

## Ce qu'il y a dedans
- **Aujourd'hui** : anneau des calories (1900 kcal), barres protéines (170 g), glucides, lipides, eau (+250 / +500 / autre),
  4 repas. Après chaque repas, il affiche ce qui reste en kcal et en protéines. Le menu ⋯ d'un repas permet de copier
  depuis un autre jour, d'enregistrer le repas comme favori, d'ajouter un repas favori ou de vider le repas.
- **Aliments** : ta base perso avec recherche, favoris ★, photo du produit (appareil photo ou galerie), état
  cru / cuit / conserve égouttée / conserve poids net / prêt, et une catégorie. Valeurs pour 100 g, pour 100 ml ou par unité.
  Si ton étiquette donne les valeurs « par portion », coche la case : l'app convertit en /100.
  Elle t'avertit aussi si kcal ≠ P×4 + G×4 + L×9.
- **Photos** : prends en photo tes produits dans l'app (appareil photo ou galerie). Les photos restent
  sur ton téléphone. Sans photo, l'aliment affiche l'icône de sa catégorie.
- **Calcul** : valeur = (quantité ÷ 100) × valeur pour 100. Les valeurs inconnues restent vides (« ? »), jamais
  inventées : les totaux qui en dépendent sont marqués `*`.
- **Estimations** : les aliments de départ sans étiquette fournie sont marqués « estimation ». Remplace-les par tes étiquettes.
  Exacts dès le départ : Whey Scitec, lait écrémé, Zott Protein Drink Plus, barre protéinée, créatine. Le repas favori
  « Ftour dyali » est déjà prêt (banane 100 g, avoine 40 g, lait 200 ml, whey 30 g).
- **Historique figé** : chaque entrée garde une copie des valeurs au moment de l'ajout. Modifier un aliment plus tard ne
  change donc pas les jours passés.
- **Poids** : pesées avec date, moyenne de la semaine, comparaison avec la semaine passée, courbe avec moyenne sur 7 jours,
  progression vers l'objectif (à définir dans Réglages).
- **Rapports** : semaine du lundi au dimanche. Moyennes kcal / P / G / L / eau, jours où l'objectif calories est atteint
  (entre −10 % et +5 %, soit 1710 à 1995 kcal), jours où l'objectif protéines est atteint, variation du poids, graphiques
  et tableau. Un tap sur un jour l'ouvre.
- **Réglages** : langue Français / English, objectifs, **Sauvegarde (export JSON)** et **Restauration**, effacement.

## ⚠️ Pour l'installer sur le téléphone, il faut une adresse HTTPS (une seule fois)
Android et iPhone n'installent une PWA hors-ligne que si elle est ouverte depuis une adresse `https://`.
Une fois installée, elle marche **en mode avion** pour toujours.
Hébergement gratuit possible : GitHub Pages ou Netlify Drop (glisser le dossier sur https://app.netlify.com/drop).
Tes données ne vont jamais sur ce serveur : il sert seulement les fichiers de l'app.

### Android (Chrome)
1. Ouvre l'adresse https de l'app dans **Chrome**.
2. Menu ⋮ → **Installer l'application** (ou « Ajouter à l'écran d'accueil »).
3. Ouvre-la une fois avec internet (le message « Prêt hors-ligne ✓ » apparaît). Ensuite le mode avion fonctionne.

### iPhone (Safari obligatoire)
1. Ouvre l'adresse dans **Safari**.
2. Bouton **Partager** (carré avec une flèche) → **Sur l'écran d'accueil** → Ajouter.
3. Lance l'app depuis l'icône une fois avec internet. Ensuite elle marche hors-ligne.

### Bonnes habitudes
- Fais **Réglages → Exporter** chaque semaine (l'app te le rappelle). Garde le fichier dans Fichiers / Drive / WhatsApp à toi-même.
- Pour changer de téléphone : installe l'app sur le nouveau, puis **Restaurer un fichier**.
- Sur iPhone, utilise toujours l'icône installée : Safari et l'app installée n'ont pas les mêmes données.

## Développement
- Tester en local : `python -m http.server 8811` dans ce dossier, puis http://localhost:8811
- Tests de calcul : `node tests/calc.test.mjs`
- Après une modification des fichiers, augmente `VERSION` dans `sw.js` : l'app propose alors « Mettre à jour ».
