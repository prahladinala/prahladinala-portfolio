const SHELL_CACHE = "prahlad-notes-shell-v4";
const OFFLINE_CACHE = "prahlad-notes-offline-v1";
const ASSET_CACHE = "prahlad-notes-assets-v4";
const IS_LOCAL_DEV =
  self.location.hostname === "localhost" ||
  self.location.hostname === "127.0.0.1";

const PRECACHE_URLS = [
  "/notes",
  "/notes/offline",
  "/notes-manifest.webmanifest",
  "/icons/notes-192.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            fetch(url)
              .then((res) => (res.ok ? cache.put(url, res) : null))
              .catch(() => null),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  const allowed = new Set([SHELL_CACHE, OFFLINE_CACHE, ASSET_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => (!allowed.has(key) ? caches.delete(key) : null)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (!event.data) return;
  if (event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }
  if (event.data.type === "CACHE_URLS" && Array.isArray(event.data.urls)) {
    event.waitUntil(
      caches.open(OFFLINE_CACHE).then((cache) =>
        Promise.allSettled(
          event.data.urls.map((url) =>
            fetch(url)
              .then((res) => (res.ok ? cache.put(url, res) : null))
              .catch(() => null),
          ),
        ),
      ),
    );
  }
});

function isStaticAsset(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/icons/") ||
    pathname.startsWith("/images/") ||
    pathname.startsWith("/api/og")
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // 1. Static & immutable assets:
  //    - In local dev (`localhost` / `127.0.0.1`), Next.js reuses unhashed CSS/JS URLs, so use Network-First.
  //    - In production (hashed immutable chunks), use Cache-First to avoid redundant CDN requests.
  if (isStaticAsset(url.pathname)) {
    if (IS_LOCAL_DEV && url.pathname.startsWith("/_next/static/")) {
      event.respondWith(
        fetch(request, { cache: "no-store" }).catch(async () => {
          const cache = await caches.open(ASSET_CACHE);
          return (
            (await cache.match(request)) || new Response("", { status: 504 })
          );
        }),
      );
      return;
    }

    event.respondWith(
      caches.open(ASSET_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;

        try {
          const networkRes = await fetch(request);
          if (networkRes && networkRes.ok) {
            cache.put(request, networkRes.clone());
          }
          return networkRes;
        } catch {
          return new Response("", { status: 504 });
        }
      }),
    );
    return;
  }

  // 2. HTML page navigations inside /notes: Network-First -> Cache -> /notes/offline
  if (request.mode === "navigate" && url.pathname.startsWith("/notes")) {
    event.respondWith(
      (async () => {
        try {
          const networkRes = await fetch(request);
          if (networkRes && networkRes.ok) {
            const cleanPath = url.pathname.replace(/\/+$/, "") || "/notes";
            const segs = cleanPath.split("/").filter(Boolean);
            const isArticlePage =
              segs.length === 3 &&
              !["tags", "bookmarks", "stats", "offline"].includes(segs[1]);
            const targetCacheName = isArticlePage ? OFFLINE_CACHE : SHELL_CACHE;
            const targetCache = await caches.open(targetCacheName);
            targetCache.put(cleanPath, networkRes.clone());
          }
          return networkRes;
        } catch {
          const offlineCache = await caches.open(OFFLINE_CACHE);
          const saved =
            (await offlineCache.match(url.pathname)) ||
            (await caches.match(request)) ||
            (await caches.match(url.pathname));
          if (saved) return saved;

          const fallback = await caches.match("/notes/offline");
          if (fallback) return fallback;

          return new Response(
            "<h1>You are offline</h1><p>This note has not been cached yet.</p>",
            {
              status: 503,
              headers: { "Content-Type": "text/html; charset=utf-8" },
            },
          );
        }
      })(),
    );
    return;
  }

  // 3. Next.js RSC / App Router transitions under /notes
  if (
    url.pathname.startsWith("/notes") &&
    (url.searchParams.has("_rsc") || request.headers.get("RSC") === "1")
  ) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(OFFLINE_CACHE);
        try {
          const networkRes = await fetch(request);
          if (networkRes && networkRes.ok) {
            cache.put(request, networkRes.clone());
          }
          return networkRes;
        } catch {
          const cached = await cache.match(request);
          if (cached) return cached;
          return new Response("", { status: 504 });
        }
      })(),
    );
  }
});
