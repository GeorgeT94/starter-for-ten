// Starter for Ten: lets the quiz open and play with no connection.
// The page, fonts, sign-in script and each day's pictures/audio are kept on the device.
// Quiz data is saved by the page itself; scores, sign-in and the leaderboard always use the network.
const V = "uc-v1", MEDIA = "uc-media-v1";
const SHELL = ["/", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V && k !== MEDIA).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

async function networkFirst(req, key) {
  const c = await caches.open(V);
  try {
    const r = await fetch(req);
    if (r.ok) c.put(key || req, r.clone());
    return r;
  } catch (e) {
    const m = await c.match(key || req);
    if (m) return m;
    throw e;
  }
}
async function swr(req) {
  const c = await caches.open(V);
  const m = await c.match(req);
  const f = fetch(req).then((r) => { if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; }).catch(() => m);
  return m || f;
}
async function media(req) {
  const c = await caches.open(MEDIA);
  const url = new URL(req.url); url.hash = "";
  let m = await c.match(url.href);
  if (!m) {
    try {
      const r = await fetch(url.href);
      if (r.ok) c.put(url.href, r.clone());
      if (!req.headers.get("range")) return r;
      m = r;
    } catch (e) { return new Response("", { status: 504 }); }
  }
  const range = req.headers.get("range");
  if (!range) return m;
  const b = await m.clone().blob();
  const mm = /bytes=(\d*)-(\d*)/.exec(range);
  let a = mm && mm[1] ? +mm[1] : 0, z = mm && mm[2] ? Math.min(+mm[2], b.size - 1) : b.size - 1;
  if (mm && !mm[1] && mm[2]) { a = Math.max(0, b.size - +mm[2]); z = b.size - 1; }
  if (a >= b.size) return new Response("", { status: 416, headers: { "Content-Range": "bytes */" + b.size } });
  return new Response(b.slice(a, z + 1), {
    status: 206,
    headers: { "Content-Type": m.headers.get("Content-Type") || "audio/mpeg", "Content-Range": `bytes ${a}-${z}/${b.size}`, "Content-Length": String(z - a + 1), "Accept-Ranges": "bytes" }
  });
}

self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  if (u.origin === location.origin) {
    if (r.mode === "navigate") return e.respondWith(networkFirst(r, "/"));
    if (u.pathname.startsWith("/api/media")) return e.respondWith(media(r));
    if (u.pathname === "/api/config") return e.respondWith(networkFirst(r));
    if (u.pathname.startsWith("/api/")) return;
    if (u.pathname === "/" || u.pathname === "/manifest.webmanifest" || u.pathname.startsWith("/icons/")) return e.respondWith(networkFirst(r));
    return;
  }
  if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com" || u.hostname === "cdn.jsdelivr.net") e.respondWith(swr(r));
});
