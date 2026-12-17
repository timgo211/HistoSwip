# HistoSwip

L'Histoire de France, une carte à la fois. Application web mobile-first, installable sur Android (PWA), qui mêle récits courts et quiz sourcés, de la Préhistoire à la Ve République.

## Contenu

- **Accueil** : 15 périodes, 128 cartes (44 récits, 84 quiz), dans l'ordre chronologique.
- **Carte** : la France de la Préhistoire à aujourd'hui, avec souverains, fiefs et préfets en infobulles.
- **Régions** : 13 régions (10 cartes chacune), les 96 départements (6 à 16 cartes chacun) et 5 territoires d'outre-mer, soit 865 cartes, dont 447 quiz.
- **Mode sombre** (clair, sombre ou auto) et **mode audio** (lecture à voix haute de chaque carte) : voir plus bas.
- **Batailles** (lots 1 à 3, puis V5 et V5-suite) : carte du monde des grandes batailles, avec 28 batailles, de Gergovie à Diên Biên Phu, racontées en 5 étapes et animées sur un schéma tactique.
- **Frise** : 147 grands repères de toute l'app sur une seule ligne du temps, de la Préhistoire à 2022. Chaque repère ouvre sa fiche dans l'onglet d'origine.
- **Lieux de mémoire** : 34 lieux, de Lascaux au mémorial de Montluc, au fort Delgrès et à l'habitation Clément, avec photo, récit sourcé, audio et liens vers Régions, Batailles et Personnages ; plus 32 fiches courtes (lots V7-suite et V7-ter) pour des bâtiments cités dans les cartes.
- **Défi** et **Au hasard** (depuis l'Accueil) : 10 questions chronométrées, ou un flux sans fin tiré dans les 1 093 cartes et fiches de l'app (voir plus bas).
- Au total, 993 cartes (hors batailles). Les cases sans source fiable restent vides ; la liste complète est dans [SOURCES.md](SOURCES.md#cases-vides-limites-assumées).
- Chaque carte cite sa source, avec un lien : encyclopédie Larousse, sites institutionnels (Assemblée nationale, Conseil constitutionnel, Unesco, Fondation Charles de Gaulle, info.gouv.fr), textes antiques (Wikisource) et articles de Wikipédia en français. Depuis la V3.1, 55 des 128 cartes de l'Accueil citent une source académique ou institutionnelle ; les autres restent sur Wikipédia, faute de source accessible qui couvre toute la carte. Depuis la V3.1b, la même règle s'applique aux fiches Personnages (décisions dans `tools/sources/personnages-lieux-v31b.mjs`). La page « Sources » de l'app et [SOURCES.md](SOURCES.md) les regroupent par période, avec le bilan carte par carte.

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

- **Navigation** : barre d'onglets en bas (Accueil, Carte, Régions, Batailles, Frise). Tous les onglets partagent le même XP et la même série.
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

- Généré par `node tools/build-regions.mjs` à partir de `tools/regions/` : `urls.txt` (URL vérifiées, `clé|titre|slug Wikipédia`) et un fichier par lot (`lot1.mjs` pour les régions, puis un par lot de départements). Le script refuse un identifiant en double, une réponse hors limites ou une source absente, et régénère la section « Onglet Régions » de `SOURCES.md`. Depuis la V3.1c, il applique aussi `tools/sources/regions-v31c.mjs` (sources académiques des cartes ciblées : chaque carte ciblée doit avoir une décision, remplacée avec passage cité ou conservée avec raison) et écrit le « Bilan du lot V3.1c ».
- Structure : `groups` (métropole, outre-mer), `sources`, `regions[]` avec `id`, `name`, `chefLieu`, `icon`, `cards` (vue d'ensemble) et `depts[]` (`code`, `name`, `cards`). Les territoires d'outre-mer ont en plus `code` et `status`, et pas de départements. Les cartes ont le même format que `data/main.json`.

## Onglet Batailles (lots 1 à 3)

Les grandes batailles de l'histoire de France, sur une carte du monde. Lot 1 : 3 batailles pilotes (Alésia, Bouvines, Austerlitz). Lot 2 : Azincourt, Marignan, Rocroi, Fontenoy, Valmy, Trafalgar, Waterloo, Verdun, la Somme, le Débarquement de Normandie. Lot 3 : Gergovie, Castillon, Denain, Iéna, Solférino, Bir Hakeim, Diên Biên Phu. Lot V5 : Crécy, Anthon, Agnadel, Héliopolis. Lot V5-suite : Ivry, Chesapeake, Isly, Sedan. Soit 28 batailles, sur les 6 époques et les types En France, En Europe, Hors Europe, Navale et Coloniale.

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

## Onglet Frise

La ligne du temps de toute l'app : 227 événements (147 au lot 2, plus les 31 fiches Personnages du lot 3 ; lot V5 : 4 batailles, 3 personnages et le mémorial de Montluc ; lot V5-suite : 4 batailles, 4 personnages, le fort Delgrès et l'habitation Clément ; lot V7-quater : les 31 autres fiches Lieux, si bien que les 34 lieux complets y sont tous, filtre « Lieux » compris), de la grotte Chauvet (il y a environ 36 000 ans) aux feux de 2022. La frise ne contient **aucun contenu historique propre** : chaque événement est un point de navigation vers une fiche existante (carte de l'accueil, carte ou département de l'onglet Régions, bataille, tracé de l'onglet Carte), dont il reprend le titre, une à deux phrases et la source. Les personnages y figurent à la date de leur fait marquant : titre « Nom (dates) », contexte = résumé de la fiche.

### Naviguer dans la frise

1. Touchez **Frise** (5e onglet). La vue **Liste** affiche les événements du plus ancien (en haut) au plus récent (en bas), sur une ligne verticale, par blocs d'époque (Préhistoire, Antiquité, Moyen Âge, Ancien Régime, Révolution-Empire, XIXe, XXe-XXIe) : en-tête collant et couleur propre à chaque époque.
2. Chaque carte-résumé donne la date, le titre, une mini-icône, deux lignes de contexte et les onglets où la fiche existe (badges). Le bouton **🔊 Écouter** lit le titre, la date et le contexte (jamais la source).
3. Touchez un événement : sa fiche s'ouvre dans son onglet (la carte exacte dans le flux de l'accueil ou des Régions, la fiche de la bataille, ou la Carte de France à l'année du tracé). Si l'événement existe dans plusieurs onglets (▾), un sélecteur s'ouvre sous la carte : « Voir dans Batailles », « Voir dans Accueil », « Voir dans Régions · Meuse (55) »…
4. **← Frise**, en haut de la fiche, ramène à la frise, au même endroit et sur le même événement. L'onglet Frise reste allumé tant que vous êtes dans une fiche ouverte depuis la frise ; toucher un autre onglet quitte ce mode.
5. **Vue compacte** : une vraie frise horizontale, avec les époques en bandes de couleur. Glissez pour la parcourir ; **− / +** ou un pincement à deux doigts zooment (4 niveaux). Les étiquettes alternent sur quatre rangées et ne se chevauchent jamais. Touchez un point : son détail (contexte, 🔊 Écouter, boutons « Voir dans… ») s'affiche sous la frise.

### Filtres

En haut de la frise, un champ de recherche puis trois rangées compactes, combinables :
- **Recherche** (lot V6-suite) : un mot ou un bout de mot cherché dans le titre et le contexte de chaque événement, sans tenir compte des accents ni des majuscules (« revolution » trouve « Révolution »), comme la recherche des Lieux. Le filtrage suit la frappe (environ 15 ms, 60 ms avec le processeur bridé ×4, mesuré par `tests/frise.js`). Échap vide le champ ;
- **Époque** (7 boutons) et **Onglet source** (Accueil, Carte, Régions, Batailles, Personnages) : les choix d'un même groupe s'additionnent (XIXe *ou* XXe), les groupes se combinent (XXe *et* Batailles) ;
- **Région** (menu, métropole puis outre-mer) : seuls les événements liés à cette région restent ;
- **Réinitialiser** (avec le nombre de filtres actifs, recherche comprise) remet tout.

### Aller à une époque

Sous le compteur, une rangée **Aller à** propose les 7 époques (lot V6-suite). Ce n'est pas un filtre : la frise reste entière et défile jusqu'au début de l'époque choisie. Dans la vue Liste, le bloc de l'époque vient en haut de l'écran et son titre reçoit le focus (un lecteur d'écran reprend la lecture à cet endroit) ; dans la vue compacte, la frise horizontale glisse jusqu'au premier événement de l'époque, qui reçoit le focus. Une époque absente de la liste filtrée (après une recherche, par exemple) est désactivée. Les boutons sont regroupés dans un repère de navigation « Aller à une époque ».

Les filtres, la recherche et la vue choisie sont gardés **pendant la session** (`sessionStorage["histoswip:frise"]`) : on les retrouve en revenant d'une fiche ou d'un autre onglet, mais la frise repart complète à la réouverture de l'app. Ce choix évite de retrouver, des jours plus tard, une frise filtrée sans comprendre pourquoi des événements manquent.

### Accessibilité et performances

- Clavier : Tab parcourt la recherche, les filtres, les boutons « Aller à » puis les événements, Entrée ouvre la fiche (ou le sélecteur). Chaque événement a un `aria-label` du type « Bataille d'Austerlitz, 2 décembre 1805, victoire française. Révolution-Empire. Ouvrir dans Batailles. » ; listes ordonnées par époque, groupes et statut ARIA (nombre d'événements affichés).
- `prefers-reduced-motion` : aucune animation ni transition, défilement instantané.
- Mode sombre : uniquement les variables de `theme.css` ; une 7e teinte d'époque (`--color-era-prehistoire`) a été ajoutée dans les deux thèmes. Les contrastes de la frise sont audités par `tests/theme-audio.js`.
- 300 événements au plus (plafond relevé de 150 à 200 au lot 3, puis de 200 à 300 au lot V6), en HTML et CSS simples (SVG pour l'axe de la vue compacte), sans bibliothèque.
- **Rendu à la demande (lot V6)** : dans la vue Liste, chaque événement est d'abord une carte « légère » (même bouton, même nom accessible, mêmes titre, date, contexte et badges, donc même hauteur). L'icône, le bouton 🔊 Écouter et le sélecteur d'onglets ne sont ajoutés que lorsque la carte approche de l'écran (à moins de 1 000 px, `IntersectionObserver`), et retirés quand elle s'en éloigne, sauf si elle a le focus, un sélecteur ouvert ou une lecture en cours. Les 12 premières cartes, et toute liste filtrée de 60 événements au plus, sont complètes d'emblée. En plus, une carte hors écran n'est toujours pas rendue (`content-visibility: auto`, comme avant). Le défilement, la position de retour « ← Frise », la recherche dans la page (Ctrl+F trouve titres, dates et contextes) et l'ordre de tabulation sont inchangés : une carte qui reçoit le focus est complétée aussitôt, avec ses voisines.
- Mesures à 300 événements (CPU bridé ×6, sans interface) : voir AUDIT.md, section « V6 ».

### Barre à 5 onglets

Cinq onglets tiennent sur un téléphone : à 320 px de large, chaque bouton fait 64 px, au-dessus du minimum tactile de 44 px, et tous les libellés restent entiers. Sous 380 px, icônes et libellés sont légèrement réduits (`frise.css`). La barre est plafonnée à 5 onglets (décision du lot 3) : les nouvelles sections (Personnages, puis Lieux de mémoire) s'ouvrent depuis les tuiles **Explorer** de l'Accueil (voir « Personnages »).

### Données (`data/frise.json`)

- Généré par `node tools/build-frise.mjs` à partir de `tools/frise/selection.mjs` (une ligne par événement : identifiant, date de tri, date affichée, fiches liées, titre court facultatif ; puis la liste des événements écartés et leur raison). Le script lit titre, contexte, source et icône dans les fiches, refuse une fiche introuvable, un titre de plus de 60 caractères, un identifiant en double ou un total hors de 100-300 (plafond du lot V6 : une contrainte de génération, pas un objectif à remplir), et régénère la section « Onglet Frise » de `SOURCES.md`. Ne modifiez pas `frise.json` à la main.
- Structure : `epoques[]` (`id`, `label`, `from`, `to`), `onglets[]`, `regions[]` (celles qui ont au moins un événement), `evenements[]` :

```jsonc
{
  "id": "verdun",
  "date": { "annee": 1916, "mois": 2, "jour": 21, "precision": "jour" },  // precision : jour, mois, annee, environ, periode
  "date_affichage": "21 février – décembre 1916",
  "titre": "Bataille de Verdun",                                           // ≤ 60 caractères
  "epoque": "xxe",
  "onglet_source": ["batailles", "accueil", "regions"],
  "lien_fiche": ["bataille-verdun", "accueil-gg-1", "regions-dept-55"],     // un lien par onglet, dans le même ordre
  "region": "ges", "region_nom": "Grand Est", "departement": "Meuse (55)",
  "contexte": "De février à décembre 1916, Français et Allemands s'affrontent autour de Verdun.",
  "source": { "fiche": "batailles:verdun", "cle": "…", "label": "…", "url": "https://…" },
  "icone": "sword",
  "resultat": "issue indécise"                                             // batailles seulement
}
```

- Formes de `lien_fiche` : `accueil-<id de carte>`, `regions-<id de carte>`, `regions-dept-<code>` (série du département, à son début), `bataille-<id>`, `carte-<année du tracé>` (Carte de France à cette année, en mode Règne, ou Période avant Clovis), `personnage-<id>` (fiche Personnage). Les événements `pe-<id>` sont ajoutés automatiquement depuis `data/personnages.json` : lancez `tools/build-personnages.mjs` avant `tools/build-frise.mjs`.
- Quand la fiche ne donne qu'une période (« Néolithique »), `date.annee` sert seulement au tri (`precision: "periode"`) et n'est jamais affiché.

## Les 7 époques (communes à toute l'app)

`epoques.js` définit une seule liste, utilisée par tous les onglets : **Préhistoire, Antiquité, Moyen Âge, Ancien Régime, Révolution-Empire, XIXe, XXe-XXIe** (bornes : jusqu'à -801, -800 à 475, 476 à 1491, 1492 à 1788, 1789 à 1815, 1816 à 1913, depuis 1914). Ne changez un libellé qu'à cet endroit et dans les générateurs (`tools/build-frise.mjs`, `tools/build-personnages.mjs`), puis régénérez les données.

- **Accueil** : filtre par époque au-dessus de « Progression par période » (champ `epoque` de chaque chapitre de `main.json`).
- **Carte** : le mode **Période** du curseur parcourt les 7 époques (`map.json`, `periods`).
- **Régions** : sur la fiche d'une région, « Par époque » lance les cartes datées de la région et de ses départements pour les époques choisies, dans l'ordre chronologique. L'époque est lue dans le champ `date` de la carte (`HistoEpoques.ofDate`) ; les quiz, sans date, n'y figurent pas.
- **Batailles**, **Frise**, **Personnages** : filtre Époque à 7 boutons. Une époque sans élément (Préhistoire dans Batailles) reste affichée, en pointillé et inactive.

## Personnages

37 personnages de l'Histoire de France (dont Renée Bordereau, Sophie de Sapinaud et Charles Janet, ajoutés au lot V5, puis Angélique du Coudray, Sophie Germain, Jeanne Villepreux-Power et Marthe Gautier au lot V5-suite), plus une figure de la Préhistoire (l'homme de Cro-Magnon, présenté comme un squelette réel et non comme un individu nommé). Chaque fiche a un portrait, un récit en 4 à 6 étapes sourcées, les points incertains ou débattus, un bouton 🔊 Écouter et des liens vers les autres onglets.

### Naviguer

1. **Accès** : sur l'Accueil, section **Explorer**, tuile **Personnages** (1 tap depuis l'Accueil, 2 depuis n'importe quel onglet). La barre du bas reste à 5 onglets ; l'onglet Accueil reste allumé dans la section. La tuile voisine ouvre les **Lieux de mémoire**.
2. **Grille** : vignettes (portrait, nom, dates, époque), 2 colonnes sur téléphone, 3 au-delà de 520 px. Filtres **Époque** (7) et **Type** (roi ou empereur, reine ou impératrice, militaire, politique, scientifique, artiste ou écrivain, résistant, explorateur), combinables ; **recherche** par nom, sans tenir compte des accents. Filtres et recherche sont gardés pendant la session.
3. **Fiche** : portrait avec légende et crédit, nom complet, dates, rôle, types ; récit numéroté (chaque étape renvoie à ses sources [1], [2]) ; 🔊 Écouter lit le nom, le rôle puis toutes les étapes (jamais les sources) ; liens **Batailles**, **Régions et Accueil**, **Frise** ; points débattus ; sources ; « Pour aller plus loin » (bibliographie indicative, non consultée).
4. **Liens croisés** : depuis une fiche, une bataille, une carte ou un département s'ouvre, et le bouton retour ramène à la fiche. La fiche d'une bataille affiche en retour ses personnages (Austerlitz → Napoléon). « Voir dans la frise » ouvre la frise sur l'événement du personnage (filtres levés s'il était masqué).

### Données (`data/personnages.json`)

Généré par `node tools/build-personnages.mjs` à partir de :
- `tools/personnages/fiches-1.mjs` à `fiches-3.mjs` : le contenu (un objet par personnage) ;
- `tools/personnages/portraits.mjs` : l'article de Wikipédia (fr) de chaque personnage, et éventuellement un fichier Commons choisi à la place de l'image principale ;
- `tools/personnages/wiki.json` et `credits.json` : URL des articles et crédits des portraits, écrits par `tools/fetch-portraits.mjs`.

Le script refuse un identifiant en double, une époque ou un type inconnus, moins de 4 ou plus de 6 étapes, une étape sans source, une bataille ou une fiche liée introuvable. Il régénère aussi la section « Personnages » de `SOURCES.md` (crédits photographiques et sources) et la liste des portraits dans `sw.js`. Ne modifiez pas `personnages.json` à la main.

**Sources et « Pour aller plus loin »** (Personnages et Lieux, décision du lot V3.1b-suite) : la section **Sources** d'une fiche ne liste que ce qui a été consulté et couvre ses faits (article de Wikipédia, ou source académique ou institutionnelle quand elle couvre toute la fiche) ; chaque étape y renvoie par [1], [2]. La section **Pour aller plus loin (bibliographie indicative, non consultée)** propose au lecteur des ouvrages (et des mentions sans lien, comme les inscriptions UNESCO) qui n'ont pas été lus pour rédiger la fiche : aucune étape n'y renvoie, et ils ne sont jamais présentés comme source d'un fait.

```jsonc
{
  "id": "napoleon",
  "nom": "Napoléon Bonaparte", "nomComplet": "…", "dates": "1769 – 1821",
  "role": "Premier consul (1799-1804), puis empereur des Français (1804-1814 et 1815)",
  "epoque": "revolution-empire", "types": ["roi", "militaire", "politique"],
  "resume": "…",                                    // 260 caractères au plus, repris par la frise
  "frise": { "date": "1799-11-09", "affichage": "18 brumaire an VIII (9 novembre 1799)" },
  "portrait": { "src": "assets/images/personnages/personnage-napoleon.webp", "statut": "local",  // local, externe (URL Wikimedia) ou svg
                "fichier": "…", "page": "https://commons.wikimedia.org/wiki/File:…", "auteur": "…", "licence": "Public domain", "alt": "…", "legende": "…" },
  "etapes": [{ "titre": "Ajaccio et Brienne", "texte": "…", "sources": ["wp"] }],
  "incertitudes": ["…"],
  "sources": { "wp": { "label": "« Napoléon Ier », Wikipédia (fr)", "url": "https://fr.wikipedia.org/wiki/…" } },
  "bibliographie": ["Jean Tulard, …"],                   // « Pour aller plus loin » : non consulté, pas une source
  "batailles": [{ "id": "austerlitz", "nom": "…", "date": "…", "role": "Empereur, commandant en chef, vainqueur" }],
  "liens": [{ "lien": "regions-d2A-1", "label": "La maison natale de Napoléon (Ajaccio, Corse)" }]   // accueil-, regions-, regions-dept-, region-
}
```

### Ajouter un personnage

1. Ajoutez sa fiche dans `tools/personnages/fiches-*.mjs` (copiez une fiche existante) : 4 à 6 étapes, chacune avec ses clés de sources (`wp` = son article de Wikipédia ; `ref1`… = les ouvrages de `refs`, acceptés dans le fichier mais retirés des sources à la génération : ils vont dans « Pour aller plus loin »), ses points débattus, ses batailles (`id` de `batailles.json`) et ses fiches liées.
2. Ajoutez `{ id, wiki: "<titre de l'article fr>" }` dans `tools/personnages/portraits.mjs` (avec `fichier: "<nom du fichier Commons>"` pour imposer une autre image).
3. Sur une machine qui accède à wikipedia.org et wikimedia.org : `npm install --no-save sharp`, puis `node tools/fetch-portraits.mjs --wiki` et `node tools/fetch-portraits.mjs <id>` (télécharge l'image, la réduit à 300 px de large et 30 Ko au plus en WEBP, note auteur, licence et URL ; les licences non libres sont refusées). Wikimedia limite le débit : le script attend et réessaie.
4. Fiche d'un nouveau lot (champ `lot`, comme les fiches du lot V5 dans `fiches-4.mjs`) : listez les sources lues dans `consultees` (clé, libellé, URL) ; `sansWikipedia: true` s'il n'existe pas d'article. Sinon, ajoutez sa décision de source dans `tools/sources/personnages-lieux-v31b.mjs` : dans `conservees` (raison du maintien de Wikipédia), ou dans `remplacees` si une source académique couvre tout le résumé et chaque étape (clé de la source et passage cité par étape). Le script refuse une fiche sans décision.
5. `node tools/build-personnages.mjs`, puis `node tools/build-frise.mjs` (la frise reprend le personnage et sa source principale), et augmentez `CACHE` dans `sw.js`.
6. `node tests/personnages.js`.

Choix des images : photo ou portrait réel d'abord (après 1820 environ) ; sinon portrait d'époque, enluminure, sceau ou portrait posthume du domaine public ; à défaut, médaillon SVG aux initiales. Jamais d'image générée par IA. Les portraits ne sont jamais filtrés en mode sombre : seuls fonds et textes changent.

## Lieux de mémoire

34 lieux emblématiques de l'Histoire de France, sur les 7 époques, dans les 13 régions de métropole, en Guadeloupe (Mémorial ACTe, fort Delgrès) et en Martinique (habitation Clément). Chaque fiche a une photo, un récit en 4 à 6 étapes sourcées (construction, histoire, rôle historique, état actuel, protection), les points incertains ou débattus, un bouton 🔊 Écouter et des liens croisés. Les 34 lieux sont dans la frise. Le mémorial de Montluc (période d'internement par la Gestapo, 1943-1944), le fort Delgrès (résistance de Delgrès, mai 1802) et l'habitation Clément (achat par Homère Clément, 1887) y sont depuis les lots V5 et V5-suite, datés par le champ `frise` de la fiche. Les 31 autres y entrent au lot V7-quater (`tools/frise/lieux-v7q.mjs`) : début de construction pour un bâtiment, période d'occupation pour un site, inauguration pour un lieu contemporain, date toujours tirée de la fiche (choix et cas ambigus : SOURCES.md, « Bilan du lot V7-quater »). Les fiches courtes restent hors de la frise. Une fiche ouverte depuis la frise affiche « ← Frise ». Depuis le lot V7-quinquies, chaque fiche complète a aussi, comme les fiches Personnages, un bloc « 🕰️ Frise » avec le bouton « Voir dans la frise » (date de l'événement), qui ouvre la frise sur l'événement du lieu ; les fiches courtes n'en ont pas.

### Naviguer

1. **Accès** : sur l'Accueil, section **Explorer**, tuile **Lieux de mémoire** (2 taps depuis n'importe quel onglet ; un 3e ouvre la fiche). La barre du bas reste à 5 onglets.
2. **Grille** : vignettes en paysage (photo, nom, commune et département, époque), 2 colonnes sur téléphone, 3 au-delà de 520 px, photos en chargement différé. Filtres **Époque** (7), **Type** (site préhistorique, monument antique, édifice médiéval, château, monument royal, édifice révolutionnaire ou impérial, monument du XIXe siècle, lieu de mémoire, musée ou monument moderne) et **Région** (menu déroulant), combinables ; **recherche** par nom ou commune, sans tenir compte des accents. Gardés pendant la session.
3. **Fiche** : photo avec légende et crédit, commune, département et région, dates, **Construction / Période / Inauguration** (lot V7, avec ses sources et, si elles divergent, les deux valeurs), type ; récit numéroté (chaque étape renvoie à ses sources) ; 🔊 Écouter lit le nom puis toutes les étapes (jamais les sources) ; liens **Régions** (« Voir dans Régions » ouvre la série du département, ou l'écran de la région pour l'outre-mer), **Batailles**, **Personnages** ; points débattus ; sources.
4. **Liens retour** : la fiche d'une bataille affiche ses lieux (Alésia, Verdun, Normandie), la fiche d'un personnage aussi (Louis XIV → Versailles, Vaux-le-Vicomte, Fontainebleau, Chambord). Le bouton retour ramène toujours à la fiche de départ.

### Données (`data/lieux.json`)

Généré par `node tools/build-lieux.mjs` à partir de :
- `tools/lieux/fiches-1.mjs` et `fiches-2.mjs` : le contenu (un objet par lieu) ;
- `tools/lieux/photos.mjs` : l'article de Wikipédia (fr) de chaque lieu et, si besoin, le fichier Commons choisi à la place de l'image principale ;
- `tools/lieux/wiki.json`, `commons.json`, `credits.json` : URL des articles, métadonnées et crédits des photos, écrits par `tools/fetch-portraits.mjs --lieux` ;
- `tools/lieux/legendes.mjs` : titre court et texte alternatif de chaque photo (et l'auteur quand Commons ne le donne pas proprement) ;
- `tools/sources/dates-v7-suite.mjs` (lot V7-suite) : lignes `dates` corrigées (2 sources indépendantes) ou affichées avec deux valeurs ; `build-lieux` exige le texte décidé et ajoute les sources en fin de liste (`datesSources`, numéros affichés après la ligne) ; `tools/verif-textes.mjs` n'accepte que ces modifications sur ce champ.
- `tools/lieux/courtes-v7s.mjs` (lot V7-suite) : **fiches courtes** (tableau `courtes` de `data/lieux.json`) : nom, commune, `dept`, `epoque`, `type`, `construction` (même format que V7, 2 sources lues), `pop` (notice Mérimée), `cartes` (liens des cartes d'origine, contrôlés) ; photo, légende et article Wikipédia comme une fiche complète (`photos.mjs`, `legendes.mjs`, `fetch-portraits.mjs --lieux`). Elles s'affichent dans la grille (« Fiche courte ») mais n'ont ni récit, ni écoute continue, ni place dans la frise, le hasard ou le Défi. `reportes` liste les bâtiments renvoyés au lot V7-ter.
- `tools/lieux/courtes-v7t.mjs` (lot V7-ter) : 12 fiches courtes de plus, même format ; une fiche peut n'avoir qu'une `region` (outre-mer sans département) et `sansWikipedia: true` (ni article ni photo : schéma SVG). `tools/sources/corrections-v7-ter.mjs` : textes existants corrigés ou complétés (carte pac-3, Garabit, pont Valentré), chacun repéré par son `chemin` dans data/*.json, vérifiés par `build-regions`, `build-lieux` et `verif-textes`.
- `tools/sources/construction-v7.mjs` (lot V7) : pour chaque lieu, sa catégorie (`batiment` → « Construction », `site` → « Période », `contemporain` → « Inauguration »), la `valeur` sur laquelle les sources s'accordent, une `precision` attribuée à une seule source, une `divergence` qui cite chaque valeur avec sa source, et au moins 2 sources avec le passage lu. Le script refuse un lieu sans entrée ou une entrée à moins de 2 sources distinctes ; les sources s'ajoutent en fin de liste (les numéros des étapes ne bougent pas).

Le script refuse un identifiant en double, une époque, un type, un département ou une région inconnus, moins de 4 ou plus de 6 étapes, une étape sans source, une bataille, un personnage ou une fiche liée introuvables, une photo sans texte alternatif, et une région de métropole sans lieu. Il régénère la section « Lieux de mémoire » de `SOURCES.md` (crédits photographiques et sources) et la liste des photos dans `sw.js`. Ne modifiez pas `lieux.json` à la main. Comme pour les Personnages, les références de `refs` sont affichées sous « Pour aller plus loin (bibliographie indicative, non consultée) », séparées des sources.

```jsonc
{
  "id": "alesia", "nom": "Site d'Alésia", "commune": "Alise-Sainte-Reine",
  "dept": { "code": "21", "nom": "Côte-d'Or" }, "region": { "id": "bfc", "nom": "Bourgogne-Franche-Comté" },
  "epoque": "antiquite", "type": "antique", "dates": "Siège de 52 av. J.-C.",
  "construction": { "categorie": "site", "libelle": "Période", "valeur": "Oppidum gaulois …", "precision": "…", "sources": ["c1", "c2"] }, // lot V7
  "resume": "…",
  "photo": { "src": "assets/images/lieux/lieu-alesia.webp", "statut": "local",   // local, externe (URL Wikimedia) ou svg (schéma)
             "fichier": "…", "page": "https://commons.wikimedia.org/wiki/File:…", "auteur": "Myrabella", "licence": "CC BY-SA 4.0", "alt": "…", "legende": "…" },
  "etapes": [{ "titre": "Un oppidum gaulois", "texte": "…", "sources": ["wp"] }],
  "incertitudes": ["…"],
  "sources": { "wp": { "label": "« Alésia », Wikipédia (fr)", "url": "https://fr.wikipedia.org/wiki/Al%C3%A9sia" } },
  "bibliographie": ["Michel Reddé, …"],                  // « Pour aller plus loin » : non consulté, pas une source
  "regionsLien": "regions-dept-21",                      // « Voir dans Régions » (ou region-gp pour l'outre-mer)
  "batailles": [{ "id": "alesia", "nom": "…", "date": "…", "role": "…" }],
  "personnages": [{ "id": "vercingetorix", "nom": "Vercingétorix", "role": "…" }],
  "liens": [{ "lien": "regions-bfc-1", "label": "…" }]   // accueil-, regions-, regions-dept-, region-
}
```

### Ajouter un lieu

1. Ajoutez sa fiche dans `tools/lieux/fiches-*.mjs` (copiez une fiche existante) et son entrée dans `tools/sources/construction-v7.mjs` (2 sources lues) : `dept` (code de `regions.json`) ou `region` (outre-mer), `epoque`, `type`, 4 à 6 étapes avec leurs clés de sources (`wp` = son article de Wikipédia ; `ref1`… = les références de `refs`, retirées des sources à la génération : elles vont dans « Pour aller plus loin »), points débattus, batailles, personnages et fiches liées.
2. Ajoutez `{ id, wiki: "<titre de l'article fr>" }` dans `tools/lieux/photos.mjs` (avec `fichier: "<nom du fichier Commons>"` pour imposer une autre image), et son titre court et texte alternatif dans `tools/lieux/legendes.mjs`.
3. Sur une machine qui accède à wikipedia.org et wikimedia.org : `npm install --no-save sharp`, puis `node tools/fetch-portraits.mjs --lieux --wiki` et `node tools/fetch-portraits.mjs --lieux <id>` (télécharge l'image, la réduit à 400 px de large et 40 Ko au plus en WEBP, note auteur, licence et URL ; les licences non libres sont refusées). Wikimedia limite le débit : le script attend et réessaie.
4. `node tools/build-lieux.mjs` (augmentez `VOLUME` dans le script), puis augmentez `CACHE` dans `sw.js`.
5. `node tests/lieux.js`.

Choix des images : photo actuelle du lieu d'abord ; sinon photo d'archive ou gravure du domaine public ; à défaut, schéma SVG. Jamais d'image générée par IA. Les photos ne sont jamais filtrées en mode sombre.

## Mode Défi

Une partie de 10 questions chronométrées, tirées des quiz existants. Aucune question n'est écrite pour le Défi : il relit les quiz de l'Accueil (`data/main.json`) et des Régions (`data/regions.json`). Les batailles n'ont pas de quiz (récits par étapes), elles ne sont pas tirées.

### Accès

Un seul point d'entrée : le bouton « Défi » de l'Accueil, sous « Commencer » et au-dessus d'« Explorer ». Il affiche le record une fois une partie jouée. Pas de 6e onglet : la barre du bas est masquée pendant le Défi.

### Déroulement

1. **Introduction** : « 10 questions, chronomètre, prêt ? », série actuelle, meilleur score, 5 dernières parties (date, score, temps) et nombre total de parties. Bouton « Lancer le défi ».
2. **Questions** : « Question 3/10 », onglet et chapitre ou département d'origine, 4 choix, bouton « Écouter » (question et choix lus, jamais la réponse). La barre du chronomètre (15 s) se vide et passe au rouge les 5 dernières secondes ; avec la « Lecture automatique » des réglages audio, le chronomètre attend la fin de la lecture de la question et des choix (barre pâlie, au plus 30 s ; arrêter la lecture le lance aussitôt, V4.3) ; « Plus que 5 secondes » est annoncé aux lecteurs d'écran (`aria-live`). Avec « réduire les animations », la barre avance par secondes entières, sans transition.
3. **Retour** : juste (ambre), faux (rouge, bonne réponse mise en évidence) ou temps écoulé (compté manqué). Toujours l'explication et la source de la carte. « Voir la fiche » ouvre la carte d'origine dans son onglet ; le bouton × du flux ramène au Défi, au même endroit. « Suivant ».
4. **Score** : score sur 10, temps total (temps de réponse cumulé), XP gagnés et leur détail, série, nombre de questions en révision, questions manquées avec la bonne réponse et « Revoir la fiche », « Recommencer », « Retour à l'accueil ». « Excellent ! » à partir de 8/10.

Clavier : Tab parcourt les choix, Entrée valide, puis Entrée sur « Suivant ». Échap (ou ×) pendant une partie ouvre une confirmation (« Continuer le défi » / « Quitter ») et met le chronomètre en pause ; Échap la referme. Une partie abandonnée n'entre pas dans l'historique ; les XP déjà gagnés restent.

### Score et XP

- 1 point par bonne réponse, 0 si le temps est écoulé.
- +5 XP par bonne réponse, +2 si la réponse arrive en moins de 5 s, +10 à partir de 8/10.
- Les XP s'ajoutent au compteur unique de l'app dès la réponse ; une bonne réponse compte la journée dans la série.

### Révision espacée

Chaque question manquée (fausse ou temps écoulé) est gardée dans le navigateur avec son nombre d'échecs et de réussites consécutives. À chaque partie, 3 des 10 questions sont tirées en priorité parmi elles ; le reste suit la répartition Accueil / Régions (5 / 5, révision comprise). Une question sort de la révision après 2 bonnes réponses consécutives ; un nouvel échec remet son compteur de réussites à 0. 100 questions au plus : les plus anciennes sortent d'abord.

### Stockage

`localStorage`, clé `histoswip:defi` : `revision` (`{ "<onglet>:<carte>": { miss, ok, last } }`), `history` (5 dernières parties : score, total, temps en ms, date), `best`, `played`. « Réinitialiser ma progression » l'efface aussi. L'XP et la série restent dans `histoswip:v1`.

### Réglages (`data/defi-config.json`)

```json
{
  "questions": 10,
  "tirage": { "accueil": 5, "regions": 5 },
  "chrono": { "secondes": 15, "alerte": 5, "apresLecture": true, "lectureMax": 30 },
  "xp": { "bonneReponse": 5, "rapide": 2, "rapideSecondes": 5, "excellent": 10, "excellentScore": 8 },
  "revision": { "parPartie": 3, "sortieApres": 2, "max": 100 },
  "historique": 5
}
```

`tirage` donne la proportion Accueil / Régions ; `chrono.alerte` le moment où la barre rougit et où l'annonce est faite ; `chrono.apresLecture` (vrai par défaut) fait attendre le chronomètre pendant la lecture automatique, au plus `chrono.lectureMax` secondes. Une clé absente prend la valeur par défaut de `defi.js`. Après une modification, augmentez `CACHE` dans `sw.js`.

## Au hasard

Un flux de cartes sans fin, tirées au hasard dans **tous** les contenus de l'app : cartes de l'Accueil et des Régions (récits et quiz), fiches Personnages, Lieux de mémoire et Batailles. Pas d'ordre, pas de score, pas d'écran de fin : on swipe tant qu'on veut et on quitte quand on veut.

### Accès

Un seul point d'entrée : le bouton vert sauge « Au hasard » (icône de dé) de l'Accueil, sous le bouton « Défi » et au-dessus d'« Explorer ». Pas de 6e onglet : la barre du bas est masquée pendant le flux.

### Mécanique

1. Au lancement, tout le pool (1 075 éléments) est mélangé, sans ordre chronologique ni regroupement par onglet. Chaque élément sort une fois et une seule par tour. Les 82 fiches (Personnages, Lieux, Batailles) sont réparties sur tout le tour, une par tranche d'environ 13 cartes à une place tirée au hasard : sans cela, le hasard pur laisse souvent passer 30 ou 40 cartes Régions d'affilée (865 éléments sur 1 075).
2. Le flux se parcourt comme celui de l'Accueil : glisser vers le haut ou le bas, ou flèches ↑ ↓, Page suivante / précédente et Espace au clavier. On peut revenir en arrière aussi loin qu'on veut.
3. Session illimitée : une fois les 1 075 éléments vus, le pool est remélangé et le flux continue, sans montrer deux fois de suite le même élément.
4. Un compteur discret en haut (« 12 cartes parcourues · +17 XP ») ; le bouton × en haut à droite (ou Échap) ramène à l'Accueil.
5. Un quiz se répond dans le flux : retour immédiat (juste ou faux, bonne réponse, explication, source), puis « Suivant ». Un quiz peut aussi être passé sans répondre.
6. « Voir la fiche » ouvre l'élément dans son onglet d'origine (carte de l'Accueil ou des Régions dans son flux, fiche Personnage, Lieu ou Bataille). Le bouton retour de la fiche (× ou ‹, ou Échap) ramène au flux, sur la même carte, avec le même compteur.

### Format des cartes

Toutes les sources partagent le même gabarit :

- **Badge** : icône et onglet d'origine (Accueil, Régions, Personnages, Lieux, Batailles), puis l'époque quand elle est connue (chapitre de l'Accueil, fiche, ou date de la carte Régions).
- **Contexte** : chapitre, région et département, ou commune du lieu, ou lieu de la bataille.
- **Image** : portrait (Personnages) ou photo (Lieux) en petit ; sinon l'icône de la carte. Les batailles gardent leur schéma animé dans leur fiche.
- **Date**, **titre**, rôle (Personnages) ou issue (Batailles), puis le **texte** : le texte de la carte, ou le résumé de la fiche. Les textes sont repris tels quels, sans réécriture.
- **Source** et **Voir la fiche**. Bouton **Écouter** sur chaque carte : il lit le titre et le texte, ou la question et ses choix (jamais la réponse).

Le pool est construit à l'ouverture depuis `data/main.json`, `data/regions.json`, `data/personnages.json`, `data/lieux.json` et `data/batailles.json` : aucun contenu n'est copié. Seule une fenêtre d'au plus 30 cartes est dans la page ; les autres sont créées et retirées au fil du défilement.

### XP et série

- +1 XP par carte affichée, +5 XP par bonne réponse à un quiz. Une carte ne rapporte qu'une fois par passage dans le flux (revenir en arrière ne rapporte rien).
- L'XP et la série sont ceux de toute l'app ; la première carte affichée compte la journée dans la série.
- La progression des onglets (pourcentages, cartes terminées) n'est pas modifiée par ce mode. L'état du flux reste en mémoire : rouvrir « Au hasard » lance un nouveau mélange.

### Réglages (`data/hasard-config.json`)

```json
{
  "xp": { "carte": 1, "bonneReponse": 5 },
  "rendu": { "lot": 10, "avance": 4, "max": 30 },
  "sources": ["accueil", "regions", "personnages", "lieux", "batailles"],
  "etalerFiches": true
}
```

`etalerFiches` : répartition des fiches sur le tour (`false` = mélange simple). `rendu.lot` : cartes ajoutées d'un coup ; `rendu.avance` : un lot est ajouté quand il reste moins de 4 cartes devant ; `rendu.max` : cartes au plus dans la page. `sources` permet de retirer une source du tirage. Une clé absente prend la valeur par défaut de `hasard.js`. Après une modification, augmentez `CACHE` dans `sw.js`.

## Thèmes clair et sombre

- **Bouton** : l'icône en haut à droite de l'accueil passe de **clair** (soleil) à **sombre** (lune) puis **auto** (demi-cercle), et ainsi de suite. L'écran **Paramètres** (roue dentée) propose les trois choix côte à côte.
- **Premier lancement** : thème **auto**, qui suit le réglage du téléphone (`prefers-color-scheme`), y compris quand celui-ci change pendant l'utilisation.
- **Sauvegarde** : `localStorage["theme"]` vaut `"light"`, `"dark"` ou `"auto"` (absent = auto).
- **Transition** : fondu de 0,3 s, supprimé avec `prefers-reduced-motion`.
- **Pas de flash** : `theme.js` est chargé de façon synchrone dans `<head>`, avant les styles. Il pose `data-theme="light|dark"` (thème appliqué) et `data-theme-pref` (choix) sur `<html>`. Il met aussi à jour la couleur de la barre d'état Android (`meta theme-color`).
- API : `HistoTheme.get()`, `.resolved()`, `.set("light"|"dark"|"auto")`, `.cycle()`, `.onChange((pref, theme) => …)`.

### Variables CSS (`theme.css`)

Toutes les couleurs de l'app sont dans `theme.css` : le thème clair sur `:root`, le thème sombre sur `[data-theme="dark"]`, avec les mêmes noms. Les composants (`styles.css`, `batailles.css`, `map.js`, `batailles.js`) n'utilisent que ces variables, et `tests/theme-audio.js` refuse toute couleur codée en dur ailleurs. Un nouveau composant (frise, personnages, lieux…) n'a donc rien à faire pour le mode sombre s'il s'en tient à ces variables. S'il lui faut une couleur nouvelle, on l'ajoute dans les **deux** blocs de `theme.css` ; le test vérifie que chaque variable claire a sa valeur sombre.

| Variable | Rôle | Clair | Sombre |
|---|---|---|---|
| `--color-bg` | fond de page | `#F6F1E7` | `#1a1815` |
| `--color-surface` | cartes, encarts, barre d'onglets | `#FFFDF8` | `#24211c` |
| `--color-border` | bordures, pistes de progression | `#E6DFD1` | `#3a352d` |
| `--color-text` | texte principal, icônes | `#1C1F28` | `#f0ebe2` |
| `--color-text-2` | texte secondaire | `#5d5f66` | `#b8b0a0` |
| `--color-text-3` | texte discret (dates, légendes) | `#6f6b62` | `#9c9382` |
| `--color-accent` (`-hover`) | ambre Panier Perdu | `#E8A93B` | `#E8A93B` |
| `--color-accent-soft` | fond teinté d'ambre (badges, bonne réponse) | `#FBEBCB` | `#3d3220` |
| `--color-accent-shadow` | ombre du bouton principal | `#c98d24` | `#9a6b1c` |
| `--color-on-accent` | texte posé sur l'ambre ou sur l'erreur | `#1C1F28` | `#1C1F28` |
| `--color-error` (`-soft`) | mauvaise réponse | `#e08080` | `#e08080` |
| `--shadow-card` | ombre des cartes (pas une couleur seule) | | |
| `--color-scrim` | voile derrière une boîte de confirmation (Défi) | encre à 45 % | noir à 60 % |
| `--color-hasard` | bordure du bouton « Au hasard » | `#6F9E89` | `#79B39A` |
| `--color-hasard-soft` | fond du bouton « Au hasard » et des badges de source | `#DCEBE3` | `#233a31` |
| `--color-map-*` | carte de France : `strong`, `mid`, `light`, `soft`, `region`, `region-2`, `neutral`, `annexe`, `hatch`, `hatch-edge`, `line` | dégradés d'ambre | bruns ambrés |
| `--color-sea`, `--color-land`, `--color-land-edge`, `--color-land-border` | carte du monde (Batailles) | | |
| `--color-camp-blue` / `-red` (`-soft`) | camps : France / adversaire | `#3F5F8F` / `#B04A3E` | `#7FA6E0` / `#E8806F` |
| `--color-era-*` | teintes d'époque (6) | pastels | tons sombres |
| `--color-tac-*` | schémas tactiques : `bg`, `river`, `water`, `sea`, `coast`, `hill`, `hill-line`, `hill-edge`, `wood`, `wood-edge`, `road` | | |

Contrastes (WCAG AA) : `tests/theme-audio.js` mesure le contraste de **tout le texte visible** de chaque écran (accueil, flux récit et quiz, paramètres, sources, carte et infobulle, régions, batailles, fiche), en clair et en sombre. Il exige 4,5:1, ou 3:1 pour le grand texte, et 3:1 pour les camps, l'ambre et les rivières sur le fond des schémas. En sombre : texte 13,5:1, secondaire 7,4:1, discret 5,3:1, ambre 7,8:1 sur les cartes ; camps bleu 6,7:1 et rouge 5,6:1 sur le fond des schémas. Pour passer AA, le gris discret du thème clair a été foncé (`#8a877e` → `#6f6b62`). Seul le logo « HistoSwip » est exempté (logotype).

## Mode audio

Chaque carte peut être lue à voix haute par la synthèse vocale du navigateur (Web Speech API, `SpeechSynthesisUtterance`). Il n'y a ni librairie ni fichier audio. La voix utilisée est celle du téléphone : sur Android, elle est **locale** et marche en mode avion si la voix française est installée (Paramètres Android › Accessibilité › Synthèse vocale). L'app choisit d'abord une voix fr-FR locale.

- **Bouton « 🔊 Écouter »** sur les cartes Récit et Quiz (accueil et onglet Régions) et sur l'étape courante d'une bataille. Il porte l'`aria-label` « Écouter cette carte ».
- **Pendant la lecture**, le bouton devient **⏸** et un bouton **■** permet d'arrêter. Après une pause, **▶ Reprendre** repart au mot où la lecture s'était arrêtée (ou au début de la phrase si le moteur ne signale pas les mots). À la fin, tout revient à l'état initial.
- **Une seule lecture à la fois** : passer à une autre carte, changer d'étape, d'écran ou d'onglet, répondre au quiz ou lancer une autre carte arrête la lecture en cours.
- **Contenu lu** : récit = titre puis texte ; quiz = question puis « Réponse A. … » à « Réponse D. … », jamais la bonne réponse ni l'explication ; bataille = titre et texte de l'étape courante, puis arrêt (pas d'enchaînement sur l'étape suivante ; pour enchaîner, voir « Écoute continue » ci-dessous). Sources et identifiants ne sont jamais lus.
- **Débit** : 0,95.
- **Paramètres** : **Lecture automatique** (désactivée par défaut) lit chaque carte dès qu'elle s'affiche. **Voix** n'apparaît que si plusieurs voix françaises sont installées ; sinon, l'app prend la première voix fr-FR. Ces réglages sont dans `localStorage["histoswip:audio"]`.
- **Sans voix française** (ou sans Web Speech API) : les boutons sont désactivés, avec la mention discrète « Voix française indisponible » ; les Paramètres expliquent comment installer une voix. Rien ne plante.
- `prefers-reduced-motion` n'a aucun effet sur l'audio.

### Ajouter un bouton audio à un nouveau composant

Pour la frise, les personnages, les lieux…, il suffit de quatre marques dans le HTML et d'un appel :

```js
// 1. le conteneur de la carte : data-audio-scope + une clé unique et stable
// 2. les éléments à lire : data-speak (lus dans l'ordre du document), préfixe facultatif
// 3. le bouton : HistoAudio.button()
el.innerHTML = `
  <article class="card" data-audio-scope data-audio-key="frise:${item.id}">
    <div class="card-head"><span class="card-kind">Frise</span>${HistoAudio.button()}</div>
    <h3 data-speak>${esc(item.title)}</h3>
    <p data-speak data-speak-prefix="En ${item.year}.">${esc(item.text)}</p>
    <p class="card-source">Source : …</p>   <!-- pas de data-speak : jamais lu -->
  </article>`;
// 4. quand cette carte devient la carte affichée (défilement, étape suivante…) :
HistoAudio.arrive(el.querySelector("[data-audio-scope]"));
```

`arrive()` arrête la lecture d'une autre carte et lit celle-ci si la lecture automatique est activée. Les clics sur les boutons sont gérés par `audio.js`, et changer d'écran avec `show()` arrête la lecture. Autres fonctions : `HistoAudio.stop()`, `.play(scope)`, `.pause()`, `.resume()`, `.status()` (`loading`, `ready`, `novoice`, `unsupported`), `.state()`, `.voices()`, `.settings()`, `.set({ autoplay, voice })`.

## Écoute continue

Depuis la V4.2, les fiches à étapes (28 batailles, 38 personnages, 34 lieux depuis le lot V5-suite) ont un bouton **« ▶️ Écouter tout »** en haut à droite, à côté de l'époque. Il lit toute la fiche d'un seul geste, étape par étape, et l'affichage suit la lecture. Le module est `audio-continu.js` (styles : `audio-continu.css`) ; la voix reste celle d'`audio.js` (même voix fr-FR, débit 0,95), aucun autre moteur audio.

### Fonctionnement

- **Lancement** : « Écouter tout » lit l'étape courante (l'étape 1 à l'ouverture de la fiche) : titre puis texte. Personnage ou lieu : partant de l'étape 1, il lit d'abord la phrase d'introduction de la fiche (« Nom. Rôle. », ou « Nom, commune. Dates. » pour un lieu), comme le 🔊 (V4.3). Bataille : le schéma tactique joue l'animation de l'étape en même temps. Personnage ou lieu : l'étape lue est mise en valeur (fond ambre clair, fondu de 0,45 s) et amenée à l'écran ; la barre du haut reste visible pour garder « Pause » à portée.
- **Enchaînement** : une étape dure **max(durée de la voix, durée de l'animation)**. Si la voix finit avant l'animation, on attend la fin de l'animation en silence ; si l'animation finit avant la voix, le schéma reste sur son état final. Puis une respiration de **300 ms**, et l'étape suivante.
- **Bouton** : « ▶️ Écouter tout » → « ⏸ Pause » pendant la lecture → « ▶️ Reprendre » en pause. À la fin de la dernière étape, il revient à « ▶️ Écouter tout » ; la fiche reste affichée sur la dernière étape, et un nouvel appui repart de l'étape 1.
- **Pause** : la voix et l'animation s'arrêtent au même moment ; « Reprendre » repart **au mot près** (au début de la phrase si le moteur ne signale pas les mots) et relance l'animation là où elle était.
- **Arrêt** : changer d'étape à la main (points, flèches ‹ ›, glissement sur une bataille ; toucher une autre étape d'un personnage ou d'un lieu), appuyer sur **Échap**, lancer le 🔊 d'une étape ou la « Lecture automatique » d'une bataille, revenir en arrière, ouvrir un lien ou changer d'onglet. L'étape choisie à la main devient l'étape courante : « Écouter tout » repart de là.
- **Bouton 🔊 inchangé** : il lit l'étape courante d'une bataille (ou le récit entier d'un personnage ou d'un lieu, comme avant) puis s'arrête.
- **prefers-reduced-motion** : aucune animation ni fondu ; la voix enchaîne quand même les étapes (300 ms après la fin de chaque étape).
- **Accessibilité** : `aria-label` « Écouter tout le récit de la bataille / du personnage / du lieu », « Pause de l'écoute continue », « Reprendre l'écoute continue » (le texte visible d'abord) ; région `aria-live="polite"` qui annonce « Étape 2 sur 5 : <titre> », puis « Fin de l'écoute. » ; étape lue marquée `aria-current="step"` (personnages, lieux) ; Tab, Entrée, Échap. Personnages et lieux (V4.3) : chaque étape est dans l'ordre de tabulation (`tabindex="0"`, contour de focus) ; Entrée ou Espace sur une étape en fait le point de départ (« Départ de l'écoute : étape 3 sur 5. » est annoncé), et arrête l'écoute en cours.
- **Sans voix** : sans voix française ou sans Web Speech API, le bouton est désactivé (🔇) avec la raison dans son `aria-label`. Si la voix tombe en erreur pendant la lecture, l'écoute s'arrête et un petit texte « Lecture interrompue : voix indisponible. » s'affiche 6 s à côté du bouton.

### Choix techniques

- **Pause de la voix** : ni `speechSynthesis.pause()` (peu fiable sur Chrome Android), ni « relire l'étape depuis le début ». La pause reprend la méthode d'`audio.js` : on annule l'énoncé et on retient le dernier mot signalé par l'événement `boundary` ; la reprise relit depuis ce mot (sinon depuis le début de la phrase en cours). Comportement identique sur tous les navigateurs, sans perte de plus d'une phrase.
- **Animation** : pas d'API propre aux schémas ; ce sont des transitions et animations CSS. Le module les récupère avec `element.getAnimations({ subtree: true })` (Web Animations), attend leurs promesses `finished`, et les met en pause avec `Animation.pause()` / `play()`. Les animations infinies (pulsation des marqueurs) sont ignorées. À l'arrêt, une animation en pause est menée à son état final (`finish()`).
- **Machine à états** : `idle → playing (étape N) → [fin voix ET fin animation] → 300 ms → playing (étape N+1) … → idle`, avec `paused` à tout moment. Un compteur de génération invalide les rappels d'une lecture arrêtée (aucune étape ne repart en arrière-plan).

### API

```js
HistoEcoute.attach({
  kind: "bataille",                    // "bataille" | "personnage" | "lieu" : bouton [data-ecoute=kind]
  count: 5,                            // nombre d'étapes
  title: (i) => "…",                   // titre de l'étape i (annonce aria-live)
  current: () => 0,                    // étape courante (point de départ)
  go: (i, animate) => {},              // affiche l'étape i
  scope: (i) => element,               // conteneur dont les [data-speak] sont lus
  animRoots: () => [element],          // éléments dont on attend les animations
  intro: () => ["Nom. Rôle."],         // facultatif : textes lus avant l'étape 1
  onStart: () => {}, onFinish: () => {} // facultatifs
});
HistoEcoute.story("personnage", storyElement); // adaptateur prêt à l'emploi pour un récit en liste (.pe-step)
HistoEcoute.start(); .pause(); .resume(); .stop(); .state(); .step(); .kind(); .count();
```

Le bouton est dans le HTML statique de chaque fiche (`<span class="ecoute-ctl" data-ecoute="…">`), pour ne provoquer aucun décalage de mise en page. `audio.js` accepte pour cela des options dans `HistoAudio.play(scope, { ctl: false, onEnd, onError, onAbort, before })` (`before` : textes lus avant ceux du conteneur).

### Limites

- L'écoute réelle (durée des voix, événements de fin et de mot sur Chrome Android) n'est pas testable ici : le Chromium des tests n'a aucune voix et les tests utilisent une synthèse simulée. À vérifier sur un téléphone (MANQUES.md, A21).
- Corrigé en V4.3 : le choix de l'étape au clavier (ex-A20) et la lecture de la phrase d'introduction par « Écouter tout ».

## Contribuer : ajouter du contenu

Règle commune : chaque information a une source vérifiable. Sans source fiable, la case reste vide et elle est signalée dans [SOURCES.md](SOURCES.md#cases-vides-limites-assumées). Après toute modification, augmentez `CACHE` dans `sw.js` (`histoswip-vN`), puis lancez les tests (section « Tester »).

### Ajouter une carte Accueil / Régions

**Où.** Les cartes de l'Accueil sont dans `data/main.json`, qui s'édite directement. Les cartes des Régions sont générées : on ne modifie pas `data/regions.json` à la main, mais les fichiers de `tools/regions/` (`lot1.mjs` pour les régions, `lot2a.mjs` à `lot2f.mjs` pour les départements, `lot3.mjs` pour l'outre-mer).

**Format.** Deux types de carte, avec un `id` unique et stable (la progression est enregistrée par `id`) et une `icon` prise dans `icons.js` :

| Champ | Récit (`recit`) | Quiz (`quiz`) |
|---|---|---|
| `date` | date affichée (« 1214 », « 58 av. J.-C. ») | — |
| `title` / `question` | titre court | question |
| `text` / `explanation` | 1 à 3 phrases | explication affichée après la réponse |
| `choices`, `answer` | — | 4 choix ; `answer` = index de la bonne réponse, à partir de 0 |
| `source` | clé de `sources` | clé de `sources` |

L'époque n'est pas portée par la carte : elle vient du chapitre (`epoque` du chapitre dans `main.json`) ou de la région. Les 7 époques sont listées dans `epoques.js`.

**Pas à pas (Accueil).**
1. Ajoutez la source dans `sources` si elle n'existe pas. Préférez une source académique ou institutionnelle (Larousse, Universalis, site d'une institution) qui contient **tous** les faits de la carte : déclarez-la dans `sources` de `tools/sources/accueil-v31.mjs` et la carte dans `remplacements`, avec le passage qui la couvre. À défaut, Wikipédia : `"cle": { "label": "« Titre exact de l'article », Wikipédia (fr)", "url": "https://fr.wikipedia.org/wiki/…" }` (adresse finale de l'article, pas une redirection), et une ligne dans `conservees` qui dit ce qui manque dans la meilleure source académique lue.
2. Ajoutez la carte dans `cards` du chapitre, à sa place chronologique.
3. `node tools/build-sources-accueil.mjs` : le script refuse une carte Wikipédia sans décision, applique les remplacements à `data/main.json` et régénère la section Accueil de `SOURCES.md` (sources par période et bilan). Mettez à jour à la main le tableau de l'Accueil (nombre de cartes et de quiz), puis `node tools/build-frise.mjs` si la carte est dans la frise.

**Pas à pas (Régions).**
1. Si la source est nouvelle, ajoutez-la à `tools/regions/urls.txt` (`clé|Titre de l'article|Slug_Wikipédia`) ou au tableau `extraUrls` du lot.
2. Ajoutez la carte avec les fonctions du lot : `R(id, icône, date, titre, texte, source)` pour un récit, `Q(id, icône, question, [4 choix], index, explication, source)` pour un quiz. Identifiant : `d<département>-<n>` (par exemple `d87-7`) ou `<région>-<n>`.
3. `node tools/build-regions.mjs` : le script refuse un identifiant en double, une réponse hors limites ou une source absente, et régénère `data/regions.json` et la section Régions de `SOURCES.md`.
4. Si la carte doit apparaître dans la frise, ajoutez-la dans `tools/frise/selection.mjs`, puis `node tools/build-frise.mjs`.

**Exemple complet (cartes réelles du chapitre « Les premiers Capétiens »).**

```json
"sources": {
  "bouvines": { "label": "« Bataille de Bouvines », Wikipédia (fr)", "url": "https://fr.wikipedia.org/wiki/Bataille_de_Bouvines" }
},
…
{ "type": "recit", "id": "cap-2", "icon": "sword", "date": "1214", "title": "Bouvines",
  "text": "Le 27 juillet 1214, à Bouvines, près de Lille, Philippe Auguste bat la coalition de l'empereur Otton IV et de ses alliés. Cette victoire renforce durablement le pouvoir royal.",
  "source": "bouvines" },
{ "type": "quiz", "id": "cap-q2", "icon": "sword", "question": "Quel roi remporte la bataille de Bouvines ?",
  "choices": ["Louis IX", "Philippe le Bel", "Philippe Auguste", "Hugues Capet"], "answer": 2,
  "explanation": "C'est Philippe II, dit Philippe Auguste, qui l'emporte à Bouvines le 27 juillet 1214.", "source": "bouvines" }
```

Côté Régions, une carte réelle du département de l'Ain, dans `tools/regions/lot2f.mjs` :

```js
R("d01-3", "bell", "1506", "L'église de Brou", "En 1506, Marguerite d'Autriche pose la première pierre de l'église de Brou.", "h01"),
```

**Tester.** `node tests/qa.js` (parcours d'une série de l'Accueil et d'un département, progression, hors ligne), `node tests/personnages.js` (les 7 époques dans tous les onglets), `node tests/frise.js` si la frise a changé, et `node tests/lieux.js`, qui vérifie le nombre total de cartes : mettez à jour ce total (993) si vous en ajoutez.

### Ajouter une bataille

**Où.** `data/batailles.json`, qui s'édite directement. La section Batailles de `SOURCES.md` se régénère ensuite avec `node tools/build-batailles-sources.mjs`.

**Format d'une entrée de `battles[]`.**

| Champ | Contenu |
|---|---|
| `id`, `name`, `short` | identifiant stable, nom complet, nom court (étiquette sur la carte) |
| `year`, `month`, `date` | année et mois (tri), date affichée |
| `epoque`, `types[]`, `result`, `resultLabel` | valeurs des listes `epoques`, `types`, `results` du fichier |
| `place` | `label`, `lat`, `lon` ; en France : `dept`, `deptName`, `region`, `regionName` (lien vers l'onglet Régions) |
| `sides[]` | 2 camps : `id` (`a`, `b`), `name`, `color` (`blue` pour le camp français, `red` pour l'adversaire), `leaders[]` |
| `summary`, `strength` | résumé, effectifs et pertes |
| `steps[]` | 3 à 5 étapes : `kind` (`contexte`, `deroulement`, `issue`, `consequences`…), `phase` (index dans `tactical.phases`), `title`, `text` (2-3 phrases), `sources[]` |
| `tactical` | schéma : `basis` et `basisSources` (d'où vient le tracé), `terrain[]`, `units[]`, `phases[]` (positions `pos` dans une boîte de 100 × 70 et flèches `arrows`) |
| `uncertain[]`, `notConsulted[]` | points incertains non cartographiés, sources connues mais non lues |
| `*Sources` | `sources`, `summarySources`, `placeSources`, `sidesSources`, `strengthSources` : clés de `sources` |

Le détail des éléments de terrain, d'unités et de flèches est dans « Données (`data/batailles.json`, `data/batailles-geo.json`) » plus haut.

**Pas à pas.**
1. Ajoutez les sources dans `sources` (`label`, `url`, `kind`).
2. Copiez une bataille proche (même type de terrain) et remplacez chaque champ. Les identifiants d'étape (`bat:<id>:<n>`) servent à la progression : ne renommez pas les étapes d'une bataille existante.
3. Placez les unités phase par phase : une unité absente d'une phase est masquée ; `[x, y, "out"]` la passe en pointillés (vaincue, prise, en fuite).
4. `node tools/build-batailles-sources.mjs`, puis augmentez `CACHE` dans `sw.js`.
5. Si la bataille a un personnage ou un lieu de mémoire associé, ajoutez son `id` dans la fiche (`tools/personnages/`, `tools/lieux/`), puis régénérez. Pour la frise : `tools/frise/selection.mjs`, puis `node tools/build-frise.mjs`.

**Exemple complet (squelette réduit d'après Valmy ; une vraie fiche a 5 étapes et 4 à 6 phases).**

```json
{
  "id": "valmy", "name": "Bataille de Valmy", "short": "Valmy", "year": 1792, "month": 9, "date": "20 septembre 1792",
  "epoque": "revolution-empire", "types": ["france"], "result": "victoire", "resultLabel": "Victoire française",
  "place": { "label": "Valmy, Marne", "lat": 49.083, "lon": 4.766, "dept": "51", "deptName": "Marne", "region": "ges", "regionName": "Grand Est" },
  "placeSources": ["wp-valmy"],
  "sides": [
    { "id": "a", "name": "Armée française", "color": "blue", "leaders": ["Kellermann", "Dumouriez"] },
    { "id": "b", "name": "Prusse (et Autriche)", "color": "red", "leaders": ["le duc de Brunswick"] }
  ],
  "sidesSources": ["wp-valmy"],
  "summary": "Le 20 septembre 1792, à Valmy, les soldats de Kellermann et Dumouriez arrêtent l'armée prussienne qui marchait sur Paris.",
  "summarySources": ["wp-valmy"],
  "strength": "…", "strengthSources": ["wp-valmy"],
  "steps": [
    { "kind": "contexte", "phase": 0, "title": "La route de Paris", "text": "…", "sources": ["wp-valmy"] }
  ],
  "tactical": {
    "basis": "D'après l'article Wikipédia ; emplacements reconstitués à partir des sources textuelles.", "basisSources": ["wp-valmy"],
    "terrain": [ { "t": "town", "x": 30, "y": 40, "label": "Valmy", "lx": 27, "ly": 41, "anchor": "end" } ],
    "units": [ { "id": "kel", "side": "a", "kind": "inf", "label": "Kellermann", "lp": "t" },
               { "id": "bru", "side": "b", "kind": "inf", "label": "Brunswick", "lp": "t" } ],
    "phases": [ { "label": "Brunswick marche sur Paris", "pos": { "kel": [22, 52], "bru": [88, 36] },
                  "arrows": [ { "side": "b", "kind": "move", "pts": [[99, 40], [92, 38]] } ] } ]
  },
  "uncertain": ["Raisons de la retraite prussienne : hypothèses non retenues."],
  "sources": ["wp-valmy"], "notConsulted": []
}
```

**Tester.** `node tests/batailles.js` vérifie chaque fiche (3 à 5 étapes, sources présentes, schéma qui bouge, résultat), la carte, les filtres, le lien Régions et le hors ligne. Mettez à jour le total attendu (20 batailles) dans `tests/batailles.js` et `tests/lieux.js`. Lancez aussi `node tests/a11y.js` et `node tests/theme-audio.js` (contrastes du schéma).

### Ajouter un onglet ou une section

La barre du bas a déjà 5 onglets (Accueil, Carte, Régions, Batailles, Frise), soit le maximum lisible sur mobile. Une nouvelle rubrique devient donc une **section ouverte par une tuile « Explorer » de l'Accueil**, comme Personnages et Lieux de mémoire. Pour remplacer un onglet, suivez les mêmes étapes en ajoutant un bouton `data-tab` dans `#tabbar` et une branche dans son gestionnaire (`app.js`, « Barre d'onglets »).

1. **Données** : `data/<section>.json`. Si les données sont générées, mettez le générateur dans `tools/build-<section>.mjs` et ses fichiers sources dans `tools/<section>/` ; le générateur régénère aussi la section de `SOURCES.md` entre deux marqueurs `<!-- <section>:start -->` / `<!-- <section>:end -->`.
2. **Écrans** (`index.html`) : un `<section id="<section>-screen" class="screen" hidden aria-labelledby="…">` par écran (liste, fiche), **à l'intérieur de `<main id="app-main">`**, avec un seul `h1` (le titre de l'écran) et des titres `h2`, `h3` sans saut de niveau.
3. **Navigation** : une tuile `<button id="open-<section>" class="explore-tile">` dans `.explore-grid`. Dans `app.js` : ajoutez les id des écrans à `screens`, à `TAB_OF` (onglet actif : `home`), à `FICHE_SCREENS` si la fiche peut s'ouvrir depuis la frise, et à `CLOSE_OF` pour que Échap ferme la fiche. Puis `window.Histo<Section>.init({ show, goHome, … })` et l'écouteur de la tuile, sur le modèle de Lieux.
4. **Code** : `<section>.js` (module `window.Histo<Section> = (() => { … return { init, open, openFiche }; })()`), chargé avec `<script src="<section>.js" defer>` **avant** `app.js` ; `<section>.css` lié dans `<head>`. Couleurs : uniquement les variables de `theme.css`. Une nouvelle couleur s'ajoute dans les deux blocs, clair et sombre. Audio : `data-audio-scope`, `data-speak` et `HistoAudio.button()` (section « Mode audio »). Époques : `window.HistoEpoques`.
5. **Accessibilité** : le nom accessible d'un bouton (`aria-label`) commence par son texte visible ; à l'ouverture d'une fiche, le focus va sur son titre (`tabindex="-1"`), et il revient sur la vignette à la fermeture.
6. **Service worker** (`sw.js`) : ajoutez `<section>.js`, `<section>.css`, `data/<section>.json` et les images à `ASSETS`, puis augmentez `CACHE`.
7. **Tests** : `tests/<section>.js` sur le modèle de `tests/lieux.js` (données, grille, filtres, fiche, audio, liens croisés, hors ligne). Ajoutez les nouveaux écrans à la liste `SCREENS` de `tests/a11y.js` et aux contrôles de contraste de `tests/theme-audio.js`.
8. **Documentation** : une section dans ce README, une entrée dans [CHANGELOG.md](CHANGELOG.md), la section dans [SOURCES.md](SOURCES.md).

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
4. Après la première ouverture en ligne, les cinq onglets fonctionnent hors ligne : contenu, carte, régions, batailles, frise et sources sont mis en cache par le service worker. Le mode sombre aussi, et le mode audio si la voix française est installée sur le téléphone.

La progression (XP, série, cartes terminées, dernière région ouverte) est stockée sur l'appareil, dans `localStorage`. Désinstaller l'app ou effacer les données du site la remet à zéro.

## Tester

Les tests de bout en bout utilisent Playwright, avec un Pixel 7 émulé. Ils vérifient :
- les cinq onglets ;
- un compteur d'XP et une série uniques ;
- la progression conservée après fermeture et réouverture ;
- le fonctionnement hors ligne des cinq onglets et des deux sections de l'Accueil (Personnages, Lieux) ;
- l'absence d'erreur d'installabilité PWA dans Chrome.

Le serveur local doit tourner (voir plus haut). Ensuite :

```sh
npm install playwright   # une fois
node tests/qa.js         # ou HISTOSWIP_URL=http://localhost:8765/ node tests/qa.js
node tests/batailles.js  # onglet Batailles : données, carte, fiche, animations, filtres, lien Régions, hors ligne, mouvement réduit
node tests/theme-audio.js  # thème clair/sombre/auto, contrastes AA de tous les écrans, mode audio (synthèse vocale simulée)
node tests/frise.js        # frise : données, ouverture de chaque fiche, filtres, vue compacte, audio, sombre, 320 px, hors ligne, défilement CPU ×6 ; V6 : rendu à la demande, 300 événements factices
node tests/personnages.js  # personnages : données, grille, filtres, fiche, audio, liens croisés, frise, 7 époques dans tous les onglets, hors ligne
node tests/lieux.js        # lieux de mémoire : données, crédits, grille, filtres, fiche, audio, liens croisés, frise inchangée, hors ligne
node tests/parcours.js     # audit : focus des fiches au clavier, injection HTML, 320-1920 px, mémoire sur 2 tours
node tests/a11y.js         # V2.2 : axe-core sur 35 écrans + 5 états du Défi + 2 du mode Au hasard + 4 fiches en écoute continue × 2 thèmes, nom accessible = texte visible, main + h1, Échap, carte des batailles (axe-core : npm i -g axe-core)
node tests/perf.js         # V2.1 : 0 requête externe (polices auto-hébergées), CLS de l'Accueil, scripts différés, cache des polices
node tests/defi.js         # V3.2 : Défi : tirage, score, XP, série, retours, chronomètre (horloge simulée), révision, localStorage, clavier, Échap, sombre, audio
node tests/hasard.js       # V4.1 : Au hasard : pool (5 sources), mélange, navigation, fenêtre du DOM, XP, série, quiz, Voir la fiche et retour, audio, sombre, axe-core
node tests/audio-continu.js  # V4.2 : écoute continue : 82 fiches, lancement, enchaînement, synchro voix/animation, pause/reprise, arrêts, fin, 🔊, sans voix, mouvement réduit, axe-core ; V4.3 : introduction lue, étapes au clavier
node tests/cross-browser.js  # V4.3 : 5 parcours critiques sur Chromium, WebKit et Firefox (moteurs absents ignorés, STRICT=1 pour exiger les trois)
node tests/aria.js           # V4.3 : arbre d'accessibilité (getByRole, ariaSnapshot) : repères, h1, noms, onglet actif, live, dialogue, étapes
node tests/relecture.js      # V4.3 : export des contenus (tools/audit-contenu.mjs) et page de relecture (tools/relecture.html)
```

**Autres navigateurs.** `tests/cross-browser.js` lance les mêmes 5 parcours (Accueil → carte → retour ; Frise → Austerlitz → fiche → retour ; Bataille → « Écouter tout » ; Personnages → fiche → retour ; Défi → partie complète) sur chaque moteur installé. Pour installer WebKit et Firefox (réseau ouvert, une fois) : `npx playwright install webkit firefox` (sous Linux : `npx playwright install --with-deps webkit firefox`), puis `STRICT=1 node tests/cross-browser.js`. ⚠️ Le WebKit de Playwright n'est pas Safari iOS : même moteur de rendu, mais ni l'interface de Safari, ni la PWA lancée depuis l'écran d'accueil, ni la voix d'iOS, ni le vrai tactile. Le protocole manuel ci-dessous reste nécessaire.

Avant une pull request qui touche au contenu, `node tools/verif-textes.mjs origin/main` compare tous les textes de `data/*.json` à `main` : il échoue si un texte change sans correction tracée dans `tools/sources/divergences-v33.mjs` ou `divergences-v33-suite.mjs` (deux sources indépendantes au moins).

`tests/theme-audio.js` remplace la synthèse vocale par une version simulée (voix configurables, énoncés enregistrés). Le test peut ainsi vérifier ce qui est lu, la pause, la reprise et l'arrêt, sans dépendre des voix de la machine. Un dernier test interroge la vraie synthèse du navigateur et vérifie seulement que rien ne plante. Le Chromium sans interface des tests n'a aucune voix : l'écoute réelle se vérifie sur un téléphone.

## Tests sur appareil réel

Protocole manuel, à refaire avant chaque version publiée (environ 45 minutes). Notez pour chaque ligne ✓, ✗ (avec une capture) ou « non testé », l'appareil, la version du système et du navigateur, et reportez les ✗ dans MANQUES.md.

**1. Android (Chrome), installation et hors ligne**
1. Ouvrir l'adresse de l'app dans Chrome, menu ⋮ → « Installer l'application ». L'icône HistoSwip apparaît sur l'écran d'accueil (icône adaptative ronde, sans bord blanc).
2. Lancer depuis l'icône : plein écran, sans barre d'adresse, fond crème au démarrage.
3. Parcourir les 5 onglets, ouvrir une fiche Personnage et une fiche Lieu (photos affichées).
4. Mode avion, fermer l'app, la rouvrir : les 5 onglets, une fiche bataille et une photo de lieu s'affichent.
5. Thème : passer le téléphone en mode sombre ; l'app suit en « Auto ».

**2. Voix (Android et iOS)**
1. Paramètres de l'app : une voix française est proposée (sinon installer « Synthèse vocale Google », langue française).
2. Une carte de l'Accueil : 🔊 lit le titre et le texte ; pause et reprise.
3. Une bataille : « ▶️ Écouter tout » enchaîne les 5 étapes, le schéma bouge pendant la voix ; pause au milieu d'une phrase, reprise au mot près (ou au début de la phrase).
4. Un personnage : « Écouter tout » lit « Nom. Rôle. » puis l'étape 1 ; toucher l'étape 4 arrête et la prend comme départ.
5. Défi avec « Lecture automatique » : le chronomètre attend la fin de la lecture.

**3. iPhone / iPad (Safari)**
1. Ouvrir dans Safari, Partager → « Sur l'écran d'accueil ». Lancer depuis l'icône : plein écran, écran de démarrage crème avec le logo.
2. Mêmes parcours qu'Android (onglets, fiches, Défi, Au hasard) ; vérifier le glissement vertical des cartes et le pincement sur la carte des batailles.
3. Hors ligne : mode avion, relancer depuis l'icône.

**4. Lecteurs d'écran**
- *VoiceOver (iOS)* : Réglages → Accessibilité → VoiceOver. Balayer de gauche à droite sur l'Accueil : « HistoSwip, titre de niveau 1 », puis les boutons Commencer, Défi, Au hasard. Ouvrir l'onglet Frise : l'onglet actif est annoncé « sélectionné » ou « page actuelle ». Dans une fiche Personnage, « Écouter tout » puis double-toucher une étape : « Départ de l'écoute : étape N sur 5 ». Défi : le chronomètre et « Plus que 5 secondes » sont annoncés ; la confirmation de sortie garde le focus.
- *TalkBack (Android)* : Paramètres → Accessibilité → TalkBack. Mêmes vérifications ; en plus, le rotor « Titres » saute d'un titre à l'autre, et Retour (geste) ferme la fiche ouverte en rendant le focus à sa vignette.
- *Clavier physique (ordinateur ou tablette)* : Tab parcourt tout sans piège, contour de focus visible, Échap ferme les fiches et le Défi.

**5. Ordinateur** : Safari (macOS) et Firefox : les 5 parcours de `tests/cross-browser.js` à la main, à 1280 px et à 375 px.

## Relecture humaine

Pour une relecture par un historien (V4.3) :

1. `node tools/audit-contenu.mjs` exporte les 1 493 contenus affichés (128 cartes de l'Accueil, 865 cartes des Régions, 140 étapes de bataille, 190 étapes de personnage, 170 étapes de lieu) dans `tools/relecture/contenus.csv` (tableur, séparateur « ; ») et `tools/relecture/contenus.json`. Chaque ligne donne le texte exact, la ou les sources (libellé et URL), le statut de la source et, quand un lot de sourcing l'a relevé, le passage de la source qui couvre le contenu (79 contenus) ou la raison pour laquelle il est resté sur Wikipédia. Rien n'est inventé : sans passage relevé, la colonne est vide.
2. `python3 -m http.server 8000` à la racine, puis http://localhost:8000/tools/relecture.html : le contenu à gauche, la source et le passage à droite (bouton pour afficher la page de la source, sinon lien dans un nouvel onglet), boutons ✓ juste, ✗ erreur, ? à vérifier et un commentaire. Filtres par onglet, statut et verdict ; raccourcis 1, 2, 3, j, k. Les verdicts restent dans le navigateur (`localStorage`, clé `histoswip:relecture`) et s'exportent en JSON.
3. Un ✗ ne change pas le texte de l'app : la correction suit la règle des 2 sources indépendantes et passe par `tools/sources/divergences-*.mjs` (contrôlé par `node tools/verif-textes.mjs origin/main`).

## Suivi des manques

[MANQUES.md](MANQUES.md) liste tout ce qui manque, reste incertain ou a été reporté : cases vides, divergences non tranchées entre sources, sources inaccessibles, cartes et fiches encore sourcées par Wikipédia seule, points incertains, améliorations reportées. Un résumé en tête donne le total, le nombre d'éléments par priorité et la prochaine étape recommandée.

- Depuis le lot V4.3, le fichier ne garde que **ce qui n'a pas pu être traité**. Chaque élément a un identifiant (C1, D1, S1…), une description, le ou les onglets concernés, une priorité (haute, moyenne, basse), un statut (« à faire par Tim », « hors de portée », « accepté tel quel (pas de consensus) ») et une colonne « Traitement tenté » qui dit ce qui a été essayé.
- **Un élément traité sort du fichier** avec une trace dans [AUDIT.md](AUDIT.md) (« V4.3 — Items de MANQUES.md traités » pour ce lot) et une mention dans le CHANGELOG ; un manque découvert y est ajouté. `node tools/build-manques.mjs` échoue si un identifiant disparaît sans trace dans AUDIT.md, ou si une divergence tranchée reste dans MANQUES.md.
- La section 4 (« Fiches restées sur Wikipédia ») et les compteurs du résumé sont recalculés par `node tools/build-manques.mjs` à partir de `data/*.json` et de `MANQUES.md`, qui écrit aussi les bilans de divergences de SOURCES.md. Les autres sections sont écrites à la main.

## Limites connues

Limites assumées de l'app ; le détail et les mesures sont dans [AUDIT.md](AUDIT.md).

- **Cases vides** : quand aucune source fiable n'a été trouvée, la case reste vide plutôt que d'être devinée. Depuis le lot V4.3, toutes les cases de préfets sont remplies, mais certaines restent marquées « partiel » ou « déduit » (Nord et Liamone en 1800, sept premiers préfets de région déduits d'une liste) : voir MANQUES.md, C5 à C7. La liste complète est dans [SOURCES.md](SOURCES.md#cases-vides-limites-assumées).
- **Sources** : beaucoup de cartes reposent sur un article de Wikipédia en français. Les ouvrages, l'Encyclopædia Universalis ou des sites officiels complètent certaines fiches (batailles, personnages, lieux, préfets).
- **Relecture** : pas de relecture humaine complète. L'audit a relu 28 contenus tirés au hasard ; les outils de relecture par un historien sont prêts (voir « Relecture humaine »).
- **Liens non testables** : 84 liens (Universalis, Larousse, Légifrance…) n'ont pas pu être vérifiés depuis l'environnement de test, dont le réseau les bloque. Ils fonctionnent depuis l'app.
- **Navigateurs et appareils** : testé dans Chromium (Pixel 7 émulé) et sur un téléphone Android. `tests/cross-browser.js` est prêt pour WebKit et Firefox, mais ces moteurs n'ont pas pu être téléchargés dans l'environnement de test : **iOS / Safari et Firefox restent à tester** (protocole « Tests sur appareil réel »).
- **Lecteurs d'écran** : pas testé avec VoiceOver ni TalkBack. L'accessibilité est vérifiée par axe-core, au clavier et par l'arbre d'accessibilité de Chromium.
- **Audio** : la voix dépend de la synthèse vocale installée sur l'appareil ; l'écoute réelle n'est vérifiée que sur Android. L'écoute continue (V4.2) n'est testée qu'avec une synthèse simulée.
- **Carte** : les tracés sont faits à la maille des départements actuels, donc approximatifs ; les infobulles se calculent à la date exacte.
- **Schémas de bataille** : reconstitutions pédagogiques, pas à l'échelle.
- **Frise** : 60 images/s en médiane en vue liste avec le processeur bridé ×6, 47 à 50 au 95e centile, à 196 comme à 300 événements (mesure sans interface, indicative ; détail et protocole dans AUDIT.md, « V6 ») ; l'à-coup de 60 à 100 ms dû à la mise à jour des 178 boutons audio est supprimé en V4.3.

## Structure

```
AUDIT.md              rapport d'audit du lot 5 (accessibilité, performance, liens, PWA, relecture)
index.html            écrans : accueil, flux, fin de session, sources, paramètres, onglets
theme.css             toutes les couleurs : thème clair (:root) et sombre ([data-theme="dark"])
theme.js              thème clair / sombre / auto (chargé avant les styles)
audio.js              mode audio : synthèse vocale, bouton « Écouter », lecture automatique
audio-continu.js      écoute continue des fiches à étapes (« Écouter tout »), synchronisée avec l'animation
audio-continu.css     styles du bouton « Écouter tout » et de l'étape lue
styles.css            styles (palette crème, accent ambre), sans couleur en dur
app.js                logique : chargement, flux, XP, série, progression, sauvegarde
map.js                onglet Carte : curseur, tracés, infobulles
regions.js            onglet Régions : liste, région, départements
batailles.js          onglet Batailles : carte du monde, filtres, liste, fiche, animations
batailles.css         styles de l'onglet Batailles
frise.js              onglet Frise : liste verticale, vue compacte, filtres, ouverture des fiches
frise.css             styles de l'onglet Frise et du bouton « ← Frise »
epoques.js            les 7 époques communes à tous les onglets
personnages.js        section Personnages : grille, filtres, recherche, fiche, liens croisés
personnages.css       styles des Personnages et des tuiles « Explorer » de l'Accueil
assets/images/personnages/  portraits WEBP (Wikimedia Commons, crédits dans SOURCES.md)
lieux.js              section Lieux de mémoire : grille, filtres, recherche, fiche, liens croisés
lieux.css             styles des Lieux de mémoire
defi.js               mode Défi : tirage, chronomètre, score, XP, révision espacée, historique
defi.css              styles du Défi et de son bouton sur l'Accueil
data/defi-config.json réglages du Défi (nombre de questions, répartition, chrono, XP, révision)
hasard.js             mode Au hasard : pool unifié, mélange, flux sans fin, fenêtre du DOM, XP
hasard.css            styles du mode Au hasard et de son bouton sur l'Accueil
data/hasard-config.json réglages du mode Au hasard (XP, taille de la fenêtre, sources)
assets/images/lieux/  photos WEBP des lieux (Wikimedia Commons, crédits dans SOURCES.md)
data/lieux.json       lieux : fiches, photos, sources (généré par tools/build-lieux.mjs)
data/main.json        contenu historique et sources
data/frise.json       frise : points de navigation vers les fiches (généré par tools/build-frise.mjs)
data/personnages.json personnages : fiches, portraits, sources (généré par tools/build-personnages.mjs)
data/map.json         carte : tracés clés, chefs d'État, fiefs, préfets, sources
data/map-geo.json     contours des départements (topologie simplifiée)
data/regions.json     onglet Régions : régions, départements, cartes, sources
data/batailles.json   onglet Batailles : batailles, récits, schémas tactiques, sources
data/batailles-geo.json  fond de carte du monde (Natural Earth, simplifié)
tools/                générateurs : contours, regions.json (+ lots dans tools/regions/), frise.json (+ sélection dans tools/frise/)
tests/qa.js           test de bout en bout (Playwright)
tests/batailles.js    tests de l'onglet Batailles (Playwright)
tests/theme-audio.js  tests du mode sombre et du mode audio (Playwright)
tests/frise.js        tests de l'onglet Frise (Playwright)
tests/personnages.js  tests des Personnages et des 7 époques (Playwright)
tests/lieux.js        tests des Lieux de mémoire (Playwright)
tests/parcours.js     tests des parcours critiques de l'audit (Playwright)
tests/a11y.js         tests d'accessibilité WCAG A : axe-core, noms accessibles, titres, Échap (Playwright + axe-core)
tests/aria.js         arbre d'accessibilité : rôles, noms, états (Playwright getByRole, ariaSnapshot)
tests/cross-browser.js  5 parcours critiques sur Chromium, WebKit et Firefox
tests/relecture.js    export des contenus et page de relecture
tools/audit-contenu.mjs  export des 1 493 contenus pour la relecture (CSV, JSON)
tools/relecture.html  page de relecture humaine (✓ ✗ ?, localStorage, export JSON)
tools/relecture/      contenus exportés (générés)
CHANGELOG.md          journal des grandes versions
AUDIT.md              audit (accessibilité, performance, liens, sécurité…) et suivi V2
tests/perf.js         tests de performance et RGPD : polices locales, 0 requête externe, CLS (Playwright)
assets/fonts/         polices auto-hébergées en WOFF2 (licence OFL, voir SOURCES.md)
SOURCES.md            récapitulatif des sources par période, carte et région
icons.js              pictogrammes vectoriels
manifest.webmanifest  manifeste PWA
sw.js                 service worker (hors ligne)
icons/                icônes de l'application
```
