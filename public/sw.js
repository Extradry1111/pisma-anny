/* Работа без интернета и напоминания. После правок поднять номер V. */
const V = "anna-2";
const SHELL = ["/", "/style.css", "/app.js", "/content.js", "/icons.js", "/manifest.webmanifest", "/icon-192.png", "/a/1.json",
  "/f/andika-cyrillic-400-normal.woff2", "/f/andika-cyrillic-700-normal.woff2", "/f/andika-latin-400-normal.woff2", "/f/andika-latin-700-normal.woff2"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== V) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return;
  e.respondWith((async () => {
    const c = await caches.open(V), hit = await c.match(e.request, { ignoreSearch: true });
    if (hit && u.pathname.startsWith("/a/")) return hit;
    const net = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  })());
});
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.title || "Вам письмо от Анны", { body: d.body || "Пора на английский", icon: "/icon-192.png", badge: "/icon-192.png", tag: "anna", lang: "ru" }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    for (const w of await self.clients.matchAll({ type: "window", includeUncontrolled: true })) { try { await w.focus(); return; } catch {} }
    await self.clients.openWindow("/");
  })());
});
