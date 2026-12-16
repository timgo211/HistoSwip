// Lot V7-suite, partie B (16/12/2026) : fiches courtes des bâtiments cités dans les cartes de
// l'Accueil et des Régions qui n'ont pas encore de fiche Lieux.
// Demande de Tim : nom, construction (2 sources ; si elles divergent, les deux valeurs),
// commune + département + région, époque, sources, photo (Commons), lien POP, lien vers la carte
// d'origine. Pas de récit en étapes ni d'écoute continue (seulement le nom et les dates à l'oral).
// Tim autorise à se limiter à 20 bâtiments emblématiques et à signaler les autres (V7-ter) :
// la liste des bâtiments reportés est `reportes`, plus bas.
//
// `construction` : même format que tools/sources/construction-v7.mjs (valeur commune aux
// sources, `precision` = détail d'une seule source, `divergence` = chaque valeur avec sa source).
// `passage` : ce que dit la page, lu le 16/12/2026 (Wikipédia par l'API MediaWiki, POP et les
// autres pages par WebFetch). `cartes` : cartes d'origine (liens de l'app, contrôlés par build-lieux).
// L'article Wikipédia et la photo sont dans tools/lieux/photos.mjs, wiki.json et credits.json,
// comme pour les fiches complètes. Appliqué par tools/build-lieux.mjs (tableau `courtes`).

const S = (label, url, passage) => ({ label, url, passage });
const WP = (passage) => ({ wp: true, passage });
const POP = (id, titre, passage) => S(`Notice Mérimée ${id}, « ${titre} », POP, ministère de la Culture`, `https://pop.culture.gouv.fr/notice/merimee/${id}`, passage);

export default [
  {
    id: "notre-dame-paris", nom: "Cathédrale Notre-Dame de Paris", commune: "Paris", dept: "75", epoque: "moyen-age", type: "medieval", pop: "PA00086250",
    cartes: ["accueil-emp-2"],
    construction: {
      categorie: "batiment", valeur: "1163 – XIVe siècle",
      precision: "Wikipédia : travaux de 1163 à 1345 environ, chantier peut-être ouvert dès 1161",
      sources: [
        WP("« Sa construction est lancée en 1163 sous l'impulsion de l'évêque Maurice de Sully, et s'étale sur près de deux siècles, pour se terminer au milieu du XIVe siècle vers 1345. »"),
        POP("PA00086250", "Cathédrale Notre-Dame", "Première pierre posée en 1163 ; campagnes de 1163 à 1250 ; siècles : 12e, 14e, 19e (restauration)."),
      ],
    },
  },
  {
    id: "chateau-amboise", nom: "Château royal d'Amboise", commune: "Amboise", dept: "37", epoque: "ancien-regime", type: "chateau", pop: "PA00097503",
    cartes: ["accueil-ren-2"],
    construction: {
      categorie: "batiment", valeur: "Reconstruit sous Charles VIII",
      divergence: "Wikipédia : grands travaux de 1492 à 1498 ; POP : XVIe siècle",
      sources: [
        WP("Charles VIII « y fait les premières constructions marquantes dès le début de son règne, et entreprend de profondes modifications de 1492 à 1498 »."),
        POP("PA00097503", "Château d'Amboise", "Siècle : 16e siècle ; château reconstruit à partir du règne de Charles VIII."),
      ],
    },
  },
  {
    id: "palais-papes", nom: "Palais des papes d'Avignon", commune: "Avignon", dept: "84", epoque: "moyen-age", type: "medieval", pop: "PA00081941",
    cartes: ["regions-d84-7", "regions-d84-13"],
    construction: {
      categorie: "batiment", valeur: "XIVe siècle",
      precision: "Wikipédia : palais vieux de Benoît XII, travaux lancés au printemps 1335, puis palais neuf de Clément VI",
      sources: [
        WP("« Pour diriger les travaux de son palais, au printemps 1335, il [Benoît XII] fit venir Pierre Peysson » ; le palais est « l'imbrication de deux bâtiments, le palais vieux de Benoît XII […] et le palais neuf de Clément VI »."),
        POP("PA00081941", "Palais des Papes", "Siècle : 14e siècle."),
      ],
    },
  },
  {
    id: "theatre-orange", nom: "Théâtre antique d'Orange", commune: "Orange", dept: "84", epoque: "antiquite", type: "antique",
    cartes: ["regions-pac-3"],
    construction: {
      categorie: "batiment", valeur: "Sous l'empereur Auguste",
      precision: "France.fr : au Ier siècle de notre ère",
      sources: [
        WP("La ville « connut un grand essor sous le règne de l'empereur Auguste, durant lequel est érigé le théâtre »."),
        S("« Le théâtre antique et le musée d'art et d'histoire d'Orange », France.fr (Atout France)", "https://www.france.fr/fr/article/theatre-antique-musee-art-histoire-orange/", "Théâtre « édifié sous l'empereur Auguste au Ier siècle de notre ère »."),
      ],
    },
  },
  {
    id: "cathedrale-amiens", nom: "Cathédrale Notre-Dame d'Amiens", commune: "Amiens", dept: "80", epoque: "moyen-age", type: "medieval", pop: "PA00116046",
    cartes: ["regions-hdf-3"],
    construction: {
      categorie: "batiment", valeur: "À partir de 1220",
      divergence: "Wikipédia : travaux terminés en 1288 (flèche et charpente) ; POP : travaux de 1220 à 1270",
      sources: [
        WP("« les travaux de construction débutent par les fondations en 1220 » ; « Édification de la flèche et de la charpente (1269-1288) » ; « Ces travaux se terminent en 1288. »"),
        POP("PA00116046", "Cathédrale Notre-Dame", "Construction commencée en 1220 ; travaux de 1220 à 1270 ; siècle : 13e siècle."),
      ],
    },
  },
  {
    id: "cathedrale-bourges", nom: "Cathédrale Saint-Étienne de Bourges", commune: "Bourges", dept: "18", epoque: "moyen-age", type: "medieval", pop: "PA00096656",
    cartes: ["regions-d18-1", "regions-d18-3"],
    construction: {
      categorie: "batiment", valeur: "Fin du XIIe – XIIIe siècle",
      precision: "Wikipédia : commencée en 1195, gros œuvre de la nef et de la façade de 1225 à 1230",
      sources: [
        WP("« La construction fut entreprise dès 1195 » ; la deuxième campagne, « gros œuvre de la nef et de la façade occidentale — commence en 1225 et se poursuivra jusqu'en 1230 »."),
        POP("PA00096656", "Cathédrale Saint-Étienne", "Siècle : limite 12e siècle 13e siècle."),
      ],
    },
  },
  {
    id: "basilique-saint-denis", nom: "Basilique de Saint-Denis", commune: "Saint-Denis", dept: "93", epoque: "moyen-age", type: "medieval", pop: "PA00079952",
    cartes: ["regions-idf-3"],
    construction: {
      categorie: "batiment", valeur: "XIIe – XIIIe siècle",
      precision: "Wikipédia : façade et chevet de l'abbé Suger, de 1135 environ à 1144 (chevet consacré le 11 juin 1144)",
      sources: [
        WP("« entre 1135 environ et 1144, l'abbé Suger […] souhaite rénover la vieille église carolingienne » ; « le chevet est consacré le 11 juin 1144 »."),
        POP("PA00079952", "Basilique Saint-Denis", "Siècle : 12e siècle ; 13e siècle."),
      ],
    },
  },
  {
    id: "chateau-blois", nom: "Château royal de Blois", commune: "Blois", dept: "41", epoque: "ancien-regime", type: "chateau", pop: "PA00098337",
    cartes: ["regions-d41-3"],
    construction: {
      categorie: "batiment", valeur: "XVIe – XVIIe siècle pour l'essentiel",
      divergence: "Wikipédia : du XIIIe au XVIIe siècle (aile Louis XII entre 1498 et 1503) ; POP : XVIe et XVIIe siècles",
      sources: [
        WP("Infobox : début de construction « XIIIe siècle », fin « XVIIe siècle » ; « Au début des années 1500 (entre 1498 et 1503), Louis XII entreprend […] une reconstruction du château »."),
        POP("PA00098337", "Château", "Siècle : 16e siècle ; 17e siècle."),
      ],
    },
  },
  {
    id: "abbaye-fontevraud", nom: "Abbaye de Fontevraud", commune: "Fontevraud-l'Abbaye", dept: "49", epoque: "moyen-age", type: "medieval", pop: "PA00109109",
    cartes: ["regions-pdl-1"],
    construction: {
      categorie: "batiment", valeur: "XIIe siècle",
      divergence: "fondée en 1101 (Wikipédia) ou en 1099 (POP)",
      sources: [
        WP("« L'abbaye de Fontevraud est fondée en 1101 par l'ermite Robert d'Arbrissel. » ; « Il s'installe entre 1099 et 1101 »."),
        POP("PA00109109", "Abbaye de Fontevraud", "Abbaye fondée en 1099 par Robert d'Arbrissel ; siècle : 12e siècle."),
      ],
    },
  },
  {
    id: "chateau-chantilly", nom: "Château de Chantilly", commune: "Chantilly", dept: "60", epoque: "ancien-regime", type: "chateau", pop: "PA00114578",
    cartes: ["regions-d60-5"],
    construction: {
      categorie: "batiment", valeur: "Grand château reconstruit à la fin du XIXe siècle",
      precision: "Wikipédia : de 1876 à 1882 par Honoré Daumet, sur les anciennes fondations ; POP : petit château vers 1560",
      sources: [
        WP("Le duc d'Aumale « fait reconstruire le château de 1876 à 1882, toujours sur les anciennes fondations, d'après des plans de l'architecte Honoré Daumet »."),
        POP("PA00114578", "Château de Chantilly", "Petit château construit vers 1560 ; grand château reconstruit au 4e quart du 19e siècle."),
      ],
    },
  },
  {
    id: "citadelle-besancon", nom: "Citadelle de Besançon", commune: "Besançon", dept: "25", epoque: "ancien-regime", type: "royal", pop: "PA00101466",
    cartes: ["regions-d25-3"],
    construction: {
      categorie: "batiment", valeur: "Seconde moitié du XVIIe siècle, sur des plans de Vauban",
      precision: "Wikipédia : première pierre le 29 septembre 1668, édification de 1668 à 1683",
      sources: [
        WP("« La première pierre de la citadelle est posée le 29 septembre 1668 » ; « Édification (1668-1683) » ; ouvrage « dessiné par l'ingénieur militaire Vauban en mars 1668 »."),
        POP("PA00101466", "Citadelle", "Siècle : 2e moitié 17e siècle ; auteur : Vauban."),
      ],
    },
  },
  {
    id: "viaduc-garabit", nom: "Viaduc de Garabit", commune: "Ruynes-en-Margeride", dept: "15", epoque: "xixe", type: "xixe", pop: "PA00093539",
    cartes: ["regions-d15-13"],
    construction: {
      // Lot V7-ter : valeur harmonisée sur 2 sources (Wikipédia, Structurae), POP en divergence
      // (tools/sources/corrections-v7-ter.mjs, V7T-2).
      categorie: "batiment", valeur: "Construit de 1880 à 1884, mis en service en 1888",
      divergence: "POP : arc central posé en 1884, travaux achevés en 1888, mise en service à partir de 1889",
      sources: [
        WP("« Le chantier de construction, ouvert en janvier 1880, se termine en septembre 1884 et sa mise en service est effectuée en 1888 »."),
        S("« Viaduc de Garabit », Structurae (base internationale des ouvrages d'art)", "https://structurae.net/fr/ouvrages/viaduc-de-garabit", "Début des travaux en janvier 1880, achèvement le 17 septembre 1884, mise en service en 1888 (ligne complète ouverte le 10 novembre 1888)."),
        POP("PA00093539", "Viaduc de Garabit", "Années : 1880 ; 1888 ; arc central achevé en 1884, viaduc achevé en 1888, mis en service en 1889."),
      ],
    },
  },
  {
    id: "pont-valentre", nom: "Pont Valentré", commune: "Cahors", dept: "46", epoque: "moyen-age", type: "medieval",
    cartes: ["regions-d46-9"],
    construction: {
      categorie: "batiment", valeur: "Commencé en 1308",
      // Lot V7-ter : notice POP vérifiée (campagne principale au XVIe siècle), ajoutée et citée (V7T-3).
      divergence: "achevé en 1378 (Wikipédia) ou vers 1380 (Tourisme Occitanie) ; la notice POP place la campagne principale de construction au XVIe siècle",
      sources: [
        WP("« la première pierre fut posée le 17 juin 1308 » ; « Il fut achevé en 1378 »."),
        S("« Le pont Valentré, Cahors », Tourisme Occitanie (comité régional du tourisme)", "https://www.tourisme-occitanie.com/fr/fiche/patrimoine-culturel/le-pont-valentre-cahors_TFOPCUMIP046V509P97/", "Construit « à partir de 1308 » ; « Achevé vers 1380 »."),
        POP("PA00095027", "Pont Valentré", "« Siècle de campagne principale de construction : 16e siècle » ; classé MH par la liste de 1840."),
      ],
    },
  },
  {
    id: "abbaye-moissac", nom: "Abbaye Saint-Pierre de Moissac", commune: "Moissac", dept: "82", epoque: "moyen-age", type: "medieval", pop: "PA00095785",
    cartes: ["regions-d82-7"],
    construction: {
      categorie: "batiment", valeur: "Cloître vers 1100, portail vers 1135",
      precision: "POP : portail sculpté entre 1115 et 1135 ; Wikipédia : église consacrée en 1063",
      sources: [
        WP("Un abbé « fait ériger le cloître, achevé en 1100 » ; le portail « avec son célèbre tympan (1135) » ; église « consacrée en novembre 1063 »."),
        POP("PA00095785", "Ancienne abbaye Saint-Pierre", "Cloître de la fin du 11e siècle (vers 1100) ; portail sculpté entre 1115 et 1135."),
      ],
    },
  },
  {
    id: "parlement-bretagne", nom: "Parlement de Bretagne", commune: "Rennes", dept: "35", epoque: "ancien-regime", type: "royal", pop: "PA00090751",
    cartes: ["regions-bre-9"],
    construction: {
      categorie: "batiment", valeur: "1618 – 1655",
      precision: "Wikipédia : gros œuvre achevé en 1654, décors intérieurs achevés en 1709 ; POP : nouvelle campagne en 1726",
      sources: [
        WP("Infobox : date de construction « 1618-1655 ; 1726 » ; « ce n'est qu'en 1654, que les travaux de gros œuvre sont achevés » ; « Le 11 janvier 1655, la cour et les parlementaires s'y installent »."),
        POP("PA00090751", "Ancien Parlement de Bretagne", "Années : 1618 ; 1726 ; édifice achevé en 1655."),
      ],
    },
  },
  {
    id: "abbaye-aux-hommes", nom: "Abbaye aux Hommes", commune: "Caen", dept: "14", epoque: "moyen-age", type: "medieval", pop: "PA00111124",
    cartes: ["regions-d14-1"],
    construction: {
      categorie: "batiment", valeur: "Seconde moitié du XIe siècle",
      precision: "Wikipédia : construite entre 1065 et 1083 ; POP : église remaniée jusqu'au XIVe siècle, bâtiments conventuels du XVIIIe siècle",
      sources: [
        WP("« L'abbaye est construite entre 1065 et 1083. » ; « La dédicace la plus solennelle a lieu, selon Orderic Vital, le 13 septembre 1077. »"),
        POP("PA00111124", "Ancienne abbaye aux Hommes", "Église : 2e moitié 11e siècle à 14e siècle ; cloître et bâtiments conventuels : 18e siècle."),
      ],
    },
  },
  {
    id: "palais-ducs-bourgogne", nom: "Palais des ducs et des états de Bourgogne", commune: "Dijon", dept: "21", epoque: "moyen-age", type: "royal", pop: "PA00112427",
    cartes: ["regions-d21-8", "regions-d21-13"],
    construction: {
      categorie: "batiment", valeur: "XIVe – XVIIIe siècle",
      precision: "Wikipédia : partie médiévale commencée en 1364 par Philippe le Hardi (tour Neuve en 1365)",
      sources: [
        WP("Infobox : début de construction « 1364 (pour la partie médiévale de Philippe II de Bourgogne) » ; Philippe le Hardi « fit construire la tour Neuve (1365) » ; cour de Flore (1773-1780)."),
        POP("PA00112427", "Ancien palais des ducs et des états de Bourgogne", "Siècles : 14e, 15e, 17e et 18e siècles."),
      ],
    },
  },
  {
    id: "chateau-rambouillet", nom: "Château de Rambouillet", commune: "Rambouillet", dept: "78", epoque: "moyen-age", type: "chateau", pop: "PA00087581",
    cartes: ["regions-d78-5"],
    construction: {
      categorie: "batiment", valeur: "À partir de 1374, remanié aux XVIIe et XVIIIe siècles",
      precision: "Wikipédia : manoir transformé en château fort en 1374, travaux du comte de Toulouse de 1706 à 1709",
      sources: [
        WP("Jean Bernier « achète à Girard de Tournebu un manoir qu'il fait transformer en 1374 en un véritable château fortifié » ; « Une première campagne de travaux a lieu de 1706 à 1709 »."),
        POP("PA00087581", "Château de Rambouillet", "Château fort de 1374 ; siècles : 14e, 17e et 18e siècles."),
      ],
    },
  },
  {
    id: "chateau-montsegur", nom: "Château de Montségur", commune: "Montségur", dept: "09", epoque: "moyen-age", type: "medieval", pop: "PA00093892",
    cartes: ["regions-d09-1"],
    construction: {
      categorie: "batiment", valeur: "Début du XIIIe siècle",
      precision: "Wikipédia : village fortifié bâti vers 1204 sous la direction de Raymond de Péreille ; POP : remanié à la fin du XIIIe siècle",
      sources: [
        WP("La première forteresse « était en ruines aux alentours de 1204, date à laquelle le village fortifié cathare fut bâti sous la direction de Raymond de Péreille »."),
        POP("PA00093892", "Château", "Château aménagé au début du 13e siècle, remanié à la fin du 13e siècle."),
      ],
    },
  },
  {
    id: "memorial-abolition-nantes", nom: "Mémorial de l'abolition de l'esclavage", commune: "Nantes", dept: "44", epoque: "xxe", type: "memoire",
    cartes: ["regions-pdl-9"],
    construction: {
      categorie: "contemporain", valeur: "Inauguré le 25 mars 2012",
      sources: [
        WP("Ce lieu de visite « a été inauguré le 25 mars 2012 »."),
        S("« Le Mémorial de l'abolition de l'esclavage, monument politique et artistique », Nantes Métropole", "https://metropole.nantes.fr/actualites/le-memorial-de-l-abolition-de-l-esclavage-monument-politique-et-artistique", "« Inauguré le 25 mars 2012 »."),
      ],
    },
  },
];

// Bâtiments de la liste de Tim sans fiche courte dans ce lot.
// - deja : ils ont déjà une fiche Lieux complète (aucune fiche courte en double) ;
// - reportes : reportés au lot V7-ter (limite de 20 retenue par Tim), avec la carte qui les cite ;
//   tous ajoutés en fiches courtes au lot V7-ter (tools/lieux/courtes-v7t.mjs).
export const deja = ["cluny", "vezelay", "chartres", "chambord", "tour-eiffel", "versailles", "mont-saint-michel", "carcassonne"];
export const reportes = [
  { nom: "Monastère royal de Brou", cartes: ["regions-d01-3"] },
  { nom: "Abbaye Saint-Géraud d'Aurillac", cartes: ["regions-d15-1"] },
  { nom: "Cité internationale de la gastronomie et du vin (Dijon)", cartes: ["regions-d21-5"] },
  { nom: "Abbaye Saint-Philibert de Tournus", cartes: ["regions-d71-3"] },
  { nom: "Château de Valençay", cartes: ["regions-d36-1"] },
  { nom: "Citadelle de Bastia", cartes: ["regions-d2B-1"] },
  { nom: "Palais des Gouverneurs (Bastia)", cartes: ["regions-d2B-3"] },
  { nom: "Abbaye de Clairvaux", cartes: ["regions-d10-7"] },
  { nom: "Abbaye de Saint-Maur-des-Fossés (démolie)", cartes: ["regions-d94-7", "regions-d94-10"] },
  { nom: "Abbaye de Royaumont", cartes: ["regions-d95-1"] },
  { nom: "Abbaye de Gellone (Saint-Guilhem-le-Désert)", cartes: ["regions-d34-1"] },
  { nom: "Mémorial de Cayenne", cartes: ["regions-gf-4"] },
];
