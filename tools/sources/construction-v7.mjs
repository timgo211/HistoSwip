// Lot V7 (16/12/2026) : dates de construction, d'occupation ou d'inauguration des 34 Lieux de mémoire.
// Demande de Tim : pour chaque lieu, une ligne visible dans l'en-tête de la fiche, appuyée sur
// 2 sources indépendantes ; si les sources divergent, les deux valeurs sont affichées.
//
// Catégories :
//  - batiment     → « Construction » (bâtiment ou édifice) ;
//  - site         → « Période » (site naturel ou archéologique : pas de date de construction) ;
//  - contemporain → « Inauguration » (lieu de mémoire ou musée contemporain).
//
// Champs : `valeur` = ce que les 2 sources disent toutes les deux (affiché en premier) ;
// `precision` = détail donné par une seule des sources, attribué à cette source ;
// `divergence` = ce sur quoi les sources ne s'accordent pas, chaque valeur avec sa source.
// `sources` : 2 sources au moins ; "wp" = l'article Wikipédia (fr) de la fiche (wiki.json).
// `passage` : ce que dit la page (citation courte ou paraphrase fidèle), lu le 16/12/2026
// (Wikipédia par l'API MediaWiki, les autres pages par WebFetch).
// Aucun texte existant des fiches n'est modifié : ce champ s'ajoute à l'en-tête.
// `node tools/build-lieux.mjs` applique ce fichier et refuse un lieu sans entrée ou une
// entrée à moins de 2 sources.

const S = (label, url, passage) => ({ label, url, passage });
const WP = (passage) => ({ wp: true, passage });
const POP = (id, titre, passage) => S(`Notice Mérimée ${id}, « ${titre} », POP, ministère de la Culture`, `https://pop.culture.gouv.fr/notice/merimee/${id}`, passage);
const LAROUSSE = (titre, url, passage) => S(`« ${titre} », Encyclopédie Larousse`, url, passage);
const UNIV = (titre, url, passage) => S(`« ${titre} », Encyclopædia Universalis (accès libre)`, url, passage);

export const LIBELLES = { batiment: "Construction", site: "Période", contemporain: "Inauguration" };

export default {
  // ---------- Sites naturels ou archéologiques ----------
  lascaux: {
    categorie: "site",
    valeur: "Ornée il y a environ 21 000 ans (Paléolithique supérieur)",
    divergence: "Wikipédia : Magdalénien ancien, vers 21 000 ans ; ministère de la Culture : entre 21 500 et 21 000 ans (programme LAsCO), après une première estimation d'environ 23 000 ans",
    sources: [
      WP("« La plupart des préhistoriens les attribuent néanmoins à la période du Magdalénien ancien, autour de 21 000 ans cal AP. »"),
      S("« Dating the figures of Lascaux », ministère de la Culture (archeologie.culture.gouv.fr)", "https://archeologie.culture.gouv.fr/lascaux/en/dating-figures-lascaux", "« The Lascaux cave dates from 23,000 years ago » ; programme LAsCO : « somewhere between 21,500 and 21,000 years before present »."),
    ],
  },
  carnac: {
    categorie: "site",
    valeur: "Érigés au Néolithique, vers 4500 av. J.-C.",
    precision: "le ministère de la Culture situe l'ensemble des mégalithes du Morbihan entre 6 800 et 4 300 ans avant le présent",
    sources: [
      WP("« ces alignements mégalithiques, érigés vers 4500 ans avant J.C » ; « au Néolithique »."),
      S("« 6,500 years ago : the megaliths of Morbihan », ministère de la Culture (archeologie.culture.gouv.fr)", "https://archeologie.culture.gouv.fr/en/megalithes-morbihan", "Période : « Neolithic » ; monuments de pierre et de terre élevés sur plus de 2 000 ans, entre 6 800 et 4 300 ans avant le présent (paraphrase)."),
    ],
  },
  alesia: {
    categorie: "site",
    valeur: "Oppidum gaulois à la fin de l'âge du fer (Ier siècle av. J.-C.), puis ville gallo-romaine",
    precision: "la DRAC Bourgogne date l'occupation stable de l'oppidum du début du Ier siècle av. J.-C. et suit la ville romaine jusqu'au IIIe siècle",
    sources: [
      UNIV("Alésia", "https://www.universalis.fr/encyclopedie/alesia/", "« les fouilles les plus récentes (1991-1997) y ont révélé d'incontestables niveaux celtiques de la phase finale de La Tène »."),
      S("« Sanctuaire d'Apollon Moritasgus et autres lieux de culte à Alésia », Archéologie en Bourgogne n° 27, DRAC Bourgogne (PDF, 2012)", "https://www.culture.gouv.fr/fr/content/download/333620/pdf_file/Brochure%20arch%C3%A9ologie%20DRAC%20BFC_Alesia%20n%C2%B027pdf.pdf", "« d'abord place forte, oppidum, du peuple gaulois des Mandubiens » ; occupation stable « aujourd'hui datée du début du Ier siècle av. J.-C. » ; puis agglomération romaine, nymphée scellé « dans les premières décennies du IIIe siècle »."),
    ],
  },
  debarquement: {
    categorie: "site",
    valeur: "Plage naturelle, lieu du débarquement du 6 juin 1944",
    sources: [
      WP("« débarque des troupes de la 1re division d'infanterie américaine dans la matinée du 6 juin 1944 à Omaha Beach »."),
      S("« The beaches of the Normandy landings », Chemins de mémoire, ministère des Armées", "https://www.cheminsdememoire.gouv.fr/en/beaches-normandy-landings", "« Omaha Beach shortly after the Allied landing of 6 June 1944 »."),
    ],
  },

  // ---------- Bâtiments et édifices ----------
  "pont-du-gard": {
    categorie: "batiment",
    valeur: "Ier siècle apr. J.-C.",
    precision: "Wikipédia : entre 40 et 50 apr. J.-C.",
    sources: [
      WP("Infobox : « Ier siècle, entre 40 et 50 ap. J.-C. » ; « L'aqueduc de Nîmes a sans doute été construit au Ier siècle de notre ère »."),
      POP("PA00103291", "Pont du Gard et aqueduc romain de Nîmes", "« Construit au 1er siècle après JC. »"),
    ],
  },
  "arenes-nimes": {
    categorie: "batiment",
    valeur: "Fin du Ier siècle apr. J.-C.",
    precision: "Wikipédia : début des travaux vers 90 apr. J.-C. ; la notice Mérimée indique seulement « Haut-Empire »",
    sources: [
      WP("« La construction de l'édifice débute vers 90 ap. J.-C. » ; infobox : « 90 à 120 ap. J.-C. »."),
      S("« Laissez-vous conter les Arènes », Ville de Nîmes, direction des affaires culturelles (PDF)", "https://www.arretetonchar.fr/wp-content/uploads/2024/10/Nimes-30-Dossier-Laissez-vous-conter-les-Arenes.pdf", "L'amphithéâtre est construit à la fin du Ier siècle de notre ère, peu après le Colisée (paraphrase)."),
      POP("PA00103091", "Amphithéâtre ou Arènes", "Siècle de campagne principale de construction : « Haut-Empire »."),
    ],
  },
  fourviere: {
    categorie: "batiment",
    valeur: "Sous Auguste (début de l'Empire), agrandi au début du IIe siècle",
    divergence: "Wikipédia : construit « peut-être sous Auguste », agrandi « à la fin du Ier siècle ou au début du IIe siècle » ; Office du tourisme de Lyon : construit en 15 av. J.-C., agrandi en 120 sous Hadrien",
    sources: [
      WP("« Construit au début de l'Empire, peut-être sous Auguste, il est agrandi à la fin du Ier siècle ou au début du IIe siècle »."),
      S("« Lugdunum, théâtres romains de Lyon », Office du tourisme de Lyon (visiterlyon.com)", "https://www.visiterlyon.com/decouvrir/sites-et-monuments/antique/lugdunum-theatres-romains-de-lyon", "Grand théâtre « construit par Auguste en 15 avant J-C » ; « Il fut agrandi sous Hadrien à 10 700 places en 120 »."),
    ],
  },
  vezelay: {
    categorie: "batiment",
    valeur: "1120 – vers 1150 (nef et avant-nef romanes), chœur gothique plus tardif",
    divergence: "chœur gothique : 1185 – 1190 selon Wikipédia, XIIIe siècle selon Universalis",
    sources: [
      WP("Infobox : début de construction « 1120 », fin « 1150 » ; chœur et transept « 1185 » – « 1190 »."),
      UNIV("Vézelay", "https://www.universalis.fr/encyclopedie/vezelay/", "Nef carolingienne détruite par l'incendie de 1120, « remplacée par la nef actuelle achevée vers 1140 » ; « l'avant-nef était terminée vers 1150 » ; chœur « remplacé au xiiie siècle par un chœur gothique »."),
      POP("PA00113932", "Église de la Madeleine", "Siècle de campagne principale de construction : « 12e siècle »."),
    ],
  },
  cluny: {
    categorie: "batiment",
    valeur: "Grande église (Cluny III) : 1088 – 1130",
    precision: "abbaye fondée en 909 ou 910",
    sources: [
      WP("« En 1088 a lieu la pose symbolique d'une première pierre. » ; « La nef est fermée et consacrée en 1130 » ; fondation « 909 ou 910 »."),
      UNIV("Abbayes de Cluny (repères chronologiques)", "https://www.universalis.fr/encyclopedie/abbayes-de-cluny-reperes-chronologiques/", "1088 : « Fondation de Cluny III » ; consécration de Cluny III datée de 1130 ; fondation de l'abbaye en 909-910."),
    ],
  },
  chartres: {
    categorie: "batiment",
    valeur: "1194 – vers 1225 (gros œuvre), consacrée en 1260",
    sources: [
      WP("« Tout le gros œuvre, hormis les porches, les voûtes et les pignons du transept, est achevé en une trentaine d'années (1194-1225). » ; « la consécration solennelle a lieu le 24 octobre 1260 »."),
      LAROUSSE("cathédrale Notre-Dame de Chartres", "https://www.larousse.fr/encyclopedie/divers/cath%C3%A9drale_Notre-Dame_de_Chartres/181638", "Reconstruction « entre 1194 et 1225 », après l'incendie « survenu le 10 juin 1194 » ; « la dédicace de la cathédrale, qui fut faite par le roi Saint Louis en 1260 »."),
    ],
  },
  carcassonne: {
    categorie: "batiment",
    valeur: "Enceintes de l'Antiquité tardive au Moyen Âge, restaurées au XIXe siècle",
    divergence: "Wikipédia : premiers remparts à partir du IIIe siècle, seconde enceinte sous Louis IX (XIIIe siècle) ; notice Mérimée : campagnes principales aux Ve, XIe et XIIe siècles",
    sources: [
      WP("« À partir du IIIe siècle, la ville se retranche derrière une première série de remparts. » ; « Louis IX ordonne la construction de la deuxième enceinte » ; restauration par Viollet-le-Duc."),
      POP("PA00102588", "Cité de Carcassonne", "Campagnes principales de construction : 5e, 11e et 12e siècles ; « très restaurée au 19e siècle par Viollet-le-Duc »."),
    ],
  },
  "mont-saint-michel": {
    categorie: "batiment",
    valeur: "XIe – XVIe siècle (abbaye bénédictine depuis 966)",
    precision: "Larousse : la Merveille est bâtie de 1203 à 1228, le chœur reconstruit de 1446 à 1521",
    sources: [
      WP("« C'est ainsi que s'y établirent en 966 des bénédictins » ; Hildebert II (1017-1023) « commence la reconstruction de l'église romane »."),
      LAROUSSE("Le Mont-Saint-Michel (50116)", "https://www.larousse.fr/encyclopedie/ville/Le_Mont-Saint-Michel_50116/133946", "« à partir de 966, à des moines » ; la Merveille, « bâtiment de granite construit de 1203 à 1228 » ; « reconstruction du chœur (écroulé en 1421) » de 1446 à 1521."),
      POP("PA00110460", "Abbaye et dépendances", "« Abbaye bénédictine de style gothique dédiée à l'archange Saint-Michel construite du 11e au 16e siècle. »"),
    ],
  },
  "saint-sernin": {
    categorie: "batiment",
    valeur: "Chantier lancé vers 1080, consacrée en 1096",
    divergence: "fin des travaux : fin du XIIIe siècle selon Wikipédia ; la notice Mérimée retient les XIe et XIIe siècles (et des travaux au XIXe siècle)",
    sources: [
      WP("Infobox : début « fin du XIe siècle », fin « fin du XIIIe siècle » ; « un apogée dans les années 1080-1125, lorsque le chantier est lancé » ; consécration par Urbain II le 24 mai 1096."),
      POP("PA00094524", "Église Saint-Sernin", "Campagnes principales : « 11e siècle ; 12e siècle ; 19e siècle » ; année : « 1096 » ; « consacrée en 1096 »."),
    ],
  },
  "chateau-ducs-bretagne": {
    categorie: "batiment",
    valeur: "Reconstruit aux XVe et XVIe siècles sur un château du XIIIe siècle",
    divergence: "Wikipédia : du XIIIe siècle (travaux de 1207) au XVIIIe siècle ; notice Mérimée : campagnes principales aux XVe et XVIe siècles",
    sources: [
      WP("Infobox : début « XIIIe siècle », fin « XVIIIe siècle » ; « Fondé par Guy de Thouars au XIIIe siècle » ; travaux « effectués en 1207 »."),
      POP("PA00108657", "Château des ducs de Bretagne", "Siècles de campagne principale de construction : « 15e siècle ; 16e siècle »."),
    ],
  },
  bonifacio: {
    categorie: "batiment",
    valeur: "À partir de 830, agrandie et modifiée ensuite",
    precision: "Wikipédia : fortifications pisanes puis génoises à partir de la fin du XIIe siècle",
    sources: [
      S("« Citadelle de Bonifacio », Wikipédia (fr)", "https://fr.wikipedia.org/wiki/Citadelle_de_Bonifacio", "Le comte Bonifacio « fait construire au nom du pape, en 830, un castrum à l'extrémité du plateau » ; « Bonifacio est le premier préside réalisé par les Génois en Corse, à la fin du XIIe siècle »."),
      S("« Bonifacio Citadel », Chemins de mémoire, ministère des Armées", "https://www.cheminsdememoire.gouv.fr/en/node/2975", "« Lord Boniface ordered the building of a fortress in 830 » ; « later modified and enlarged »."),
    ],
  },
  chambord: {
    categorie: "batiment",
    valeur: "À partir de 1519, achevé sous Louis XIV",
    divergence: "fin du grand chantier : 1547 (mort de François Ier) selon Wikipédia ; sous Henri II selon Universalis",
    sources: [
      WP("« Chambord a été considérablement modifié au cours des 28 années de sa construction (1519-1547) »."),
      UNIV("Chambord", "https://www.universalis.fr/encyclopedie/chambord/", "« créé par François Ier en 1519 » ; « La construction se prolongea jusqu'à la mort du roi pour ne prendre fin que sous Henri II »."),
      S("« Château de Chambord », notice des lieux emblématiques, ministère de l'Europe et des Affaires étrangères (PDF)", "https://www.diplomatie.gouv.fr/files/files/le-ministere/lieux-emblematiques/9_notice_chambord_chateau_complete.pdf", "« construit à partir de 1519 sur ordre du roi François Ier » ; Louis XIV confie à Jules Hardouin-Mansart « le soin d'achever le projet royal »."),
    ],
  },
  chenonceau: {
    categorie: "batiment",
    valeur: "1513 – 1521",
    precision: "Wikipédia : pont sur le Cher construit de 1556 à 1559",
    sources: [
      WP("« Il est édifié par Katherine Briçonnet de 1513 à 1521 » ; pont « de 1556 à 1559 »."),
      POP("PA00097654", "Domaine de Chenonceau", "Années de construction : « 1513 ; 1521 ; 1560 »."),
    ],
  },
  fontainebleau: {
    categorie: "batiment",
    valeur: "Surtout au XVIe siècle, remanié jusqu'au XIXe siècle",
    divergence: "Wikipédia : du XIIe au XIXe siècle (premières traces au XIIe siècle) ; notice Mérimée : campagne principale au XVIe siècle, secondaires aux XVIIIe et XIXe siècles",
    sources: [
      WP("Infobox : début « XIIe siècle », fin « XIXe siècle » ; « Les premières traces d'un château à Fontainebleau remontent au XIIe siècle »."),
      POP("PA00086975", "Domaine de Fontainebleau", "Campagne principale : « 16e siècle » ; campagnes secondaires : « 18e siècle ; 19e siècle »."),
    ],
  },
  versailles: {
    categorie: "batiment",
    valeur: "XVIIe siècle – 1710 (chapelle royale)",
    divergence: "premier château de Louis XIII : 1623 selon Wikipédia, 1624 – 1634 selon Larousse",
    sources: [
      WP("« En 1623, Louis XIII […] décide de faire construire un modeste pavillon de chasse » ; quatrième campagne (1699-1710) : chapelle « achevée par Robert de Cotte en 1710 »."),
      LAROUSSE("château de Versailles", "https://www.larousse.fr/encyclopedie/divers/Versailles/148666", "« le petit château de chasse que Louis XIII avait fait construire de 1624 à 1634 » ; chapelle « Commencée en 1699 sur les plans de Mansart, achevée en 1710 par R. de Cotte »."),
      POP("PA00087673", "Domaine national de Versailles", "Siècles de campagne principale de construction : « 17e siècle ; 18e siècle »."),
    ],
  },
  "vaux-le-vicomte": {
    categorie: "batiment",
    valeur: "1656 – 1661",
    precision: "Universalis : château bâti de 1656 à 1660, décors jusqu'en 1661",
    sources: [
      WP("Infobox : début de construction « 1656 », fin « 1661 »."),
      UNIV("Château de Vaux-le-Vicomte (repères chronologiques)", "https://www.universalis.fr/encyclopedie/vaux-le-vicomte-reperes-chronologiques/", "Construction du château sous la direction de Le Vau de 1656 à 1660 ; décoration par Le Brun de 1658 à 1661."),
      POP("PA00087074", "Château de Vaux-le-Vicomte", "« 3e quart 17e siècle » ; « Château construit par Louis Le Vau pour Nicolas Fouquet »."),
    ],
  },
  pantheon: {
    categorie: "batiment",
    valeur: "Première pierre en 1764, achevé vers 1790",
    divergence: "Wikipédia : chantier ouvert en 1757, achevé en 1790 ; Fondation Napoléon : édifié de 1764 à 1789",
    sources: [
      WP("« Le chantier commence en 1757 » ; « le 6 septembre 1764, Louis XV vint poser la première pierre » ; « L'édifice n'est achevé qu'en 1790 »."),
      S("« Panthéon, Paris », Fondation Napoléon (napoleon.org)", "https://www.napoleon.org/magazine/lieux/pantheon-paris", "« l'église Sainte-Geneviève fut édifiée par Soufflot puis par Rondelet de 1764 à 1789 »."),
    ],
  },
  "arc-de-triomphe": {
    categorie: "batiment",
    valeur: "1806 – 1836",
    precision: "Fondation Napoléon : première pierre le 15 août 1806, inauguration le 29 juillet 1836",
    sources: [
      WP("Infobox : « 1806-1836 » ; ouverture le 29 juillet 1836."),
      POP("PA00088804", "Arc de Triomphe de l'Etoile", "Années de construction : « 1806 ; 1814 ; 1824 ; 1836 »."),
      S("« Arc de triomphe de l'Étoile, Paris », Fondation Napoléon (napoleon.org)", "https://www.napoleon.org/magazine/lieux/arc-de-triomphe-de-letoile-paris/", "Première pierre le 15 août 1806 ; travaux arrêtés en 1815, repris en 1824 ; inauguration le 29 juillet 1836 (paraphrase)."),
    ],
  },
  "tour-eiffel": {
    categorie: "batiment",
    valeur: "1887 – 1889",
    precision: "Larousse : fondations commencées le 28 janvier 1887, montage achevé le 31 mars 1889",
    sources: [
      WP("Infobox : « 1887 - 1889 (5 mois pour les fondations et 21 mois pour le montage de la partie métallique) »."),
      LAROUSSE("tour Eiffel", "https://www.larousse.fr/encyclopedie/divers/wd/117769", "« Les fondations, commencées le 28 janvier, durent 5 mois » ; « le montage […] est achevé le 31 mars 1889 »."),
      POP("PA00088801", "Tour Eiffel", "Années de construction : « 1888 ; 1889 »."),
    ],
  },
  "opera-garnier": {
    categorie: "batiment",
    valeur: "1862 – 1875",
    precision: "Wikipédia : travaux commencés dès 1861, première pierre le 5 mai 1862, inauguration le 5 janvier 1875",
    sources: [
      WP("« Le début des travaux a lieu en 1861, mais officiellement la pose de la première pierre se déroule l'année suivante, le 5 mai 1862. » ; « inauguré le 5 janvier 1875 »."),
      POP("PA00089004", "Théâtre national de l'Opéra, dit opéra Garnier", "Années de construction : « 1862 ; 1875 »."),
    ],
  },
  "sacre-coeur": {
    categorie: "batiment",
    valeur: "Fin du XIXe siècle – début du XXe siècle",
    divergence: "Wikipédia : première pierre en 1875, bâtiment achevé en 1923 ; notice Mérimée : 1874 – 1919",
    sources: [
      WP("« Le 16 juin 1875 […] pose la première pierre de la basilique » ; « le bâtiment est officiellement achevé en 1923 »."),
      POP("PA75180004", "Basilique du Sacré-Coeur, ses annexes et le square Louise-Michel", "« 4e quart 19e siècle ; 1er quart 20e siècle » ; années : « 1874 ; 1919 »."),
    ],
  },
  "familistere-guise": {
    categorie: "batiment",
    valeur: "Seconde moitié du XIXe siècle, jusqu'en 1883-1884",
    divergence: "début : 1858 selon Wikipédia, 1849 selon la notice Mérimée",
    sources: [
      WP("Bâtiments construits « à partir de 1858 et jusqu'en 1883 » ; le plus tardif « construit en 1883-1884 »."),
      POP("PA00115695", "Familistère Godin", "La plupart des bâtiments construits « entre 1849 et 1883 »."),
    ],
  },
  montluc: {
    categorie: "batiment",
    valeur: "1921",
    sources: [
      WP("« une prison militaire construite en 1921 sur les glacis du fort Montluc »."),
      POP("PA69000040", "Prison Montluc", "« Bâtiment construit comme prison militaire en 1921 »."),
    ],
  },
  "fort-delgres": {
    categorie: "batiment",
    valeur: "Milieu du XVIIe siècle – 1780",
    divergence: "premier ouvrage : 1649 selon Wikipédia, 1650 selon la notice Mérimée",
    sources: [
      WP("« En 1649, Charles Houël […] fait bâtir un donjon » ; « Entre 1763 et 1780 y furent ajoutés, les cuisines, les citernes, un souterrain »."),
      POP("PA00105850", "Fort Saint-Charles, Fort Richepance ou Fort Delgrès", "« 2e quart 17e siècle ; 4e quart 18e siècle » ; années : « 1650 ; 1780 »."),
    ],
  },
  "habitation-clement": {
    categorie: "batiment",
    valeur: "Fin du XVIIIe siècle – XIXe siècle",
    precision: "la notice Mérimée date la maison actuelle des années 1820-1840",
    sources: [
      WP("« Le noyau central de cette maison en bois fut construit à la fin du XVIIIe siècle »."),
      POP("PA00105971", "Habitation Clément ou Domaine de l'Acajou", "« 2e moitié 18e siècle ; 19e siècle » ; construction actuelle des années 1820-1840."),
    ],
  },

  // ---------- Lieux de mémoire et musées contemporains ----------
  verdun: {
    categorie: "contemporain",
    valeur: "Inauguré le 17 septembre 1967, rouvert le 21 février 2016",
    sources: [
      WP("« Le mémorial de Verdun est inauguré le 17 septembre 1967 » ; « Le 21 février 2016, il rouvre »."),
      S("« Historique du Mémorial », Mémorial de Verdun", "https://memorial-verdun.fr/en/ressources/ressources-historiques/historique-du-memorial", "« On 17 September 1967, the building was officially opened » ; « On 21 February 2016, a larger, fully renovated Memorial opened »."),
    ],
  },
  "memorial-shoah": {
    categorie: "contemporain",
    valeur: "Inauguré en janvier 2005",
    precision: "le 25 janvier 2005, date du discours d'inauguration de Jacques Chirac (Élysée)",
    sources: [
      WP("« Ce musée a ouvert ses portes en janvier 2005 » ; « En janvier 2005, l'ensemble du site avec le Mur des Noms prend le nom de Mémorial de la Shoah »."),
      S("Déclaration de M. Jacques Chirac sur le devoir de mémoire concernant la Shoah, Paris, 25 janvier 2005, Élysée", "https://www.elysee.fr/jacques-chirac/2005/01/25/declaration-de-m-jacques-chirac-president-de-la-republique-sur-le-devoir-de-memoire-concernant-la-shoah-a-paris-le-25-janvier-2005", "Discours prononcé à l'inauguration du Mémorial, le 25 janvier 2005."),
      S("« The history of the Shoah Memorial », Mémorial de la Shoah", "https://www.memorialdelashoah.org/?p=3112", "« Jacques Chirac and Simone Veil at the Shoah Memorial's inauguration in 2005 »."),
    ],
  },
  "centre-pompidou": {
    categorie: "contemporain",
    valeur: "Inauguré le 31 janvier 1977",
    sources: [
      WP("« Finalement inauguré le 31 janvier 1977 »."),
      S("Allocution de M. Valéry Giscard d'Estaing à l'inauguration du Centre Georges-Pompidou, 31 janvier 1977, Élysée", "https://www.elysee.fr/valery-giscard-d-estaing/1977/01/31/allocution-prononcee-par-m-valery-giscard-destaing-a-loccasion-de-linauguration-du-centre-national-dart-et-de-culture-georges-pompidou-lundi-31-janvier-1977", "Allocution d'inauguration, lundi 31 janvier 1977."),
    ],
  },
  mucem: {
    categorie: "contemporain",
    valeur: "Inauguré en juin 2013",
    divergence: "Wikipédia : inauguré le 7 juin 2013 ; Élysée : discours d'inauguration de François Hollande le 4 juin 2013",
    sources: [
      WP("« inauguré par le président François Hollande, le 7 juin 2013 »."),
      S("Déclaration de M. François Hollande sur l'inauguration du MuCEM, Marseille, 4 juin 2013, Élysée", "https://www.elysee.fr/francois-hollande/2013/06/04/declaration-de-m-francois-hollande-president-de-la-republique-sur-linauguration-du-musee-des-civilisations-de-leurope-et-de-la-mediterranee-et-sur-marseille-a-marseille-le-4-juin-2013", "Déclaration sur l'inauguration du MuCEM, 4 juin 2013."),
    ],
  },
  "memorial-acte": {
    categorie: "contemporain",
    valeur: "Inauguré le 10 mai 2015",
    precision: "Wikipédia : expositions ouvertes au public le 7 juillet 2015",
    sources: [
      WP("« François Hollande inaugure le Mémorial le 10 mai 2015 » ; « L'ouverture au public des expositions a lieu le 7 juillet 2015 »."),
      S("Déclaration de M. François Hollande sur le Mémorial ACTe, Pointe-à-Pitre, 10 mai 2015, Élysée", "https://www.elysee.fr/francois-hollande/2015/05/10/declaration-de-m-francois-hollande-president-de-la-republique-sur-le-memorial-acte-le-premier-centre-caribeen-dexpression-et-de-memoire-de-la-traite-et-de-lesclavage-a-pointe-a-pitre-le-10-mai-2015", "Déclaration prononcée à Pointe-à-Pitre le 10 mai 2015 pour l'inauguration du Mémorial."),
    ],
  },
};
