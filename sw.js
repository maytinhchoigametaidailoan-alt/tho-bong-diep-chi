const CACHE_NAME = "tho-bong-diep-chi-v9";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=9",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./js/data_world.js?v=9",
  "./js/data_coloring.js?v=9",
  "./js/data_creative.js?v=9",
  "./js/mascot.js?v=9",
  "./js/audio.js?v=9",
  "./js/games_core.js?v=9",
  "./js/games_extra.js?v=9",
  "./js/app.js?v=9",
  "./audio/manifest.json",
  "./img/manifest.json",
];

let precachePromise = null;

async function broadcast(msg) {
  const clients = await self.clients.matchAll({ includeUncontrolled: true, type: "window" });
  for (const client of clients) {
    client.postMessage(msg);
  }
}

async function getAllAssetUrls() {
  const set = new Set(CORE_ASSETS);
  for (const mUrl of ["./audio/manifest.json", "./img/manifest.json"]) {
    try {
      const res = await fetch(mUrl, { cache: "no-store" }).catch(() => caches.match(mUrl, { ignoreSearch: true }));
      if (res && res.ok) {
        const files = await res.json();
        const prefix = mUrl.includes("audio") ? "./audio/" : "./";
        for (const f of files) set.add(`${prefix}${f}`);
      }
    } catch (_) {}
  }
  return Array.from(set);
}

async function countCached(urls) {
  const cache = await caches.open(CACHE_NAME);
  let cached = 0;
  for (const u of urls) {
    const m = await cache.match(u, { ignoreSearch: true });
    if (m) cached++;
  }
  return cached;
}

async function fetchAndStore(cache, url) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { cache: "no-cache" });
      if (res && res.ok) {
        await cache.put(url, res.clone());
        return true;
      }
    } catch (_) {}
  }
  return false;
}

async function cacheAllInBatches() {
  if (precachePromise) return precachePromise;
  precachePromise = (async () => {
    const cache = await caches.open(CACHE_NAME);
    const urls = await getAllAssetUrls();
    const total = urls.length;
    const missing = [];
    let cached = 0;

    for (const u of urls) {
      const m = await cache.match(u, { ignoreSearch: true });
      if (m) cached++;
      else missing.push(u);
    }

    await broadcast({ type: "OFFLINE_PROGRESS", cached, total, done: missing.length === 0 });

    const BATCH = 12;
    for (let i = 0; i < missing.length; i += BATCH) {
      const slice = missing.slice(i, i + BATCH);
      const results = await Promise.all(slice.map((u) => fetchAndStore(cache, u)));
      cached += results.filter(Boolean).length;
      await broadcast({ type: "OFFLINE_PROGRESS", cached, total, done: cached >= total });
    }

    const finalCached = await countCached(urls);
    await broadcast({ type: "OFFLINE_PROGRESS", cached: finalCached, total, done: finalCached >= total });
    return { cached: finalCached, total };
  })().finally(() => {
    precachePromise = null;
  });
  return precachePromise;
}

function makeRangeResponse(fullResponse, rangeHeader) {
  return fullResponse.arrayBuffer().then((buf) => {
    const total = buf.byteLength;
    const match = /^bytes=(\d*)-(\d*)$/i.exec((rangeHeader || "").trim());
    if (!match) return new Response(buf, { status: 200, headers: fullResponse.headers });

    let start = match[1] === "" ? 0 : parseInt(match[1], 10);
    let end = match[2] === "" ? total - 1 : parseInt(match[2], 10);
    if (match[1] === "" && match[2] !== "") {
      start = Math.max(0, total - parseInt(match[2], 10));
      end = total - 1;
    }
    if (isNaN(start) || isNaN(end) || start >= total || start > end) {
      return new Response(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${total}` },
      });
    }
    end = Math.min(end, total - 1);
    const sliced = buf.slice(start, end + 1);
    const contentType = fullResponse.headers.get("Content-Type") || "audio/mpeg";
    return new Response(sliced, {
      status: 206,
      statusText: "Partial Content",
      headers: {
        "Content-Type": contentType,
        "Accept-Ranges": "bytes",
        "Content-Range": `bytes ${start}-${end}/${total}`,
        "Content-Length": String(sliced.byteLength),
      },
    });
  });
}

function fetchWithTimeout(request, ms = 2000) {
  return new Promise((resolve, reject) => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    fetch(request, { signal: ctrl.signal })
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.all(CORE_ASSETS.map((u) => fetchAndStore(cache, u)));
      await cacheAllInBatches();
      self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type === "CHECK_OFFLINE_STATUS") {
    event.waitUntil(
      (async () => {
        const urls = await getAllAssetUrls();
        const cached = await countCached(urls);
        const total = urls.length;
        const msg = { type: "OFFLINE_PROGRESS", cached, total, done: cached >= total };
        if (event.source && event.source.postMessage) event.source.postMessage(msg);
        else await broadcast(msg);
      })()
    );
  } else if (data.type === "PRECACHE_ALL") {
    event.waitUntil(cacheAllInBatches());
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = req.url;

  if (url.includes("/audio/") || url.includes("/icons/") || url.includes("/img/")) {
    const rangeHeader = req.headers.get("range");
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(req, { ignoreSearch: true });
        if (cached) {
          if (rangeHeader) return makeRangeResponse(cached, rangeHeader);
          return cached;
        }
        try {
          const cleanReq = rangeHeader ? new Request(req.url, { method: "GET" }) : req;
          const netRes = await fetch(cleanReq);
          if (netRes && netRes.ok && netRes.status === 200) {
            await cache.put(cleanReq, netRes.clone());
            if (rangeHeader) return makeRangeResponse(netRes, rangeHeader);
          }
          return netRes;
        } catch (err) {
          return new Response("", { status: 503, statusText: "Offline" });
        }
      })()
    );
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
          const res = await fetchWithTimeout(req, 2000);
          if (res && res.ok) {
            await cache.put("./index.html", res.clone());
            return res;
          }
        } catch (_) {}
        return (await cache.match(req, { ignoreSearch: true })) || (await cache.match("./index.html")) || (await cache.match("./"));
      })()
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const res = await fetchWithTimeout(req, 2000);
        if (res && res.ok && res.status === 200) {
          await cache.put(req, res.clone());
        }
        return res;
      } catch (_) {
        const cached = await cache.match(req, { ignoreSearch: true });
        if (cached) return cached;
        return new Response("", { status: 503, statusText: "Offline" });
      }
    })()
  );
});
