// Lot V4.3 (15/12/2026) : traitement des divergences restantes de MANQUES.md (D6, D11 à D19, D21).
// Règle de Tim pour ce lot : 2 sources indépendantes confirment la fiche → maintenue ; 2 sources
// confirment l'autre valeur → corrigée ; sinon, correction seulement si au moins une source
// secondaire fiable et récente tranche (signalé ⚠️ dans le rapport), et à défaut documentation.
// Pages lues par WebFetch le 15/12/2026 ; passages cités entre guillemets (ou résumés quand la
// page est en anglais). Même format que tools/sources/divergences-v33-suite.mjs.
// Appliqué par tools/build-lieux.mjs (textes vérifiés, sources ajoutées aux étapes) ;
// tools/verif-textes.mjs et tools/build-manques.mjs le lisent.

const S = (label, url) => ({ label, url });

export const sources = {
  // Mémorial ACTe (D6)
  "v43-acte-educatif": S("« Mémorial ACTe : formes et mémoires », service éducatif du Mémorial ACTe, académie de Guadeloupe (PDF)", "https://pedagogie.ac-guadeloupe.fr/sites/default/files/File/obroutin/macte_-formes_et_memoires.pdf"),
  "v43-acte-pss": S("« Mémorial ACTe », fiche de l'immeuble FR-97120-49691, PSS-archi", "https://www.pss-archi.eu/immeubles/FR-97120-49691.html"),
  "v43-acte-wallpaper": S("« In memory: Guadeloupe's new Mémorial ACTe remembers the slave trade », Wallpaper* (en anglais)", "https://wallpaper.com/architecture/in-memory-guadeloupes-new-mmorial-acte-remembers-the-slave-trade"),
  // Saint-Sernin (D11)
  "v43-sernin-basilique": S("Dépliant de visite de la basilique Saint-Sernin (basilique-saint-sernin.fr, PDF)", "https://basilique-saint-sernin.fr/wp-content/uploads/2023/02/FR_DEPLIANT_TOURISME_ST_SERNIN_WEB.pdf"),
  "v43-sernin-universalis": S("« Saint-Sernin de Toulouse », Encyclopædia Universalis (introduction)", "https://www.universalis.fr/encyclopedie/saint-sernin-de-toulouse/"),
  "v43-sernin-metropole": S("« Basilique Saint-Sernin », Toulouse Métropole", "https://metropole.toulouse.fr/annuaire/basilique-saint-sernin"),
  // Opéra Garnier (D12)
  "v43-garnier-opera": S("« Palais Garnier », Opéra national de Paris (chronologie)", "https://www.operadeparis.fr/apropos/theatres-et-ateliers/palais-garnier"),
  "v43-garnier-orsay": S("« L'Opéra de Charles Garnier », parcours, musée d'Orsay", "https://www.musee-orsay.fr/fr/ressources/parcours-lopera-de-charles-garnier-80"),
  // Chambord (D13)
  "v43-chambord-officiel": S("« As history unfolds », Domaine national de Chambord (chambord.org, en anglais)", "https://www.chambord.org/en/?p=1516"),
  "v43-chambord-whe": S("« Le château de Chambord », World History Encyclopedia (traduction française)", "https://www.worldhistory.org/trans/fr/1-19055/le-chateau-de-chambord/"),
  // Chenonceau (D14)
  "v43-chenonceau-guide": S("Guide de visite du château de Chenonceau (chenonceau.com, PDF, 2025)", "https://www.chenonceau.com/wp-content/uploads/2025/11/guide-de-visite-FR.pdf"),
  // Fontainebleau (D15)
  "v43-fontainebleau-officiel": S("« Fontainebleau : 900 years of history », château de Fontainebleau (en anglais)", "https://www.chateaudefontainebleau.fr/en/?p=13189"),
  "v43-fontainebleau-francefr": S("« Découvrez le château de Fontainebleau, musée national », France.fr (Atout France)", "https://www.france.fr/fr/article/decouvrez-chateau-fontainebleau-musee-national/"),
  // MuCEM (D16)
  "v43-mucem-pedago": S("« Dossier pédagogique : l'architecture du Mucem », Mucem (PDF)", "https://admin.mucem.org/wp-content/uploads/2025/07/dossier_pedagogique_architecture_mucem.pdf"),
  "v43-mucem-archi": S("« The architecture of the Mucem », Mucem (en anglais)", "https://mucem.org/en/the-architecture-of-the-mucem/"),
  // Théâtre antique de Lyon (D17)
  "v43-lugdunum": S("Dossier « Les théâtres antiques de Fourvière », Lugdunum, musée et théâtres romains (Métropole de Lyon, PDF)", "https://lugdunum.grandlyon.com/content/download/528/3680?version=8"),
  "v43-onlyon": S("« Lugdunum, théâtres romains de Lyon », Only Lyon, office du tourisme (visiterlyon.com)", "https://www.visiterlyon.com/decouvrir/sites-et-monuments/antique/lugdunum-theatres-romains-de-lyon"),
  // Sacré-Cœur (D18)
  "v43-sacrecoeur-paris": S("« Le Sacré-Cœur de Montmartre, qui fête ses 150 ans, n'a pas pris une ride », Ville de Paris (paris.fr)", "https://www.paris.fr/pages/le-sacre-coeur-de-montmartre-qui-fete-ses-150-ans-n-a-pas-pris-une-ride-30567"),
  "v43-sacrecoeur-aleteia": S("« Le Sacré-Cœur de Montmartre fête ses 150 ans », Aleteia, 14 juin 2025", "https://fr.aleteia.org/2025/06/14/video-le-sacre-coeur-de-montmartre-fete-ses-150-ans/"),
  // Chartres (D19)
  "v43-chartres-civ": S("Dossier de presse du Centre international du vitrail (Chartres, PDF)", "https://www.centre-vitrail.org/wp-content/uploads/2023/02/dossier-de-presse-civ.pdf"),
  // Tautavel (D21)
  "v43-tautavel-prefecture": S("« Tautavel : la Caune de l'Arago, poursuite des recherches », préfecture de la région Occitanie, 20 mai 2022 (PDF)", "https://www.prefectures-regions.gouv.fr/occitanie/content/download/95391/609529/file/20220520_Tautavel_-_La_Caune_de_l_Arago_poursuite_des_recherches.pdf"),
  "v43-tautavel-musees": S("« Musée de Préhistoire de Tautavel », Musées d'Occitanie (en anglais)", "https://musees-occitanie.fr/en/musee/musee-de-prehistoire-de-tautavel/"),
  // La Rochelle (D26, suite du 15/12 demandée par Tim)
  "v43-gallica-digue": S("« La digue de Richelieu », blog Gallica, Bibliothèque nationale de France, 3 janvier 2023", "https://gallica.bnf.fr/blog/03012023/la-digue-de-richelieu"),
  "v43-huguet-these": S("Jean-Rémy Huguet, « Dynamique hydro-sédimentaire en milieu portuaire : application au port de plaisance de La Rochelle », thèse de doctorat, La Rochelle Université, 2019, HAL tel-03048354 (p. 8)", "https://theses.hal.science/tel-03048354v1"),
  // Struthof (D20, suite du 15/12 demandée par Tim)
  "v43-cdm-struthof": S("« Site de l'ancien camp de concentration de Natzweiler-Struthof », Chemins de mémoire, ministère des Armées (page en anglais)", "https://www.cheminsdememoire.gouv.fr/fr/node/6701"),
};

// verdict : "corrigée" | "maintenue". signal : correction ou maintien appuyé sur une seule source
// fiable (règle de repli de Tim), à signaler ⚠️ dans le rapport.
export const decisions = [
  {
    id: "D6", sujet: "Mémorial ACTe : architectes et revêtement", ou: ["lieux:memorial-acte"], verdict: "corrigée",
    fiche: "« Conçu par les architectes guadeloupéens Pascal Berthelot, Mickaël Marton et Jean-Michel Mocka-Célestine, le bâtiment noir, couvert de fragments de quartz »",
    divergente: "Service éducatif : « boîtes de granit noir » ; architectes : Pascal Berthelot, Atelier Doré-Marton.",
    preuves: [
      ["v43-acte-educatif", "Architectes : « Pascal Berthelot, Atelier Doré-Marton, Atelier Marc Mimram » (passerelle) ; façade : « boîtes de granit noir »"],
      ["v43-acte-pss", "deux agences : « Atelier d'architecture BMC » (Pascal Berthelot, Jean-Michel Mocka-Célestine) et « Atelier d'architecture Doré & Marton » (Fabien Doré, Michaël Marton) ; « une résille qui protège un écrin »"],
      ["v43-acte-wallpaper", "architectes Berthelot/Mocka-Célestine, groupe d'architectes de Guadeloupe ; volume principal en « black granite » sous une résille de métal ; concept « silver roots on a black box »"],
    ],
    raison: "Le granit noir est confirmé par deux sources indépendantes (service éducatif du Mémorial ; Wallpaper*) ; les « fragments de quartz » ne sont confirmés par aucune. Les architectes sont deux ateliers : BMC (Berthelot, Mocka-Célestine), confirmé par PSS-archi et Wallpaper*, et Doré & Marton, confirmé par PSS-archi et le service éducatif. Le texte nomme désormais les deux ateliers, sans prénom à l'orthographe incertaine (Mickaël ou Michaël).",
    statut: "résolu (correction appliquée)",
  },
  {
    id: "D11", sujet: "Saint-Sernin : début du chantier roman", ou: ["lieux:saint-sernin"], verdict: "acceptée",
    fiche: "« Vers 1080, les chanoines lancent la construction »", divergente: "Universalis : « dès 1070 ».",
    preuves: [
      ["v43-sernin-basilique", "« C'est au début des années 1070 que débute » la construction de l'église actuelle"],
      ["v43-sernin-universalis", "« Les travaux de construction de Saint-Sernin étaient projetés ou avaient commencé dès 1070 »"],
      ["v43-sernin-metropole", "« L'édifice actuel est construit à partir de 1080 en commençant par le chœur et les parties orientales »"],
    ],
    raison: "Pas de consensus : la paroisse et Universalis (avec prudence : « projetés ou avaient commencé ») disent 1070 ; Toulouse Métropole et Wikipédia disent 1080. Les historiens hésitent entre un projet vers 1070 et un chantier vers 1080. Fiche inchangée, divergence documentée.",
    statut: "accepté tel quel (pas de consensus)",
  },
  {
    id: "D12", sujet: "Opéra Garnier : reprise du chantier", ou: ["lieux:opera-garnier"], verdict: "corrigée", signal: true,
    fiche: "« il reprend après l'incendie de l'ancien opéra Le Peletier, en 1873 »", divergente: "Opéra national de Paris : travaux repris en 1872.",
    preuves: [
      ["v43-garnier-opera", "« Le Siège de Paris contraint Charles Garnier à interrompre les travaux. » ; « Quelques restaurations sont effectuées en 1872, puis les travaux reprennent. » ; « Dans la nuit du 28 au 29 octobre, l'Opéra de la rue Le Peletier est détruit par un incendie. »"],
      ["v43-garnier-orsay", "« 1870 : déclaration de guerre entre la France et la Prusse, arrêt des travaux » ; « 1873 : incendie de la salle de la rue Le Peletier, nécessité de terminer le chantier »"],
    ],
    raison: "L'Opéra national de Paris, gestionnaire du palais, date la reprise de 1872, avant l'incendie ; le musée d'Orsay ne date pas la reprise mais fait de l'incendie de 1873 la raison d'achever le chantier. Aucune des deux ne dit que le chantier reprend après l'incendie. Correction minimale : reprise en 1872 (une seule source la date : règle de repli, signalée), achèvement pressé par l'incendie de 1873 (Orsay).",
    statut: "résolu (correction appliquée)",
  },
  {
    id: "D13", sujet: "Chambord : achèvement des travaux", ou: ["lieux:chambord"], verdict: "maintenue",
    fiche: "« Louis XIV fait achever les travaux »", divergente: "Universalis : achèvement sous Henri II.",
    preuves: [
      ["v43-chambord-officiel", "« Only under the reign of Louis XIV is construction finally completed. »"],
      ["v43-chambord-whe", "le château est « en grande partie terminé en 1540 », les dernières ailes « ne furent pas terminées avant la mort de François Ier en 1547 » ; Louis XIV achève l'aile de la chapelle"],
    ],
    raison: "Deux sources indépendantes (le Domaine national de Chambord ; World History Encyclopedia) placent l'achèvement sous Louis XIV. Hérodote attribue à Henri II l'achèvement du mur d'enceinte, ce qui explique sans doute la lecture d'Universalis. Fiche maintenue.",
    statut: "résolu (fiche confirmée)",
  },
  {
    id: "D14", sujet: "Chenonceau : fonction de Thomas Bohier", ou: ["lieux:chenonceau"], verdict: "acceptée",
    fiche: "« Thomas Bohier, receveur des finances »", divergente: "Guide officiel : « contrôleur général des Finances ».",
    preuves: [
      ["v43-chenonceau-guide", "« Contrôleur général des Finances de François 1er »"],
    ],
    raison: "Pas de consensus : le guide du château écrit « contrôleur général des Finances » (titre qui n'existe qu'à partir de 1547, après la mort de Bohier en 1524) ; Wikipédia (en anglais) le dit « général des finances » de Normandie (1497) et trésorier ; aucune source lue ne dit « receveur des finances ». Aucune source académique accessible (Persée, OpenEdition derrière une protection anti-robots). Fiche inchangée, divergence documentée : à relire par un historien (tools/relecture.html).",
    statut: "accepté tel quel (pas de consensus)",
  },
  {
    id: "D15", sujet: "Fontainebleau : durée d'occupation", ou: ["lieux:fontainebleau"], verdict: "acceptée",
    fiche: "« Habité par les souverains pendant sept siècles, de Louis VII à Napoléon III »", divergente: "Site du château : « 900 ans ».",
    preuves: [
      ["v43-fontainebleau-officiel", "titre « 900 years of history » ; le château passe « from the Middle Ages to the 19th century » ; Napoléon III « the last one »"],
      ["v43-fontainebleau-francefr", "« 800 ans de royauté (du XIIème au XIXème siècle) » ; premières traces en 1137"],
    ],
    raison: "Trois décomptes pour trois périodes : 900 ans d'histoire jusqu'à aujourd'hui (site du château), 800 ans « du XIIe au XIXe siècle » (France.fr), sept siècles de Louis VII (1137) à Napoléon III (1870) dans la fiche, qui donne ses bornes. Compatible, fiche inchangée, divergence documentée.",
    statut: "accepté tel quel (divergence documentée)",
  },
  {
    id: "D16", sujet: "MuCEM : « cube de verre »", ou: ["lieux:mucem"], verdict: "acceptée",
    fiche: "« un cube de verre enveloppé d'une résille de béton fibré »", divergente: "Plaquette du Mucem : « cube minéral ».",
    preuves: [
      ["v43-mucem-pedago", "« La façade du cube intérieur, consacré aux expositions, est quant à elle en verre. » ; « Elle sert de filtre en protégeant le cube intérieur du Mucem »"],
      ["v43-mucem-archi", "« This cube of elegant concrete lace forms a perfect 72-metre square » ; « a mineral writing »"],
    ],
    raison: "Les deux descriptions viennent du Mucem et portent sur deux niveaux : le cube intérieur est en verre (dossier pédagogique), l'ensemble vu de dehors est un cube de dentelle de béton, « minéral ». La fiche est exacte pour le cube intérieur ; une seule source le dit en toutes lettres. Fiche inchangée, divergence documentée.",
    statut: "accepté tel quel (divergence documentée)",
  },
  {
    id: "D17", sujet: "Théâtre antique de Lyon : dégagement et restauration", ou: ["lieux:fourviere"], verdict: "corrigée", signal: true,
    fiche: "« il est entièrement dégagé et restauré à partir de 1933 »", divergente: "Lugdunum : « partiellement reconstruit ».",
    preuves: [
      ["v43-lugdunum", "« En 1933, la Ville de Lyon entreprend le dégagement complet du monument » ; « Dès 1935, il apparut que le monument inconnu était un théâtre, qui fut entièrement dégagé. » ; « Les deux édifices sont par la suite restaurés entre 1953 et 1965. »"],
      ["v43-onlyon", "restauration au XXe siècle, décrite comme une réhabilitation et une reconstruction partielle"],
    ],
    raison: "Le dégagement complet à partir de 1933 est confirmé (Lugdunum) ; la restauration date de 1953-1965 (Lugdunum seul la date : règle de repli, signalée) et non de 1933. Correction minimale de la date de restauration. La « reconstruction partielle » (Only Lyon) n'est pas ajoutée au texte.",
    statut: "résolu (correction appliquée)",
  },
  {
    id: "D18", sujet: "Sacré-Cœur : première pierre", ou: ["lieux:sacre-coeur"], verdict: "maintenue",
    fiche: "« La première pierre est posée en 1875 »", divergente: "Diocèse de Paris : travaux commencés en 1876.",
    preuves: [
      ["v43-sacrecoeur-paris", "« Le 16 juin 1875, la première pierre est posée. »"],
      ["v43-sacrecoeur-aleteia", "« La première pierre de la basilique du Sacré-Cœur de Montmartre, à Paris, a été posée le 16 juin 1875 »"],
    ],
    raison: "Deux sources indépendantes (Ville de Paris ; Aleteia, pour les 150 ans) confirment la première pierre du 16 juin 1875. Le « début des travaux en 1876 » du diocèse peut désigner les fondations, après la cérémonie. Fiche maintenue.",
    statut: "résolu (fiche confirmée)",
  },
  {
    id: "D19", sujet: "Chartres : surface des vitraux", ou: ["lieux:chartres"], verdict: "acceptée",
    fiche: "« environ 2 600 m² de vitraux anciens »", divergente: "Larousse : « plus de 2 000 m² ».",
    preuves: [
      ["v43-chartres-civ", "« 2600 m2 de vitraux » (rubrique « Quelques chiffres », cathédrale de Chartres)"],
    ],
    raison: "Le Centre international du vitrail, à Chartres, donne 2 600 m², compatible avec « plus de 2 000 m² » (Larousse). Une seule source donne le chiffre exact ; la DRAC Centre-Val de Loire et World History Encyclopedia ne donnent que le nombre de baies. Fiche inchangée, chiffre sourcé (règle de repli).",
    statut: "accepté tel quel (divergence documentée)",
  },
  {
    id: "D21", sujet: "Tautavel : âge du crâne", ou: ["regions:occ-1"], verdict: "maintenue",
    fiche: "« un crâne humain daté d'environ 450 000 ans est mis au jour en 1971 »", divergente: "Larousse : niveau « de plus de 300 000 ans ».",
    preuves: [
      ["v43-tautavel-prefecture", "« le crâne de « l'Homme de Tautavel » daté de 450 000 ans, sur le site de la Caune de l'Arago » ; cinquantenaire de la découverte en juillet 2021"],
      ["v43-tautavel-musees", "l'Homme de Tautavel a 450 000 ans ; découverte en 1971 par le professeur de Lumley"],
    ],
    raison: "Deux sources indépendantes (préfecture de la région Occitanie ; Musées d'Occitanie) donnent 450 000 ans et 1971. « Plus de 300 000 ans » (Larousse) est une borne basse compatible. Carte maintenue (choix déjà validé par Tim le 14/12).",
    statut: "résolu (fiche confirmée)",
  },
  {
    id: "D20", sujet: "Struthof : nombre de morts", ou: ["regions:ges-9"], verdict: "corrigée",
    fiche: "« Environ 17 000 déportés y meurent. »", divergente: "Plus de 22 000 (Chemins de mémoire, Archives d'Alsace, Larousse) ; 19 000 à 20 000 (USHMM).",
    preuves: [
      ["v33-cerd-struthof", "« Around 17,000 prisoners died in the nebulous Natzweiler system, including 3,000 at the main camp. » (Mémorial, ensemble du système, camps annexes compris)"],
      ["v43-cdm-struthof", "« 52,000 deportees went through this camp and its \"Kommandos\" between 1941 and 1945. Nearly 22,000 died » (camp et camps annexes)"],
    ],
    raison: "Sur décision de Tim (15/12/2026) : les deux chiffres portent sur le même périmètre (camp et camps annexes) et viennent de deux sources officielles lues ; la carte donne la fourchette et nomme les deux sources plutôt que d'en retenir une. Les Archives d'Alsace et Larousse (plus de 22 000, lus en V3.3) vont dans le sens de la borne haute.",
    statut: "résolu (correction appliquée)",
  },
  {
    id: "D26", sujet: "Siège de La Rochelle : rôle de la digue", ou: ["regions:naq-6"], verdict: "corrigée",
    fiche: "« une digue qui ferme le port aux navires anglais » (V3.3-suite)", divergente: "Rôle double : interdire les sorties des bateaux rochelais et empêcher le ravitaillement par les navires anglais.",
    preuves: [
      ["v43-gallica-digue", "« Son rôle était double: interdire toute sortie vers le large aux bateaux rochelais », et empêcher le ravitaillement de la ville par les navires anglais"],
      ["v43-huguet-these", "« côté mer avec une digue empêchant toute sortie du port » (premier rôle)"],
      ["v33s-larousse-richelieu", "« ouvrage formidable qui interdit l'entrée du port aux vaisseaux anglais » (second rôle seulement)"],
    ],
    raison: "Sur décision de Tim (15/12/2026). Le double rôle est donné par le blog Gallica de la BnF, lu le 15/12/2026. Le rôle contre les sorties est confirmé par la thèse de J.-R. Huguet (La Rochelle Université, 2019, p. 8), lue dans le PDF fourni par Tim ; le rôle contre les navires anglais par Larousse et Hérodote (V3.3-suite). La thèse de T. Gouriou (2012) d'abord citée n'a pas pu être lue (accès refusé par HAL) : elle n'est pas citée.",
    statut: "résolu (correction appliquée)",
  },
  {
    id: "D24", sujet: "Paix de Nimègue : date de la cession de la Franche-Comté", ou: ["regions:bfc-7"], verdict: "maintenue",
    fiche: "« cédée à la France par les traités de Nimègue en 1678 »", divergente: "Larousse : « 1678-1679 » (ensemble des traités).",
    preuves: [
      ["v33s-herodote-nimegue", "traités du « 10 août 1678 » (Provinces-Unies), du « 17 septembre 1678 » (Espagne) et du « 5 février 1679 » (empereur) ; le traité avec l'Espagne : « Elle cède à la France la Franche-Comté »"],
      ["v33s-mjp-nimegue", "« Date : 17 septembre 1678 » ; article XI : le roi de France « retiendra » « tout le Comté de Bourgogne, vulgairement appellé la Franche-Comté »"],
    ],
    raison: "1678 reste juste pour la Franche-Comté (traité franco-espagnol du 17 septembre 1678). Sur demande de Tim (15/12/2026), la source de la carte précise désormais « (traités de 1678-1679) » pour couvrir l'ensemble des traités, dont le traité France–Empire du 5 février 1679. Texte de la carte inchangé.",
    statut: "résolu (fiche confirmée)",
  },
];

// Textes corrigés (contrôlés par tools/build-lieux.mjs et tools/verif-textes.mjs).
export const corrections = [
  { ou: "lieux:memorial-acte", champ: "etapes[2].texte", decision: "D6",
    avant: "Conçu par les architectes guadeloupéens Pascal Berthelot, Mickaël Marton et Jean-Michel Mocka-Célestine, le bâtiment noir, couvert de fragments de quartz, évoque les millions de victimes de la traite ; une résille d'argent rappelle les racines.",
    apres: "Conçu par les ateliers d'architecture BMC (Pascal Berthelot et Jean-Michel Mocka-Célestine) et Doré & Marton, le bâtiment noir, en granit, évoque les millions de victimes de la traite ; une résille d'argent rappelle les racines.",
    sourcesAjoutees: ["v43-acte-educatif", "v43-acte-pss", "v43-acte-wallpaper"] },
  { ou: "lieux:opera-garnier", champ: "etapes[1].texte", decision: "D12",
    avant: "En 1861, un jeune architecte, Charles Garnier, remporte le concours. La première pierre est posée en 1862. Le chantier est retardé par une nappe d'eau souterraine, contenue dans une cuve, puis interrompu par la guerre de 1870 ; il reprend après l'incendie de l'ancien opéra Le Peletier, en 1873.",
    apres: "En 1861, un jeune architecte, Charles Garnier, remporte le concours. La première pierre est posée en 1862. Le chantier est retardé par une nappe d'eau souterraine, contenue dans une cuve, puis interrompu par la guerre de 1870 ; il reprend en 1872, et l'incendie de l'ancien opéra Le Peletier, en 1873, oblige à l'achever.",
    sourcesAjoutees: ["v43-garnier-opera", "v43-garnier-orsay"] },
  { ou: "lieux:fourviere", champ: "etapes[2].texte", decision: "D17",
    avant: "Abandonné à la fin de l'Empire, le théâtre sert de carrière de pierres puis disparaît sous la terre au Moyen Âge. Repéré par hasard à la fin du XIXe siècle, il est entièrement dégagé et restauré à partir de 1933.",
    apres: "Abandonné à la fin de l'Empire, le théâtre sert de carrière de pierres puis disparaît sous la terre au Moyen Âge. Repéré par hasard à la fin du XIXe siècle, il est entièrement dégagé à partir de 1933, puis restauré entre 1953 et 1965.",
    sourcesAjoutees: ["v43-lugdunum"] },
  { ou: "regions:naq-6", champ: "explanation", decision: "D26",
    avant: "Le cardinal de Richelieu fait bâtir une digue qui ferme le port aux navires anglais ; à bout de ressources, la ville capitule en 1628.",
    apres: "Le cardinal de Richelieu fait bâtir une digue pour interdire les sorties des navires rochelais et empêcher le ravitaillement par les navires anglais ; à bout de ressources, la ville capitule en 1628." },
  { ou: "regions:ges-9", champ: "text", decision: "D20",
    avant: "Ouvert en 1941 dans le Bas-Rhin annexé, le KL Natzweiler-Struthof est le seul camp de concentration établi par les nazis sur le territoire français. Environ 17 000 déportés y meurent.",
    apres: "Ouvert en 1941 dans le Bas-Rhin annexé, le KL Natzweiler-Struthof est le seul camp de concentration établi par les nazis sur le territoire français. Entre 17 000 et 22 000 déportés y meurent selon les sources (17 000 pour le Mémorial officiel, 22 000 pour Chemins de mémoire).",
    // Contexte de la Frise, tiré de la carte par tools/build-frise.mjs (deux phrases au plus, 230 caractères) :
    // la phrase corrigée, trop longue, n'y entre plus.
    frise: "Ouvert en 1941 dans le Bas-Rhin annexé, le KL Natzweiler-Struthof est le seul camp de concentration établi par les nazis sur le territoire français." },
];
