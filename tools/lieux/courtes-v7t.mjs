// Lot V7-ter (16/12/2026) : fiches courtes des 12 bâtiments reportés au lot V7-suite
// (tools/lieux/courtes-v7s.mjs, `reportes`). Même format et mêmes règles que la V7-suite :
// construction sur 2 sources au moins (valeur commune, `precision` = détail d'une seule source,
// `divergence` = chaque valeur avec sa source), photo Commons, notice POP, carte d'origine.
// `passage` : ce que dit la page, lu le 16/12/2026 (Wikipédia par l'API MediaWiki, les autres
// pages par WebFetch). Appliqué par tools/build-lieux.mjs (tableau `courtes`, après la V7-suite).
//
// Cas particuliers tranchés (demande de Tim) :
//  - Cité de la gastronomie (Dijon) : « contemporain » (Inauguration). C'est un équipement
//    culturel ouvert au public en 2022 sur le site de l'ancien hôpital général ; ce que la carte
//    d'origine date, et ce que les sources datent toutes les deux, est son ouverture (6 mai 2022).
//    Le chantier (première pierre le 4 juillet 2019) n'est daté que par Wikipédia : « Précision ».
//  - Abbaye de Saint-Maur : démolie ; la valeur affichée donne la fondation et la démolition (1751),
//    dates que donnent Wikipédia et la DRAC Île-de-France.
//  - Mémorial de Cayenne : « contemporain » (Inauguration, 10 juin 2017). Pas d'article Wikipédia
//    (`sansWikipedia`), pas de photo libre trouvée sur Commons (schéma SVG), pas de département
//    dans regions.json pour la Guyane (`region`).

const S = (label, url, passage) => ({ label, url, passage });
const WP = (passage) => ({ wp: true, passage });
const POP = (id, titre, passage) => S(`Notice Mérimée ${id}, « ${titre} », POP, ministère de la Culture`, `https://pop.culture.gouv.fr/notice/merimee/${id}`, passage);

export default [
  {
    id: "monastere-brou", nom: "Monastère royal de Brou", commune: "Bourg-en-Bresse", dept: "01", epoque: "ancien-regime", type: "medieval", pop: "PA00116318",
    cartes: ["regions-d01-3"],
    construction: {
      categorie: "batiment", valeur: "À partir de 1506 (début du XVIe siècle)",
      divergence: "Wikipédia : bâtiments monastiques de 1506 à 1512, église de 1513 à 1532 (consacrée le 22 mars 1532) ; POP : église et trois cloîtres de 1506 à 1512",
      sources: [
        WP("« un ensemble de bâtiments monastiques construits entre 1506 et 1512, et de l'église Saint-Nicolas-de-Tolentin de Brou, édifiée de 1513 à 1532 » ; l'église « fut consacrée le 22 mars 1532 »."),
        POP("PA00116318", "Ancienne abbaye de Brou", "Siècles : 1er quart 16e siècle, 4e quart 18e siècle ; église et trois cloîtres du début du 16e siècle (1506-1512), grille de la fin du 18e siècle."),
      ],
    },
  },
  {
    id: "abbaye-aurillac", nom: "Abbaye Saint-Géraud d'Aurillac", commune: "Aurillac", dept: "15", epoque: "moyen-age", type: "medieval", pop: "PA00093448",
    cartes: ["regions-d15-1"],
    construction: {
      categorie: "batiment", valeur: "Église abbatiale reconstruite au XVIIe et au XIXe siècle",
      precision: "Wikipédia : abbaye fondée avant 885 par Géraud d'Aurillac, détruite par les calvinistes en 1569, reconstruction achevée en 1643 ; POP : parties du XIIe siècle, façade et clocher de 1868",
      sources: [
        WP("« Elle a été fondée avant 885 » ; « Destruction par les Calvinistes en 1569 » ; reconstruction au XVIIe siècle « (fin des travaux en 1643) » ; reconstruction « terminée dans la deuxième moitié du XIXe siècle »."),
        POP("PA00093448", "Abbatiale Saint-Géraud", "Siècles : 19e, 12e et 17e siècles ; façade et clocher « oeuvre de Lassus et Lisch en 1868 »."),
      ],
    },
  },
  {
    id: "cite-gastronomie-dijon", nom: "Cité internationale de la gastronomie et du vin", commune: "Dijon", dept: "21", epoque: "xxe", type: "moderne",
    cartes: ["regions-d21-5"],
    construction: {
      categorie: "contemporain", valeur: "Inaugurée le 6 mai 2022",
      precision: "Wikipédia : première pierre le 4 juillet 2019, sur le site de l'ancien hôpital général",
      sources: [
        WP("« Le complexe est inauguré le 6 mai 2022 » ; « Le 4 juillet 2019, la première pierre est posée et les travaux commencent. »"),
        S("« La Cité internationale de la gastronomie et du vin de Dijon ouvre le 6 mai 2022 », Banque des Territoires (Caisse des dépôts)", "https://www.banquedesterritoires.fr/la-cite-internationale-de-la-gastronomie-et-du-vin-de-dijon-ouvre-le-6-mai-2022", "Ouverture le 6 mai 2022, sur 6,5 hectares, sur le site de l'ancien hôpital général de Dijon."),
      ],
    },
  },
  {
    id: "abbaye-tournus", nom: "Abbaye Saint-Philibert de Tournus", commune: "Tournus", dept: "71", epoque: "moyen-age", type: "medieval", pop: "PA00113488",
    cartes: ["regions-d71-3"],
    construction: {
      categorie: "batiment", valeur: "Église abbatiale des XIe et XIIe siècles",
      precision: "Wikipédia : moines installés en 875, chœur consacré en 1019 puis nouveau chœur en 1120 ; POP : bâtiments du cloître du XIIIe siècle",
      sources: [
        WP("« Mai 875 : les moines de Saint Philibert […] s'installent » ; « Le 29 août 1019, consécration du chœur » ; « Le 11 février 1120, consécration du nouveau chœur par le pape Calixte II »."),
        POP("PA00113488", "Ancienne abbaye Saint-Philibert", "Église abbatiale : 11e et 12e siècles ; bâtiments claustraux : 2e quart 13e siècle."),
      ],
    },
  },
  {
    id: "chateau-valencay", nom: "Château de Valençay", commune: "Valençay", dept: "36", epoque: "ancien-regime", type: "chateau", pop: "PA00097475",
    cartes: ["regions-d36-1"],
    construction: {
      categorie: "batiment", valeur: "Reconstruit au XVIe siècle, agrandi au XVIIe siècle",
      divergence: "Wikipédia : grands travaux vers 1540 puis de 1640 à 1650 ; POP : campagnes de 1520 et 1550, puis 1705, 1785, 1811 et 1836",
      sources: [
        WP("« Vers 1540, son fils Jacques Ier d'Estampes […] engage des travaux plus ambitieux » ; travaux repris « de 1640 à 1650 »."),
        POP("PA00097475", "Domaine du château de Valençay", "Années : 1520 ; 1550 ; 1705 ; 1785 ; 1811 ; 1836 ; « Au 16e siècle, le château est reconstruit en plusieurs phases pour la famille d'Etampes » ; « Au milieu du 17e siècle, l'aile ouest est doublée »."),
      ],
    },
  },
  {
    id: "citadelle-bastia", nom: "Citadelle de Bastia", commune: "Bastia", dept: "2B", epoque: "moyen-age", type: "medieval", pop: "PA00099158",
    cartes: ["regions-d2B-1"],
    construction: {
      categorie: "batiment", valeur: "À partir des années 1380",
      precision: "POP : remparts et palais élevés un siècle plus tard, campanile ajouté en 1530",
      sources: [
        WP("« Dans les années 1380, le gouverneur Leonello Lomellini décida de construire un nouveau fort, appelé Castello della Bastia »."),
        POP("PA00099158", "Enceinte fortifiée dite citadelle et palais du Gouverneur", "Années : 1380 ; 1530 ; donjon construit à la fin du 14e siècle pour le gouverneur génois ; remparts et palais un siècle plus tard ; campanile en 1530."),
      ],
    },
  },
  {
    id: "palais-gouverneurs-bastia", nom: "Palais des Gouverneurs de Bastia", commune: "Bastia", dept: "2B", epoque: "moyen-age", type: "medieval", pop: "PA00099158",
    cartes: ["regions-d2B-3"],
    construction: {
      categorie: "batiment", valeur: "Autour du fort de 1380, agrandi aux XVe et XVIe siècles",
      precision: "Wikipédia (article de la citadelle) : bâtiment actuel construit à partir de 1448, achevé au premier quart du XVIe siècle ; POP : campanile ajouté en 1530",
      sources: [
        WP("« La forteresse initiale, construite autour des années 1380 » ; « Des nouvelles ailes sont construites » ; « En 1595 le gouverneur Geronimo Asseretto fait construire de nouveaux locaux »."),
        POP("PA00099158", "Enceinte fortifiée dite citadelle et palais du Gouverneur", "Donjon de la fin du 14e siècle ; le palais est élevé autour du donjon un siècle plus tard ; campanile ajouté sur la façade principale en 1530."),
        S("« Citadelle de Bastia », Wikipédia (fr)", "https://fr.wikipedia.org/wiki/Citadelle_de_Bastia", "« Le bâtiment actuel du Palais des gouverneurs a été construit à partir de 1448 et achevé dans le premier quart du XVIe siècle. »"),
      ],
    },
  },
  {
    id: "abbaye-clairvaux", nom: "Abbaye de Clairvaux", commune: "Ville-sous-la-Ferté", dept: "10", epoque: "moyen-age", type: "medieval", pop: "PA00078313",
    cartes: ["regions-d10-7"],
    construction: {
      categorie: "batiment", valeur: "XIIe – XVIIIe siècle",
      precision: "Wikipédia : fondée en 1115, déplacée à partir de 1135, reconstruite en style classique à partir de 1708, prison depuis 1808",
      sources: [
        WP("Infobox : début de construction XIIe siècle, fin XVIIIe siècle ; « fondée en 1115 » ; « En 1708 […] ils ont fait construire une abbaye monumentale de style classique » ; prison depuis 1808."),
        POP("PA00078313", "Ancienne abbaye de Clairvaux", "Siècles : 2e moitié 12e, 16e et 18e siècles ; « Abbaye fondée au 12e siècle par Bernard de Fontaine et aménagée entre le 12e et le 18e siècle »."),
      ],
    },
  },
  {
    id: "abbaye-saint-maur", nom: "Abbaye de Saint-Maur-des-Fossés (démolie)", commune: "Saint-Maur-des-Fossés", dept: "94", epoque: "moyen-age", type: "medieval", pop: "PA00079900",
    cartes: ["regions-d94-7", "regions-d94-10"],
    construction: {
      categorie: "batiment", valeur: "Fondée au milieu du VIIe siècle, démolie pour l'essentiel en 1751",
      precision: "Wikipédia : fondée en 639, bâtiments vendus en 1751 au prince de Condé et démolis ; POP : église abbatiale des XIIe-XIIIe siècles, destruction autorisée en 1749 par l'archevêque de Paris ; quelques vestiges subsistent (parc de l'Abbaye)",
      sources: [
        WP("« Une abbaye avec une église (dite « Abbatiale I ») est bâtie en 639 » ; « Les bâtiments sont vendus en 1751 au prince de Condé et démolis. » ; « Quelques ruines subsistent »."),
        S("« Le monastère médiéval et le château de la Renaissance », DRAC Île-de-France, ministère de la Culture", "https://www.culture.gouv.fr/regions/drac-ile-de-france/actualites/expos-et-festivals-a-la-une/Les-vestiges-mis-au-jour-a-Saint-Maur-des-Fosses-Ecuries-ou-grange-aux-dimes", "« La fondation au milieu du VIIe siècle d'un monastère est à l'origine de la ville actuelle. » ; « La plupart des bâtiments monastiques est démoli en 1751. »"),
        POP("PA00079900", "Abbaye de Saint-Maur (ancienne)", "« elle s'agrandit aux 12e et 13e siècles avec la construction de l'église abbatiale » ; « En 1749, suppression de la collégiale par l'archevêque de Paris qui autorise également la destruction des bâtiments »."),
      ],
    },
  },
  {
    id: "abbaye-royaumont", nom: "Abbaye de Royaumont", commune: "Asnières-sur-Oise", dept: "95", epoque: "moyen-age", type: "medieval", pop: "PA00079987",
    cartes: ["regions-d95-1"],
    construction: {
      categorie: "batiment", valeur: "XIIIe siècle (fondée en 1228)",
      precision: "Wikipédia : construction achevée le 19 octobre 1235 ; POP : palais abbatial de 1785 à 1789",
      sources: [
        WP("« Elle est construite entre 1228 et 1235 sous l'égide de Saint Louis » ; « La construction de l'abbaye fut achevée le 19 octobre 1235 »."),
        POP("PA00079987", "Abbaye de Royaumont", "Siècles : 13e siècle, 4e quart 18e siècle ; années 1785 ; 1789 ; « La charte de fondation de l'abbaye cistercienne de Royaumont date de 1228. »"),
      ],
    },
  },
  {
    id: "abbaye-gellone", nom: "Abbaye de Gellone (Saint-Guilhem-le-Désert)", commune: "Saint-Guilhem-le-Désert", dept: "34", epoque: "moyen-age", type: "medieval", pop: "PA00103690",
    cartes: ["regions-d34-1"],
    construction: {
      categorie: "batiment", valeur: "XIe – XIIe siècle (église dédicacée en 1076)",
      divergence: "reconstruction commencée après 1030 (Wikipédia) ou après l'incendie de 1066 (POP) ; rien ne subsiste de l'abbaye fondée en 804",
      sources: [
        WP("Fondée « peu avant 804 » ; « La reconstruction a commencé après 1030 » ; « L'année 1076 […] doit marquer la fin de la construction de la nef »."),
        POP("PA00103690", "Ancienne abbaye de Gellone", "« Il ne reste rien de l'abbaye fondée en 804 par Guilhem » ; nef et bas-côtés « construits après l'incendie de 1066 » ; « La dédicace de l'église eut lieu en 1076. » ; abside et cloître au 12e siècle."),
      ],
    },
  },
  {
    id: "memorial-cayenne", nom: "Mémorial des libres et citoyens en 1848 (Cayenne)", commune: "Cayenne (jardin botanique)", region: "gf", epoque: "xxe", type: "memoire", sansWikipedia: true,
    cartes: ["regions-gf-4"],
    construction: {
      categorie: "contemporain", valeur: "Inauguré le 10 juin 2017",
      precision: "Fondation pour la mémoire de l'esclavage : 42 totems de lave émaillée portant les noms des « nouveaux libres » de 1848",
      sources: [
        S("« Le mémorial des libres et citoyens en 1848 », Fondation pour la mémoire de l'esclavage", "https://memoire-esclavage.org/le-memorial-des-libres-et-citoyens-en-1848", "« le 10 juin 2017, le mémorial des libres et citoyens en 1848 a été inauguré » ; « 42 totems, à base lave émaillée, jaillissent de la terre du Jardin botanique de Cayenne »."),
        S("« Libres et citoyens en 1848. Liste des « nouveaux libres » du Mémorial guyanais du Jardin botanique de Cayenne », FranceArchives", "https://francearchives.gouv.fr/fr/article/426727032", "Mémorial « inauguré le 10 juin 2017 » ; noms de plus de treize mille « nouveaux libres » sur les totems du Jardin botanique de Cayenne."),
      ],
    },
  },
];
