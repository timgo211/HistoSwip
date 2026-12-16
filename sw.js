/* HistoSwip — service worker : fonctionne hors ligne après la première visite. */
const CACHE = "histoswip-v44";
const ASSETS = [
  "./",
  "index.html",
  "theme.js",
  "theme.css",
  "styles.css",
  "audio.js",
  "audio-continu.js",
  "audio-continu.css",
  "epoques.js",
  "app.js",
  "data/main.json",
  "data/map.json",
  "data/map-geo.json",
  "data/regions.json",
  "data/batailles.json",
  "data/batailles-geo.json",
  "batailles.js",
  "batailles.css",
  "frise.js",
  "frise.css",
  "data/frise.json",
  "personnages.js",
  "personnages.css",
  "data/personnages.json",
  "lieux.js",
  "lieux.css",
  "data/lieux.json",
  "defi.js",
  "defi.css",
  "data/defi-config.json",
  "hasard.js",
  "hasard.css",
  "data/hasard-config.json",
  "regions.js",
  "map.js",
  "icons.js",
  "manifest.webmanifest",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon-180.png",
  // Polices auto-hébergées (V2.1)
  "assets/fonts/ibm-plex-mono-latin-500-normal.woff2",
  "assets/fonts/ibm-plex-mono-latin-ext-500-normal.woff2",
  "assets/fonts/ibm-plex-sans-latin-400-normal.woff2",
  "assets/fonts/ibm-plex-sans-latin-500-normal.woff2",
  "assets/fonts/ibm-plex-sans-latin-600-normal.woff2",
  "assets/fonts/ibm-plex-sans-latin-ext-400-normal.woff2",
  "assets/fonts/ibm-plex-sans-latin-ext-500-normal.woff2",
  "assets/fonts/ibm-plex-sans-latin-ext-600-normal.woff2",
  "assets/fonts/space-grotesk-latin-500-normal.woff2",
  "assets/fonts/space-grotesk-latin-700-normal.woff2",
  "assets/fonts/space-grotesk-latin-ext-500-normal.woff2",
  "assets/fonts/space-grotesk-latin-ext-700-normal.woff2",
  // personnages:start (généré par tools/build-personnages.mjs)
  "assets/images/personnages/personnage-cro-magnon.webp",
  "assets/images/personnages/personnage-vercingetorix.webp",
  "assets/images/personnages/personnage-clovis.webp",
  "assets/images/personnages/personnage-charlemagne.webp",
  "assets/images/personnages/personnage-alienor.webp",
  "assets/images/personnages/personnage-philippe-auguste.webp",
  "assets/images/personnages/personnage-saint-louis.webp",
  "assets/images/personnages/personnage-jeanne-darc.webp",
  "assets/images/personnages/personnage-francois-ier.webp",
  "assets/images/personnages/personnage-jacques-cartier.webp",
  "assets/images/personnages/personnage-henri-iv.webp",
  "assets/images/personnages/personnage-richelieu.webp",
  "assets/images/personnages/personnage-colbert.webp",
  "assets/images/personnages/personnage-moliere.webp",
  "assets/images/personnages/personnage-louis-xiv.webp",
  "assets/images/personnages/personnage-voltaire.webp",
  "assets/images/personnages/personnage-lafayette.webp",
  "assets/images/personnages/personnage-robespierre.webp",
  "assets/images/personnages/personnage-olympe-de-gouges.webp",
  "assets/images/personnages/personnage-josephine.webp",
  "assets/images/personnages/personnage-napoleon.webp",
  "assets/images/personnages/personnage-victor-hugo.webp",
  "assets/images/personnages/personnage-napoleon-iii.webp",
  "assets/images/personnages/personnage-pasteur.webp",
  "assets/images/personnages/personnage-jules-ferry.webp",
  "assets/images/personnages/personnage-marie-curie.webp",
  "assets/images/personnages/personnage-de-gaulle.webp",
  "assets/images/personnages/personnage-jean-moulin.webp",
  "assets/images/personnages/personnage-josephine-baker.webp",
  "assets/images/personnages/personnage-mitterrand.webp",
  "assets/images/personnages/personnage-simone-veil.webp",
  "assets/images/personnages/personnage-renee-bordereau.webp",
  "assets/images/personnages/personnage-charles-janet.webp",
  "assets/images/personnages/personnage-angelique-du-coudray.webp",
  "assets/images/personnages/personnage-sophie-germain.webp",
  "assets/images/personnages/personnage-jeanne-villepreux-power.webp",
  // personnages:end
  // lieux:start (généré par tools/build-lieux.mjs)
  "assets/images/lieux/lieu-lascaux.webp",
  "assets/images/lieux/lieu-carnac.webp",
  "assets/images/lieux/lieu-pont-du-gard.webp",
  "assets/images/lieux/lieu-arenes-nimes.webp",
  "assets/images/lieux/lieu-fourviere.webp",
  "assets/images/lieux/lieu-alesia.webp",
  "assets/images/lieux/lieu-vezelay.webp",
  "assets/images/lieux/lieu-cluny.webp",
  "assets/images/lieux/lieu-chartres.webp",
  "assets/images/lieux/lieu-carcassonne.webp",
  "assets/images/lieux/lieu-mont-saint-michel.webp",
  "assets/images/lieux/lieu-saint-sernin.webp",
  "assets/images/lieux/lieu-chateau-ducs-bretagne.webp",
  "assets/images/lieux/lieu-bonifacio.webp",
  "assets/images/lieux/lieu-chambord.webp",
  "assets/images/lieux/lieu-chenonceau.webp",
  "assets/images/lieux/lieu-fontainebleau.webp",
  "assets/images/lieux/lieu-versailles.webp",
  "assets/images/lieux/lieu-vaux-le-vicomte.webp",
  "assets/images/lieux/lieu-pantheon.webp",
  "assets/images/lieux/lieu-arc-de-triomphe.webp",
  "assets/images/lieux/lieu-tour-eiffel.webp",
  "assets/images/lieux/lieu-opera-garnier.webp",
  "assets/images/lieux/lieu-sacre-coeur.webp",
  "assets/images/lieux/lieu-familistere-guise.webp",
  "assets/images/lieux/lieu-verdun.webp",
  "assets/images/lieux/lieu-memorial-shoah.webp",
  "assets/images/lieux/lieu-debarquement.webp",
  "assets/images/lieux/lieu-centre-pompidou.webp",
  "assets/images/lieux/lieu-mucem.webp",
  "assets/images/lieux/lieu-memorial-acte.webp",
  "assets/images/lieux/lieu-montluc.webp",
  "assets/images/lieux/lieu-fort-delgres.webp",
  "assets/images/lieux/lieu-habitation-clement.webp",
  "assets/images/lieux/lieu-notre-dame-paris.webp",
  "assets/images/lieux/lieu-chateau-amboise.webp",
  "assets/images/lieux/lieu-palais-papes.webp",
  "assets/images/lieux/lieu-theatre-orange.webp",
  "assets/images/lieux/lieu-cathedrale-amiens.webp",
  "assets/images/lieux/lieu-cathedrale-bourges.webp",
  "assets/images/lieux/lieu-basilique-saint-denis.webp",
  "assets/images/lieux/lieu-chateau-blois.webp",
  "assets/images/lieux/lieu-abbaye-fontevraud.webp",
  "assets/images/lieux/lieu-chateau-chantilly.webp",
  "assets/images/lieux/lieu-citadelle-besancon.webp",
  "assets/images/lieux/lieu-viaduc-garabit.webp",
  "assets/images/lieux/lieu-pont-valentre.webp",
  "assets/images/lieux/lieu-abbaye-moissac.webp",
  "assets/images/lieux/lieu-parlement-bretagne.webp",
  "assets/images/lieux/lieu-abbaye-aux-hommes.webp",
  "assets/images/lieux/lieu-palais-ducs-bourgogne.webp",
  "assets/images/lieux/lieu-chateau-rambouillet.webp",
  "assets/images/lieux/lieu-chateau-montsegur.webp",
  "assets/images/lieux/lieu-memorial-abolition-nantes.webp",
  "assets/images/lieux/lieu-monastere-brou.webp",
  "assets/images/lieux/lieu-abbaye-aurillac.webp",
  "assets/images/lieux/lieu-cite-gastronomie-dijon.webp",
  "assets/images/lieux/lieu-abbaye-tournus.webp",
  "assets/images/lieux/lieu-chateau-valencay.webp",
  "assets/images/lieux/lieu-citadelle-bastia.webp",
  "assets/images/lieux/lieu-palais-gouverneurs-bastia.webp",
  "assets/images/lieux/lieu-abbaye-clairvaux.webp",
  "assets/images/lieux/lieu-abbaye-saint-maur.webp",
  "assets/images/lieux/lieu-abbaye-royaumont.webp",
  "assets/images/lieux/lieu-abbaye-gellone.webp",
  // lieux:end
];
// Portraits servis depuis Wikimedia (statut « externe ») : mis en cache à l'installation,
// sans bloquer celle-ci si Wikimedia ne répond pas. Liste générée par tools/build-personnages.mjs.
const EXTERNAL = [
  // externes:start
  // externes:end
  // externes-lieux:start
  // externes-lieux:end
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(ASSETS).then(() => Promise.all(EXTERNAL.map((u) =>
      fetch(u, { mode: "no-cors" }).then((res) => c.put(u, res)).catch(() => {})))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Fichiers de l'app : réseau d'abord (pour recevoir les mises à jour), cache en secours.
// Portraits Wikimedia (aucun en usage) : cache d'abord. Les polices sont locales depuis la V2.1.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const isExternal = url.hostname === "upload.wikimedia.org"; // portraits externes : cache d'abord
  if (url.origin !== location.origin && !isExternal) return;

  if (isExternal) {
    event.respondWith(
      caches.match(request).then((hit) => hit || fetch(request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(request, copy));
        return res;
      }))
    );
    return;
  }

  // cache: "no-cache" force la revalidation auprès du serveur : sans cela, le
  // cache HTTP du navigateur (10 min sur GitHub Pages) pouvait servir un
  // ancien app.js avec un nouvel index.html après une mise à jour.
  event.respondWith(
    fetch(request, { cache: "no-cache" })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(request, copy));
        }
        return res;
      })
      .catch(() => caches.match(request, { ignoreSearch: true }).then((hit) => hit || caches.match("index.html")))
  );
});
