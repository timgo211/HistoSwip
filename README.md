# HistoSwip

L'Histoire de France, une carte à la fois. Application web mobile-first, installable sur Android (PWA), qui mêle récits courts et quiz sourcés, de la Préhistoire à la Ve République.

## Contenu

- 15 périodes, 128 cartes (44 récits, 84 quiz), dans l'ordre chronologique. Plus de la moitié des quiz portent sur le Moyen Âge et l'Ancien Régime.
- Chaque carte cite sa source, avec un lien : articles de Wikipédia en français et textes officiels (Conseil constitutionnel). La page « Sources » de l'app et [SOURCES.md](SOURCES.md) les regroupent par période.

### Format des données (`data/main.json`)

```jsonc
{
  "sources": { "bouvines": { "label": "« Bataille de Bouvines », Wikipédia (fr)", "url": "https://…" } },
  "chapters": [
    { "id": "capetiens", "title": "…", "period": "987 – 1328", "icon": "tower", "cards": [
      { "type": "recit", "id": "cap-2", "icon": "sword", "date": "1214", "title": "…", "text": "…", "source": "bouvines" },
      { "type": "quiz", "id": "cap-q2", "icon": "sword", "question": "…", "choices": ["…", "…", "…", "…"],
        "answer": 2, "explanation": "…", "source": "bouvines" }
    ] }
  ]
}
```

`answer` est l'index (à partir de 0) de la bonne réponse. Les `id` doivent rester uniques et stables : la progression est enregistrée par `id`. Les icônes disponibles sont dans `icons.js`.

## Fonctionnement

- **Navigation** : barre d'onglets en bas (Accueil, Carte, Régions). Carte et Régions arrivent aux prochaines étapes.
- **Flux** : défilement vertical carte par carte. Un quiz doit être répondu avant de voir la suite.
- **XP** : +5 par carte terminée (récit lu ou quiz répondu), +10 de bonus par bonne réponse. Chaque carte ne rapporte qu'une fois.
- **Série** : jours consécutifs avec au moins une carte terminée.
- **Progression** : pourcentage par période et global. Tout est sauvegardé dans `localStorage` (XP, série, dernière carte vue).

## Tester

Dans un navigateur, depuis le dossier du projet :

```sh
python3 -m http.server 8000
```

puis ouvrez http://localhost:8000 (en mode « appareil mobile » dans les outils de développement pour l'affichage téléphone). Le contenu étant chargé depuis `data/main.json`, l'app doit être servie par un serveur web : ouvrir `index.html` directement ne fonctionne plus.

## Installer sur Android

L'installation d'une PWA demande une adresse en HTTPS. Le plus simple : activer GitHub Pages sur ce dépôt (Settings → Pages → branche `main`, dossier `/`), puis ouvrir l'adresse dans Chrome sur le téléphone et choisir « Installer l'application » (ou menu ⋮ → « Ajouter à l'écran d'accueil »). Après la première visite, l'application fonctionne hors ligne.

## Structure

```
index.html            écrans : accueil, flux, fin de session, sources, onglets
styles.css            styles (palette crème, accent ambre)
app.js                logique : chargement, flux, XP, série, progression, sauvegarde
data/main.json        contenu historique et sources
SOURCES.md            récapitulatif des sources par période
icons.js              pictogrammes vectoriels
manifest.webmanifest  manifeste PWA
sw.js                 service worker (hors ligne)
icons/                icônes de l'application
```
