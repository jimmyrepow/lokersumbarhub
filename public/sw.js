/* SUMBARHUB service worker: lightweight offline shell + static asset cache. */
const CACHE_NAME = "sumbarhub-cache-v8";
const PRECACHE_URLS = [
  "/offline.html",
  "/logo.webp",
  "/og-image.webp",
  "/images/sumbarhub/ekosistem-digital-pendidikan-dan-karier.webp",
  "/images/sumbarhub/ilustrasi-rekrutmen-karier-bernuansa-minangkabau.webp",
  "/images/sumbarhub/offline-confusion-with-laptop-and-cat.webp",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Never cache API responses or authenticated dashboard pages.
  const privatePaths = ["/api/", "/admin", "/dashboard", "/employer", "/tugaskawan/admin", "/login", "/register", "/verifikasi-email"];
  if (privatePaths.some((prefix) => url.pathname === prefix || url.pathname.startsWith(`${prefix}/`))) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && !response.headers.get("set-cookie")) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => undefined);
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match("/offline.html"))
        )
    );
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || /\.(?:css|js|png|jpg|jpeg|svg|webp|ico|woff2?)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => undefined);
          }
          return response;
        });
      })
    );
  }
});
