// ui/storage.js：進度、星星、錯題存在瀏覽器的 localStorage。
// 為什麼全部包 try/catch：無痕模式、或封鎖網站資料時，localStorage 會丟錯誤；
// 這時遊戲仍要能玩，只是不會記住進度。

const KEY = 'gsat-science:v1';

function fresh() {
  // lessons[id]  ：上課狀態 { status, step, quizScore, at }
  // practice[id] ：學測練習 { best: {score, max, stars, at}, attempts, last: {score, max}, wrong: [題目 key...] }
  return { version: 1, lessons: {}, practice: {}, lastRoute: null };
}

export function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.version === 1 && typeof s.lessons === 'object' && typeof s.practice === 'object') return s;
  } catch { /* 讀不到就用新的 */ }
  return fresh();
}

export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/** 取得（必要時建立）某一課的上課狀態。status：'new'、'learning'、'done'、'tested'、'skipped' */
export function lessonState(state, id) {
  return (state.lessons[id] ??= { status: 'new', step: 0, quizScore: null, at: null });
}

/** 取得（必要時建立）某一課學測練習的紀錄。 */
export function practiceState(state, id) {
  return (state.practice[id] ??= { best: null, attempts: 0, last: null, wrong: [] });
}

// ── 進度碼：在不同裝置之間搬進度 ─────────────────────────────────────────
// 為什麼要這個：進度存在「這台裝置的這個瀏覽器」裡，手機和電腦各存各的。
// 把進度變成一串文字，複製到另一台裝置貼上，就能接著玩。不經過任何伺服器。

/** 進度 → 文字（JSON 轉 UTF-8 再 base64，方便複製貼上）。 */
export function exportCode(state) {
  const { lastRoute, ...rest } = state;
  const bytes = new TextEncoder().encode(JSON.stringify(rest));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return 'GSAT1:' + btoa(bin);
}

/** 文字 → 進度；看不懂就回傳 null。 */
export function importCode(code) {
  try {
    const m = String(code).trim().match(/^GSAT1:([A-Za-z0-9+/=\s]+)$/);
    if (!m) return null;
    const bin = atob(m[1].replace(/\s+/g, ''));
    const s = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
    if (!s || s.version !== 1 || typeof s.lessons !== 'object' || typeof s.practice !== 'object' || !s.lessons || !s.practice) return null;
    return { ...fresh(), lessons: s.lessons, practice: s.practice };
  } catch {
    return null;
  }
}

/** 把讀進來的進度「原地」換進 state（其他畫面都拿著同一個 state 物件）。 */
export function replaceState(state, next) {
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, next);
}
