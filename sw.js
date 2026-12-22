// Offline helper: keeps the app's own files on the phone, so it opens without signal.
// The PDF reader is inside index.html. Chord sheets opened from the home server are fetched straight from it (see index.html); this helper only caches the app's own files.
// VERSION changes with every publish (tools/publish.sh stamps it); a new version replaces the old cache.
const VERSION = "d70a269";
const CACHE = "chord-scroller-" + VERSION;
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png",
               "./icons/maskable-192.png", "./icons/maskable-512.png", "./icons/apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
                .then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("chord-scroller-") && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Cached copy first (instant, works offline); the browser checks sw.js for a new version on its own.
self.addEventListener("fetch", (e) => {
  if (new URL(e.request.url).origin !== location.origin) return;   // other sites (the home server) go straight to the network
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
