# HistoSwip

L'Histoire de France, une carte à la fois. Application web mobile-first, installable sur Android (PWA), qui mêle récits courts et quiz sourcés, de la Préhistoire à la Ve République.

## Contenu

- 14 périodes, 70 cartes (42 récits, 28 quiz), dans l'ordre chronologique.
- Chaque carte cite sa source, avec un lien : articles de Wikipédia en français et textes officiels (Conseil constitutionnel). La page « Sources » les regroupe par période.
- Les données sont dans `data.js` : pour ajouter une carte, copiez un objet existant dans le chapitre voulu.

## Fonctionnement

- **Flux** : défilement vertical carte par carte. Un quiz doit être répondu avant de voir la suite.
- **XP** : +5 par carte terminée (récit lu ou quiz répondu), +10 de bonus par bonne réponse. Chaque carte ne rapporte qu'une fois.
- **Série** : jours consécutifs avec au moins une carte terminée.
- **Progression** : pourcentage par période et global. Tout est sauvegardé dans `localStorage` (XP, série, dernière carte vue).

## Tester

Dans un navigateur, depuis le dossier du projet :

```sh
python3 -m http.server 8000
```

puis ouvrez http://localhost:8000 (en mode « appareil mobile » dans les outils de développement pour l'affichage téléphone). Ouvrir `index.html` directement fonctionne aussi, sans le mode hors ligne.

## Installer sur Android

L'installation d'une PWA demande une adresse en HTTPS. Le plus simple : activer GitHub Pages sur ce dépôt (Settings → Pages → branche `main`, dossier `/`), puis ouvrir l'adresse dans Chrome sur le téléphone et choisir « Installer l'application » (ou menu ⋮ → « Ajouter à l'écran d'accueil »). Après la première visite, l'application fonctionne hors ligne.

## Structure

```
index.html            écrans : accueil, flux, fin de session, sources
styles.css            styles (palette crème, accent ambre)
app.js                logique : flux, XP, série, progression, sauvegarde
data.js               contenu historique et sources
icons.js              pictogrammes vectoriels
manifest.webmanifest  manifeste PWA
sw.js                 service worker (hors ligne)
icons/                icônes de l'application
```
