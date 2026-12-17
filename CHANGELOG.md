# Journal des versions

Les grandes étapes de HistoSwip, de la plus récente à la plus ancienne. Le détail de chaque étape est dans la pull request indiquée. Le numéro de cache est celui du service worker (`sw.js`) : il change à chaque version pour que les appareils installés reçoivent la mise à jour.

## V7-quinquies — Lieux : bouton « Voir dans la frise » (17/12/2026, cache v46)

- Les 34 fiches Lieux complètes ont, comme les fiches Personnages, un bloc « 🕰️ Frise » avec le bouton « Voir dans la frise » et la date de l'événement. Le bouton ouvre la frise sur l'événement du lieu (mis en évidence, focus dessus) ; « ← Frise » fonctionne depuis la fiche rouverte. Les 32 fiches courtes, hors de la frise, n'ont pas ce bouton.
- Frise ouverte sur un événement (depuis une fiche Lieu ou Personnage) : l'événement est maintenant bien centré à l'écran. Il arrivait en bas, à moitié visible, parce que les cartes au-dessus n'ont qu'une hauteur estimée tant qu'elles ne sont pas affichées ; la frise recentre l'événement pendant quelques images, comme pour « Aller à » (`frise.js`).
- Donnée : champ `friseLien` des fiches de `data/lieux.json`, recopié de la frise par `tools/build-lieux.mjs` (contrôlé par `tools/verif-textes.mjs`). La frise et les textes des fiches ne changent pas.

## V7-quater — Frise : les 34 lieux de mémoire (16/12/2026, cache v45)

- **31 lieux ajoutés à la frise** (196 → 227 événements) : tous les lieux complets y sont désormais, avec les 3 des lots V5. Date : début de construction (Versailles 1661, Chambord 1519), période d'occupation (Lascaux, il y a environ 21 000 ans ; Alésia, 52 av. J.-C.) ou inauguration (Centre Pompidou, 31 janvier 1977), toujours tirée de la fiche, sans la modifier. Titre : nom du lieu ; contexte : résumé ; source : article de Wikipédia de la fiche. Données : `tools/frise/lieux-v7q.mjs` ; choix et cas ambigus : SOURCES.md, « Bilan du lot V7-quater ».
- Le filtre « Lieux » de la frise affiche les 34 événements. Les 32 fiches courtes restent hors de la frise ; les 196 événements existants ne changent pas.
- **« ← Frise » sur les fiches Lieux** : le bouton restait caché sur une fiche Lieu ouverte depuis la frise (écran absent de la liste des fiches de la frise depuis le lot V5). Corrigé dans `app.js`.

## V7-ter — Lieux de mémoire : 12 fiches courtes de plus et 3 dates revues (16/12/2026, cache v44)

- **12 fiches courtes** ajoutées, les bâtiments reportés de la V7-suite : monastère de Brou, abbayes d'Aurillac, de Tournus, de Clairvaux, de Saint-Maur-des-Fossés (démolie en 1751), de Royaumont et de Gellone, Cité de la gastronomie de Dijon, château de Valençay, citadelle et palais des Gouverneurs de Bastia, mémorial des libres et citoyens de Cayenne. La grille passe à 66 lieux (34 fiches + 32 fiches courtes). Le mémorial de Cayenne, sans photo libre, a un schéma et renvoie à l'écran de la Guyane. Données : `tools/lieux/courtes-v7t.mjs`.
- **Carte du théâtre d'Orange** (Régions, pac-3) : « Ier siècle av. J.-C. » devient « Ier siècle apr. J.-C. » (France.fr et World History Encyclopedia).
- **Viaduc de Garabit** : « Construit de 1880 à 1884, mis en service en 1888 » (Wikipédia et Structurae), POP en divergence. **Pont Valentré** : la notice POP (XVIe siècle) est citée et documentée. Décisions : `tools/sources/corrections-v7-ter.mjs`.

## V7-suite — Lieux de mémoire : dates corrigées et 20 fiches courtes (16/12/2026, cache v43)

- **6 lignes de dates** revues sous le nom des fiches : Chartres (1194 – vers 1225), Vaux-le-Vicomte (1656 – 1661), Opéra Garnier (1862 – 1875) et Mémorial de la Shoah (30 octobre 1956) corrigés sur 2 sources indépendantes ; citadelle de Bonifacio (1187 selon Wikipédia, 1195 selon le CNES) et Panthéon (1757 ou 1764 ; 1789-1790) affichent les deux valeurs, chacune avec sa source. Les numéros des sources s'affichent après la ligne. Décisions : `tools/sources/dates-v7-suite.mjs`.
- **20 fiches courtes** dans la grille des Lieux (étiquette « Fiche courte ») : bâtiments cités dans des cartes de l'Accueil et des Régions (Notre-Dame de Paris, palais des papes, théâtre d'Orange, cathédrales d'Amiens et de Bourges, basilique de Saint-Denis, châteaux d'Amboise, de Blois, de Chantilly, de Rambouillet et de Montségur, abbayes de Fontevraud, de Moissac et aux Hommes, citadelle de Besançon, viaduc de Garabit, pont Valentré, Parlement de Bretagne, palais des ducs de Bourgogne, Mémorial de l'abolition de l'esclavage). Chacune : photo Commons, construction sur 2 sources (divergences affichées), commune, département et région, époque, notice POP, lien vers la carte d'origine et vers Régions, 🔊 court (nom et dates). Pas de récit ni d'écoute continue. Données : `tools/lieux/courtes-v7s.mjs`.
- 12 autres bâtiments de la liste sont reportés au lot V7-ter (MANQUES.md, A22) ; 8 avaient déjà une fiche complète. Tuile de l'Accueil : 54 lieux. Les fiches courtes n'entrent ni dans la frise, ni dans le hasard, ni dans le Défi.

## V7 — Lieux de mémoire : dates de construction (16/12/2026, cache v42)

- Chaque fiche Lieu affiche dans son en-tête, sous les dates, une ligne **Construction** (25 bâtiments et édifices), **Période** (4 sites naturels ou archéologiques : Lascaux, Carnac, Alésia, Omaha Beach) ou **Inauguration** (5 lieux contemporains : Mémorial de Verdun, Mémorial de la Shoah, Centre Pompidou, MuCEM, Mémorial ACTe), avec ses renvois de sources.
- Chaque date s'appuie sur 2 sources indépendantes au moins : Wikipédia et la notice Mérimée (POP) pour les bâtiments, complétées par Larousse, Universalis, les discours de l'Élysée, le ministère de la Culture ou le site du gestionnaire. Quand les sources divergent (14 lieux), la fiche affiche les deux valeurs avec leur source.
- Aucun texte existant n'est modifié (`tools/verif-textes.mjs` compte les ajouts V7 à part). Décisions et passages lus : `tools/sources/construction-v7.mjs` ; tableau : SOURCES.md, « Bilan du lot V7 » ; AUDIT.md, « V7 » ; MANQUES.md, D28.

## V6-suite — Frise : recherche et saut à une époque (16/12/2026, cache v41)

- **Recherche par mot-clé** en tête des filtres de la Frise : titre et contexte, sans tenir compte des accents ni des majuscules, combinable avec les autres filtres, comptée dans « Réinitialiser », gardée pendant la session. Filtrage à la frappe en 13 ms (56 ms avec le processeur bridé ×4 ; 23 ms au pire à 300 événements factices).
- **Aller à une époque** : 7 boutons sous le compteur, dans la vue Liste et dans la vue compacte. Un saut, pas un filtre : la frise défile jusqu'au début de l'époque, dont le titre (ou le premier événement) reçoit le focus.
- `SOURCES.md` : la méthode de la Frise indique désormais « 300 au plus ».
- Le filtre par siècle, proposé puis écarté par Tim, n'est pas codé.

## V6 — Frise 2.0 : plafond de 300 événements (16/12/2026, cache v40)

- Plafond de la Frise relevé de 200 à 300 événements dans `tools/build-frise.mjs` (refus d'un total hors de 100-300). Les 196 événements existants ne changent pas : le plafond est une contrainte de génération, pas un objectif à remplir.
- Performance mesurée avant de coder, avec une frise factice de 300 événements (jamais enregistrée) et le processeur bridé ×6 : 60 images/s en médiane, mais 47 à 49 au 95e centile, sous le seuil de 50 fixé pour le lot. Rendu à la demande ajouté dans la vue Liste : cartes « légères » complétées à l'approche de l'écran (`IntersectionObserver`) et allégées quand elles s'en éloignent. Mesures avant/après dans AUDIT.md (« V6 »).
- Recherche dans la page, ordre de tabulation, retour « ← Frise » au même endroit, 🔊 Écouter et sélecteur d'onglets inchangés pour l'utilisateur ; une carte qui reçoit le focus est complétée aussitôt.
- Écoute : un bouton 🔊 inséré après coup ne relance plus la mise à jour de tous les boutons de la page (seul le nouveau est réglé).
- Vue compacte : vérifiée à 300 points, aucune étiquette ne se chevauche aux 4 niveaux de zoom ; inchangée.
- `tests/frise.js` : contrôles du rendu à la demande, à 196 puis à 300 événements.

## V3.1d-pilote — Sources locales des Régions (16/12/2026, cache v39)

- Pilote sur 13 départements (un par région) : 93 cartes sourcées par Wikipédia analysées dans les sites de villes, POP / Mérimée, archives, sites institutionnels et Larousse.
- 9 cartes changent de source (texte inchangé) : Bron (rattachement de 1852), préfectures de la Côte-d'Or et de la Seine-Maritime, Cité de la gastronomie de Dijon, Notre-Dame de Paris (notice Mérimée), résidence de François Ier (musée Carnavalet), comté de Toulouse en 1271, édit de Nantes, peste de Marseille (FranceArchives). La Frise suit pour la peste de 1720.
- Taux de couverture 9,7 % : sous le seuil de 10 %, l'extension aux autres cartes est abandonnée (MANQUES.md, section 7). 5 écarts de dates ou de chiffres relevés dans AUDIT.md, sans correction.
- Cache v39 : v38 est pris par la correction des tuiles de l'Accueil, fusionnée avant ; le numéro v37 réservé à ce lot n'a pas été publié.

## Accueil : nombres des tuiles Explorer (16/12/2026, cache v38)

- Les tuiles « Personnages » et « Lieux de mémoire » de l'Accueil affichent 38 fiches et 34 lieux (elles indiquaient encore 31). Ces nombres sont désormais écrits par `tools/build-personnages.mjs` et `tools/build-lieux.mjs` à partir des données, et contrôlés par `tests/lieux.js`.
- Cache v38 : v37 est réservé au lot V3.1d (sources des Régions), mené en parallèle.

## V5-suite — Enrichissement ciblé, suite (15/12/2026, cache v36)

- Batailles (24 → 28) : Ivry (14 mars 1590, guerres de Religion), Chesapeake (5 septembre 1781, navale), Isly (14 août 1844, coloniale), Sedan (1er septembre 1870), avec schémas animés ; Ivry (Eure) et Sedan (Ardennes) renvoient à Régions.
- Personnages (34 → 38) : Angélique du Coudray, Sophie Germain, Jeanne Villepreux-Power, Marthe Gautier.
- Lieux de mémoire (32 → 34) : fort Delgrès (Basse-Terre, Guadeloupe) et habitation Clément (Le François, Martinique).
- Frise (186 → 196) : les 10 nouveaux contenus.
- Dates et effectifs comparés sur deux sources ; écarts affichés dans les fiches et listés dans AUDIT.md (« V5-suite »).

## V5 — Enrichissement ciblé (15/12/2026, cache v35)

- Batailles (20 → 24) : Crécy (26 août 1346), Anthon (11 juin 1430), Agnadel (14 mai 1509), Héliopolis (20 mars 1800), chacune en 5 étapes sourcées avec schéma animé « Reconstitution schématique à but pédagogique », placée sur la carte du monde ; Crécy et Anthon renvoient à leur département dans Régions.
- Personnages (31 → 34) : Renée Bordereau, Sophie de Sapinaud (médaillon SVG, aucune image libre), Charles Janet.
- Lieux de mémoire (31 → 32) : mémorial national de la prison de Montluc (Lyon), liens vers Régions (Rhône) et Jean Moulin ; c'est le seul lieu présent dans la Frise.
- Frise (178 → 186) : les 4 batailles, les 3 personnages et Montluc ; bouton « ← Frise » sur la fiche d'un lieu.
- Dates et effectifs comparés sur deux sources quand elles existent ; écarts affichés dans les fiches et listés dans AUDIT.md (« V5 »).

## V4.3-suite — Corrections de Tim (15/12/2026, cache v34)

- Struthof (Régions) : « entre 17 000 et 22 000 déportés y meurent selon les sources (17 000 pour le Mémorial officiel, 22 000 pour Chemins de mémoire) ». Le contexte de la Frise ne garde que la première phrase (limite de longueur).
- Siège de La Rochelle (Régions, quiz) : la digue interdit les sorties des navires rochelais et empêche le ravitaillement par les navires anglais (blog Gallica, BnF).
- Paix de Nimègue (Régions) : 1678 maintenu pour la Franche-Comté ; la source de la carte précise « (traités de 1678-1679) ».
- Opéra Garnier et théâtre antique de Lyon : recherche d'une deuxième source pour la reprise de 1872 et la restauration de 1953-1965, sans résultat (voir AUDIT.md).

## V4.3 — Items de MANQUES.md traités (15/12/2026, cache v33)

- MANQUES.md passe de 82 à 36 éléments : 46 sont résolus ou contournés (trace par élément dans AUDIT.md, « V4.3 — Items de MANQUES.md traités ») ; les 36 restants portent une colonne « Traitement tenté ».
- Divergences : 11 traitées. Corrigées : Mémorial ACTe (architectes, granit noir ; « fragments de quartz » retirés), Opéra Garnier (reprise du chantier en 1872), théâtre antique de Lyon (restauré de 1953 à 1965). Confirmées : Chambord, Sacré-Cœur, Tautavel. Documentées : Fontainebleau, MuCEM, Chartres. Sans consensus : Saint-Sernin, Chenonceau. Nouveau `tools/sources/divergences-v43.mjs`.
- Carte : premiers préfets de région de Bretagne, Centre-Val de Loire, Pays de la Loire et Corse remplis ; premiers préfets de 1800 d'Ille-et-Vilaine, Loire-Inférieure et Côte-d'Or confirmés ; Nord (Joubert) affiché « partiel ».
- Accessibilité : étapes des fiches Personnages et Lieux choisies au clavier pour l'écoute continue ; « Écouter tout » lit d'abord l'introduction de la fiche ; logo « Swip » contrasté (4,89:1).
- Défi : avec la lecture automatique, le chronomètre démarre après la lecture de la question (au plus 30 s).
- iPhone : 12 écrans de démarrage (`apple-touch-startup-image`).
- Frise : les boutons audio sont redessinés par lots (à-coup de 60 à 100 ms supprimé).
- Tests : 3 nouvelles suites, `tests/cross-browser.js` (5 parcours, WebKit et Firefox quand ils sont installés), `tests/aria.js` (arbre d'accessibilité), `tests/relecture.js`.
- Relecture humaine : `tools/audit-contenu.mjs` (export CSV et JSON des 1 403 contenus) et `tools/relecture.html` (✓ ✗ ?, sauvegarde locale, export JSON). README : protocole de test sur appareil réel.

## V3.3-suite — Divergences tranchées (15/12/2026, cache v32)

- 12 divergences traitées, chacune vérifiée sur les pages citées : 5 corrections, 2 fiches confirmées, 5 divergences documentées sans changement de texte.
- Mémorial de la Shoah (Lieux) : le monument de 1956 est le « Tombeau du martyr juif inconnu », devenu Mémorial en 1974 (EHNE, Mémorial de la Shoah).
- Mémorial de Verdun (Lieux) : initiative de la fédération « Ceux de Verdun », rejointe en 1959 par le Comité national du souvenir de Verdun de Maurice Genevoix (Mémorial de Verdun, URCAUE Lorraine).
- Siège de La Rochelle (Régions, quiz) : la digue ferme le port aux navires anglais (Larousse, Hérodote).
- Usine de la Rance (Régions, Frise) : inaugurée le 26 novembre 1966 ; la date de mise en service, sans consensus, est retirée.
- Grotte Cosquer (Régions, Frise) : découverte en 1985, déclarée en 1991.
- Confirmés : Mitterrand onze fois ministre (INA, Assemblée nationale) ; Franche-Comté cédée en 1678 (traité du 17 septembre 1678).
- Documentés dans SOURCES.md, textes inchangés : Struthof, Vercingétorix, Aliénor d'Aquitaine, Familistère de Guise, Notre-Dame de Paris.
- Nouveau `tools/sources/divergences-v33-suite.mjs`, appliqué par les générateurs et contrôlé par `tools/verif-textes.mjs`.

## V4.2 — Écoute continue des fiches (15/12/2026, cache v31)

- Nouveau bouton « ▶️ Écouter tout » en haut des 82 fiches à étapes (20 batailles, 31 personnages, 31 lieux) : lecture de toute la fiche d'un seul geste, étape par étape. Il devient « ⏸ Pause » pendant la lecture et « ▶️ Reprendre » en pause, puis revient à « Écouter tout » à la fin (fiche gardée à l'écran).
- Synchronisation : une étape dure max(voix, animation), sans rien couper, puis 300 ms de respiration. Bataille : le schéma tactique joue l'animation de chaque étape ; personnage et lieu : l'étape lue est mise en valeur et amenée à l'écran.
- Pause simultanée de la voix (reprise au mot près, méthode d'audio.js) et des animations (Web Animations). Arrêt au changement manuel d'étape (l'étape choisie devient le point de départ), à Échap, au 🔊, à la fermeture et au changement d'écran ; message discret si la voix tombe en erreur.
- Accessibilité : aria-label commençant par le texte visible, annonce « Étape 2 sur 5 : … » en aria-live, aria-current sur l'étape lue, clavier (Tab, Entrée, Échap) ; avec « réduire les animations », la voix enchaîne sans animation.
- Nouveaux fichiers `audio-continu.js`, `audio-continu.css` (en cache hors ligne) ; `audio.js` accepte des options dans `play()` (`ctl`, `onEnd`, `onError`, `onAbort`), sans changement pour le bouton 🔊. 12e suite `tests/audio-continu.js` ; tests/a11y.js couvre 4 fiches en lecture. README : section « Écoute continue ». MANQUES.md : A19 à A21. Textes des fiches inchangés.

## V4.1 — Mode Au hasard (15/12/2026, cache v30)

- Nouveau mode « Au hasard » : un flux vertical sans fin, tiré dans les 1 075 cartes et fiches de l'app (128 Accueil, 865 Régions, 31 Personnages, 31 Lieux, 20 Batailles), récits et quiz compris. Point d'entrée unique : un bouton vert sauge à icône de dé sur l'Accueil, sous « Défi » et au-dessus d'« Explorer » ; pas de 6e onglet.
- Pool construit à l'ouverture depuis les fichiers existants, sans copie de contenu ; mélange à chaque lancement, fiches réparties sur tout le tour, remélange une fois le pool épuisé. Au plus 30 cartes dans la page à la fois.
- Carte uniforme : badge de l'onglet d'origine et époque, contexte, portrait ou photo en petit, date, titre, texte tel quel, source, « Voir la fiche » (retour au flux sur la même carte), « Écouter ». Quiz jouables dans le flux, avec retour et « Suivant ».
- XP : +1 par carte affichée, +5 par bonne réponse, dans le compteur unique de l'app ; série comptée dès la 1re carte. Compteur discret « N cartes parcourues · +X XP » ; × ou Échap pour quitter.
- Nouveaux fichiers `hasard.js`, `hasard.css`, `data/hasard-config.json` (en cache hors ligne) ; variables `--color-hasard` et `--color-hasard-soft` dans les deux thèmes ; 11e suite `tests/hasard.js` ; tests/a11y.js et tests/theme-audio.js couvrent le nouvel écran. README : section « Au hasard ». MANQUES.md : A16 à A18, A7 résolu.

## V3.2 — Mode Défi (15/12/2026, cache v29)

- Nouveau mode Défi : 10 questions chronométrées (15 s), tirées des quiz existants (5 de l'Accueil, 5 des Régions), sans copie de contenu. Point d'entrée unique : un bouton « Défi » sur l'Accueil, sous « Commencer » ; pas de 6e onglet.
- Retour juste / faux / temps écoulé avec explication et source, « Voir la fiche » vers la carte d'origine (retour au Défi), écran de score (temps, détail des XP, questions manquées, « Recommencer »).
- XP : +5 par bonne réponse, +2 en moins de 5 s, +10 à partir de 8/10, dans le compteur unique de l'app ; série comptée dès une bonne réponse.
- Révision espacée dans le navigateur : 3 questions manquées tirées en priorité par partie, sortie après 2 réussites consécutives, 100 au plus. Historique des 5 dernières parties et meilleur score.
- Accessibilité : clavier complet, Échap avec confirmation (chronomètre en pause), alerte « Plus que 5 secondes » en `aria-live`, chronomètre statique avec « réduire les animations », bouton « Écouter ».
- Nouveaux fichiers `defi.js`, `defi.css`, `data/defi-config.json` (en cache hors ligne) ; nouvelle variable `--color-scrim` (voile de la confirmation) ; 10e suite `tests/defi.js` ; tests/a11y.js couvre 5 états du Défi. README : section « Mode Défi ».

## V3.3 — Divergences prioritaires (15/12/2026, cache v28)

- 6 divergences traitées selon la règle des 2 sources indépendantes : 2 corrigées, 2 fiches confirmées, 2 sans consensus (textes inchangés).
- Napoléon (Personnages) : « il se sacre empereur » devient « il est sacré empereur par le pape Pie VII, puis pose lui-même la couronne sur sa tête » ; Larousse et la Fondation Napoléon s'ajoutent aux sources de l'étape.
- Capitole de Toulouse (Régions, Haute-Garonne) : 1190 est le début des achats de terrains pour la maison commune, et non de la construction ; la carte cite la notice de l'Inventaire général.
- Mont-Saint-Michel (708) et grotte Cosquer (1985) confirmés ; Struthof et Rance restent tels quels, faute de consensus.
- Nouveau `tools/sources/divergences-v33.mjs` (décisions et passages, appliqué par les générateurs), `tools/verif-textes.mjs` (aucun texte modifié hors corrections tracées) ; SOURCES.md (« Lot V3.3 »), AUDIT.md et MANQUES.md mis à jour.

## V3.1c — Sources académiques ciblées des Régions, suivi des manques (15/12/2026, cache v27)

- Régions : 95 cartes ciblées sur 865 (premières cartes de région, chefs-lieux, grands événements, cartes structurantes) comparées à l'Encyclopédie Larousse. 10 cartes couvertes en entier passent sur Larousse ; 85 restent sur Wikipédia, avec la raison pour chacune dans SOURCES.md (« Bilan du lot V3.1c »). Aucun texte modifié. Décisions et passages : `tools/sources/regions-v31c.mjs`, appliqué par `tools/build-regions.mjs`.
- Frise : 3 événements suivent la nouvelle source de leur carte.
- Nouveau fichier MANQUES.md : cases vides, divergences non tranchées, sources inaccessibles, fiches restées sur Wikipédia, points incertains, améliorations reportées, avec priorité et statut ; section 4 et compteurs recalculés par `node tools/build-manques.mjs`. README : section « Suivi des manques ».
- AUDIT.md : bilan V3.1c, 9 écarts Larousse ≠ carte pour la V3.3.
- Correctif : `tools/build-regions.mjs` refonctionne (6 clés de source recopiées dans `tools/regions/urls.txt`, sortie identique).

## V3.1b-suite — Bibliographie séparée, divergences, Lieux de mémoire (14/12/2026, cache v26)

- Personnages et Lieux : les ouvrages cités en fin de fiche, qui n'ont pas été consultés, ne sont plus présentés comme des sources. Ils s'affichent dans un bloc à part, « Pour aller plus loin (bibliographie indicative, non consultée) », sous le bloc « Sources », qui ne liste que les pages lues. README expliqué.
- Les 18 divergences Larousse ≠ fiche relevées en V3.1b ont été revues sur des sources indépendantes : 0 corrigée (aucune confirmée par 2 sources), 14 maintenues, 4 non tranchées (Vercingétorix, Aliénor d'Aquitaine, Napoléon, Mitterrand), documentées dans AUDIT.md (V3.3).
- Lieux de mémoire : les 31 fiches comparées aux sites officiels (CMN, musées, châteaux, UNESCO, POP) et à Larousse ou Universalis. Aucune page ne couvre une fiche entière : toutes restent sur Wikipédia, avec la raison et les pages lues dans SOURCES.md ; 14 écarts notés pour la V3.3. Décisions : `tools/sources/lieux-v31b-suite.mjs`, appliqué par `tools/build-lieux.mjs`.
- Aucun texte de fiche modifié ; Régions non touchées (V3.1c).

## V3.1b — Sources académiques des Personnages (14/12/2026, cache v25)

- Personnages : les 31 fiches comparées paragraphe par paragraphe aux notices Larousse et, pour les fiches contemporaines, à des pages institutionnelles. La fiche Simone Veil, couverte en entier, cite désormais info.gouv.fr et l'Assemblée nationale ; son événement de la frise suit. Les 30 autres restent sur Wikipédia, avec la raison et les étapes déjà couvertes dans SOURCES.md.
- Décisions et passages cités : `tools/sources/personnages-lieux-v31b.mjs`, appliqué par `tools/build-personnages.mjs` (qui refuse une fiche sans décision).
- AUDIT.md : 18 divergences entre Larousse et les fiches, à trancher en V3.3 (textes inchangés) ; ouvrages de référence des fiches non lus signalés.
- Lieux de mémoire reportés au lot V3.1b-suite ; Régions non touchées (V3.1c).

## V3.1 — Sources académiques (14/12/2026, cache v24)

- Accueil : 55 cartes sur 128 passent de Wikipédia à une source académique ou institutionnelle (Larousse 46, dont 1 entrée du Dictionnaire de l'Histoire de France, Assemblée nationale 4, Fondation Charles de Gaulle 2, Conseil constitutionnel 1, Unesco 1, Wikisource 1). Une carte ne change de source que si la nouvelle page contient tous ses faits ; aucun texte n'a changé.
- 72 cartes de l'Accueil et 30 étapes de bataille restent sur Wikipédia, avec la raison pour chacune dans SOURCES.md.
- Frise : 16 événements suivent automatiquement la nouvelle source de leur carte.
- Nouveau générateur `tools/build-sources-accueil.mjs` (sources de `data/main.json` et section Accueil de SOURCES.md).
- AUDIT.md, section D : nouveau décompte des liens et liste des sources inaccessibles.

## V2.3 — Mineurs de l'audit et documentation (14/12/2026, cache v23)

- Contenu : Napoléon III, l'annexion de Nice et de la Savoie est datée (1860, traité de Turin). Haute-Vienne : la carte sur la porcelaine de Limoges est réécrite avec une source précise (kaolin découvert en 1767, première manufacture en 1771).
- 42 liens Wikipédia qui passaient par une redirection pointent vers l'adresse finale, avec le titre actuel de l'article.
- Tuile Personnages : « 31 fiches, de Cro-Magnon à Simone Veil ».
- Rangées de filtres (frise, Personnages, Lieux) : fondu sur le bord droit tant qu'il reste des filtres à droite.
- Sécurité : Content-Security-Policy en balise `meta` (tout est servi par le site lui-même).
- Documentation : ajouter une carte, une bataille, un onglet ou une section ; limites connues ; ce journal.

## V2.2 — Accessibilité WCAG A (14/12/2026, PR #29, cache v22)

- Noms accessibles qui commencent par le texte visible (902 boutons corrigés).
- Un seul `main` pour toute l'app, un `h1` par écran, titres sans saut de niveau.
- Échap ferme l'infobulle de la Carte, les filtres, le choix d'onglet de la frise et les fiches ; le focus revient sur l'élément d'origine.
- Carte des batailles sans contrôle imbriqué. Méta iOS et icône Apple 180 px.
- axe-core : 0 violation sur 35 écrans, en clair et en sombre. Nouvelle suite `tests/a11y.js`.

## V2.1 — Performance et RGPD (14/12/2026, PR #28, cache v21)

- Polices auto-hébergées (Space Grotesk, IBM Plex Sans, IBM Plex Mono) : plus aucune requête vers Google.
- Décalage de mise en page de l'Accueil supprimé (CLS 0,52 → 0). Lighthouse mobile : Performance 99.
- Scripts différés. Nouvelle suite `tests/perf.js`.

## Audit complet (14/12/2026, PR #27, cache v20)

- [AUDIT.md](AUDIT.md) : accessibilité, performance, compatibilité, liens, tests, sécurité, PWA, relecture, documentation.
- 2 problèmes critiques corrigés : focus des fiches Personnages, date de la prise de Lille (1667). Nouvelle suite `tests/parcours.js`.

## Lieux de mémoire (14/12/2026, PR #25 et #26)

- 31 lieux, de Lascaux au MuCEM, avec photo, récit sourcé, audio et liens vers Régions, Batailles et Personnages. Tuile sur l'Accueil.

## Personnages (14/12/2026, PR #24)

- 31 fiches, de Cro-Magnon à Simone Veil, avec portrait, récit en étapes, points débattus et liens croisés. Les 7 époques sont communes à toute l'app.

## Frise chronologique (14/12/2026, PR #23)

- 5e onglet : les grands repères de toute l'app sur une ligne du temps, chacun relié à sa fiche. Vue liste et vue compacte, filtres.

## Mode sombre et mode audio (14/12/2026, PR #22)

- Thème clair, sombre ou automatique ; toutes les couleurs dans `theme.css`, contrastes AA vérifiés.
- Lecture à voix haute des cartes (synthèse vocale du téléphone).

## Batailles (14/12/2026, PR #17 à #20)

- Onglet Batailles : 20 batailles, de Gergovie à Diên Biên Phu, sur une carte du monde, avec un récit en 5 étapes animé sur un schéma tactique. Filtres, liste, lien vers l'onglet Régions.

## Régions et départements (13-14/12/2026, PR #5 à #16 et #21)

- 13 régions, 96 départements et 5 territoires d'outre-mer : 865 cartes, dont 447 quiz. Cases sans source fiable laissées vides et listées dans [SOURCES.md](SOURCES.md).
- Corrections de contenu et préfets (PR #14 à #16), premiers préfets de région (PR #21).

## Carte interactive (13/12/2026, PR #4)

- La France de la Préhistoire à aujourd'hui : tracés par date, souverains, fiefs et préfets en infobulles, hors ligne.

## Lot quiz (13/12/2026, PR #2 et #3)

- Quiz triplés (28 → 84) et barre d'onglets. Service worker qui récupère toujours la dernière version.

## V1 initiale (13/12/2026, PR #1)

- PWA installable : 15 périodes de l'Histoire de France en récits courts et quiz sourcés, XP et série, hors ligne.
