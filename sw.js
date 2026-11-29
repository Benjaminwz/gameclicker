// sw.js：讓安裝好的 App 在「沒有開伺服器」時也能玩（離線），而且永遠和資料夾裡的內容同步。
// （照 amp-quest 的同名檔案改寫。）
//
// 兩件事：
// 1. 讀檔：先試網路、失敗才用快取（network-first）。
//    • 有開 play.bat（伺服器在跑）：永遠拿最新的檔案，順便更新快取 → 新增單元不會卡在舊版
//    • 沒開伺服器：連不上 localhost，改用存下來的檔案 → 一樣可以玩
// 2. 同步：照伺服器給的 files.json（所有檔案的清單 + 版本），把「每一個」檔案都存起來。
//    為什麼不能只靠第 1 點：第 1 點只會存「這次打開時有用到」的檔案；
//    同步保證離線時每一課、每張圖都在，而且全部是同一個版本（不會新舊混在一起）。
//    什麼時候同步：第一次安裝時，以及每次打開遊戲時（ui/install.js 會叫我檢查版本）。
//
// 這個檔案要放在最外層資料夾，才管得到所有子資料夾（service worker 只管「自己所在的資料夾以下」）。

const CACHE = 'gsat-science-v1'; // 要和 ui/install.js 一樣
const LIST = 'files.json';
// 沒有清單時（例如用 python -m http.server 開，不是 play.bat）至少存這些
const SHELL = ['./', 'index.html', 'ui/style.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

const abs = (p) => new URL(p, self.registration.scope).href;

/** 同時最多抓 n 個檔案：一次全部丟出去，單機小伺服器反而會變慢。 */
async function pool(items, n, fn) {
  const queue = [...items];
  await Promise.all(Array.from({ length: Math.min(n, queue.length) }, async () => {
    while (queue.length) await fn(queue.shift());
  }));
}

async function cachedList(cache) {
  try { return await (await cache.match(LIST))?.json() ?? null; } catch { return null; }
}

/**
 * 同步一次。回傳結果給頁面顯示：
 *   status: 'installed'（第一次存好）| 'updated'（版本變了，已換成新版）| 'current'（已經是最新）
 *         | 'offline'（連不上伺服器，用上次的版本）| 'nolist'（伺服器沒有清單）| 'partial'（有檔案沒存到）
 */
async function sync() {
  const cache = await caches.open(CACHE);
  const old = await cachedList(cache);
  let list;
  try {
    const res = await fetch(LIST, { cache: 'no-store' });
    if (!res.ok) {
      await cache.addAll(SHELL).catch(() => {});
      return { status: 'nolist', old };
    }
    list = await res.json();
  } catch {
    return { status: 'offline', version: old?.version, updated: old?.updated, count: old?.count };
  }

  const changed = old?.version !== list.version;
  const want = ['./', ...list.files];
  // 版本一樣：只補「缺的」檔案（例如上次同步到一半被關掉）；版本不一樣：全部重抓
  const todo = [];
  for (const f of want) if (changed || !(await cache.match(abs(f)))) todo.push(f);

  const failed = [];
  await pool(todo, 6, async (f) => {
    try {
      const r = await fetch(f, { cache: 'no-store' });
      if (r.ok) await cache.put(abs(f), r);
      else failed.push(f);
    } catch { failed.push(f); }
  });
  const base = { version: list.version, updated: list.updated, count: list.count, fetched: todo.length };
  if (failed.length) return { ...base, status: 'partial', failed };

  // 全部存好了，才把新清單存起來（中途失敗的話，下次還會知道要重抓）
  await cache.put(abs(LIST), new Response(JSON.stringify(list), { headers: { 'Content-Type': 'application/json' } }));
  // 清掉清單裡已經沒有的舊檔案（改名或刪掉的），快取才不會越堆越多
  if (changed) {
    const keep = new Set([...want, LIST].map(abs));
    for (const req of await cache.keys()) if (!keep.has(req.url.split('?')[0])) await cache.delete(req);
  }
  return { ...base, status: !changed ? 'current' : old ? 'updated' : 'installed' };
}

// 同一時間只跑一次同步（安裝、頁面要求可能同時發生）
let running = null;
const syncOnce = () => (running ??= sync().catch(() => ({ status: 'partial', failed: ['?'] })).finally(() => { running = null; }));

self.addEventListener('install', (e) => {
  e.waitUntil(syncOnce());
  self.skipWaiting(); // 新版 sw.js 不用等舊的頁面關掉
});

self.addEventListener('activate', (e) => {
  // 換了快取名稱（例如 v1 → v2）時，把舊的刪掉，不要佔空間
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('gsat-science-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

// 頁面（ui/install.js）傳 {type:'sync'} 過來 → 同步 → 把結果傳回去
self.addEventListener('message', (e) => {
  if (e.data?.type !== 'sync') return;
  e.waitUntil(syncOnce().then((result) => e.source?.postMessage({ type: 'sync-result', ...result })));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (new URL(req.url).pathname.endsWith('/' + LIST)) return; // 清單永遠直接問伺服器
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
      if (req.mode === 'navigate') return (await caches.match(abs('./'))) || (await caches.match(abs('index.html'))) || Response.error();
      return Response.error();
    }
  })());
});
