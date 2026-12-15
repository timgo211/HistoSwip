// Lot V3.1b-suite (14/12/2026) : sources académiques des 31 fiches Lieux de mémoire.
// Règle (inchangée depuis la V3.1) : une fiche ne change de source que si la nouvelle
// source, lue en entier (WebFetch, partie en accès libre), contient TOUS ses faits :
// résumé et chaque étape (dates, lieux, noms, chiffres, détails). Aucun texte de fiche
// n'est modifié. Un fait seulement déductible, approché ou divergent compte comme absent.
// Méthode : pour chaque fiche, la page officielle du lieu (gestionnaire, CMN, musée,
// UNESCO, ministère de la Culture / POP) ou une notice encyclopédique (Larousse,
// Universalis, partie en accès libre), comparée paragraphe par paragraphe.
// Résultat : aucune fiche couverte à 100 % ; les 31 fiches restent sur Wikipédia.
// Les étapes entièrement couvertes sont notées (`couvertes`) pour une éventuelle bascule
// étape par étape, à décider par Tim. Les écarts relevés vont dans AUDIT.md (V3.3).
// `node tools/build-lieux.mjs` applique ce fichier et refuse une fiche sans décision.

const S = (label, url) => ({ label, url });

// Aucune fiche remplacée (aucune page ne couvre toute une fiche).
export const remplacees = {};

// Pages lues, par fiche.
export const consultees = {
  lascaux: [S("« Lascaux : la découverte », ministère de la Culture (archeologie.culture.gouv.fr)", "https://archeologie.culture.gouv.fr/lascaux/en/discovery")],
  carnac: [S("« Alignements de Carnac », ministère de la Culture, monuments nationaux", "https://www.culture.gouv.fr/espace-documentation/Repertoire-des-ressources-documentaires/Monuments-nationaux/Alignements-de-Carnac")],
  "pont-du-gard": [S("« The monument », site du Pont du Gard", "https://pontdugard.fr/en/discover/monument")],
  "arenes-nimes": [S("Notice Mérimée PA00103091, « Amphithéâtre romain (arènes) », POP, ministère de la Culture", "https://www.pop.culture.gouv.fr/notice/merimee//PA00103091")],
  fourviere: [S("« The Roman theaters », Lugdunum, musée et théâtres romains", "https://lugdunum.grandlyon.com/en/Discover/The-Roman-theaters")],
  alesia: [S("« Alésia », Encyclopædia Universalis (accès libre)", "https://www.universalis.fr/encyclopedie/alesia/")],
  vezelay: [S("« Vézelay, Church and Hill », UNESCO, Centre du patrimoine mondial", "https://whc.unesco.org/en/list/084")],
  cluny: [S("« Abbayes de Cluny (repères chronologiques) », Encyclopædia Universalis", "https://www.universalis.fr/encyclopedie/abbayes-de-cluny-reperes-chronologiques/")],
  chartres: [S("« cathédrale Notre-Dame de Chartres », Encyclopédie Larousse", "https://www.larousse.fr/encyclopedie/divers/cath%C3%A9drale_Notre-Dame_de_Chartres/181638")],
  carcassonne: [S("Dossier documentaire « Cité de Carcassonne », Centre des monuments nationaux (PDF)", "https://www.monuments-nationaux.fr/var/cmn_inter/storage/original/application/04c4ac49032d69b1d28487e75f935011.pdf")],
  "mont-saint-michel": [S("« Le Mont-Saint-Michel (50116) », Encyclopédie Larousse", "https://www.larousse.fr/encyclopedie/ville/Le_Mont-Saint-Michel_50116/133946")],
  "saint-sernin": [S("« Toulouse, Saint-Sernin de », Encyclopædia Universalis (accès libre)", "https://www.universalis.fr/encyclopedie/saint-sernin-de-toulouse/")],
  "chateau-ducs-bretagne": [S("« Château des ducs de Bretagne – Musée d'histoire de Nantes », Histoire des arts, ministère de la Culture", "https://histoiredesarts.culture.gouv.fr/Toutes-les-ressources/Chateau-des-ducs-de-Bretagne-Musee-d-histoire-de-Nantes")],
  bonifacio: [S("« Escaliers du Roy d'Aragon », Agence du tourisme de la Corse (visit-corsica.com)", "https://www.visit-corsica.com/de/layout/set/print/Mes-Favoris/ESCALIERS-DU-ROY-D-ARAGON")],
  chambord: [S("« Chambord », Encyclopædia Universalis (accès libre)", "https://www.universalis.fr/encyclopedie/chambord/")],
  chenonceau: [S("Guide de visite, château de Chenonceau (PDF, 2025)", "https://www.chenonceau.com/wp-content/uploads/2025/11/guide-de-visite-FR.pdf")],
  fontainebleau: [S("« Fontainebleau : 900 years of history », château de Fontainebleau", "https://www.chateaudefontainebleau.fr/en/?p=13189")],
  versailles: [S("« History », château de Versailles", "https://en.chateauversailles.fr/discover/history")],
  "vaux-le-vicomte": [S("« Three centuries of history », château de Vaux-le-Vicomte", "https://vaux-le-vicomte.com/en/three-centuries-of-history/")],
  pantheon: [S("Dossier documentaire « Panthéon », Centre des monuments nationaux (PDF)", "https://www.monuments-nationaux.fr/var/cmn_inter/storage/original/application/f3d0175024ca9879253b4d90354c0807.pdf")],
  "arc-de-triomphe": [S("« Arc de triomphe de l'Étoile, Paris », Fondation Napoléon (napoleon.org)", "https://www.napoleon.org/magazine/lieux/arc-de-triomphe-de-letoile-paris/")],
  "tour-eiffel": [S("« History », Société d'exploitation de la tour Eiffel (toureiffel.paris)", "https://toureiffel.paris/en/the-monument/history")],
  "opera-garnier": [S("« Palais Garnier », Opéra national de Paris", "https://www.operadeparis.fr/apropos/theatres-et-ateliers/palais-garnier")],
  "sacre-coeur": [S("« Basilique du Sacré-Cœur (18e) », diocèse de Paris", "https://dioceseparis.fr/Basilique-du-Sacre-Coeur-18e.html")],
  "familistere-guise": [S("Notice Mérimée IA02000890 (Inventaire général, Hauts-de-France), POP, ministère de la Culture", "https://pop.culture.gouv.fr/notice/merimee/IA02000890")],
  verdun: [S("« Historique du Mémorial », Mémorial de Verdun", "https://memorial-verdun.fr/en/ressources/ressources-historiques/historique-du-memorial")],
  "memorial-shoah": [
    S("« The history of the Shoah Memorial », Mémorial de la Shoah", "https://www.memorialdelashoah.org/en/the-memorial/presentation/the-history-of-the-shoah-memorial.html"),
    S("Dossier de présentation institutionnel, Mémorial de la Shoah (PDF, 2024)", "https://memorialdelashoah.org/wp-content/uploads/2024/06/pre_dp_mds_instit.pdf"),
  ],
  debarquement: [S("« Discover the history of Normandy American Cemetery », American Battle Monuments Commission", "https://www.abmc.gov/history/discover-the-history-of-normandy-american-cemetery")],
  "centre-pompidou": [S("Dossier ressources « Architecture du Centre Pompidou », chronologie (PDF, 2023)", "https://www.centrepompidou.fr/fileadmin/user_upload/dossier-ressources-architecture-centre-pompidou-chrono_20230829.pdf")],
  mucem: [S("Plaquette institutionnelle du Mucem (PDF)", "https://admin.mucem.org/wp-content/uploads/2025/06/mucem_plaquette_institutionnelle_fr.pdf")],
  "memorial-acte": [S("« Mémorial ACTe : formes et mémoires », service éducatif du Mémorial ACTe, académie de Guadeloupe (PDF)", "https://pedagogie.ac-guadeloupe.fr/sites/default/files/File/obroutin/macte_-formes_et_memoires.pdf")],
};

// Fiches restées sur Wikipédia : ce qui manque. `couvertes` : étapes entièrement couvertes.
export const conservees = {
  lascaux: { raison: "La page du ministère ne s'affiche qu'avec JavaScript : aucun texte lisible, aucune étape vérifiable." },
  carnac: { raison: "Fiche pratique : seul « le plus grand ensemble mégalithique de ce type au monde » ; chiffres, datation, tumulus, clôture de 1991 et UNESCO 2025 absents." },
  "pont-du-gard": { raison: "Hauteur, 50 km, pente de 25 cm/km et Pont Pitot présents ; manquent « première moitié » du Ier siècle, sources d'Eure, calcaire posé sans mortier, fin d'usage au VIe siècle, Napoléon III, classement 1840 et UNESCO 1985." },
  "arenes-nimes": { raison: "34 gradins, chevaliers des Arènes, démolitions du XIXe et classement 1840 présents ; manquent la date (vers 90), les dimensions, 1863, les corridas et la restauration de 2009 ; capacité « environ 25 000 »." },
  fourviere: { raison: "10 000 places et Nuits de Fourvière présents ; fondation de 43 av. J.-C., Auguste, dégagement de 1933, 1946, musée et UNESCO 1998 absents ; la page dit « partiellement reconstruit »." },
  alesia: { raison: "Deux lignes de César et fouilles 1861-1865 et 1991-1997 présentes ; Mandubiens, ville gallo-romaine, statue de Millet, Histoire de Jules César et MuséoParc absents." },
  vezelay: { raison: "Bernard en 1146 devant Louis VII et Aliénor, 1190, tympan, Viollet-le-Duc et UNESCO 1979 présents ; Girart de Roussillon, 31 mars, reliques de Provence et « une des quatre routes » absents." },
  cluny: { raison: "910, Bernon, abbés, 1088 et 1130 présents ; « millier de monastères », 180 m, Saint-Pierre de Rome, vente de 1798, clocher de l'Eau-bénite, ENSAM et CMN absents." },
  chartres: { raison: "Incendie de 1194, vitraux du XIIIe, voile de la Vierge, labyrinthe et dédicace de 1260 présents ; 876, arcs-boutants, bleu de Chartres, sacre d'Henri IV, UNESCO 1979 et restauration de 2009 absents." },
  carcassonne: { raison: "3 km, 52 tours, siège d'août 1209, traité des Pyrénées, Cros-Mayrevieille, Mérimée et restauration de 1853 présents ; reddition de Raimond-Roger Trencavel et inscription de 2026 absentes.",
    couvertes: { "étape 3": "« devant la proximité du royaume d'Aragon » ; « À l'annexion du Roussillon par la France de Louis XIV (1659, Traité des Pyrénées) » ; « perd définitivement son rôle défensif »." } },
  "mont-saint-michel": { raison: "Aubert, Richard Ier, Merveille, sièges anglais et UNESCO 1979 présents ; date de l'apparition (710 sur la page), prison, classement 1862, statue de Frémiet et date du pont-passerelle absentes ou divergentes." },
  "saint-sernin": { raison: "Reliques de Saturnin, brique et pierre, autel consacré par Urbain II en 1096, déambulatoire et Viollet-le-Duc (1860) présents ; martyre vers 250, via Tolosana, UNESCO 1998 absents ; début du chantier daté de 1070." },
  "chateau-ducs-bretagne": { raison: "Page de ressources sans texte historique : aucune étape vérifiable." },
  bonifacio: { raison: "Seul le siège de 1420 (escalier) figure, présenté comme une légende ; aucune autre étape." },
  chambord: { raison: "1519, escalier à double hélice et Léonard de Vinci présents ; Marignan, forêt de Boulogne, Charles Quint, Molière, 1939, domaine et UNESCO absents ; la page fait finir le chantier sous Henri II." },
  chenonceau: { raison: "Galerie de Catherine de Médicis, hôpital et ligne de démarcation présents ; achat de 1513, saisie de 1535, dates 1940-1942, classement 1840, Menier en 1913 et UNESCO absents ; Bohier « contrôleur général des Finances ».",
    couvertes: { "étape 3": "« sa veuve la reine Catherine de Médicis, se fit restituer le château » ; « En 1576 […] Catherine de Médicis fait construire […] une galerie sur le pont », « inaugurée en 1577 », à double étage." } },
  fontainebleau: { raison: "1528, Rosso et Primatice, Pie VII (1812-1814), abdication et « vraie demeure des rois, la maison des siècles » présents ; Louis VII et Becket, galerie François Ier, école de Fontainebleau, édit de 1685, 20 avril, cour des Adieux et UNESCO 1981 absents." },
  versailles: { raison: "Pavillon de 1623 et château de 1631, 1661, 1682, 1789, 1871, 1919 et musée de 1837 présents ; Le Brun, Le Nôtre, Hardouin-Mansart, galerie des Glaces, 6 mai, étiquette, États généraux et UNESCO 1979 absents.",
    couvertes: { "étape 1": "Fin 1623, le roi décide de construire un petit pavillon de chasse ; il décide de le reconstruire en 1631, « a hunting lodge of brick and stone »." } },
  "vaux-le-vicomte": { raison: "Fouquet surintendant, arrestation, saisie des collections et Sommier (1875) présents ; Le Vau, Le Brun, Le Nôtre, dates du chantier, fête du 17 août, Molière, Nantes, d'Artagnan, Pignerol et famille de Vogüé absents." },
  pantheon: { raison: "Vœu de Louis XV, croix grecque, 1764, Rondelet, décret du 4 avril 1791, Mirabeau, Victor Hugo, Foucault, Jean Moulin et Marie Curie présents ; Metz, 1758, Soufflot (mort en 1780), Voltaire en juillet, Rousseau, Simone Veil et Joséphine Baker absents.",
    couvertes: { "étape 4": "« d'incessants changements de fonction, oscillant entre lieu de culte catholique et temple laïque » ; « à l'occasion de la mort de Victor Hugo, le Panthéon est rendu par la IIIe République à la célébration des grands hommes » ; pendule de Foucault, 31 mars 1851." } },
  "arc-de-triomphe": { raison: "Première pierre du 15 août 1806, arrêt du chantier, inauguration du 29 juillet 1836, 50 m et relief de Rude présents ; février 1806, Louis-Philippe, Soldat inconnu, flamme, Victor Hugo, défilés et CMN absents." },
  "tour-eiffel": { raison: "Page d'accueil historique sans faits vérifiables (aucune date, aucun nom, aucun chiffre de la fiche)." },
  "opera-garnier": { raison: "Orsini, concours de 1861 (Garnier, 35 ans), première pierre de 1862, nappe d'eau, siège de Paris, 5 janvier 1875, Chagall (1964) et classement 1923 présents ; Haussmann, cuve, Mac Mahon, escalier, Gaston Leroux, danse et Bastille absents ; la page fait reprendre les travaux en 1872." },
  "sacre-coeur": { raison: "Vœu de catholiques, style romano-byzantin, Abadie et consécration de 1919 présents ; Legentil, Rohault de Fleury, loi de 1873, Commune, 1914, 1923 et classement de 2022 absents ; la page date le début des travaux de 1876." },
  "familistere-guise": { raison: "Notice d'inventaire : aucun paragraphe couvert ; Palais social daté de 1859-1879, association propriétaire à partir de 1880." },
  verdun: { raison: "Réouverture du 21 février 2016 présente ; bataille, Fleury, ossuaire, 1984 absents ; la page attribue l'initiative à la fédération « Ceux de Verdun » (Genevoix n'intervient qu'à partir de 1959).",
    couvertes: { "étape 5": "« On 21 February 2016, a larger, fully renovated Memorial opened to mark the centenary of the battle » ; il veut « balance the French and German viewpoints »." } },
  "memorial-shoah": { raison: "CDJC (Grenoble, 1943), rue Geoffroy-l'Asnier, crypte, inauguration du 25 janvier 2005 par Jacques Chirac, mur des Noms (76 000), activités et Drancy (2012) présents ; Marais, 11 000 enfants, mur des Justes en 2005 et présidence de Simone Veil absents ; 1956 : « Tombeau » et non « Mémorial » du martyr juif inconnu.",
    couvertes: {
      "étape 1": "« Dès la création du CDJC en 1943 dans la clandestinité » ; Isaac Schneersohn réunit des militants « à son domicile grenoblois » ; un centre qui « rassemblerait des preuves de la persécution des Juifs ».",
      "étape 4": "« expositions temporaires », « ateliers pédagogiques », « formations pour les enseignants » ; « En septembre 2012 […] Situé en face de la cité de la Muette qui servit […] de camp d'internement ».",
    } },
  debarquement: { raison: "6 juin 1944, cinq plages et cimetière au-dessus d'Omaha présents ; Overlord, 150 000 hommes, pertes, fin août, 9 386 tombes (« almost 9,400 »), Arromanches, cérémonies et candidature UNESCO absents." },
  "centre-pompidou": { raison: "1969, lauréats de 1971 (Franchini, Piano, Rogers), 31 janvier 1977, mort de Pompidou, MNAM, Ircam et fermeture en 2025 présents ; bibliothèque, nationalités, couleurs, BPI, Metz, désamiantage et 2030 absents." },
  mucem: { raison: "Juin 2013, J4 de Ricciotti et Carta, fort Saint-Jean, ATP et Rivière, premier transfert d'un musée national en région, Marseille-Provence 2013 et prix de 2015 présents ; 7 juin, François Hollande, moucharabieh, date de la tour du roi René absents ; la page parle de « cube minéral », non de verre.",
    couvertes: { "étape 5": "« le prix du Musée 2015 du Conseil de l'Europe »." } },
  "memorial-acte": { raison: "Aucun paragraphe couvert ; la page cite d'autres équipes d'architectes et des « boîtes de granit noir »." },
};

// Écarts entre une page consultée et la fiche : à trancher en V3.3 (2 sources indépendantes).
// Aucun texte modifié dans ce lot.
export const divergences = [
  ["memorial-acte", "Architectes : « Pascal Berthelot, Mickaël Marton et Jean-Michel Mocka-Célestine » (fiche) ; « Pascal Berthelot, Atelier Doré-Marton, Atelier Marc Mimram » (service éducatif du Mémorial ACTe). Façade : « fragments de quartz » (fiche) ; « boîtes de granit noir » (même page)."],
  ["verdun", "Initiative : « À l'initiative de l'écrivain Maurice Genevoix » (fiche) ; fédération « Ceux de Verdun » et Gustave Durassié, Genevoix à partir de 1959 (site du Mémorial)."],
  ["memorial-shoah", "1956 : « Mémorial du martyr juif inconnu » (fiche) ; « Inauguration du Tombeau du martyr juif inconnu », le nom de Mémorial venant ensuite (dossier institutionnel du Mémorial)."],
  ["familistere-guise", "Achèvement : « L'ensemble est achevé en 1884 » (fiche) ; Palais social construit de 1859 à 1879 (Inventaire général) ; à vérifier pour l'ensemble (écoles, théâtre, piscine)."],
  ["mont-saint-michel", "Apparition à Aubert : 708 (fiche, « selon la tradition ») ; 710 (Larousse)."],
  ["saint-sernin", "Début du chantier roman : « Vers 1080 » (fiche) ; « projetés ou avaient commencé dès 1070 » (Universalis)."],
  ["opera-garnier", "Reprise du chantier : « il reprend après l'incendie de l'ancien opéra Le Peletier, en 1873 » (fiche) ; reprise en 1872, avant l'incendie d'octobre 1873, qui accélère les travaux (Opéra national de Paris)."],
  ["chambord", "Achèvement : « Louis XIV fait achever les travaux » (fiche) ; construction terminée sous Henri II (Universalis)."],
  ["chenonceau", "Thomas Bohier : « receveur des finances » (fiche) ; « Contrôleur général des Finances » (guide officiel)."],
  ["fontainebleau", "Durée : « pendant sept siècles, de Louis VII à Napoléon III » (fiche) ; « more than eight centuries », « 900 years » (site du château, qui compte depuis les premiers séjours royaux)."],
  ["mucem", "Bâtiment : « cube de verre enveloppé d'une résille de béton fibré » (fiche) ; « cube minéral » enserré d'une « fine résille de béton » (plaquette du Mucem)."],
  ["fourviere", "« entièrement dégagé et restauré à partir de 1933 » (fiche) ; « partially rebuilt during the first half of the twentieth century » (Lugdunum)."],
  ["sacre-coeur", "« La première pierre est posée en 1875 » (fiche) ; « Commencée en 1876 » (diocèse de Paris) ; pose de la pierre et début des travaux peuvent différer."],
  ["chartres", "Vitraux : « environ 2 600 m² » (fiche) ; « une surface de plus de 2000 m² » pour 172 vitraux (Larousse) : compatible, chiffre à sourcer."],
];
