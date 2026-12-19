// Service worker : mise en cache des fichiers du site pour la consultation hors ligne.
// VERSION doit suivre package.json (contrôlé par scripts/validate.mjs) : changer de version purge l'ancien cache.
const VERSION = "2.1.0";
const CACHE = "sono-" + VERSION;
const FILES = ["/", "/index.html", "/cours.html", "/outils.html", "/bilan.html", "/cahier.html", "/style.css", "/common.js", "/calc.js", "/data.js", "/cours-data.js", "/cahier-data.js", "/cahier.js",
  "/app.js", "/cours.js", "/outils.js", "/bilan.js", "/favicon.svg", "/manifest.webmanifest"];
// Copie « propre » d'une réponse redirigée (Cloudflare peut rediriger /cours.html vers /cours) : une réponse marquée
// « redirected » ne peut pas servir une navigation depuis le cache.
const clean = r => r.redirected ? r.blob().then(b => new Response(b, { status: 200, headers: r.headers })) : r;
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => fetch(f, { cache: "no-cache" }).then(clean).then(r => { if (!r.ok) throw new Error(f); return c.put(f, r); }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("sono-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Réseau d'abord (contenu à jour), cache en secours hors ligne. Uniquement les requêtes GET de même origine.
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && !r.redirected) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })
    .then(r => r || caches.match(u.pathname.endsWith(".html") ? u.pathname.slice(0, -5) : u.pathname + ".html", { ignoreSearch: true }))
    .then(r => r || caches.match("/index.html"))));
});
