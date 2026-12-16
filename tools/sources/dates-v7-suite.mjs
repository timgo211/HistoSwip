// Lot V7-suite, partie A (16/12/2026) : écarts entre la ligne `dates` de 6 fiches Lieux et les
// sources lues au lot V7 (rapport V7, partie E). Règle de Tim : corriger seulement si 2 sources
// indépendantes confirment l'autre valeur ; sinon afficher les deux valeurs, chacune avec sa source.
// Le Panthéon : afficher les deux valeurs sans trancher (demande explicite de Tim).
//
// `preuves` : [clé de source, passage lu] ; "wp" = l'article Wikipédia (fr) de la fiche.
// Pages lues le 16/12/2026 (Wikipédia par l'API MediaWiki, les autres par WebFetch).
// Appliqué par tools/build-lieux.mjs : la ligne `dates` de la fiche (tools/lieux/fiches-*.mjs)
// doit être exactement `apres` ; les sources s'ajoutent à la fin de la liste de la fiche et leurs
// numéros s'affichent après la ligne. Lu par tools/verif-textes.mjs (seules modifications permises).

const S = (label, url) => ({ label, url });

export const sources = {
  "larousse-chartres": S("« cathédrale Notre-Dame de Chartres », Encyclopédie Larousse", "https://www.larousse.fr/encyclopedie/divers/cath%C3%A9drale_Notre-Dame_de_Chartres/181638"),
  "univ-vaux": S("« Château de Vaux-le-Vicomte (repères chronologiques) », Encyclopædia Universalis (accès libre)", "https://www.universalis.fr/encyclopedie/vaux-le-vicomte-reperes-chronologiques/"),
  "pop-garnier": S("Notice Mérimée PA00089004, « Théâtre national de l'Opéra, dit opéra Garnier », POP, ministère de la Culture", "https://pop.culture.gouv.fr/notice/merimee/PA00089004"),
  "shoah-histoire": S("« The history of the Shoah Memorial », Mémorial de la Shoah (en anglais)", "https://www.memorialdelashoah.org/?p=3112"),
  "ehne-shoah": S("Annette Wieviorka, « The Center of Contemporary Jewish Documentation and the Shoah Memorial », Encyclopédie d'histoire numérique de l'Europe (EHNE, Sorbonne Université, en anglais)", "https://ehne.fr/en/encyclopedia/themes/wars-and-memories/memorialization/center-contemporary-jewish-documentation-shoah-memorial"),
  "wp-citadelle-bonifacio": S("« Citadelle de Bonifacio », Wikipédia (fr)", "https://fr.wikipedia.org/wiki/Citadelle_de_Bonifacio"),
  "cnes-bonifacio": S("« Bonifacio, une ville-citadelle face à un détroit stratégique et à la Sardaigne », Géoimage, CNES", "https://cnes.fr/geoimage/bonifacio-une-ville-citadelle-face-un-detroit-strategique-et-la-sardaigne"),
  "napoleon-pantheon": S("« Panthéon, Paris », Fondation Napoléon (napoleon.org)", "https://www.napoleon.org/magazine/lieux/pantheon-paris"),
};

// verdict : "corrigée" (2 sources indépendantes confirment la nouvelle valeur) ;
// "deux valeurs" (les sources divergent : chaque valeur est affichée avec sa source).
export const decisions = [
  { id: "V7S-1", lieu: "chartres", sujet: "Chartres : fin du gros œuvre", verdict: "corrigée",
    preuves: [
      ["wp", "« Tout le gros œuvre, hormis les porches, les voûtes et les pignons du transept, est achevé en une trentaine d'années (1194-1225). »"],
      ["larousse-chartres", "Reconstruction « entre 1194 et 1225 », après l'incendie du 10 juin 1194."],
    ],
    raison: "Les deux sources datent la fin du gros œuvre de 1225 ; « vers 1220 » n'est dans aucune." },
  { id: "V7S-2", lieu: "vaux-le-vicomte", sujet: "Vaux-le-Vicomte : début du chantier", verdict: "corrigée",
    preuves: [
      ["wp", "Infobox : début de construction « 1656 », fin « 1661 »."],
      ["univ-vaux", "Construction du château sous la direction de Le Vau de 1656 à 1660 ; décoration par Le Brun de 1658 à 1661."],
    ],
    raison: "Les deux sources font commencer la construction en 1656 ; 1658 est le début des décors (Universalis)." },
  { id: "V7S-3", lieu: "opera-garnier", sujet: "Opéra Garnier : début de la construction", verdict: "corrigée",
    preuves: [
      ["wp", "« Le début des travaux a lieu en 1861, mais officiellement la pose de la première pierre se déroule l'année suivante, le 5 mai 1862. »"],
      ["pop-garnier", "Années de construction : « 1862 ; 1875 »."],
    ],
    raison: "POP et Wikipédia datent la construction de 1862 (première pierre le 5 mai 1862) ; 1861 est l'année du concours et des premiers terrassements, déjà racontée à l'étape 2 de la fiche." },
  { id: "V7S-4", lieu: "memorial-shoah", sujet: "Mémorial de la Shoah : date du Mémorial du martyr juif inconnu", verdict: "corrigée",
    preuves: [
      ["shoah-histoire", "« On October 30, 1956, the memorial was inaugurated »."],
      ["ehne-shoah", "Le Mémorial du martyr juif inconnu est « inaugurated on October 30, 1956 »."],
    ],
    raison: "Le Mémorial lui-même et l'EHNE (Annette Wieviorka) donnent le 30 octobre 1956 ; la date précise remplace l'année seule. L'article Wikipédia, qui parle d'une inauguration en 1957, est signalé dans AUDIT.md." },
  { id: "V7S-5", lieu: "bonifacio", sujet: "Bonifacio : début de la période génoise", verdict: "deux valeurs",
    preuves: [
      ["wp-citadelle-bonifacio", "Les Génois prennent Bonifacio en 1187 ; les Pisans la reprennent en 1195, puis Gênes s'y établit."],
      ["cnes-bonifacio", "« la période génoise qui débute à partir de 1195 »."],
    ],
    raison: "Une seule source (Wikipédia) date la prise génoise de 1187 ; le CNES fait commencer la période génoise en 1195. Pas de 2e source pour 1187 : les deux valeurs sont affichées, chacune avec sa source." },
  { id: "V7S-6", lieu: "pantheon", sujet: "Panthéon : début et fin du chantier", verdict: "deux valeurs",
    preuves: [
      ["wp", "« Le chantier commence en 1757 » ; « le 6 septembre 1764, Louis XV vint poser la première pierre » ; « L'édifice n'est achevé qu'en 1790 »."],
      ["napoleon-pantheon", "« l'église Sainte-Geneviève fut édifiée par Soufflot puis par Rondelet de 1764 à 1789 »."],
    ],
    raison: "Demande de Tim : ne pas trancher. Wikipédia ouvre le chantier en 1757 et l'achève en 1790 ; la Fondation Napoléon donne 1764 (première pierre) – 1789. Les deux valeurs sont affichées ; « Panthéon depuis 1791 » est conservé." },
];

// Lignes `dates` modifiées (contrôlées par tools/build-lieux.mjs et tools/verif-textes.mjs).
export const corrections = [
  { ou: "lieux:chartres", champ: "dates", decision: "V7S-1",
    avant: "1194 – vers 1220, consacrée en 1260", apres: "1194 – vers 1225, consacrée en 1260" },
  { ou: "lieux:vaux-le-vicomte", champ: "dates", decision: "V7S-2",
    avant: "1658 – 1661", apres: "1656 – 1661" },
  { ou: "lieux:opera-garnier", champ: "dates", decision: "V7S-3",
    avant: "1861 – 1875", apres: "1862 – 1875" },
  { ou: "lieux:memorial-shoah", champ: "dates", decision: "V7S-4",
    avant: "1956, devenu Mémorial de la Shoah en 2005", apres: "30 octobre 1956, devenu Mémorial de la Shoah en 2005" },
  { ou: "lieux:bonifacio", champ: "dates", decision: "V7S-5",
    avant: "Génoise à partir de 1195, française depuis 1768", apres: "Génoise à partir de 1187 (Wikipédia) ou de 1195 (CNES), française depuis 1768" },
  { ou: "lieux:pantheon", champ: "dates", decision: "V7S-6",
    avant: "1758 – 1790, Panthéon depuis 1791", apres: "Chantier ouvert en 1757 (Wikipédia) ou première pierre en 1764 (Fondation Napoléon) ; achevé en 1789-1790, Panthéon depuis 1791" },
];
