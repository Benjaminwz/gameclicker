// ui/install.js：把遊戲「安裝」成電腦上的 App（PWA），並準備好離線用的檔案。改寫自 amp-quest。
//
// 流程：用 play.bat 打開一次 → 按上面的「安裝成 App」（或瀏覽器網址列右邊的安裝圖示）
//       → 之後從開始功能表／桌面打開，不用再開伺服器（sw.js 會用存下來的檔案）。
// 進度存在 localStorage，App 和用瀏覽器開 http://localhost:8100 是同一份（同一個網址）。
// 所有動作都包在 try/catch：瀏覽器不支援時，遊戲照樣能玩，只是不能安裝。

const CACHE = 'gsat-science-v2'; // 要和 sw.js 一樣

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
  // 0) 嵌在別的頁面裡（例如 Claude 的 artifact）：不能註冊 service worker、也不能安裝，什麼都不做
  let framed = true;
  try { framed = window.self !== window.top; } catch { framed = true; }
  if (framed) return;
  // 1) 註冊 service worker（只有 http://localhost 或 https 才可以）
  const okHost = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  try {
    if ('serviceWorker' in navigator && okHost) navigator.serviceWorker.register('sw.js').catch(() => {});
  } catch { /* 瀏覽器不允許：照樣能玩 */ }
  // 2) 等所有模組都載入完，把它們存起來（伺服器有開的時候才會成功；沒開時就用之前存的）
  window.addEventListener('load', () => {
    setTimeout(() => {
      cacheLoadedFiles()
        .then((n) => { if (n > 0 && badge) { badge.textContent = '✓ 可離線使用'; badge.title = `已存好 ${n} 個檔案；沒開伺服器也能玩`; badge.classList.remove('hidden'); } })
        .catch(() => {});
    }, 1500);
  });

  // 3) 安裝按鈕：Chrome / Edge 判斷「可以安裝」時才會觸發 beforeinstallprompt
  let deferred = null;
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches;
  if (standalone || navigator.standalone || !button) return;

  // iPhone / iPad 的 Safari 沒有 beforeinstallprompt，只能從「分享」選單加入主畫面，所以改成顯示說明
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) {
    button.textContent = '⬇ 加到主畫面';
    button.classList.remove('hidden');
    // 不用 alert()：在按鈕下面顯示說明，再按一次收起來
    const tip = document.createElement('div');
    tip.className = 'install-tip hidden';
    tip.textContent = '在 Safari 下方按「分享」（方框加向上箭頭）→「加入主畫面」。之後從主畫面打開，沒網路也能玩。';
    button.after(tip);
    button.addEventListener('click', () => tip.classList.toggle('hidden'));
    return;
  }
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
