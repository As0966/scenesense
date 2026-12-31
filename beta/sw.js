// Offline support: keep every file of the app (and the shared shared/ files) in the
// phone's cache, so the app opens without internet. Bump VERSION after changes.
const VERSION = "scenesense-beta-v15";        // test version: own cache, never touches the main app's
const FILES = ["./", "index.html", "companion.css", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png",
  "js/texts.js", "js/texts_modes.js", "js/modes.js", "js/faults.js", "js/store.js", "js/ble.js", "js/demo.js", "js/voice.js", "js/reliability.js",
  "js/views.js", "js/places.js", "js/app.js", "shared/themes.css", "shared/i18n.js", "shared/icons.js"];

self.addEventListener("install", e => {
  self.skipWaiting();                                  // a new version takes over at once
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim().then(() =>
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("scenesense-beta") && k !== VERSION).map(k => caches.delete(k)))))));
// Network first, always asking the server whether a file changed (no stale scripts after
// an update), the phone's cache only when offline. File URLs carry ?v=<hash> (added by
// scripts/build_companion.py), so offline lookups ignore the query.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => {
    const copy = r.clone();
    caches.open(VERSION).then(c => c.put(e.request, copy));
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
