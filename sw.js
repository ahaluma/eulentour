// Die Eulentour ist umgezogen (index.html). Dieser Service Worker ersetzt den alten, damit Geräte, die das Spiel
// ohne Netz abgelegt hatten, die Umzugsseite sehen. Er räumt nur die alten Vorräte (eulentour-<Nummer>) weg, nicht
// die der neuen Seiten auf derselben Domain (eulentour-vs-…, eulentour-gs-…), und meldet sich dann ab.
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (ev) => {
  ev.waitUntil((async () => {
    const namen = await caches.keys();
    await Promise.all(namen.filter((n) => /^eulentour-\d+$/.test(n)).map((n) => caches.delete(n)));
    await self.registration.unregister();
    for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url);
  })());
});
