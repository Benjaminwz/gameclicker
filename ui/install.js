// ui/install.js：把遊戲「安裝」成電腦上的 App（PWA），並準備好離線用的檔案。改寫自 amp-quest。
//
// 流程：用 play.bat 打開一次 → 按上面的「安裝成 App」（或瀏覽器網址列右邊的安裝圖示）
//       → 之後從開始功能表／桌面打開，不用再開伺服器（sw.js 會用存下來的檔案）。
// 進度存在 localStorage，App 和用瀏覽器開 http://localhost:8100 是同一份（同一個網址）。
// 所有動作都包在 try/catch：瀏覽器不支援時，遊戲照樣能玩，只是不能安裝。

const CACHE = 'gsat-science-v1'; // 要和 sw.js 一樣

/** 把這次載入用到的所有檔案（所有 .js 模組、css、圖示）存進快取，離線時才有東西可用。 */
async function cacheLoadedFiles() {
  if (!('caches' in window)) return 0;
  const urls = new Set([location.pathname, 'index.html', 'manifest.webmanifest', 'icons/icon-maskable-192.png', 'icons/icon-maskable-512.png']);
  for (const e of performance.getEntriesByType('resource')) {
    try {
      const u = new URL(e.name);
      if (u.origin === location.origin) urls.add(u.pathname);
    } catch { /* 略過 */ }
  }
  const cache = await caches.open(CACHE);
  const results = await Promise.all([...urls].map((u) => cache.add(u).then(() => true).catch(() => false)));
  return results.filter(Boolean).length;
}

/**
 * @param button  「安裝成 App」按鈕（瀏覽器說可以安裝時才顯示）
 * @param badge   顯示「可離線使用」的小字（存好檔案後出現）
 */
export function setupInstall(button, badge) {
  // 1) 註冊 service worker（只有 http://localhost 或 https 才可以）
  const okHost = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  // 離線要「兩樣都有」才成立：service worker 註冊成功（沒開伺服器時由它回應）＋檔案都存進快取
  const swReady = ('serviceWorker' in navigator && okHost)
    ? navigator.serviceWorker.register('sw.js').then(() => true).catch(() => false)
    : Promise.resolve(false);
  // 2) 等所有模組都載入完，把它們存起來（伺服器有開的時候才會成功；沒開時就用之前存的）
  window.addEventListener('load', () => {
    setTimeout(async () => {
      try {
        const [sw, n] = await Promise.all([swReady, cacheLoadedFiles()]);
        if (!badge) return;
        if (sw && n > 0) {
          badge.textContent = '✓ 可離線使用';
          badge.title = `已存好 ${n} 個檔案；沒開伺服器也能玩`;
        } else {
          badge.textContent = '目前只能連線玩';
          badge.title = '這個瀏覽器沒有啟用離線功能（service worker）。請用 Chrome 或 Edge 開 play.bat 的網址，再按「安裝成 App」。';
          badge.classList.add('muted');
        }
        badge.classList.remove('hidden');
      } catch { /* 沒有離線功能也能玩 */ }
    }, 1500);
  });

  // 3) 安裝按鈕：Chrome / Edge 判斷「可以安裝」時才會觸發 beforeinstallprompt
  let deferred = null;
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches;
  if (standalone || !button) return;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    button.classList.remove('hidden');
  });
  button.addEventListener('click', async () => {
    if (!deferred) return;
    deferred.prompt();
    try { await deferred.userChoice; } catch { /* 使用者關掉了 */ }
    deferred = null;
    button.classList.add('hidden');
  });
  window.addEventListener('appinstalled', () => button.classList.add('hidden'));
}
