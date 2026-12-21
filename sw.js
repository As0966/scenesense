// Offline support: keep every file of the app (and the shared shared/ files) in the
// phone's cache, so the app opens without internet. Bump VERSION after changes.
const VERSION = "scenesense-companion-v5";
const FILES = ["./", "index.html", "companion.css", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png",
  "js/texts.js", "js/faults.js", "js/store.js", "js/ble.js", "js/demo.js", "js/voice.js", "js/reliability.js",
  "js/views.js", "js/places.js", "js/app.js", "shared/themes.css", "shared/i18n.js", "shared/icons.js"];

self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))));
// Network first (so updates arrive), cache when offline.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone();
    caches.open(VERSION).then(c => c.put(e.request, copy));
    return r;
  }).catch(() => caches.match(e.request)));
});
