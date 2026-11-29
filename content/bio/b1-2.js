// content/bio/b1-2.js：B1-2 ATP、光合作用與呼吸作用（課綱 BDa-Vc-3、BDa-Vc-4）
import { meter, eq, plotStep } from '../kit.js';

// 能量的數字（常用的大約值）：
//   1 mol 葡萄糖完全氧化釋放約 2870 kJ；ATP → ADP + Pi 約放出 30.5 kJ/mol（標準狀態）。
//   一個葡萄糖經有氧呼吸產生的 ATP，不同教科書寫 30～38 個（早期的算法較高），所以做成可調的。
export const GLUCOSE_KJ = 2870, ATP_KJ = 30.5;
export const respEfficiency = (nATP) => (nATP * ATP_KJ) / GLUCOSE_KJ;

// 光合作用對光的反應（常用的簡化模型）：總光合速率 = Pmax·I/(I + K)，呼吸速率 R 固定；淨速率 = 總 − R。
export const gross = (I, Pmax, K) => (Pmax * I) / (I + K);
export const net = (I, Pmax, K, R) => gross(I, Pmax, K) - R;
/** 光補償點：淨速率 = 0 的光強度 → Pmax·I/(I+K) = R → I = R·K/(Pmax − R)。 */
export const compensation = (Pmax, K, R) => (R * K) / (Pmax - R);

export default {
  id: 'B1-2',
  title: 'ATP、光合作用與呼吸作用',
  minutes: 11,
  codes: ['BDa-Vc-3', 'BDa-Vc-4'],
  summary: '光能 → 葡萄糖的化學能 → ATP → 細胞的各種工作；光合作用與呼吸作用互為原料與產物',
  bridge: {
    known: '國中：光合作用的原料與產物、呼吸作用、能量的轉換',
    added: 'ATP 是細胞能量的直接來源與 ATP/ADP 循環；呼吸作用的能量轉換效率；光合速率與光強度、光補償點；兩種作用的能量關係',
  },
  steps: [
    {
      title: 'ATP：細胞的「零錢」',
      html: `
        <p>細胞做事（肌肉收縮、主動運輸、合成大分子、傳遞神經訊息）需要的能量，<b>直接</b>來自 <b>ATP</b>（腺苷三磷酸）（BDa-Vc-3）：</p>
        <div class="formula">ATP → ADP + 磷酸 + 能量　　　ADP + 磷酸 + 能量（來自呼吸作用）→ ATP</div>
        <p>葡萄糖像一張大鈔，一次放出的能量太多、細胞用不了；<b>呼吸作用</b>（主要在粒線體）把它一點一點換成很多個 ATP，就像換成零錢。</p>
        <p>換錢會有「手續費」：沒有存進 ATP 的能量以熱的形式散失（恆溫動物正好用來維持體溫）。</p>
        <p class="note">數值：葡萄糖約 2870 kJ/mol、每個 ATP 約 30.5 kJ/mol；一個葡萄糖產生的 ATP 數，不同版本的教科書寫 30～38，可以自己調。</p>`,
      try: '把 ATP 數從 30 調到 38：存進 ATP 的比例約從 32% 變成 40%，其餘都變成熱。',
      build: plotStep({
        x: { min: 0, max: 1, label: '', ticks: [] },
        y: { min: 0, max: 100, label: '葡萄糖的能量去向（%）' },
        params: [{ key: 'n', label: '每個葡萄糖產生的 ATP', min: 30, max: 38, step: 1, value: 32, format: (v) => `${v} 個` }],
        draw(g, p) {
          const e = respEfficiency(p.n) * 100;
          g.fill(() => e, { from: 0.2, to: 0.45, alpha: 0.85, color: g.c.good, n: 2 }); g.label(`存進 ATP ${e.toFixed(0)}%`, 0.2, e + 5);
          g.fill(() => 100 - e, { from: 0.55, to: 0.8, alpha: 0.6, color: g.c.warn, n: 2 }); g.label(`變成熱 ${(100 - e).toFixed(0)}%`, 0.55, 100 - e + 5);
        },
        readout: (p) => meter('存進 ATP 的比例', `${(respEfficiency(p.n) * 100).toFixed(1)}%`) + eq(`${p.n} × 30.5 kJ ÷ 2870 kJ`),
      }),
    },
    {
      title: '光合作用與呼吸作用：光強度與光補償點',
      html: `
        <div class="formula">光合作用（葉綠體）：6CO₂ + 6H₂O ──光能──→ C₆H₁₂O₆ + 6O₂<br>呼吸作用（粒線體）：C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + 能量（ATP、熱）</div>
        <p>光合作用把<b>光能</b>轉成葡萄糖的<b>化學能</b>；呼吸作用把化學能轉成 ATP。一種作用的產物正好是另一種的原料（BDa-Vc-4）。</p>
        <ul>
          <li>植物<b>日夜都進行呼吸作用</b>，只有有光時才進行光合作用。</li>
          <li>量到的 O₂ 釋放（或 CO₂ 吸收）是<b>淨</b>光合速率 = 總光合速率 − 呼吸速率。</li>
          <li>淨速率 = 0 時的光強度叫<b>光補償點</b>：光比這更弱，植物會「虧損」養分。</li>
          <li>光很強時，光合速率趨於飽和（受 CO₂、溫度等其他因素限制）。</li>
        </ul>
        <p class="note">曲線用常見的簡化模型：總光合速率 = 最大速率 × I ÷ (I + K)。單位是相對值。</p>`,
      try: '把呼吸速率調大（例如溫度較高）：光補償點往右移，植物需要更強的光才不虧損。',
      build: plotStep({
        x: { min: 0, max: 1000, label: '光強度（相對值）' },
        y: { min: -6, max: 24, label: 'O₂ 的釋放速率（相對值）' },
        params: [
          { key: 'P', label: '最大光合速率', min: 10, max: 25, step: 1, value: 20, format: (v) => `${v}` },
          { key: 'R', label: '呼吸速率', min: 1, max: 6, step: 0.5, value: 3, format: (v) => `${v}` },
          { key: 'I', label: '目前光強度', min: 0, max: 1000, step: 10, value: 50, format: (v) => `${v}` },
        ],
        draw(g, p) {
          const K = 150;
          g.hline(0);
          g.curve((I) => gross(I, p.P, K), { color: g.c.good, dash: [5, 4], label: '總光合', labelAt: 850 });
          g.curve(() => -p.R, { color: g.c.warn, dash: [5, 4], label: '呼吸（消耗）', labelAt: 850 });
          g.curve((I) => net(I, p.P, K, p.R), { label: '淨（量到的）', labelAt: 600 });
          const Ic = compensation(p.P, K, p.R);
          g.vline(Ic, { label: `光補償點 ${Ic.toFixed(0)}` });
          g.point(p.I, net(p.I, p.P, K, p.R));
        },
        readout: (p) => { const v = net(p.I, p.P, 150, p.R); return meter('淨 O₂ 釋放', v.toFixed(1)) + eq(v > 0.05 ? '光合 > 呼吸：植物釋放 O₂、累積養分' : v < -0.05 ? '光合 < 呼吸：植物吸收 O₂、消耗養分' : '光合 = 呼吸：光補償點'); },
      }),
    },
  ],
  keyPoints: [
    'ATP 是細胞生理作用所需能量的直接來源：ATP ⇌ ADP + 磷酸 + 能量。',
    '呼吸作用把葡萄糖的化學能轉存到 ATP，其餘以熱散失。',
    '光合作用（葉綠體）：光能 → 化學能；呼吸作用（粒線體）：化學能 → ATP；兩者原料與產物互相對應。',
    '植物日夜都進行呼吸作用；量到的是淨光合速率 = 總光合 − 呼吸。',
    '光補償點：淨光合速率 = 0 的光強度；呼吸速率越大，光補償點越高。',
  ],
  exam: {
    tests: [
      '光合作用與呼吸作用的場所、原料、產物與能量轉換。',
      '由實驗數據（O₂、CO₂ 的變化）判斷光合與呼吸的大小（淨與總）。',
      'ATP 的角色。',
    ],
    traps: [
      '植物在光照下也進行呼吸作用，不是只有晚上。',
      '葡萄糖不是細胞的「直接」能量來源，ATP 才是。',
      '呼吸作用不等於呼吸運動（肺的換氣）。',
      '光補償點時植物仍在進行光合作用，只是剛好等於呼吸作用。',
    ],
    scope: 'BDa-Vc-3、BDa-Vc-4。光合、呼吸的詳細反應步驟（光反應、克氏循環）屬選修，這裡只談能量轉換。',
  },
  quiz: [
    { type: 'choice', q: '細胞進行肌肉收縮、主動運輸時，直接使用的能量來源是？', options: ['ATP', '葡萄糖', '脂肪', '陽光'], answer: 0, explain: 'ATP 水解放出能量。' },
    { type: 'number', q: '在某光強度下，植物的總光合速率為 12、呼吸速率為 4（相對值）。此時量到的淨光合速率是多少？', answer: 12 - 4, unit: '', explain: '淨 = 總 − 呼吸 = 8。' },
    { type: 'choice', q: '葉肉細胞中，進行呼吸作用、產生大部分 ATP 的胞器是？', options: ['粒線體', '葉綠體', '細胞核', '液泡'], answer: 0, explain: '粒線體。葉綠體進行光合作用。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '水生植物的氧氣',
        stem: '<p>某生把等量的水蘊草放入甲、乙兩個密閉瓶中（水中溶氧相同），甲瓶照光、乙瓶完全遮光，其他條件相同。2 小時後測得：甲瓶溶氧增加 6 mg，乙瓶溶氧減少 2 mg。</p>',
        items: [
          { type: 'number', q: '這 2 小時內，水蘊草的呼吸作用消耗了多少 mg 的氧？（假設照光與否呼吸速率相同）', answer: 2, unit: 'mg', explain: '乙瓶只有呼吸作用：減少 2 mg。' },
          { type: 'number', q: '甲瓶中水蘊草光合作用「總共」產生多少 mg 的氧？', answer: 6 + 2, unit: 'mg', explain: '總 = 淨 + 呼吸 = 6 + 2 = 8 mg。' },
          {
            type: 'multi', q: '下列推論哪些正確？',
            options: ['甲瓶中水蘊草的光合速率大於呼吸速率', '乙瓶中的水蘊草沒有進行光合作用', '甲瓶中的水蘊草沒有進行呼吸作用', '乙瓶的 CO₂ 濃度會增加', '若甲瓶的光再減弱，淨增加的氧可能變成 0'],
            answer: [0, 1, 3, 4], explain: '照光時仍有呼吸作用（C 錯）。',
          },
        ],
      },
      {
        type: 'multi', q: '關於 ATP，下列敘述哪些正確？',
        options: ['ATP 水解成 ADP 與磷酸時放出能量', '呼吸作用可使 ADP 與磷酸合成 ATP', 'ATP 是細胞生理作用所需能量的直接來源', '葡萄糖氧化的能量全部儲存在 ATP 中', '只有動物細胞會使用 ATP'],
        answer: [0, 1, 2], explain: '一部分能量變成熱（D 錯）；所有細胞都使用 ATP（E 錯）。',
      },
      {
        type: 'single', q: '光合作用與呼吸作用的能量轉換，何者正確？',
        options: ['光合：化學能 → 光能', '呼吸：光能 → 化學能', '光合：光能 → 化學能；呼吸：化學能 → ATP 的化學能與熱', '兩者都是把熱能轉成化學能', '兩者的能量轉換方向相同'], answer: 2,
        explain: '光合作用把光能存入葡萄糖；呼吸作用把葡萄糖的能量轉到 ATP，部分成為熱。',
      },
      {
        type: 'single', q: '某植物的呼吸速率增加（例如溫度升高），其他條件不變，光補償點會如何變化？',
        options: ['不變', '降低', '變為零', '升高', '無法判斷'], answer: 3,
        explain: '要更強的光，總光合才能追上變大的呼吸。',
      },
    ],
  },
};
