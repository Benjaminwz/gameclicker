// sw.js：讓安裝好的 App 在「沒有開伺服器」時也能玩（離線）。改寫自 amp-quest。
//
// 策略：先試網路、失敗才用快取（network-first）。
//   • 有開 play.bat（伺服器在跑）：永遠拿最新的檔案，順便更新快取 → 改了內容不會卡在舊版
//   • 沒開伺服器：連不上 localhost，改用上次存下來的檔案 → 一樣可以玩
// 這個檔案要放在最外層資料夾，才管得到所有子資料夾（service worker 只管「自己所在的資料夾以下」）。
// 所有課程模組都在開頭就 import，所以「打開一次」就會全部經過這裡、全部存進快取（另見 ui/install.js）。

const CACHE = 'gsat-science-v2';
const SHELL = ['./', 'index.html', 'ui/style.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  // 換了快取名稱（例如 v1 → v2）時，把舊的刪掉，不要佔空間
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('gsat-science-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(req);
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    } catch {
      const hit = await caches.match(req, { ignoreSearch: true });
      if (hit) return hit;
      // 打開 App（網址是資料夾）時，用存下來的首頁
      if (req.mode === 'navigate') return (await caches.match('./')) || (await caches.match('index.html')) || Response.error();
      return Response.error();
    }
  })());
});
