/* HistoSwip — service worker : fonctionne hors ligne après la première visite. */
const CACHE = "histoswip-v16";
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
  "regions.js",
  "map.js",
  "icons.js",
  "manifest.webmanifest",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Fichiers de l'app : réseau d'abord (pour recevoir les mises à jour), cache en secours.
// Polices Google : cache d'abord.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const isFont = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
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
