// Photos des lieux : article de Wikipédia (fr) dont on reprend l'image principale, sauf si
// « fichier » désigne un autre fichier de Wikimedia Commons : image absente ou logo dans
// l'article (Alésia, Mémorial de la Shoah, Centre Pompidou, MuCEM), photo d'archive alors qu'une
// photo actuelle existe (plages du Débarquement), ou auteur et licence ambigus (Lascaux : on
// montre le fac-similé Lascaux II, la grotte étant fermée au public).
// Lu par tools/fetch-portraits.mjs --lieux, qui télécharge, compresse en WEBP (400 px, 40 Ko)
// et note les crédits dans tools/lieux/credits.json. Voir README, section Lieux de mémoire.
export default [
  { id: "lascaux", wiki: "Grotte de Lascaux", fichier: "Lascaux II, Salle des taureaux-4970.jpg", raison: "La grotte est fermée au public depuis 1963 et l'image de l'article avait un auteur et une licence ambigus (« X » ; domaine public, mais citation exigée). Retenue : photo du fac-similé Lascaux II, signalé dans la légende." },
  { id: "carnac", wiki: "Alignements de Carnac" },
  { id: "pont-du-gard", wiki: "Pont du Gard" },
  { id: "arenes-nimes", wiki: "Arènes de Nîmes" },
  { id: "fourviere", wiki: "Théâtre antique de Lyon" },
  { id: "alesia", wiki: "Alésia", fichier: "Alise-Sainte-Reine statue Vercingetorix par Millet large.jpg", raison: "L'article Wikipédia n'a pas d'image principale. Retenue : photo actuelle de la statue de Vercingétorix (Aimé Millet, 1865), élevée sur le site." },
  { id: "vezelay", wiki: "Basilique Sainte-Marie-Madeleine de Vézelay" },
  { id: "cluny", wiki: "Abbaye de Cluny" },
  { id: "chartres", wiki: "Cathédrale Notre-Dame de Chartres" },
  { id: "carcassonne", wiki: "Cité de Carcassonne" },
  { id: "mont-saint-michel", wiki: "Mont-Saint-Michel" },
  { id: "saint-sernin", wiki: "Basilique Saint-Sernin de Toulouse" },
  { id: "chateau-ducs-bretagne", wiki: "Château des ducs de Bretagne" },
  { id: "bonifacio", wiki: "Bonifacio" },
  { id: "chambord", wiki: "Château de Chambord" },
  { id: "chenonceau", wiki: "Château de Chenonceau" },
  { id: "fontainebleau", wiki: "Château de Fontainebleau" },
  { id: "versailles", wiki: "Château de Versailles" },
  { id: "vaux-le-vicomte", wiki: "Château de Vaux-le-Vicomte" },
  { id: "pantheon", wiki: "Panthéon (Paris)" },
  { id: "arc-de-triomphe", wiki: "Arc de triomphe de l'Étoile" },
  { id: "tour-eiffel", wiki: "Tour Eiffel" },
  { id: "opera-garnier", wiki: "Opéra Garnier" },
  { id: "sacre-coeur", wiki: "Basilique du Sacré-Cœur de Montmartre" },
  { id: "familistere-guise", wiki: "Familistère de Guise" },
  { id: "verdun", wiki: "Mémorial de Verdun" },
  { id: "memorial-shoah", wiki: "Mémorial de la Shoah", fichier: "Wall of names, Memorial of the Shoah, Paris.jpg", raison: "L'image de l'article est le logo de l'institution. Retenue : photo actuelle du mur des Noms." },
  { id: "debarquement", wiki: "Omaha Beach", fichier: "Omaha Beach secteurs charlie et dog green.JPG", raison: "L'image de l'article est une photo d'archive de juin 1944, alors qu'une photo actuelle existe (priorité 1) : vue actuelle d'Omaha Beach (secteurs Charlie et Dog Green). Retenue : photo de l'article est une photo d'archive de juin 1944, alors qu'une photo actuelle existe (priorité 1) : vue actuelle d'Omaha Beach (secteurs Charlie et Dog Green)." },
  { id: "centre-pompidou", wiki: "Centre Pompidou", fichier: "Centre Georges Pompidou en 2016.jpg", raison: "L'image de l'article est le logo du Centre. Retenue : photo actuelle du bâtiment dans Paris." },
  { id: "mucem", wiki: "Musée des Civilisations de l'Europe et de la Méditerranée", fichier: "Le Musée des Civilisations de l'Europe et de la Méditerranée - MuCEM (Marseille) (14178627994).jpg", raison: "Le fichier de l'image de l'article n'existe plus sur Wikimedia Commons. Retenue : photo actuelle du fort Saint-Jean, qui fait partie du musée." },
  { id: "memorial-acte", wiki: "Mémorial ACTe" },
  { id: "montluc", wiki: "Prison Montluc" },
  { id: "fort-delgres", wiki: "Fort Delgrès" },
  { id: "habitation-clement", wiki: "Habitation Clément" },
];
