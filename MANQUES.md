# Suivi des manques

<!-- resume:start -->
**Résumé (mis à jour le 16/12/2026, lot V7-suite)**

- **40 éléments restants** : 3 priorité haute, 13 moyenne, 24 basse.
- Statuts : 10 à faire par Tim, 25 hors de portée, 5 acceptés tels quels (pas de consensus).
- Le lot V4.3 a traité les 82 éléments suivis jusqu'ici : 46 sont résolus ou contournés et sortent de ce fichier (détail par élément : AUDIT.md, « V4.3 — Items de MANQUES.md traités ») ; ceux qui restent ci-dessous n'ont pas pu l'être, chacun avec ce qui a été tenté.
- Plus gros poste restant : les cartes et fiches sourcées par Wikipédia seule (section 4). Le pilote V3.1d (16/12/2026) a montré qu'une recherche carte par carte dans les sources locales ne couvre que 9,7 % des cartes Régions : extension abandonnée (section 7).
- Ce qui ne dépend que de Tim : tests sur appareils réels et lecteurs d'écran (protocole : README, « Tests sur appareil réel »), relecture par un historien (outils : README, « Relecture humaine »), bascule étape par étape.
<!-- resume:end -->

Ce fichier ne liste plus que ce qui **n'a pas pu être traité** : manque de source accessible, décision ou test qui revient à Tim, limite technique de la plateforme. Chaque élément a un identifiant, une description, le ou les onglets concernés, une priorité (**haute**, **moyenne**, **basse**), un statut (**à faire par Tim**, **hors de portée**, **accepté tel quel (pas de consensus)**) et la colonne **Traitement tenté**. Un élément n'en sort qu'une fois traité, avec sa trace dans AUDIT.md et le CHANGELOG (voir README, « Suivi des manques »). Les détails et les sources sont dans [SOURCES.md](SOURCES.md) et [AUDIT.md](AUDIT.md).

## 1. Cases vides ou incertaines de la Carte

| Id | Description | Onglet(s) | Priorité | Statut | Traitement tenté |
|---|---|---|---|---|---|
| C5 | Premier préfet du Nord (1800) : Pierre-Mathieu Joubert (2 mars 1800 - 1801) selon la seule liste Wikipédia des préfets du Nord ; affiché « partiel ». | Carte | moyenne | hors de portée | Recherche élargie le 15/12/2026 : liste Wikipédia (API), article de J.-O. Boudon (napoleon.org), affiche du préfet du Nord de l'an VIII (BnF, CCFr), publication de l'université de Lille : aucune ne le nomme. Le jeu de données des Archives nationales (data.gouv.fr) est bloqué par le réseau. Archives départementales du Nord à consulter. |
| C6 | Rang de premier préfet du Liamone de Jean-Baptiste Galeazzini (nommé le 1er avril 1800 selon la liste des préfets de la Corse) ; affiché « partiel ». | Carte | basse | hors de portée | Recherche élargie le 15/12/2026 : liste Wikipédia des préfets de la Corse, napoleon.org (seul Arrighi, à partir de 1803) ; les 3 autres dates de 1800 (Borie, Guiraudet, Letourneur) sont désormais confirmées par les listes départementales. Archives de la Corse-du-Sud à consulter. |
| C7 | Premiers préfets de région déduits d'une liste (en poste l'année de création, sans décret de nomination lu) : Bretagne (Alexandre Stirn), Pays de la Loire (Christian Lobut), Corse (François Bourgin), Provence-Alpes-Côte d'Azur, Auvergne-Rhône-Alpes, Hauts-de-France, Nouvelle-Aquitaine ; partiel pour l'Île-de-France. | Carte | basse | hors de portée | Recherche élargie le 15/12/2026 : listes Wikipédia de 10 départements chefs-lieux (API MediaWiki), Légifrance (décrets de 1964 et 1970 non publiés en ligne), regions-et-departements.fr (préfets actuels seulement). Bretagne, Pays de la Loire et Corse, vides avant, sont remplis comme « déduit » ; Centre-Val de Loire est confirmé (Pierre Dupuch, premier préfet de la région Centre le 14 mars 1964). Journal officiel papier ou Archives nationales à consulter. |

## 2. Divergences sans consensus

Une carte ou une fiche n'est corrigée que si les sources lues tranchent (règle de Tim). Ici, les sources fiables se contredisent : la fiche est inchangée et les deux valeurs sont citées dans SOURCES.md.

| Id | Description | Onglet(s) | Priorité | Statut | Traitement tenté |
|---|---|---|---|---|---|
| D11 | Saint-Sernin de Toulouse : début du chantier roman vers 1070 ou vers 1080. | Lieux | basse | accepté tel quel (pas de consensus) | V4.3 : 3 pages lues ; paroisse et Universalis : 1070 (« projetés ou avaient commencé ») ; Toulouse Métropole : 1080. Documenté dans SOURCES.md (bilan V4.3). |
| D14 | Chenonceau : fonction de Thomas Bohier (« receveur des finances » dans la fiche ; « contrôleur général des Finances » dans le guide du château ; « général des finances » de Normandie sur Wikipédia en anglais). | Lieux | basse | accepté tel quel (pas de consensus) | V4.3 : guide de visite et Wikipédia lus ; OpenEdition (Presses universitaires de Rennes) bloqué par une protection anti-robots. À trancher par un historien (tools/relecture.html). |
| D28 | Lot V7, dates de construction, d'occupation ou d'inauguration : les 2 sources lues divergent pour 14 lieux (Lascaux, théâtre de Fourvière, Vézelay, Carcassonne, Saint-Sernin, château des ducs de Bretagne, Chambord, Fontainebleau, Versailles, Panthéon, Sacré-Cœur, Familistère de Guise, MuCEM, Fort Delgrès). La fiche affiche ce que les sources disent toutes, puis « Les sources diffèrent : … » avec chaque valeur et sa source. | Lieux | basse | accepté tel quel (pas de consensus) | V7, 16/12/2026 : Wikipédia (API) et POP / Mérimée pour chaque bâtiment, plus Larousse, Universalis, Élysée, sites des gestionnaires ou ministère de la Culture quand POP ne donnait que le siècle ; aucune troisième source ne tranche. Passages lus : tools/sources/construction-v7.mjs ; tableau : SOURCES.md, « Bilan du lot V7 ». |
| D29 | Lot V7-suite : les sources divergent sur 2 lignes de dates de fiches complètes et 6 fiches courtes. Fiches complètes : citadelle de Bonifacio (période génoise à partir de 1187 selon Wikipédia, de 1195 selon le CNES), Panthéon (chantier ouvert en 1757 selon Wikipédia ou première pierre en 1764 selon la Fondation Napoléon ; achevé en 1790 ou 1789 ; deux valeurs affichées à la demande de Tim). Fiches courtes : château d'Amboise, cathédrale d'Amiens, château de Blois, abbaye de Fontevraud, viaduc de Garabit, pont Valentré. Chaque valeur est affichée avec sa source. | Lieux | basse | accepté tel quel (pas de consensus) | V7-suite, 16/12/2026 : Wikipédia (API), POP / Mérimée, CNES, Fondation Napoléon, Tourisme Occitanie ; aucune troisième source lue ne tranche (Bonifacio : aucune autre page ne date la prise génoise de 1187). Passages lus : tools/sources/dates-v7-suite.mjs et tools/lieux/courtes-v7s.mjs ; tableau : SOURCES.md, « Bilan du lot V7-suite ». |

## 3. Sources inaccessibles

| Id | Description | Onglet(s) | Priorité | Statut | Traitement tenté |
|---|---|---|---|---|---|
| S1 | Persée, Cairn, OpenEdition refusent la lecture automatique (protection anti-robots). | tous | moyenne | hors de portée | Remplacés par Larousse et des sites institutionnels ; nouvel essai le 15/12/2026 (OpenEdition, Chenonceau) : même refus. Consultation manuelle possible avec tools/relecture.html. |
| S2 | Encyclopædia Universalis et Universalis Junior : seule l'introduction est lisible (abonnement). | tous | basse | hors de portée | Universalis n'est cité que pour la partie lue (ex. D11) ; Larousse en accès libre en remplacement. |
| S5 | archeologie.culture.gouv.fr (Lascaux) : page vide sans JavaScript. | Lieux | basse | hors de portée | Alternative trouvée le 15/12/2026 : DRAC Nouvelle-Aquitaine, « La grotte de Lascaux nous émerveille depuis 80 ans » ; elle ne couvre que 3 des 13 faits de la fiche (pas les découvreurs, ni les chiffres, ni Lascaux II et IV) : la fiche reste sur Wikipédia. |
| S6 | economie.gouv.fr (dates de l'euro) : erreur du site à la lecture. | Accueil | basse | hors de portée | Carte restée sur Wikipédia ; à relire avec tools/relecture.html. |
| S7 | nobelprize.org, pasteur.fr : erreur à la lecture. | Personnages | basse | hors de portée | Remplacés par Larousse pour les faits couverts. |
| S9 | Légifrance : décrets de nomination des préfets de région de 1964 et 1970 non publiés en ligne. | Carte | moyenne | hors de portée | Contourné par les listes Wikipédia (voir C7) ; Journal officiel papier ou Archives nationales à consulter. |
| S10 | Larousse, Universalis, Légifrance, Assemblée nationale, Sénat, Élysée, Insee, Unesco, info.gouv.fr, Wikisource : bloqués pour les requêtes directes (scripts). | tous | basse | hors de portée | Lus par l'outil de lecture web ; leurs liens sont marqués « non testables » par script, jamais « morts ». |
| S11 | Encyclopédie Larousse : pas d'article sur Pascal Paoli, saint Martin de Tours, Marcelin Albert ni Massalia. | Régions | basse | hors de portée | V3.1c : article absent ; cartes restées sur Wikipédia. |

## 4. Fiches restées sur Wikipédia

Wikipédia reste une source secondaire : ces cartes et fiches ne sont couvertes en entier par aucune source académique accessible lue. La raison pour chacune est dans SOURCES.md (bilans V3.1, V3.1b, V3.1b-suite, V3.1c) ; `tools/relecture/contenus.csv` les liste une par une, avec leur statut.

<!-- wp:start -->
| Id | Description | Onglet(s) | Priorité | Statut | Traitement tenté |
|---|---|---|---|---|---|
| W1 | Accueil : 72 cartes sur 128 sourcées par Wikipédia seule (raison pour chacune : SOURCES.md, bilan V3.1). | Accueil | moyenne | hors de portée | Recherche de sources carte par carte (lots V3.1, V3.1b, V3.1b-suite, V3.1c) : aucune source académique accessible ne couvre tous les faits ; liste exacte dans tools/relecture/contenus.csv. |
| W2 | Batailles : 39 étapes sur 140 (28 batailles) sourcées par Wikipédia seule (SOURCES.md, bilan V3.1). | Batailles | moyenne | hors de portée | Recherche de sources carte par carte (lots V3.1, V3.1b, V3.1b-suite, V3.1c) : aucune source académique accessible ne couvre tous les faits ; liste exacte dans tools/relecture/contenus.csv. |
| W3 | Frise : 155 événements sur 196 reprennent une source Wikipédia ; ils suivent automatiquement la source de leur carte ou fiche. | Frise | basse | hors de portée | Suit W1, W2, W4 à W8 : aucun traitement propre à la Frise. |
| W4 | Personnages : 30 fiches sur 31 restées sur Wikipédia (SOURCES.md, bilan V3.1b). Les 7 fiches ajoutées par les lots V5 ne sont pas comptées : elles citent au moins une source consultée autre que Wikipédia. | Personnages | moyenne | hors de portée | Recherche de sources carte par carte (lots V3.1, V3.1b, V3.1b-suite, V3.1c) : aucune source académique accessible ne couvre tous les faits ; liste exacte dans tools/relecture/contenus.csv. |
| W5 | Lieux de mémoire : 31 fiches sur 31 restées sur Wikipédia (SOURCES.md, bilan V3.1b-suite). Les 3 fiches ajoutées par les lots V5 ne sont pas comptées : elles citent au moins une source consultée autre que Wikipédia. | Lieux | moyenne | hors de portée | Recherche de sources carte par carte (lots V3.1, V3.1b, V3.1b-suite, V3.1c) : aucune source académique accessible ne couvre tous les faits ; liste exacte dans tools/relecture/contenus.csv. V4.3 : 11 fiches comparées de nouveau pour les divergences, Lascaux comparée à la page de la DRAC (S5). |
| W6 | Régions, cartes ciblées par la V3.1c : 84 sur 95 restées sur Wikipédia (SOURCES.md, « Bilan du lot V3.1c »). | Régions | moyenne | hors de portée | Recherche de sources carte par carte (lots V3.1, V3.1b, V3.1b-suite, V3.1c) : aucune source académique accessible ne couvre tous les faits ; liste exacte dans tools/relecture/contenus.csv. |
| W7 | Régions, cartes non analysées : 636 sur 865 restées sur Wikipédia (voir A5). | Régions | moyenne | hors de portée | Jamais analysées carte par carte : le pilote V3.1d (W8) n'a couvert que 9,7 % des cartes testées, sous le seuil de 10 % ; extension abandonnée (section 7). |
| W8 | Régions, pilote V3.1d (13 départements) : 84 cartes sur 93 restées sur Wikipédia (SOURCES.md, « Bilan du lot V3.1d-pilote »). | Régions | basse | hors de portée | V3.1d-pilote, 16/12/2026 : sites de villes, POP / Mérimée, archives, sites institutionnels et Larousse lus département par département ; ce qui manque pour chaque carte est dans tools/sources/regions-v31d.mjs. |
<!-- wp:end -->

## 5. Points incertains

| Id | Description | Onglet(s) | Priorité | Statut | Traitement tenté |
|---|---|---|---|---|---|
| P5 | Régions : dates régionales signalées par Tim (Orne, Oise, Pays de la Loire…) à relire une à une. | Régions | moyenne | à faire par Tim | Aucune anomalie précise n'est notée : les cartes de ces régions sont dans tools/relecture.html (filtre « Régions », recherche par département) pour un relevé ✗ / ? exportable. |
| P6 | Régions : traite nantaise, part de Nantes dans les expéditions françaises (41 % sur la carte pdl-9, qui précise que « les décomptes varient »). | Régions | basse | accepté tel quel (pas de consensus) | V4.3, 15/12/2026 : Krystel Gualdé, responsable scientifique du Musée d'histoire de Nantes (Bécédia, 2024) donne 43 % au XVIIIe siècle ; la BnF (« France-Amériques ») donne 44 %. Deux chiffres différents, aucun ne confirme 41 % : pas de consensus, carte inchangée. |

## 6. Tests, décisions et limites

| Id | Description | Onglet(s) | Priorité | Statut | Traitement tenté |
|---|---|---|---|---|---|
| A1 | Tests sur appareils réels : iOS / Safari, Firefox, Safari desktop. | tous | haute | à faire par Tim | tests/cross-browser.js (5 parcours) prêt pour WebKit et Firefox, mais leur téléchargement est refusé par le réseau de travail (cdn.playwright.dev) ; protocole manuel dans le README, « Tests sur appareil réel ». |
| A2 | Lecteurs d'écran : VoiceOver (iOS) et TalkBack (Android). | tous | haute | à faire par Tim | tests/aria.js vérifie l'arbre d'accessibilité de Chromium (rôles, noms, états, 14 écrans) ; protocole VoiceOver et TalkBack dans le README. |
| A3 | Android réel : installation, hors ligne, voix française, photos des Lieux. | tous | moyenne | à faire par Tim | Protocole pas à pas dans le README (section 1 et 2). |
| A4 | Relecture complète par un historien. | tous | haute | à faire par Tim | tools/audit-contenu.mjs exporte les 1 403 contenus (CSV, JSON) ; tools/relecture.html permet de les juger ✓ / ✗ / ? à côté de leur source, export JSON. |
| A5 | V3.1d : sources académiques des cartes Régions non analysées (voir W7). | Régions | moyenne | hors de portée | V3.1d-pilote (16/12/2026) : stratégie « archives + villes + monuments » testée sur 93 cartes de 13 départements, 9 remplacées (9,7 %), sous le seuil de 10 % fixé par Tim : extension abandonnée (section 7). La liste exacte reste dans tools/relecture/contenus.csv (statut « Wikipédia seule »). |
| A6 | Bascule étape par étape des fiches partiellement couvertes (9 étapes Personnages, 8 étapes Lieux). | Personnages, Lieux | basse | à faire par Tim | Les passages qui couvrent ces étapes sont exportés dans tools/relecture/contenus.csv (statut « étape couverte ») : décision de Tim. |
| A8 | Notifications de série (rappel quotidien). | Accueil | basse | hors de portée | Sans serveur, une PWA ne peut pas programmer de rappel fiable : l'API Notification Triggers a été abandonnée par Chrome, et iOS n'autorise que le Web Push (serveur requis). |
| A9 | Départements à couverture mince : 78 départements sur 96 n'ont que 6 ou 7 cartes. | Régions | basse | hors de portée | Étoffer demande d'écrire et de sourcer de nouvelles cartes (règle des sources de Tim) : hors du périmètre d'un lot de corrections. |
| A11 | Frise en vue liste : 60 images/s en médiane mais 47 à 50 au 95e centile avec le CPU bridé ×6, à 196 comme à 300 événements (plancher de la machine : 56). | Frise | basse | à faire par Tim | V4.3 : à-coup de 60 à 100 ms supprimé (boutons audio mis à jour par lots). V6 : rendu à la demande (IntersectionObserver) : filtre −30 %, DOM −39 %, mais 95e centile inchangé en mesure alternée ; 8 variantes CSS sans gain. Les images restantes de 20 à 25 ms viennent de la peinture sans GPU : à mesurer sur un téléphone Android (AUDIT.md, « V6 »). |
| A13 | Défi : les batailles ne sont pas tirées (pas de quiz). | Défi, Batailles | basse | à faire par Tim | Des questions pourraient être générées à partir des données sourcées (année, lieu, issue), mais cela change l'équilibre Accueil / Régions du Défi : à décider par Tim. |
| A15 | Défi : révision, historique et record restent dans le navigateur, sans synchronisation entre appareils. | Défi | basse | hors de portée | Synchroniser demande un compte et un serveur, absents par choix (app statique, RGPD). |
| A17 | Au hasard : les batailles s'affichent en résumé, sans leur schéma animé. | Au hasard, Batailles | basse | hors de portée | Le schéma est visible dans la fiche (« Voir la fiche ») ; l'animer dans le flux alourdirait la fenêtre de 30 cartes. |
| A19 | Écoute continue : la reprise au mot près dépend de l'événement `boundary` de la voix. | Batailles, Personnages, Lieux | basse | hors de portée | Limite de la synthèse vocale de l'appareil ; sinon reprise au début de la phrase (README, « Écoute continue »). |
| A21 | Écoute continue sur un vrai téléphone (vraie voix, enchaînement, pause). | Batailles, Personnages, Lieux | moyenne | à faire par Tim | Testée avec une synthèse simulée (tests/audio-continu.js) ; protocole « Voix » dans le README. |
| A22 | Lot V7-ter : 12 bâtiments cités dans des cartes Régions sans fiche courte (limite de 20 fiches retenue pour la V7-suite) : monastère royal de Brou, abbaye d'Aurillac, Cité internationale de la gastronomie (Dijon), abbaye de Tournus, château de Valençay, citadelle de Bastia, palais des Gouverneurs (Bastia), abbaye de Clairvaux, abbaye de Saint-Maur-des-Fossés (démolie), abbaye de Royaumont, abbaye de Gellone (Saint-Guilhem-le-Désert), Mémorial de Cayenne. | Lieux, Régions | basse | à faire par Tim | V7-suite, 16/12/2026 : liste et cartes d'origine tenues dans tools/lieux/courtes-v7s.mjs (`reportes`, contrôlées par build-lieux) ; les 8 autres bâtiments de la liste de Tim ont déjà une fiche complète. À lancer sur feu vert de Tim, même méthode (2 sources, photo Commons, notice POP). |

## 7. V3.1d (abandonné)

Lot pilote du 16/12/2026 (cache v39). Objectif : savoir si les sources locales (sites de villes, POP / Mérimée, archives départementales, sites institutionnels, Larousse en dernier recours) couvrent plus de 15 % des cartes Régions encore sourcées par Wikipédia, avant d'étendre la recherche aux 716 cartes restantes.

- **Périmètre** : 13 départements, un par région (Rhône, Côte-d'Or, Ille-et-Vilaine, Loiret, Corse-du-Sud, Bas-Rhin, Nord, Paris, Seine-Maritime, Gironde, Haute-Garonne, Loire-Atlantique, Bouches-du-Rhône) ; 98 cartes, dont 93 sourcées par Wikipédia et analysées.
- **Résultat** : 9 cartes remplacées, 84 restées sur Wikipédia. **Taux de couverture : 9,7 %**, sous le seuil de 10 % fixé par Tim : la recherche n'est pas étendue (pas de lot V3.1e).
- **Pourquoi** : les pages locales racontent l'histoire à grands traits ; les cartes, tirées des articles Wikipédia, donnent presque toujours un détail de plus (jour exact, chiffre, nom propre) que ces pages n'ont pas. Les archives départementales n'ont pas de pages d'histoire lisibles trouvées par la recherche ; les notices POP n'ont souvent qu'un siècle de construction.
- **5 écarts relevés** (cartes inchangées, à trancher avec 2 sources si un lot de divergences est ouvert) : maison Bonaparte donnée en 1923 ou 1924 (`d2A-1`) ; escalier du roi d'Aragon, 187 ou 189 marches (`d2A-3`) ; reconstruction de Saint-Malo à partir de 1947 ou 1948 (`d35-6`) ; chef-lieu du Nord à Lille en 1803 ou 1804 (`d59-5`) ; états de Bourgogne au palais de Dijon en 1679 ou 1674 (`d21-13`).
- **Détail carte par carte** : SOURCES.md, « Bilan du lot V3.1d-pilote » ; décisions et passages : `tools/sources/regions-v31d.mjs` ; rapport : AUDIT.md, « V3.1d-pilote ».
- **Pistes si Tim veut reprendre** : viser les départements où le pilote a trouvé des pages utiles (Paris avec le musée Carnavalet, les villes de la métropole lyonnaise), ou accepter un texte de carte réécrit pour suivre une source lue (aujourd'hui interdit par la règle des sources).
