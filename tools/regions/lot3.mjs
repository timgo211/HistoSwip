// Lot 3 : outre-mer (Guadeloupe, Martinique, Guyane, La Réunion, Mayotte).
// Sources privilégiées : Fondation pour la mémoire de l'esclavage, ministère des Outre-mer ; Wikipédia en complément.
const R = (id, icon, date, title, text, source) => ({ type: "recit", id, icon, date, title, text, source });
const Q = (id, icon, question, choices, answer, explanation, source) => ({ type: "quiz", id, icon, question, choices, answer, explanation, source });
const FME = (label) => `« ${label} », Fondation pour la mémoire de l'esclavage`;
const MOM = (label) => `« ${label} », ministère des Outre-mer`;
export const extraUrls = [
  ["fmeFouillole", FME("Mémorial des fusillés de Fouillole"), "", "https://memoire-esclavage.org/memorial-des-fusilles-de-fouillole"],
  ["fmeGp1848", FME("Commémoration de l'abolition de l'esclavage en Guadeloupe"), "", "https://memoire-esclavage.org/commemoration-de-labolition-de-lesclavage-en-guadeloupe"],
  ["fmeMq1848", FME("Martinique 22 mé : abolition de l'esclavage"), "", "https://memoire-esclavage.org/martinique-22-me-abolition-de-lesclavage"],
  ["fmeGf1848", FME("Le mémorial des libres et citoyens en 1848"), "", "https://memoire-esclavage.org/le-memorial-des-libres-et-citoyens-en-1848"],
  ["fmeSarda", FME("Stèle du débarquement de Sarda Garriga"), "", "https://memoire-esclavage.org/stele-du-debarquement-de-sarda-garriga"],
  ["momMq", MOM("Martinique"), "", "https://www.outre-mer.gouv.fr/territoires/martinique"],
  ["momYt", MOM("Mayotte"), "", "https://www.outre-mer.gouv.fr/territoires/mayotte"],
  ["ctu", "Collectivité territoriale unique", "Collectivit%C3%A9_territoriale_unique"],
  ["hRe", "Histoire de La Réunion", "Histoire_de_La_R%C3%A9union"],
  ["hGp", "Histoire de la Guadeloupe", "Histoire_de_la_Guadeloupe"],
  ["loi1946", "Loi n° 46-451 du 19 mars 1946 (texte), Université de Perpignan, « La France d'outre-mer »", "", "https://mjp.univ-perp.fr/france/loi1946-451.htm"],
  ["retro1794", "« 1794 : première abolition de l'esclavage », RetroNews (BnF)", "", "https://www.retronews.fr/colonies/long-format/2018/03/14/1794-premiere-abolition-de-lesclavage"],
  ["pelee", "« 8 mai 1902 : éruption de la montagne Pelée », Herodote.net", "", "https://www.herodote.net/8_mai_1902-evenement-19020508.php"],
];
export const drom = [
{ id: "gp", name: "Guadeloupe", code: "971", chefLieu: "Basse-Terre", status: "Département et région d'outre-mer", icon: "island", cards: [
  Q("gp-0", "boat", "Quel navigateur débarque sur l'île principale de la Guadeloupe le 4 novembre 1493 et lui donne son nom ?", ["Christophe Colomb", "Amerigo Vespucci", "Jacques Cartier", "Pierre Belain d'Esnambuc"], 0, "Le 4 novembre 1493, Christophe Colomb débarque sur l'île principale et la nomme Guadalupe.", "hGp"),
  R("gp-1", "scroll", "10 mai 1802", "La déclaration de Delgrès", "Le 10 mai 1802, Louis Delgrès publie une déclaration annonçant qu'il n'y aura pas de reddition ; les combats commencent le même jour.", "fmeFouillole"),
  Q("gp-2", "tower", "Quel général assiège Delgrès au fort Saint-Charles à partir du 14 mai 1802 ?", ["Richepance", "Leclerc", "Rochambeau", "Victor Hugues"], 0, "Le 14 mai 1802, Richepance commence le siège du fort Saint-Charles, où Delgrès s'est retranché.", "fmeFouillole"),
  R("gp-3", "skull", "Mai 1802", "Le sacrifice du Matouba", "Retranché sur les hauteurs du Matouba avec 300 combattants face à environ 1 800 soldats, Delgrès choisit de se faire sauter avec des barils de poudre plutôt que de se rendre.", "fmeFouillole"),
  Q("gp-4", "skull", "Que se passe-t-il à Fouillole le 27 mai 1802 ?", ["Des prisonniers de la résistance sont fusillés", "L'esclavage est aboli", "Delgrès signe la paix", "Richepance débarque"], 0, "Le 27 mai 1802, les survivants des combats où Ignace est tué, au morne Baimbridge, sont fusillés à Fouillole.", "fmeFouillole"),
  Q("gp-9", "chain", "Quel décret abolit une première fois l'esclavage dans les colonies françaises, appliqué notamment en Guadeloupe ?", ["Le décret du 16 pluviôse an II (4 février 1794)", "Le décret du 27 avril 1848", "La loi du 20 mai 1802", "Le Code noir de 1685"], 0, "Le décret de la Convention du 16 pluviôse an II (4 février 1794) abolit l'esclavage dans toutes les colonies françaises ; il est appliqué en Guadeloupe. L'esclavage y est rétabli en 1802.", "retro1794"),
  R("gp-5", "chain", "16 juin 1802", "Le rétablissement de l'esclavage", "Le 16 juin 1802, un arrêté de Richepance rétablit l'esclavage en Guadeloupe.", "fmeFouillole"),
  Q("gp-6", "chain", "À quelle date l'esclavage est-il aboli en Guadeloupe, pour la seconde fois de son histoire ?", ["Le 27 avril 1848", "Le 22 mai 1848", "Le 27 mai 1848", "Le 20 décembre 1848"], 2, "Le 27 mai 1848, l'esclavage est aboli en Guadeloupe, pour la seconde fois de son histoire.", "fmeGp1848"),
  Q("gp-7", "chain", "Combien de personnes sont libérées en Guadeloupe en mai 1848 ?", ["8 700", "87 000", "250 000", "13 043"], 1, "L'abolition du 27 mai 1848 libère 87 000 personnes en Guadeloupe.", "fmeGp1848"),
  R("gp-8", "scale", "Mai 1848", "Une abolition avancée", "Le gouverneur Jean-François Layrle avance la date de l'abolition en Guadeloupe après l'insurrection du 22 mai 1848 en Martinique.", "fmeGp1848"),
]},
{ id: "mq", name: "Martinique", code: "972", chefLieu: "Fort-de-France", status: "Collectivité unique (art. 73)", icon: "island", cards: [
  R("mq-1", "boat", "Septembre 1635", "La colonie de Martinique", "La Martinique devient française en septembre 1635 avec Pierre Belain d'Esnambuc, qui fonde la colonie.", "momMq"),
  Q("mq-2", "boat", "Qui fonde la colonie de Martinique en 1635 ?", ["Pierre Belain d'Esnambuc", "Charles Liénard de L'Olive", "Jean du Plessis", "Victor Schœlcher"], 0, "Pierre Belain d'Esnambuc fonde la colonie de Martinique en septembre 1635.", "momMq"),
  R("mq-3", "chain", "22 mai 1848", "Le 22 mai", "Le 22 mai 1848, l'esclavage est aboli en Martinique ; la date est célébrée comme le symbole d'une révolte pour la liberté.", "fmeMq1848"),
  Q("mq-4", "chain", "Quelle date est commémorée en Martinique pour l'abolition de l'esclavage ?", ["Le 27 avril", "Le 22 mai", "Le 10 juin", "Le 20 décembre"], 1, "Le 22 mai 1848, l'esclavage est aboli en Martinique, symbole d'une révolte pour la liberté.", "fmeMq1848"),
  Q("mq-5", "ballot", "Par quoi les électeurs de Martinique décident-ils, le 24 janvier 2010, de faire évoluer leur statut ?", ["Une consultation locale", "Un vote du Parlement", "Un décret présidentiel", "Une pétition"], 0, "Par consultation locale le 24 janvier 2010, les électeurs de Martinique ont décidé de faire évoluer leur statut.", "momMq"),
  R("mq-6", "scroll", "27 juillet 2011", "La loi de 2011", "La loi du 27 juillet 2011 prévoit les collectivités territoriales de Guyane et de Martinique, qui remplacent le conseil régional et le conseil général.", "ctu"),
  Q("mq-7", "ballot", "Quand la collectivité territoriale de Martinique se met-elle en place ?", ["En mars 2011", "En mars 2014", "Avec les élections de décembre 2015", "En 2021"], 2, "Prévue pour mars 2014, la fusion des conseils est reportée et prend effet avec les élections régionales de décembre 2015.", "ctu"),
  R("mq-8", "skull", "8 mai 1902", "La montagne Pelée", "Le 8 mai 1902, à 8 h 02, une nuée ardente s'échappe de la montagne Pelée et anéantit la ville de Saint-Pierre et ses 28 000 habitants.", "pelee"),
  Q("mq-9", "skull", "Quelle ville la nuée ardente de la montagne Pelée anéantit-elle le 8 mai 1902 ?", ["Saint-Pierre", "Fort-de-France", "Le Lamentin", "Le Prêcheur"], 0, "Le 8 mai 1902, l'éruption anéantit Saint-Pierre ; dans la ville, on ne retrouve que deux rescapés, un cordonnier et un prisonnier.", "pelee"),
  Q("mq-10", "ballot", "Quelle loi érige la Martinique en département français ?", ["La loi n° 46-451 du 19 mars 1946", "La loi du 27 juillet 2011", "Le décret du 27 avril 1848", "La Constitution de 1958"], 0, "La loi n° 46-451 du 19 mars 1946 érige en départements français les colonies de la Guadeloupe, de la Martinique, de la Réunion et de la Guyane française.", "loi1946"),
]},
{ id: "gf", name: "Guyane", code: "973", chefLieu: "Cayenne", status: "Collectivité unique", icon: "island", cards: [
  R("gf-1", "scroll", "27 avril 1848", "Le décret d'abolition", "Le décret d'abolition de l'esclavage du 27 avril 1848 conduit à l'abolition effective en Guyane le 10 août 1848.", "fmeGf1848"),
  Q("gf-2", "chain", "À quelle date l'abolition devient-elle effective en Guyane ?", ["Le 27 avril 1848", "Le 10 juin 1848", "Le 10 août 1848", "Le 20 décembre 1848"], 2, "Le décret du 27 avril 1848 mène à l'abolition effective en Guyane le 10 août 1848.", "fmeGf1848"),
  Q("gf-3", "scroll", "Pourquoi le 10 juin est-il le jour de commémoration de l'abolition en Guyane ?", ["C'est la date d'un décret du commissaire Pariset en 1848", "C'est la date du décret de Paris", "C'est la date de l'arrivée de Schœlcher", "C'est la date de la départementalisation"], 0, "Le 10 juin 1848 est la date d'un décret du commissaire Pariset ; le 10 juin est aujourd'hui le jour de commémoration.", "fmeGf1848"),
  R("gf-4", "book", "10 juin 2017", "Le mémorial de Cayenne", "Inauguré le 10 juin 2017 dans le jardin botanique de Cayenne, le mémorial des libres et citoyens compte 42 totems.", "fmeGf1848"),
  Q("gf-5", "book", "Combien de noms d'esclaves affranchis figurent sur le mémorial de Cayenne ?", ["1 848", "13 043", "87 000", "130 000"], 1, "Le mémorial porte 13 043 noms d'esclaves affranchis.", "fmeGf1848"),
  R("gf-6", "ballot", "Décembre 2015", "Une collectivité unique", "Avec les élections de décembre 2015, le conseil régional et le conseil général de Guyane fusionnent en une collectivité unique.", "ctu"),
  R("gf-7", "ballot", "19 mars 1946", "Département français", "La loi n° 46-451 du 19 mars 1946 érige la Guyane française, avec la Guadeloupe, la Martinique et la Réunion, en département français.", "loi1946"),
]},
{ id: "re", name: "La Réunion", code: "974", chefLieu: "Saint-Denis", status: "Département et région d'outre-mer", icon: "island", cards: [
  R("re-1", "boat", "1649", "L'Isle Bourbon", "En 1649, Roger Le Bourg reprend possession de l'île, à La Possession, et la nomme officiellement « Isle Bourbon ». Elle reste inhabitée.", "hRe"),
  Q("re-2", "boat", "Où débarquent, le 10 novembre 1663, les premiers occupants permanents de l'île ?", ["À Saint-Paul", "À Saint-Denis", "À Saint-Pierre", "À La Possession"], 0, "Le 10 novembre 1663, le Saint-Charles débarque Louis Payen et des serviteurs malgaches à Saint-Paul : l'île est désormais occupée en permanence.", "hRe"),
  Q("re-3", "cockade", "Quel nom l'île reçoit-elle par un décret de la Convention, le 19 mars 1793 ?", ["Île Bonaparte", "Île de la Réunion", "Île de France", "Mascarin"], 1, "Le 19 mars 1793, un décret de la Convention renomme l'île « île de la Réunion » ; en 1806, Decaen la renomme « île Bonaparte ».", "hRe"),
  R("re-4", "boat", "14 octobre 1848", "Sarda Garriga au Barachois", "Le commissaire Sarda Garriga débarque le 14 octobre 1848 au Barachois, à Saint-Denis. Le décret d'abolition est promulgué le 19 octobre.", "fmeSarda"),
  Q("re-5", "chain", "À quelle date l'émancipation des esclaves est-elle proclamée à La Réunion ?", ["Le 27 avril 1848", "Le 19 octobre 1848", "Le 20 décembre 1848", "Le 19 mars 1946"], 2, "Promulgué le 19 octobre, le décret fixe l'émancipation au 20 décembre 1848, date à laquelle Sarda Garriga proclame la libération des esclaves.", "fmeSarda"),
  R("re-6", "boat", "Après 1848", "L'engagisme", "Après l'abolition, plus de 100 000 travailleurs engagés venus de Madagascar, d'Afrique, d'Inde et de Chine sont amenés pour remplacer les esclaves libérés dans les plantations.", "hRe"),
  Q("re-7", "ballot", "Quand La Réunion devient-elle un département d'outre-mer ?", ["Le 19 mars 1946", "Le 4 octobre 1958", "Le 31 mars 2011", "En décembre 2015"], 0, "La loi de départementalisation est votée le 19 mars 1946 : La Réunion devient un département français d'outre-mer.", "hRe"),
]},
{ id: "yt", name: "Mayotte", code: "976", chefLieu: "Mamoudzou", status: "Département depuis 2011", icon: "island", cards: [
  R("yt-1", "scroll", "Avril 1841", "La vente de Mayotte", "En avril 1841, le sultan Andriantsoly, qui règne sur Mayotte, décide de vendre l'île à la France.", "momYt"),
  Q("yt-2", "ballot", "Lors du référendum du 22 décembre 1974 sur l'indépendance des Comores, que choisit Mayotte ?", ["De rester française, à plus de 63 %", "L'indépendance, à plus de 90 %", "Le rattachement à Madagascar", "L'abstention massive"], 0, "Le référendum soutient l'indépendance à plus de 90 % dans l'archipel, sauf à Mayotte, où plus de 63 % votent pour rester française.", "momYt"),
  R("yt-3", "ballot", "Février 1976", "La confirmation de 1976", "Un second référendum, en février 1976, confirme le choix de Mayotte avec plus de 99 % des voix.", "momYt"),
  Q("yt-4", "ballot", "Quelle part des Mahorais vote pour la départementalisation en mars 2009 ?", ["Plus de 55 %", "Plus de 75 %", "Plus de 95 %", "Exactement 100 %"], 2, "Le référendum de mars 2009 est approuvé par plus de 95 % des Mahorais.", "momYt"),
  Q("yt-5", "ballot", "Quand Mayotte devient-elle officiellement le 101e département français ?", ["Le 19 mars 1946", "Le 22 décembre 1974", "Le 31 mars 2011", "Le 1er janvier 2016"], 2, "Le 31 mars 2011, Mayotte devient officiellement le 101e département français.", "momYt"),
  R("yt-6", "island", "Aujourd'hui", "L'île aux parfums", "Surnommée l'île aux parfums, Mayotte compte 256 000 habitants selon le ministère des Outre-mer.", "momYt"),
]},
];
