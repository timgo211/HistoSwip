// Lot V7-ter (16/12/2026) : textes existants modifiés à la demande de Tim, chacun appuyé sur
// 2 sources indépendantes au moins (règle de Tim) ; sinon les deux valeurs sont affichées.
//  - A. Carte Régions pac-3 (théâtre antique d'Orange) : date « Ier siècle av. J.-C. ».
//  - C. Fiches courtes de la V7-suite : viaduc de Garabit (mise en service) et pont Valentré
//    (désaccord de la notice POP, documenté).
// `preuves` : [libellé + URL, passage lu]. Pages lues le 16/12/2026 (Wikipédia par l'API
// MediaWiki, les autres par WebFetch).
// Appliqué par tools/build-regions.mjs (carte) et tools/build-lieux.mjs (fiches courtes, qui
// reprennent les valeurs de tools/lieux/courtes-v7s.mjs) ; lu par tools/verif-textes.mjs, qui
// n'accepte que ces modifications (`chemin` = chemin du texte dans data/*.json).

const S = (label, url) => ({ label, url });

export const sources = {
  "francefr-orange": S("« Le théâtre antique et le musée d'art et d'histoire d'Orange », France.fr (Atout France)", "https://www.france.fr/fr/article/theatre-antique-musee-art-histoire-orange/"),
  "whe-orange": S("Mark Cartwright, « Théâtre romain d'Orange », World History Encyclopedia (traduction française, 2016)", "https://www.worldhistory.org/trans/fr/2-943/theatre-romain-dorange/"),
  "wp-orange": S("« Théâtre antique d'Orange », Wikipédia (fr)", "https://fr.wikipedia.org/wiki/Th%C3%A9%C3%A2tre_antique_d%27Orange"),
  "wp-garabit": S("« Viaduc de Garabit », Wikipédia (fr)", "https://fr.wikipedia.org/wiki/Viaduc_de_Garabit"),
  "structurae-garabit": S("« Viaduc de Garabit », Structurae (base internationale des ouvrages d'art)", "https://structurae.net/fr/ouvrages/viaduc-de-garabit"),
  "pop-garabit": S("Notice Mérimée PA00093539, « Viaduc de Garabit », POP, ministère de la Culture", "https://pop.culture.gouv.fr/notice/merimee/PA00093539"),
  "wp-valentre": S("« Pont Valentré », Wikipédia (fr)", "https://fr.wikipedia.org/wiki/Pont_Valentr%C3%A9"),
  "occitanie-valentre": S("« Le pont Valentré, Cahors », Tourisme Occitanie (comité régional du tourisme)", "https://www.tourisme-occitanie.com/fr/fiche/patrimoine-culturel/le-pont-valentre-cahors_TFOPCUMIP046V509P97/"),
  "pop-valentre": S("Notice Mérimée PA00095027, « Pont Valentré », POP, ministère de la Culture", "https://pop.culture.gouv.fr/notice/merimee/PA00095027"),
};

// verdict : "corrigée" (2 sources indépendantes confirment la nouvelle valeur) ;
// "documentée" (une source discordante est ajoutée et citée, sans trancher).
export const decisions = [
  { id: "V7T-1", sujet: "Théâtre antique d'Orange : siècle de construction (carte pac-3)", verdict: "corrigée",
    preuves: [
      ["francefr-orange", "Théâtre « édifié sous l'empereur Auguste au Ier siècle de notre ère »."],
      ["whe-orange", "« Construit au Ier siècle de notre ère, il pouvait accueillir 9 000 spectateurs. » (l'article dit aussi, plus loin, « à la fin du Ier siècle de notre ère »)."],
    ],
    raison: "Deux sources indépendantes datent le théâtre du Ier siècle de notre ère ; aucune source lue ne dit « av. J.-C. ». Wikipédia, source de la carte, le date du règne d'Auguste (27 av. J.-C. – 14 apr. J.-C.) sans donner le siècle. Correction : « Ier siècle apr. J.-C. ». « Début du Ier siècle » n'est pas retenu : World History Encyclopedia écrit aussi « à la fin du Ier siècle »." },
  { id: "V7T-2", sujet: "Viaduc de Garabit : fin du chantier et mise en service", verdict: "corrigée",
    preuves: [
      ["wp-garabit", "« Le chantier de construction, ouvert en janvier 1880, se termine en septembre 1884 et sa mise en service est effectuée en 1888 »."],
      ["structurae-garabit", "Début des travaux en janvier 1880, achèvement le 17 septembre 1884, mise en service en 1888 (section Saint-Chély – Saint-Flour ouverte le 27 mai 1888, ligne complète le 10 novembre 1888)."],
      ["pop-garabit", "Années 1880 ; 1888 ; « L'arc central est mis en place en 1884. » ; « Les travaux sont achevés en 1888. » ; « Le viaduc est mis en servie à partir de 1889. »"],
    ],
    raison: "Wikipédia et Structurae s'accordent : construit de 1880 à 1884, mis en service en 1888 (comme la carte d15-13). POP reste seule pour 1888 (fin des travaux) et 1889 (mise en service) : sa valeur est affichée comme divergence." },
  { id: "V7T-3", sujet: "Pont Valentré : siècle donné par la notice POP", verdict: "documentée",
    preuves: [
      ["wp-valentre", "« la première pierre fut posée le 17 juin 1308 » ; « Il fut achevé en 1378 »."],
      ["occitanie-valentre", "Construit « à partir de 1308 » ; « Achevé vers 1380 »."],
      ["pop-valentre", "« Siècle de campagne principale de construction : 16e siècle » ; classé MH par la liste de 1840. Aucun historique ne mentionne une restauration du XVIe siècle."],
    ],
    raison: "Vérification demandée par Tim : la notice POP place bien la campagne principale de construction au XVIe siècle (pas une restauration). Elle contredit Wikipédia et Tourisme Occitanie (1308 – vers 1378-1380). La valeur commune reste « Commencé en 1308 » ; la notice POP est ajoutée aux sources et sa valeur affichée dans la divergence." },
];

export const corrections = [
  { ou: "regions:pac-3", champ: "date", chemin: "regions[pac].cards[pac-3].date", decision: "V7T-1",
    avant: "Ier siècle av. J.-C.", apres: "Ier siècle apr. J.-C." },
  { ou: "courtes:viaduc-garabit", champ: "construction.valeur", chemin: "courtes[viaduc-garabit].construction.valeur", decision: "V7T-2",
    avant: "À partir de 1880", apres: "Construit de 1880 à 1884, mis en service en 1888" },
  { ou: "courtes:viaduc-garabit", champ: "construction.divergence", chemin: "courtes[viaduc-garabit].construction.divergence", decision: "V7T-2",
    avant: "Wikipédia : chantier de janvier 1880 à septembre 1884, mise en service en 1888 ; POP : arc central posé en 1884, achèvement en 1888, mise en service en 1889",
    apres: "POP : arc central posé en 1884, travaux achevés en 1888, mise en service à partir de 1889" },
  { ou: "courtes:pont-valentre", champ: "construction.divergence", chemin: "courtes[pont-valentre].construction.divergence", decision: "V7T-3",
    avant: "achevé en 1378 (Wikipédia) ou vers 1380 (Tourisme Occitanie)",
    apres: "achevé en 1378 (Wikipédia) ou vers 1380 (Tourisme Occitanie) ; la notice POP place la campagne principale de construction au XVIe siècle" },
];
