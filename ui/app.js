// ui/app.js：把地圖、上課、學測練習、錯題本串起來。網址的 # 決定看哪一頁：
//   #map               學習地圖
//   #learn-P3-1        上課
//   #practice-P3-1     學測練習
//   #review            錯題本
// 為什麼不用 #/learn/P3-1：放進 Claude 的 artifact 時，網址只能帶「#單一名稱」（英數字和連字號）。
// 舊的 #/… 寫法（以前存下的 lastRoute、舊書籤）一樣認得。

import { load, save } from './storage.js';
import { setupInstall } from './install.js';
import { MapView } from './map.js';
import { LessonPlayer } from './lesson.js';
import { PracticePlayer } from './practice.js';
import { ReviewView } from './review.js';
import { setupCloud } from './cloud.js';
import { LabRoom } from './labroom.js';
import { PRACTICE_LESSONS } from '../content/index.js';

const $ = (id) => document.getElementById(id);
setupInstall($('btn-install'), $('offline-badge'));

const state = load();
let cloud = null; // 在 Claude 裡打開時才有：把進度同步到自己的帳號
const persist = () => { save(state); cloud?.push(); };
const root = $('view');
const go = (h) => { location.hash = h; };

const views = {
  map: new MapView(root, { state, save: persist }),
  learn: new LessonPlayer(root, { state, save: persist, go }),
  practice: new PracticePlayer(root, { state, save: persist, go, onScore: renderStars }),
  review: new ReviewView(root, { state, save: persist, onChange: () => renderStars() }),
  lab: new LabRoom(root, { state, save: persist }),
};
let current = null;

function renderStars() {
  const total = PRACTICE_LESSONS.reduce((n, l) => n + (state.practice[l.id]?.best?.stars ?? 0), 0);
  $('star-total').textContent = `★ ${total} / ${PRACTICE_LESSONS.length * 3}`;
  $('star-total').title = '每一份學測練習最多三顆星：★ 得分率 ≥ 50%、★★ ≥ 80%、★★★ 滿分';
}

/** 學測倒數。日期是新聞轉述的大考中心公告（116/1/22 起），請以 116 簡章為準。 */
function renderCountdown() {
  const exam = new Date(2027, 0, 22); // 本地時間 2027-01-22
  const now = new Date();
  const days = Math.ceil((exam - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
  const box = $('countdown');
  if (days > 0) {
    box.textContent = `距離學測 ${days} 天`;
    box.title = '116 學測：2027/1/22（五）起（新聞轉述大考中心公告，請以 116 簡章為準）';
  } else box.textContent = '';
}

function route() {
  const h = location.hash || state.lastRoute || '#map';
  let m;
  let name = 'map', arg = null;
  if ((m = h.match(/^#\/?learn[-/]([A-Za-z][A-Za-z\d]?-\d+)/))) { name = 'learn'; arg = m[1]; }
  else if ((m = h.match(/^#\/?practice[-/]([A-Za-z][A-Za-z\d]?-\d+)/))) { name = 'practice'; arg = m[1]; }
  else if (/^#\/?review/.test(h)) name = 'review';
  else if (/^#\/?lab/.test(h)) name = 'lab';
  if (current && current !== views[name]) current.leave();
  else current?.leave();
  current = views[name];
  current.show(arg);
  for (const a of document.querySelectorAll('.nav a')) a.setAttribute('aria-current', String(a.dataset.view === name || (name === 'learn' && a.dataset.view === 'map')));
  state.lastRoute = h;
  persist();
  renderStars();
}

window.addEventListener('hashchange', route);
renderCountdown();
route();

// 雲端同步（只有在 Claude 的 artifact 裡才會啟動；GitHub Pages、play.bat 時 setupCloud 回傳 null）
setupCloud(state, {
  save: () => save(state),
  badge: $('sync-badge'),
  onRemote: () => {
    // 別的裝置有新進度：更新星星；在地圖或錯題本時直接重畫（上課、作答中不打斷）
    renderStars();
    if (current === views.map || current === views.review) current.show();
  },
}).then((c) => { cloud = c; }).catch(() => {});
