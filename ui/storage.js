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
