// content/inquiry/x1-1.js：X1-1 變因與實驗設計（學習表現 po-Vc-2、pe-Vc-1、pe-Vc-2）
import { meter, eq, plotStep, table } from '../kit.js';
import { pendulumT } from '../../sim/mechanics.js';
import { rng } from '../../sim/bio.js';

/** 常態分布的亂數（Box–Muller），用可重現的 rng。 */
export function normal(rand) { const u = 1 - rand(), v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

// 基準條件：擺長 0.50 m、擺錘 50 g、擺角 10°。每次「測量」用碼錶計時 10 次擺動，計時誤差約 ±0.1 s。
export const BASE = { L: 0.5, m: 50, a: 10 };
const VARS = {
  L: { name: '擺長', unit: 'm', values: [0.2, 0.4, 0.6, 0.8, 1.0], fmt: (v) => v.toFixed(1) },
  m: { name: '擺錘質量', unit: 'g', values: [20, 50, 100, 150, 200], fmt: (v) => String(v) },
  a: { name: '擺角', unit: '°', values: [5, 10, 15, 20, 25], fmt: (v) => String(v) },
  Lm: { name: '擺長和質量「一起」改', unit: '', values: [0, 1, 2, 3, 4], fmt: (v) => `${[0.2, 0.4, 0.6, 0.8, 1.0][v].toFixed(1)} m／${[20, 50, 100, 150, 200][v]} g` },
};
/** 依設計產生 5 組「量到的」週期（真正的週期由單擺公式算，加上計時誤差）。 */
export function runDesign(key, seed = 5) {
  const rand = rng(seed);
  return VARS[key].values.map((v) => {
    const c = { ...BASE };
    if (key === 'Lm') { c.L = [0.2, 0.4, 0.6, 0.8, 1.0][v]; c.m = [20, 50, 100, 150, 200][v]; } else c[key] = v;
    const T = pendulumT(c.L, c.a); // 質量不在公式裡：真的不影響
    return { v, c, T: T + (0.1 * normal(rand)) / 10 };
  });
}
/** 計時 n 次擺動、重複 N 次：每次的週期估計值，與平均。人按碼錶的誤差 σ（秒）。 */
export function timing(n, N, sigma = 0.1, seed = 9) {
  const rand = rng(seed), T = pendulumT(BASE.L, BASE.a);
  const est = Array.from({ length: N }, () => (n * T + sigma * normal(rand) - sigma * normal(rand)) / n); // 開始、停止各有一次誤差
  const mean = est.reduce((a, b) => a + b, 0) / N;
  return { T, est, mean, spread: (Math.SQRT2 * sigma) / n, meanErr: (Math.SQRT2 * sigma) / (n * Math.sqrt(N)) };
}

export default {
  id: 'X1-1',
  title: '變因與實驗設計',
  minutes: 10,
  codes: ['po-Vc-2', 'pe-Vc-1', 'pe-Vc-2'],
  summary: '一次只改一個變因、其他保持不變；多量幾次、量長一點，讓結果可信',
  bridge: {
    known: '國中：操縱變因、應變變因、控制變因；P1-1：測量與誤差',
    added: '把問題變成可驗證的假說；辨認多個變因並規劃測試；同時改兩個變因為什麼不行；重複測量與計時多次擺動如何減少誤差',
  },
  steps: [
    {
      title: '單擺的週期和什麼有關？一次只改一個',
      html: `
        <p>問題：「單擺擺動一次的時間（週期）和什麼有關？」可能的因素：擺長、擺錘質量、擺角。把它變成<b>可驗證的假說</b>：例如「擺長越長，週期越長」（po-Vc-2）。</p>
        <ul>
          <li><b>操縱變因</b>（自變項）：你刻意改變的那一個。</li>
          <li><b>應變變因</b>（應變項）：因此改變、要測量的結果（週期）。</li>
          <li><b>控制變因</b>：其他可能有影響的因素，全部保持不變。</li>
        </ul>
        <p>如果<b>同時</b>改變擺長和質量，週期變了，你沒辦法知道是誰造成的（pe-Vc-1）。</p>
        <p class="note">「量到的」週期由單擺公式算出，再加上碼錶計時的隨機誤差（計時 10 次擺動）。</p>`,
      try: '依序選「擺長」「擺錘質量」「擺角」：只有擺長讓週期明顯改變。再選「一起改」：看得出是擺長還是質量的影響嗎？',
      build: plotStep({
        x: { min: -0.5, max: 4.5, label: '第幾組（操縱變因由小到大）', ticks: [0, 1, 2, 3, 4] },
        y: { min: 0.6, max: 2.2, label: '量到的週期（s）' },
        choices: [{ key: 'k', label: '操縱變因', value: 'L', options: Object.entries(VARS).map(([k, v]) => ({ value: k, text: v.name })) }],
        draw(g, p) { const d = runDesign(p.k); g.polyline(d.map((r, i) => [i, r.T]), { dots: true }); d.forEach((r, i) => g.label(`${VARS[p.k].fmt(r.v)}${VARS[p.k].unit}`, i - 0.3, r.T + 0.1)); },
        readout: (p) => {
          const d = runDesign(p.k), V = VARS[p.k];
          const ctrl = p.k === 'Lm' ? '只控制了擺角（擺長和質量同時在變）' : Object.keys(BASE).filter((k) => k !== p.k).map((k) => `${VARS[k].name} ${VARS[k].fmt(BASE[k])}${VARS[k].unit}`).join('、');
          return meter('結論', p.k === 'L' ? '擺長越長，週期越長' : p.k === 'Lm' ? '無法判斷是哪一個造成的（設計錯誤）' : `改變${V.name}，週期幾乎不變`) + eq(`控制變因：${ctrl}`) + table([['組', V.name, '週期（s）'], ...d.map((r, i) => [i + 1, V.fmt(r.v), r.T.toFixed(2)])]);
        },
      }),
    },
    {
      title: '為什麼要量 10 次擺動、重複好幾次',
      html: `
        <p>用手按碼錶，開始和停止各有約 0.1 秒的隨機誤差。誤差是固定的「一筆」，所以（pe-Vc-2）：</p>
        <ul>
          <li><b>一次計時多次擺動</b>（例如 10 次）再除以 10：每個週期分到的誤差變成 1/10。</li>
          <li><b>重複多次取平均</b>：隨機誤差會互相抵消一部分，平均值的誤差約與 1/√(次數) 成正比。</li>
          <li>重複不能消除<b>系統誤差</b>（例如碼錶本身走得慢、每次都太晚按），要靠校正或改進方法。</li>
        </ul>
        <p class="note">點是每一次的週期估計值（模擬），實線是真正的週期，虛線是平均。</p>`,
      try: '只計時 1 次擺動、量 1 次：估計值可能差很多。把擺動次數調到 10、重複 10 次：點擠在一起，平均幾乎貼著真實值。',
      build: plotStep({
        x: { min: 0, max: 21, label: '第幾次測量' },
        y: { min: 1.1, max: 1.75, label: '週期的估計值（s）' },
        params: [
          { key: 'n', label: '一次計時幾次擺動', min: 1, max: 20, step: 1, value: 1, format: (v) => `${v} 次` },
          { key: 'N', label: '重複測量', min: 1, max: 20, step: 1, value: 5, format: (v) => `${v} 次` },
        ],
        draw(g, p) { const r = timing(p.n, p.N); g.hline(r.T, { color: g.c.good, dash: [], label: `真實 ${r.T.toFixed(3)} s` }); g.hline(r.mean, { label: `平均 ${r.mean.toFixed(3)} s` }); r.est.forEach((v, i) => g.point(i + 1, v, { r: 4 })); },
        readout: (p) => { const r = timing(p.n, p.N); return meter('平均值與真實值相差', `${Math.abs(r.mean - r.T).toFixed(3)} s`) + eq(`單次估計的典型誤差 ≈ √2 × 0.1 ÷ ${p.n} = ${r.spread.toFixed(3)} s`) + eq(`平均值的典型誤差 ≈ ${r.meanErr.toFixed(3)} s（再除以 √${p.N}）`); },
      }),
    },
  ],
  keyPoints: [
    '把問題寫成可驗證的假說，找出操縱、應變、控制變因。',
    '一次只改變一個操縱變因，其他變因保持不變，結論才明確。',
    '計時多個週期再平均，可把人為計時誤差分攤掉。',
    '重複測量取平均可減少隨機誤差（約與 1/√次數 成正比），但不能消除系統誤差。',
    '規劃實驗時要考慮器材、時間、安全，以及結果的可信度。',
  ],
  exam: {
    tests: [
      '由實驗描述指出操縱、應變、控制變因。',
      '判斷實驗設計是否合理、需要補做哪一組對照。',
      '減少誤差的方法（多次測量、測多個週期、改用感測器）。',
    ],
    traps: [
      '「控制變因」是保持不變的因素，不是「對照組」。',
      '同時改兩個因素的實驗無法下結論。',
      '重複測量無法減少系統誤差。',
      '單擺週期與擺錘質量無關（小角度時與擺角也幾乎無關）。',
    ],
    scope: '探究與實作（規劃與研究）；學習表現 po-Vc-2、pe-Vc-1、pe-Vc-2。數據為依單擺公式加上隨機誤差的模擬。',
  },
  quiz: [
    { type: 'choice', q: '探討「擺長對單擺週期的影響」時，下列何者是應變變因？', options: ['週期', '擺長', '擺錘質量', '擺角'], answer: 0, explain: '週期是因擺長改變而變化、要測量的結果。' },
    { type: 'number', q: '某生計時單擺擺動 20 次共 28.4 秒，單擺的週期約為多少秒？', answer: 28.4 / 20, unit: 's', explain: '28.4 ÷ 20 = 1.42 s。' },
    { type: 'choice', q: '下列哪一種方法「無法」減少系統誤差？', options: ['同一個方法重複測量很多次', '校正儀器', '改用更準確的儀器', '修正操作方式'], answer: 0, explain: '重複只能減少隨機誤差。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '種子發芽',
        stem: '<p>某生想知道「溫度是否影響綠豆發芽」。他準備甲、乙兩盒，各放 20 顆綠豆：甲盒放在 25 °C 的室內並每天澆水，乙盒放在 10 °C 的冰箱冷藏室且不澆水。一週後甲盒發芽 18 顆、乙盒 0 顆。</p>',
        items: [
          { type: 'single', q: '這個實驗設計最大的問題是？', options: ['綠豆數量太少', '實驗時間太長', '沒有記錄發芽數', '應該用黃豆', '同時改變了溫度與水分兩個變因'], answer: 4, explain: '無法判斷是溫度還是水分造成差異。' },
          {
            type: 'multi', q: '要改進這個實驗，下列哪些做法合理？',
            options: ['兩盒都每天澆等量的水', '兩盒都放在黑暗中（冰箱內無光）以控制光照', '每個溫度多做幾盒重複實驗', '甲盒用新鮮綠豆，乙盒用舊綠豆', '增加一個 35 °C 的組別'],
            answer: [0, 1, 2, 4], explain: '綠豆的來源也應相同（D 錯）。',
          },
          { type: 'number', q: '改進後，25 °C 的三盒各有 18、17、19 顆發芽（每盒 20 顆）。平均發芽率是多少百分比？', answer: ((18 + 17 + 19) / 60) * 100, unit: '%', explain: '(18 + 17 + 19) ÷ 60 = 90%。' },
        ],
      },
      {
        type: 'multi', q: '某生用碼錶測單擺週期。下列哪些做法可以讓結果更可信？',
        options: ['計時 10 次擺動再除以 10', '重複測量數次取平均', '從擺錘經過最低點時開始計時', '每次換不同長度的擺線，但都記成同一組', '用光電計時器取代手按碼錶'],
        answer: [0, 1, 2, 4], explain: '擺長是要控制的變因，不能混在同一組（D 錯）。最低點速度最快、位置最好判斷。',
      },
      {
        type: 'single', q: '下列哪一個是「可以用實驗驗證」的假說？',
        options: ['植物喜歡聽古典音樂', '宇宙是被設計出來的', '大家都覺得藍色比較好看', '照光時間越長，豆苗長得越高', '綠色植物是最美麗的生物'], answer: 3,
        explain: '可以操縱照光時間、測量豆苗高度。',
      },
      {
        type: 'single', q: '探討「鹽水濃度對雞蛋浮沉的影響」時，下列何者應該是控制變因？',
        options: ['雞蛋（用同一顆）與水溫', '鹽水濃度', '雞蛋的浮沉', '加入的鹽量', '每次的結果'], answer: 0,
        explain: '濃度是操縱變因、浮沉是應變變因；雞蛋和水溫要保持相同。',
      },
    ],
  },
};
