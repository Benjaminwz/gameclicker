// ui/scoring.js：學測自然考科的計分規則。這個檔案不碰畫面，所以可以在 Node 裡測試（tests/scoring.test.js）。
//
// 規則來源（見 docs/SCOPE.md §1.1）：大考中心《114 學年度學科能力測驗試題 自然考科》封面「選擇題計分方式」。
//   單選：答對得分；答錯、未作答、劃記多於一個 → 0 分。
//   多選：n 個選項各自獨立判定。全對得全部分數；答錯 k 個選項 → 得 (n − 2k)/n 的分數；
//         低於 0 分或所有選項都沒作答 → 0 分。
//   「答錯一個選項」＝ 該選的沒選，或不該選的選了。
// 為什麼要自己算一遍：多選題「沒把握的選項要不要選」是真的會影響分數的策略問題，
// 遊戲每次都把 (n − 2k)/n 算給你看，練到看一眼就知道。

export const DEFAULT_POINTS = 2; // 114 學測：選擇題每題 2 分

/** 單選。choice：選了第幾個（0 起算），沒選是 null。 */
export function scoreSingle(choice, answer, points = DEFAULT_POINTS) {
  const correct = choice === answer;
  return { score: correct ? points : 0, max: points, correct, blank: choice === null || choice === undefined };
}

/**
 * 多選。selected：選了哪些（陣列或 Set，0 起算）；answer：正確的那些；n：選項數。
 * 回傳 k（答錯幾個選項）、missed（該選沒選）、extra（不該選卻選了），以及分數。
 */
export function scoreMulti(selected, answer, n, points = DEFAULT_POINTS) {
  const sel = new Set(selected);
  const ans = new Set(answer);
  const missed = [], extra = [];
  for (let i = 0; i < n; i++) {
    if (ans.has(i) && !sel.has(i)) missed.push(i);
    if (!ans.has(i) && sel.has(i)) extra.push(i);
  }
  const k = missed.length + extra.length;
  const blank = sel.size === 0;
  // 先用整數算 (n − 2k)，最後才除，避免 0.1 + 0.2 那種浮點誤差
  const frac = blank ? 0 : Math.max(0, n - 2 * k) / n;
  return { score: points * frac, max: points, k, missed, extra, blank, correct: k === 0 && !blank, frac };
}

/** 非選擇題的數值答案：相對誤差在 tol 以內就算對（tol 預設 2%，對應有效數字約兩三位的計算）。 */
export function scoreNumber(value, answer, { tol = 0.02, points = DEFAULT_POINTS } = {}) {
  const ok = value !== null && Number.isFinite(value) &&
    (answer === 0 ? Math.abs(value) < 1e-9 : Math.abs(value - answer) <= Math.abs(answer) * tol);
  return { score: ok ? points : 0, max: points, correct: ok, blank: value === null };
}

/** 自評的非選擇題：勾了幾個評分要點，就得幾份分數（遊戲沒辦法替你改文字，只能請你對照參考答案）。 */
export function scoreRubric(checked, rubricLength, points = DEFAULT_POINTS) {
  const n = Math.max(1, rubricLength);
  const c = Math.min(n, Math.max(0, checked));
  return { score: (points * c) / n, max: points, correct: c === n };
}

/** 一次練習的星星：★ 得分率 ≥ 50%、★★ ≥ 80%、★★★ 滿分。 */
export function starsFor(score, max) {
  if (!max) return 0;
  const r = score / max;
  if (r >= 1 - 1e-9) return 3;
  if (r >= 0.8 - 1e-9) return 2;
  if (r >= 0.5 - 1e-9) return 1;
  return 0;
}

/** 把多選題的計分過程寫成一句話給學生看。 */
export function explainMulti({ k, blank }, n, points = DEFAULT_POINTS) {
  if (blank) return '全部沒作答 → 0 分';
  if (k === 0) return `全對 → ${points} 分`;
  const raw = n - 2 * k;
  const got = Math.max(0, raw) * points / n;
  return raw > 0
    ? `答錯 ${k} 個選項 → (${n} − 2×${k}) / ${n} × ${points} = ${Math.round(got * 100) / 100} 分`
    : `答錯 ${k} 個選項 → (${n} − 2×${k}) / ${n} ≤ 0 → 0 分`;
}
