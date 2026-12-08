// Atlas AI service worker: makes the app installable and open offline.
// (The AI model itself is cached separately by WebLLM.)
const CACHE = "atlas-shell-v2";
const SHELL = ["./", "./index.html", "./worker.js", "./manifest.webmanifest",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/logo.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k.startsWith("atlas-shell-") && k !== CACHE).map((k) => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Never touch model weight downloads; WebLLM manages its own cache.
  if (url.hostname.includes("huggingface") || url.pathname.endsWith(".wasm")) return;
  const isCdn = url.hostname === "cdn.jsdelivr.net";
  if (url.origin !== location.origin && !isCdn) return;
  // Network first for our own pages (so updates show), cache first for pinned CDN libraries.
  if (isCdn) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    })));
  } else {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html"))));
  }
});
