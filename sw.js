const CACHE = "wedding-quest-v33";
const CORE_ASSETS = [
  "./index.html",
  "./styles.css?v=30",
  "./wedding-config.js?v=3",
  "./cloud-client.js?v=4",
  "./app.js?v=32",
  "./manifest.webmanifest",
  "./icon.svg",
  "./assets/wedding-hero.jpg",
  "./assets/wedding-walk.jpg",
  "./assets/wedding-bgm.mp3",
  "./assets/wedding-quest-cues.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/i/")) return;
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
      }
      return response;
    }))
  );
});
