// Aufräum-Service-Worker: Die Gehalts-App ist nach /gehalt/ umgezogen.
// Ersetzt den alten Service Worker an dieser Adresse, löscht dessen Cache, meldet sich ab
// und lädt offene Seiten neu, damit hier die Startseite erscheint. Daten bleiben erhalten.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('gehalt-')).map(k => caches.delete(k)));
    await self.registration.unregister();
    const cs = await self.clients.matchAll({ type: 'window' });
    cs.forEach(c => { try { c.navigate(c.url); } catch (err) {} });
  })());
});
