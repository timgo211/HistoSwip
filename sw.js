/* HistoSwip — service worker : fonctionne hors ligne après la première visite. */
const CACHE = "histoswip-v17";
const ASSETS = [
  "./",
  "index.html",
  "theme.js",
  "theme.css",
  "styles.css",
  "audio.js",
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
  "regions.js",
  "map.js",
  "icons.js",
  "manifest.webmanifest",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  // personnages:start (généré par tools/build-personnages.mjs)
  "assets/images/personnages/personnage-philippe-auguste.webp",
  "assets/images/personnages/personnage-saint-louis.webp",
  "assets/images/personnages/personnage-jeanne-darc.webp",
  "assets/images/personnages/personnage-jules-ferry.webp",
  "assets/images/personnages/personnage-jean-moulin.webp",
  "assets/images/personnages/personnage-josephine-baker.webp",
  // personnages:end
];
// Portraits servis depuis Wikimedia (statut « externe ») : mis en cache à l'installation,
// sans bloquer celle-ci si Wikimedia ne répond pas. Liste générée par tools/build-personnages.mjs.
const EXTERNAL = [
  // externes:start
  // externes:end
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
// Polices Google et portraits Wikimedia : cache d'abord.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const isFont = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com"
    || url.hostname === "upload.wikimedia.org"; // portraits externes : même stratégie, cache d'abord
  if (url.origin !== location.origin && !isFont) return;

  if (isFont) {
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
