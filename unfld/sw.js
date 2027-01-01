// Netz zuerst (Updates sofort), offline aus dem Cache. Fotos: Cache zuerst. Version auch in verlauf.js erhöhen.
importScripts("kleidung.js");
const CACHE = "unfld-0.78.0";
// Fotos überleben Updates, sonst lädt jede neue Version alle neu. Nummer nur erhöhen, wenn sich Fotos ändern.
const FOTOS = "unfld-fotos-4";
const ASSETS = ["./", "index.html", "app.css", "kleidung.js", "zeichnen.js", "abzeichnen.js", "entwurf.js", "latzrock.js", "accessoires.js", "taschen.js", "muster.js", "zoom.js", "geschmack.js", "logik.js", "kalender.js", "verlauf.js", "sicherung.js", "bewegung.js", "einraeumen.js", "figur.js", "regal.js", "stuhl.js", "koffer.js", "reisewetter.js", "reisetag.js", "mehrfach.js", "vergangen.js", "video.js", "rueckblick.js", "bauen.js", "farbe.js", "app.js", "vendor/jsQR.js", "etiketten.html", "bilder/quellen.html", "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png",
  "fonts/playfair-display-latin-400-normal.woff2", "fonts/playfair-display-latin-400-italic.woff2", "fonts/public-sans-latin-400-normal.woff2", "fonts/public-sans-latin-500-normal.woff2", "fonts/public-sans-latin-600-normal.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, {cache:"reload"})))).then(() => caches.open(FOTOS)).then(c => Promise.allSettled(photoList().map(async u => await c.match(u) || c.add(new Request(u, {cache:"reload"}))))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("unfld-") && x !== CACHE && x !== FOTOS).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if (r.url.endsWith(".webp")) return e.respondWith(caches.open(FOTOS).then(async c => await c.match(r) || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; })));
  e.respondWith(fetch(r, {cache:"no-cache"}).then(res => {
    if (res.ok && !new URL(r.url).search) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
    return res;
  }).catch(() => caches.open(CACHE).then(c => c.match(r, {ignoreSearch:true})).then(h => h || (r.mode === "navigate" ? Response.redirect(self.registration.scope) : Response.error()))));
});
