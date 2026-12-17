// Lot V7-quater : les 31 lieux de mémoire du lot 4 entrent dans la frise.
// Lu par tools/build-frise.mjs (événement « li-<id> », comme les 3 lieux des lots V5).
//
// Règle de date (demande de Tim) : début de construction pour un bâtiment, période
// d'occupation pour un site, inauguration pour un lieu contemporain. Aucune date nouvelle :
// chaque date vient de la fiche Lieu (ligne de dates, champ Construction avec ses
// précisions et divergences, ou récit), sans rien changer à la fiche.
//
// Format : [id du lieu, date de tri, date affichée, d'où vient la date, cas ambigu (facultatif)]
// Date de tri : comme tools/frise/selection.mjs (« ~ » = environ, « = » = période).
export const lieuxFrise = [
  ["lascaux", "~-19000", "Il y a environ 21 000 ans", "Construction : « Ornée il y a environ 21 000 ans »",
    "Il y a 21 000 ans correspond à environ 19 000 av. J.-C. : la frise convertit les dates « il y a » comme pour Chauvet, Cosquer et la carte Lascaux de l'Accueil (« il y a environ 17 000 ans » → -15 000). La fiche donne 17 000 à 21 000 ans : la date la plus ancienne (début de l'occupation ornée) est retenue."],
  ["carnac", "~-4500", "Vers 4500 av. J.-C.", "Construction : « Érigés au Néolithique, vers 4500 av. J.-C. »"],
  ["pont-du-gard", "~40", "Ier siècle apr. J.-C.", "Construction : « Ier siècle apr. J.-C. » ; précision Wikipédia : entre 40 et 50",
    "La fiche ne donne qu'un siècle ; l'année de tri 40 vient de la précision (Wikipédia : entre 40 et 50 apr. J.-C.)."],
  ["arenes-nimes", "~90", "Fin du Ier siècle apr. J.-C.", "Construction : « Fin du Ier siècle apr. J.-C. » ; précision Wikipédia : début des travaux vers 90"],
  ["fourviere", "~-15", "Sous Auguste (début de l'Empire)", "Construction : « Sous Auguste (début de l'Empire) » ; divergence : Office du tourisme de Lyon, construit en 15 av. J.-C.",
    "Wikipédia dit seulement « peut-être sous Auguste » ; l'année de tri -15 vient de l'Office du tourisme de Lyon. La date affichée reste celle de la fiche."],
  ["alesia", "-52", "52 av. J.-C.", "Ligne de dates : « Siège de 52 av. J.-C. »",
    "Site occupé au Ier siècle av. J.-C. : la frise retient le siège de 52 av. J.-C., comme demandé. L'événement « Siège d'Alésia » (Accueil) est à la même date."],
  ["vezelay", "1120", "1120 – vers 1150", "Construction : « 1120 – vers 1150 (nef et avant-nef romanes) »",
    "La ligne de dates de la fiche commence au IXe siècle (premier monastère) ; la basilique actuelle date de 1120."],
  ["cluny", "910", "Fondée en 909 ou 910", "Ligne de dates : « Fondée en 910 » ; précision : « abbaye fondée en 909 ou 910 »",
    "Tim proposait 909 ; la ligne de dates de la fiche dit 910 et le champ Construction « 909 ou 910 ». Tri en 910, les deux années affichées."],
  ["chartres", "1194", "1194 – vers 1225", "Construction : « 1194 – vers 1225 (gros œuvre), consacrée en 1260 »"],
  ["carcassonne", "=201", "IIIe siècle (premiers remparts)", "Divergence : Wikipédia, premiers remparts à partir du IIIe siècle ; Mérimée : Ve, XIe et XIIe siècles",
    "Le IIIe siècle place l'événement dans le bloc Antiquité (la fiche est classée Moyen Âge). La date de 1130 citée dans la demande n'est pas dans la fiche : non retenue."],
  ["mont-saint-michel", "966", "966 (abbaye bénédictine)", "Construction : « abbaye bénédictine depuis 966 »",
    "La ligne de dates de la fiche commence au VIIIe siècle (premier sanctuaire) ; la frise retient la fondation de l'abbaye en 966, comme demandé."],
  ["saint-sernin", "~1080", "Vers 1080", "Construction : « Chantier lancé vers 1080, consacrée en 1096 »"],
  ["chateau-ducs-bretagne", "1207", "1207 (château du XIIIe siècle)", "Divergence : Wikipédia, travaux de 1207 ; ligne de dates : « XIIIe siècle, reconstruit à partir de 1466 »",
    "Le château actuel date de la reconstruction de 1466 ; la frise retient le début du premier château (1207, Wikipédia), comme demandé."],
  ["bonifacio", "830", "À partir de 830", "Construction : « À partir de 830, agrandie et modifiée ensuite »",
    "Les dates génoises (1187 selon Wikipédia, 1195 selon le CNES) restent affichées sur la fiche ; la frise retient le premier ouvrage (830)."],
  ["chambord", "1519", "1519", "Construction : « À partir de 1519 »"],
  ["chenonceau", "1513", "1513 – 1521", "Construction : « 1513 – 1521 »"],
  ["fontainebleau", "1528", "Grands travaux à partir de 1528", "Ligne de dates : « XIIe – XIXe siècle, grands travaux à partir de 1528 »",
    "La demande disait « XVIe siècle » : la fiche donne l'année (1528). Les premières traces du XIIe siècle ne sont pas retenues."],
  ["versailles", "1661", "1661 – 1710", "Ligne de dates : « 1661 – 1710 (règne de Louis XIV) »",
    "Le premier château de Louis XIII (1623 ou 1624) n'est pas retenu : la frise suit la ligne de dates de la fiche."],
  ["vaux-le-vicomte", "1656", "1656 – 1661", "Construction : « 1656 – 1661 »"],
  ["pantheon", "1764", "1764 (chantier ouvert en 1757 selon Wikipédia)", "Construction : « Première pierre en 1764 » ; divergence : Wikipédia, chantier ouvert en 1757",
    "Deux dates de début : 1757 (ouverture du chantier, Wikipédia) et 1764 (première pierre, Fondation Napoléon). Tri en 1764, valeur du champ Construction ; les deux années sont affichées. L'une ou l'autre place l'événement dans le bloc Ancien Régime."],
  ["arc-de-triomphe", "1806-08-15", "1806 – 1836", "Construction : « 1806 – 1836 » ; précision Fondation Napoléon : première pierre le 15 août 1806"],
  ["tour-eiffel", "1887-01-28", "1887 – 1889", "Construction : « 1887 – 1889 » ; précision Larousse : fondations commencées le 28 janvier 1887",
    "L'événement « La tour Eiffel » (Régions, 1889) reste à part : il date l'achèvement."],
  ["opera-garnier", "1862-05-05", "1862 – 1875", "Construction : « 1862 – 1875 » ; précision Wikipédia : première pierre le 5 mai 1862"],
  ["sacre-coeur", "1875", "1875 – 1923", "Ligne de dates : « 1875 – 1923, consacrée en 1919 » ; divergence : Mérimée, 1874 – 1919"],
  ["familistere-guise", "1859", "1859 – 1884", "Ligne de dates : « 1859 – 1884 » ; récit : « À partir de 1859, Godin fait construire » ; divergence : 1858 (Wikipédia), 1849 (Mérimée)",
    "Tim proposait 1858 ; la ligne de dates et le récit de la fiche disent 1859. Pour ne pas contredire la fiche, la frise retient 1859 ; 1858 et 1849 restent affichées en divergence sur la fiche."],
  ["verdun", "1967-09-17", "17 septembre 1967", "Construction : « Inauguré le 17 septembre 1967, rouvert le 21 février 2016 »"],
  ["memorial-shoah", "1956-10-30", "30 octobre 1956 (Mémorial de la Shoah en 2005)", "Ligne de dates : « 30 octobre 1956, devenu Mémorial de la Shoah en 2005 »",
    "Deux dates : 1956 (Mémorial du martyr juif inconnu) et 2005 (Mémorial de la Shoah). La frise retient 1956, création du lieu, comme la ligne de dates de la fiche ; 2005 est affiché."],
  ["debarquement", "1944-06-06", "6 juin 1944", "Ligne de dates : « 6 juin 1944 »",
    "L'événement « Débarquement de Normandie » (Accueil) est à la même date."],
  ["centre-pompidou", "1977-01-31", "31 janvier 1977", "Construction : « Inauguré le 31 janvier 1977 »"],
  ["mucem", "2013-06", "Juin 2013", "Construction : « Inauguré en juin 2013 » ; divergence : 7 juin (Wikipédia) ou 4 juin (Élysée)",
    "Le jour diverge (7 juin selon Wikipédia, discours du 4 juin selon l'Élysée) : la frise affiche le mois, comme la fiche."],
  ["memorial-acte", "2015-05-10", "10 mai 2015", "Construction : « Inauguré le 10 mai 2015 »"],
];
