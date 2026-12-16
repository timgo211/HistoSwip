// Lot V3.1d-pilote (16/12/2026) : test d'une stratégie « archives + villes + monuments » pour les
// sources de l'onglet Régions, sur 13 départements (un par région métropolitaine).
// Règle (inchangée depuis la V3.1) : une carte ne change de source que si la nouvelle page, lue par
// WebFetch, contient TOUS ses faits (récit : date, titre et texte ; quiz : question, bonne réponse et
// explication). Aucun texte de carte n'est modifié. Un fait seulement approché (« vers 250 » pour
// « en 250 »), absent ou divergent compte comme absent. Équivalences admises et signalées dans le
// passage : « chef-lieu de département » = préfecture ; « comté de Toulouse » = domaine toulousain.
// Deux sources indépendantes : la nouvelle page et la page Wikipédia d'origine disent les mêmes faits
// (aucune correction de texte : un écart entre sources est seulement relevé dans `divergences`).
// `node tools/build-regions.mjs` applique ce fichier (après V3.1c), refuse une carte ciblée sans
// décision et écrit le « Bilan du lot V3.1d-pilote » dans SOURCES.md.

// Départements pilotes. Aucun n'avait été entièrement analysé en V3.1c (une seule carte pour
// Côte-d'Or d21-8, Corse-du-Sud d2A-1, Nord d59-1, Gironde d33-1, Haute-Garonne d31-3) : liste gardée.
export const departements = [
  { code: "69", region: "Auvergne-Rhône-Alpes", chefLieu: "Lyon" },
  { code: "21", region: "Bourgogne-Franche-Comté", chefLieu: "Dijon" },
  { code: "35", region: "Bretagne", chefLieu: "Rennes" },
  { code: "45", region: "Centre-Val de Loire", chefLieu: "Orléans" },
  { code: "2A", region: "Corse", chefLieu: "Ajaccio" },
  { code: "67", region: "Grand Est", chefLieu: "Strasbourg" },
  { code: "59", region: "Hauts-de-France", chefLieu: "Lille" },
  { code: "75", region: "Île-de-France", chefLieu: "Paris" },
  { code: "76", region: "Normandie", chefLieu: "Rouen" },
  { code: "33", region: "Nouvelle-Aquitaine", chefLieu: "Bordeaux" },
  { code: "31", region: "Occitanie", chefLieu: "Toulouse" },
  { code: "44", region: "Pays de la Loire", chefLieu: "Nantes" },
  { code: "13", region: "Provence-Alpes-Côte d'Azur", chefLieu: "Marseille" },
];

// Familles de sources (rapport : « Sources utilisées »).
export const familles = { ville: "Sites de villes et métropoles", monument: "POP / Mérimée", archives: "Archives (départementales, FranceArchives)", institution: "Autres sites institutionnels", encyclopedie: "Larousse" };

const L = (titre, url) => ({ label: `« ${titre} », Encyclopédie Larousse`, url, kind: "encyclopédie", famille: "encyclopedie" });

// Nouvelles sources (une clé par carte).
export const sources = {
  "v31d-d21-2": L("Côte-d'Or (21)", "https://www.larousse.fr/encyclopedie/departement/C%C3%B4te-dOr_21/114845"),
  "v31d-d76-6": L("Seine-Maritime (76)", "https://www.larousse.fr/encyclopedie/departement/Seine-Maritime/143808"),
  "v31d-d44-2": L("Nantes", "https://www.larousse.fr/encyclopedie/ville/wd/134719"),
  "v31d-d21-5": { label: "« La Cité internationale de la gastronomie et du vin de Dijon ouvre le 6 mai 2022 », Banque des Territoires (Caisse des dépôts)", url: "https://www.banquedesterritoires.fr/la-cite-internationale-de-la-gastronomie-et-du-vin-de-dijon-ouvre-le-6-mai-2022", kind: "institution", famille: "institution" },
  "v31d-d31-4": { label: "« Histoire de Toulouse », Toulouse Métropole (Espace Patrimoine)", url: "https://metropole.toulouse.fr/sortir/patrimoine/explorer-2000-ans-dhistoire/histoire-de-toulouse", kind: "institution", famille: "ville" },
  "v31d-d75-7": { label: "« Dossier Paris, du Moyen Âge à la Renaissance », musée Carnavalet – Histoire de Paris (Ville de Paris)", url: "https://www.carnavalet.paris.fr/sites/default/files/2023-03/paris_du_moyen_age_a_la_renaissance.pdf", kind: "institution", famille: "ville" },
  "v31d-d69-4": { label: "Page « Histoire » du journal municipal de Bron (avril 2023), Ville de Bron", url: "https://www.ville-bron.fr/sites/default/files/2023-04/BJR-AVRIL-2023_page-histoire-web.pdf", kind: "institution", famille: "ville" },
  "v31d-d75-4": { label: "« Cathédrale Notre-Dame », notice Mérimée PA00086250, POP (ministère de la Culture)", url: "https://pop.culture.gouv.fr/notice/merimee/PA00086250", kind: "institution", famille: "monument" },
  "v31d-d13-1": { label: "« La Provence malade de la peste : la grande épidémie de 1720 », FranceArchives (Archives de France)", url: "https://francearchives.gouv.fr/article/219900602", kind: "institution", famille: "archives" },
};

// Cartes remplacées : [clé de la nouvelle source, passages qui couvrent la carte].
export const remplacees = {
  "d69-4": ["v31d-d69-4", "« le 24 mars 1852, Bron change à nouveau de mains » ; « La décision, cette fois, fut prise par l'empereur Napoléon III » ; « il détacha Villeurbanne, Vaulx-en-Velin, Vénissieux et Bron du département de l'Isère » pour les « rattacher au département du Rhône »"],
  "d21-2": ["v31d-d21-2", "« Chef-lieu de département : Dijon » (chef-lieu de département = siège de la préfecture)"],
  "d21-5": ["v31d-d21-5", "« La Cité internationale de la gastronomie et du vin de Dijon (CIGV) ouvre ses portes le 6 mai 2022 »"],
  "d75-4": ["v31d-d75-4", "« Sa construction est due à l'évêque de Paris Maurice de Sully, qui pose la première pierre en 1163 » (le Larousse, « Maurice de Sully », met la date au conditionnel : V3.1c, idf-4)"],
  "d75-7": ["v31d-d75-7", "« FRANÇOIS IER FAIT DE PARIS LA CAPITALE OFFICIELLE DU ROYAUME » ; « la résidence ordinaire de la monarchie y est déclarée en mars 1528 (au Louvre) » (la même phrase poursuit sur les commissaires doublés par François Ier)"],
  "d76-6": ["v31d-d76-6", "« Chef-lieu de département : Rouen » (chef-lieu de département = siège de la préfecture)"],
  "d31-4": ["v31d-d31-4", "après le traité de Meaux (1229) et « la soumission du comté de Toulouse » : « En 1271, il est définitivement intégré au domaine royal après le décès sans héritier d'Alphonse de Poitiers, frère du roi, et de son épouse Jeanne de Toulouse »"],
  "d44-2": ["v31d-d44-2", "« À la fin de la guerre, le duc remet la ville à Henri IV, qui promulgue, le 13 avril 1598, le fameux édit accordant aux protestants la liberté de pratiquer leur religion »"],
  "d13-1": ["v31d-d13-1", "« Le 25 mai 1720, arrive à Marseille, premier port du royaume, un navire en provenance du Levant, Le Grand-Saint-Antoine » ; « l'arrivée dans la rade du bateau infecté » ; « le terrible fléau de la peste va ravager la Provence et le Languedoc entre 1720 et 1722 »"],
};

// Cartes restées sur Wikipédia : ce qui manque dans les pages lues.
const AUCUNE = (pages) => `aucune page locale lue ne traite ce fait (pages lues pour le département : ${pages})`;
const P69 = "journal municipal de Bron, FranceArchives « Les départements », proposition de loi du Sénat de 1966 ; aucune page d'histoire des Archives du Rhône trouvée";
const P21 = "Larousse Côte-d'Or et Dijon, notices Mérimée IA21005257 et PA00112113, Banque des Territoires";
const P35 = "plan de visite de l'office de tourisme de Saint-Malo, dossier d'Inventaire « Fortifications d'agglomération » (Région Bretagne)";
const P67 = "Archives d'Alsace (« Jalons historiques », sources sur l'annexion de fait), Digithèque MJP (traité de Francfort)";
const P59 = "Larousse Lille, parc de la Citadelle (Ville de Lille)";
const P33 = "Larousse Girondins, retour d'expérience des incendies (préfecture de la Gironde)";
const P44 = "Larousse Nantes, Nantes Métropole « Les incontournables du patrimoine »";
export const conservees = {
  // Rhône
  "d69-1": `${AUCUNE(P69)} ; FranceArchives cite Rhône-et-Loire (« la Loire issue du département Rhône-et-Loire ») sans les dates 1790-1793`,
  "d69-2": `${AUCUNE(P69)} ; partition et 19 novembre 1793 absents de FranceArchives`,
  "d69-3": AUCUNE(P69),
  "d69-5": "proposition de loi du Sénat (5 avril 1966) : scénarios de 6 communes de l'Ain et 5, 28 ou 134 de l'Isère, pas le rattachement de 1967 ni 23 communes",
  "d69-6": AUCUNE(P69),
  // Côte-d'Or
  "d21-1": `${AUCUNE(P21)} ; Larousse Côte-d'Or : 1584 et la « côte » sur les cartes absents`,
  "d21-3": `${AUCUNE(P21)} ; Larousse Côte-d'Or : occupation de 1815-1818 absente`,
  "d21-4": "Larousse Côte-d'Or : Montbard chef-lieu d'arrondissement présent ; suppression de deux arrondissements le 10 septembre 1926 absente",
  "d21-6": "Larousse Côte-d'Or : Liernais et zone euro absents ; aucune page de l'IGN trouvée par la recherche",
  "d21-7": AUCUNE(P21),
  "d21-8": "notice Mérimée PA00112113 (« Hôtel des Ducs de Bourgogne (ancien) ») : seulement « 15e siècle ; 16e siècle » ; Larousse Dijon : tour de Bar, sans 1365 ni tour Neuve (V3.1c : Larousse sans date)",
  "d21-9": "Larousse Dijon : « tour dite \"de Bar\" » ; René d'Anjou et 1435 absents",
  "d21-10": AUCUNE(P21),
  "d21-11": "Larousse Dijon et notices Mérimée : tour Philippe le Bon et 1460 absents",
  "d21-12": AUCUNE(P21),
  "d21-13": "Larousse Dijon : « Le Logis du roi et les états de Bourgogne s'installèrent en 1674 dans l'ancien palais ducal » (carte : 1679) ; musée de 1787 absent",
  "d21-14": "Larousse Dijon : le palais « abrite aujourd'hui le musée des Beaux-Arts et l'hôtel de ville » ; acquisition de 1831 absente",
  // Ille-et-Vilaine
  "d35-1": "aucune page institutionnelle sur le siège de 1488 trouvée par la recherche (Wikipédia et Hérodote seulement)",
  "d35-2": "aucune page institutionnelle sur le siège de 1488 trouvée par la recherche",
  "d35-3": "office de tourisme : « guerre de course » jusqu'en 1815, Duguay-Trouin (Rio, 1711) et Surcouf présents ; autorisation de harceler les marines ennemies absente ; Inventaire : « cité corsaire » seulement",
  "d35-4": "office de tourisme : « Tombeau de François-René de Chateaubriand » et « Ilot du Grand Bé » listés séparément ; tombeau sur le Grand Bé, vœu et marée basse absents",
  "d35-5": "Inventaire Bretagne : « La ville-close de Saint-Malo est presque entièrement détruite en 1944 », ville qui « brûle déjà depuis 4 jours » ; bombardements américains absents ; office de tourisme : « détruisent l'Intra-Muros à 80 % »",
  "d35-6": "Inventaire Bretagne : « reconstruite à \"l'identique\" dans les années 1948-1960 » (carte : 1947-1960, treize ans)",
  // Loiret
  "d45-1": "Mairie d'Orléans, « Orléans au fil des siècles » (2022) : « En 848, le roi Charles le Chauve est élu puis sacré à Orléans » ; 6 juin et l'évêque Agius absents",
  "d45-2": "Mairie d'Orléans : sacre de Robert le Pieux, fils d'Hugues Capet, en 987 ; 25 décembre absent",
  "d45-3": "Mairie d'Orléans : sacre de Louis VI en 1108 ; 3 août et « dernier roi sacré à Orléans » absents",
  "d45-4": "Mairie d'Orléans : Beaugency, 1152 et Aliénor absents",
  "d45-5": "Mairie d'Orléans : 1306, Clément V et Philippe le Bel transforment les écoles en université ; bulle du 27 janvier absente ; université d'Orléans : « Founded in 1306 by Pope Clement V », sans bulle ni date",
  "d45-6": "Mairie d'Orléans : Patay et Talbot absents",
  // Corse-du-Sud
  "d2A-1": "Fondation Napoléon : maison « où Napoléon vit le jour », « devenue propriété du prince Victor-Napoléon », « donnée à l'Etat en 1923 » (donateur implicite) ; notice POP MDI051 : le prince Victor-Napoléon la donne à l'État en 1924 (divergence, non retenue)",
  "d2A-2": "Fondation Napoléon : « transformée en musée national en 1967 » ; rattachement à Malmaison absent ; POP MDI051 : musée dépendant de Malmaison, 1967 absent",
  "d2A-3": "Agence du tourisme de la Corse : « 189 marches » (carte : 187), légende du creusement en une nuit par les troupes du roi d'Aragon en 1420",
  "d2A-4": "Agence du tourisme de la Corse : accès au « puits Saint-Barthélemy, puits d'eau douce » ; moines franciscains absents",
  "d2A-5": "aucune page institutionnelle sur Roger Grosjean et Filitosa lue (recherche non aboutie)",
  "d2A-6": "aucune page institutionnelle donnant 96 statues-menhirs et 14 menhirs-stèles trouvée",
  "d2A-7": "vie-publique.fr : « Création des deux départements de Corse-du-Sud et de Haute-Corse par la loi du 15 mai 1975 » ; collectivites-locales.gouv.fr : division le 15 mai 1975 ; FranceArchives : division « en 1976 » ; 1er janvier 1976 absent ; texte de la loi non trouvé sur Légifrance",
  // Bas-Rhin
  "d67-1": `${AUCUNE(P67)} ; Basse-Alsace absente`,
  "d67-2": AUCUNE(P67),
  "d67-3": AUCUNE(P67),
  "d67-4": AUCUNE(P67),
  "d67-5": "Digithèque MJP : texte du traité de Francfort (10 mai 1871) sans mention du Bas-Rhin ; Archives d'Alsace : « annexion par l'Allemagne en 1871 » sans le traité",
  "d67-6": "Archives d'Alsace : « Annexion de fait (1940-1944) » comme titre de fonds seulement ; Moselle et Haut-Rhin absents",
  "d67-7": "Digithèque MJP : article 18 du traité (ratification par l'Assemblée nationale) ; 18 mai 1871 et Versailles absents",
  // Nord
  "d59-1": "Larousse Lille : Louis XIV prend Lille en personne en 1667 ; 35 000 hommes et 27 août absents",
  "d59-2": "Larousse Lille : Vauban, « reine des citadelles », « réduit Saint-Sauveur » ; fort Saint-Sauveur et zone inondable au sud-ouest absents ; parc de la Citadelle : système d'inondation sans orientation",
  "d59-3": "Larousse Lille : le traité d'Utrecht rend la ville à Louis XIV ; « la région » et l'incorporation progressive absentes",
  "d59-4": "Larousse Lille : 34 000 Autrichiens assiègent Lille du 26 septembre au 8 octobre 1792 ; « ont bien mérité de la patrie » absent",
  "d59-5": "Larousse Lille : Lille remplace Douai comme chef-lieu en 1804 (carte : 1803)",
  "d59-6": AUCUNE(P59),
  // Paris
  "d75-1": "Larousse « histoire de Paris » : Clovis « fait de Paris sa capitale » ; 486, Syagrius et 508 absents ; Carnavalet : « sans doute après 508 » (résidence principale)",
  "d75-2": "Larousse « histoire de Paris » et Carnavalet : 845 et 911 absents",
  "d75-3": "Larousse « histoire de Paris » : Gozlin et la résistance aux Normands (885-886) ; réparation de la muraille gallo-romaine absente",
  "d75-5": "Larousse « histoire de Paris » : Étienne Boileau, prévôt, codifie les règlements des métiers (Livre des métiers, 1268) ; « première ville d'Europe après Constantinople » se rapporte au XVe siècle",
  "d75-6": "Larousse « histoire de Paris » et Carnavalet : peste de 1348 absente",
  "d75-8": "Larousse « histoire de Paris » : « entre 58 et 51 av. J.-C. » seulement ; Labienus et Camulogène absents",
  // Seine-Maritime
  "d76-1": "Larousse Seine-Maritime et FranceArchives : 4 mars 1790 absent",
  "d76-2": "Larousse : « Le département a porté jusqu'en 1955 le nom de Seine-Inférieure » ; FranceArchives : « 1955 : la Seine-Inférieure devient la Seine-Maritime » ; 18 janvier absent",
  "d76-3": "Larousse Seine-Maritime : occupation britannique de 1815-1818 absente",
  "d76-4": "Anciens Combattants Canada : attaque « le matin du 19 août 1942 », débarquements de flanc prévus « à l'aurore », troupes de la 2e Division d'infanterie canadienne entraînées à l'île de Wight ; débarquement de cette division à Dieppe implicite",
  "d76-5": "Anciens Combattants Canada : nom de code Jubilee ; côte normande et « échec » absents (« un lourd tribut ») ; Défense nationale du Canada : idem",
  // Gironde
  "d33-1": AUCUNE(P33) + " ; V3.1c : Larousse Bordeaux « métropole de l'Aquitaine Seconde » non retenu",
  "d33-2": AUCUNE(P33),
  "d33-3": "Larousse « Girondins » : « les Girondins succombent à l'assaut des sans-culottes parisiens le 2 juin 1793 » (carte : vaincus par les Montagnards)",
  "d33-4": AUCUNE(P33) + " ; aucune page des Archives de la Gironde sur le Bec-d'Ambès trouvée",
  "d33-5": AUCUNE(P33),
  "d33-6": "préfecture de la Gironde (RETEX, octobre 2022) : le 12 juillet 2022, « deux incendies » à Landiras et La Teste-de-Buch ; « de nombreux feux » absent",
  // Haute-Garonne
  "d31-1": "Toulouse Métropole « Histoire de Toulouse » : 455 et Avitus absents",
  "d31-2": "Toulouse Métropole : 721 et Eudes absents",
  "d31-5": "Toulouse Métropole : Val d'Aran absent",
  "d31-6": "Toulouse Métropole : bataillons de volontaires absents",
  "d31-7": "Toulouse Métropole : 106 av. J.-C., Cépion et « or de Toulouse » absents",
  "d31-8": "Toulouse Métropole : Saturnin, premier évêque, « meurt en martyr à Toulouse vers l'an 250 » (carte : en 250)",
  "d31-9": "Toulouse Métropole : Innocent III appelle en 1209 à la croisade contre les Albigeois ; meurtre de Pierre de Castelnau absent",
  "d31-10": "Toulouse Métropole : Simon de Montfort meurt à Toulouse en 1218 ; siège de 1211 absent",
  "d31-11": "Toulouse Métropole : l'Inquisition « œuvre à la lutte contre l'hérésie » ; Grégoire IX et 1233-1234 absents",
  "d31-12": "Toulouse Métropole : « En 1463, le grand incendie » détruit le cœur commerçant ; 22 mai et deux tiers de la cité absents",
  "d31-13": "Toulouse Métropole : crue de 1875 absente",
  // Loire-Atlantique
  "d44-1": "Larousse Nantes : Namnètes et « Condevicnum ou Condevincum » présents ; Ptolémée absent",
  "d44-3": AUCUNE(P44),
  "d44-4": "Larousse Nantes : Saint-Nazaire chef-lieu d'arrondissement ; transfert de 1868 absent",
  "d44-5": "Larousse Nantes et Nantes Métropole : vœu de 1972 absent",
  "d44-6": AUCUNE(P44),
  // Bouches-du-Rhône
  "d13-2": "FranceArchives : 1 000 morts par jour au pic, « plus de 120 000 victimes » en 1722 ; 30 000-40 000 morts, 80 000-90 000 habitants et 90 000-120 000 en Provence absents",
  "d13-3": "FranceArchives : « Mgr Belsunce, l'évêque de Marseille, parcourt inlassablement les rues encombrées de cadavres » ; secours aux malades absent (le dévouement concerne l'apothicaire Antoine Pomme)",
};

// Écarts relevés (aucun texte modifié : à trancher avec 2 sources indépendantes, comme en V3.3).
export const divergences = [
  { carte: "d2A-1", sujet: "Maison Bonaparte : don à l'État", carte_dit: "1923", source: "1923 (Fondation Napoléon) ; 1924 (notice POP MDI051, Maisons des Illustres)" },
  { carte: "d2A-3", sujet: "Escalier du roi d'Aragon : nombre de marches", carte_dit: "187", source: "« 189 marches » (Agence du tourisme de la Corse)" },
  { carte: "d35-6", sujet: "Saint-Malo : début de la reconstruction", carte_dit: "1947", source: "« dans les années 1948-1960 » (Inventaire du patrimoine, Région Bretagne)" },
  { carte: "d59-5", sujet: "Nord : chef-lieu transféré de Douai à Lille", carte_dit: "1803", source: "1804 (Larousse, « Lille »)" },
  { carte: "d21-13", sujet: "Dijon : installation des états de Bourgogne au palais", carte_dit: "1679", source: "1674 (Larousse, « Dijon »)" },
];

// Pages lues ou essayées (rapport : sources inaccessibles).
export const inaccessibles = [
  "insee.fr (fiche du Code officiel géographique de la Côte-d'Or) : erreur du site à la lecture",
  "pop.culture.gouv.fr, notice PA00099066 (Ajaccio) : erreur du site à la lecture (les autres notices POP lues sans difficulté)",
  "cote-dor.gouv.fr et seine-maritime.gouv.fr : pages d'accueil lisibles mais sans adresse ni mention du chef-lieu",
  "Archives départementales du Rhône, de la Côte-d'Or, de la Gironde, du Nord, de la Loire-Atlantique, des Bouches-du-Rhône : aucune page d'histoire du département trouvée par la recherche (résultats renvoyant surtout à Persée, OpenEdition ou Geneawiki, exclus) ; Archives d'Alsace : PDF lisibles mais sans les faits des cartes",
  "Légifrance : texte de la loi n° 75-356 du 15 mai 1975 non trouvé par la recherche",
  "Persée, OpenEdition (Archéologie médiévale, Annales de Bretagne) : apparus dans les résultats, non utilisés (bloqués, consigne)",
];
