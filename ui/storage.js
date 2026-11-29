// ui/storage.js：進度、星星、錯題存在瀏覽器的 localStorage。
// 為什麼全部包 try/catch：無痕模式、或封鎖網站資料時，localStorage 會丟錯誤；
// 這時遊戲仍要能玩，只是不會記住進度。

const KEY = 'gsat-science:v1';

function fresh() {
  // lessons[id]  ：上課狀態 { status, step, quizScore, at }
  // practice[id] ：學測練習 { best: {score, max, stars, at}, attempts, last: {score, max}, wrong: [題目 key...] }
  // lab.found   ：實驗室圖鑑裡已經發現的反應 id
  return { version: 1, lessons: {}, practice: {}, lab: { found: [] }, lastRoute: null };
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
  const { lastRoute, ...rest } = state; // 進度碼也包含實驗室圖鑑（rest.lab）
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
    return { ...fresh(), lessons: s.lessons, practice: s.practice, lab: { found: Array.isArray(s.lab?.found) ? s.lab.found.filter((x) => typeof x === 'string') : [] } };
  } catch {
    return null;
  }
}

/** 把讀進來的進度「原地」換進 state（其他畫面都拿著同一個 state 物件）。 */
export function replaceState(state, next) {
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, next);
}

// ── 兩份進度合併（換裝置、雲端同步用）──────────────────────────────────
// 規則：課程取「進度比較多」的狀態（一樣多就取比較新的）；練習的最佳成績取高的、
// 作答次數取多的、錯題和最近一次成績取「最近做的那一份」。合併永遠不會讓進度倒退。
const RANK = { new: 0, learning: 1, skipped: 2, tested: 3, done: 3 };
const clone = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
const later = (a, b) => String(a ?? '') >= String(b ?? ''); // ISO 時間字串可以直接比大小

export function mergeStates(a, b) {
  const out = { ...fresh(), lastRoute: a?.lastRoute ?? null };
  const la = a?.lessons ?? {}, lb = b?.lessons ?? {};
  for (const id of new Set([...Object.keys(la), ...Object.keys(lb)])) {
    const x = la[id], y = lb[id];
    if (!x || !y) { out.lessons[id] = clone(x || y); continue; }
    const rx = RANK[x.status] ?? 0, ry = RANK[y.status] ?? 0;
    out.lessons[id] = clone(rx !== ry ? (rx > ry ? x : y) : (later(x.at, y.at) ? x : y));
  }
  const pa = a?.practice ?? {}, pb = b?.practice ?? {};
  for (const id of new Set([...Object.keys(pa), ...Object.keys(pb)])) {
    const x = pa[id], y = pb[id];
    if (!x || !y) { out.practice[id] = clone(x || y); continue; }
    const recent = later(x.last?.at, y.last?.at) ? x : y;
    const bx = x.best, by = y.best;
    const best = !bx ? by : !by ? bx : (by.score / by.max > bx.score / bx.max + 1e-9 ? by : bx);
    out.practice[id] = { best: clone(best), attempts: Math.max(x.attempts ?? 0, y.attempts ?? 0), last: clone(recent.last), wrong: clone(recent.wrong ?? []) };
  }
  // 實驗室圖鑑：兩邊發現的都留著（聯集）
  out.lab = { found: [...new Set([...(a?.lab?.found ?? []), ...(b?.lab?.found ?? [])])].sort() };
  return out;
}

/** 鍵排序後的 JSON：內容一樣、鍵的順序不同時，字串也一樣。 */
const stable = (x) => (Array.isArray(x) ? `[${x.map(stable).join(',')}]`
  : x && typeof x === 'object' ? `{${Object.keys(x).sort().map((k) => `${JSON.stringify(k)}:${stable(x[k])}`).join(',')}}`
  : JSON.stringify(x ?? null));

/** 兩份進度的內容是否一樣（不比 lastRoute，也不管鍵的順序）。 */
export const sameProgress = (a, b) => stable([a?.lessons ?? {}, a?.practice ?? {}, [...(a?.lab?.found ?? [])].sort()]) === stable([b?.lessons ?? {}, b?.practice ?? {}, [...(b?.lab?.found ?? [])].sort()]);
