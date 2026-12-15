// Fiches Personnages (4/4) : lots V5 et V5-suite (15/12/2026).
// Même format que fiches-1..3, avec deux champs propres aux lots V5 :
//  - lot : "V5" ou "V5-suite" (ces fiches n'ont pas de décision V3.1b : elles sont sourcées
//    dès leur création avec les pages consultées) ;
//  - consultees : sources lues autres que Wikipédia ({ clé: { label, url } }), citées par clé
//    dans les étapes ; sansWikipedia : true si aucun article de Wikipédia n'existe.
export default [
  {
    id: "renee-bordereau",
    lot: "V5",
    nom: "Renée Bordereau",
    nomComplet: "Renée Bordereau, dite « l'Angevin » ou « Langevin »",
    dates: "1770 – 1822 ou 1828",
    role: "Combattante vendéenne, habillée en homme dans l'Armée catholique et royale",
    epoque: "revolution-empire",
    types: ["militaire"],
    resume: "Née en Anjou en 1770, Renée Bordereau combat habillée en homme, sous le nom de Langevin, dans l'Armée catholique et royale pendant les guerres de Vendée. Emprisonnée sous Napoléon, elle publie ses Mémoires en 1814.",
    frise: ["1793", "1793"],
    consultees: {
      "bnf-bordereau": { label: "Notice « Mémoires de Renée Bordereau, dite Langevin », catalogue général de la BnF (fac-similé de l'édition de 1814)", url: "https://catalogue.bnf.fr/ark:/12148/cb34721024s" },
    },
    etapes: [
      ["Soulaines-sur-Aubance", "Renée Bordereau naît le 4 juin 1770 à Soulaines-sur-Aubance, en Anjou, dans un milieu modeste. Sous la Terreur, sa famille est décimée : selon elle, elle perd jusqu'à 42 de ses proches, et voit son père massacré sous ses yeux.", ["wp"]],
      ["Langevin", "Avec deux de ses frères et 500 hommes de sa paroisse, elle s'engage dans l'Armée catholique et royale, vêtue en homme. Ses compagnons la surnomment Langevin. Son premier fait d'armes est la prise de Cholet, sous les ordres de Lescure.", ["wp"]],
      ["De Saumur à Savenay", "Elle combat à cheval comme à pied, à Saint-Florent-le-Vieil, Fontenay, Saumur, Angers et Nantes. Blessée à la jambe à Martigné-Briand, elle reprend le combat quelques jours plus tard. Après la déroute de Savenay, elle mène une guerre de partisans avec une quinzaine de cavaliers.", ["wp"]],
      ["Traquée, puis emprisonnée", "Après la paix de 1795, sa tête est mise à prix. Arrêtée à Beaupréau en 1809, elle est enfermée trois ans au château d'Angers, puis au Mont-Saint-Michel, jusqu'au retour de Louis XVIII, en 1814.", ["wp"]],
      ["Mémoires et ordre du Lys", "En 1814, à la demande de Mme de La Rochejaquelein et de Mme de Chastellux, elle écrit ses Mémoires, publiés la même année à Paris. En 1815, le duc de Berry lui remet l'ordre du Lys.", ["wp", "bnf-bordereau"]],
    ],
    incertitudes: [
      "Date de sa mort : le 20 juillet 1822 à Yzernay selon Wikipédia, 1828 selon la notice de la BnF. L'année 1824 n'apparaît dans aucune des sources lues.",
      "Sa vie est surtout connue par ses propres Mémoires : Wikipédia souligne que l'image qu'elle a laissée est celle qu'elle a voulu construire.",
      "Nombre de proches tués (42) : chiffre donné par elle-même.",
    ],
    refs: [
      "Renée Bordereau, Mémoires de Renée Bordereau, dite Langevin, touchant sa vie militaire dans la Vendée, Paris, L.-G. Michaud, 1814 (numérisés sur Gallica).",
      "« Vendéennes » (OpenEdition), indiqué dans la demande : OpenEdition refuse la lecture automatique.",
    ],
    batailles: [],
    fiches: [["regions-dept-49", "Maine-et-Loire (Soulaines-sur-Aubance, Angers)"]],
  },
  {
    id: "sophie-de-sapinaud",
    lot: "V5",
    sansWikipedia: true,
    nom: "Sophie de Sapinaud",
    nomComplet: "Sophie-Céleste-Éléonore de Sapinaud de La Rairie, comtesse de Joannis, dite « la Belle Vendéenne »",
    dates: "1770 – 1854",
    role: "Mémorialiste vendéenne, sœur du général Charles de Sapinaud",
    epoque: "revolution-empire",
    types: ["artiste"],
    resume: "Sœur du général vendéen Charles de Sapinaud, Sophie de Sapinaud suit les armées vendéennes en 1793. Surnommée « la Belle Vendéenne », elle raconte cette guerre dans des Mémoires publiés en 1925.",
    frise: ["1793", "1793"],
    consultees: {
      idref: { label: "Notice d'autorité « Sapinaud de La Rairie, Sophie-Céleste-Éléonore (1770-1854) », IdRef (Abes)", url: "https://www.idref.fr/030342449" },
      "wp-famille": { label: "« Famille de Sapinaud », Wikipédia (fr)", url: "https://fr.wikipedia.org/wiki/Famille_de_Sapinaud" },
      "wp-charles": { label: "« Charles Sapinaud de La Rairie », Wikipédia (fr)", url: "https://fr.wikipedia.org/wiki/Charles_Sapinaud_de_La_Rairie" },
      memoires: { label: "« Mémoires de la belle Vendéenne », La Maraîchine Normande (blog, 2013) : extraits des Mémoires transcrits d'après la Revue du Bas-Poitou (1923-1925)", url: "https://shenandoahdavis.canalblog.com/archives/2013/11/08/28389679.html" },
    },
    etapes: [
      ["Le Sourdis", "Sophie-Céleste-Éléonore de Sapinaud de La Rairie naît le 18 juin 1770. D'après ses Mémoires, elle voit le jour au château du Sourdis, à La Gaubretière, en Vendée, demeure de sa famille, de la noblesse poitevine.", ["idref", "memoires", "wp-famille"]],
      ["1793", "Sœur de Charles de Sapinaud, l'un des chefs de l'armée vendéenne du Centre, elle suit les armées vendéennes en 1793. Avec son père et des blessés, elle passe la Loire à Saint-Florent, puis fuit par Ancenis, La Flèche et Le Mans.", ["idref", "wp-charles", "memoires"]],
      ["Prisonnière, puis cachée", "Arrêtée à Brûlon, dans la Sarthe, elle est emprisonnée au Mans. Déguisée, elle vit ensuite cachée jusqu'à la pacification de 1795.", ["memoires"]],
      ["La Belle Vendéenne", "Elle épouse M. de Joannis et devient comtesse de Joannis. Elle meurt le 23 mai 1854. Ses souvenirs paraissent en 1925 sous le titre Mémoires de la belle Vendéenne.", ["idref", "wp-famille", "memoires"]],
    ],
    incertitudes: [
      "Aucun article de Wikipédia ni notice d'encyclopédie ne lui est consacré : la fiche repose sur la notice d'autorité IdRef, les articles de Wikipédia sur sa famille et sur son frère, et des extraits de ses Mémoires transcrits sur un blog.",
      "Son arrestation à Brûlon et sa vie cachée jusqu'en 1795 ne sont connues que par ses Mémoires (une seule source lue).",
      "Lieu de sa mort : non précisé par la notice IdRef ; elle vivait alors à Olonne, chez sa fille, selon le blog.",
      "L'article d'Ouest-France sur les Mémoires de la Belle Vendéenne, indiqué dans la demande, n'a pas été retrouvé.",
    ],
    refs: [
      "Sophie de Sapinaud de La Rairie, Mémoires de la belle Vendéenne, 1925 (d'abord publiés dans la Revue du Bas-Poitou, 1923-1925).",
    ],
    batailles: [],
    fiches: [["regions-dept-85", "Vendée (La Gaubretière, château du Sourdis)"]],
  },
  {
    id: "charles-janet",
    lot: "V5",
    nom: "Charles Janet",
    nomComplet: "Charles Janet",
    dates: "1849 – 1932",
    role: "Ingénieur et naturaliste, auteur d'un tableau périodique des éléments",
    epoque: "xixe",
    types: ["scientifique"],
    resume: "Ingénieur centralien devenu industriel à Beauvais, Charles Janet étudie les fourmis, les fossiles et les cellules. À près de 80 ans, il propose une classification des éléments chimiques redécouverte au XXIe siècle.",
    frise: ["1900", "1900"],
    consultees: {
      casevitz: { label: "Janine Casevitz-Veulersse, « Charles Janet (1849-1932) », Actes des Colloques Insectes sociaux, vol. 4, 1988", url: "https://dictionnaire-amoureux-des-fourmis.fr/Noms%20propres/Publis/1987/ACTES-COLLOQUES-INSECTES-SOCIAUX-VOL4-Janet.pdf" },
      billen: { label: "Johan Billen et Edward O. Wilson, « Social insect histology from the nineteenth century: the magnificent pioneer sections of Charles Janet », Arthropod Structure & Development, 37, 2008", url: "https://dictionnaire-amoureux-des-fourmis.fr/Noms%20propres/J/Janet/Billen%20&%20Wilson%202008%20Janet%20ASD.pdf" },
      stewart: { label: "Philip J. Stewart, « Charles Janet: unrecognized genius of the periodic system », Foundations of Chemistry, 12, 2010 (résumé)", url: "https://link.springer.com/doi/10.1007/s10698-008-9062-5" },
    },
    etapes: [
      ["Paris, puis Centrale", "Charles Janet naît à Paris le 28 juin 1849, fils d'un officier de l'intendance militaire. Élève du lycée Stanislas, il sort de l'École centrale ingénieur des arts et manufactures en 1872.", ["wp", "casevitz", "billen"]],
      ["La brosserie de Beauvais", "En 1877, il entre à la brosserie Dupont, la plus grosse industrie de Beauvais, et épouse la fille du propriétaire. Il y fait toute sa carrière, comme ingénieur, puis au conseil d'administration à partir de 1895.", ["wp", "casevitz", "billen"]],
      ["Le savant des fourmis", "En parallèle, il étudie à la Sorbonne et devient docteur ès sciences en 1900. Il observe un nid de frelons pendant cinq mois et invente des nids artificiels pour observer les fourmis, remarqués à l'Exposition universelle de 1900.", ["wp", "billen"]],
      ["Lauréat de l'Institut", "L'Académie des sciences lui décerne le prix Thore en 1896, puis le prix Cuvier en 1909. Géologue et paléontologue, il réunit aussi une collection d'environ 50 000 fossiles et objets préhistoriques.", ["wp", "casevitz"]],
      ["Un tableau des éléments", "À 78 ans, il se lance dans l'étude des atomes. En 1928, il publie une classification « hélicoïdale » des éléments chimiques. Restée confidentielle, elle est redécouverte depuis les années 2010 sous le nom anglais de « Left Step Table ».", ["wp", "stewart"]],
      ["Voisinlieu", "Charles Janet meurt le 7 janvier 1932 à Voisinlieu, aujourd'hui quartier de Beauvais. Ses travaux sur les fourmis restent cités par les entomologistes.", ["casevitz", "billen", "wp"]],
    ],
    incertitudes: [
      "Dates de naissance et de mort : 28 juin 1849 et 7 janvier 1932 selon J. Casevitz-Veulersse (1988) et J. Billen et E. O. Wilson (2008) ; Wikipédia donne le 15 juin 1849 et le 7 février 1932. La fiche retient les dates des deux sources concordantes.",
      "Années des prix Thore (1896) et Cuvier (1909) : données par Wikipédia seule ; les deux autres sources disent seulement « lauréat de l'Institut ».",
      "Antériorité sur la règle de remplissage des électrons dite de Madelung : avancée par Wikipédia et par Philip Stewart.",
    ],
    refs: [
      "Loïc Casson, De la fourmi à l'atome : Charles Janet (1849-1932), thèse, 2018 (HAL), indiquée dans la demande : HAL bloque la lecture automatique.",
    ],
    batailles: [],
    fiches: [["regions-dept-60", "Oise (Beauvais)"]],
  },
];
