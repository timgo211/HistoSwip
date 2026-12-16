// Portraits des personnages : article de Wikipédia (fr) dont on reprend l'image principale,
// sauf si « fichier » désigne un autre fichier de Wikimedia Commons (meilleure image).
// Lu par tools/fetch-portraits.mjs, qui télécharge, compresse en WEBP et note les crédits
// dans tools/personnages/credits.json. Voir README, section Personnages.
export default [
  { id: "cro-magnon", wiki: "Homme de Cro-Magnon" },
  { id: "vercingetorix", wiki: "Vercingétorix" },
  { id: "clovis", wiki: "Clovis Ier" },
  { id: "charlemagne", wiki: "Charlemagne" },
  { id: "alienor", wiki: "Aliénor d'Aquitaine" },
  { id: "philippe-auguste", wiki: "Philippe II Auguste" },
  { id: "saint-louis", wiki: "Louis IX" },
  { id: "jeanne-darc", wiki: "Jeanne d'Arc" },
  { id: "francois-ier", wiki: "François Ier (roi de France)" },
  { id: "jacques-cartier", wiki: "Jacques Cartier" },
  { id: "henri-iv", wiki: "Henri IV (roi de France)" },
  { id: "richelieu", wiki: "Armand Jean du Plessis de Richelieu" },
  { id: "colbert", wiki: "Jean-Baptiste Colbert" },
  { id: "moliere", wiki: "Molière" },
  { id: "louis-xiv", wiki: "Louis XIV" },
  { id: "voltaire", wiki: "Voltaire" },
  { id: "lafayette", wiki: "Gilbert du Motier de La Fayette" },
  { id: "robespierre", wiki: "Maximilien de Robespierre" },
  { id: "olympe-de-gouges", wiki: "Olympe de Gouges" },
  { id: "josephine", wiki: "Joséphine de Beauharnais" },
  { id: "napoleon", wiki: "Napoléon Ier" },
  { id: "victor-hugo", wiki: "Victor Hugo" },
  { id: "napoleon-iii", wiki: "Napoléon III" },
  { id: "pasteur", wiki: "Louis Pasteur" },
  { id: "jules-ferry", wiki: "Jules Ferry" },
  { id: "marie-curie", wiki: "Marie Curie" },
  { id: "de-gaulle", wiki: "Charles de Gaulle" },
  { id: "jean-moulin", wiki: "Jean Moulin" },
  { id: "josephine-baker", wiki: "Joséphine Baker" },
  { id: "mitterrand", wiki: "François Mitterrand" },
  // Image principale de l'article sous licence du Parlement européen (non libre au sens CC) : photo CC.
  { id: "simone-veil", wiki: "Simone Veil", fichier: "Simone Veil par Claude Truong-Ngoc 1979.jpeg" },
  // Lot V5
  { id: "renee-bordereau", wiki: "Renée Bordereau" },
  // Aucun article de Wikipédia et aucune image sur Wikimedia Commons (recherche du 15/12/2026) :
  // médaillon SVG, comme le prévoit la règle des portraits.
  { id: "sophie-de-sapinaud", wiki: null, aucune: "Aucun portrait ni gravure de Sophie de Sapinaud trouvé sur Wikimedia Commons." },
  { id: "charles-janet", wiki: "Charles Janet" },
  { id: "angelique-du-coudray", wiki: "Angélique du Coudray" },
  { id: "sophie-germain", wiki: "Sophie Germain" },
  { id: "jeanne-villepreux-power", wiki: "Jeanne Villepreux-Power" },
  { id: "marthe-gautier", wiki: "Marthe Gautier", aucune: "Aucune photographie libre sur Wikimedia Commons ; le seul portrait (Marthe Gautier.jpg) est un dessin de 2022 sous CC BY-SA, ni photographie ni portrait du domaine public : écarté selon la règle du lot V5 (photo, sinon portrait du domaine public, sinon médaillon SVG)." },
];
