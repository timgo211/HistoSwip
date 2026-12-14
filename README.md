# HistoSwip

L'Histoire de France, une carte à la fois. Application web mobile-first, installable sur Android (PWA), qui mêle récits courts et quiz sourcés, de la Préhistoire à la Ve République.

## Contenu

- **Accueil** : 15 périodes, 128 cartes (44 récits, 84 quiz), dans l'ordre chronologique.
- **Carte** : la France de la Préhistoire à aujourd'hui, avec souverains, fiefs et préfets en infobulles.
- **Régions** : 13 régions (10 cartes chacune), les 96 départements (6 à 16 cartes chacun) et 5 territoires d'outre-mer, soit 865 cartes, dont 447 quiz.
- **Batailles** (lots 1 à 3) : carte du monde des grandes batailles, avec 20 batailles, de Gergovie à Diên Biên Phu, racontées en 5 étapes et animées sur un schéma tactique.
- Au total, 993 cartes (hors batailles). Les cases sans source fiable restent vides ; la liste complète est dans [SOURCES.md](SOURCES.md#cases-vides-limites-assumées).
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

- **Navigation** : barre d'onglets en bas (Accueil, Carte, Régions, Batailles). Les quatre onglets partagent le même XP et la même série.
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
  - `rulers` : chefs d'État datés ; `fiefs` : titulaires datés de chaque grand fief, date et texte de réunion à la Couronne ; `deptNames` : noms successifs des départements ; `prefects` : pour chaque région actuelle, premier préfet du département chef-lieu (1800) et premier préfet de région (1964, 1970 ou 2016) et préfet de région en poste (`current`), avec statut (`ok`, `deduit`, `partiel`, `vide`) ; `sources` : toutes les références.

**Tracés et infobulles sont indépendants.** Le dessin ne change qu'aux dates clés. Les infobulles et l'encart, eux, sont recalculés à chaque cran du curseur à partir des listes datées : passer d'Henri IV à Louis XIV garde le même tracé mais change le souverain, le titulaire du fief (Béarn, Lorraine, Savoie…) et les dates. Les frontières sont dessinées à partir des arcs : un arc est tracé s'il sépare deux zones, en gras s'il sépare deux pouvoirs différents. Une province dont le titulaire à la date est le roi est dessinée comme domaine royal.

Limites assumées : maille des départements actuels (les tracés sont approximatifs), territoire limité à la France métropolitaine actuelle (les conquêtes hors de ces limites ne sont pas dessinées), apanages royaux non détaillés, cases vides pour les préfets sans source fiable. Chaque infobulle donne le premier préfet du chef-lieu (1800), le premier préfet de région et le préfet de région en poste.

## Onglet Régions

Histoire des 13 régions métropolitaines et de leurs départements, plus un groupe Outre-mer à part.

### Naviguer dans l'onglet Régions

1. Touchez **Régions** dans la barre du bas : la liste des 13 régions s'affiche (chef-lieu, nombre de départements, pourcentage parcouru), puis le groupe **Outre-mer**. Une case hachurée « À venir » n'a pas encore de cartes.
2. Touchez une région : **Vue d'ensemble régionale** lance la série de la région ; la liste dessous donne ses départements, chacun avec sa propre série.
3. Le flux est celui de l'accueil : récits et quiz alternés, un quiz à répondre pour continuer, source sous chaque carte. **×** ramène à la région.
4. En fin de série, le bilan affiche la progression de la série et de la région entière ; **Continuer** enchaîne sur le département suivant non terminé.
5. La flèche **‹** revient à la liste des régions. En rouvrant l'onglet, vous retrouvez la dernière région ouverte.
6. Le groupe **Outre-mer** (Guadeloupe, Martinique, Guyane, La Réunion, Mayotte) affiche le statut et le chef-lieu (Insee) de chaque territoire ; **Commencer** lance sa série.

XP et série sont ceux de toute l'app (+5 par carte, +10 par bonne réponse, une seule fois par carte). La progression est enregistrée carte par carte dans `localStorage` : chaque région et chaque département gardent leur pourcentage après fermeture de l'app.

### Données (`data/regions.json`)

- Généré par `node tools/build-regions.mjs` à partir de `tools/regions/` : `urls.txt` (URL vérifiées, `clé|titre|slug Wikipédia`) et un fichier par lot (`lot1.mjs` pour les régions, puis un par lot de départements). Le script refuse un identifiant en double, une réponse hors limites ou une source absente, et régénère la section « Onglet Régions » de `SOURCES.md`.
- Structure : `groups` (métropole, outre-mer), `sources`, `regions[]` avec `id`, `name`, `chefLieu`, `icon`, `cards` (vue d'ensemble) et `depts[]` (`code`, `name`, `cards`). Les territoires d'outre-mer ont en plus `code` et `status`, et pas de départements. Les cartes ont le même format que `data/main.json`.

## Onglet Batailles (lots 1 à 3)

Les grandes batailles de l'histoire de France, sur une carte du monde. Lot 1 : 3 batailles pilotes (Alésia, Bouvines, Austerlitz). Lot 2 : Azincourt, Marignan, Rocroi, Fontenoy, Valmy, Trafalgar, Waterloo, Verdun, la Somme, le Débarquement de Normandie. Lot 3 : Gergovie, Castillon, Denain, Iéna, Solférino, Bir Hakeim, Diên Biên Phu. Soit 20 batailles, sur les 6 époques et les types En France, En Europe, Hors Europe, Navale et Coloniale.

### Naviguer dans l'onglet Batailles

1. Touchez **Batailles** dans la barre du bas. La carte s'ouvre sur l'Europe ; les boutons **France / Europe / Monde** recadrent la carte. Glissez pour la déplacer, pincez (ou molette) pour zoomer.
2. **Filtres** : époque, type, résultat. Les choix d'un même groupe s'additionnent (Antiquité *ou* Moyen Âge), les groupes se combinent (Antiquité *et* Défaite). Le nombre de batailles concernées est affiché sur chaque filtre.
3. **Carte / Liste** : la liste donne les batailles dans l'ordre chronologique, avec une vignette du schéma final et le pourcentage d'étapes lues.
4. Touchez un marqueur : la carte zoome sur le lieu, puis la fiche s'ouvre. Si plusieurs marqueurs se touchent (nord de la France en vue Europe ou Monde), le premier toucher zoome sur le groupe ; touchez ensuite le marqueur voulu. Chaque nom se place à droite, à gauche, au-dessus ou au-dessous de son marqueur selon la place libre ; sinon il est masqué et réapparaît en zoomant. La vue Europe descend jusqu'à la Libye (Bir Hakeim) ; Diên Biên Phu est en vue Monde.
5. **Fiche** : nom, date, lieu, camps (bleu pour le camp qui incarnera la France, gaulois puis français selon les époques, rouge pour l'adversaire), résultat (du point de vue de ce même camp), puis le schéma tactique et le récit. **‹ ›**, les points ou un glissement horizontal sur le schéma ou le texte font passer d'une étape à l'autre. **▶ Lecture automatique** enchaîne les étapes toutes les 8 secondes et s'arrête au premier geste. Sous le récit : tracé et sources du schéma, résumé, date et lieu, camps, effectifs, points incertains non cartographiés, sources.
6. **Lien croisé** : sur la fiche, le bouton 📍 ouvre la région et le département concernés dans l'onglet Régions. Dans l'onglet Régions, une région qui contient une bataille affiche « ⚔️ Bataille associée : … », qui ouvre la fiche ; la flèche retour ramène à la région.

XP : +5 par étape lue, une seule fois par étape (25 XP par bataille), sur le même compteur que le reste de l'app. La série compte aussi.

UX choisie pour le récit : au clic, parce que chaque étape demande de lire 2-3 phrases et de regarder le schéma ; la lecture automatique reste disponible en option.

### Les trois niveaux d'animation

- **A, ambiance** : marqueurs qui pulsent, apparition en fondu du nom, de la date et des camps, teinte d'époque (vignette, en-tête, filtres).
- **B, récit** : 5 étapes (contexte, déroulement, issue, conséquences), 2-3 phrases et une source chacune.
- **C, tactique** : carte locale schématique (rivières, collines, bois, villages, forts, routes, mer et côtes, lignes de front) ; à chaque étape, les troupes glissent vers leur nouvelle position et les flèches de mouvement se dessinent. Les unités vaincues, prises ou en fuite passent en pointillés. La mention « Reconstitution schématique à but pédagogique — les tracés ne sont pas à l'échelle et peuvent varier selon les sources. » est affichée sous chaque schéma.

Technique : SVG et CSS uniquement (transform, opacity, stroke-dashoffset), aucune bibliothèque ni CDN. Avec **prefers-reduced-motion**, les marqueurs ne pulsent plus et chaque étape s'affiche directement dans son état final.

### Données (`data/batailles.json`, `data/batailles-geo.json`)

- `batailles-geo.json` : fond de carte du monde (Natural Earth 1:50m, domaine public), projection de Miller, simplifié (96 Ko). Régénération : `tools/build-batailles-geo.mjs` (voir l'en-tête du script).
- `batailles.json` s'édite directement :
  - `epoques`, `types`, `results` : valeurs des filtres ; `sources` : toutes les références (`label`, `url`, `kind`) ;
  - `battles[]` : `id`, `name`, `short`, `year`, `month` (départage deux batailles de la même année dans la liste ; sans mois, la bataille passe en dernier dans son année), `date`, `epoque`, `types[]`, `result`, `place` (`lat`, `lon`, `dept`, `region` pour le lien croisé), `sides[]` (`color` : `blue` ou `red`), `summary`, `strength`, `steps[]` (`kind`, `title`, `text`, `sources[]`, `phase`), `tactical`, `uncertain[]`, `sources[]`, `notConsulted[]` ;
  - `tactical` : `basis` (d'où vient le tracé), `terrain[]` (`river`, `hill`, `wood`, `water`, `sea`, `land`, `road`, `front`, `line`, `town`, `fort`, `bridge`, `plain` ; `from` / `to` limitent un élément à certaines phases, par exemple les lignes de front successives), `units[]` (`inf`, `cav`, `art` pour l'artillerie, `ship` pour un navire ou une flotte, `camp`), `phases[]` avec `pos` (`id: [x, y]` ou `[x, y, "out"]`, dans une boîte de 100 × 70) et `arrows[]` (`side`, `pts`, `kind` : `move`, `retreat` ou `fire` pour un tir).
- `SOURCES.md` (section Batailles et ligne du tableau) se régénère avec `node tools/build-batailles-sources.mjs`.
- Une unité absente d'une phase est masquée. Les identifiants d'étape (`bat:<id>:<n>`) servent à la progression : ne pas les renommer.

## Installer en local

Prérequis : Python 3, ou tout autre serveur de fichiers statiques. Node.js n'est utile que pour régénérer les données.

```sh
git clone https://github.com/timgo211/HistoSwip.git
cd HistoSwip
python3 -m http.server 8000
```

Ouvrez ensuite http://localhost:8000. Pour voir l'affichage téléphone, passez en mode « appareil mobile » dans les outils de développement. Les données sont chargées depuis `data/*.json` : il faut donc un serveur web, car ouvrir `index.html` directement ne fonctionne pas.

Pour régénérer l'onglet Régions après avoir modifié un lot dans `tools/regions/` :

```sh
node tools/build-regions.mjs
```

Après toute modification d'un fichier de l'app, augmentez le numéro de cache dans `sw.js` (`histoswip-vN`). Sinon, les appareils déjà installés garderont l'ancienne version hors ligne.

## Publier sur GitHub Pages

1. Sur GitHub, ouvrez **Settings → Pages**.
2. Choisissez **Deploy from a branch**, la branche `main` et le dossier `/ (root)`, puis enregistrez.
3. Une à deux minutes plus tard, l'app est en ligne à l'adresse https://timgo211.github.io/HistoSwip/. Chaque fusion sur `main` republie le site.

Aucune étape de compilation n'est nécessaire : le dépôt est servi tel quel.

## Installer sur Android (PWA)

1. Sur le téléphone, ouvrez https://timgo211.github.io/HistoSwip/ dans **Chrome**.
2. Touchez **Installer l'application** dans la bannière, ou le menu **⋮** puis **Installer l'application** (ou **Ajouter à l'écran d'accueil**).
3. L'icône HistoSwip apparaît sur l'écran d'accueil. L'app s'ouvre en plein écran, sans barre d'adresse.
4. Après la première ouverture en ligne, les trois onglets fonctionnent hors ligne : contenu, carte, régions et sources sont mis en cache par le service worker.

La progression (XP, série, cartes terminées, dernière région ouverte) est stockée sur l'appareil, dans `localStorage`. Désinstaller l'app ou effacer les données du site la remet à zéro.

## Tester

Les tests de bout en bout utilisent Playwright, avec un Pixel 7 émulé. Ils vérifient :
- les quatre onglets ;
- un compteur d'XP et une série uniques ;
- la progression conservée après fermeture et réouverture ;
- le fonctionnement hors ligne des trois onglets ;
- l'absence d'erreur d'installabilité PWA dans Chrome.

Le serveur local doit tourner (voir plus haut). Ensuite :

```sh
npm install playwright   # une fois
node tests/qa.js         # ou HISTOSWIP_URL=http://localhost:8765/ node tests/qa.js
node tests/batailles.js  # onglet Batailles : données, carte, fiche, animations, filtres, lien Régions, hors ligne, mouvement réduit
```

## Structure

```
index.html            écrans : accueil, flux, fin de session, sources, onglets
styles.css            styles (palette crème, accent ambre)
app.js                logique : chargement, flux, XP, série, progression, sauvegarde
map.js                onglet Carte : curseur, tracés, infobulles
regions.js            onglet Régions : liste, région, départements
batailles.js          onglet Batailles : carte du monde, filtres, liste, fiche, animations
batailles.css         styles de l'onglet Batailles
data/main.json        contenu historique et sources
data/map.json         carte : tracés clés, chefs d'État, fiefs, préfets, sources
data/map-geo.json     contours des départements (topologie simplifiée)
data/regions.json     onglet Régions : régions, départements, cartes, sources
data/batailles.json   onglet Batailles : batailles, récits, schémas tactiques, sources
data/batailles-geo.json  fond de carte du monde (Natural Earth, simplifié)
tools/                générateurs : contours, regions.json (+ lots dans tools/regions/)
tests/qa.js           test de bout en bout (Playwright)
tests/batailles.js    tests de l'onglet Batailles (Playwright)
SOURCES.md            récapitulatif des sources par période, carte et région
icons.js              pictogrammes vectoriels
manifest.webmanifest  manifeste PWA
sw.js                 service worker (hors ligne)
icons/                icônes de l'application
```
