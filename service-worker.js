/* Service worker : network-first (toujours la dernière version du code quand
   il y a du réseau), cache en secours pour le hors-ligne.
   Il ne touche JAMAIS à localStorage : les saisies ne sont pas concernées. */
const CACHE = "kamass-v10";
const FILES = [
  "./", "index.html", "style.css", "program.js", "app.js",
  "manifest.json", "icon-180.png", "icon-512.png", "logo-kmlift.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req, { cache: "no-cache" })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then((r) =>
          r || (req.mode === "navigate" ? caches.match("index.html") : Response.error())
        )
      )
  );
});
