# Suivi des manques

<!-- resume:start -->
**Résumé (mis à jour le 15/12/2026, lot V3.3-suite, cache v32)**

- **82 éléments suivis** : 5 priorité haute, 28 moyenne, 49 basse.
- Statuts : 43 à faire, 0 en cours, 11 résolus, 28 acceptés tels quels.
- Plus gros poste : les cartes et fiches encore sourcées par Wikipédia seule (section 4), dont 770 cartes Régions jamais analysées.
- Les textes ne changent qu'avec 2 sources indépendantes : les autres divergences (section 2) restent à trancher.
- V3.3 : 6 divergences traitées (2 corrigées, 2 fiches confirmées, 2 sans consensus).
- V3.2 : mode Défi ajouté ; 3 limites notées (A13 à A15).
- V4.1 : mode Au hasard ajouté ; 3 limites notées (A16 à A18) ; A7 résolu.
- V4.2 : écoute continue des fiches ajoutée ; 3 limites notées (A19 à A21).
- V3.3-suite : 12 divergences traitées (5 corrigées, 2 fiches confirmées, 5 documentées sans changement de texte).
- **Prochaine étape recommandée** : V3.1d (cartes Régions restantes) ; les tests sur appareils réels (section 6) ne peuvent être faits que par Tim.
<!-- resume:end -->

Ce fichier liste tout ce qui manque, reste incertain ou a été reporté dans HistoSwip. Il est mis à jour à chaque pull request (voir README, « Suivi des manques »). Chaque élément a un identifiant, une description, le ou les onglets concernés, une priorité (**haute**, **moyenne**, **basse**) et un statut (**à faire**, **en cours**, **résolu** avec la nature de la résolution, **accepté tel quel**). Les détails et les sources sont dans [SOURCES.md](SOURCES.md) et [AUDIT.md](AUDIT.md).

## 1. Cases vides

Aucune case n'est comblée par approximation : l'app affiche « non identifié » quand aucune source fiable n'a été trouvée (détail : SOURCES.md, « Cases vides »).

| Id | Description | Onglet(s) | Priorité | Statut |
|---|---|---|---|---|
| C1 | Premier préfet de région de Bretagne (1964) : non identifié. Décret de 1964 absent de Légifrance, listes Wikipédia illisibles pour cette année. | Carte | moyenne | à faire |
| C2 | Premier préfet de région du Centre-Val de Loire (1964) : non identifié (mêmes causes). | Carte | moyenne | à faire |
| C3 | Premier préfet de région des Pays de la Loire (1964) : non identifié (mêmes causes). | Carte | moyenne | à faire |
| C4 | Premier préfet de région de Corse (1970) : non identifié ; décret de 1970 absent de Légifrance, liste des préfets de Corse-du-Sud inaccessible. | Carte | moyenne | à faire |
| C5 | Premier préfet du Nord (1800) : non identifié. Cochon de Lapparent n'est confirmé par aucune source ; Dieudonné n'est nommé qu'en 1801. Piste : jeu de données des Archives nationales (data.gouv.fr, bloqué ici). | Carte | moyenne | à faire |
| C6 | Dates de nomination non confirmées de 4 premiers préfets de 1800 : Côte-d'Or (Guiraudet), Ille-et-Vilaine (Borie), Liamone (Galeazzini), Loire-Inférieure (Letourneur). | Carte | basse | à faire |
| C7 | Premiers préfets de région déduits d'une liste (Auvergne-Rhône-Alpes, Hauts-de-France, Nouvelle-Aquitaine, Provence-Alpes-Côte d'Azur) et partiel (Île-de-France) : à confirmer par un décret. | Carte | basse | à faire |
| C8 | Faits écartés pour discordance entre sources (saint Martin 346, explosion d'Amiens 1944, naissance de Gerbert d'Aurillac, chefs-lieux du Var 1793-1797, dates de la Vienne) : écarts validés par Tim le 14/12/2026. | Régions | basse | accepté tel quel |

## 2. Divergences non tranchées

Une carte ou une fiche n'est corrigée que si 2 sources indépendantes confirment l'autre version (règle de Tim, V3.1b-suite). Détail des citations : AUDIT.md, « V3.3 — Divergences non tranchées ».

| Id | Description | Onglet(s) | Priorité | Statut |
|---|---|---|---|---|
| D1 | Napoléon Bonaparte : « il se sacre empereur » mêle sacre (onction par Pie VII) et couronnement. **V3.3 : corrigé** en « il est sacré empereur par le pape Pie VII, puis pose lui-même la couronne sur sa tête » (Larousse, Hérodote, Fondation Napoléon, World History Encyclopedia). | Personnages | haute | résolu (correction appliquée) |
| D2 | Vercingétorix : naissance « vers 72 » (Larousse, Universalis) ou « vers 82 » (Wikipédia, World History Encyclopedia) ; six ans de captivité (Larousse seule). **V3.3-suite** : divergence documentée dans SOURCES.md, fiche inchangée. | Personnages | moyenne | accepté tel quel (divergence documentée) |
| D3 | Aliénor d'Aquitaine : mort le 31 mars ou le 1er avril 1204 (les deux citables) ; « seize ans » (Larousse) ou « une quinzaine d'années » (fiche). **V3.3-suite** : divergence documentée dans SOURCES.md, fiche inchangée. | Personnages | basse | accepté tel quel (divergence documentée) |
| D4 | François Mitterrand : onze fois ministre (Wikipédia) ou dix (Larousse) sous la IVe République ; aucune seconde source ne départage. **V3.3-suite : onze confirmé** (INA / Serge Berstein ; Assemblée nationale, 11 fonctions dont 3 de secrétaire d'État) ; Larousse isolé. | Personnages | moyenne | résolu (fiche confirmée) |
| D5 | 14 divergences Personnages maintenues après vérification (V3.1b-suite, tableau B d'AUDIT.md). | Personnages | basse | accepté tel quel |
| D6 | Mémorial ACTe : architectes et matériau de la façade diffèrent entre la fiche et le service éducatif du Mémorial. | Lieux | moyenne | à faire |
| D7 | Mémorial de Verdun : initiative de Genevoix (fiche) ou de la fédération « Ceux de Verdun » (site du Mémorial). **V3.3-suite : corrigé** : initiative de la fédération « Ceux de Verdun », rejointe en 1959 par le CNSV de Genevoix (Mémorial de Verdun, URCAUE Lorraine). | Lieux | moyenne | résolu (correction appliquée) |
| D8 | Mémorial de la Shoah : nom de 1956 (« Mémorial » ou « Tombeau » du martyr juif inconnu). **V3.3-suite : corrigé** : Tombeau du martyr juif inconnu en 1956, Mémorial en 1974 (EHNE, Mémorial de la Shoah). | Lieux | basse | résolu (correction appliquée) |
| D9 | Familistère de Guise : achèvement en 1884 (fiche) ou Palais social de 1859 à 1879 (Inventaire général). **V3.3-suite** : divergence documentée dans SOURCES.md, fiche inchangée. | Lieux | basse | accepté tel quel (divergence documentée) |
| D10 | Mont-Saint-Michel : apparition à Aubert en 708 (carte nor-1 et fiche Lieux, « selon la tradition ») ou 710 (Larousse). **V3.3 : 708 confirmé** par Universalis et World History Encyclopedia. | Lieux, Régions | moyenne | résolu (fiche confirmée) |
| D11 | Saint-Sernin de Toulouse : début du chantier vers 1080 (fiche) ou dès 1070 (Universalis). | Lieux | basse | à faire |
| D12 | Opéra Garnier : reprise du chantier en 1873 (fiche) ou en 1872 (Opéra national de Paris). | Lieux | basse | à faire |
| D13 | Chambord : achèvement sous Louis XIV (fiche) ou sous Henri II (Universalis). | Lieux | moyenne | à faire |
| D14 | Chenonceau : Thomas Bohier « receveur des finances » (fiche) ou « contrôleur général des Finances » (guide officiel). | Lieux | basse | à faire |
| D15 | Fontainebleau : « sept siècles » (fiche) ou « 900 ans » (site du château, autre point de départ). | Lieux | basse | à faire |
| D16 | MuCEM : « cube de verre » (fiche) ou « cube minéral » (plaquette du Mucem). | Lieux | basse | à faire |
| D17 | Théâtre antique de Lyon : « entièrement dégagé et restauré » (fiche) ou « partiellement reconstruit » (Lugdunum). | Lieux | basse | à faire |
| D18 | Sacré-Cœur : première pierre en 1875 (fiche) ou travaux commencés en 1876 (diocèse de Paris). | Lieux | basse | à faire |
| D19 | Chartres : vitraux « environ 2 600 m² » (fiche) ou « plus de 2 000 m² » (Larousse) : compatible, chiffre à sourcer. | Lieux | basse | à faire |
| D20 | Struthof : environ 17 000 morts (carte ges-9) ou 22 000 (Larousse). **V3.3 : pas de consensus** : 17 000 (mémorial CERD, ministère des Armées), 19 000 à 20 000 (USHMM), plus de 22 000 (Archives d'Alsace, Larousse). Carte inchangée. **V3.3-suite** : divergence documentée dans SOURCES.md. | Régions | haute | accepté tel quel (divergence documentée) |
| D21 | Tautavel : crâne de 450 000 ans (carte occ-1, choix validé par Tim le 14/12) ou niveau « de plus de 300 000 ans » (Larousse). | Régions | moyenne | à faire |
| D22 | Grotte Cosquer : entrée trouvée en 1985 (carte pac-1) ou « inventée en 1991 » (Larousse). **V3.3 : 1985 confirmé** (ministère de la Culture, Parc national des Calanques) ; 1991 est la déclaration. **V3.3-suite** : déclaration de 1991 ajoutée à la carte (ministère de la Culture, Parc national des Calanques). | Régions | basse | résolu (correction appliquée) |
| D23 | Usine marémotrice de la Rance : 1966 (carte bre-7) ou 1967 (Larousse). **V3.3 : pas de consensus** : inauguration le 26 novembre 1966 confirmée (Inventaire, EDF), mais mise en service 1966 (EDF), 1967 (Larousse) ou progressive de fin 1967 à 1968 (Inventaire). Carte inchangée. **V3.3-suite : corrigé** : la carte donne l'inauguration du 26 novembre 1966 (Inventaire, EDF) et ne date plus la mise en service. | Régions | basse | résolu (correction appliquée) |
| D24 | Paix de Nimègue : 1678 (carte bfc-7) ou « 1678-1679 » (Larousse, qui compte tous les traités). **V3.3-suite : 1678 confirmé** pour la Franche-Comté, cédée par le traité franco-espagnol du 17 septembre 1678 (Hérodote, texte du traité) ; « 1678-1679 » vaut pour l'ensemble des traités. | Régions | basse | résolu (fiche confirmée) |
| D25 | Notre-Dame de Paris : chantier « lancé en 1163 » (carte idf-4) ; Larousse met la première pierre au conditionnel (« aurait été posée en 1163 »). **V3.3-suite** : divergence documentée dans SOURCES.md, carte inchangée. | Régions | basse | accepté tel quel (divergence documentée) |
| D26 | Siège de La Rochelle : digue pour affamer la ville (carte naq-6) ou contre les vaisseaux anglais (Larousse, « Richelieu »). Les deux rôles sont compatibles ; à préciser. **V3.3-suite : corrigé** : digue qui ferme le port aux navires anglais (Larousse, Hérodote) ; le rôle contre les sorties des Rochelais n'est confirmé par aucune page lue. | Régions | basse | résolu (correction appliquée) |
| D27 | Capitole de Toulouse : « construction » commencée en 1190 (carte d31-3) ou édifice érigé « début du XIIIe s. » (Larousse). **V3.3 : corrigé** : 1190 est le début des achats d'immeubles et de terrains pour la maison commune (Inventaire général, Ville de Toulouse). | Régions | basse | résolu (correction appliquée) |

## 3. Sources inaccessibles

| Id | Source | Motif | Remplacement | Onglet(s) | Priorité | Statut |
|---|---|---|---|---|---|---|
| S1 | Persée, Cairn, OpenEdition | refusent la lecture automatique | Larousse, sites institutionnels ; consultation manuelle par un relecteur | tous | moyenne | accepté tel quel |
| S2 | Encyclopædia Universalis (articles complets) | paywall : seule l'introduction est lisible | Larousse (accès libre) ; Universalis cité seulement pour la partie lue | tous | basse | accepté tel quel |
| S3 | Universalis Junior | paywall après le premier paragraphe | Larousse | Batailles, Régions | basse | accepté tel quel |
| S4 | Chemins de mémoire (cheminsdememoire.gouv.fr, defense.gouv.fr) | robots.txt injoignable ou page vide sans JavaScript | Larousse, sites des mémoriaux | Batailles, Lieux | moyenne | à faire |
| S5 | archeologie.culture.gouv.fr (Lascaux) | page vide sans JavaScript | aucune : la fiche Lascaux reste sur Wikipédia | Lieux | basse | à faire |
| S6 | economie.gouv.fr (dates de l'euro) | erreur du site à la lecture | Wikipédia | Accueil | basse | accepté tel quel |
| S7 | nobelprize.org, pasteur.fr | erreur à la lecture (V3.1b) | Larousse | Personnages | basse | accepté tel quel |
| S8 | data.gouv.fr (préfets, Archives nationales) | hôte bloqué par le réseau de travail | aucune : cases C1 à C5 vides | Carte | moyenne | à faire |
| S9 | Légifrance (décrets de 1964 et 1970) | textes non publiés en ligne | Journal officiel papier ou Archives nationales | Carte | moyenne | à faire |
| S10 | Larousse, Universalis, Légifrance, Assemblée nationale, Sénat, Élysée, Insee, Unesco, info.gouv.fr, Wikisource | bloqués par le proxy pour les requêtes directes : lus par l'outil de lecture web, liens « non testables » par script | aucun (liens valides depuis l'app) | tous | basse | accepté tel quel |
| S11 | Encyclopédie Larousse : pas d'article sur Pascal Paoli, saint Martin de Tours, Marcelin Albert ni Massalia (lot V3.1c) | article absent | aucune : cartes restées sur Wikipédia | Régions | basse | à faire |

## 4. Fiches restées sur Wikipédia

Wikipédia reste une source secondaire : ces cartes et fiches ne sont couvertes en entier par aucune source académique accessible lue. La raison pour chacune est dans SOURCES.md (bilans V3.1, V3.1b, V3.1b-suite, V3.1c).

<!-- wp:start -->
| Id | Description | Onglet(s) | Priorité | Statut |
|---|---|---|---|---|
| W1 | Accueil : 72 cartes sur 128 sourcées par Wikipédia seule (raison pour chacune : SOURCES.md, bilan V3.1). | Accueil | moyenne | à faire |
| W2 | Batailles : 30 étapes sur 100 (20 batailles) sourcées par Wikipédia seule (SOURCES.md, bilan V3.1). | Batailles | moyenne | à faire |
| W3 | Frise : 139 événements sur 178 reprennent une source Wikipédia ; ils suivent automatiquement la source de leur carte ou fiche. | Frise | basse | accepté tel quel |
| W4 | Personnages : 30 fiches sur 31 restées sur Wikipédia (SOURCES.md, bilan V3.1b). | Personnages | moyenne | à faire |
| W5 | Lieux de mémoire : 31 fiches sur 31 restées sur Wikipédia (SOURCES.md, bilan V3.1b-suite). | Lieux | moyenne | à faire |
| W6 | Régions, cartes ciblées par la V3.1c : 84 sur 95 restées sur Wikipédia (SOURCES.md, « Bilan du lot V3.1c »). | Régions | moyenne | à faire |
| W7 | Régions, cartes non analysées : 725 sur 865 restées sur Wikipédia, à traiter en V3.1d (voir A5). | Régions | moyenne | à faire |
<!-- wp:end -->

## 5. Points incertains

| Id | Description | Onglet(s) | Priorité | Statut |
|---|---|---|---|---|
| P1 | Batailles : emplacements discutés (camps romains de Gergovie, camp français de Castillon, sortie de Bir Hakeim), schémas libres (SOURCES.md, « Emplacements discutés »). | Batailles | basse | accepté tel quel |
| P2 | Batailles : réplique de Cambronne et hypothèse du laudanum (Waterloo) non retenues ; éléments « non cartographiés ou incertains » listés par bataille dans SOURCES.md. | Batailles | basse | accepté tel quel |
| P3 | Personnages : dates estimées (Vercingétorix), rôle militaire de Jeanne d'Arc discuté, Cro-Magnon figure représentative et non individu nommé : signalés sur les fiches. | Personnages | basse | accepté tel quel |
| P4 | Lieux : légende de l'escalier du roi d'Aragon (Bonifacio), Mont-Saint-Michel « selon la tradition » : signalés sur les fiches. | Lieux | basse | accepté tel quel |
| P5 | Régions : dates régionales signalées par Tim (Orne, Oise, Pays de la Loire…) à relire une à une. Aucune anomalie précise n'est encore notée dans AUDIT.md ou SOURCES.md : à détailler par Tim ou par la relecture V3.3. | Régions | moyenne | à faire |
| P6 | Régions : traite nantaise, 1 744 expéditions retenues avec la mention que les décomptes varient (le Musée d'histoire de Nantes donne 43 %, la carte 41 %). | Régions | moyenne | à faire |
| P7 | Carte : tracés à la maille des départements actuels, approximatifs ; les infobulles se calculent à la date exacte. | Carte | basse | accepté tel quel |
| P8 | Lascaux : photo du fac-similé Lascaux II (la grotte est fermée), signalée dans la légende. | Lieux | basse | accepté tel quel |

## 6. Améliorations reportées

| Id | Description | Onglet(s) | Priorité | Statut |
|---|---|---|---|---|
| A1 | Tests sur appareils réels : iOS / Safari, Firefox, Safari desktop (aucun WebKit ni Firefox dans l'environnement). À faire par Tim. | tous | haute | à faire |
| A2 | Lecteurs d'écran : VoiceOver (iOS) et TalkBack (Android). À faire par Tim. | tous | haute | à faire |
| A3 | Android réel à reconfirmer depuis le lot 4 : installation, hors ligne, voix française, photos des Lieux. À faire par Tim. | tous | moyenne | à faire |
| A4 | Relecture complète par un historien (l'audit n'a relu que 28 contenus tirés au hasard). | tous | haute | à faire |
| A5 | V3.1d : sources académiques des 770 cartes Régions non analysées (40 cartes de région, 690 cartes de département, 40 cartes d’outre-mer souvent déjà institutionnelles). | Régions | moyenne | à faire |
| A6 | Bascule étape par étape des fiches partiellement couvertes (9 étapes Personnages, 8 étapes Lieux couvertes par une source académique) : à décider par Tim. | Personnages, Lieux | basse | à faire |
| A7 | V3.2 : mode Défi, en attente du feu vert de Tim. | Accueil | moyenne | résolu (livré en V3.2) |
| A8 | Notifications de série (rappel quotidien) : non commencé. | Accueil | basse | à faire |
| A9 | Départements à couverture mince : 78 départements sur 96 n'ont que 6 ou 7 cartes ; à étoffer avec des sources accessibles. | Régions | basse | à faire |
| A10 | Logo « Swip » ambre sur crème (contraste 1,83:1, exempté par le WCAG) : mineur 1 de l'audit. | tous | basse | accepté tel quel |
| A11 | Frise en vue liste : 54 images/s avec le CPU bridé ×6 (mineur 8 de l'audit). | Frise | basse | accepté tel quel |
| A12 | Écran de démarrage iOS (`apple-touch-startup-image`) non fourni. | tous | basse | à faire |
| A13 | Défi : les batailles ne sont pas tirées, car elles n'ont pas de quiz (récits par étapes). Les ajouter demanderait d'écrire et de sourcer des questions. | Défi, Batailles | basse | à faire |
| A14 | Défi : avec « Lecture automatique » activée, la lecture de la question prend sur les 15 s du chronomètre (pas de pause pendant la lecture). Réglable dans `data/defi-config.json` (`chrono.secondes`). | Défi | basse | accepté tel quel |
| A16 | Au hasard : 865 des 1 075 éléments sont des cartes Régions, qui dominent donc le flux (environ 80 %). Les fiches sont réparties sur tout le tour (une sur 13 environ), mais Accueil et Régions restent tirés au hasard pur : une série de 20 cartes peut ne compter que 2 onglets (moins d'une fois sur 10 au test). | Au hasard | basse | accepté tel quel |
| A17 | Au hasard : les batailles s'affichent en résumé avec une icône, sans leur schéma animé (visible dans la fiche via « Voir la fiche »). | Au hasard, Batailles | basse | accepté tel quel |
| A18 | Au hasard : l'état du flux reste en mémoire (retour depuis une fiche) ; fermer l'app ou rouvrir le mode relance un nouveau mélange. L'XP n'a pas de plafond (+1 par carte, +5 par bonne réponse, même pour un quiz déjà répondu ailleurs). | Au hasard | basse | accepté tel quel |
| A15 | Défi : révision, historique et record sont gardés dans le navigateur (localStorage), sans synchronisation entre appareils ; vider les données du site les efface. | Défi | basse | accepté tel quel |
| A19 | Écoute continue : la reprise après une pause se fait au mot près seulement si la voix signale les mots (événement `boundary`) ; sinon elle repart du début de la phrase en cours. | Batailles, Personnages, Lieux | basse | accepté tel quel |
| A20 | Écoute continue, Personnages et Lieux : l'étape de départ se choisit en touchant l'étape ; au clavier, Échap arrête la lecture mais on ne peut pas choisir une étape (les étapes ne sont pas des boutons). | Personnages, Lieux | basse | à faire |
| A21 | Écoute continue sur un vrai téléphone : enchaînement des 5 étapes, pause et reprise avec une vraie voix (Chromium des tests sans voix, synthèse simulée). À faire par Tim. | Batailles, Personnages, Lieux | moyenne | à faire |
