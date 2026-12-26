importScripts("./js/version.js");

const CACHE = `justqr-shell-v${self.JUSTQR_VERSION}`;
const SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.webmanifest",
  "./js/app.js",
  "./js/elements.js",
  "./js/install.js",
  "./js/theme.js",
  "./js/version.js",
  "./js/i18n.js",
  "./i18n/en.json",
  "./i18n/hu.json",
  "./js/scanner.js",
  "./vendor/jsQR.js",
  "./icons/icon-source.png",
  "./icons/icon-source.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("justqr-shell-") && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request)
          .then((response) => {
            const appPath = new URL("./", self.registration.scope).pathname;
            if (response.ok && new URL(request.url).pathname.startsWith(appPath)) {
              const copy = response.clone();
              caches.open(CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() =>
            request.mode === "navigate" ? caches.match("./index.html") : Response.error(),
          ),
    ),
  );
});
