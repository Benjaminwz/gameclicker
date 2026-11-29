// content/bio/b3-2.js：B3-2 遺傳法則的延伸（課綱 BGa-Vc-2、BGa-Vc-7）
import { meter, eq, plotStep } from '../kit.js';
import { binomPMF } from '../../sim/bio.js';

// ABO 血型：三種等位基因 Iᴬ、Iᴮ、i（Iᴬ、Iᴮ 共顯性，兩者對 i 都是顯性）。這裡用 'A'、'B'、'O' 代表。
export const ABO_GENO = ['AA', 'AO', 'BB', 'BO', 'AB', 'OO'];
export const bloodType = (g) => (g.includes('A') && g.includes('B') ? 'AB' : g.includes('A') ? 'A' : g.includes('B') ? 'B' : 'O');
/** 雙親基因型 → 子代血型的機率 { A, B, AB, O }。 */
export function aboKids(m, f) {
  const out = { A: 0, B: 0, AB: 0, O: 0 };
  for (const a of m) for (const b of f) out[bloodType(a + b)] += 0.25;
  return out;
}
const GENO_TEXT = { AA: 'IᴬIᴬ', AO: 'Iᴬi', BB: 'IᴮIᴮ', BO: 'Iᴮi', AB: 'IᴬIᴮ', OO: 'ii' };

/** 多基因遺傳：n 對等位基因、每個「加深」等位基因加 1 單位；F1（全部異型合子）互交，F2 的分布 = 二項分布 B(2n, 1/2)。 */
export const polyF2 = (n) => Array.from({ length: 2 * n + 1 }, (_, k) => binomPMF(2 * n, k));

export default {
  id: 'B3-2',
  title: '遺傳法則的延伸',
  minutes: 11,
  codes: ['BGa-Vc-2', 'BGa-Vc-7'],
  summary: '不是每個性狀都「一個顯性、一個隱性」：不完全顯性、共顯性與複對偶基因、多基因遺傳與環境，都讓同一性狀有不同表徵',
  bridge: {
    known: 'B3-1：孟德爾的分離律、3 : 1',
    added: '不完全顯性（1 : 2 : 1）；ABO 血型的複對偶基因與共顯性；多基因遺傳形成連續變異；環境對表徵的影響',
  },
  steps: [
    {
      title: '不完全顯性與 ABO 血型',
      html: `
        <p>孟德爾法則的延伸（BGa-Vc-2）：</p>
        <ul>
          <li><b>不完全顯性</b>：紫茉莉紅花（RR）× 白花（rr）→ F1 全為<b>粉紅花</b>（Rr）；F2 紅 : 粉紅 : 白 = <b>1 : 2 : 1</b>，表現型比例和基因型比例一樣。</li>
          <li><b>複對偶基因</b>：族群中一個基因有兩種以上的等位基因。ABO 血型由 <b>Iᴬ、Iᴮ、i</b> 三種決定（每個人仍只有其中兩個）。</li>
          <li><b>共顯性</b>：Iᴬ 和 Iᴮ 同時存在時兩者都表現 → AB 型；Iᴬ、Iᴮ 對 i 為顯性。</li>
        </ul>
        <p>「血型」是一個<b>性狀</b>，A、B、AB、O 是它的四種<b>表徵</b>：同一性狀可以有不同的表徵（BGa-Vc-7）。</p>`,
      try: '讓 Iᴬi × Iᴮi 結婚：四種血型的孩子都有可能，各 1/4。哪一組父母一定生不出 O 型？',
      build: plotStep({
        x: { min: 0, max: 4, label: '', ticks: [] },
        y: { min: 0, max: 1, label: '子代血型的機率' },
        choices: [
          { key: 'm', label: '母親', value: 'AO', options: ABO_GENO.map((g) => ({ value: g, text: GENO_TEXT[g] })) },
          { key: 'f', label: '父親', value: 'BO', options: ABO_GENO.map((g) => ({ value: g, text: GENO_TEXT[g] })) },
        ],
        draw(g, p) {
          const k = aboKids(p.m, p.f);
          ['A', 'B', 'AB', 'O'].forEach((t, i) => { g.fill(() => k[t], { from: i + 0.2, to: i + 0.8, alpha: 0.75, n: 2 }); g.label(`${t} 型 ${(k[t] * 100).toFixed(0)}%`, i + 0.2, Math.max(k[t], 0) + 0.06); });
        },
        readout: (p) => { const k = aboKids(p.m, p.f); return meter(`${GENO_TEXT[p.m]}（${bloodType(p.m)} 型）× ${GENO_TEXT[p.f]}（${bloodType(p.f)} 型）`, Object.entries(k).filter(([, v]) => v > 0).map(([t, v]) => `${t} ${v * 4}/4`).join('、')) + eq('每個親代各給一個等位基因，四種組合機會相等'); },
      }),
    },
    {
      title: '多基因遺傳：身高、膚色為什麼是連續的',
      html: `
        <p>有些性狀（身高、膚色）由<b>很多對</b>基因共同決定，每個「加深」的等位基因加一點點效果。F1（全部異型合子）互交時，F2 的表現依「加深等位基因的個數」分布：</p>
        <div class="formula">n 對基因 → 2n + 1 種表現；中間的最多，兩端最少（二項分布）</div>
        <p>基因對數越多，表現的種類越多、越像一條連續的鐘形曲線。再加上<b>環境</b>的影響（營養、日照），同樣的基因型也會有不同的表現，例如繡球花的花色會隨土壤酸鹼度改變、喜馬拉雅兔身體末端（溫度較低處）的毛色較深。</p>
        <p class="note">長條由二項分布算出；打開「環境影響」時，每一種基因型的表現再加上一個常態分布的散布。</p>`,
      try: '把基因對數從 1 調到 6，再打開環境影響：一格一格的長條漸漸變成平滑的鐘形曲線。',
      build: plotStep({
        x: (p) => ({ min: -1, max: 2 * p.n + 1, label: '「加深」等位基因的個數（膚色越深 →）' }),
        y: { min: 0, max: 0.55, label: 'F2 中的比例' },
        params: [
          { key: 'n', label: '控制的基因對數', min: 1, max: 6, step: 1, value: 2, format: (v) => `${v} 對` },
          { key: 's', label: '環境造成的散布', min: 0, max: 1.5, step: 0.1, value: 0, format: (v) => (v ? `±${v}` : '不考慮') },
        ],
        draw(g, p) {
          const d = polyF2(p.n);
          d.forEach((v, k) => g.fill(() => v, { from: k - 0.35, to: k + 0.35, alpha: p.s ? 0.25 : 0.75, n: 2 }));
          if (p.s) g.curve((x) => d.reduce((a, v, k) => a + v * Math.exp(-((x - k) ** 2) / (2 * p.s * p.s)) / (p.s * Math.sqrt(2 * Math.PI)), 0), { color: g.c.vPos, label: '加上環境', n: 500 });
        },
        readout: (p) => { const d = polyF2(p.n); return meter('表現的種類', `${2 * p.n + 1} 種`) + eq(`最深（全部 ${2 * p.n} 個都是加深的）占 1/${4 ** p.n} = ${(d[2 * p.n] * 100).toPrecision(2)}%`) + eq(`中間（${p.n} 個）占 ${(d[p.n] * 100).toFixed(1)}%`); },
      }),
    },
  ],
  keyPoints: [
    '不完全顯性：異型合子表現介於兩者之間（紫茉莉粉紅花），F2 表現型 1 : 2 : 1。',
    '複對偶基因：ABO 血型有 Iᴬ、Iᴮ、i 三種等位基因；Iᴬ 與 Iᴮ 共顯性，兩者對 i 為顯性。',
    'A 型：IᴬIᴬ 或 Iᴬi；B 型：IᴮIᴮ 或 Iᴮi；AB 型：IᴬIᴮ；O 型：ii。',
    '多基因遺傳：多對基因共同決定，形成連續變異（身高、膚色）。',
    '環境也會影響表徵；同一性狀可以有不同的表徵。',
  ],
  exam: {
    tests: [
      'ABO 血型的遺傳計算與親子鑑定式的推理。',
      '不完全顯性、共顯性的子代比例。',
      '多基因遺傳的表現型種類與比例；環境的影響。',
    ],
    traps: [
      '不完全顯性不是「混合」：F2 仍會重新出現紅花與白花。',
      'AB 型 × O 型的孩子只會是 A 型或 B 型，不會是 AB 或 O。',
      '每個人只有兩個 ABO 等位基因；「三種」是指族群中。',
      'n 對基因的多基因遺傳有 2n + 1 種表現（不是 n 種）。',
    ],
    scope: 'BGa-Vc-2、BGa-Vc-7。多基因遺傳假設每個加深等位基因效果相同、彼此獨立。',
  },
  quiz: [
    { type: 'choice', q: '紫茉莉的粉紅花（Rr）自花授粉，子代紅 : 粉紅 : 白 為？', options: ['1 : 2 : 1', '3 : 1', '9 : 3 : 3 : 1', '1 : 1'], answer: 0, explain: '不完全顯性時表現型比例 = 基因型比例 1 : 2 : 1。' },
    { type: 'number', q: '父親 IᴬIᴮ（AB 型）、母親 ii（O 型）。孩子是 O 型的機率是多少？', answer: aboKids('AB', 'OO').O, unit: '', explain: '孩子只會是 Iᴬi 或 Iᴮi，O 型機率為 0。' },
    { type: 'number', q: '膚色由 3 對獨立的等位基因（加成效果）控制。AaBbCc × AaBbCc 的子代可能有幾種膚色深淺？', answer: 2 * 3 + 1, unit: '種', explain: '加深等位基因可有 0～6 個 → 7 種。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '一家人的血型',
        stem: '<p>小明是 O 型，他的父親是 A 型、母親是 B 型，姊姊是 AB 型。</p>',
        items: [
          { type: 'single', q: '父親的基因型為？', options: ['IᴬIᴬ', 'IᴬIᴮ', 'ii', 'IᴮIᴮ', 'Iᴬi'], answer: 4, explain: '小明 ii，父親一定帶 i；又是 A 型 → Iᴬi。' },
          { type: 'number', q: '這對父母再生一個孩子，是 AB 型的機率是多少？（以小數作答）', answer: aboKids('AO', 'BO').AB, unit: '', explain: 'Iᴬi × Iᴮi：AB 型 1/4 = 0.25。' },
          {
            type: 'multi', q: '下列敘述哪些正確？',
            options: ['Iᴬ 與 Iᴮ 為共顯性', '母親的基因型為 Iᴮi', '這對父母的孩子可能有四種血型', '姊姊的基因型為 IᴬIᴮ', '小明的血型與父母都不同，所以違反遺傳法則'],
            answer: [0, 1, 2, 3], explain: '小明的 ii 正是父母各給一個 i，符合分離律（E 錯）。',
          },
        ],
      },
      {
        type: 'multi', q: '關於「同一性狀具有不同的表徵」，下列哪些是合理的原因？',
        options: ['同一基因有不同的等位基因', '性狀由多對基因共同控制', '環境條件不同', '生物體內所有細胞的 DNA 都不相同', '表徵只由環境決定，和基因無關'],
        answer: [0, 1, 2], explain: '同一個體的細胞 DNA 相同（D 錯）；表徵由基因與環境共同影響（E 錯）。',
      },
      {
        type: 'number', q: '某植物花色為不完全顯性：RR 紅、Rr 粉紅、rr 白。粉紅花 × 白花，子代有 200 株，理論上粉紅花有幾株？',
        answer: 200 / 2, unit: '株', explain: 'Rr × rr → Rr : rr = 1 : 1 → 粉紅 100 株。',
      },
      {
        type: 'single', q: '人類身高呈現連續的變異，最主要的原因是？',
        options: ['由一對等位基因控制且為完全顯性', '由複對偶基因控制', '由多對基因控制，並受環境影響', '只受營養影響', '由性染色體上的基因控制'], answer: 2,
        explain: '多基因遺傳加上環境，形成連續的鐘形分布。',
      },
    ],
  },
};
