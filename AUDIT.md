# Audit HistoSwip — 14 décembre 2026

Version auditée : `main` après le lot 4 (PR #25) et les corrections Lascaux II / crédits (PR #26), cache `histoswip-v20` après cette PR.
Périmètre : 5 onglets + 2 sections de l'Accueil, soit 993 cartes (128 Accueil + 865 Régions), 20 batailles, 178 événements de frise, 31 personnages et 31 lieux, ~1 233 contenus au total.

> ⚠️ Tim indiquait « 903 cartes » : le décompte réel est 993 (128 + 865), vérifié par `tests/lieux.js`. Le total des contenus est donc ~1 233 et non ~1 163.

Environnement de l'audit : Chromium 1243 sans interface (Playwright), Pixel 7 émulé, serveur local `python3 -m http.server` sans compression. Le site en ligne (timgo211.github.io) n'est pas joignable depuis l'environnement d'audit : toutes les mesures portent sur une copie locale identique à `main`.
**Non testé dans cet environnement** (pas de simulation présentée comme un test) : appareil Android réel, iPhone/iPad, Safari (iOS et macOS), Firefox, BrowserStack, lecteur d'écran réel (VoiceOver, TalkBack), écoute de la synthèse vocale.

## Résumé exécutif

- **Score global : 3,9/5.** Application saine : 0 faille XSS, 0 erreur JavaScript, 0 fuite mémoire, 60 images/s sur 8 écrans sur 9 avec le CPU bridé ×6, 7 suites de tests vertes, dont 1 nouvelle.
- **2 problèmes critiques, corrigés dans cette PR** : le focus clavier se perdait à l'ouverture d'une fiche Personnage ; une date fausse dans la Carte (Lille « conquise en 1668 » au lieu de 1667).
- **9 problèmes majeurs** (V2) : décalage de mise en page au chargement (CLS 0,52), polices Google bloquantes, nom accessible différent du texte visible (902 boutons), un seul `main` et un seul `h1` pour toute l'app, Échap sans effet, carte des batailles à contrôles imbriqués, iOS, Safari et Firefox non testés, appareil Android à reconfirmer, documentation à compléter.
- **14 problèmes mineurs.**
- **Liens** : 0 lien mort ; 532 liens testables sur 532 fonctionnent (100 %), et 84 liens (Universalis, Larousse, Légifrance…) n'ont pas pu être testés depuis le réseau de l'audit.
- **V3.1 (sources académiques)** : 55 cartes de l'Accueil sur 128 citent désormais une source académique ou institutionnelle (Larousse, Assemblée nationale, Conseil constitutionnel, Unesco, Fondation Charles de Gaulle, Wikisource) ; Wikipédia reste la source de 72 cartes de l'Accueil et de 30 étapes de bataille, faute de source accessible qui les couvre en entier (section D).
- **Priorités V2** : réserver la place des blocs de l'Accueil (CLS), auto-héberger les polices, aligner les `aria-label` sur le texte visible, ajouter Échap, tester sur iPhone et sous Firefox.

## Suivi V2

### V2.1 — Performance et RGPD (cache `histoswip-v21`)

| Majeur | Statut | Correction | Vérification |
|---|---|---|---|
| n° 1 — CLS 0,52 sur l'Accueil | ✅ **résolu** | Place réservée aux blocs remplis par `app.js` : ligne d'amorce (`min-height` 1,5 ligne au lieu de 1em, cause du décalage de 7 px qui faisait descendre « Explorer »), rangée des époques (38 px) et liste des chapitres (`100vh` tant qu'elle est vide, ce qui garde le pied de page hors de l'écran) | CLS mesuré 0,405 → 0,001 (Moto G4, réseau lent). Lighthouse mobile : CLS 0 sur 3 passages. `tests/perf.js` : CLS < 0,1 sur 3 passages à 3 tailles |
| n° 2 — Polices Google bloquantes | ✅ **résolu** | Space Grotesk (500, 700), IBM Plex Sans (400, 500, 600), IBM Plex Mono (500) auto-hébergées en WOFF2 dans `assets/fonts/` (sous-ensembles `latin` et `latin-ext`), `@font-face` locales en `font-display: swap`, préchargement de Plex Sans 400 et Space Grotesk 700. Feuille `fonts.googleapis.com` et `preconnect` supprimés. `defer` sur 10 scripts | `tests/perf.js` : 0 requête externe au premier chargement, dans les 7 sections et sur toute la visite ; polices rendues ; hors ligne OK. Lighthouse Performance 99 / 99 / 99 |

Lighthouse 13 mobile après V2.1 (mêmes conditions que la section B) :

| Passage | Performance | Accessibilité | Bonnes pratiques | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| 1 | 99 | 96 | 100 | 100 | 1,7 s | 1,7 s | 10 ms | 0 |
| 2 | 99 | 96 | 100 | 100 | 1,7 s | 1,7 s | 0 ms | 0 |
| 3 | 99 | 96 | 100 | 100 | 1,7 s | 1,7 s | 0 ms | 0 |

Suites de tests après V2.1 : les 7 suites existantes restent vertes (qa, batailles 212, theme-audio 137, personnages 66, lieux 76, parcours 12, frise 86 vérifications), plus la nouvelle `tests/perf.js` (34 vérifications).

> ⚠️ À VÉRIFIER
> - **`theme.js` reste sans `defer`** (11e script) : il pose le thème clair/sombre avant le premier affichage. Différé, il provoquerait un flash du mauvais thème. Il pèse moins de 1 Ko. Lighthouse signale encore environ 0,8 s d'économie possible sur les 6 feuilles CSS (contre 1,6 s avant), non traitée dans ce lot.
> - **À 320 px de large**, le slogan passe sur 2 lignes avec la police de secours puis sur 1 ligne avec IBM Plex Sans : CLS 0,028 (sous le seuil de 0,1). Les autres largeurs mesurées sont à 0,001 ou moins.
> - **Mesures en local**, sur `python3 -m http.server` sans compression : le site en ligne n'est pas joignable depuis l'environnement de test.

### V2.2 — Accessibilité WCAG A (cache `histoswip-v22`)

| Majeur | Statut | Correction | Vérification |
|---|---|---|---|
| n° 3 — Nom accessible ≠ texte visible (902 boutons) | ✅ **résolu** | Chaque `aria-label` reprend d'abord le texte visible, dans l'ordre affiché, puis ajoute ce que l'écran ne montre pas. Frise (liste) : « Bataille d'Austerlitz, 2 décembre 1805, victoire française. Révolution-Empire. Ouvrir dans Batailles. » ; le contexte et les étiquettes d'onglet sortent du bouton (sans changement visible : le bouton couvre toujours toute la carte). Frise (vue compacte, date affichée avant le titre) : « 2 décembre 1805, Bataille d'Austerlitz, victoire française. … » Personnages : « Napoléon Bonaparte, 1769 – 1821, Révolution-Empire, Premier consul (1799-1804), puis empereur des Français (1804-1814 et 1815) ». Lieux : « Château de Versailles, Versailles · Yvelines, Ancien Régime, Yvelines (78) ». Liens croisés des batailles, marqueurs de la carte et renvois de sources : même règle. Les vignettes (photo, portrait) sont `aria-hidden` dans les boutons : leur texte alternatif reste sur la fiche. | axe `label-content-name-mismatch` : 902 → **0**. `tests/a11y.js` : le nom accessible commence par le texte visible pour les boutons et liens des 35 écrans |
| n° 4 — `main` et `h1` | ✅ **résolu** | Un seul `<main id="app-main">` contient les 15 écrans (l'Accueil devient une `section`). Chaque écran a un seul `h1` : titre visible, ou titre masqué visuellement pour la Carte et le flux (nom du chapitre). Les autres titres passent d'un niveau (h3 → h2, etc.) : aucune hiérarchie sautée | axe `landmark-one-main` et `page-has-heading-one` : 66 → **0** ; `heading-order` : 0. `tests/a11y.js` : 1 `main`, 1 `h1` en premier titre, aucun saut de niveau sur les 35 écrans |
| n° 5 — Échap | ✅ **résolu** | Échap ferme, du plus intérieur au plus extérieur : l'infobulle de la Carte, les filtres des Batailles, le choix d'onglet d'un événement de la frise, puis les fiches Batailles, Personnages et Lieux (même effet que Retour). Rien d'ouvert : aucun effet. Le focus revient sur l'élément d'origine (vignette, ligne, marqueur, lien croisé). La fiche Bataille place maintenant le focus sur son titre à l'ouverture, comme les fiches Personnages et Lieux | `tests/a11y.js` : 25 vérifications (3 fiches au clavier, marqueur de la carte, Bataille → Personnage → Bataille → liste, filtres, infobulle, frise, Échap sans effet) |
| n° 6 — Carte des batailles | ✅ **résolu** | `#bat-map` passe de `role="img"` à `role="group"` (non focalisable, le libellé est conservé). Les 20 marqueurs restent focalisables (`role="button"`, `tabindex="0"`) | axe `nested-interactive` : **0** |

Mineurs traités dans ce lot : n° 2 (titres d'étape sous « Récit » : avec le passage à un `h1` par écran, la fiche devient h1 → h2 « Récit » → h3 étapes, soit le même écart d'un niveau que le h3 → h4 demandé), n° 3 (barre de progression et XP du flux dans un repère `region` « Progression de la session », et tout le contenu est désormais dans `main` : axe `region` 18 → 0), n° 4 (`width`/`height` sur les vignettes des fiches de bataille), n° 5 (`icon-maskable-512.png` en cache), n° 6 (`apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`, `apple-mobile-web-app-title`, icône Apple 180 × 180 tirée de l'icône maskable, en cache).

axe-core 4.11 après V2.2, 35 écrans × 2 thèmes (règle `label-content-name-mismatch` activée) : **0 violation**, toutes gravités confondues, hors contraste du logo « Swip » (exempté, mineur n° 1). Captures des 35 écrans comparées avant/après : aucune différence visible (les titres changent de niveau, pas d'apparence).

Lighthouse 13 mobile après V2.2, 3 passages : Performance 99 / 99 / 99, Accessibilité 96 / 96 / 96 (seul point restant : le contraste du logo « Swip », exempté), Bonnes pratiques 100, SEO 100, CLS 0.

Suites de tests après V2.2 : qa, batailles (212), theme-audio (137), personnages (66), lieux (76), parcours (12), frise (86), perf (34) et la nouvelle `tests/a11y.js` (49 vérifications, dont axe-core sur 70 analyses), toutes vertes. Les tests Personnages et Lieux qui figeaient l'ancien format des `aria-label` (« Portrait de … ») ont été mis à jour au nouveau format.

> ⚠️ À VÉRIFIER (V2.2)
> - **Format des noms accessibles** : l'exemple « Napoléon Bonaparte, empereur des Français (1769-1821) » ne passe pas le critère 2.5.3, car le texte visible de la vignette est « Napoléon Bonaparte / 1769 – 1821 / Révolution-Empire » (nom, dates, époque) et doit apparaître en entier et dans cet ordre. Le rôle passe donc à la fin. La frise suit votre format en vue liste ; en vue compacte, la date est affichée avant le titre, donc le nom commence par la date.
> - **Titres d'étape** : ils sont en `h3` sous le `h2` « Récit », et non en `h4` sous un `h3`. C'est la même hiérarchie, décalée d'un niveau par le nouveau `h1` de la fiche.
> - **Lecteurs d'écran réels** (VoiceOver, TalkBack) et **Safari / Firefox** : non testés (aucun dans l'environnement). Échap et les titres ont été vérifiés dans Chromium, au clavier, avec Playwright.
> - L'écran de démarrage iOS (`apple-touch-startup-image`) n'est pas ajouté : il faut une image par taille d'iPhone. À voir avec un test sur iPhone.

### V2.3 — Mineurs et documentation (cache `histoswip-v23`)

| Point | Correction |
|---|---|
| Mineur 9, Napoléon III | « La France gagne Nice et la Savoie après la victoire de Solférino (1859) ; l'annexion est effective en 1860 (traité de Turin). » |
| Mineur 10, Haute-Vienne | Carte réécrite d'après l'article « Porcelaine de Limoges » : « Le kaolin de Saint-Yrieix-la-Perche, découvert en 1767, permet la naissance de la porcelaine de Limoges : la première manufacture y ouvre en 1771. » |
| Mineur 11, README | « cinq onglets et deux sections de l'Accueil (Personnages, Lieux) ». |
| Mineur 12, compteur | La tuile affiche « 31 fiches, de Cro-Magnon à Simone Veil », sur le modèle de « 31 lieux, de Lascaux au MuCEM ». |
| Mineur 13, filtres | Fondu discret (36 px) au bord droit des rangées de filtres tant qu'il reste du contenu ; il disparaît en fin de défilement. Masque CSS, aucune nouvelle couleur. |
| Mineur 14, redirections | Les 42 liens pointent vers l'adresse finale (sources des générateurs, JSON régénérés, SOURCES.md). Nouveau contrôle : 0 redirection. Les libellés de source suivent le nouveau titre ; le texte des cartes est inchangé. |
| Mineur 7, CSP | `<meta http-equiv="Content-Security-Policy">` : tout en `'self'`, `object-src`, `frame-src` et `media-src` à `'none'`. `tests/perf.js` vérifie 0 violation et 0 erreur de console sur l'Accueil, le flux, une bataille, la Carte, la frise et les réglages. |
| Majeur 9, documentation | README : « Contribuer » (carte Accueil/Régions, bataille, onglet ou section, avec exemples réels et tests) et « Limites connues ». Nouveau `CHANGELOG.md` (versions majeures). |
| Acceptés / V3 si pertinent | Mineur 1 (logo), mineur 8 (frise à 54 im/s), 84 liens non testables. |

> ⚠️ À VÉRIFIER (V2.3)
> - **Haute-Vienne** : Turgot n'apparaît plus. La source précise (« Porcelaine de Limoges ») ne le cite pas ; l'article « Turgot » dit seulement qu'il encourage les manufactures de porcelaine, sans date.
> - **Tuile Personnages** : libellé choisi « 31 fiches, de Cro-Magnon à Simone Veil ».
> - **CSP** : `style-src` garde `'unsafe-inline'`, nécessaire aux attributs `style` posés par les modules JavaScript (barres de progression des Régions, positions sur la frise, animations des batailles). Les scripts n'acceptent que `'self'`. Une CSP en `<meta>` ne couvre pas `frame-ancestors` (en-tête HTTP impossible sur GitHub Pages).
> - **Redirections** : seuls les liens et les libellés de source changent. Le texte des cartes garde les anciens noms quand ils sont historiques (ex. « Seine-Inférieure » dans un quiz).

### V3.3-suite — Divergences tranchées (cache `histoswip-v32`)

Douze divergences reprises à partir d'une recherche transmise par Tim ; chaque source proposée a été lue avant d'agir. Détail, passages et liens : SOURCES.md (« Bilan V3.3-suite ») et `tools/sources/divergences-v33-suite.mjs`.

| Item | Décision | Sources lues | Texte modifié |
|---|---|---|---|
| D4 Mitterrand | fiche confirmée (onze) | INA (Serge Berstein), Assemblée nationale | non |
| D8 Mémorial de la Shoah | corrigée | EHNE, dossier de presse du Mémorial de la Shoah | oui : « Tombeau du martyr juif inconnu » en 1956, Mémorial en 1974 |
| D7 Mémorial de Verdun | corrigée | Mémorial de Verdun, URCAUE Lorraine | oui : initiative de « Ceux de Verdun », rejointe en 1959 par le CNSV |
| D26 La Rochelle | corrigée | Larousse, Hérodote | oui : digue qui ferme le port aux navires anglais (le rôle contre les sorties n'est dans aucune page lue) |
| D24 Nimègue | fiche confirmée (1678) | Hérodote, texte du traité (Digithèque MJP) | non : la Franche-Comté est cédée par le traité du 17 septembre 1678 |
| D23 Rance | corrigée | Inventaire général, EDF (lus en V3.3) | oui : inaugurée le 26 novembre 1966, date de mise en service retirée |
| D22 Cosquer | corrigée | ministère de la Culture, Parc national des Calanques (lus en V3.3) | oui : déclaration de 1991 ajoutée |
| D20, D2, D3, D9, D25 | divergences documentées | sources déjà lues (V3.1b à V3.3) | non |

Contrôles : 12 suites vertes ; axe-core 0 violation sur 46 écrans × 2 thèmes ; Lighthouse 13 mobile 98 / 96 / 100 / 100, CLS 0 à 0,0004 sur 3 passages ; `tools/verif-textes.mjs origin/main` : 8 textes modifiés (6 dans les données, 2 recopiés par la frise), tous tracés à 2 sources.

### V4.2 — Écoute continue des fiches (cache `histoswip-v31`)

Nouvelle fonction, sans contenu nouveau : bouton « ▶️ Écouter tout » sur les 82 fiches à étapes (20 batailles, 31 personnages, 31 lieux), lecture enchaînée des étapes synchronisée avec l'animation (voir README, « Écoute continue »). Mesures du 15/12/2026 :

| Contrôle | Résultat |
|---|---|
| Suites de tests | 12 sur 12 vertes, dont la nouvelle `tests/audio-continu.js` (122 contrôles) |
| axe-core | 0 violation sur 46 écrans (42 + 4 fiches en écoute continue : Austerlitz en lecture, Austerlitz en pause, Napoléon en lecture, Versailles en lecture) × 2 thèmes ; 823/823 noms accessibles commencent par le texte visible ; `tests/audio-continu.js` passe aussi axe sur une bataille et un personnage en lecture, en clair et en sombre |
| Lighthouse 13 mobile (3 passages) | Performance 98, Accessibilité 96 (logo seul), Bonnes pratiques 100, SEO 100, CLS 0 / 0 / 0,0004, LCP 1,80 s (identique à la V4.1) |
| Parcours scripté (Pixel 7 émulé, voix simulée) | Austerlitz : 5 étapes enchaînées, schéma synchronisé, voix finie avant l'animation puis l'inverse, pause pendant la voix (reprise au mot près, animations figées) et pendant la respiration, arrêt au point d'étape 4 puis relance depuis l'étape 4, Échap, Retour, fin propre ; Napoléon et Versailles : mise en valeur de l'étape lue, toucher l'étape 4 arrête puis relance depuis l'étape 4, fin propre ; 🔊 inchangé |
| Textes | `tools/verif-textes.mjs origin/main` : 0 texte modifié ; aucun fichier `data/*.json` ni SOURCES.md modifié |

Correctif trouvé par axe-core : en mode sombre, la ligne « Sources » d'une étape mise en valeur (fond ambre) passait sous 4,5:1 ; elle passe au gris foncé (`--color-text-2`) pendant la lecture.

Limites notées dans MANQUES.md : A19 (reprise au début de la phrase si la voix ne signale pas les mots), A20 (choix de l'étape de départ au clavier impossible dans Personnages et Lieux), A21 (écoute réelle sur téléphone à vérifier par Tim). Non testé : vraie voix (le Chromium des tests n'en a aucune), lecteurs d'écran réels, iOS / Safari, Firefox.

### V4.1 — Mode Au hasard (cache `histoswip-v30`)

Nouveau mode, sans contenu nouveau : un flux sans fin tiré dans les 1 075 éléments de l'app (128 cartes Accueil, 865 cartes Régions, 31 Personnages, 31 Lieux, 20 Batailles). Mesures du 15/12/2026 :

| Contrôle | Résultat |
|---|---|
| Suites de tests | 11 sur 11 vertes, dont la nouvelle `tests/hasard.js` (107 contrôles) |
| axe-core | 0 violation sur 42 écrans (40 + 2 états du mode : carte, quiz répondu) × 2 thèmes ; 788/788 noms accessibles commencent par le texte visible ; `tests/hasard.js` passe aussi axe sur l'Accueil, une carte et un quiz répondu, en clair et en sombre |
| Lighthouse 13 mobile (3 passages) | Performance 98, Accessibilité 96 (logo seul), Bonnes pratiques 100, SEO 100, CLS 0,0004 à chaque passage. `main` mesuré dans les mêmes conditions : 99 / 96 / 100 / 100, LCP 1,65 s contre 1,80 s (une feuille de style et un script de plus) |
| Pool | 1 075 éléments, 5 sources, textes identiques aux fichiers de données (contrôle élément par élément) |
| Mélange | un tour = chaque élément une fois ; 364 changements de source sur 1 074 (≈ 361 attendus au hasard) ; corrélation de rang position / période de l'Accueil 0,075 ; fiches à 25 cartes d'écart au plus ; 91 % des séries de 20 cartes couvrent au moins 3 onglets |
| Rendu | mélange + 10 premières cartes en 15 à 17 ms (objectif < 100 ms) ; 30 cartes au plus dans la page après 45 cartes parcourues |
| Session au doigt (20 cartes, gestes tactiles simulés, hasard réel) | 18 Régions, 1 Lieu, 1 Accueil ; 2 quiz répondus (+10 XP) ; « Voir la fiche » sur Vaux-le-Vicomte puis retour sur la même carte ; × : retour à l'Accueil ; +30 XP, série 1 jour, 0 erreur JS |
| Textes | SOURCES.md inchangé ; aucun fichier `data/*.json` de contenu modifié |

Correctif trouvé pendant la session au doigt : avec `overscroll-behavior: contain` sur la carte, un glissement sur la carte ne faisait pas défiler le flux. La règle est retirée ; le geste tactile est couvert par la session ci-dessus (le test au clavier ne le voyait pas).

Limites notées dans MANQUES.md : A16 (80 % de cartes Régions dans le flux), A17 (batailles sans schéma animé dans le flux), A18 (état du flux en mémoire, XP sans plafond). Non testé : lecteurs d'écran réels, iOS / Safari, Firefox, vrai téléphone (limites générales ci-dessous).

### V3.2 — Mode Défi (cache `histoswip-v29`)

Nouveau mode de jeu, sans contenu nouveau : 10 questions chronométrées tirées des 531 quiz existants (84 Accueil, 447 Régions). Mesures du 15/12/2026 :

| Contrôle | Résultat |
|---|---|
| Suites de tests | 10 sur 10 vertes, dont la nouvelle `tests/defi.js` (77 contrôles) |
| axe-core | 0 violation sur 40 écrans (35 + 5 états du Défi : introduction, question, retour, confirmation de sortie, score) × 2 thèmes ; 755/755 noms accessibles commencent par le texte visible |
| Lighthouse mobile (3 passages) | Performance 99, Accessibilité 96, Bonnes pratiques 100, SEO 100, CLS 0,0004 à chaque passage |
| Tirage et rendu | 19 ms au pire sur 20 tirages (objectif < 100 ms) |
| Textes | `tools/verif-textes.mjs origin/main` : 0 texte modifié ; SOURCES.md inchangé |

Limites notées dans MANQUES.md : A13 (batailles sans quiz, non tirées), A14 (la lecture automatique prend sur le chronomètre), A15 (révision et historique propres au navigateur). Non testé : lecteurs d'écran réels, iOS / Safari, Firefox (limites générales ci-dessous).

### V3.3 — Divergences prioritaires (cache `histoswip-v28`)

Six divergences traitées, dans l'ordre demandé : les deux de priorité haute (Struthof, sacre de Napoléon) et quatre divergences de dates. Une fiche n'est corrigée que si 2 sources indépendantes confirment la nouvelle valeur. Le détail des sources et des passages est dans `SOURCES.md` (« Lot V3.3 ») et dans `tools/sources/divergences-v33.mjs`.

| Id | Divergence | Verdict | Sources décisives | Changement |
|---|---|---|---|---|
| D20 | Struthof : 17 000 morts (carte ges-9) ou 22 000 (Larousse) | acceptée, pas de consensus | 17 000 : CERD (struthof.fr) et ministère des Armées (même ministère) ; 19 000 à 20 000 : USHMM ; plus de 22 000 : Archives d'Alsace, Larousse | aucun |
| D1 | Napoléon : « il se sacre empereur » | corrigée | sacre par Pie VII : Larousse, Hérodote ; couronne posée par Napoléon : Fondation Napoléon, World History Encyclopedia | étape 3 de la fiche Personnages : « il est sacré empereur par le pape Pie VII, puis pose lui-même la couronne sur sa tête » ; Larousse et Fondation Napoléon ajoutées aux sources de l'étape, Wikipédia gardée |
| D23 | Rance : 1966 ou 1967 | acceptée, pas de consensus | inauguration du 26 novembre 1966 : Inventaire général, EDF ; mise en service : 1966 (EDF), 1967 (Larousse), progressive de fin 1967 à 1968 (Inventaire) | aucun |
| D22 | Cosquer : entrée trouvée en 1985 ou « inventée en 1991 » | maintenue (fiche confirmée) | 1985 : ministère de la Culture, Parc national des Calanques ; 1991 = déclaration (DRAC) | aucun |
| D27 | Capitole : construction commencée en 1190 | corrigée | 1190 = début des achats d'immeubles et de terrains pour la maison commune : Inventaire général (POP), Ville de Toulouse | carte d31-3 : « En 1190 débutent à Toulouse les achats d'immeubles et de terrains pour constituer la maison commune, le futur Capitole. » ; source : notice de l'Inventaire (avant : Wikipédia) |
| D10 | Mont-Saint-Michel : 708 ou 710 | maintenue (fiche confirmée) | 708 : Universalis, World History Encyclopedia | aucun (carte nor-1 et fiche Lieux) |

Bilan : **2 corrigées, 2 maintenues, 2 acceptées sans consensus**, 0 en suspens. Aucune divergence ajoutée au-delà des 6 demandées : les autres (Vercingétorix, Mitterrand, Chambord, etc.) sont de priorité moyenne ou basse, et Tautavel avait été tranché par Tim le 14/12. Frise : aucun événement touché (le résumé de Napoléon et les cartes de la frise ne changent pas). `node tools/verif-textes.mjs origin/main` : 2 textes modifiés, tous deux tracés, aucun autre.

#### Divergences tranchées en faveur de la fiche

- **Grotte Cosquer (D22)** : entrée trouvée en 1985 (ministère de la Culture : « En 1985, le plongeur professionnel Henri Cosquer découvre à 37 mètres sous l'eau l'entrée d'une galerie » ; Parc national des Calanques : « il découvre en 1985, près du cap Morgiou, la célèbre grotte »). Le « 1991 » de Larousse est la date de la déclaration.
- **Mont-Saint-Michel (D10)** : 708 (Universalis : « en 708, une apparition de l'archange Michel décida l'évêque d'Avranches à construire une église » ; World History Encyclopedia : « La date de fondation du Mont-Saint-Michel - 708 »). Carte nor-1 et fiche Lieux maintenues.

### V3.1c — Sources académiques ciblées de l'onglet Régions (cache `histoswip-v27`)

95 cartes ciblées sur 865 (13 premières cartes de région, 12 chefs-lieux, 65 événements de portée nationale, 5 cartes structurantes), comparées à l'Encyclopédie Larousse (partie en accès libre) avec la règle des 100 % : une carte ne change de source que si la page contient tous ses faits. Aucun texte modifié.

| Catégorie | Ciblées | Source remplacée | Restées sur Wikipédia |
|---|---:|---:|---:|
| Première carte de chaque région | 13 | 0 | 13 |
| Chefs-lieux de région | 12 | 1 | 11 |
| Événements de portée nationale | 65 | 8 | 57 |
| Cartes structurantes | 5 | 1 | 4 |
| **Total** | **95** | **10** | **85** |

- Remplacées (Larousse) : édit de Nantes (pdl-3), Jeanne d'Arc à Rouen (nor-5), Aliénor d'Aquitaine (naq-3), Léonard de Vinci au Clos-Lucé (cvl-6), Saint-Barthélemy (idf-5), Haussmann (idf-8), Lourdes (occ-7), Anne de Bretagne (bre-2), Bonnets rouges (bre-5), serments de Strasbourg (ges-2). Passages cités : `tools/sources/regions-v31c.mjs` ; raison de chaque carte restée : `SOURCES.md`, « Bilan du lot V3.1c ».
- Frise : 3 événements suivent la nouvelle source de leur carte (Jeanne d'Arc à Rouen, Bonnets rouges, Lourdes).
- Les 770 autres cartes Régions ne sont pas analysées (lot V3.1d, listé dans `SOURCES.md` et `MANQUES.md`).
- Constat : les notices Larousse sont trop générales pour les cartes de chef-lieu et de première carte de région (lieux, chiffres, superlatifs absents) ; elles couvrent surtout des événements nationaux bien délimités.
- ⚠️ Correctif de générateur : `node tools/build-regions.mjs` échouait sur `main` depuis la V3.1 (7 clés de source, comme `alesia` ou `jeanne`, étaient lues dans `data/main.json`, d'où la V3.1 les a retirées). Les 6 clés sont recopiées à l'identique dans `tools/regions/urls.txt` ; sur `main`, le générateur reproduit alors `data/regions.json` octet pour octet.

#### Écarts relevés (V3.3, textes inchangés)

| Carte | Sujet | Carte | Larousse |
|---|---|---|---|
| ges-9 | Struthof, morts | environ 17 000 | « On estime que 22 000 déportés y moururent » |
| occ-1 | Tautavel, âge du crâne | 450 000 ans | niveau « de plus de 300 000 ans » |
| pac-1 | Grotte Cosquer | entrée trouvée en 1985 | « Inventée en 1991 » |
| bre-7 | Usine de la Rance | 1966 | 1967 |
| nor-1 | Mont-Saint-Michel, Aubert | 708 | 710 (déjà noté en V3.1b-suite) |
| bfc-7 | Paix de Nimègue | 1678 | « 1678-1679 » |
| idf-4 | Notre-Dame de Paris | chantier lancé en 1163 | première pierre qui « aurait été posée en 1163 » |
| naq-6 | Digue de La Rochelle | pour affamer la ville | contre les vaisseaux anglais |
| d31-3 | Capitole de Toulouse | construction commencée en 1190 | « début du xiiie s. » |

### V3.1 — Sources académiques (cache `histoswip-v24`)

| Onglet | Analysés | Source remplacée | Restés sur Wikipédia |
|---|---:|---:|---:|
| Accueil (cartes) | 127 (+1 déjà au Conseil constitutionnel) | 55 | 72 |
| Batailles (étapes sur Wikipédia seule) | 30 | 0 | 30 |
| Frise (événements issus de l'Accueil) | 35 | 16 (automatique) | 19 |
| Personnages, Lieux, Régions | reportés en V3.1b (voir ci-dessous) | — | — |

Règle appliquée : une carte ne change de source que si la nouvelle page contient tous ses faits. Aucun texte de carte n'a été modifié. Détail et raisons carte par carte : `SOURCES.md`, section « Bilan du lot V3.1 ».

> ⚠️ À VÉRIFIER (V3.1)
> - **Tranchés par Tim le 14/12** : Encyclopédie, Schœlcher, Verdun et Voie sacrée restent sur Wikipédia, texte inchangé (d'Alembert co-dirige jusqu'en 1758 ; titre exact « à la Marine et aux Colonies » ; « 21 février-décembre 1916 » acceptable). Pistes V3 : ajouter « d'Alembert quitte la direction en 1758 » ; nuancer la Voie sacrée en « organisée sur ordre de Pétain par le service automobile » si une source fiable le confirme.
> - **Encyclopédie (lum-q2)** : Larousse écrit que l'Encyclopédie « a été dirigée par Diderot » et que d'Alembert n'a rédigé que le Discours préliminaire. La carte dit « Diderot et d'Alembert dirigent ». Carte laissée sur Wikipédia, texte inchangé : à trancher.
> - **Schœlcher (xix-q1)** : Larousse dit « sous-secrétaire d'État à la Marine », le Sénat « aux colonies, dans le ministère de la Marine ». La carte dit « à la Marine et aux Colonies ». Carte laissée sur Wikipédia.
> - **Verdun (gg-q1)** : la notice Larousse est titrée « février-décembre 1916 » mais sa chronologie dit « 21 février-1er août ». Carte laissée sur Wikipédia.
> - **Voie sacrée (étape Verdun 2)** : Chemins de mémoire attribue l'organisation de la route au service automobile (capitaine Doumenc), alors que l'étape dit que Pétain « organise » la Voie sacrée. Texte inchangé.
> - **Louis XIV (lxiv-1)** : Larousse dit « roi à cinq ans » ; la carte dit 4 ans, ce qui correspond à sa date de naissance (5 septembre 1638, roi le 14 mai 1643). Carte inchangée.
> - **Lascaux** : Universalis Junior situe la fermeture « 43 ans » après la découverte, soit 1983, contre 1963 partout ailleurs (Larousse, site de Lascaux IV). Carte inchangée, Universalis Junior non retenue.
> - **Remplacements à la limite, re-vérifiés à la demande de Tim (14/12)** : rel-3, rel-q2, fra-q2 et emp-q1 sont remis sur Wikipédia. Relecture mot pour mot : Larousse ne date pas l'attentat contre Henri IV (seulement « Le 14 mai, Henri IV décide d'aller rendre visite à Sully ») et n'écrit pas « Paris » ; la notice Carolingiens n'écrit pas « petits-fils de Charlemagne » ; la notice Napoléon Ier ne dit pas que Pie VII « se déplace à Paris ».
> - **Langue** : la décision de l'Unesco (pre-q1) est citée dans sa version anglaise, la seule lue ; le libellé le précise.

### V3.1b-suite — Bibliographie, divergences des Personnages, Lieux de mémoire (cache `histoswip-v26`)

| Onglet | Analysés | Source remplacée | Restés sur Wikipédia |
|---|---:|---:|---:|
| Lieux de mémoire (fiches) | 31 | 0 | 31 |
| Régions | non touchées (V3.1c) | — | — |

- **A. « Pour aller plus loin »** : les ouvrages non consultés (`refN`) des 31 fiches Personnages et des 31 fiches Lieux ne sont plus des sources d'étape. Ils s'affichent dans un bloc séparé, « Pour aller plus loin (bibliographie indicative, non consultée) », après le bloc « Sources », qui ne liste que les pages lues. Aucune étape n'a perdu sa source : chacune garde au moins une page consultée (le générateur le vérifie).
- **C. Lieux** : chaque fiche comparée paragraphe par paragraphe à la page officielle du lieu (gestionnaire, CMN, musée, UNESCO, POP) ou à une notice Larousse ou Universalis. Aucune page ne couvre une fiche entière : les 31 fiches restent sur Wikipédia. 8 étapes sont couvertes dans des fiches restées (liste dans SOURCES.md, « Bilan du lot V3.1b-suite ») ; une bascule étape par étape n'a pas été faite.

#### B. Les 18 divergences Larousse ≠ fiche (méthode de Tim : corriger seulement si 2 sources indépendantes confirment Larousse)

Résultat : **0 corrigée**, **14 maintenues** (fiche confirmée par une source indépendante, ou Larousse seule à diverger), **4 non tranchées** (sources partagées). Aucun texte modifié.

| Fiche | Verdict | Justification |
|---|---|---|
| L'homme de Cro-Magnon | maintenue | Wikipédia (gravettien, 27 680 ± 270 ans BP pour Cro-Magnon 1) s'appuie en note sur D. Henry-Gambier, Bulletins et Mémoires de la Société d'Anthropologie de Paris, 2002 ; Larousse seule dit « aurignacien ». Article de 2002 non lu (OpenEdition refuse la lecture automatique). |
| Vercingétorix | non tranchée | Naissance : « vers 72 » pour Larousse et Universalis (« VERCINGÉTORIX (env. 72-46 av. J.-C.) », « Né vers ~ 72 ») ; « vers 82 » pour Wikipédia (date « retenue par convention », naissance « autour de -80 » d'après Goudineau) et World History Encyclopedia (« 82-46 av. J.-C. »). Date estimée, déjà signalée sur la fiche. Gergovie au printemps : Universalis (« au printemps de 52 avant J.-C. ») confirme la fiche. Six ans de captivité : Larousse seule diverge. |
| Clovis Ier | maintenue | Universalis : « CLOVIS Ier (466 env.-511) » ; Wikipédia : « né vers 466 ». « Coutume germanique » (Larousse) et « coutume franque » (fiche) ne se contredisent pas : les Francs sont un peuple germanique. |
| Aliénor d'Aquitaine | non tranchée | Wikipédia elle-même donne « le 31 mars ou le 1er avril 1204 » : les deux dates sont citables (avis de Tim). « Seize ans » (Larousse) et « une quinzaine d'années » (fiche) : Larousse seule. |
| Philippe Auguste | maintenue | Larousse seule donne « Paris 1165 » ; Universalis ne donne pas le lieu. Fiche gardée (règle : une seule source divergente). |
| Saint Louis | maintenue | Traité de Paris : Larousse donne « 28 mai 1258, ratifié en décembre 1259 », compatible avec « traité de Paris (1259) ». « Peste » (Larousse) ne contredit pas « maladie » ; la fiche signale déjà l'incertitude (dysenterie ou typhus). |
| Jeanne d'Arc | maintenue | Le rôle militaire exact est déjà signalé comme discuté sur la fiche. Capture : Jean de Luxembourg, du camp bourguignon, la livre ensuite aux Anglais, ce que dit la fiche. |
| François Ier | maintenue | La notice Larousse « ordonnance de Villers-Cotterêts » (citée en V3.1) dit « français imposé dans les actes judiciaires », comme la fiche ; la notice François Ier dit « actes officiels ». |
| Jacques Cartier | maintenue | Dictionnaire biographique du Canada (Marcel Trudel), biographi.ca : « the gold ore was nothing but iron pyrites, and the diamonds were quartz » ; « an infusion made from annedda (white cedar) ». Le « cèdre blanc » de Larousse est l'annedda de la fiche. Le mica de Larousse : Larousse seule. |
| Richelieu | maintenue | Larousse seule (Luçon « de 1608 à 1623 », Dupes « 10 novembre 1630 ») ; Universalis refuse la lecture automatique (robots). À revoir en V3.3 avec une seconde source. |
| Louis XIV | maintenue | Décision de Tim (V3.1) ; Larousse elle-même donne la naissance (5 septembre 1638) et le début du règne (14 mai 1643), soit quatre ans. |
| Olympe de Gouges | maintenue | Assemblée nationale (plaquette Olympe de Gouges) : « 14 septembre 1791 : publication de sa brochure « Les Droits de la femme » » ; « 7 mai 1748 : naissance de Marie Gouze à Montauban » ; Wikipédia concorde. Larousse (1792 ; 1748 ou 1755) seule. |
| Robespierre | maintenue | Larousse seule (« par son grand-père maternel »). |
| Napoléon Bonaparte | non tranchée | Larousse : « sacré par le pape Pie VII à Notre-Dame » ; Fondation Napoléon : le couple « est conduit devant l'autel pour recevoir les onctions » puis Napoléon « se saisit de la couronne […] et la pose sur sa tête ». La formule de la fiche « il se sacre empereur » mêle sacre (onction par le pape) et couronnement : reformulation à étudier en V3.3. |
| Victor Hugo | maintenue | Universalis : « À la mi-mars 1831, lorsque paraît […] Notre-Dame de Paris, 1482 » ; Wikipédia concorde. Larousse (« 1831-1832 ») seule. |
| Louis Pasteur | maintenue | Universalis : « l'expérience publique de vaccination anticharbonneuse menée en 1881 par Pasteur à Pouilly-le-Fort » (moutons) ; Yale Journal of Biology and Medicine, « Summary report of the experiments conducted at Pouilly-le-Fort […] 1881 ». Larousse (1882) seule. |
| Jean Moulin | maintenue | J.-L. Panicacci, « La Galerie Romanin », Études héraultaises, 2001 : « des œuvres signées Romanin » (le pseudonyme et la galerie existent tous deux) ; Wikipédia concorde. Parachutage : Larousse seule (« le 1er janvier »). |
| François Mitterrand | non tranchée | Wikipédia : « onze fois ministre sous la IVe République » ; Larousse : « Nommé dix fois ministre » ; Universalis : « Plusieurs fois ministre » ; Élysée : liste partielle. Aucune seconde source ne départage. |

#### V3.3 — Divergences non tranchées

> ⚠️ À TRANCHER (V3.3) : textes inchangés ; une correction demande 2 sources indépendantes. **Mise à jour V3.3 (15/12)** : Napoléon et Capitole corrigés, Mont-Saint-Michel et Cosquer confirmés, Struthof et Rance sans consensus (tableau « V3.3 — Divergences prioritaires » ci-dessus) ; les autres restent à trancher.
> - **Vercingétorix** (Personnages) : Naissance : « vers 72 » pour Larousse et Universalis (« VERCINGÉTORIX (env. 72-46 av. J.-C.) », « Né vers ~ 72 ») ; « vers 82 » pour Wikipédia (date « retenue par convention », naissance « autour de -80 » d'après Goudineau) et World History Encyclopedia (« 82-46 av. J.-C. »). Date estimée, déjà signalée sur la fiche. Gergovie au printemps : Universalis (« au printemps de 52 avant J.-C. ») confirme la fiche. Six ans de captivité : Larousse seule diverge.
> - **Aliénor d'Aquitaine** (Personnages) : Wikipédia elle-même donne « le 31 mars ou le 1er avril 1204 » : les deux dates sont citables (avis de Tim). « Seize ans » (Larousse) et « une quinzaine d'années » (fiche) : Larousse seule.
> - **Napoléon Bonaparte** (Personnages) : Larousse : « sacré par le pape Pie VII à Notre-Dame » ; Fondation Napoléon : le couple « est conduit devant l'autel pour recevoir les onctions » puis Napoléon « se saisit de la couronne […] et la pose sur sa tête ». La formule de la fiche « il se sacre empereur » mêle sacre (onction par le pape) et couronnement : reformulation à étudier en V3.3.
> - **François Mitterrand** (Personnages) : Wikipédia : « onze fois ministre sous la IVe République » ; Larousse : « Nommé dix fois ministre » ; Universalis : « Plusieurs fois ministre » ; Élysée : liste partielle. Aucune seconde source ne départage.
> - **Mémorial ACTe** (Lieux) : Architectes : « Pascal Berthelot, Mickaël Marton et Jean-Michel Mocka-Célestine » (fiche) ; « Pascal Berthelot, Atelier Doré-Marton, Atelier Marc Mimram » (service éducatif du Mémorial ACTe). Façade : « fragments de quartz » (fiche) ; « boîtes de granit noir » (même page).
> - **Mémorial de Verdun** (Lieux) : Initiative : « À l'initiative de l'écrivain Maurice Genevoix » (fiche) ; fédération « Ceux de Verdun » et Gustave Durassié, Genevoix à partir de 1959 (site du Mémorial).
> - **Mémorial de la Shoah** (Lieux) : 1956 : « Mémorial du martyr juif inconnu » (fiche) ; « Inauguration du Tombeau du martyr juif inconnu », le nom de Mémorial venant ensuite (dossier institutionnel du Mémorial).
> - **Familistère de Guise** (Lieux) : Achèvement : « L'ensemble est achevé en 1884 » (fiche) ; Palais social construit de 1859 à 1879 (Inventaire général) ; à vérifier pour l'ensemble (écoles, théâtre, piscine).
> - **Mont-Saint-Michel** (Lieux) : Apparition à Aubert : 708 (fiche, « selon la tradition ») ; 710 (Larousse).
> - **Basilique Saint-Sernin de Toulouse** (Lieux) : Début du chantier roman : « Vers 1080 » (fiche) ; « projetés ou avaient commencé dès 1070 » (Universalis).
> - **Opéra Garnier** (Lieux) : Reprise du chantier : « il reprend après l'incendie de l'ancien opéra Le Peletier, en 1873 » (fiche) ; reprise en 1872, avant l'incendie d'octobre 1873, qui accélère les travaux (Opéra national de Paris).
> - **Château de Chambord** (Lieux) : Achèvement : « Louis XIV fait achever les travaux » (fiche) ; construction terminée sous Henri II (Universalis).
> - **Château de Chenonceau** (Lieux) : Thomas Bohier : « receveur des finances » (fiche) ; « Contrôleur général des Finances » (guide officiel).
> - **Château de Fontainebleau** (Lieux) : Durée : « pendant sept siècles, de Louis VII à Napoléon III » (fiche) ; « more than eight centuries », « 900 years » (site du château, qui compte depuis les premiers séjours royaux).
> - **MuCEM** (Lieux) : Bâtiment : « cube de verre enveloppé d'une résille de béton fibré » (fiche) ; « cube minéral » enserré d'une « fine résille de béton » (plaquette du Mucem).
> - **Théâtre antique de Lyon (Fourvière)** (Lieux) : « entièrement dégagé et restauré à partir de 1933 » (fiche) ; « partially rebuilt during the first half of the twentieth century » (Lugdunum).
> - **Basilique du Sacré-Cœur** (Lieux) : « La première pierre est posée en 1875 » (fiche) ; « Commencée en 1876 » (diocèse de Paris) ; pose de la pierre et début des travaux peuvent différer.
> - **Cathédrale de Chartres** (Lieux) : Vitraux : « environ 2 600 m² » (fiche) ; « une surface de plus de 2000 m² » pour 172 vitraux (Larousse) : compatible, chiffre à sourcer.
> - **Régions (V3.1c)** : 9 écarts Larousse ≠ carte (Struthof, Tautavel, Cosquer, Rance, Mont-Saint-Michel, Nimègue, Notre-Dame, digue de La Rochelle, Capitole de Toulouse), détaillés dans la section V3.1c ci-dessus et dans `MANQUES.md` (D20 à D27, D10).


### V3.1b — Sources académiques des Personnages (cache `histoswip-v25`)

| Onglet | Analysés | Source remplacée | Restés sur Wikipédia |
|---|---:|---:|---:|
| Personnages (fiches) | 31 | 1 (Simone Veil) | 30 |
| Lieux de mémoire | traités en V3.1b-suite (ci-dessus) | — | — |
| Régions | non touchées (V3.1c) | — | — |

Règle appliquée : une fiche ne change de source que si la nouvelle page contient tous ses faits (résumé et chaque étape). 31 notices Larousse lues paragraphe par paragraphe, plus 6 pages institutionnelles pour les fiches contemporaines (Élysée ×2, Assemblée nationale, info.gouv.fr, ministère de la Culture, musée de la Libération de Paris). Seule la fiche Simone Veil est couverte en entier (info.gouv.fr pour le résumé et les étapes 1 à 4, Assemblée nationale pour l'étape 5). Dans les 30 autres fiches, 9 étapes sont couvertes par Larousse (Charlemagne 2 et 3, Aliénor 2, Saint Louis 1, Richelieu 2, Louis XIV 5, Napoléon 5, Victor Hugo 4, Napoléon III 2) ; ces fiches restent sur Wikipédia, conformément à la règle de la fiche entière. Détail et passages : `tools/sources/personnages-lieux-v31b.mjs` et `SOURCES.md`, « Bilan du lot V3.1b ».

> ⚠️ À VÉRIFIER (V3.1b)
> - **Divergences source académique ≠ fiche** (textes inchangés, à trancher en V3.3) :
>   - **L'homme de Cro-Magnon** : Larousse rattache Cro-Magnon à l'aurignacien ; la fiche dit culture gravettienne (datation d'un coquillage).
>   - **Vercingétorix** : Larousse : né « vers 72 » av. J.-C. (fiche : vers 82) ; Gergovie « en juin 52 » (fiche : printemps) ; captif « deux ans » à la suite de l'armée de César puis au cachot (fiche : six ans à Rome).
>   - **Clovis Ier** : Larousse : né « vers 465 » (fiche : vers 466) ; partage « selon la coutume germanique » (fiche : franque).
>   - **Aliénor d'Aquitaine** : Larousse : prisonnière « durant seize ans » (fiche : une quinzaine d'années) ; morte « le 31 mars 1204 » (fiche : 1er avril).
>   - **Philippe Auguste** : Larousse : né à « Paris 1165 » (fiche : Gonesse).
>   - **Saint Louis** : Larousse : traité de Paris « 28 mai 1258, ratifié en décembre 1259 » (fiche : 1259) ; mort de la « peste » (fiche : maladie ; incertitudes : dysenterie ou typhus).
>   - **Jeanne d'Arc** : Larousse : « n'avoir jamais exercé officiellement le commandement », commandement « confié au duc d'Alençon » (résumé : le roi « lui confie une armée ») ; capturée et livrée à Jean de Luxembourg.
>   - **François Ier** : Larousse : Villers-Cotterêts impose le français dans les « actes officiels » (fiche : actes de justice).
>   - **Jacques Cartier** : Larousse : remède « tisane de feuilles de cèdre blanc » des « Amérindiens » (fiche : annedda, Iroquoiens) ; « pyrites et des micas » (fiche : pyrite et quartz).
>   - **Richelieu** : Larousse : évêque de Luçon « de 1608 à 1623 » (fiche : 1607) ; journée des Dupes « 10 novembre 1630 » (fiche : 11 novembre).
>   - **Louis XIV** : Larousse : « devient roi à cinq ans » (fiche : à quatre ans ; déjà signalé en V3.1).
>   - **Olympe de Gouges** : Larousse : Déclaration datée de 1792 (fiche : septembre 1791) ; naissance « 1748 ou 1755 ».
>   - **Robespierre** : Larousse : élevé « par son grand-père maternel » (fiche : ses grands-parents) ; « très tôt orphelin (en fait, le père a abandonné les siens) ».
>   - **Napoléon Bonaparte** : Larousse : « sacré par le pape Pie VII à Notre-Dame » (fiche : « il se sacre empereur »).
>   - **Victor Hugo** : Larousse : Notre-Dame de Paris datée « (1831-1832) » et « (1832) » (fiche : 1831) ; « élu député après 1848 ».
>   - **Louis Pasteur** : Larousse : Pouilly-le-Fort en « juin 1882 » (fiche : 1881) ; « suppléant de chimie » à Strasbourg (fiche : professeur).
>   - **Jean Moulin** : Larousse : « Romanin » est la galerie dont il confie la gestion à Colette Pons (fiche : son nom de dessinateur) ; parachuté « le 1er janvier 1942 » (fiche : nuit du 1er au 2).
>   - **François Mitterrand** : Larousse : « Nommé dix fois ministre » (fiche : onze fois).
> - **Ouvrages de référence non lus** : chaque fiche Personnages cite, à côté de Wikipédia, un ouvrage (`ref1`, ex. « Christian Goudineau, Le Dossier Vercingétorix ») qui n'a pas été lu pour rédiger la fiche. C'est contraire à la consigne « ne jamais citer un ouvrage que tu n'as pas lu ». Rien n'a été retiré dans ce lot (hors périmètre) : à décider (retrait, ou mention « lecture complémentaire »). Les fiches Lieux citent aussi des références sans URL (à examiner en V3.1b-suite).
> - **Étapes couvertes dans des fiches restées sur Wikipédia** : 9 (liste ci-dessus). Une bascule étape par étape est possible si Tim l'accepte ; elle n'a pas été faite.
> - **Lieux de mémoire** : non analysés dans cette PR, traités en V3.1b-suite (ci-dessus). Les ouvrages de référence non lus sont affichés depuis la V3.1b-suite sous « Pour aller plus loin », séparés des sources ; les 18 divergences ont reçu un verdict (section V3.1b-suite).

## Scores par section

| Section | Score | Statut | Base de la note |
|---|---|---|---|
| A. Accessibilité | 4/5 | ⚠️ | axe-core : 0 violation critique, 2 règles « sérieuses » (hors logo) ; focus visible 100 % ; Lighthouse 96 |
| B. Performance | 3,5/5 | ⚠️ | Lighthouse Perf 94 / 73 / 73 (CLS), FCP 2,4-2,5 s ; 54-60 im/s à CPU ×6 ; 3,8 Mo de tas stable |
| C. Compatibilité | 3/5 | ⚠️ | Chromium : 6 largeurs OK, barre à 5 onglets OK à 320 px ; iOS, Safari, Firefox et Android réel non testés |
| D. Liens et sources | 4/5 | ✅ | 532 liens testables sur 532 fonctionnent ; 84 (14 %) non testables, bloqués par le réseau de l'audit |
| E. Tests | 4,5/5 | ✅ | 6 suites vertes (577 vérifications) + `tests/parcours.js` (12) ; 5 parcours manuels OK |
| F. Sécurité | 4,5/5 | ✅ | 0 exécution sur 79 727 textes piégés ; aucun secret ; une seule dépendance externe (Google Fonts) |
| G. PWA | 4/5 | ✅ | Manifest complet, 0 erreur d'installabilité, mise à jour du cache vérifiée ; iOS non testé |
| H. Relecture humaine | 4,5/5 | ✅ | 28 contenus relus, 1 erreur factuelle (corrigée), 0 faute de frappe |
| I. Documentation | 3,5/5 | ⚠️ | README solide (installation, déploiement, structure, personnage, lieu) ; manquent bataille, carte, nouvel onglet, CHANGELOG |

## Problèmes critiques (corrigés dans cette PR)

1. **Focus perdu à l'ouverture d'une fiche Personnage** (accessibilité cassée). `personnages.js` appelle `#pe-name.focus()`, mais le `h2` n'était pas focalisable : le focus retombait sur `body`. Un lecteur d'écran n'annonçait pas la fiche, et la touche Tab repartait du haut de la page. La section Lieux avait déjà `tabindex="-1"`. Correction : `tabindex="-1"` sur le titre. Test ajouté : `tests/parcours.js` échoue sans la correction et passe avec.
2. **Erreur factuelle dans la Carte (infobulle Flandre)** : « 1668 : Lille conquise ». Lille capitule le 27 août 1667 et n'est cédée qu'au traité d'Aix-la-Chapelle de 1668 ([Guerre de Dévolution, Wikipédia](https://fr.wikipedia.org/wiki/Guerre_de_D%C3%A9volution)). Correction : « 1667 : Lille conquise ; 1668 : traité d'Aix-la-Chapelle ; 1678 : traités de Nimègue ». L'année de réunion (1668) utilisée par la Carte ne change pas.

Le cache passe de `histoswip-v19` (PR #26) à `histoswip-v20` pour que les appareils installés reçoivent ces deux corrections.

## Problèmes majeurs (à corriger en V2)

1. ✅ **Résolu en V2.1** (voir « Suivi V2 »). **CLS 0,52 sur l'Accueil** (2 mesures sur 3). La section « Progression par période » descend quand les données et les polices arrivent. Le score Performance tombe alors de 94 à 73. Piste : réserver la hauteur des blocs remplis par JavaScript, `font-display: optional` ou polices locales.
2. ✅ **Résolu en V2.1** (voir « Suivi V2 »). **Polices Google bloquantes et externes**. La feuille `fonts.googleapis.com` bloque le premier affichage (environ 1,6 s d'économie estimée par Lighthouse, avec 11 scripts sans `defer` et 6 CSS). C'est aussi la seule ressource tierce : l'adresse IP de chaque visiteur part chez Google à la première visite (sujet RGPD connu en Europe). Piste : auto-héberger les 3 polices en WOFF2 et ajouter `defer` aux scripts.
3. ✅ **Résolu en V2.2** (voir « Suivi V2 »). **Nom accessible différent du texte visible** (WCAG 2.5.3, niveau A). 902 boutons sur 10 écrans (événements de la frise, vignettes Personnages et Lieux) ont un `aria-label` qui ne contient pas le texte affiché. Gêne la commande vocale (« touche Napoléon »). Piste : faire commencer chaque `aria-label` par le texte visible.
4. ✅ **Résolu en V2.2** (voir « Suivi V2 »). **Un seul `main` et un seul `h1`** pour toute l'app. Seul l'Accueil est un `main` avec un `h1`. Les 6 autres sections sont des `section` hors `main`, avec un `h2` comme titre principal (axe : `landmark-one-main` et `page-has-heading-one` sur 66 écrans sur 70). La navigation par repères des lecteurs d'écran ne trouve pas le contenu. Piste : un `main` unique qui contient tous les écrans, et un `h1` par écran.
5. ✅ **Résolu en V2.2** (voir « Suivi V2 »). **Échap sans effet**. Aucun écran ne se ferme avec Échap (flux, fiches, infobulle de la Carte, filtres). Les boutons Retour marchent au clavier. Dans le flux, ↓ et ↑ (et Espace, Page suivante) passent d'une carte à l'autre ; ← et → ne font rien, ce qui est cohérent avec un flux vertical.
6. ✅ **Résolu en V2.2** (voir « Suivi V2 »). **Carte des batailles : contrôles imbriqués** (axe `nested-interactive`, sérieux). Le SVG `#bat-map` est focalisable et contient les marqueurs focalisables. Les lecteurs d'écran peuvent annoncer les marqueurs de manière incohérente.
7. ⏸️ *Hors V2.3 (tests réels réservés à Tim).* **iOS / Safari, Firefox et Safari desktop non testés**. Aucun navigateur WebKit ni Firefox n'est installé dans l'environnement d'audit, et BrowserStack n'est pas disponible. Points à vérifier en priorité sur iPhone : synthèse vocale (`speechSynthesis` sous iOS), `content-visibility` de la frise, installation « Sur l'écran d'accueil », mode hors ligne.
8. ⏸️ *Hors V2.3 (tests réels réservés à Tim).* **Android réel à reconfirmer après le lot 4** : non testé ici. À faire par Tim : installation, hors ligne, voix française, photos des Lieux.
9. ✅ **Résolu en V2.3** (voir « Suivi V2 »). **Documentation incomplète** (voir I) : manquent l'ajout d'une carte Accueil/Régions pas à pas, l'ajout d'une bataille, l'ajout d'un onglet ou d'une section, et un CHANGELOG.

## Problèmes mineurs (nice to have)

1. 🟰 *Accepté / V3 si pertinent.* Logo « Swip » ambre sur crème : contraste 1,83:1. C'est un logo, exempté par le WCAG (1.4.3). Signalé par axe et Lighthouse.
2. ✅ *Traité en V2.2.* Personnages et Lieux : les titres d'étape sont des `h3` sous le `h3` « Récit » (ils devraient être des `h4`).
3. ✅ *Traité en V2.2.* Flux : la barre de progression et le compteur d'XP sont hors de tout repère (axe `region`, 18 nœuds).
4. ✅ *Traité en V2.2.* Portraits des belligérants dans les fiches de bataille : images sans `width`/`height` (risque de petit décalage), déjà en `loading="lazy"`.
5. ✅ *Traité en V2.2.* `icons/icon-maskable-512.png` n'est pas mis en cache par le service worker (l'icône est déjà installée, impact nul hors ligne).
6. ✅ *Traité en V2.2.* iOS : ni `apple-mobile-web-app-capable`, ni `apple-mobile-web-app-status-bar-style`, ni écran de démarrage (`apple-touch-startup-image`). L'icône Apple est en 192 px (180 recommandé).
7. ✅ *Résolu en V2.3.* Pas de Content-Security-Policy (GitHub Pages ne permet pas d'en-têtes ; une balise `<meta http-equiv>` est possible).
8. 🟰 *Accepté / V3 si pertinent.* Frise en vue liste : 54 im/s en moyenne avec le CPU ×6, contre 59-60 ailleurs (2 images de plus de 50 ms en 3 s). Mesure sans interface, indicative.
9. ✅ *Résolu en V2.3.* Napoléon III : « La France gagne Nice et la Savoie après la victoire de Solférino (1859) ». C'est exact, mais l'annexion date de 1860 (traité de Turin) : ajouter l'année éviterait une confusion.
10. ✅ *Résolu en V2.3.* Haute-Vienne : « Turgot soutient la naissance de l'industrie porcelainière limousine en 1765 » reprend fidèlement la source citée, qui reste vague (gisement de kaolin, première manufacture en 1771). Une source plus précise serait préférable.
11. ✅ *Résolu en V2.3.* README, section Tester : il parle encore du hors ligne « des trois onglets ».
12. ✅ *Résolu en V2.3.* Le compteur « 30 figures de l'Histoire de France » de la tuile Personnages exclut Cro-Magnon (31 fiches) : cohérent avec le choix du lot 3, mais peut surprendre.
13. ✅ *Résolu en V2.3.* Rangées de filtres (frise, Personnages, Lieux) : elles défilent horizontalement par conception, sans indice visuel de débordement à 320-414 px.
14. ✅ *Résolu en V2.3.* 42 liens Wikipédia passent par une redirection (pages renommées) : à remplacer par l'adresse finale.

## Points forts

- **Sécurité des contenus** : chaque module échappe les textes (`esc()`) avant `innerHTML`. L'injection de balises piégées dans 79 727 textes des 7 fichiers JSON, sur 35 écrans, ne déclenche aucune exécution.
- **Mouvement réduit** : avec `prefers-reduced-motion`, aucune animation ni transition ne tourne sur les 35 écrans parcourus.
- **Focus visible** sur 100 % des arrêts de tabulation de 11 écrans (360 arrêts).
- **Contrastes AA** en clair et en sombre sur tous les écrans (axe-core et `tests/theme-audio.js`), sauf le logo.
- **Mémoire** : 3,8 Mo de tas JavaScript après 3 tours complets, sans croissance (pas de fuite) ; la frise ne rend pas les événements hors écran (`content-visibility`).
- **Hors ligne et mises à jour** : 94 fichiers en cache. Le passage à une nouvelle version supprime l'ancien cache et l'app reste utilisable hors ligne.
- **Sourcing** : chaque carte, étape et fiche cite sa source. La relecture n'a trouvé qu'une erreur sur 28 contenus.
- **Barre à 5 onglets** : lisible à 320 px (63 px par onglet, aucun libellé coupé).

## Recommandations V2

- Corriger les 9 problèmes majeurs, en commençant par le CLS et les polices (gain Performance immédiat).
- Faire passer à axe-core 0 violation sérieuse, puis l'ajouter aux tests (dépendance de développement).
- Campagne de tests sur iPhone (Safari) et Firefox, et sur un lecteur d'écran réel (TalkBack, VoiceOver) pour les 7 parcours.
- Relecture humaine de l'ensemble par un historien ou un enseignant, et non plus un échantillon.
- Remplacer progressivement Wikipédia par des sources académiques (Universalis, Larousse, ouvrages), comme déjà fait pour les batailles, les personnages et les lieux.
- Mode défi (série chronométrée, quiz mélangés entre onglets), révision espacée des quiz manqués.
- CHANGELOG et guide « ajouter un onglet ».

---

## A. Accessibilité (WCAG 2.1 AA)

### Contrastes automatiques (axe-core 4.11)
35 écrans (5 par section) × 2 thèmes = 70 analyses, règles WCAG 2.0/2.1 A et AA + bonnes pratiques.

| Règle | Gravité | Écrans | Nœuds | Détail |
|---|---|---|---|---|
| `color-contrast` | sérieuse | 5 | 5 | Uniquement le logo « Swip » (exempté) |
| `label-content-name-mismatch` | sérieuse | 10 | 902 | Majeur n° 3 |
| `nested-interactive` | sérieuse | 2 | 2 | Majeur n° 6 |
| `landmark-one-main` | modérée | 66 | 66 | Majeur n° 4 |
| `page-has-heading-one` | modérée | 66 | 66 | Majeur n° 4 |
| `region` | modérée | 8 | 18 | Mineur n° 3 |

Aucune violation de contraste hors logo, en clair comme en sombre.

### Contrastes, vérification écran par écran (clair + sombre)
Les 35 écrans listés ci-dessous ont été analysés dans les deux thèmes ; les captures en clair ont été regardées une à une.

| Section | Écrans |
|---|---|
| Accueil | accueil, flux (1re carte), sources, paramètres, filtre Préhistoire |
| Carte | carte, infobulle Gironde, mode Période, mode Siècle, infobulle en mode Règne |
| Régions | liste, Occitanie, Ariège (flux), Bretagne, Mayotte |
| Batailles | carte, liste, Alésia étape 1, Alésia étape 3, filtres ouverts |
| Frise | liste, vue compacte, filtre XXe, → Austerlitz, → Code civil |
| Personnages | grille, Napoléon, Jeanne d'Arc, Cro-Magnon, Marie Curie |
| Lieux | grille, Lascaux, Versailles, Verdun, Alésia |

### Clavier

| Vérification | Résultat |
|---|---|
| Tab / Shift+Tab : 11 écrans, 360 arrêts | ✅ ordre logique, aucun élément sans focus visible |
| Entrée sur une tuile ou une vignette | ✅ ouvre la section ou la fiche |
| Focus à l'ouverture d'une fiche | ❌ → ✅ Personnages corrigé (critique n° 1) ; Lieux OK |
| Focus au retour d'une fiche | ✅ revient sur la vignette d'origine |
| Échap | ❌ sans effet partout (majeur n° 5) |
| Flèches dans le flux | ✅ ↓ ↑ Espace PgPréc PgSuiv ; ← → sans effet (flux vertical) |
| Curseur de la Carte, étapes des batailles | ✅ flèches (testé par `tests/batailles.js` et `tests/qa.js`) |

### ARIA, textes alternatifs, rôles
- 31 portraits et 31 photos : `alt` descriptif propre à chaque image (ex. « Fac-similé de la salle des Taureaux de Lascaux… »), légende avec auteur et licence.
- Boutons icônes : `aria-label` présents (Retour, Fermer, Écouter, Précédent/Suivant).
- Étapes de bataille : `tablist` / `tab` avec `aria-selected` ; pas du curseur de la Carte : boutons `aria-pressed`.
- Flux : `aria-live="polite"`. Quiz : `group "Réponses"` avec lettres A-D lues.
- Défauts : majeurs n° 3, 4, 6 et mineurs n° 2, 3.

### Lecteur d'écran
**Non testé avec un vrai lecteur d'écran** (VoiceOver et TalkBack indisponibles). À la place, l'arbre d'accessibilité de Chromium (ce que lit un lecteur d'écran) a été relu sur les 7 parcours : Accueil → flux, Carte → infobulle, Régions → Occitanie, Batailles → Alésia, Frise → Austerlitz, Personnages → Napoléon, Lieux → Lascaux. Les titres, boutons, sources et légendes sont tous nommés. Ce n'est pas un test VoiceOver ni TalkBack.

### Mouvement réduit
Avec `prefers-reduced-motion: reduce`, `document.getAnimations()` ne renvoie aucune animation de plus de 20 ms sur les 35 écrans. ✅

### Scores par section

| Section | Score | Remarques |
|---|---|---|
| Accueil | 4/5 | logo (exempté), repères du flux |
| Carte | 4,5/5 | RAS hors `main`/`h1` |
| Régions | 4,5/5 | RAS hors `main`/`h1` |
| Batailles | 3,5/5 | contrôles imbriqués sur la carte |
| Frise | 3,5/5 | 178 boutons à nom accessible différent du texte |
| Personnages | 3,5/5 | focus de fiche (corrigé), noms accessibles, titres h3/h3 |
| Lieux | 4/5 | noms accessibles, titres h3/h3 |

## B. Performance

### Lighthouse 13 mobile (Moto G Power émulé, 4G lente simulée, CPU ×4), page d'accueil, 3 passages

| Passage | Performance | Accessibilité | Bonnes pratiques | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| 1 | 94 | 96 | 100 | 100 | 2,5 s | 2,5 s | 0 ms | 0 |
| 2 | 73 | 96 | 100 | 100 | 2,4 s | 2,4 s | 0 ms | 0,522 |
| 3 | 73 | 96 | 100 | 100 | 2,4 s | 2,4 s | 0 ms | 0,522 |

Cible 90+ : atteinte sauf Performance quand le décalage de mise en page se produit (majeur n° 1). Le serveur local ne compresse pas : GitHub Pages compresse en gzip, ce qui devrait améliorer FCP et LCP en ligne (non mesuré, site inaccessible depuis l'audit). Lighthouse ne mesure que l'URL d'entrée : les autres onglets ne s'ouvrent pas par URL.

### Poids des fichiers (octets bruts / gzip)

| Fichier | Ko | Ko gzip |
|---|---|---|
| data/regions.json | 394,1 | 83,3 |
| data/batailles.json | 231,8 | 41,4 |
| data/map.json | 157,2 | 20,5 |
| data/frise.json | 134,4 | 24,9 |
| data/personnages.json | 114,2 | 30,2 |
| data/lieux.json | 114,0 | 28,5 |
| data/batailles-geo.json | 96,3 | 34,3 |
| data/main.json | 74,5 | 15,9 |
| batailles.js | 36,2 | 11,4 |
| app.js | 28,5 | 8,8 |
| styles.css | 24,7 | 5,5 |
| index.html | 23,7 | 5,4 |
| map.js | 18,9 | 6,6 |
| frise.js | 15,4 | 5,3 |
| data/map-geo.json | 14,7 | 5,6 |
| batailles.css | 13,1 | 3,4 |
| personnages.js | 12,9 | 4,6 |
| lieux.js | 12,7 | 4,5 |
| regions.js | 10,9 | 3,6 |
| audio.js | 10,1 | 3,9 |
| frise.css | 8,2 | 2,3 |
| personnages.css | 7,8 | 2,1 |
| sw.js | 6,2 | 1,8 |
| icons.js | 5,6 | 2,0 |
| theme.css | 5,5 | 2,1 |
| epoques.js, lieux.css, theme.js | 2,7 chacun | 1,1-1,4 |

Totaux : JS 163 Ko (46 Ko gzip), CSS 62 Ko (13 Ko gzip), JSON 1 331 Ko (285 Ko gzip), portraits 337 Ko (31 WEBP ≤ 30 Ko), photos des lieux 611 Ko (31 WEBP ≤ 40 Ko), icônes 38 Ko. Premier chargement de l'Accueil : 395 Ko transférés (les JSON des autres onglets ne se chargent qu'à l'ouverture).

### Chargement différé des images
- Grilles Personnages et Lieux : 31 images sur 31 en `loading="lazy"`, avec `width`/`height`.
- Image principale des fiches : `loading="eager"` (voulu : c'est le plus grand élément affiché).
- Fiches de bataille : portraits en `lazy`, sans dimensions (mineur n° 4).

### Fluidité, CPU bridé ×6 (Chromium sans interface, 3 s de défilement par écran)

| Écran | Images/s | 95e centile | Images > 50 ms |
|---|---|---|---|
| Accueil | 60 | 16,7 ms | 0 |
| Flux | 60 | 16,8 ms | 0 |
| Carte (curseur) | 60 | 16,7 ms | 0 |
| Régions | 60 | 16,7 ms | 0 |
| Batailles (animation d'étape) | 58 | 16,8 ms | 1 |
| Frise, liste | 54,3 | 33,3 ms | 2 |
| Frise, vue compacte | 59 | 16,8 ms | 0 |
| Personnages | 60 | 16,7 ms | 0 |
| Lieux | 60 | 16,7 ms | 0 |

Mesure indicative : sans interface, sans GPU réel. À confirmer sur un téléphone.

### Mémoire, parcours complet × 3 (Accueil → Carte → Régions → Batailles → Frise → Personnages → Lieux → retour)

| Étape | Tas JS | Nœuds DOM |
|---|---|---|
| Accueil (départ) | 0,9 Mo | 1 295 |
| Tour 1, après la Frise | 3,6 Mo | 13 108 |
| Tour 1, retour Accueil | 3,7 Mo | 14 723 |
| Tour 2, retour Accueil | 3,8 Mo | 14 675 |
| Tour 3, retour Accueil | 3,8 Mo | 14 675 |

Pas de fuite : le tas et le DOM se stabilisent après le premier tour.

## C. Compatibilité

| Cible | Statut |
|---|---|
| Android réel | **Non testé dans cet environnement.** Testé par Tim avant le lot 4 ; à reconfirmer (majeur n° 8). |
| Chrome Android (émulé Pixel 7) | ✅ 7 suites de tests |
| iOS / Safari | **Non testé** : pas de WebKit, pas de BrowserStack (majeur n° 7) |
| Chrome desktop (Chromium) | ✅ 768, 1024 et 1920 px |
| Firefox desktop | **Non testé** : navigateur absent |
| Safari desktop | **Non testé** : navigateur absent |

### Largeurs d'écran (Chromium, 7 sections, 2 écrans chacune)

| Largeur | Défilement horizontal de la page | Barre d'onglets |
|---|---|---|
| 320 px | aucun | 5 × 63 px, aucun libellé coupé ✅ |
| 375 px | aucun | 5 × 74 px ✅ |
| 414 px | aucun | 5 × 80 px ✅ |
| 768 px | aucun | 5 × 150 px ✅ |
| 1024 px | aucun | 5 × 160 px ✅ |
| 1920 px | aucun | 5 × 160 px ✅ |

Seules les rangées de filtres débordent, à toutes les largeurs : elles défilent horizontalement par conception (mineur n° 13).

## D. Liens et sources

### Mise à jour V3.1c (15/12/2026, cache `histoswip-v27`) : Régions

**696 URL uniques** (692 après V3.1b-suite) : 4 nouvelles pages Larousse (Anne de Bretagne, révolte du papier timbré, serment de Strasbourg, Lourdes) ; 6 autres cartes reprennent des pages Larousse déjà citées. Les 10 pages ont été lues avec l'outil de lecture web les 14 et 15/12/2026 ; elles restent « non testables » par requête directe (proxy : larousse.fr refusé). Les 8 articles Wikipédia qui ne sourcent plus aucune carte restent cités dans le bilan (« avant : ») et avaient été vérifiés au lot 5. Les autres pages Larousse lues sans devenir source sont nommées, carte par carte, dans `SOURCES.md`.

**Sources inaccessibles ou absentes (V3.1c)** : pas d'article Larousse pour Pascal Paoli, saint Martin de Tours, Marcelin Albert (révolte des vignerons de 1907) ni Massalia ; quota de lecture web de l'environnement (100 pages par heure) atteint plusieurs fois, sans page laissée non lue. Persée, Cairn, OpenEdition et Universalis complet restent inaccessibles (voir V3.1). Liste consolidée : `MANQUES.md`, section 3.

### Mise à jour V3.1b-suite (14/12/2026, cache `histoswip-v26`) : Lieux de mémoire

**692 URL uniques** (661 après V3.1b) : 31 nouvelles pages consultées pour les Lieux (listées dans `SOURCES.md`, « Pages lues »), aucune devenue source de fiche. Toutes ont été ouvertes et lues le 14/12/2026 avec l'outil de lecture web ; elles sont « non testables » par requête directe (proxy de l'environnement : 32 refus sur 32).

| Domaine (nouveaux liens) | Liens |
|---|---:|
| www.universalis.fr | 4 (dont 1 déjà présent) |
| www.monuments-nationaux.fr (CMN) | 2 |
| www.larousse.fr | 2 |
| POP et ministère de la Culture (pop, www.pop, www.culture, archeologie, histoiredesarts) | 5 |
| Gestionnaires et musées (Pont du Gard, Lugdunum, Chenonceau, Fontainebleau, Versailles, Vaux-le-Vicomte, tour Eiffel, Opéra de Paris, Mémorial de Verdun, Mémorial de la Shoah ×2, Centre Pompidou, Mucem) | 13 |
| Autres (UNESCO, Fondation Napoléon, ABMC, diocèse de Paris, académie de Guadeloupe, visit-corsica) | 6 |

**Sources inaccessibles ou inutilisables (V3.1b-suite)** :

| Source | Problème | Remplacement |
|---|---|---|
| archeologie.culture.gouv.fr (Lascaux) | contenu chargé en JavaScript, aucun texte lisible | aucun : fiche sur Wikipédia |
| histoiredesarts.culture.gouv.fr (château des ducs de Bretagne) | page de ressources sans texte historique | aucun |
| toureiffel.paris | page d'histoire sans dates ni chiffres | aucun |
| Universalis (Alésia, Chambord, Cluny, Saint-Sernin) | introduction seule en accès libre | aucun |
| OpenEdition (article de 2002 sur Cro-Magnon) | page anti-robots (Anubis) | note de Wikipédia, non comptée comme source |
| Universalis (Richelieu) | lecture automatique refusée (robots.txt) | aucune |

### Mise à jour V3.1b (14/12/2026, cache `histoswip-v25`) : Personnages

**661 URL uniques** (635 après V3.1). Les pages lues sans remplacement sont listées dans `SOURCES.md` (« Pages lues »), d'où la hausse.

| Domaine | Après V3.1 | Après V3.1b | Testables depuis l'environnement |
|---|---:|---:|---|
| fr.wikipedia.org | 448 | 447 | oui (API MediaWiki) |
| www.larousse.fr | 37 | 58 | non (bloqué par le proxy) |
| www.elysee.fr | 1 | 3 | non |
| Assemblée nationale (www, www2) | 3 | 4 | non |
| www.info.gouv.fr | 0 | 1 | non |
| www.culture.gouv.fr | 0 | 1 | non |
| www.museeliberation-leclerc-moulin.paris.fr | 0 | 1 | non |

- **Personnages** : Wikipédia reste la source de 30 fiches sur 31. La fiche Simone Veil cite info.gouv.fr et l'Assemblée nationale ; son événement de la frise suit (source principale `sig-veil`).
- Les 27 nouveaux liens ont été ouverts et lus le 14/12/2026 avec l'outil de lecture web ; ils restent « non testables » par requête directe (proxy).

**Sources inaccessibles ou inutilisables (V3.1b)** :

| Source | Problème |
|---|---|
| nobelprize.org (biographie de Marie Curie) | erreur du site à la lecture |
| pasteur.fr (« La vie et l'œuvre de Louis Pasteur ») | erreur du site à la lecture |
| Chemins de mémoire, defense.gouv.fr | voir V3.1 (instable, JavaScript exigé) |
| Universalis | introduction seule (paywall) : jamais suffisante pour une fiche de 5 étapes |
| Larousse, Élysée, Assemblée nationale, info.gouv.fr, culture.gouv.fr, musée de la Libération | lisibles par l'outil de lecture web, bloqués par le proxy pour les requêtes directes |

### Mise à jour V3.1 (14/12/2026, cache `histoswip-v24`) : sources académiques

Décompte refait sur `SOURCES.md` et tous les `data/*.json` (même méthode : URL extraites en parcourant le JSON). **635 URL uniques** (618 avant V3.1) :

| Domaine | Avant V3.1 | Après V3.1 | Testables depuis l'environnement |
|---|---:|---:|---|
| fr.wikipedia.org | 463 | 448 | oui (API MediaWiki) |
| commons.wikimedia.org | 70 | 70 | oui |
| www.larousse.fr | 12 | 37 | non (bloqué par le proxy) |
| www.universalis.fr, junior.universalis.fr | 17 | 17 | non |
| www.legifrance.gouv.fr | 14 | 14 | non |
| Assemblée nationale (www, www2) | 0 | 3 | non |
| www.conseil-constitutionnel.fr | 1 | 2 | non |
| whc.unesco.org | 0 | 1 | non |
| fr.wikisource.org | 1 | 2 | non |
| www.charles-de-gaulle.org (Fondation Charles de Gaulle) | 0 | 1 | non |
| autres domaines (inchangés) | 40 | 40 | non |

- **Part de Wikipédia** : 448 liens sur 635 (71 %), contre 463 sur 618 (75 %) avant V3.1. Sur les **cartes de l'Accueil**, Wikipédia passe de 127 cartes sur 128 à **72 sur 128** : 55 cartes citent désormais Larousse (45), l'Assemblée nationale (4), la Fondation Charles de Gaulle (2), le Conseil constitutionnel (1), l'Unesco (1), Wikisource (1) ou le Dictionnaire de l'Histoire de France (1). 15 articles Wikipédia ne sont plus cités nulle part.
- **Les 32 nouveaux liens** ont tous été ouverts et lus le 14/12/2026 avec l'outil de lecture web (le passage qui couvre chaque carte est noté dans `tools/sources/accueil-v31.mjs`). Ils restent « non testables » par requête directe, car le proxy de l'environnement bloque ces domaines.
- **Batailles** : 30 étapes sur 100 restent sourcées par Wikipédia seule. Les sources académiques déjà citées par ces batailles ont été relues : aucune ne couvre ces étapes en entier (détail dans `SOURCES.md`, bilan V3.1).
- **Frise** : 35 événements reprennent la source d'une carte de l'Accueil ; 16 suivent désormais une source académique.
- **Personnages, Lieux, Régions** : non traités dans ce lot (Personnages : V3.1b ci-dessus ; Lieux : V3.1b-suite ; Régions : V3.1c).

**Sources inaccessibles depuis l'environnement** (constat du 14/12/2026) :

| Source | Problème |
|---|---|
| Persée, Cairn, OpenEdition | refusent la lecture automatique (constaté aux lots Batailles) |
| Universalis, articles complets | paywall : seule l'introduction est lisible ; certaines notices (Azincourt, Rocroi) refusent la lecture |
| Universalis Junior | paywall après le premier paragraphe (ex. Valmy) |
| Chemins de mémoire (cheminsdememoire.gouv.fr) | robots.txt injoignable pour Diên Biên Phu et Bir Hakeim ; la page « Verdun 1916 » est un quiz sans réponses |
| defense.gouv.fr (Chemins de mémoire, nouvelle adresse), archeologie.culture.gouv.fr | page vide sans JavaScript (« This website requires JS enabled ») |
| economie.gouv.fr (dates clés de l'euro) | erreur du site à la lecture |
| Légifrance, Larousse, Universalis, Assemblée nationale, Sénat, Insee | bloqués par le proxy pour les requêtes directes : lisibles par l'outil de lecture web, mais pas testables par script |

### État au lot 5 (audit initial)


Méthode : 616 URL uniques, extraites de `SOURCES.md` et de tous les `data/*.json`. Elles couvrent toutes les sources affichées sur les cartes et les fiches. Les pages Wikipédia et Commons sont vérifiées par l'API MediaWiki (existence de la page, redirection), par lots de 50, en respectant les pauses imposées par Wikimedia. Les autres sites sont interrogés directement.

**Résultat : 532 liens testables sur 532 fonctionnent (100 %). 84 liens (14 %) n'ont pas pu être testés**, car le réseau de l'environnement d'audit bloque ces domaines. Ils ne sont ni morts ni vérifiés.

| Domaine | Liens | Fonctionnels | Non testables (réseau de l'audit) |
|---|---|---|---|
| fr.wikipedia.org | 470 | 470 (dont 42 redirections) | 0 |
| commons.wikimedia.org (pages des photos et portraits) | 62 | 62 | 0 |
| www.universalis.fr, junior.universalis.fr | 17 | – | 17 |
| www.legifrance.gouv.fr | 14 | – | 14 |
| www.larousse.fr | 12 | – | 12 |
| creativecommons.org (licences) | 8 | – | 8 |
| memoire-esclavage.org | 5 | – | 5 |
| www.insee.fr | 5 | – | 5 |
| www.napoleon.org | 3 | – | 3 |
| en.wikipedia.org | 3 | – | 3 |
| 14 autres domaines (outre-mer.gouv.fr, herodote.net, prefectures-regions.gouv.fr, fr.wikisource.org, elysee.fr, conseil-constitutionnel.fr, retronews.fr…) | 17 | – | 17 |

- **Liens morts : 0** parmi les liens testés. **Sites disparus : aucun détecté** (les 84 liens non testés restent à vérifier depuis un autre réseau).
- **Images Wikimedia** : les 62 pages Commons existent toujours. Les 62 images de l'app sont des copies locales en WEBP : aucune ne dépend de Wikimedia à l'affichage.
- **Redirections** : 42 liens Wikipédia passent par une redirection (page renommée, ex. « Carolingien » → « Carolingiens »). Ils fonctionnent ; les mettre à jour est un mineur (n° 14).
- **Liens internes** : les 187 liens de la frise sont ouverts un par un par `tests/frise.js`. Les liens croisés Personnages ↔ Lieux ↔ Batailles ↔ Régions sont testés par `tests/personnages.js` et `tests/lieux.js`. Tous fonctionnent.
- Au premier passage, 66 URL contenant des parenthèses avaient été coupées par l'outil d'extraction et apparaissaient « manquantes ». Elles ont été réextraites depuis le JSON et revérifiées : toutes fonctionnent.

## E. Tests

### Suites existantes (toutes vertes le 14/12/2026, relancées après la fusion de la PR #26)

| Suite | Vérifications | Ce qu'elle couvre |
|---|---|---|
| `tests/qa.js` | parcours | séries Accueil, Régions, outre-mer, XP et série uniques, persistance, installabilité, hors ligne |
| `tests/batailles.js` | 212 | données des 20 batailles, carte, filtres, liste, fiche, animations, liens Régions, hors ligne, mouvement réduit |
| `tests/theme-audio.js` | 137 | clair/sombre/auto, contrastes AA de tous les écrans, audio (synthèse simulée) |
| `tests/frise.js` | 86 | données, ouverture des 187 liens, filtres, vue compacte, retour « ← Frise », 320 px, CPU ×6 |
| `tests/personnages.js` | 66 | données, portraits, grille, filtres, fiche, liens croisés, 7 époques, hors ligne |
| `tests/lieux.js` | 76 | données, crédits, photos, grille, filtres, fiche, liens croisés, frise inchangée, hors ligne |
| **`tests/parcours.js` (nouveau)** | 12 | voir ci-dessous |

### Parcours non couverts jusqu'ici, et tests ajoutés (`tests/parcours.js`)
1. Focus clavier sur le titre à l'ouverture d'une fiche Personnage et d'une fiche Lieu (échoue sans la correction critique n° 1).
2. Retour au focus sur la vignette d'origine en fermant la fiche.
3. Injection de balises dans tous les textes des 7 JSON : 0 exécution sur 7 sections et 5 fiches, texte affiché échappé.
4. Aucun défilement horizontal et 5 onglets lisibles à 320, 768 et 1920 px (les suites existantes ne testaient que 320 px pour la frise).
5. Mémoire stable sur deux tours complets de l'app (tas < 15 Mo, +5 % de nœuds au plus).
6. Correction factuelle de la Flandre (garde-fou contre une régression des données).

Restent non couverts : Échap (non implémenté), lecteur d'écran réel, iOS, Firefox, voix réelles, Lighthouse en intégration continue.

### Parcours de bout en bout (pilotés par Playwright dans Chromium, Pixel 7 émulé ; captures relues une à une)

| Parcours | Résultat |
|---|---|
| Accueil → Commencer → carte Chauvet → quiz → retour Accueil (XP +5) | ✅ |
| Frise → Austerlitz → fiche bataille → « ← Frise » → même événement | ✅ |
| Carte → mode Règne → Henri IV → Gironde → infobulle → × | ✅ |
| Régions → Occitanie → Ariège → flux → retour | ✅ |
| Accueil → Personnages → Napoléon (clavier) → Retour → focus sur la vignette | ✅ après correction |

## F. Sécurité

- **XSS** : 79 727 chaînes des 7 JSON piégées avec `<img onerror>` et `<svg onload>`, 35 écrans parcourus : 0 exécution, le texte s'affiche tel quel. Les 7 modules qui écrivent du HTML passent par la même fonction `esc()`. Les URL des sources sont échappées dans les attributs. ✅
- **Secrets** : aucune clé, aucun jeton, aucun mot de passe dans le code, les outils ou les données (recherche `api_key|secret|token|password`). ✅
- **Dépendances externes** : aucune bibliothèque, aucun CDN de script. Seule ressource tierce : Google Fonts (CSS + 3 polices), mise en cache par le service worker (majeur n° 2). **V2.1 : polices auto-hébergées, plus aucune ressource tierce.** Toutes les images sont locales (0 portrait externe). Le service worker autorise encore `upload.wikimedia.org` en « cache d'abord », sans usage actuel. ✅
- Pas de CSP (mineur n° 7).

## G. PWA

| Point | Statut |
|---|---|
| Manifest : `name`, `short_name`, `description`, `lang`, `start_url`, `scope`, `display: standalone`, `orientation`, `theme_color`, `background_color` | ✅ |
| Icônes : 192, 512, 512 maskable, SVG | ✅ (la maskable n'est pas en cache : mineur n° 5) |
| Service worker : réseau d'abord pour l'app (`cache: no-cache`), cache d'abord pour les polices, 94 fichiers mis en cache à l'installation | ✅ |
| Versionnage : `histoswip-v19` (PR #26) → **`histoswip-v20`** dans cette PR | ✅ |
| Mise à jour du cache : ancienne version supprimée, nouvelle active, Accueil hors ligne OK (15 chapitres) | ✅ testé (v18 → v99 sur une copie de l'app) |
| Installabilité Chrome : 0 erreur (`tests/qa.js`) | ✅ |
| Installation Android réelle | **Non retestée ici** (OK avant le lot 4, à reconfirmer) |
| Installation iOS « Sur l'écran d'accueil » | **Non testé** |
| Écran de démarrage | Android : généré à partir du manifest (nom, fond crème, icône 512). iOS : aucun (mineur n° 6) |

## H. Relecture humaine (28 contenus, 4 par section, tirés au hasard)

Chaque contenu a été comparé à sa source. Les points douteux ont été vérifiés sur la page citée.

| Section | Contenu | Verdict |
|---|---|---|
| Accueil | fra-q6 Pépin le Bref roi en 751 | ✅ |
| Accueil | sgm-q2 vote des femmes, municipales 1945 | ✅ |
| Accueil | lum-q2 Encyclopédie, Diderot et d'Alembert, 1751-1772 | ✅ |
| Accueil | gg-q5 traité de Versailles 1919 | ✅ |
| Carte | Louis VII 1137-1180 | ✅ |
| Carte | Jacques Chirac 1995-2007 | ✅ |
| Carte | Dauphiné, cession de 1349 | ✅ |
| Carte | Flandre, « 1668 : Lille conquise » | ❌ **corrigé** : 1667 (critique n° 2) |
| Régions | d28-3 guerres de Religion, Dreux 1562, Auneau 1587 | ✅ |
| Régions | d21-2 Dijon, préfecture de la Côte-d'Or | ✅ |
| Régions | bfc-4 Cîteaux 1098 | ✅ |
| Régions | d87-4 porcelaine de Limoges 1765 | ✅ conforme à la source (mineur n° 10) |
| Batailles | Iéna 14/10/1806 (Landgrafenberg, Auerstedt) | ✅ |
| Batailles | Bir Hakeim, 16 jours | ✅ |
| Batailles | Marignan, col de l'Argentière, arrivée des Vénitiens | ✅ |
| Batailles | Gergovie, six légions | ✅ |
| Frise | Struthof, ~17 000 morts | ✅ (chiffre de l'article cité) |
| Frise | Hugues Capet 987 | ✅ |
| Frise | Armistice du 11 novembre 1918, Rethondes | ✅ |
| Frise | Saint-Barthélemy, 24 août 1572 | ✅ |
| Personnages | Napoléon III | ✅ (mineur n° 9) |
| Personnages | Joséphine de Beauharnais | ✅ |
| Personnages | Clovis Ier | ✅ |
| Personnages | Victor Hugo | ✅ |
| Lieux | MuCEM, inauguré le 7 juin 2013 | ✅ |
| Lieux | Arènes de Nîmes, 1840 et 1863 | ✅ (vérifié sur l'article) |
| Lieux | Panthéon, 1758-1790, Mirabeau, Voltaire, Rousseau | ✅ |
| Lieux | Château des ducs de Bretagne | ✅ |

Bilan : 1 erreur factuelle sur 28 (corrigée), 2 imprécisions mineures, 0 faute de frappe. Les sources Wikipédia des 28 contenus existent toutes ; leurs sources Larousse et Universalis n'ont pas pu être testées (section D).

## I. Documentation

| Élément | Statut |
|---|---|
| README : installation locale | ✅ |
| README : déploiement GitHub Pages | ✅ |
| README : structure du projet | ✅ (complétée avec `tests/parcours.js` et `AUDIT.md`) |
| Ajouter un personnage / un lieu | ✅ pas à pas |
| Ajouter une carte Accueil / Régions | ✅ pas à pas avec exemple réel (V2.3) |
| Ajouter une bataille | ✅ pas à pas avec exemple (V2.3) |
| Ajouter un composant (audio, thème) | ✅ |
| Ajouter un onglet ou une section | ✅ (V2.3) |
| SOURCES.md : sources par onglet, crédits photo complets | ✅ (vérifié par les tests ; raisons des 5 photos alternatives ajoutées par la PR #26) |
| CHANGELOG | ✅ `CHANGELOG.md` (V2.3) |
| Limites connues | ✅ section du README renvoyant à cet audit (V2.3) |

## V4.3 — Items de MANQUES.md traités

Lot V4.3 (15/12/2026, cache v33). Au départ, MANQUES.md suivait 82 éléments (C1 à C8, D1 à D27, S1 à S11, W1 à W7, P1 à P8, A1 à A21). Chaque élément sorti du fichier est listé ici avec ce qui a été fait ; ceux qui restent dans MANQUES.md portent une colonne « Traitement tenté ». `node tools/build-manques.mjs` refuse de s'exécuter si un identifiant a disparu des deux fichiers.

### Carte (préfets et faits écartés)

| Id | Traitement | Résultat |
|---|---|---|
| C1 | Recherche élargie : liste Wikipédia des préfets d'Ille-et-Vilaine (API MediaWiki), en poste en 1964 | Bretagne : Alexandre Stirn, marqué « déduit » (pas de décret lu ; suivi en C7) |
| C2 | Liste des préfets du Loiret : Pierre Dupuch « premier préfet de la région Centre le 14 mars 1964 » | Centre-Val de Loire : rempli, « ok » |
| C3 | Liste des préfets de la Loire-Atlantique, en poste en 1964 | Pays de la Loire : Christian Lobut, « déduit » (suivi en C7) |
| C4 | Liste des préfets de la Corse, en poste en 1970 | Corse : François Bourgin, « déduit » (suivi en C7) |
| C8 | Écarts déjà validés par Tim le 14/12/2026 ; vérifiés absents des cartes | Clos : décision prise, plus rien à faire |

Par la même recherche, les premiers préfets de 1800 d'Ille-et-Vilaine (Borie), de la Loire-Atlantique (Letourneur) et de la Côte-d'Or (Guiraudet), tous nommés le 2 mars 1800, sont remplis (« ok ») ; Nord (Joubert) et Liamone (Galeazzini) restent « partiel » (C5, C6).

### Divergences

| Id | Traitement | Résultat |
|---|---|---|
| D1 | V3.3 : corrigé (sacre par Pie VII, puis couronnement) | résolu (correction appliquée) |
| D2 | V3.3-suite (décision de Tim) : naissance « vers 72 » ou « vers 82 », les deux citées dans SOURCES.md ; date déjà présentée comme estimée | accepté tel quel (divergence documentée) |
| D3 | V3.3-suite (décision de Tim) : 31 mars ou 1er avril 1204, les deux citées dans SOURCES.md | accepté tel quel (divergence documentée) |
| D4 | V3.3-suite : « onze fois ministre » confirmé (INA, Assemblée nationale) | résolu |
| D5 | V3.1b-suite : 14 divergences Personnages vérifiées une à une, fiches maintenues (tableau B) | résolu (fiche confirmée) |
| D6 | V4.3 : granit noir confirmé par 2 sources ; « fragments de quartz » confirmés par aucune, retirés ; architectes précisés (BMC et Doré & Marton) | résolu (correction appliquée) |
| D7 | V3.3-suite : initiative de Genevoix et de « Ceux de Verdun » | résolu |
| D8 | V3.3-suite : Tombeau du martyr juif inconnu (1956), Mémorial (2005) | résolu |
| D9 | V3.3-suite : divergence documentée dans SOURCES.md, fiche inchangée | accepté tel quel (divergence documentée) |
| D10 | V3.3 : 708 confirmé (Universalis, World History Encyclopedia) | résolu (fiche confirmée) |
| D12 | V4.3 : reprise du chantier en 1872 (Opéra national de Paris), incendie de 1873 qui oblige à achever (Orsay). ⚠️ règle de repli : une seule source date la reprise | résolu (correction appliquée) |
| D13 | V4.3 : achèvement sous Louis XIV confirmé (Domaine national de Chambord, World History Encyclopedia) | résolu (fiche confirmée) |
| D15 | V4.3 : trois décomptes pour trois périodes (900 ans, XIIe-XIXe siècle, Louis VII à Napoléon III) ; documenté | accepté tel quel (divergence documentée) |
| D16 | V4.3 : cube de verre intérieur et résille de béton extérieure, deux niveaux décrits par le Mucem ; documenté | accepté tel quel (divergence documentée) |
| D17 | V4.3 : dégagement à partir de 1933 confirmé, restauration datée 1953-1965 (Lugdunum). ⚠️ règle de repli : une seule source date la restauration | résolu (correction appliquée) |
| D18 | V4.3 : première pierre du 16 juin 1875 confirmée (Ville de Paris, Aleteia) | résolu (fiche confirmée) |
| D19 | V4.3 : 2 600 m² (Centre international du vitrail), compatible avec « plus de 2 000 m² » ; documenté | accepté tel quel (divergence documentée) |
| D20 | V3.3 et V3.3-suite (décision de Tim) : 5 sources lues ; 17 000 (mémorial, tout le système), 19 000 à 20 000 (USHMM), plus de 22 000 (Archives d'Alsace, Larousse) : le chiffre dépend du périmètre, documenté dans SOURCES.md | accepté tel quel (divergence documentée) |
| D21 | V4.3 : 450 000 ans et 1971 confirmés (préfecture de la région Occitanie, Musées d'Occitanie) | résolu (fiche confirmée) |
| D22 | V3.3 et V3.3-suite : 1985 confirmé, déclaration de 1991 ajoutée | résolu |
| D23 | V3.3-suite : inauguration du 26 novembre 1966 | résolu (correction appliquée) |
| D24 | V3.3-suite : 1678 confirmé pour la Franche-Comté | résolu (fiche confirmée) |
| D25 | V3.3-suite : première pierre « vers 1163 » documentée | accepté tel quel (divergence documentée) |
| D26 | V3.3-suite : digue qui ferme le port aux navires anglais | résolu (correction appliquée) |
| D27 | V3.3 : 1190 = achats d'immeubles pour la maison commune | résolu (correction appliquée) |

Le détail des sources de D6 et D11 à D21 est dans SOURCES.md, « Bilan V4.3 ».

### Sources inaccessibles

| Id | Traitement | Résultat |
|---|---|---|
| S3 | Universalis Junior a la même limite qu'Universalis (introduction seule) | fusionné dans S2, qui reste |
| S4 | Chemins de mémoire contourné : les faits des Batailles et des Lieux concernés sont sourcés par Larousse et les sites des mémoriaux eux-mêmes (memorial-verdun.fr, Mémorial de la Shoah, Struthof) | contourné |
| S8 | data.gouv.fr reste bloqué ; contourné par les listes de préfets lues via l'API Wikipédia (cases C1 à C4 remplies) | contourné (reste suivi en C7 et S9) |

### Points incertains

Ces éléments étaient des incertitudes historiques **déjà signalées à l'utilisateur** dans l'app ou dans SOURCES.md. Elles ne sont pas des manques à combler : le traitement attendu (le signalement) est en place et a été vérifié le 15/12/2026.

| Id | Vérification | Où c'est signalé |
|---|---|---|
| P1 | Emplacements discutés de Gergovie, Castillon, Bir Hakeim | SOURCES.md, « Emplacements discutés » |
| P2 | Réplique de Cambronne et laudanum non retenus | SOURCES.md, bataille de Waterloo |
| P3 | Dates estimées de Vercingétorix, rôle de Jeanne d'Arc, Cro-Magnon figure représentative | fiches Personnages |
| P4 | Légende de l'escalier du roi d'Aragon, Mont-Saint-Michel « selon la tradition » | fiches Lieux |
| P7 | Tracés à la maille des départements actuels | README, Carte et Limites connues |
| P8 | Lascaux II (fac-similé) | légende de la photo, SOURCES.md (photos alternatives) |

### Tests, décisions et limites

| Id | Traitement | Résultat |
|---|---|---|
| A7 | Mode Défi livré en V3.2 (PR #35) | résolu |
| A10 | Logo : nouvelle couleur `--color-logo` (#8F5F0E en clair, 4,89:1 sur la crème ; #E8A93B en sombre) ; exemption retirée des tests a11y, hasard, theme-audio | corrigé |
| A12 | 12 images `apple-touch-startup-image` (tools/build-splash.mjs, 192 Ko au total, non mises en cache) | corrigé |
| A14 | Défi : avec la lecture automatique, le chronomètre attend la fin de la lecture (au plus 30 s, `chrono.apresLecture`, `chrono.lectureMax`) ; test 6 bis de tests/defi.js | corrigé |
| A16 | Au hasard : répartition des fiches sur le tour (`etalerFiches`, V4.1) ; la part des Régions reflète le contenu (865 cartes sur 1 075) et se règle par `sources` dans data/hasard-config.json | comportement voulu, documenté dans le README |
| A18 | Au hasard : nouveau mélange à chaque ouverture et XP sans plafond, choix de conception de la V4.1 | comportement voulu, documenté dans le README |
| A20 | Étapes des fiches Personnages et Lieux focalisables (Tab), Entrée ou Espace choisit l'étape de départ de l'écoute, annonce « Départ de l'écoute : étape N sur M » ; tests/audio-continu.js et tests/aria.js | corrigé |

Améliorations sans identifiant : « Écouter tout » lit d'abord l'introduction de la fiche (nom, rôle ou lieu, dates) ; les 178 boutons audio de la Frise sont redessinés par lots (à-coup de 60 à 100 ms supprimé, A11 reste) ; nouvelles suites tests/cross-browser.js, tests/aria.js et tests/relecture.js ; outils de relecture tools/audit-contenu.mjs et tools/relecture.html.

### V4.3-suite (15/12/2026, cache v34)

- D20 Struthof : sur décision de Tim, la carte donne la fourchette « entre 17 000 et 22 000 » et nomme les deux sources (Mémorial, Chemins de mémoire, lue le 15/12/2026 : « Nearly 22,000 died », camp et kommandos).
- D24 Nimègue : source de la carte précisée « (traités de 1678-1679) », texte inchangé.
- Deuxième source cherchée le 15/12/2026, sans résultat : Opéra Garnier, reprise du chantier en 1872 (lus : Opéra national de Paris « L'Opéra au XIXe siècle », Hérodote, Universalis ; aucun ne date la reprise) ; théâtre antique de Lyon, restauration de 1953 à 1965 (lus : ville de Lyon, Google Arts & Culture « Historical Cities » qui ne confirme que 1933, Métropole de Lyon ; Mérimée sans historique). Les deux corrections restent appuyées sur une seule source (règle de repli), sans nouvel élément dans MANQUES.md, sur décision de Tim.
- D26 La Rochelle : sur décision de Tim, la digue a un double rôle (« interdire les sorties des navires rochelais et empêcher le ravitaillement par les navires anglais ») d'après le blog Gallica de la BnF, lu le 15/12/2026. Le rôle contre les sorties est confirmé par une seconde source lue, la thèse de J.-R. Huguet (La Rochelle Université, 2019, HAL tel-03048354, p. 8 : « une digue empêchant toute sortie du port »). La thèse de T. Gouriou (2012), inaccessible (HAL refuse l'accès aux robots), n'est pas citée. D26 reste « résolu (correction appliquée) ».

## V5 — Enrichissement ciblé (15/12/2026, cache v35)

Lot V5 : 4 batailles (Crécy, Anthon, Agnadel, Héliopolis), 3 personnages (Renée Bordereau, Sophie de Sapinaud, Charles Janet), 1 lieu (mémorial national de la prison de Montluc). Sources et décisions : `tools/v5/batailles-v5.mjs`, `tools/personnages/fiches-4.mjs`, `tools/lieux/fiches-3.mjs` (champ `consultees` = pages lues). Aucun texte existant n'a changé (`node tools/verif-textes.mjs` : 0 contenu modifié, 17 ajoutés).

### Dates et effectifs vérifiés sur deux sources

| Contenu | Point | Sources lues | Résultat |
|---|---|---|---|
| Anthon | 11 juin 1430 | Wikipédia, musée d'histoire militaire de Lyon | concordant |
| Anthon | effectifs | Wikipédia (1 600 contre 4 000) ; musée : « inférieure en nombre », sans chiffre | une seule source chiffrée, les deux formulations affichées |
| Anthon | pertes | Wikipédia (plus de 200 noyés) ; musée (environ 300 morts, 600 prisonniers) | divergent, les deux affichés |
| Anthon | prise de Pusignan | Wikipédia donne le 7 juin et le 9 juin | fiche : « entre le 7 et le 10 juin » |
| Héliopolis | 20 mars 1800, commandement de Kléber | Wikipédia, M. Battesti (Fondation Napoléon) | concordant (Bonaparte avait quitté l'Égypte en août 1799) |
| Héliopolis | effectifs | Wikipédia (11 000-12 000 contre 40 000-45 000) ; Battesti (environ 11 000, armée « six fois plus puissante ») | les deux affichés |
| Agnadel | 14 mai 1509 | Wikipédia, Larousse | concordant |
| Agnadel | effectifs | Wikipédia seule (les pages Larousse lues n'ont pas de chiffre) | une seule source, signalé |
| Agnadel | vainqueur | Dictionnaire de l'Histoire de France (Larousse) : « armées françaises et impériales » ; Wikipédia et encyclopédie Larousse : Louis XII | documenté dans la fiche |
| Crécy | 26 août 1346 | Wikipédia, Larousse, Universalis Junior | concordant |
| Crécy | effectifs | Wikipédia seule, trois fourchettes (texte, encadré, estimations récentes) | les trois affichées ; Larousse et Universalis Junior sans chiffre |
| Crécy | canons | Larousse : « une première en Occident » ; Wikipédia : emploi incertain | non montrés sur le schéma, documenté |
| Renée Bordereau | mort | Wikipédia : 20 juillet 1822 ; notice BnF : 1828 ; la date de 1824 de la consigne n'a été trouvée dans aucune source | fiche : « 1770 – 1822 ou 1828 » |
| Charles Janet | naissance et mort | Wikipédia : 15 juin 1849, 7 février 1932 ; Casevitz-Weulersse (1988) et Billen & Wilson (2008) : 28 juin 1849, 7 janvier 1932 | dates des deux sources concordantes retenues, écart documenté |
| Sophie de Sapinaud | dates | notice IdRef (18 juin 1770 - 23 mai 1854) ; pas d'article Wikipédia | une source d'autorité ; récit d'après la transcription de ses Mémoires (blog), signalé dans la fiche |
| Montluc | période et rôle | Chemins de mémoire, dossier de presse DPMA | concordant |

### Points signalés

- memorial-montluc.fr ne sert plus le site du mémorial (contenu sans rapport, domaine repris) : non cité ; la fiche cite Chemins de mémoire et le dossier de presse du ministère des Armées.
- Archives du Rhône, Cairn, OpenEdition et HAL : pages non lisibles d'ici (protection anti-robots) ; ouvrages listés en « non consultés » ou « Pour aller plus loin ».
- Sophie de Sapinaud : aucune image sur Wikimedia Commons, médaillon SVG aux initiales.
- Charles Janet : photo de studio (vers 1925) versée sur Commons sous CC BY-SA 4.0 par un contributeur ; licence déclarée par celui-ci, crédit complet dans SOURCES.md.
- Fiches de bataille sans quiz propre : le format existant n'en a pas (récit en 5 étapes, schéma, fiche) ; le Défi ne tire donc pas les batailles.
- Frise : 178 → 186 événements (4 batailles, 3 personnages ajoutés automatiquement comme les 31 autres, le mémorial de Montluc). La consigne estimait 183 sans compter les personnages.

## V5-suite — Enrichissement ciblé, suite (15/12/2026, cache v36)

Lot V5-suite : 4 batailles (Ivry, Chesapeake, Isly, Sedan), 4 personnages (Angélique du Coudray, Sophie Germain, Jeanne Villepreux-Power, Marthe Gautier), 2 lieux (fort Delgrès, habitation Clément). Sources et décisions : `tools/v5/batailles-v5-suite.mjs`, `tools/personnages/fiches-4.mjs`, `tools/lieux/fiches-3.mjs`. Aucun texte existant modifié (`node tools/verif-textes.mjs`).

### Dates et effectifs vérifiés sur deux sources

| Contenu | Point | Sources lues | Résultat |
|---|---|---|---|
| Chesapeake | 5 septembre 1781 | Wikipédia, Cols bleus (Marine nationale) | concordant |
| Chesapeake | 24 contre 19 vaisseaux | Wikipédia, Cols bleus | concordant |
| Chesapeake | pertes | Wikipédia (texte : 300 tués britanniques ; encadré : 90 morts), Cols bleus (90 morts, 246 blessés ; 220 Français contre 230 pour Wikipédia) | les deux affichés |
| Ivry | 14 mars 1590 | Wikipédia, Larousse, préfecture de l'Eure, Herodote.net | concordant ; le 14 mai de l'article Cairn cité dans la demande n'a pas pu être lu |
| Ivry | effectifs | Wikipédia et préfecture de l'Eure (8 000 + 3 000 contre 12 000 + 4 000) ; Herodote.net (« trois fois plus nombreuses ») | les deux affichés |
| Ivry | siège de Paris | Wikipédia : Paris assiégé « depuis près d'un an » avant Ivry ; Larousse : blocus à partir du 7 mai 1590 | la fiche suit le Larousse, écart signalé |
| Sedan | 1er septembre 1870, capitulation le 2 | Wikipédia, Larousse | concordant |
| Sedan | effectifs | 120 000 Français (les deux) ; 200 000 Allemands (Wikipédia) ou environ 240 000 (Larousse) ; canons 560 ou 400 | les deux affichés |
| Sedan | prisonniers | 104 000 (Wikipédia) ou 83 000 (Larousse) | les deux affichés |
| Isly | 14 août 1844 | encadré de Wikipédia, Herodote.net, article sur le traité de Tanger | concordant ; le texte de Wikipédia parle d'une marche « dans la nuit du 15 au 16 août », signalé |
| Isly | effectifs | 10 000 ou 11 000 Français ; 45 000 Marocains (Wikipédia) ou 60 000 cavaliers (Herodote.net) | les deux affichés |
| Isly | traité de Tanger, 10 septembre 1844 | Wikipédia, K. J. Perkins (Encyclopedia of the Modern Middle East and North Africa) | concordant |
| Angélique du Coudray | naissance | Wikipédia : 1714 ; Shewrote : « 1712 ? » | « 1712 ou 1714 » |
| Angélique du Coudray | mort | 1794 (Wikipédia, Shewrote, JSTOR Daily) ; 1789 (fichier d'autorité allemand, CERL) | 1794 retenu, écart signalé |
| Sophie Germain | prix de l'Académie | 1815 (Wikipédia, concours) ; décerné en 1816 (Larousse, Université Paris Cité) | « décerné en 1816 » |
| Jeanne Villepreux-Power | naufrage | 1838 (Wikipédia) ; 1843 (muséum d'Oxford) | année non donnée dans la fiche, écart signalé |
| Marthe Gautier | 10 septembre 1925 - 30 avril 2022 | Wikipédia ; Handicap.fr avec l'AFP (30 avril 2022, 96 ans) ; Ville de Paris et CNRS News (1925 - 2022) | concordant |
| Fort Delgrès | classement MH 21 novembre 1977 | Wikipédia, notice Mérimée | concordant |
| Habitation Clément | classement MH 9 août 1996 | notice Mérimée, Fondation Clément | concordant ; l'inscription de 1991 citée par Wikipédia est annulée selon Mérimée |

### Points signalés

- Frise : 186 → 196 (4 batailles, 4 personnages, fort Delgrès, habitation Clément), sous le plafond de 200.
- Pages non lisibles d'ici : Cairn, HAL, Universalis (Bugeaud, Sedan), Digithèque MJP (texte du traité de Tanger).
- Sources en anglais citées : Encyclopedia of the Modern Middle East and North Africa (traité de Tanger), JSTOR Daily (Angélique du Coudray), muséum d'Oxford et Malacological Society (Jeanne Villepreux-Power), CNRS News (Marthe Gautier).

## V3.1d-pilote — Sources locales des Régions (16/12/2026, cache v39)

Test d'une stratégie « archives + villes + monuments » avant de décider d'étendre la recherche de sources aux cartes Régions encore sur Wikipédia. Décisions et passages : `tools/sources/regions-v31d.mjs` ; détail carte par carte : SOURCES.md, « Bilan du lot V3.1d-pilote ». Aucun texte modifié (`node tools/verif-textes.mjs`).

- **Départements** : la liste proposée par Tim est gardée (un par région). Aucun n'avait été entièrement analysé en V3.1c : seules 5 cartes de ces départements l'avaient été (d21-8, d2A-1, d59-1, d33-1, d31-3), et 4 d'entre elles sont réexaminées ici avec les nouvelles sources.
- **Cartes** : 98 dans les 13 départements, dont 93 sourcées par Wikipédia et analysées ; les 5 autres (Élysée, Musée de la Résistance en ligne, notice Mérimée du Capitole) ne sont pas touchées.
- **Taux de couverture : 9 / 93 = 9,7 %.** Décision selon les critères de Tim (< 10 %) : **abandon de l'extension**, documenté dans MANQUES.md, section 7 « V3.1d (abandonné) ».
- **Par famille de sources** : sites de villes et métropoles 3 (Toulouse Métropole, musée Carnavalet de la Ville de Paris, Ville de Bron), POP / Mérimée 1 (Notre-Dame de Paris), archives 1 (FranceArchives, peste de 1720), autres sites institutionnels 1 (Banque des Territoires), Larousse 3 (préfectures de la Côte-d'Or et de la Seine-Maritime, édit de Nantes).
- **Deux sources** : chaque carte remplacée garde les mêmes faits dans la nouvelle page et dans la page Wikipédia d'origine ; aucune correction de texte n'a été faite. Équivalences admises et écrites dans le passage : « chef-lieu de département » pour « préfecture », « comté de Toulouse » pour « domaine toulousain ».
- **Cartes limites non retenues** : maison Bonaparte (le donateur n'est qu'implicite chez la Fondation Napoléon, et la notice POP donne 1924), raid de Dieppe (Anciens Combattants Canada ne dit pas en toutes lettres que la 2e Division a débarqué), feux de Gironde (« deux incendies », pas « de nombreux feux »), saint Saturnin (« vers l'an 250 »).

| Carte | Point | Carte | Page lue | Suite |
|---|---|---|---|---|
| d2A-1 | Don de la maison Bonaparte à l'État | 1923 | Fondation Napoléon : 1923 ; notice POP MDI051 : 1924 | à trancher (2 sources) |
| d2A-3 | Marches de l'escalier du roi d'Aragon | 187 | Agence du tourisme de la Corse : 189 | à trancher |
| d35-6 | Reconstruction de Saint-Malo | 1947-1960 | Inventaire du patrimoine (Région Bretagne) : 1948-1960 | à trancher |
| d59-5 | Chef-lieu du Nord à Lille | 1803 | Larousse « Lille » : 1804 | à trancher |
| d21-13 | États de Bourgogne au palais de Dijon | 1679 | Larousse « Dijon » : 1674 | à trancher |

Sources inaccessibles ou sans résultat : insee.fr (erreur), une notice POP (PA00099066, erreur), sites des préfectures de la Côte-d'Or et de la Seine-Maritime (accueil sans le chef-lieu), pages d'histoire des archives départementales introuvables par la recherche pour 6 départements (Archives d'Alsace lisibles mais sans les faits), loi du 15 mai 1975 non trouvée sur Légifrance ; Persée et OpenEdition écartés (consigne).


## V6 — Frise 2.0 : plafond de 300 événements (16/12/2026, cache v40)

Plafond relevé de 200 à 300 dans `tools/build-frise.mjs` (constantes `PLANCHER = 100, PLAFOND = 300`). Refus vérifié des deux côtés : avec un plafond abaissé à 195, puis un plancher relevé à 197, le script refuse les 196 événements (« volume hors cible ») ; avec 100-300, `data/frise.json` et `SOURCES.md` sont régénérés à l'identique. `tools/verif-textes.mjs` : 0 texte modifié.

### Protocole de mesure

- Frise factice de 300 événements : les 196 réels plus 104 copies (identifiant suffixé `-fx`, rangées à côté de l'original), servie à la place de `data/frise.json` par `page.route` ; jamais écrite sur disque. Pixel 7 émulé, Chromium sans interface, processeur bridé ×6, service worker désactivé.
- Défilement de la vue Liste : 4 s à 14 px par image (comme `tests/frise.js`) ; défilement rapide : 40 px par image (≈ 2 400 px/s). Vue compacte : 24 px par image, zooms 1 et 4. Rendu initial : du toucher de l'onglet Frise à la première image peinte avec la liste (chargement du JSON compris). Filtre : une époque puis Réinitialiser. Tas JS après ramasse-miettes.
- Chiffre retenu : médiane des passages. **Le bruit de la machine est fort** : d'une série à l'autre, le 95e centile d'une même version varie de 44 à 54 images/s. La comparaison qui fait foi est donc la **mesure alternée** (un passage de l'ancienne version, un passage de la nouvelle, 10 fois), qui donne la même charge aux deux.
- Plancher de la machine : une page de 400 paragraphes simples donne 60 images/s en médiane et **56 au 95e centile** dans les mêmes conditions.

### Avant (main, cache v39) et après (V6 final), 300 événements, mesure alternée sur 10 passages

| Mesure | Avant | Après |
|---|---:|---:|
| Liste : images/s, médiane | 59,9 | 60,2 |
| Liste : images/s, 95e centile | 46,7 | 43,5 |
| Rendu initial | 318 ms | 280 ms |
| Filtre puis Réinitialiser | 234 ms | 160 ms |
| Nœuds DOM (vue Liste) | 8 518 | 5 188 |
| Tas JS (vue Liste) | 1,9 Mo | 1,9 Mo |
| Passage à la vue compacte | 301 ms | 259 ms |
| Vue compacte, zoom 1 : médiane / 95e centile | 60,2 / 50,3 | 60,2 / 46,7 |
| Vue compacte, zoom 4 : médiane / 95e centile | 60,2 / 51,5 | 60,2 / 50,0 |
| Tas JS (vue compacte) | 2,7 Mo | 2,7 Mo |

Le code de la vue compacte est **identique** avant et après : son écart (50,3 → 46,7) mesure le bruit qui reste même en mesure alternée, du même ordre que celui de la liste (46,7 → 43,5). Une première série alternée, prise avec l'option « époques hors écran non rendues » (retirée ensuite, voir Décision), donnait 48,5 → 48,1 au 95e centile, filtre 198 → 138 ms.

### Séries séparées (9 passages chacune, même machine, à des moments différents)

| Mesure | Avant 196 | Après 196 | Avant 300 | Après 300 |
|---|---:|---:|---:|---:|
| Liste : médiane / 95e centile (images/s) | 59,9 / 51,3 | 60,2 / 53,8 | 59,9 / 47,2 | 59,9 / 54,3 |
| Rendu initial | 232 ms | 202 ms | 292 ms | 224 ms |
| Filtre puis Réinitialiser | 136 ms | 98 ms | 218 ms | 121 ms |
| Nœuds DOM | 5 807 | 3 675 | 8 518 | 5 188 |
| Défilement rapide : médiane / 95e centile | — | — | 59,9 / 38,9 | 59,5 / 43,1 à 44,4 |

Le gain du 95e centile vu dans ces séries (47 → 54) n'est **pas confirmé** par la mesure alternée : c'est du bruit. Les gains sur le filtre (−30 à −45 %), le nombre de nœuds (−37 à −39 %) et, dans une moindre mesure, le rendu initial se retrouvent dans toutes les séries.

### Décision

1. À 300 événements, la médiane tient (60 images/s ≥ 55) mais le 95e centile tombe à 47-49 images/s, sous le seuil de 50 : **le critère n'est pas rempli, la virtualisation renforcée est codée** (rendu à la demande, README « Accessibilité et performances ») : cartes légères complétées par `IntersectionObserver` à moins de 1 000 px de l'écran, allégées au-delà ; un bouton 🔊 inséré ne relance plus la mise à jour de tous les boutons (`audio.js`).
2. Après coup, le 95e centile ne s'améliore pas en mesure alternée (écart dans le bruit, de −3 à 0 image/s). Variantes essayées sans gain mesurable : sans ombre des cartes, ombre courte, en-têtes d'époque non collants, sans la ligne verticale, `content-visibility` par époque seule ou par carte seule. La trace du navigateur montre des images lentes dominées par la peinture et la composition (sans GPU) et par le test d'intersection : les quelques images à 20-25 ms ne viennent pas du nombre de cartes dans la page.
3. `content-visibility: auto` sur chaque époque, essayé puis **retiré** : sans gain en mesure alternée, il faussait la position de défilement (hauteur estimée des époques jamais affichées, écart de 168 px à 9 000 px de défilement) et aurait fait sauter la page vers le haut sur Safari, qui ne compense pas ces écarts. Les mesures « Après » ci-dessus ont été prises avec cette option ; sans elle, la capture de la vue Liste est identique au pixel près à celle d'avant (voir Vérifications).
4. Le rendu à la demande est gardé : il ne coûte rien à l'écran (même hauteur, mêmes textes, même ordre de tabulation, 0 violation axe) et allège nettement les filtres et la page. Le 95e centile réel est à mesurer sur un téléphone (MANQUES A11).

### Vue compacte à 300 points

Chaque événement garde un créneau de largeur fixe et les étiquettes alternent sur 4 rangées : la densité par écran ne dépend pas du nombre d'événements. À 300, la frise s'allonge (8 160 px au zoom 1, soit 20 écrans de téléphone, contre 13 ; 28 752 px au zoom 4, 70 écrans contre 47). Contrôle des boîtes d'étiquette : **0 chevauchement aux 4 zooms**, à 196 et à 300. Au zoom 1, la moitié des étiquettes sont tronquées à 3 lignes, comme à 196 (situation inchangée). Aucune modification proposée pour l'instant ; voir le rapport du lot pour les pistes (saut par époque).

### Vérifications

- 15 suites vertes ; `tests/frise.js` passe de 86 à 106 contrôles (plafond 100-300 dans le script, cartes légères, même hauteur légère/complète, aria-controls, focus clavier, Tab vers 🔊, retour « ← Frise » sur un événement lointain, liste filtrée complète, 300 événements avec défilement, 0 chevauchement dans la vue compacte).
- axe-core : 0 violation sérieuse ou critique sur 64 écrans × 2 thèmes (aucun écran nouveau : l'apparence de la Frise ne change pas).
- Capture de la vue Liste à 9 000 px de défilement, avant et après, en clair et en sombre : identiques au pixel près. Pas de captures avant/après jointes, puisque rien ne change à l'écran.
- Lighthouse 13 mobile, Accueil, 3 passages : 98 / 100 / 100 / 100, CLS 0 à 0,0004.
- `SOURCES.md` inchangé (sa phrase de méthode « 200 au plus » n'a pas été modifiée, pour respecter « SOURCES.md inchangé » : à mettre à jour au prochain lot de contenu).

## V6-suite — Frise : recherche et saut à une époque (16/12/2026, cache v41)

Demandé par Tim après validation de V6 : points 1 (« sauter à une époque ») et 2 (« recherche par mot-clé ») du rapport V6 ; le filtre par siècle est écarté.

### Mise en page retenue

- **Recherche** : un champ en tête du groupe « Filtres de la frise », au-dessus des rangées Époque et Onglet source, avec le même style que la recherche des Lieux et des Personnages (`.pe-search`). Le champ est un filtre comme les autres : il est combiné aux époques, aux onglets et à la région, compté dans « Réinitialiser (n) », vidé par Réinitialiser ou par Échap, gardé pendant la session. Il cherche dans le titre et le contexte, sans accents ni majuscules (texte normalisé une fois par événement).
- **Aller à une époque** : une rangée défilable « Aller à » sous le compteur, dans un repère `nav` « Aller à une époque », visible dans les deux vues. Les boutons ont un style distinct des filtres (contour, pastille de couleur d'époque) pour ne pas être pris pour des filtres. Une époque absente de la liste filtrée est désactivée.
- Vue Liste : le bloc de l'époque est amené en haut de l'écran (saut immédiat, recalé sur quelques images puisque les cartes hors écran ont une hauteur estimée), puis son titre `h2` reçoit le focus (`tabindex="-1"`). Vue compacte : défilement horizontal (doux, sauf `prefers-reduced-motion`) jusqu'au premier événement de l'époque, qui reçoit le focus.

### Mesures

- Recherche (« roi »), de la frappe à l'image affichée, médiane de 5 : **13 ms**, **56 ms** avec le processeur bridé ×4 (196 événements). À 300 événements factices, frappe de « r », « ro », « roi » puis effacement : 10 à 23 ms. Objectif < 100 ms atteint.
- Saut : le bloc de l'époque arrive à moins de 2 px du haut de l'écran (contrôlé pour le XIXe et la Préhistoire, au clic et au clavier).

### Vérifications

- 15 suites vertes. `tests/frise.js` : 125 contrôles (19 nouveaux : recherche sans accents, dans le contexte, combinée, sans résultat, Échap, session, Réinitialiser, temps à 196 et 300 événements, 7 boutons, saut au clic et au clavier, dernière époque, époques désactivées, vue compacte).
- axe-core : 0 violation sérieuse ou critique sur **66 écrans** × 2 thèmes (2 écrans ajoutés : « Frise · recherche », « Frise · aller au XIXe »). `tests/theme-audio.js` audite aussi le contraste AA de la frise avec une recherche active, en clair et en sombre.
- `tools/verif-textes.mjs` : 0 texte modifié. `SOURCES.md` : seule la phrase de méthode change (« 300 au plus »).
- Captures avant/après (liste, vue compacte, recherche, sauts, clair et sombre) : dossier `v6-suite` des fichiers du projet.
- Lighthouse 13 mobile, Accueil, 3 passages : 98 / 100 / 100 / 100, CLS 0,0004.

## V7 — Lieux de mémoire : dates de construction (16/12/2026, cache v42)

Demandé par Tim : pour chacun des 34 Lieux, une date de construction (bâtiment), une période d'occupation (site naturel ou archéologique) ou une date d'inauguration (lieu contemporain), visible dans l'en-tête de la fiche et appuyée sur 2 sources indépendantes. Aucun texte existant n'est modifié.

### Méthode

- Wikipédia (fr) lu par l'API MediaWiki (infobox et texte), puis une seconde source lue par WebFetch : la notice Mérimée (POP) pour chaque bâtiment protégé, et, quand POP ne donne que le siècle, Larousse, Universalis, le ministère de la Culture, les discours de l'Élysée (inaugurations), la Fondation Napoléon, Chemins de mémoire ou le site du gestionnaire.
- La valeur affichée est ce que les sources disent toutes. Un détail donné par une seule source est affiché comme « Précision », attribué à cette source. Quand les sources se contredisent, la fiche affiche « Les sources diffèrent » avec chaque valeur et sa source (même règle que les batailles et les personnages).
- Passages lus, source par source : `tools/sources/construction-v7.mjs`. `tools/build-lieux.mjs` refuse un lieu sans entrée ou une date à moins de 2 sources distinctes.

### Dates par lieu

| Lieu | Catégorie | Valeur affichée | Sources | Divergence affichée |
|---|---|---|---|---|
| Grotte de Lascaux | Période | Ornée il y a environ 21 000 ans | Wikipédia ; ministère de la Culture (archeologie.culture.gouv.fr) | 21 000 (Wikipédia) ; 21 500-21 000, après une estimation de 23 000 (ministère) |
| Alignements de Carnac | Période | Érigés au Néolithique, vers 4500 av. J.-C. | Wikipédia ; ministère de la Culture | — |
| Site d'Alésia | Période | Oppidum gaulois (Ier siècle av. J.-C.), puis ville gallo-romaine | Universalis ; DRAC Bourgogne | — |
| Plages du Débarquement | Période | Plage naturelle, débarquement du 6 juin 1944 | Wikipédia ; Chemins de mémoire | — |
| Pont du Gard | Construction | Ier siècle apr. J.-C. | Wikipédia ; POP PA00103291 | — |
| Arènes de Nîmes | Construction | Fin du Ier siècle apr. J.-C. | Wikipédia ; Ville de Nîmes ; POP PA00103091 | — |
| Théâtre antique de Lyon | Construction | Sous Auguste, agrandi au début du IIe siècle | Wikipédia ; Office du tourisme de Lyon | 15 av. J.-C. et 120 (Office du tourisme) |
| Basilique de Vézelay | Construction | 1120 – vers 1150, chœur gothique plus tardif | Wikipédia ; Universalis ; POP PA00113932 | chœur : 1185-1190 / XIIIe siècle |
| Abbaye de Cluny | Construction | Cluny III : 1088 – 1130 | Wikipédia ; Universalis | — |
| Cathédrale de Chartres | Construction | 1194 – vers 1225, consacrée en 1260 | Wikipédia ; Larousse | — |
| Cité de Carcassonne | Construction | Antiquité tardive – Moyen Âge, restaurée au XIXe siècle | Wikipédia ; POP PA00102588 | IIIe-XIIIe / Ve, XIe, XIIe siècles |
| Mont-Saint-Michel | Construction | XIe – XVIe siècle (abbaye depuis 966) | Wikipédia ; Larousse ; POP PA00110460 | — |
| Saint-Sernin de Toulouse | Construction | Chantier vers 1080, consacrée en 1096 | Wikipédia ; POP PA00094524 | fin : XIIIe / XIIe siècle |
| Château des ducs de Bretagne | Construction | XVe – XVIe siècle sur un château du XIIIe | Wikipédia ; POP PA00108657 | XIIIe-XVIIIe / XVe-XVIe |
| Citadelle de Bonifacio | Construction | À partir de 830 | Wikipédia (article de la citadelle) ; Chemins de mémoire | — |
| Château de Chambord | Construction | À partir de 1519, achevé sous Louis XIV | Wikipédia ; Universalis ; ministère des Affaires étrangères | fin du chantier : 1547 / sous Henri II |
| Château de Chenonceau | Construction | 1513 – 1521 | Wikipédia ; POP PA00097654 | — |
| Château de Fontainebleau | Construction | Surtout XVIe, remanié jusqu'au XIXe | Wikipédia ; POP PA00086975 | XIIe-XIXe / XVIe (+ XVIIIe-XIXe) |
| Château de Versailles | Construction | XVIIe siècle – 1710 | Wikipédia ; Larousse ; POP PA00087673 | Louis XIII : 1623 / 1624-1634 |
| Vaux-le-Vicomte | Construction | 1656 – 1661 | Wikipédia ; Universalis ; POP PA00087074 | — |
| Panthéon | Construction | Première pierre 1764, achevé vers 1790 | Wikipédia ; Fondation Napoléon | 1757-1790 / 1764-1789 |
| Arc de triomphe | Construction | 1806 – 1836 | Wikipédia ; POP PA00088804 ; Fondation Napoléon | — |
| Tour Eiffel | Construction | 1887 – 1889 | Wikipédia ; Larousse ; POP PA00088801 | — (POP : 1888 ; 1889) |
| Opéra Garnier | Construction | 1862 – 1875 | Wikipédia ; POP PA00089004 | — |
| Sacré-Cœur | Construction | Fin XIXe – début XXe siècle | Wikipédia ; POP PA75180004 | 1875-1923 / 1874-1919 |
| Familistère de Guise | Construction | Seconde moitié du XIXe, jusqu'en 1883-1884 | Wikipédia ; POP PA00115695 | début : 1858 / 1849 |
| Prison de Montluc | Construction | 1921 | Wikipédia ; POP PA69000040 | — |
| Fort Delgrès | Construction | Milieu du XVIIe siècle – 1780 | Wikipédia ; POP PA00105850 | 1649 / 1650 |
| Habitation Clément | Construction | Fin XVIIIe – XIXe siècle | Wikipédia ; POP PA00105971 | — |
| Mémorial de Verdun | Inauguration | 17 septembre 1967, rouvert le 21 février 2016 | Wikipédia ; Mémorial de Verdun | — |
| Mémorial de la Shoah | Inauguration | Janvier 2005 (25 janvier selon l'Élysée) | Wikipédia ; Élysée ; Mémorial de la Shoah | — |
| Centre Pompidou | Inauguration | 31 janvier 1977 | Wikipédia ; Élysée | — |
| MuCEM | Inauguration | Juin 2013 | Wikipédia ; Élysée | 7 juin (Wikipédia) / 4 juin (Élysée) |
| Mémorial ACTe | Inauguration | 10 mai 2015 | Wikipédia ; Élysée | — |

### Écarts entre la ligne de dates existante et les sources V7 (non corrigés)

La ligne de dates sous le nom (champ `dates`, antérieur au lot) n'a pas été touchée. Les écarts suivants sont signalés pour une décision de Tim :

- **Chartres** : « 1194 – vers 1220 » ; Wikipédia et Larousse donnent 1225 pour la fin du gros œuvre (2 sources concordantes).
- **Vaux-le-Vicomte** : « 1658 – 1661 » ; Wikipédia et Universalis font commencer le château en 1656 (2 sources concordantes).
- **Panthéon** : « 1758 – 1790 » ; Wikipédia donne 1757 (chantier) et 1764 (première pierre), la Fondation Napoléon 1764-1789.
- **Opéra Garnier** : « 1861 – 1875 » ; première pierre en 1862 (Wikipédia et POP), Wikipédia situant le début des travaux en 1861.
- **Citadelle de Bonifacio** : « Génoise à partir de 1195 » ; Wikipédia (article de la citadelle) date la prise génoise de 1187 et indique qu'en 1195 les Pisans reprennent la ville.
- **Mémorial de la Shoah** : « 1956 » ; le site du Mémorial date le Mémorial du martyr juif inconnu du 30 octobre 1956, Wikipédia de 1957.
- **Tim avait cité** « Mémorial de la Shoah : inauguré le 27 janvier 2005 » et « MuCEM : inauguré le 7 juin 2013 » : les sources lues donnent janvier 2005 (25 janvier selon l'Élysée) et le 4 ou le 7 juin 2013 ; la fiche affiche ce que disent les sources.

### Vérifications

- 15 suites vertes. `tests/lieux.js` : 87 contrôles (7 nouveaux : une ligne par fiche, 2 sources distinctes, 25/4/5 par catégorie, sources des étapes inchangées, en-tête Période d'Alésia et son renvoi, divergence de Versailles, inauguration de Verdun).
- axe-core : 0 violation sérieuse ou critique sur **70 écrans** × 2 thèmes (4 fiches ajoutées : Chambord, Tour Eiffel, Chartres, MuCEM).
- `tools/verif-textes.mjs` : 0 texte modifié ; 131 textes ajoutés au champ `construction`, dans les 34 fiches (comptés à part).
- Lighthouse 13 mobile, Accueil, 3 passages : 98 / 100 / 100 / 100, CLS 0,0004.
- Captures avant/après (Versailles, Chambord, Chartres, Tour Eiffel ; clair et sombre) : dossier `v7` des fichiers du projet. Notre-Dame de Paris, citée dans la demande, n'est pas un des 34 Lieux : la cathédrale Notre-Dame de Chartres la remplace.

## V7-suite — Lieux : dates corrigées et fiches courtes (16/12/2026, cache v43)

Demandé par Tim après validation de la V7 : (A) régler les 6 écarts entre la ligne de dates des fiches et les sources V7 (corriger seulement si 2 sources indépendantes confirment, sinon afficher les deux valeurs ; Panthéon : deux valeurs sans trancher) ; (B) ajouter des fiches courtes pour les bâtiments cités dans les cartes de l'Accueil et des Régions, avec la possibilité de se limiter à 20 et de signaler le reste.

### A. Lignes de dates

| Lieu | Avant | Après | Décision | Sources |
|---|---|---|---|---|
| Cathédrale de Chartres | 1194 – vers 1220, consacrée en 1260 | 1194 – vers 1225, consacrée en 1260 | corrigée | Wikipédia (« 1194-1225 ») ; Larousse (« entre 1194 et 1225 ») |
| Vaux-le-Vicomte | 1658 – 1661 | 1656 – 1661 | corrigée | Wikipédia (infobox 1656-1661) ; Universalis (château 1656-1660, décors 1658-1661) |
| Opéra Garnier | 1861 – 1875 | 1862 – 1875 | corrigée | Wikipédia (première pierre le 5 mai 1862) ; POP PA00089004 (1862 ; 1875) |
| Mémorial de la Shoah | 1956, devenu Mémorial de la Shoah en 2005 | 30 octobre 1956, devenu Mémorial de la Shoah en 2005 | corrigée | Mémorial de la Shoah (« On October 30, 1956 ») ; EHNE, Annette Wieviorka (« October 30, 1956 ») |
| Citadelle de Bonifacio | Génoise à partir de 1195, française depuis 1768 | Génoise à partir de 1187 (Wikipédia) ou de 1195 (CNES), française depuis 1768 | deux valeurs | Wikipédia, article de la citadelle (Génois en 1187, Pisans en 1195) ; CNES Géoimage (période génoise « à partir de 1195 ») |
| Panthéon | 1758 – 1790, Panthéon depuis 1791 | Chantier ouvert en 1757 (Wikipédia) ou première pierre en 1764 (Fondation Napoléon) ; achevé en 1789-1790, Panthéon depuis 1791 | deux valeurs (demande de Tim) | Wikipédia (1757, 1764, 1790) ; Fondation Napoléon (1764-1789) |

- **Bonifacio** : la formulation proposée par Tim (« Génois en 1187, Pisans en 1195 ») ne repose que sur Wikipédia ; le CNES fait commencer la période génoise en 1195. Faute de 2e source pour 1187, la ligne affiche les deux valeurs.
- **Mémorial de la Shoah** : l'article Wikipédia parle d'une inauguration en 1957 ; le Mémorial et l'EHNE donnent le 30 octobre 1956 (2 sources), retenu.
- Les sources de chaque ligne modifiée s'ajoutent à la liste de la fiche et leurs numéros s'affichent après la ligne. Décisions et passages : `tools/sources/dates-v7-suite.mjs`. `tools/build-lieux.mjs` exige le texte décidé ; `tools/verif-textes.mjs` n'accepte que ces 6 modifications.

### B. Fiches courtes

- **20 fiches** retenues (option de Tim) : Notre-Dame de Paris, château d'Amboise, palais des papes, théâtre antique d'Orange, cathédrales d'Amiens et de Bourges, basilique de Saint-Denis, châteaux de Blois, de Chantilly, de Rambouillet et de Montségur, abbayes de Fontevraud, de Moissac et aux Hommes, citadelle de Besançon, viaduc de Garabit, pont Valentré, Parlement de Bretagne, palais des ducs et des états de Bourgogne, Mémorial de l'abolition de l'esclavage (Nantes).
- Critère : les monuments les plus connus de la liste, avec une notice POP ou une page officielle datée. Ils couvrent 10 régions et 5 époques (Antiquité, Moyen Âge, Ancien Régime, XIXe, XXe) ; aucun dans le Grand Est, la Nouvelle-Aquitaine ni en Corse (les bâtiments corses de la liste, à Bastia, sont reportés).
- **8 bâtiments de la liste ont déjà une fiche complète** (Cluny, Vézelay, Chartres, Chambord, Tour Eiffel, Versailles, Mont-Saint-Michel, Carcassonne) : pas de fiche courte en double.
- **12 reportés au lot V7-ter** (MANQUES.md, A22) : monastère royal de Brou, abbaye d'Aurillac, Cité de la gastronomie de Dijon, abbaye de Tournus, château de Valençay, citadelle et palais des Gouverneurs de Bastia, abbayes de Clairvaux, de Saint-Maur-des-Fossés (démolie), de Royaumont et de Gellone, Mémorial de Cayenne.
- Chaque date : Wikipédia (API) et la notice Mérimée (POP) pour 17 fiches ; France.fr (Orange), Tourisme Occitanie (pont Valentré, où POP ne donne que le XVIe siècle, écarté) et Nantes Métropole (mémorial) pour les 3 autres. 6 divergences affichées (Amboise, Amiens, Blois, Fontevraud, Garabit, pont Valentré) ; aucune date introuvable.
- Photos : 20 fichiers Wikimedia Commons sous licence libre (CC BY, CC BY-SA, CC0), WEBP 400 px ≤ 40 Ko. Abbaye aux Hommes : la photo montre les bâtiments conventuels (hôtel de ville de Caen) et l'abbatiale ; Moissac : le cloître.
- Écarts relevés sans correction (les cartes ne sont pas modifiées) : la carte du théâtre d'Orange date l'édifice du « Ier siècle av. J.-C. », France.fr du « Ier siècle de notre ère » (Auguste règne de 27 av. J.-C. à 14 apr. J.-C.) ; la carte du viaduc de Garabit donne une mise en service en 1888 comme Wikipédia, POP dit 1889.

### Vérifications

- 15 suites vertes. `tests/lieux.js` : 111 contrôles (24 nouveaux : 6 lignes de dates et leurs 2 sources, 20 fiches courtes sans récit ni doublon, construction sur 2 sources, localisation, carte d'origine, notice POP, photos libres, bilan SOURCES, grille de 54 vignettes et badge « Fiche courte », renvois de la ligne de dates du Panthéon, fiche courte du viaduc de Garabit : pas de récit ni d'écoute continue, audio court, « Cité dans » vers la carte d'origine et retour, fiche complète qui retrouve son écoute).
- axe-core : 0 violation sérieuse ou critique sur **76 écrans** × 2 thèmes (6 ajoutés : Panthéon, Bonifacio, Notre-Dame de Paris, palais des papes, viaduc de Garabit, Mémorial de l'abolition de l'esclavage). Les renvois de la ligne de dates, sur le fond coloré de l'époque, sont en texte plein et soulignés (contraste et lien distinct du texte).
- `tools/verif-textes.mjs` : 6 lignes de dates modifiées, toutes tracées (`dates-v7-suite.mjs`) ; 20 fiches courtes comptées comme ajouts ; aucun autre texte modifié.
- Lighthouse 13 mobile, Accueil, 3 passages : 98 / 100 / 100 / 100, CLS 0,0004 au plus.
- Captures : avant/après des 6 fiches modifiées, 4 fiches courtes en entier et la grille, en clair et en sombre (dossier `v7-suite` des fichiers du projet).

## V7-ter — Lieux : 12 fiches courtes, carte d'Orange, Garabit et pont Valentré (16/12/2026, cache v44)

Demandé par Tim après validation de la V7-suite : (A) corriger la date de la carte Régions du théâtre d'Orange si 2 sources confirment ; (B) ajouter en fiches courtes les 12 bâtiments reportés ; (C) harmoniser la mise en service du viaduc de Garabit et vérifier la notice POP du pont Valentré.

### A. Carte pac-3, théâtre antique d'Orange

- Avant : « Ier siècle av. J.-C. ». Après : **« Ier siècle apr. J.-C. »**.
- Sources : France.fr (« édifié sous l'empereur Auguste au Ier siècle de notre ère ») et World History Encyclopedia, Mark Cartwright, 2016 (« Construit au Ier siècle de notre ère »). Wikipédia, source de la carte, ne donne que le règne d'Auguste ; aucune source lue ne dit « av. J.-C. ».
- « Début du Ier siècle » n'est pas retenu : World History Encyclopedia écrit aussi « à la fin du Ier siècle de notre ère ». Le texte de la carte et sa source ne changent pas. Contrôles : `tools/build-regions.mjs`, `tools/verif-textes.mjs` (`tools/sources/corrections-v7-ter.mjs`, V7T-1).

### B. 12 fiches courtes

| Fiche | Valeur affichée | Sources | Note |
|---|---|---|---|
| Monastère royal de Brou | À partir de 1506 | Wikipédia ; POP PA00116318 | ⚖️ église 1513-1532 (Wikipédia) ou 1506-1512 (POP) |
| Abbaye Saint-Géraud d'Aurillac | Église reconstruite au XVIIe et au XIXe siècle | Wikipédia ; POP PA00093448 | fondée avant 885, détruite en 1569 (Wikipédia) |
| Cité de la gastronomie (Dijon) | Inaugurée le 6 mai 2022 | Wikipédia ; Banque des Territoires | classée « contemporain » : les deux sources datent l'ouverture ; première pierre en 2019 (Wikipédia seule) |
| Abbaye de Tournus | Église abbatiale des XIe et XIIe siècles | Wikipédia ; POP PA00113488 | fondée en 875, chœurs consacrés en 1019 et 1120 |
| Château de Valençay | Reconstruit au XVIe, agrandi au XVIIe siècle | Wikipédia ; POP PA00097475 | ⚖️ vers 1540 (Wikipédia) ou 1520 et 1550 (POP) |
| Citadelle de Bastia | À partir des années 1380 | Wikipédia ; POP PA00099158 | — |
| Palais des Gouverneurs (Bastia) | Autour du fort de 1380, agrandi aux XVe et XVIe siècles | Wikipédia (palais et citadelle) ; POP PA00099158 | 1448 selon l'article de la citadelle |
| Abbaye de Clairvaux | XIIe – XVIIIe siècle | Wikipédia ; POP PA00078313 | fondée en 1115, reconstruite à partir de 1708 |
| Abbaye de Saint-Maur (démolie) | Fondée au milieu du VIIe siècle, démolie pour l'essentiel en 1751 | Wikipédia ; DRAC Île-de-France ; POP PA00079900 | destruction autorisée en 1749 (POP) |
| Abbaye de Royaumont | XIIIe siècle (fondée en 1228) | Wikipédia ; POP PA00079987 | achevée en 1235 (Wikipédia) |
| Abbaye de Gellone | XIe – XIIe siècle (dédicace en 1076) | Wikipédia ; POP PA00103690 | ⚖️ reconstruction après 1030 (Wikipédia) ou après 1066 (POP) |
| Mémorial des libres et citoyens (Cayenne) | Inauguré le 10 juin 2017 | Fondation pour la mémoire de l'esclavage ; FranceArchives | pas d'article Wikipédia ; aucune photo libre trouvée (la recherche Commons était saturée, catégories lues sans résultat) : schéma SVG |

- Photos : 11 fichiers Commons sous licence libre (CC0, CC BY, CC BY-SA), WEBP 400 px ≤ 40 Ko.
- Le mémorial de Cayenne est rattaché à la Guyane (pas de département dans regions.json) : « Voir dans Régions » ouvre l'écran de la Guyane, comme pour le Mémorial ACTe.
- **MANQUES.md, A22 : résolu** (les 12 bâtiments reportés ont leur fiche courte) ; la ligne sort du fichier.

### C. Viaduc de Garabit et pont Valentré

- **Garabit** : Wikipédia et Structurae s'accordent (chantier de 1880 à 1884, mise en service en 1888, comme la carte d15-13). Valeur affichée : « Construit de 1880 à 1884, mis en service en 1888 » ; POP (travaux achevés en 1888, mise en service à partir de 1889) reste en divergence. Structurae ajoutée aux sources.
- **Pont Valentré** : la notice POP PA00095027 indique bien « 16e siècle » comme siècle de la campagne principale de construction, sans mention de restauration : c'est un vrai désaccord avec Wikipédia et Tourisme Occitanie (1308 – vers 1378-1380). La notice est ajoutée aux sources et citée dans la divergence ; SOURCES.md le documente (bilan V7-ter).
- MANQUES.md, D29 : mis à jour (Garabit harmonisé, POP du pont Valentré documentée, 3 divergences V7-ter ajoutées).

### Vérifications

- 15 suites vertes. `tests/lieux.js` : 121 contrôles (10 nouveaux : 32 fiches courtes dont 12 V7-ter, Cité de la gastronomie et Cayenne en lieux contemporains, démolition de Saint-Maur et ses 2 cartes, Cayenne rattaché à la Guyane sans Wikipédia, Garabit et pont Valentré, carte pac-3, fiche de Cayenne et lien vers la Guyane, fiche de Saint-Maur).
- axe-core : 0 violation sérieuse ou critique sur **80 écrans** × 2 thèmes (4 ajoutés : Brou, Cité de la gastronomie, Saint-Maur, Cayenne).
- `tools/verif-textes.mjs` : 4 textes modifiés, tous tracés (`corrections-v7-ter.mjs` : carte pac-3, 2 champs de Garabit, divergence du pont Valentré) ; 12 fiches courtes comptées comme ajouts ; aucun autre texte modifié. Export de relecture (`tools/relecture/`) régénéré pour la carte pac-3.
- Lighthouse 13 mobile, Accueil, 3 passages : 98 / 100 / 100 / 100, CLS 0.
- Captures : carte pac-3 avant/après, fiches de Brou, de la Cité de la gastronomie, de Saint-Maur, de Cayenne et du viaduc de Garabit, en clair et en sombre (dossier `v7-ter` des fichiers du projet).

## V7-quater — Frise : les 34 lieux de mémoire (16/12/2026, cache v45)

Demandé par Tim après la V7-ter : faire entrer dans la frise les 31 fiches Lieux complètes qui n'y étaient pas (option a du lot 4), les 32 fiches courtes restant dehors.

### Événements

- **196 → 227 événements** (plafond 300). Les 31 nouveaux sont nommés « li-<id> », comme les 3 lieux des lots V5 (Montluc 1943, fort Delgrès 1802, habitation Clément 1887). Ces 3 lieux gardent leur date, qui vient de leur fiche (événement marquant validé au lot V5) ; les 196 événements existants sont identiques octet pour octet.
- Date : début de construction (bâtiment), période d'occupation (site), inauguration (lieu contemporain), toujours tirée de la fiche Lieu (ligne de dates ou champ Construction), sans rien y changer. Données et justification ligne par ligne : `tools/frise/lieux-v7q.mjs`. Tableau : SOURCES.md, section Frise, « Bilan du lot V7-quater ».
- Titre : nom du lieu ; contexte : résumé de la fiche ; source : l'article de Wikipédia de la fiche (même règle que les 3 lieux des lots V5) ; région et département de la fiche.
- Par époque : Préhistoire 2, Antiquité 5 (dont Carcassonne, IIIe siècle), Moyen Âge 7, Ancien Régime 6 (dont le Panthéon, 1764), Révolution-Empire 2, XIXe 5, XXe-XXIe 7. Lieux par onglet source : 34.
- `tools/build-frise.mjs` refuse désormais : un lieu complet absent de la frise, un lieu placé deux fois, une fiche courte dans la frise, une date sans origine.

### Cas ambigus (date retenue pour la frise)

- **Lascaux** : « il y a environ 21 000 ans » est rangé en -19 000 (convention de la frise pour les dates « il y a », comme Chauvet et la carte Lascaux de l'Accueil), et non -21 000.
- **Cluny** : 910 (ligne de dates de la fiche), avec « 909 ou 910 » affiché ; la demande proposait 909.
- **Familistère de Guise** : 1859, comme la ligne de dates et le récit de la fiche ; la demande proposait 1858 (Wikipédia), qui reste affiché sur la fiche avec 1849 (Mérimée).
- **Panthéon** : 1764 (première pierre, valeur du champ Construction), 1757 affiché ; les deux années tombent dans l'Ancien Régime.
- **Mémorial de la Shoah** : 30 octobre 1956, création du lieu (Mémorial du martyr juif inconnu), « Mémorial de la Shoah en 2005 » affiché.
- **Carcassonne** : IIIe siècle (premiers remparts, Wikipédia), qui place l'événement dans le bloc Antiquité ; la date de 1130 de la demande n'est pas dans la fiche.
- **Château des ducs de Bretagne** : 1207 (premier château, Wikipédia) plutôt que la reconstruction de 1466.
- **Mont-Saint-Michel** : 966 (abbaye bénédictine) plutôt que le VIIIe siècle de la ligne de dates.
- **Fontainebleau** : 1528 (« grands travaux à partir de 1528 », ligne de dates) au lieu de « XVIe siècle ».
- **Théâtre antique de Lyon** : rangé en -15 (Office du tourisme de Lyon), affiché « Sous Auguste ».
- **MuCEM** : juin 2013 (le jour diverge, 7 ou 4 juin).
- Doublons de date avec un événement existant, voulus : Alésia (siège, Accueil/Batailles), plages du Débarquement (6 juin 1944), Lascaux et Carnac (cartes de l'Accueil, à une autre date pour Lascaux), tour Eiffel (événement Régions daté de 1889, fin du chantier).
- MANQUES.md, **D30** : ces choix, « accepté tel quel (pas de consensus) » ; changer un choix ne demande qu'une ligne dans `lieux-v7q.mjs`.

### Filtre « Lieux » et liens

- Le filtre « Lieux » existait depuis le lot V5 (6e onglet source) : il affiche maintenant 34 événements.
- **Bogue corrigé** : une fiche Lieu ouverte depuis la frise n'affichait pas le bouton « ← Frise » (l'écran manquait dans la liste des fiches de la frise, `app.js`, depuis le lot V5). Les tests ouvraient la fiche et revenaient par un clic en JavaScript, qui ne voit pas qu'un bouton est caché.
- La fiche Lieu n'a pas de bouton « Voir dans la frise » (les fiches Personnages en ont un) : non demandé, non ajouté. Ajouté au lot V7-quinquies.

### Vérifications

- 15 suites vertes :
  - `tests/lieux.js` : 133 contrôles, dont 12 nouveaux. Ils couvrent les 34 lieux présents une fois chacun, les fiches courtes absentes de la frise, les dates des 3 lieux V5, les dates de début, de site et d'inauguration, les époques, le filtre Lieux (34), la recherche « Versailles », « Tour Eiffel » et « Lascaux », et l'ouverture de Versailles depuis la frise avec un bouton « ← Frise » visible qui ramène à la frise.
  - `tests/frise.js` : 125 contrôles ; les 261 liens ouvrent la bonne fiche.
  - Le contrôle « même position au retour » relève désormais la position au moment du clic : les cartes hors écran ont une hauteur estimée, et le clic de Playwright peut faire défiler la page avant d'ouvrir la fiche.
- axe-core : 0 violation sérieuse ou critique sur **82 écrans** × 2 thèmes. Les 2 écrans ajoutés sont « Frise · filtre Lieux » et « Frise → Versailles ».
- `tools/verif-textes.mjs` : 31 contenus ajoutés (les événements li-*), aucun texte existant modifié.
- Lighthouse 13 mobile, Accueil, 3 passages : 98 / 100 / 100 / 100, CLS ≤ 0,0004.
- Captures avant/après dans le dossier `v7-quater` des fichiers du projet, en clair et en sombre :
  - le filtre Lieux : 3 événements avant, 34 après ;
  - l'événement Versailles dans la frise ;
  - la fiche Versailles ouverte depuis la frise, avec « ← Frise » ;
  - la fiche Montluc ouverte depuis la frise avant la correction, sans le bouton.

## V7-quinquies — Lieux : bouton « Voir dans la frise » (17/12/2026, cache v46)

Demandé par Tim pour clore la V7 : donner aux fiches Lieux le bouton « Voir dans la frise » des fiches Personnages.

- **34 fiches complètes** : un bloc « 🕰️ Frise » avec le bouton « Voir dans la frise », sous la date de l'événement dans la frise. Le bloc reprend le libellé, la classe (`pe-link`) et la place (après les liens croisés, avant les points incertains) des fiches Personnages.
- Le bouton ouvre la frise sur l'événement du lieu, mis en évidence et avec le focus dessus. Le bouton « ← Frise » de la fiche rouverte depuis la frise fonctionne (testé sur la tour Eiffel).
- **32 fiches courtes** : pas de bouton (elles ne sont pas dans la frise).
- Donnée : nouveau champ `friseLien` ({ id, affichage }) des fiches dans `data/lieux.json`, recopié par `tools/build-lieux.mjs` depuis le champ `frise` (lots V5) ou depuis `tools/frise/lieux-v7q.mjs` (lot V7-quater). Le script refuse une fiche complète sans événement. `tools/verif-textes.mjs` accepte seulement ces 68 champs ajoutés, et seulement s'ils sont identiques à l'événement de la frise. Aucun texte modifié ; `data/frise.json` est inchangé (227 événements).
- **Correction trouvée aux captures** : la frise ouverte sur un événement (depuis une fiche Lieu ou Personnage) le plaçait en bas de l'écran, à moitié visible (Versailles : 747 à 885 px pour un écran de 839 px). La cause : les cartes au-dessus n'ont qu'une hauteur estimée (content-visibility). La frise recentre maintenant l'événement pendant quelques images, comme « Aller à » le fait déjà (`frise.js`) ; résultat : 350 à 488 px.
- MANQUES.md : aucune ligne ne portait sur ce bouton, rien à retirer.

### Vérifications

- 15 suites vertes. `tests/lieux.js` : 141 contrôles, dont 8 nouveaux :
  - 34 fiches liées à leur événement, avec la même date ;
  - aucune fiche courte liée ;
  - même bouton et même bloc que les fiches Personnages ;
  - Versailles, Mont-Saint-Michel et tour Eiffel ouvrent la frise sur leur événement, centré et avec le focus ;
  - retour « ← Frise » ;
  - fiche courte de Garabit sans bouton.
- axe-core : 0 violation sérieuse ou critique sur **83 écrans** × 2 thèmes, dont « Versailles → frise », ajouté.
- `tools/verif-textes.mjs` : 0 texte modifié, 68 champs `friseLien` ajoutés et conformes à la frise.
- Lighthouse 13 mobile, Accueil, 4 passages : 98 / 100 / 100 / 100, CLS ≤ 0,0004.
- Captures avant/après des fiches Versailles, Mont-Saint-Michel et tour Eiffel, ainsi que la frise ouverte sur Versailles, en clair et en sombre (dossier `v7-quinquies` des fichiers du projet).
