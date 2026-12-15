// Lot V3.3 (15/12/2026) : divergences prioritaires entre fiches et sources.
// Règle de Tim : une fiche n'est corrigée que si 2 sources indépendantes confirment la
// nouvelle valeur ; si 2 sources indépendantes confirment la fiche, elle est maintenue ;
// sinon elle reste telle quelle (« pas de consensus »). Seul le texte strictement nécessaire
// change. Pages lues par WebFetch le 15/12/2026 ; passages cités entre guillemets.
// Appliqué par tools/build-regions.mjs et tools/build-personnages.mjs (sources ajoutées,
// textes vérifiés) ; `node tools/verif-textes.mjs <réf>` vérifie qu'aucun autre texte n'a changé.

const S = (label, url) => ({ label, url });

export const sources = {
  // Napoléon (D1)
  "v33-larousse-napoleon": S("« Napoléon Ier », Encyclopédie Larousse", "https://www.larousse.fr/encyclopedie/personnage/Napol%C3%A9on_I_er/134747"),
  "v33-fn-sacre": S("« Déroulement de la journée du Sacre de Napoléon, 11 frimaire an XIII (2 décembre 1804) », Fondation Napoléon (napoleon.org)", "https://www.napoleon.org/histoire-des-2-empires/chronologies/deroulement-de-la-journee-du-sacre-de-napoleon-11-frimaire-an-xiii-2-decembre-1804/"),
  "v33-herodote-sacre": S("« 2 décembre 1804 », Hérodote (herodote.net)", "https://www.herodote.net/2_decembre_1804-evenement-18041202.php"),
  "v33-whe-sacre": S("Harrison W. Mark, « Sacre de Napoléon Ier », World History Encyclopedia (trad. Babeth Étiève-Cartwright)", "https://www.worldhistory.org/trans/fr/2-2251/sacre-de-napoleon-ier/"),
  // Capitole (D27)
  "v33-pop-capitole": S("Notice IA31133207, « Hôtel de ville appelé Capitole », Inventaire général (POP, ministère de la Culture)", "https://pop.culture.gouv.fr/notice/merimee/IA31133207"),
  "v33-toulouse-capitole": S("Document « Explorateurs : le Capitole », Toulouse Métropole (PDF)", "https://metropole.toulouse.fr/sites/toulouse-fr/files/2026-09/explorateurs_capitole.pdf"),
  // Struthof (D20)
  "v33-cerd-struthof": S("« Le KL-Natzweiler », Centre européen du résistant déporté (struthof.fr)", "https://www.struthof.fr/en/le-site/le-kl-natzweiler"),
  "v33-ushmm-struthof": S("« Natzweiler-Struthof », Encyclopédie multimédia de la Shoah (USHMM)", "https://encyclopedia.ushmm.org/content/fr/article/natzweiler-struthof"),
  "v33-ad-alsace-struthof": S("D. Hartmann et V. Cuvilliers, « Introduction » (dossier pédagogique sur le Struthof), Archives d'Alsace (PDF)", "https://archives.alsace.eu/media/mz4idviu/0_introduction.pdf"),
  "v33-dmca-struthof": S("« Struthof », brochure des hauts lieux de la mémoire nationale, ministère des Armées (DMCA) et ONaCVG, 2024 (PDF)", "https://www.cheminsdememoire.gouv.fr/sites/default/files/2024-03/DMCA_2024_HLMN_05_Struthof.pdf"),
  // Rance (D23)
  "v33-edf-rance": S("« Mémoguide La Rance », EDF (PDF)", "https://www.edf.fr/sites/groupe/files/2023-08/memoguide%20La%20Rance%20FRA_f_0.pdf"),
  "v33-pop-rance": S("Notice IA35000661, « Usine marémotrice de la Rance », Inventaire général (POP, ministère de la Culture)", "https://pop.culture.gouv.fr/notice/merimee/IA35000661"),
  // Cosquer (D22)
  "v33-culture-cosquer": S("« Lascaux, Chauvet, Cosquer : comment ces découvertes ont changé notre regard sur la préhistoire », ministère de la Culture", "https://www.culture.gouv.fr/actualites/Lascaux-Chauvet-Cosquer-comment-ces-decouvertes-ont-change-notre-regard-sur-la-prehistoire"),
  "v33-calanques-cosquer": S("« Henri Cosquer », Parc national des Calanques", "https://calanques-parcnational.fr/explorer-comprendre/patrimoine-culturel/les-grands-personnages/henri-cosquer"),
  "v33-drac-cosquer": S("« La grotte Cosquer, 30 années de recherches », DRAC Provence-Alpes-Côte d'Azur", "https://www.culture.gouv.fr/regions/drac-provence-alpes-cote-d-azur/la-direction-regionale-des-affaires-culturelles-drac-provence-alpes-cote-d-azur/service-regional-de-l-archeologie/la-grotte-cosquer-30-annees-de-recherches"),
  // Mont-Saint-Michel (D10)
  "v33-universalis-msm": S("« Mont-Saint-Michel », Encyclopædia Universalis (accès libre)", "https://www.universalis.fr/encyclopedie/mont-saint-michel/"),
  "v33-whe-msm": S("James Wiener, « Le Mont-Saint-Michel », World History Encyclopedia (trad. Babeth Étiève-Cartwright)", "https://www.worldhistory.org/trans/fr/1-17318/le-mont-saint-michel/"),
};

// Décisions, dans l'ordre demandé par Tim. verdict : "corrigée" | "maintenue" | "acceptée".
// statut MANQUES : résolu (correction appliquée) / résolu (fiche confirmée) / accepté tel quel (pas de consensus).
export const decisions = [
  {
    id: "D20", sujet: "Struthof : nombre de morts", ou: ["regions:ges-9"], verdict: "acceptée",
    fiche: "« Environ 17 000 déportés y meurent. »", divergente: "Larousse : « On estime que 22 000 déportés y moururent ».",
    preuves: [
      ["v33-cerd-struthof", "« Around 17,000 prisoners died in the nebulous Natzweiler system, including 3,000 at the main camp. » (confirme la fiche, camp et kommandos)"],
      ["v33-dmca-struthof", "« 52 000 personnes […] sont déportées au KL-Natzweiler ou dans l'un de ses 70 camps annexes », « dont un tiers d'entre eux y ont disparu à jamais » (environ 17 000 ; même ministère que le CERD : non indépendant)"],
      ["v33-ad-alsace-struthof", "« Plus de 22 000 des 55 000 détenus qui y transitent y trouveront, en effet, la mort. » (confirme Larousse)"],
      ["v33-ushmm-struthof", "« entre 19 000 et 20 000 personnes trouvèrent la mort dans le réseau de camps » (troisième valeur)"],
    ],
    raison: "Pas de consensus : le site du mémorial (CERD) et la brochure du ministère des Armées donnent environ 17 000 morts, les Archives d'Alsace et Larousse plus de 22 000, l'USHMM 19 000 à 20 000. Les deux sources favorables à la fiche relèvent du même ministère ; les deux favorables à Larousse sont indépendantes, mais contredites par le mémorial lui-même. Fiche inchangée.",
    statut: "accepté tel quel (pas de consensus)",
  },
  {
    id: "D1", sujet: "Napoléon : formule du sacre", ou: ["personnages:napoleon"], verdict: "corrigée",
    fiche: "« Le 2 décembre 1804, il se sacre empereur à Notre-Dame. »", divergente: "Larousse : « est sacré par le pape Pie VII à Notre-Dame » ; Fondation Napoléon : onctions, puis Napoléon pose lui-même la couronne.",
    preuves: [
      ["v33-larousse-napoleon", "« Le 2 décembre, Napoléon Ier […] est sacré par le pape Pie VII à Notre-Dame. » (sacre par le pape)"],
      ["v33-herodote-sacre", "« Pïe VII donne l'onction à Napoléon et Joséphine. » ; « est sacré empereur des Français à Notre-Dame de Paris » (sacre par le pape)"],
      ["v33-fn-sacre", "« le couple impérial est conduit devant l'autel pour recevoir les onctions » ; Napoléon « se saisit de la couronne posée sur l'autel et la pose sur sa tête » (couronne posée par lui-même, après l'onction)"],
      ["v33-whe-sacre", "Napoléon prit la couronne et « la plaça sur sa propre tête », geste répété à l'avance avec l'accord de Pie VII (couronne posée par lui-même)"],
    ],
    raison: "Deux sources indépendantes pour chaque fait : sacre par Pie VII (Larousse, Hérodote) ; couronne posée par Napoléon lui-même, après l'onction (Fondation Napoléon, World History Encyclopedia). La formule « il se sacre » est remplacée ; la source d'origine (Wikipédia) est gardée et Larousse et la Fondation Napoléon sont ajoutées à l'étape.",
    statut: "résolu (correction appliquée)",
  },
  {
    id: "D23", sujet: "Usine marémotrice de la Rance : date", ou: ["regions:bre-7"], verdict: "acceptée",
    fiche: "« Inaugurée par le général de Gaulle et mise en service en 1966 »", divergente: "Larousse : 1967.",
    preuves: [
      ["v33-pop-rance", "« Le 26 novembre 1966, le général de Gaulle inaugure l'usine. » ; mise en service progressive « autorisée pour la période du 1er novembre 1967 au 31 décembre 1968 »"],
      ["v33-edf-rance", "inaugurée en 1966 par le général de Gaulle (légende : 26 novembre 1966) ; fiche technique : mise en service 1966"],
    ],
    raison: "L'inauguration par de Gaulle en 1966 est confirmée par 2 sources indépendantes (Inventaire général, EDF). La mise en service ne l'est pas : 1966 pour EDF, mise en service progressive de novembre 1967 à fin 1968 pour l'Inventaire, 1967 pour Larousse. Aucune valeur unique n'est confirmée par 2 sources : fiche inchangée.",
    statut: "accepté tel quel (pas de consensus)",
  },
  {
    id: "D22", sujet: "Grotte Cosquer : découverte de l'entrée", ou: ["regions:pac-1"], verdict: "maintenue",
    fiche: "« Son entrée, trouvée en 1985 par Henri Cosquer »", divergente: "Larousse : « Inventée en 1991 ».",
    preuves: [
      ["v33-culture-cosquer", "« En 1985, le plongeur professionnel Henri Cosquer découvre à 37 mètres sous l'eau l'entrée d'une galerie », « mais ne déclare sa découverte que six ans plus tard »"],
      ["v33-calanques-cosquer", "« il découvre en 1985, près du cap Morgiou, la célèbre grotte » ; « En 1991, il dévoile sa découverte au monde »"],
      ["v33-drac-cosquer", "grotte « Déclarée en 1991 » (date de la déclaration, et non de la découverte de l'entrée)"],
    ],
    raison: "Deux sources indépendantes (ministère de la Culture, Parc national des Calanques) confirment l'entrée trouvée en 1985 ; 1991 (Larousse, DRAC) est la date de la déclaration. Les deux dates sont compatibles : fiche maintenue.",
    statut: "résolu (fiche confirmée)",
  },
  {
    id: "D27", sujet: "Capitole de Toulouse : 1190", ou: ["regions:d31-3"], verdict: "corrigée",
    fiche: "« En 1190 débute à Toulouse la construction du futur Capitole. »", divergente: "Larousse : la « maison commune » des consuls est érigée « début du xiiie s. ».",
    preuves: [
      ["v33-pop-capitole", "« les premiers achats immobiliers pour l'établissement d'une maison commune en 1190 » (autres acquisitions en 1194 et 1202)"],
      ["v33-toulouse-capitole", "« 1190 Début d'achat d'immeubles et de terrains pour constituer la maison commune. » ; « C'est en 1190 que débute l'histoire du Capitole »"],
    ],
    raison: "Deux sources indépendantes (Inventaire général, Ville de Toulouse) datent de 1190 le début des achats d'immeubles et de terrains pour la maison commune, et non le début de la construction (Larousse : édifice érigé au début du XIIIe siècle). Le texte est corrigé sur ce seul point ; la carte cite désormais la notice de l'Inventaire, la page de la Ville est la seconde source.",
    statut: "résolu (correction appliquée)",
  },
  {
    id: "D10", sujet: "Mont-Saint-Michel : apparition à Aubert", ou: ["regions:nor-1", "lieux:mont-saint-michel"], verdict: "maintenue",
    fiche: "« Selon la tradition, […] en 708 »", divergente: "Larousse : 710.",
    preuves: [
      ["v33-universalis-msm", "« en 708, une apparition de l'archange Michel décida l'évêque d'Avranches à construire une église », « consacrée en 709 »"],
      ["v33-whe-msm", "« La date de fondation du Mont-Saint-Michel - 708 - provient de chroniques écrites au Mont-Saint-Michel dans les années 1100 »"],
    ],
    raison: "Deux sources indépendantes (Universalis, World History Encyclopedia) donnent 708 ; la carte et la fiche Lieux précisent déjà « selon la tradition ». Fiches maintenues.",
    statut: "résolu (fiche confirmée)",
  },
];

// Textes corrigés (contrôlés par les générateurs et par tools/verif-textes.mjs).
export const corrections = [
  { ou: "personnages:napoleon", champ: "etapes[2].texte", decision: "D1",
    avant: "Par le coup d'État du 18 brumaire an VIII (9 novembre 1799), il devient Premier consul. Il fait rédiger le Code civil (1804), crée les préfets, les lycées et la Banque de France. Le 2 décembre 1804, il se sacre empereur à Notre-Dame.",
    apres: "Par le coup d'État du 18 brumaire an VIII (9 novembre 1799), il devient Premier consul. Il fait rédiger le Code civil (1804), crée les préfets, les lycées et la Banque de France. Le 2 décembre 1804, à Notre-Dame, il est sacré empereur par le pape Pie VII, puis pose lui-même la couronne sur sa tête.",
    sourcesAjoutees: ["v33-larousse-napoleon", "v33-fn-sacre"] },
  { ou: "regions:d31-3", champ: "text", decision: "D27",
    avant: "En 1190 débute à Toulouse la construction du futur Capitole.",
    apres: "En 1190 débutent à Toulouse les achats d'immeubles et de terrains pour constituer la maison commune, le futur Capitole.",
    source: { avant: "hToulouse", apres: "v33-pop-capitole" } },
];
