const CACHE = "vesper-v47";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icons/chrome/mark.webp", "icons/logo.svg", "icons/chrome/icon-192.png", "icons/chrome/icon-512.png", "fonts/inter-var.woff2", "vendor/marked.min.js", "vendor/purify.min.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  e.respondWith(fetch(e.request).then(r => { if (r.status === 200) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); } return r; }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
