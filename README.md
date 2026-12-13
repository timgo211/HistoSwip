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

- **Navigation** : barre d'onglets en bas (Accueil, Carte, Régions). L'onglet Régions arrive à l'étape suivante.
- **Flux** : défilement vertical carte par carte. Un quiz doit être répondu avant de voir la suite.
- **XP** : +5 par carte terminée (récit lu ou quiz répondu), +10 de bonus par bonne réponse. Chaque carte ne rapporte qu'une fois.
- **Série** : jours consécutifs avec au moins une carte terminée.
- **Progression** : pourcentage par période et global. Tout est sauvegardé dans `localStorage` (XP, série, dernière carte vue).

## Onglet Carte

Carte de France en SVG, sans dépendance externe : elle fonctionne hors ligne après la première visite.

### Naviguer sur mobile

1. Touchez **Carte** dans la barre du bas. L'encart du haut affiche le chef de l'État à la date choisie.
2. Choisissez le pas du curseur : **Période** (7 grandes périodes), **Siècle** (du VIIIe siècle av. J.-C. au XXIe) ou **Règne** (chaque roi, empereur, régime ou président depuis Clovis).
3. Faites glisser le curseur ou utilisez **‹ ›** pour avancer d'un cran.
4. Touchez une zone : l'infobulle s'ouvre sous le curseur, avec le nom à la date, le souverain, le titulaire réel du fief (avant 1789) ou les préfets (après 1800), les dates clés et la source. Elle reste ouverte et se met à jour quand vous bougez le curseur. **×** la ferme. Aucune navigation n'a lieu depuis la carte.
5. Sous la carte : la légende et le tracé en vigueur (date clé et source). La position du curseur est enregistrée.

À tester en priorité : en mode Règne, Henri IV → Louis XIII → Louis XIV en touchant le Béarn ou la Lorraine ; le passage Louis XVI → Convention → Napoléon Ier (provinces puis départements, puis préfets) ; le mode avion après une première visite.

### Données (`data/map.json`, `data/map-geo.json`)

- `map-geo.json` : contours des 96 départements actuels (IGN Admin Express via france-geojson, Licence Ouverte), projetés en Lambert-93 et simplifiés. Ils sont stockés sous forme de **topologie** : chaque morceau de frontière (« arc ») n'existe qu'une fois et chaque département liste ses arcs. Régénération : `tools/build-map-geo.mjs`.
- `map.json` :
  - `snapshots` : les **tracés clés** (35 dates, de la Préhistoire aux 13 régions de 2016). Chacun attribue chaque département actuel à une zone (province, département historique, région…) avec un statut (domaine royal, grand fief, anglais, hors du royaume, occupé…). Le tracé affiché est le dernier dont la date `from` est passée.
  - `rulers` : chefs d'État datés ; `fiefs` : titulaires datés de chaque grand fief, date et texte de réunion à la Couronne ; `deptNames` : noms successifs des départements ; `prefects` : pour chaque région actuelle, premier préfet du département chef-lieu (1800) et premier préfet de région (1964, 1970 ou 2016), avec statut (`ok`, `deduit`, `partiel`, `vide`) ; `sources` : toutes les références.

**Tracés et infobulles sont indépendants.** Le dessin ne change qu'aux dates clés. Les infobulles et l'encart, eux, sont recalculés à chaque cran du curseur à partir des listes datées : passer d'Henri IV à Louis XIV garde le même tracé mais change le souverain, le titulaire du fief (Béarn, Lorraine, Savoie…) et les dates. Les frontières sont dessinées à partir des arcs : un arc est tracé s'il sépare deux zones, en gras s'il sépare deux pouvoirs différents. Une province dont le titulaire à la date est le roi est dessinée comme domaine royal.

Limites assumées : maille des départements actuels (les tracés sont approximatifs), territoire limité à la France métropolitaine actuelle (les conquêtes hors de ces limites ne sont pas dessinées), apanages royaux non détaillés, cases vides pour les préfets sans source fiable.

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
map.js                onglet Carte : curseur, tracés, infobulles
data/main.json        contenu historique et sources
data/map.json         carte : tracés clés, chefs d'État, fiefs, préfets, sources
data/map-geo.json     contours des départements (topologie simplifiée)
tools/                script de génération des contours
SOURCES.md            récapitulatif des sources par période
icons.js              pictogrammes vectoriels
manifest.webmanifest  manifeste PWA
sw.js                 service worker (hors ligne)
icons/                icônes de l'application
```
