const CACHE_NAME = "decorei-tjsp-v4.2";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./js/core.js",
  "./js/ciclo.js",
  "./js/dashboard.js",
  "./js/lei-seca.js",
  "./js/basicos.js",
  "./js/flashcards.js",
  "./js/banco.js",
  "./js/simulados.js",
  "./js/redacao.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});