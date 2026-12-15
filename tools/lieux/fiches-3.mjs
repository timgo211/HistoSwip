// Fiches Lieux de mémoire (3/3) : lots V5 et V5-suite (15/12/2026).
// Même format que fiches-1..2, avec deux champs propres aux lots V5 :
//  - lot : "V5" ou "V5-suite" (pas de décision V3.1b-suite : fiches sourcées dès leur création) ;
//  - consultees : sources lues autres que Wikipédia ({ clé: { label, url } }), citées par clé.
//  - frise : [date de tri, date affichée] : depuis le lot V5, ces lieux entrent dans la frise
//    (demande de Tim), contrairement aux 31 lieux du lot 4 (option a).
export default [
  {
    id: "montluc",
    lot: "V5",
    nom: "Mémorial national de la prison de Montluc",
    commune: "Lyon (3e arrondissement)",
    dept: "69",
    epoque: "xxe",
    type: "memoire",
    dates: "Prison construite en 1921, mémorial depuis 2010",
    resume: "À Lyon, la prison militaire de Montluc, ouverte en 1921, devient en 1943 une prison allemande : près de 10 000 résistants, Juifs et otages y sont internés jusqu'en août 1944, dont Jean Moulin. C'est un mémorial national depuis 2010.",
    frise: ["1943-02-17", "17 février 1943 - 24 août 1944"],
    consultees: {
      cdm: { label: "« Le Mémorial national de la prison de Montluc », Chemins de mémoire, ministère des Armées", url: "https://www.cheminsdememoire.gouv.fr/fr/le-memorial-national-de-la-prison-de-montluc" },
      dpma: { label: "« La prison de Montluc. Résistance et répression », brochure Sur les chemins de la mémoire, ministère des Armées (DPMA)", url: "https://www.cheminsdememoire.gouv.fr/sites/default/files/editeur/DPMA_04_MONTLUC.pdf" },
    },
    etapes: [
      ["Une prison militaire", "Décidée dès 1914, la prison militaire de Montluc est construite en 1921 sur les terrains du fort Montluc, dans le 3e arrondissement de Lyon. Elle compte 122 cellules individuelles pour soldats et sous-officiers. Peu utilisée, elle ferme en 1932 et rouvre en 1939.", ["wp", "cdm"]],
      ["La prison de Vichy", "Après 1940, Lyon est en zone libre. Le tribunal militaire y enferme des communistes, les premiers résistants et des militaires, comme le général de Lattre de Tassigny. Dès 1941, près de 400 personnes s'y entassent, pour 127 places.", ["wp", "dpma"]],
      ["La prison allemande", "Le 17 février 1943, l'armée allemande réquisitionne toute la prison. Jusqu'au 24 août 1944, près de 10 000 résistants, Juifs et otages y sont internés par la Gestapo de Klaus Barbie, jusqu'à huit par cellule, avant d'être déportés, exécutés ou exterminés.", ["wp", "cdm", "dpma"]],
      ["Jean Moulin et les enfants d'Izieu", "Arrêté à Caluire le 21 juin 1943, Jean Moulin est interné à Montluc, dans la cellule 130. Le 6 avril 1944, les enfants d'Izieu y sont conduits avant d'être déportés. Le 24 août 1944, les Allemands quittent la prison.", ["wp", "cdm"]],
      ["Le mémorial", "Fermée en 2009 et inscrite aux monuments historiques, la prison devient un mémorial, inauguré le 14 septembre 2010. Haut lieu de la mémoire nationale, il appartient au ministère des Armées, qui en confie l'entretien à l'Office national des combattants et des victimes de guerre (ONACVG).", ["wp", "cdm", "dpma"]],
    ],
    incertitudes: [
      "Nombre d'internés de février 1943 à août 1944 : entre 9 000 et 10 000 selon Wikipédia, « environ » ou « près de » 10 000 selon le ministère des Armées.",
      "Le site memorial-montluc.fr, indiqué dans la demande, n'affiche plus le mémorial (contenu sans rapport, lu le 15/12/2026) : il n'est pas cité.",
      "Les Archives du Rhône (dossier « La prison Montluc ») n'ont pas pu être lues (site injoignable par la lecture automatique).",
    ],
    refs: [],
    batailles: [],
    personnages: [["jean-moulin", "Interné à Montluc après son arrestation à Caluire (juin 1943)"]],
    fiches: [],
  },
];
