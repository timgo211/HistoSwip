// Lot V3.1c (15/12/2026) : sources académiques ciblées de l'onglet Régions.
// Règle (inchangée depuis la V3.1) : une carte ne change de source que si la nouvelle page,
// lue en entier (WebFetch, partie en accès libre), contient TOUS ses faits (récit : date,
// titre et texte ; quiz : question, bonne réponse et explication). Aucun texte de carte n'est
// modifié. Un fait seulement implicite, approché, au conditionnel ou divergent compte comme absent.
// Cible : 95 cartes sur 865 (13 premières cartes de région, 12 chefs-lieux, 65 événements de
// portée nationale, 5 cartes structurantes). Les 770 autres restent sur Wikipédia (lot V3.1d).
// `node tools/build-regions.mjs` applique ce fichier, refuse une carte ciblée sans décision
// et écrit le « Bilan du lot V3.1c » dans SOURCES.md.

const L = (titre, url) => ({ label: `« ${titre} », Encyclopédie Larousse`, url, kind: "encyclopédie" });

// Cartes ciblées, par catégorie.
export const cibles = {
  accueil: ["ara-1", "bfc-1", "bre-1", "cvl-1", "cor-1", "ges-1", "hdf-1", "idf-1", "nor-1", "naq-1", "occ-1", "pdl-1", "pac-1"],
  chefsLieux: ["ara-3", "d21-8", "bre-9", "cvl-4", "d2A-1", "ges-10", "d59-1", "nor-4", "d33-1", "d31-3", "pdl-3", "pac-2"],
  evenements: ["ara-2", "ara-4", "ara-5", "ara-6", "ara-8", "ara-9", "ara-10", "bfc-3", "bfc-4", "bfc-6", "bfc-7", "bfc-9", "bre-2", "bre-3", "bre-4", "bre-5", "bre-8", "cvl-3", "cvl-7", "cvl-10", "cor-3", "cor-4", "cor-6", "cor-8", "ges-2", "ges-3", "ges-6", "ges-7", "ges-8", "ges-9", "hdf-2", "hdf-4", "hdf-5", "hdf-8", "hdf-9", "hdf-10", "idf-3", "idf-4", "idf-5", "idf-6", "idf-7", "idf-8", "idf-10", "nor-2", "nor-3", "nor-5", "nor-8", "naq-2", "naq-3", "naq-4", "naq-6", "naq-9", "occ-3", "occ-4", "occ-5", "occ-6", "occ-7", "occ-9", "pdl-4", "pdl-9", "pac-4", "pac-5", "pac-6", "pac-7", "pac-9"],
  structurantes: ["bfc-5", "cvl-2", "cvl-6", "bre-7", "ges-4"],
};

// Nouvelles sources (une clé par carte : les clés Wikipédia partagées restent intactes).
export const sources = {
  "v31c-pdl3": L("édit de Nantes", "https://www.larousse.fr/encyclopedie/divers/%C3%A9dit_de_Nantes/134720"),
  "v31c-nor5": L("sainte Jeanne d'Arc", "https://www.larousse.fr/encyclopedie/personnage/sainte_Jeanne_dArc/125788"),
  "v31c-naq3": L("Aliénor d'Aquitaine", "https://www.larousse.fr/encyclopedie/personnage/Ali%C3%A9nor_dAquitaine/104832"),
  "v31c-cvl6": L("Léonard de Vinci", "https://www.larousse.fr/encyclopedie/personnage/L%C3%A9onard_de_Vinci/129493"),
  "v31c-idf5": L("la Saint-Barthélemy", "https://www.larousse.fr/encyclopedie/divers/la_Saint-Barth%C3%A9lemy/142107"),
  "v31c-idf8": L("Napoléon III", "https://www.larousse.fr/encyclopedie/personnage/Napol%C3%A9on_III/134750"),
  "v31c-occ7": L("Lourdes", "https://www.larousse.fr/encyclopedie/ville/Lourdes_65100/130488"),
  "v31c-bre2": L("Anne de Bretagne", "https://www.larousse.fr/encyclopedie/personnage/Anne_de_Bretagne/105575"),
  "v31c-bre5": L("révolte du papier timbré", "https://www.larousse.fr/encyclopedie/divers/r%C3%A9volte_du_papier_timbr%C3%A9/180595"),
  "v31c-ges2": L("serment de Strasbourg", "https://www.larousse.fr/encyclopedie/divers/serment_de_Strasbourg/145310"),
};

// Cartes remplacées : [clé de la nouvelle source, passages qui couvrent la carte].
export const remplacees = {
  "pdl-3": ["v31c-pdl3", "« signé par Henri IV à Nantes le 13 avril 1598 » ; « définit les droits des protestants en France » ; « la liberté de culte dans deux localités par bailliage » ; « mit fin aux guerres de Religion »"],
  "nor-5": ["v31c-nor5", "« Jeanne est faite prisonnière […] livre aussitôt à Jean de Luxembourg » ; tribunal présidé par Cauchon, « soutien déterminé des Anglais », choisi par « le duc de Bedford » (tribunal d'Inquisition) ; « qui la font périr le 30 mai sur le bûcher […] sur la place du Vieux-Marché, à Rouen »"],
  "naq-3": ["v31c-naq3", "« Aliénor hérite du duché d'Aquitaine » ; « on la marie au prince Louis, fils du roi de France » ; « Aliénor épouse Henri Plantagenêt en 1154 » ; « Henri II Plantagenêt devient roi d'Angleterre et réunit au domaine anglais l'Aquitaine qu'Aliénor lui a apportée en dot »"],
  "cvl-6": ["v31c-cvl6", "François Ier « l'invite à sa cour » ; « manoir du Cloux (actuel château du Clos-Lucé), près du château d'Amboise » ; « C'est au Clos-Lucé qu'il s'éteindra le 2 mai 1519 »"],
  "idf-5": ["v31c-idf5", "« Massacre de protestants qui eut lieu principalement à Paris le 24 août 1572 » ; « Aux premières heures du 24 août » ; « quelque 3 000 victimes » ; venus à Paris « pour le mariage d'Henri de Navarre (futur Henri IV) avec Marguerite de Valois (18 août) »"],
  "idf-8": ["v31c-idf8", "« Napoléon III passa aux actes en assignant au baron Haussmann, préfet de la Seine de 1853 à 1870, la tâche de transformer la ville » ; « Haussmann fit percer de larges artères »"],
  "occ-7": ["v31c-occ7", "« une enfant de quatorze ans, Bernadette Soubirous, eut près de la grotte de Massabielle 18 fois la vision » (1858) d'« une dame vêtue de blanc qui se déclara être « l'Immaculée Conception » » ; « le pèlerinage marial de Lourdes est l'un des plus importants du monde »"],
  "bre-2": ["v31c-bre2", "duchesse de Bretagne ; « Anne accepte d'épouser [Charles VIII] (1491) » ; « se remarie-t-elle avec [Louis XII] (1499) »"],
  "bre-5": ["v31c-bre5", "« révolte des Bonnets rouges » ; « en juillet 1675 » ; nouvelles charges : « une taxe sur le tabac et la vaisselle d'étain », « la création d'un papier timbré spécial » ; « Le mouvement gagna rapidement les campagnes de Basse-Bretagne » (paysans) ; « Cette révolte fut impitoyablement réprimée »"],
  "ges-2": ["v31c-ges2", "Louis le Germanique et Charles le Chauve « se rencontrèrent à Strasbourg » le « 14 février 842 » ; serments prononcés « en langue tudesque » et « en langue romane » ; ils « constituent les plus anciens monuments des langues française et allemande »"],
};

// Cartes restées sur Wikipédia : ce qui manque dans la meilleure page lue.
export const conservees = {
  "ara-1": "Larousse « grotte Chauvet » : Ardèche, lions, rhinocéros, chevaux, 1994 présents ; « parmi les plus anciennes » et 36 000 ans absents",
  "bfc-1": "Larousse « Alésia » et « Vercingétorix » : « scelle la conquête de la Gaule » absent ; « chef arverne » absent de la notice Alésia",
  "bre-1": "Larousse « Carnac » : Morbihan, près de 2 800 menhirs présents ; plusieurs kilomètres, Néolithique absents",
  "cvl-1": "Larousse « Vercingétorix » : Avaricum, Bourges, Bituriges absents",
  "cor-1": "Larousse « Filitosa » : statues-menhirs et âge du bronze présents ; Corse-du-Sud, visages, armes, « parmi les plus célèbres » absents",
  "ges-1": "Larousse « Clovis » : baptême « à Reims » non explicite ; Reims ville du sacre absent",
  "hdf-1": "Larousse « Clovis » : Soissons et Seine présents ; 486 et « dernier représentant du pouvoir romain » absents",
  "idf-1": "Larousse « Lutèce » : « capitale des Parisii, qui est devenue Paris » présent ; gallo-romaine, île de la Cité, rive gauche, origine du nom absents",
  "nor-1": "Larousse « Le Mont-Saint-Michel » : la page date la fondation d'Aubert de 710 (carte : 708), cf. V3.1b-suite",
  "naq-1": "Larousse « Lascaux » : Dordogne, 1940, fermeture présents ; « centaines de peintures et gravures » absent",
  "occ-1": "Larousse « Tautavel » : la page date le crâne de 1971 d'un niveau « de plus de 300 000 ans » (divergence avec 450 000 ans)",
  "pdl-1": "Larousse « Fontevraud-l'Abbaye » : 1101 et Robert d'Arbrissel présents ; Henri II, Richard, Aliénor non nommés (« premiers souverains Plantagenêts »)",
  "pac-1": "Larousse « grotte Cosquer » : Marseille, 37 m présents ; mains négatives, datations absentes ; la page date l'« invention » de 1991 (carte : entrée trouvée en 1985)",
  "ara-3": "Larousse « Lyon » : « Trois Gaules » absent (page : « capitale des Gaules (caput Galliarum) »)",
  "d21-8": "Larousse Dijon « le palais ducal fit l'objet d'une reconstruction » sans date ; 1365 et tour Neuve absents",
  "bre-9": "Larousse Rennes « gravement endommagé par un incendie en 1994 » ; marins-pêcheurs et fusée de détresse absents",
  "cvl-4": "Larousse « sainte Jeanne d'Arc » : siège levé le 8 mai présent ; « première grande victoire » absent",
  "d2A-1": "Larousse Ajaccio « la maison Bonaparte, où naquit le futur Napoléon Ier » ; don de 1923 par Victor Napoléon absent",
  "ges-10": "Larousse Parlement européen : siège de Strasbourg et sessions plénières absents",
  "d59-1": "Larousse « Louis XIV » : siège de Lille absent",
  "nor-4": "Larousse « Philippe II Auguste » : perte de la Normandie par Jean présente ; prise de Rouen en 1204 absente",
  "d33-1": "Larousse Bordeaux « Christianisée au ive s. […] elle devient la métropole de l'Aquitaine Seconde (370-508) » : « métropole », dans une phrase sur la christianisation, peut désigner le siège archiépiscopal ; « chef-lieu » non explicite (non retenu)",
  "d31-3": "Larousse Toulouse : « maison commune » des consuls, le Capitole, érigée « début du xiiie s. » ; 1190 absent (divergence)",
  "pac-2": "Larousse Phocée « Fondation de Massalia (Marseille) par des Ioniens de Phocée », datation « VIe s. avant J.-C. » seulement ; « vers 600 » absent",
  "ara-2": "Larousse « Vercingétorix » : « près de l'actuelle Clermont-Ferrand » absent (page : juin 52, oppidum de Gergovie, siège levé)",
  "ara-4": "Larousse « Urbain II » : prédication de 1095 au concile de Clermont présente ; concile « réuni par Urbain II » absent",
  "ara-5": "Larousse « Lyon » : tarif minimum, « premières grandes insurrections ouvrières » absents",
  "ara-6": "Larousse « Napoléon III » : cession de 1860 présente ; traité de Turin comme cause et plébiscite absents",
  "ara-8": "Larousse JO Chamonix 1924 : « Semaine internationale des sports d'hiver » et requalification CIO 1925 absentes",
  "ara-9": "Larousse gouvernement de Vichy : Allier absent ; Larousse Vichy (ville) : Allier + « capitale de l'État français de 1940 à 1944 » mais Pétain/collaboration absents",
  "ara-10": "Larousse « Lyon » : Moulin, Caluire, Dugoujon absents",
  "bfc-3": "Larousse « Cluny » : 909/910, Guillaume d'Aquitaine, « plus vaste édifice religieux de l'Occident médiéval » présents ; Saint-Pierre de Rome absent",
  "bfc-4": "Larousse « Cîteaux » : Côte-d'Or, 1098, Robert présents ; « berceau de l'ordre » et rayonnement par Bernard absents",
  "bfc-6": "Larousse « Charles le Téméraire » : « meurt en 1477 devant Nancy au cours d'une escarmouche » ; janvier, bataille, duc de Lorraine, « dernier grand duc » absents",
  "bfc-7": "Larousse « Louis XIV » : conquête et Nimègue présents ; la page date la paix de Nimègue « 1678-1679 », sans dater la cession de la Franche-Comté",
  "bfc-9": "Larousse « Nicéphore Niépce » : 1827, Saint-Loup-de-Varennes, vue de la fenêtre présents ; « Point de vue du Gras », Saône-et-Loire absents",
  "bre-3": "Larousse « Anne de Bretagne » : union de 1532, privilèges, parlement absents",
  "bre-4": "Larousse « Jacques Cartier » : « le Malouin », 20 avril 1534 présents ; port de départ non nommé",
  "bre-8": "Larousse « Amoco Cadiz » : pétrolier, 1978, Finistère, « plus de 400 km de rivage » présents ; Portsall et « marée noire » absents",
  "cvl-3": "Larousse « cathédrale Notre-Dame de Chartres » : « chef-d'œuvre de l'art gothique » et vitraux du XIIIe présents ; Belle Verrière absente",
  "cvl-7": "Larousse « Chambord » : 1519, Loir-et-Cher, escalier présents ; la page rattache Léonard de Vinci à la symétrie du château, pas à l'escalier",
  "cvl-10": "Larousse « sainte Jeanne d'Arc » et « guerre de Cent Ans » : « roi de Bourges » et sacre de 1429 présents ; règne « depuis le Berry » absent",
  "cor-3": "Larousse : pas d’article « Pascal Paoli » (seulement une image) ; aucune autre page lue ne couvre la carte",
  "cor-4": "Larousse Louis XV « achetée à Gênes (1768) », traité de Versailles absent",
  "cor-6": "Larousse Napoléon Ier / Ajaccio : 15 août absent ; Ajaccio date la réunion 1768",
  "cor-8": "Larousse de Gaulle : fait corse absent",
  "ges-3": "Larousse « sainte Jeanne d'Arc » : « aux confins de la Champagne et de la Lorraine » absent",
  "ges-6": "Larousse « Révolution française » : 20 septembre et République du lendemain présents ; Marne et arrêt de l'invasion absents",
  "ges-7": "Larousse « Première Guerre mondiale » : traité de Francfort, Moselle absents",
  "ges-8": "Larousse « Première Guerre mondiale » : Meuse présente ; durée de dix mois et symbole absents",
  "ges-9": "Larousse « Struthof » : mai 1941 présent ; « seul camp » absent ; divergence : « On estime que 22 000 déportés y moururent » (carte : environ 17 000)",
  "hdf-2": "Larousse « bataille de Bouvines » et « Philippe II Auguste » : 27 juillet 1214 présent ; « entre Lille et Tournai » absent",
  "hdf-4": "Larousse « guerre de Cent Ans » : prise de Calais par Édouard III et 1558 présents ; « bourgeois de Calais » et 1346 absents",
  "hdf-5": "Larousse « guerre de Cent Ans » : 25 octobre 1415 présent ; Pas-de-Calais, Henri V, archers absents",
  "hdf-8": "Larousse « Première Guerre mondiale » : 1er juillet, Joffre et Haig présents ; Picardie et « plus meurtrières » absents",
  "hdf-9": "Larousse « Première Guerre mondiale » : Rethondes présent ; wagon, forêt de Compiègne, Oise absents",
  "hdf-10": "Larousse « Dunkerque » : 29 mai-4 juin 1940, rembarquement de 338 000 soldats dont 110 000 Français présents ; opération Dynamo et corps expéditionnaire britannique absents",
  "idf-3": "Larousse Saint-Denis (93200) « qui devint la nécropole des rois de France », « Suger fait reconstruire la façade et le chevet », « premier monument gothique » ; « la plupart des rois » absent (quantification non reprise)",
  "idf-4": "Larousse Maurice de Sully « décida la construction de la cathédrale Notre-Dame », première pierre « aurait été posée en 1163 » (conditionnel : non retenu)",
  "idf-6": "Larousse « Louis XIV » et « château de Versailles » : 1682 présent ; « résidence officielle du roi » et « siège du gouvernement » absents",
  "idf-7": "Larousse « Révolution française » : prise du 14 juillet présente ; « symbole de l'arbitraire royal » et fête nationale de 1880 absents",
  "idf-10": "Larousse de Gaulle : détails absents",
  "nor-2": "Larousse « Rollon » : 911, Saint-Clair-sur-Epte, Charles le Simple présents ; Rouen absent (« basse vallée de la Seine »)",
  "nor-3": "Larousse « bataille de Hastings » : 1066 et victoire de Guillaume présents ; traversée de la Manche et tapisserie de Bayeux absentes",
  "nor-8": "Larousse de Gaulle : détails absents",
  "naq-2": "Larousse « Charles Martel » : 732, maire du palais, Abd al-Rahman présents ; « entre Tours et Poitiers » absent (« aux environs de Poitiers »)",
  "naq-4": "Larousse « guerre de Cent Ans » : 17 juillet 1453 présent ; Gironde, chute de Bordeaux, Guyenne absents",
  "naq-6": "Larousse « Richelieu » : digue et capitulation du 28 octobre 1628 présentes ; digue pour « affamer » la ville absente (la page : contre les vaisseaux anglais)",
  "naq-9": "Larousse « Oradour-sur-Glane » : 10 juin 1944, Haute-Vienne, Das Reich présents ; village en ruine conservé absent",
  "occ-3": "Larousse « Carcassonne » : cité et Viollet-le-Duc présents ; double enceinte, tours, XIXe siècle absents",
  "occ-4": "Larousse « Béziers » : sac de 1209 et massacre présents ; 22 juillet absent",
  "occ-5": "Larousse « Montségur » : Ariège et chute en 1244 présents ; capitulation, long siège, plus de deux cents cathares brûlés absents",
  "occ-6": "Larousse « canal du Midi » et « Pierre Paul Riquet » : construction 1666-1681 et mort en 1680 présentes ; « conçoit » absent, Garonne reformulé (Toulouse-Sète)",
  "occ-9": "Larousse : aucun article sur la révolte des vignerons de 1907 ni sur Marcelin Albert (recherches « Marcelin Albert », « révolte des vignerons 1907 »)",
  "pdl-4": "Larousse « Révolution française » : Vendée et « armées catholiques et royales » présents ; début en 1793 et affrontement avec les troupes républicaines seulement implicites",
  "pdl-9": "Larousse Nantes : « commerce triangulaire avec la traite des Noirs » sans chiffres ; premier port négrier, 1 744 expéditions, 41 % et mémorial absents",
  "pac-4": "Larousse « palais des Papes » : Palais Vieux sous Benoît XII, « papes avignonnais » présents ; « immense » et résidence explicite absents",
  "pac-5": "Larousse Provence « qui meurt dès 1481 en léguant la Provence à la France » ; legs au roi Louis XI et union au royaume absents",
  "pac-6": "Larousse « Révolution française » : fédérés marseillais absents",
  "pac-7": "Larousse « Napoléon III » : plébiscite et Alpes-Maritimes absents",
  "pac-9": "Larousse de Gaulle : détails absents",
  "bfc-5": "Larousse « Beaune » : hôtel-Dieu fondé par Rolin en 1443 présent ; Guigone de Salins, 1859 absents",
  "cvl-2": "Larousse : aucun article « saint Martin de Tours » trouvé par la recherche",
  "bre-7": "Larousse « usine marémotrice de la Rance » : de Gaulle, 45 ans absents ; la page date l'usine de 1967 (carte : 1966)",
  "ges-4": "Larousse « Stanislas Leszczynski » : beau-père de Louis XV présent ; duc de Lorraine, place Stanislas absents",
};
// Écarts relevés entre Larousse et les cartes (aucun texte modifié : une seule source ne
// suffit pas ; à trancher en V3.3 avec 2 sources indépendantes). Repris dans AUDIT.md et MANQUES.md.
export const divergences = [
  { carte: "ges-9", sujet: "Struthof : nombre de morts", carte_dit: "environ 17 000", source: "« On estime que 22 000 déportés y moururent » (Larousse, « Struthof »)" },
  { carte: "occ-1", sujet: "Tautavel : âge du crâne", carte_dit: "450 000 ans", source: "crâne trouvé dans un niveau « de plus de 300 000 ans » (Larousse, « Tautavel »)" },
  { carte: "pac-1", sujet: "Cosquer : découverte", carte_dit: "entrée trouvée en 1985", source: "« Inventée en 1991 » (Larousse, « grotte Cosquer »)" },
  { carte: "bre-7", sujet: "Usine marémotrice de la Rance : mise en service", carte_dit: "1966", source: "1967 (Larousse, « usine marémotrice de la Rance »)" },
  { carte: "nor-1", sujet: "Mont-Saint-Michel : fondation par Aubert", carte_dit: "708", source: "710 (Larousse, « Le Mont-Saint-Michel » ; déjà noté en V3.1b-suite)" },
  { carte: "bfc-7", sujet: "Franche-Comté : paix de Nimègue", carte_dit: "1678", source: "paix de Nimègue datée « 1678-1679 » (Larousse, « Louis XIV »)" },
  { carte: "idf-4", sujet: "Notre-Dame de Paris : début du chantier", carte_dit: "lancé en 1163", source: "première pierre qui « aurait été posée en 1163 » (conditionnel, Larousse, « Maurice de Sully »)" },
  { carte: "d31-3", sujet: "Toulouse : construction du Capitole", carte_dit: "débute en 1190", source: "« maison commune » des consuls érigée « début du xiiie s. » (Larousse, « Toulouse »)" },
  { carte: "naq-6", sujet: "Siège de La Rochelle : rôle de la digue", carte_dit: "digue pour affamer la ville", source: "digue contre les vaisseaux anglais (Larousse, « Richelieu »)" },
];
