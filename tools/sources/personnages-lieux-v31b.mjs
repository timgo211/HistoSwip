// Lot V3.1b (14/12/2026) : sources académiques des fiches Personnages.
// Règle (inchangée depuis la V3.1) : une fiche ne change de source que si la nouvelle
// source, lue en entier (WebFetch, partie en accès libre), contient TOUS ses faits :
// résumé et chaque étape (dates, lieux, noms, chiffres, détails). Aucun texte de fiche
// n'est modifié. Un fait seulement déductible, approché ou divergent compte comme absent.
// Une étape peut être couverte sans que la fiche le soit : la fiche reste alors sur
// Wikipédia (règle de la fiche entière) ; les étapes couvertes sont notées ci-dessous
// pour une éventuelle bascule étape par étape, à décider par Tim.
// Méthode : 31 pages Larousse lues paragraphe par paragraphe, puis pages institutionnelles
// (Élysée, Assemblée nationale, info.gouv.fr, ministère de la Culture, musée de la
// Libération) pour les fiches contemporaines ; passages relus mot pour mot.
// Lieux de mémoire : analysés au lot V3.1b-suite (tools/sources/lieux-v31b-suite.mjs).
// `node tools/build-personnages.mjs` applique ce fichier et refuse une fiche sans décision.

const L = (titre, url) => ({ label: `« ${titre} », Encyclopédie Larousse`, url, kind: "encyclopédie" });

export const sources = {
  "sig-veil": { label: "« 1927-2017 : c'était Simone Veil », info.gouv.fr (Service d'information du Gouvernement), 2024", url: "https://www.info.gouv.fr/actualite/1927-2017-cetait-simone-veil", kind: "institution" },
  "an-veil": { label: "« Simone Veil (1927-2017), un parcours d'engagement », Assemblée nationale", url: "https://www2.assemblee-nationale.fr/17/evenements/2024/cinquantenaire-de-la-loi-veil-relative-a-l-ivg/simone-veil-1927-2017-un-parcours-d-engagement", kind: "institution" },
};

// Pages consultées sans remplacement (pour SOURCES.md et AUDIT.md).
export const consultees = {
  "cro-magnon": [L("homme de Cro-Magnon", "https://www.larousse.fr/encyclopedie/divers/homme_de_Cro-Magnon/38643")],
  vercingetorix: [L("Vercingétorix", "https://www.larousse.fr/encyclopedie/personnage/Vercing%C3%A9torix/148580")],
  clovis: [L("Clovis Ier", "https://www.larousse.fr/encyclopedie/personnage/Clovis/187404")],
  charlemagne: [L("Charlemagne", "https://www.larousse.fr/encyclopedie/personnage/Charlemagne/112805")],
  alienor: [L("Aliénor d'Aquitaine", "https://www.larousse.fr/encyclopedie/personnage/Ali%C3%A9nor_dAquitaine/104832")],
  "philippe-auguste": [L("Philippe II Auguste", "https://www.larousse.fr/encyclopedie/personnage/Philippe_II_Auguste/137967")],
  "saint-louis": [L("Louis IX ou Saint Louis", "https://www.larousse.fr/encyclopedie/personnage/Louis_IX/130421")],
  "jeanne-darc": [L("sainte Jeanne d'Arc", "https://www.larousse.fr/encyclopedie/personnage/sainte_Jeanne_dArc/125788")],
  "francois-ier": [L("François Ier", "https://www.larousse.fr/encyclopedie/personnage/wd/120185")],
  "jacques-cartier": [L("Jacques Cartier", "https://www.larousse.fr/encyclopedie/personnage/Jacques_Cartier/111926")],
  "henri-iv": [L("Henri IV", "https://www.larousse.fr/encyclopedie/personnage/Henri_IV/123595")],
  richelieu: [L("Richelieu", "https://www.larousse.fr/encyclopedie/personnage/Armand_Jean_du_Plessis_cardinal_de_Richelieu/140941")],
  colbert: [L("Jean-Baptiste Colbert", "https://www.larousse.fr/encyclopedie/personnage/Jean-Baptiste_Colbert/114048")],
  moliere: [L("Molière", "https://www.larousse.fr/encyclopedie/personnage/Jean-Baptiste_Poquelin_dit_Moli%C3%A8re/133609")],
  "louis-xiv": [L("Louis XIV", "https://www.larousse.fr/encyclopedie/personnage/Louis_XIV/130427")],
  voltaire: [L("Voltaire", "https://www.larousse.fr/encyclopedie/personnage/Fran%C3%A7ois_Marie_Arouet_dit_Voltaire/149270")],
  lafayette: [L("La Fayette", "https://www.larousse.fr/encyclopedie/personnage/Marie_Joseph_Paul_Yves_Roch_Gilbert_Motier_marquis_de_La_Fayette/128396")],
  robespierre: [L("Maximilien de Robespierre", "https://www.larousse.fr/encyclopedie/personnage/Maximilien_de_Robespierre/141190")],
  "olympe-de-gouges": [L("Olympe de Gouges", "https://www.larousse.fr/encyclopedie/personnage/Marie_Gouze_dite_Olympe_de_Gouges/121930")],
  josephine: [L("Joséphine", "https://www.larousse.fr/encyclopedie/personnage/Jos%C3%A9phine/126125")],
  napoleon: [L("Napoléon Ier", "https://www.larousse.fr/encyclopedie/personnage/Napol%C3%A9on_I_er/134747")],
  "victor-hugo": [L("Victor Hugo", "https://www.larousse.fr/encyclopedie/personnage/Victor_Hugo/124393")],
  "napoleon-iii": [L("Napoléon III", "https://www.larousse.fr/encyclopedie/personnage/Napol%C3%A9on_III/134750")],
  pasteur: [L("Louis Pasteur", "https://www.larousse.fr/encyclopedie/personnage/Louis_Pasteur/137210")],
  "jules-ferry": [L("Jules Ferry", "https://www.larousse.fr/encyclopedie/personnage/Jules_Fran%C3%A7ois_Camille_Ferry/119381")],
  "marie-curie": [L("Marie Curie", "https://www.larousse.fr/encyclopedie/personnage/Marie_Curie/111228")],
  "de-gaulle": [L("Charles de Gaulle", "https://www.larousse.fr/encyclopedie/personnage/Charles_de_Gaulle/120946"),
    { label: "« Charles de Gaulle », portrait officiel, Élysée", url: "https://www.elysee.fr/la-presidence/charles-de-gaulle/", kind: "institution" }],
  "jean-moulin": [L("Jean Moulin", "https://www.larousse.fr/encyclopedie/personnage/_/126779"),
    { label: "« Jean Moulin (1899-1943) », musée de la Libération de Paris – musée du Général Leclerc – musée Jean Moulin (en anglais)", url: "https://www.museeliberation-leclerc-moulin.paris.fr/en/museum/jean-moulin", kind: "musée" }],
  "josephine-baker": [L("Joséphine Baker", "https://www.larousse.fr/encyclopedie/personnage/Jos%C3%A9phine_Baker/98787"),
    { label: "« Joséphine Baker, un destin français », ministère de la Culture", url: "https://www.culture.gouv.fr/Actualites/Josephine-Baker-un-destin-francais", kind: "institution" }],
  mitterrand: [L("François Mitterrand", "https://www.larousse.fr/encyclopedie/personnage/Fran%C3%A7ois_Mitterrand/133465"),
    { label: "« François Mitterrand », portrait officiel, Élysée", url: "https://www.elysee.fr/francois-mitterrand", kind: "institution" }],
  "simone-veil": [L("Simone Veil", "https://www.larousse.fr/encyclopedie/personnage/Simone_Veil/148468")],
};

// Fiches remplacées : source de chaque étape (dans l'ordre) et passage qui la couvre.
export const remplacees = {
  "simone-veil": {
    resume: ["sig-veil", "« De retour des camps d'Auschwitz et de Bergen-Belsen en mai 1945 » ; « réussissant à faire adopter en tant que ministre de la Santé la loi qui porte son nom » ; « La loi est finalement promulguée le 17 janvier 1975 » ; « première femme présidente du premier Parlement européen élu au suffrage universel (1979) »"],
    etapes: [
      ["sig-veil", "« Née le 13 juillet 1927 à Nice, dernière de quatre enfants, Simone Veil est issue d'une famille juive, patriote et laïque. » ; « Le 29 mars 1944, Simone Jacob parvient à passer les épreuves du baccalauréat » ; « Le lendemain, elle est arrêtée par la Gestapo »"],
      ["sig-veil", "« Simone, sa mère et sa sœur aînée Milou (Madeleine) sont déportées à Auschwitz-Birkenau » ; « jusqu'au camp de Bergen-Belsen où la mère de Simone, épuisée, finit par succomber du typhus » ; « le père de Simone et son frère Jean sont envoyés de Drancy à Tallinn, en Estonie », « où ils sont éliminés rapidement »"],
      ["sig-veil", "« s'inscrit au concours de la magistrature » ; « Simone Veil est nommée dans le Gouvernement de Jacques Chirac au poste de ministre de la Santé. » ; « le 26 novembre 1974, le président de l'Assemblée nationale, Edgar Faure, lui donne la parole » ; « Simone Veil affronte les attaques. » ; « La loi est finalement promulguée le 17 janvier 1975 »"],
      ["sig-veil", "« première femme présidente du premier Parlement européen élu au suffrage universel (1979) » ; « De 1998 à 2007, Simone Veil achève sa carrière au Conseil constitutionnel » ; « Simone Veil assure parallèlement, de 2000 à 2007, la présidence de la Fondation pour la mémoire de la Shoah »"],
      ["an-veil", "« 2008 : élue à l'Académie française. » ; « 30 juin 2017 : décès de Simone Veil. » ; « 1er juillet 2018 : entre au Panthéon avec son époux, Antoine. »"],
    ],
  },
};

// Fiches conservées sur Wikipédia : raison, étapes couvertes (numéro 1 à 5 → passage de la
// première page de `consultees`).
export const conservees = {
  "cro-magnon": { raison: "Larousse : notice brève ; aucune étape couverte (ni Louis Lartet, ni « Cro-Magnon 1 », ni datation, ni lieu de conservation)." },
  vercingetorix: { raison: "Larousse : aucune étape couverte en entier ; Avaricum, « près de Clermont-Ferrand », « six ans » absents ou divergents." },
  clovis: { raison: "Larousse : aucune étape couverte ; « vers 465 », coutume « germanique », baptême non situé à Reims." },
  charlemagne: { raison: "Larousse : 2 étapes sur 5 ; manquent « premier roi carolingien », la résidence « favorite », le 28 janvier 814 et le partage « entre ses petits-fils ».",
    couvertes: {
      2: "« Charlemagne s'empare de Pise et se proclame lui-même roi des Lombards (774). » ; « trente-deux années d'une lutte inexpiable (772-804) contre les Saxons » ; « conversions forcées » ; « Ayant échoué dans la conquête de l'Espagne musulmane (Roncevaux, 778) » ; « les Avars de Pannonie (796) »",
      3: "« 800 Charlemagne sacré empereur d'Occident à Rome par le pape Léon III (25 décembre). » ; « ressuscitant la notion d'empire d'Occident, perdue depuis l'effondrement de Rome, en 476 »",
    } },
  alienor: { raison: "Larousse : 1 étape sur 5 ; divergences sur la captivité (« seize ans ») et la date de mort (« 31 mars 1204 »).",
    couvertes: { 2: "« La même année, on la marie au prince Louis, fils du roi de France, Louis VI. » ; « 1137 Louis VII le Jeune succède à Louis VI le Gros » ; « Pendant la deuxième croisade (1147-1149), Aliénor, […] accompagne son mari. » ; « Aliénor, qui avait donné deux filles à Louis VII » ; « Les rapports ne cessent de se dégrader entre Aliénor et son époux. »" } },
  "philippe-auguste": { raison: "Larousse : aucune étape couverte en entier ; naissance « Paris 1165 » (fiche : Gonesse, 21 août), Rouen absent, jour de la mort absent." },
  "saint-louis": { raison: "Larousse : 1 étape sur 5 ; Sainte-Chapelle « entre 1241 et 1248 » sans consécration, séjour en Terre sainte non écrit, chêne de Vincennes absent, mort de la « peste ».",
    couvertes: { 1: "« Né le 25 avril 1214 à Poissy, le futur monarque est le troisième enfant de Louis VIII le Lion et de Blanche de Castille. » ; « Louis est âgé de douze ans lorsqu'il succède à son père le 7 novembre 1226. » ; « Blanche de Castille, régente du royaume » ; « les barons hostiles à ce que la régence soit exercée par une femme »" } },
  "jeanne-darc": { raison: "Larousse : aucune étape couverte en entier ; présence au sacre attestée seulement par une légende de tableau, « procès en nullité » non écrit (« réhabilitation »), commandement officiel confié au duc d'Alençon." },
  "francois-ier": { raison: "Larousse : aucune étape couverte ; « cousin » de Louis XII, 14 septembre, Clos Lucé, 31 mars 1547 absents." },
  "jacques-cartier": { raison: "Larousse : aucune étape couverte ; remède « tisane de feuilles de cèdre blanc », « pyrites et des micas », naissance « 1491 ? »." },
  "henri-iv": { raison: "Larousse : aucune étape couverte ; « liberté de conscience », « places de sûreté », « moine » et date de l'attentat non écrits." },
  richelieu: { raison: "Larousse : 1 étape sur 5 ; Luçon « de 1608 à 1623 », journée des Dupes « 10 novembre 1630 », Académie française non datée.",
    couvertes: { 2: "« Richelieu était une créature de la reine mère. » ; « sollicita pour Richelieu le chapeau de cardinal (1622) » ; « Richelieu parut au Conseil du roi le 29 avril 1624. » ; « Entré au Conseil du roi en 1624, Richelieu devient le principal ministre d'État de Louis XIII. »" } },
  colbert: { raison: "Larousse : aucune étape couverte ; date de naissance, drapiers, canal du Midi, Saint-Gobain, 1685 absents." },
  moliere: { raison: "Larousse : aucune étape couverte ; baptême du 15 janvier, Pézenas, Louvre, Lully hors Bourgeois gentilhomme absents." },
  "louis-xiv": { raison: "Larousse : 1 étape sur 5 ; « roi à cinq ans » (fiche : quatre ans), Flandre et édit de Fontainebleau absents.",
    couvertes: { 5: "« (Saint-Germain-en-Laye 1638-Versailles 1715) » ; « qui survient après une courte maladie le 1er septembre 1715 » ; « Louis XIV est roi depuis soixante-douze ans » ; « à l'exception d'un arrière-petit-fils de cinq ans, le duc d'Anjou (futur Louis XV) »" } },
  voltaire: { raison: "Larousse : aucune étape couverte ; affaire Calas non détaillée, transfert de 1791 non attribué à la Révolution, sortie de la Bastille en 1718 absente." },
  lafayette: { raison: "Larousse : aucune étape couverte ; Chavaniac, Brandywine, 11 juillet 1789, terre d'Amérique absents ; cocarde « remise » au roi." },
  robespierre: { raison: "Larousse : aucune étape couverte en entier ; « grand-père maternel », fête de l'Être suprême « réglée par David », arrestation et non mise en accusation." },
  "olympe-de-gouges": { raison: "Larousse : notice brève ; Déclaration datée de 1792 (fiche : septembre 1791)." },
  josephine: { raison: "Larousse : notice brève ; aucune date précise, prison des Carmes et roseraie absentes." },
  napoleon: { raison: "Larousse : 1 étape sur 5 ; « sacré par le pape Pie VII » (fiche : « il se sacre »), préfets et date de naissance absents.",
    couvertes: { 5: "« Parvenu à s'échapper, il rentre en France (les Cent-Jours) » ; « battu à Waterloo (18 juin 1815) » ; « Interné à Sainte-Hélène, il y meurt le 5 mai 1821. » ; « Ses cendres ont été ramenées en France en 1840 et déposées aux Invalides. »" } },
  "victor-hugo": { raison: "Larousse : 1 étape sur 5 ; Notre-Dame de Paris datée « (1831-1832) », « élu député après 1848 », 26 février et septembre 1870 absents.",
    couvertes: { 4: "« organise en vain la résistance au coup d'État du 2 décembre 1851 » « et s'enfuit à Bruxelles » ; « en août 1852, se transporte à Jersey » ; « Expulsé à Guernesey en 1855 » ; section « En exil » : « les Châtiments (1853) », « les Contemplations (1856) », « les Misérables, 1862 »" } },
  "napoleon-iii": { raison: "Larousse : 1 étape sur 5 ; « neveu », « trois quarts des voix », traité de 1860 et date du 4 septembre non écrits.",
    couvertes: { 2: "« en 1836, il tente en vain de soulever la garnison de Strasbourg » ; « En 1840, Louis Napoléon met à profit… pour tenter un second coup de force contre Louis-Philippe, à Boulogne cette fois » ; « Condamné à la détention perpétuelle, il est enfermé au fort de Ham » ; « En 1846, il s'évade en prenant le déguisement d'un maçon »" } },
  pasteur: { raison: "Larousse : aucune étape couverte ; Pouilly-le-Fort daté de « juin 1882 » (fiche : 1881), « ballons », pasteurisation du lait absente. Site de l'Institut Pasteur en erreur." },
  "jules-ferry": { raison: "Larousse : notice brève ; lois de 1881-1882, Tunisie, Tonkin, discours de 1885 absents." },
  "marie-curie": { raison: "Larousse : notice brève ; site du prix Nobel en erreur." },
  "de-gaulle": { raison: "Larousse et Élysée : aucune étape couverte en entier ; Douaumont, « trois fois », 8 janvier 1959, « entre dans Paris » le 25 août absents." },
  "jean-moulin": { raison: "Larousse et musée de la Libération : aucune étape couverte ; Aveyron, nuit du 1er au 2 janvier, partis et syndicats, « cendres présumées » absents ; « Romanin » = galerie, pas pseudonyme (Larousse)." },
  "josephine-baker": { raison: "Larousse et ministère de la Culture : aucune étape couverte en entier ; nom de naissance, 1937, sous-lieutenant, 28 août 1963, 12 avril 1975 absents." },
  mitterrand: { raison: "Larousse et Élysée : aucune étape couverte ; « dix fois ministre » (fiche : onze), loi du 9 octobre 1981, Badinter absents." },
};

// Divergences (source académique ≠ fiche) : pour AUDIT.md, à trancher en V3.3.
export const divergences = [
  ["cro-magnon", "Larousse rattache Cro-Magnon à l'aurignacien ; la fiche dit culture gravettienne (datation d'un coquillage)."],
  ["vercingetorix", "Larousse : né « vers 72 » av. J.-C. (fiche : vers 82) ; Gergovie « en juin 52 » (fiche : printemps) ; captif « deux ans » à la suite de l'armée de César puis au cachot (fiche : six ans à Rome)."],
  ["clovis", "Larousse : né « vers 465 » (fiche : vers 466) ; partage « selon la coutume germanique » (fiche : franque)."],
  ["alienor", "Larousse : prisonnière « durant seize ans » (fiche : une quinzaine d'années) ; morte « le 31 mars 1204 » (fiche : 1er avril)."],
  ["philippe-auguste", "Larousse : né à « Paris 1165 » (fiche : Gonesse)."],
  ["saint-louis", "Larousse : traité de Paris « 28 mai 1258, ratifié en décembre 1259 » (fiche : 1259) ; mort de la « peste » (fiche : maladie ; incertitudes : dysenterie ou typhus)."],
  ["jeanne-darc", "Larousse : « n'avoir jamais exercé officiellement le commandement », commandement « confié au duc d'Alençon » (résumé : le roi « lui confie une armée ») ; capturée et livrée à Jean de Luxembourg."],
  ["francois-ier", "Larousse : Villers-Cotterêts impose le français dans les « actes officiels » (fiche : actes de justice)."],
  ["jacques-cartier", "Larousse : remède « tisane de feuilles de cèdre blanc » des « Amérindiens » (fiche : annedda, Iroquoiens) ; « pyrites et des micas » (fiche : pyrite et quartz)."],
  ["richelieu", "Larousse : évêque de Luçon « de 1608 à 1623 » (fiche : 1607) ; journée des Dupes « 10 novembre 1630 » (fiche : 11 novembre)."],
  ["louis-xiv", "Larousse : « devient roi à cinq ans » (fiche : à quatre ans ; déjà signalé en V3.1)."],
  ["olympe-de-gouges", "Larousse : Déclaration datée de 1792 (fiche : septembre 1791) ; naissance « 1748 ou 1755 »."],
  ["robespierre", "Larousse : élevé « par son grand-père maternel » (fiche : ses grands-parents) ; « très tôt orphelin (en fait, le père a abandonné les siens) »."],
  ["napoleon", "Larousse : « sacré par le pape Pie VII à Notre-Dame » (fiche : « il se sacre empereur »)."],
  ["victor-hugo", "Larousse : Notre-Dame de Paris datée « (1831-1832) » et « (1832) » (fiche : 1831) ; « élu député après 1848 »."],
  ["pasteur", "Larousse : Pouilly-le-Fort en « juin 1882 » (fiche : 1881) ; « suppléant de chimie » à Strasbourg (fiche : professeur)."],
  ["jean-moulin", "Larousse : « Romanin » est la galerie dont il confie la gestion à Colette Pons (fiche : son nom de dessinateur) ; parachuté « le 1er janvier 1942 » (fiche : nuit du 1er au 2)."],
  ["mitterrand", "Larousse : « Nommé dix fois ministre » (fiche : onze fois)."],
];

// Lieux de mémoire : reportés (lot V3.1b-suite), faute de pouvoir les analyser dans cette PR.
export const lieux = { statut: "traité", raison: "Analysés au lot V3.1b-suite : voir la section Lieux de mémoire, « Bilan du lot V3.1b-suite », et `tools/sources/lieux-v31b-suite.mjs`." };

// V3.1b-suite (B) : re-vérification des 18 divergences sur des sources indépendantes de Larousse,
// méthode fixée par Tim : corriger seulement si 2 sources indépendantes confirment Larousse ;
// sinon garder la fiche (« maintenue » : fiche confirmée, ou Larousse seule à diverger) ou
// documenter la divergence (« non tranchée » : sources partagées). Aucune fiche corrigée.
export const verdictsDivergences = {
  "cro-magnon": ["maintenue", "Wikipédia (gravettien, 27 680 ± 270 ans BP pour Cro-Magnon 1) s'appuie en note sur D. Henry-Gambier, Bulletins et Mémoires de la Société d'Anthropologie de Paris, 2002 ; Larousse seule dit « aurignacien ». Article de 2002 non lu (OpenEdition refuse la lecture automatique)."],
  vercingetorix: ["non tranchée", "Naissance : « vers 72 » pour Larousse et Universalis (« VERCINGÉTORIX (env. 72-46 av. J.-C.) », « Né vers ~ 72 ») ; « vers 82 » pour Wikipédia (date « retenue par convention », naissance « autour de -80 » d'après Goudineau) et World History Encyclopedia (« 82-46 av. J.-C. »). Date estimée, déjà signalée sur la fiche. Gergovie au printemps : Universalis (« au printemps de 52 avant J.-C. ») confirme la fiche. Six ans de captivité : Larousse seule diverge."],
  clovis: ["maintenue", "Universalis : « CLOVIS Ier (466 env.-511) » ; Wikipédia : « né vers 466 ». « Coutume germanique » (Larousse) et « coutume franque » (fiche) ne se contredisent pas : les Francs sont un peuple germanique."],
  alienor: ["non tranchée", "Wikipédia elle-même donne « le 31 mars ou le 1er avril 1204 » : les deux dates sont citables (avis de Tim). « Seize ans » (Larousse) et « une quinzaine d'années » (fiche) : Larousse seule."],
  "philippe-auguste": ["maintenue", "Larousse seule donne « Paris 1165 » ; Universalis ne donne pas le lieu. Fiche gardée (règle : une seule source divergente)."],
  "saint-louis": ["maintenue", "Traité de Paris : Larousse donne « 28 mai 1258, ratifié en décembre 1259 », compatible avec « traité de Paris (1259) ». « Peste » (Larousse) ne contredit pas « maladie » ; la fiche signale déjà l'incertitude (dysenterie ou typhus)."],
  "jeanne-darc": ["maintenue", "Le rôle militaire exact est déjà signalé comme discuté sur la fiche. Capture : Jean de Luxembourg, du camp bourguignon, la livre ensuite aux Anglais, ce que dit la fiche."],
  "francois-ier": ["maintenue", "La notice Larousse « ordonnance de Villers-Cotterêts » (citée en V3.1) dit « français imposé dans les actes judiciaires », comme la fiche ; la notice François Ier dit « actes officiels »."],
  "jacques-cartier": ["maintenue", "Dictionnaire biographique du Canada (Marcel Trudel), biographi.ca : « the gold ore was nothing but iron pyrites, and the diamonds were quartz » ; « an infusion made from annedda (white cedar) ». Le « cèdre blanc » de Larousse est l'annedda de la fiche. Le mica de Larousse : Larousse seule."],
  richelieu: ["maintenue", "Larousse seule (Luçon « de 1608 à 1623 », Dupes « 10 novembre 1630 ») ; Universalis refuse la lecture automatique (robots). À revoir en V3.3 avec une seconde source."],
  "louis-xiv": ["maintenue", "Décision de Tim (V3.1) ; Larousse elle-même donne la naissance (5 septembre 1638) et le début du règne (14 mai 1643), soit quatre ans."],
  "olympe-de-gouges": ["maintenue", "Assemblée nationale (plaquette Olympe de Gouges) : « 14 septembre 1791 : publication de sa brochure « Les Droits de la femme » » ; « 7 mai 1748 : naissance de Marie Gouze à Montauban » ; Wikipédia concorde. Larousse (1792 ; 1748 ou 1755) seule."],
  robespierre: ["maintenue", "Larousse seule (« par son grand-père maternel »)."],
  napoleon: ["non tranchée", "Larousse : « sacré par le pape Pie VII à Notre-Dame » ; Fondation Napoléon : le couple « est conduit devant l'autel pour recevoir les onctions » puis Napoléon « se saisit de la couronne […] et la pose sur sa tête ». La formule de la fiche « il se sacre empereur » mêle sacre (onction par le pape) et couronnement : reformulation à étudier en V3.3."],
  "victor-hugo": ["maintenue", "Universalis : « À la mi-mars 1831, lorsque paraît […] Notre-Dame de Paris, 1482 » ; Wikipédia concorde. Larousse (« 1831-1832 ») seule."],
  pasteur: ["maintenue", "Universalis : « l'expérience publique de vaccination anticharbonneuse menée en 1881 par Pasteur à Pouilly-le-Fort » (moutons) ; Yale Journal of Biology and Medicine, « Summary report of the experiments conducted at Pouilly-le-Fort […] 1881 ». Larousse (1882) seule."],
  "jean-moulin": ["maintenue", "J.-L. Panicacci, « La Galerie Romanin », Études héraultaises, 2001 : « des œuvres signées Romanin » (le pseudonyme et la galerie existent tous deux) ; Wikipédia concorde. Parachutage : Larousse seule (« le 1er janvier »)."],
  mitterrand: ["non tranchée", "Wikipédia : « onze fois ministre sous la IVe République » ; Larousse : « Nommé dix fois ministre » ; Universalis : « Plusieurs fois ministre » ; Élysée : liste partielle. Aucune seconde source ne départage."],
};
