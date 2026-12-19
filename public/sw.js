/* CodePath service worker — offline reading for installed PWA.
   Strategy: navigations network-first (fresh lessons, offline fallback),
   static assets cache-first (Next.js chunks are content-hashed). */
const CACHE = "codepath-v1";
const CORE = ["/", "/roadmap", "/settings", "/offline", "/manifest.json", "/offline.html",
  "/icons/icon-192.png", "/icons/icon-512.png", "/icons/icon-180.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;           // APIs / cross-origin untouched
  if (url.pathname.startsWith("/api/")) return;              // AI + Telegram never cached
  if (request.headers.get("accept")?.includes("text/html")) {
    // page navigations: network first, fall back to cache then offline page
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(request, copy));
          return res;
        })
        .catch(async () => (await caches.match(request)) || (await caches.match("/offline.html")))
    );
    return;
  }
  // static assets (/_next/static, icons, fonts): cache first, refresh in background
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(request, copy)); }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
