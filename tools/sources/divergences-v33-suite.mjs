// Lot V3.3-suite (15/12/2026) : divergences tranchées après une recherche indépendante
// transmise par Tim. Règle inchangée : une fiche n'est corrigée que si 2 sources
// indépendantes, lues ici, confirment la nouvelle valeur ; une valeur proposée qu'aucune
// source lue ne confirme n'est pas appliquée (signalé dans le rapport). Seul le texte
// strictement nécessaire change. Pages lues par WebFetch le 15/12/2026 ; passages cités
// entre guillemets. Même format que tools/sources/divergences-v33.mjs.
// Appliqué par tools/build-lieux.mjs et tools/build-regions.mjs (textes vérifiés, sources
// ajoutées aux étapes des Lieux) ; tools/verif-textes.mjs et tools/build-manques.mjs le lisent.

const S = (label, url) => ({ label, url });

export const sources = {
  // Mitterrand (D4)
  "v33s-ina-mitterrand": S("Serge Berstein, « François Mitterrand et la IVe République », Fresques INA, « François Mitterrand, le verbe en images »", "https://fresques.ina.fr/mitterrand/parcours/0007/francois-mitterrand-et-la-ive-republique.html"),
  "v33s-an-mitterrand": S("« François Mitterrand », tables des archives, Assemblée nationale", "https://www.assemblee-nationale.fr/histoire/tables_archives/francois-mitterrand.asp"),
  // Mémorial de la Shoah (D8)
  "v33s-ehne-shoah": S("« Du Centre de documentation juive contemporaine au Mémorial de la Shoah », Encyclopédie d'histoire numérique de l'Europe (EHNE)", "https://ehne.fr/fr/node/12267/printable/print"),
  "v33s-mds-dossier": S("Dossier de presse du Mémorial de la Shoah (PDF)", "https://www.memorialdelashoah.org/wp-content/uploads/2016/05/dossier-presse-memorial-vf.pdf"),
  // Mémorial de Verdun (D7)
  "v33s-memorial-verdun": S("« History of the Memorial », Mémorial de Verdun (memorial-verdun.fr)", "https://memorial-verdun.fr/en/ressources/ressources-historiques/historique-du-memorial"),
  "v33s-urcaue-verdun": S("Fiche EPT-55-01, « Mémorial de Verdun », Itinéraires d'architecture, URCAUE Lorraine, 2017 (PDF)", "https://www.itinerairesdarchitecture.fr/upload/fiche/EPT-55-01.pdf"),
  // La Rochelle (D26)
  "v33s-larousse-richelieu": S("« Armand Jean du Plessis, cardinal de Richelieu », Encyclopédie Larousse", "https://www.larousse.fr/encyclopedie/personnage/Armand_Jean_du_Plessis_cardinal_de_Richelieu/140941"),
  "v33s-herodote-rochelle": S("« 10 septembre 1627 - 1er novembre 1628 : le siège de La Rochelle », Hérodote (herodote.net)", "https://www.herodote.net/10_septembre_1627_1er_novembre_1628-evenement-16281101.php"),
  // Nimègue (D24)
  "v33s-herodote-nimegue": S("« 5 février 1679 : traités de Nimègue », Hérodote (herodote.net)", "https://www.herodote.net/5_fevrier_1679-evenement-16790205.php"),
  "v33s-mjp-nimegue": S("Traité de Nimègue entre la France et l'Espagne (17 septembre 1678), texte, Digithèque MJP (Jean-Pierre Maury, université de Perpignan)", "https://mjp.univ-perp.fr/traites/1678nimegue.htm"),
};

// Décisions du bloc A. verdict : "corrigée" | "maintenue". Les preuves déjà lues en V3.3
// (Rance, Cosquer) reprennent les clés v33-* de tools/sources/divergences-v33.mjs.
export const decisions = [
  {
    id: "D4", sujet: "Mitterrand : nombre de postes de ministre sous la IVe République", ou: ["personnages:mitterrand"], verdict: "maintenue",
    fiche: "« Onze fois ministre sous la IVe République »", divergente: "Larousse : dix.",
    preuves: [
      ["v33s-ina-mitterrand", "« Aussi, sera-t-il onze fois ministre entre 1947 et 1958. » (Serge Berstein)"],
      ["v33s-an-mitterrand", "11 fonctions gouvernementales de 1947 à 1957, des Anciens combattants (cabinet Ramadier, 1947) à la Justice (cabinet Guy Mollet, 1956-1957), dont 3 de secrétaire d'État à la présidence du Conseil (1948-1949)"],
    ],
    raison: "Deux sources indépendantes (INA, sous la plume de Serge Berstein ; Assemblée nationale) donnent onze. L'Assemblée compte 11 fonctions, dont 3 de secrétaire d'État : « onze fois ministre » est l'usage courant. Larousse (dix) reste isolé. Fiche maintenue. Les autres sources citées par Tim (Archives de Toulouse, FranceArchives, Radio France, L'Express) n'ont pas été lues.",
    statut: "résolu (fiche confirmée)",
  },
  {
    id: "D8", sujet: "Mémorial de la Shoah : nom du monument en 1956", ou: ["lieux:memorial-shoah"], verdict: "corrigée",
    fiche: "« En 1956, le Mémorial du martyr juif inconnu est inauguré »", divergente: "Tombeau du martyr juif inconnu en 1956, Mémorial en 1974.",
    preuves: [
      ["v33s-ehne-shoah", "« Le 30 octobre 1956 est inauguré le Tombeau du martyr juif inconnu. » ; « Le lieu est rebaptisé insensiblement « Mémorial du martyr juif inconnu » en 1974. »"],
      ["v33s-mds-dossier", "« 30 octobre 1956 Inauguration du Tombeau du martyr juif inconnu » ; « 27 février 1974 : Le Tombeau du martyr juif inconnu devient officiellement le Mémorial du martyr juif inconnu »"],
    ],
    raison: "Deux sources indépendantes (EHNE ; le Mémorial de la Shoah lui-même) : le monument inauguré en 1956 s'appelle le Tombeau du martyr juif inconnu, et devient le Mémorial du martyr juif inconnu en 1974. Titre et texte de l'étape corrigés.",
    statut: "résolu (correction appliquée)",
  },
  {
    id: "D7", sujet: "Mémorial de Verdun : initiative", ou: ["lieux:verdun"], verdict: "corrigée",
    fiche: "« À l'initiative de l'écrivain Maurice Genevoix, […] le Comité national du souvenir de Verdun construit un mémorial »", divergente: "Initiative de la fédération « Ceux de Verdun », rejointe en 1959 par le CNSV.",
    preuves: [
      ["v33s-memorial-verdun", "« under the impetus of the federation \"Ceux de Verdun\" » et de son président national Gustave Durassié ; en 1959, le CNSV « and its chairman Maurice Genevoix agreed to play a role in the project »"],
      ["v33s-urcaue-verdun", "« Le projet est relancé en 1959 par l'association «Ceux de Verdun» » ; « il est confié au Comité national du souvenir de Verdun, présidé par Maurice Genevoix »"],
    ],
    raison: "Deux sources indépendantes (le Mémorial de Verdun ; l'URCAUE Lorraine) attribuent l'initiative à « Ceux de Verdun », rejointe ou relayée en 1959 par le CNSV que préside Genevoix. Étape reformulée.",
    statut: "résolu (correction appliquée)",
  },
  {
    id: "D26", sujet: "Siège de La Rochelle : rôle de la digue", ou: ["regions:naq-6"], verdict: "corrigée",
    fiche: "« une digue pour affamer la ville »", divergente: "Digue qui ferme le port aux navires anglais.",
    preuves: [
      ["v33s-larousse-richelieu", "« ouvrage formidable qui interdit l'entrée du port aux vaisseaux anglais » ; « à bout de ressources les assiégés capitulent »"],
      ["v33s-herodote-rochelle", "« Mais Richelieu, décidé à en finir, fait construire une digue pour fermer le port aux Anglais. »"],
    ],
    raison: "Deux sources indépendantes (Larousse, Hérodote) donnent à la digue le rôle de fermer le port aux navires anglais ; Larousse donne la reddition « à bout de ressources ». Le rôle « empêcher les sorties des Rochelais » proposé n'apparaît dans aucune des pages lues : non repris. Explication du quiz corrigée.",
    statut: "résolu (correction appliquée)",
  },
  {
    id: "D24", sujet: "Paix de Nimègue : date de la cession de la Franche-Comté", ou: ["regions:bfc-7"], verdict: "maintenue",
    fiche: "« cédée à la France par les traités de Nimègue en 1678 »", divergente: "Larousse : « 1678-1679 » (ensemble des traités).",
    preuves: [
      ["v33s-herodote-nimegue", "traités du « 10 août 1678 » (Provinces-Unies), du « 17 septembre 1678 » (Espagne) et du « 5 février 1679 » (empereur) ; le traité avec l'Espagne : « Elle cède à la France la Franche-Comté »"],
      ["v33s-mjp-nimegue", "« Date : 17 septembre 1678 » ; article XI : le roi de France « retiendra » « tout le Comté de Bourgogne, vulgairement appellé la Franche-Comté »"],
    ],
    raison: "La paix de Nimègue s'étend de 1678 à 1679, mais la Franche-Comté est cédée par le traité franco-espagnol du 17 septembre 1678 (Hérodote ; texte du traité). La carte, qui parle de la Franche-Comté, est juste avec 1678 : « 1678-1679 » la rendrait moins exacte. Fiche maintenue.",
    statut: "résolu (fiche confirmée)",
  },
  {
    id: "D23", sujet: "Usine marémotrice de la Rance : date", ou: ["regions:bre-7"], verdict: "corrigée",
    fiche: "« Inaugurée par le général de Gaulle et mise en service en 1966 »", divergente: "Inaugurée le 26 novembre 1966 ; mise en service sans date consensuelle (1966, 1967 ou 1967-1968).",
    preuves: [
      ["v33-pop-rance", "« Le 26 novembre 1966, le général de Gaulle inaugure l'usine. »"],
      ["v33-edf-rance", "inaugurée en 1966 par le général de Gaulle (légende : 26 novembre 1966)"],
    ],
    raison: "L'inauguration par de Gaulle le 26 novembre 1966 est confirmée par 2 sources indépendantes (Inventaire général, EDF), lues en V3.3. La date de mise en service n'a pas de consensus (V3.3) : elle sort de la carte, qui garde la date d'inauguration, précisée au jour.",
    statut: "résolu (correction appliquée)",
  },
  {
    id: "D22", sujet: "Grotte Cosquer : découverte et déclaration", ou: ["regions:pac-1"], verdict: "corrigée",
    fiche: "« Son entrée, trouvée en 1985 par Henri Cosquer »", divergente: "Découverte en 1985, déclarée en 1991.",
    preuves: [
      ["v33-culture-cosquer", "« En 1985, le plongeur professionnel Henri Cosquer découvre à 37 mètres sous l'eau l'entrée d'une galerie », « mais ne déclare sa découverte que six ans plus tard »"],
      ["v33-calanques-cosquer", "« il découvre en 1985, près du cap Morgiou, la célèbre grotte » ; « En 1991, il dévoile sa découverte au monde »"],
    ],
    raison: "V3.3 avait confirmé 1985 ; Tim demande d'ajouter la déclaration de 1991, confirmée par les mêmes 2 sources indépendantes (ministère de la Culture, Parc national des Calanques). Date de 1991 ajoutée à la carte.",
    statut: "résolu (correction appliquée)",
  },
];

// Textes corrigés (contrôlés par les générateurs et par tools/verif-textes.mjs).
// Lieux : sourcesAjoutees s'ajoutent à l'étape (la source d'origine reste).
// Régions : la carte garde sa source ; les preuves sont listées dans SOURCES.md.
export const corrections = [
  { ou: "lieux:memorial-shoah", champ: "etapes[1].titre", decision: "D8",
    avant: "Le Mémorial du martyr juif inconnu",
    apres: "Le Tombeau du martyr juif inconnu",
    sourcesAjoutees: ["v33s-ehne-shoah", "v33s-mds-dossier"] },
  { ou: "lieux:memorial-shoah", champ: "etapes[1].texte", decision: "D8",
    avant: "En 1956, le Mémorial du martyr juif inconnu est inauguré rue Geoffroy-l'Asnier, à Paris. Il abrite une crypte et accueille les archives du CDJC.",
    apres: "En 1956, le Tombeau du martyr juif inconnu est inauguré rue Geoffroy-l'Asnier, à Paris ; il devient le Mémorial du martyr juif inconnu en 1974. Il abrite une crypte et accueille les archives du CDJC.",
    sourcesAjoutees: ["v33s-ehne-shoah", "v33s-mds-dossier"] },
  { ou: "lieux:verdun", champ: "etapes[2].texte", decision: "D7",
    avant: "À l'initiative de l'écrivain Maurice Genevoix, ancien combattant, le Comité national du souvenir de Verdun construit un mémorial sur l'emplacement de la gare de Fleury. Il est inauguré en 1967.",
    apres: "À l'initiative de la fédération d'anciens combattants « Ceux de Verdun », rejointe en 1959 par le Comité national du souvenir de Verdun que préside l'écrivain Maurice Genevoix, un mémorial est construit sur l'emplacement de la gare de Fleury. Il est inauguré en 1967.",
    sourcesAjoutees: ["v33s-memorial-verdun", "v33s-urcaue-verdun"] },
  { ou: "regions:naq-6", champ: "explanation", decision: "D26",
    avant: "Le cardinal de Richelieu fait bâtir une digue pour affamer la ville, qui capitule en 1628.",
    apres: "Le cardinal de Richelieu fait bâtir une digue qui ferme le port aux navires anglais ; à bout de ressources, la ville capitule en 1628." },
  { ou: "regions:bre-7", champ: "text", decision: "D23",
    avant: "Inaugurée par le général de Gaulle et mise en service en 1966, l'usine de la Rance produit de l'électricité grâce aux marées. Elle fut la plus puissante du monde pendant 45 ans.",
    apres: "Inaugurée par le général de Gaulle le 26 novembre 1966, l'usine de la Rance produit de l'électricité grâce aux marées. Elle fut la plus puissante du monde pendant 45 ans." },
  { ou: "regions:pac-1", champ: "text", decision: "D22",
    avant: "Près de Marseille, la grotte Cosquer s'ouvre à 37 mètres sous la mer. Son entrée, trouvée en 1985 par Henri Cosquer, cache des mains négatives et des animaux peints.",
    apres: "Près de Marseille, la grotte Cosquer s'ouvre à 37 mètres sous la mer. Son entrée, trouvée en 1985 par Henri Cosquer, qui ne déclare sa découverte qu'en 1991, cache des mains négatives et des animaux peints." },
];

// Bloc B : divergences non tranchées, documentées sans toucher aux textes.
// Seules les sources déjà lues sont citées (V3.1b, V3.1b-suite, V3.1c, V3.3) ; les sources
// proposées mais non lues sont signalées comme telles.
export const nuances = [
  { id: "D20", sujet: "Struthof : nombre de morts", ou: "regions:ges-9",
    texte: "La carte retient environ 17 000 morts, chiffre du Centre européen du résistant déporté (struthof.fr), qui l'applique à l'ensemble du système Natzweiler, camps annexes compris (dont 3 000 au camp principal). Les Archives d'Alsace et Larousse donnent plus de 22 000 morts, l'USHMM 19 000 à 20 000. Divergence non tranchée (V3.3).",
    nonLues: "Chemins de mémoire (page web), Franceinfo" },
  { id: "D2", sujet: "Vercingétorix : année de naissance", ou: "personnages:vercingetorix",
    texte: "La fiche retient « vers 82 av. J.-C. » (Wikipédia, World History Encyclopedia). Larousse et Universalis donnent « vers 72 ». Date estimée, déjà présentée comme approximative sur la fiche. Divergence non tranchée.",
    nonLues: "Musée d'Archéologie nationale (fourchette 82-74 signalée par Tim, page non trouvée)" },
  { id: "D3", sujet: "Aliénor d'Aquitaine : date de la mort", ou: "personnages:alienor",
    texte: "La fiche retient le 1er avril 1204 ; Larousse donne le 31 mars 1204 et Wikipédia « le 31 mars ou le 1er avril 1204 ». Les deux dates sont citables. Divergence non tranchée.",
    nonLues: "FranceArchives, Radio France" },
  { id: "D9", sujet: "Familistère de Guise : achèvement", ou: "lieux:familistere-guise",
    texte: "La fiche retient l'achèvement de l'ensemble en 1884 ; la notice de l'Inventaire général (IA02000890) date le Palais social de 1859 à 1879 et l'association propriétaire de 1880. Les deux dates ne portent pas sur le même périmètre. Divergence documentée, fiche inchangée.",
    nonLues: "site officiel du Familistère, Radio France" },
  { id: "D25", sujet: "Notre-Dame de Paris : début du chantier", ou: "regions:idf-4",
    texte: "La carte retient un chantier lancé en 1163 ; Larousse (« Maurice de Sully ») met la première pierre au conditionnel (« aurait été posée en 1163 »). Même année, certitude différente. Divergence documentée, carte inchangée.",
    nonLues: "FranceArchives, France Culture" },
];
