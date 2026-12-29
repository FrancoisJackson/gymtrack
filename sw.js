// Ouvre l'application même sans réseau : version en ligne d'abord, copie gardée sinon. Les données ne passent pas par ici.
self.addEventListener("install", e => e.waitUntil(caches.open("gymtrack").then(c => c.add("./")).then(() => skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || !(u.origin === location.origin || /^fonts\./.test(u.hostname))) return;
  e.respondWith(caches.open("gymtrack").then(async c => {
    try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch { return (await c.match(e.request, { ignoreSearch: true })) || Response.error(); }
  }));
});
