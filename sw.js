// ============================================================
//  SERVICE WORKER: makes the app work offline.
//  It keeps a copy of every app file on the phone (the "cache") and
//  serves those copies, so the app opens even with no internet.
//
//  !! Whenever you change ANY app file, bump CACHE_VERSION below
//  !! (e.g. v1 → v2). That tells phones to download the new files.
// ============================================================
const CACHE_VERSION = "v1";
const CACHE_NAME = "daycare-box-" + CACHE_VERSION;

// Every file the app needs, so it can run with no internet
const APP_FILES = [
  "./",
  "index.html",
  "style.css",
  "app.js",
  "manifest.webmanifest",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
];

// 1. INSTALL: download all the app files into the cache
self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(APP_FILES);
    })
  );
  self.skipWaiting(); // use the new version straight away
});

// 2. ACTIVATE: delete caches from older versions
self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(
        names
          .filter(function (name) {
            return name.startsWith("daycare-box-") && name !== CACHE_NAME;
          })
          .map(function (name) {
            return caches.delete(name);
          })
      );
    })
  );
  self.clients.claim(); // take control of open pages right away
});

// 3. FETCH: whenever the app asks for a file, give the cached copy if we
//    have one; otherwise try the internet.
self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(function (cached) {
      return cached || fetch(event.request);
    })
  );
});
