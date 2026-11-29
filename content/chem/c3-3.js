// content/chem/c3-3.js：C3-3 放熱反應與吸熱反應（課綱 CBa-Vc-1、CBa-Vc-2）
import { meter, eq, plotStep } from '../kit.js';

// 反應熱（kJ，每莫耳反應；負值 = 放熱）。取常用手冊值的大約數。
export const DH = {
  methane: { name: '甲烷燃燒 CH₄ + 2O₂ → CO₂ + 2H₂O', dH: -890 },
  hydrogen: { name: '氫燃燒 2H₂ + O₂ → 2H₂O（液態水）', dH: -572 },
  photo: { name: '光合作用 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', dH: 2803 },
  nh4no3: { name: '硝酸銨溶於水（冷敷包）', dH: 26 },
};

export default {
  id: 'C3-3',
  title: '放熱反應與吸熱反應',
  minutes: 9,
  codes: ['CBa-Vc-1', 'CBa-Vc-2'],
  summary: '產物的能量比反應物低就放熱，高就吸熱；化學能和熱能互相轉換時總能量守恆',
  bridge: {
    known: '國中：燃燒放熱、光合作用吸收光能；熱量的計算',
    added: '用能量圖判斷放熱、吸熱；反應熱與物質的量成正比；燃料、暖暖包、冷敷包的原理',
  },
  steps: [
    {
      title: '能量圖：往下是放熱，往上是吸熱',
      html: `
        <p>化學反應發生後，若<b>產物的能量總和比反應物低</b>，多出來的能量以熱放出 → <b>放熱反應</b>；反之要吸收能量 → <b>吸熱反應</b>（CBa-Vc-1）。</p>
        <ul>
          <li>放熱：燃燒、中和、暖暖包（鐵粉氧化）。</li>
          <li>吸熱：光合作用、電解水、硝酸銨溶於水（冷敷包）。</li>
        </ul>
        <p>能量轉換過程遵守<b>能量守恆</b>（CBa-Vc-2）：化學能減少多少，熱能就增加多少。</p>
        <p class="note">反應熱是常用的大約值；能量圖的高度只示意相對大小。</p>`,
      try: '切換四個反應：能量圖的箭頭往下是放熱（周圍變熱），往上是吸熱（周圍變冷）。',
      build: plotStep({
        x: { min: 0, max: 10, label: '反應進行 →', ticks: [] },
        y: { min: -1200, max: 3200, label: '能量（kJ，相對）' },
        choices: [{ key: 'r', label: '反應', value: 'methane', options: Object.entries(DH).map(([k, v]) => ({ value: k, text: v.name.split(' ')[0] })) }],
        draw(g, p) {
          const d = DH[p.r].dH, base = 0, top = Math.max(base, base + d) + 300;
          const path = (x) => (x < 3 ? base : x < 5 ? base + (top - base) * Math.sin(((x - 3) / 2) * (Math.PI / 2)) : x < 7 ? base + d + (top - base - d) * Math.cos(((x - 5) / 2) * (Math.PI / 2)) : base + d);
          g.curve(path, { color: g.c.wave });
          g.label('反應物', 0.5, base + 120); g.label('產物', 7.6, base + d + 120);
          g.ctx.strokeStyle = d < 0 ? g.c.vPos : g.c.vNeg; g.ctx.lineWidth = 3; g.arrow(g.X(8.8), g.Y(base), g.X(8.8), g.Y(base + d), { color: d < 0 ? g.c.vPos : g.c.vNeg, width: 3 });
          g.label(`ΔH = ${d > 0 ? '+' : ''}${d} kJ`, 6.8, base + d / 2);
        },
        readout: (p) => { const d = DH[p.r].dH; return meter(DH[p.r].name, d < 0 ? '放熱反應' : '吸熱反應') + eq(d < 0 ? `放出 ${-d} kJ（產物能量較低）` : `吸收 ${d} kJ（產物能量較高）`); },
      }),
    },
    {
      title: '反應熱和反應的量成正比',
      html: `
        <p>反應熱是「每莫耳反應」的值。燒的燃料越多，放的熱越多：</p>
        <div class="formula">放出的熱 = 反應的莫耳數 × 每莫耳的反應熱</div>
        <p>例：甲烷燃燒每莫耳放出約 890 kJ；燒 32 g（2 mol）甲烷約放出 1780 kJ。</p>`,
      try: '把甲烷的質量從 16 g 拉到 160 g：放出的熱成正比增加。',
      build: plotStep({
        x: { min: 0, max: 160, label: '燃燒的甲烷（g）' },
        y: { min: 0, max: 9000, label: '放出的熱（kJ）' },
        params: [{ key: 'g', label: '甲烷', min: 0, max: 160, step: 4, value: 32, format: (v) => `${v} g` }],
        draw(gr, p) { gr.curve((g) => (g / 16) * 890, { label: '890 kJ/mol', labelAt: 120 }); gr.point(p.g, (p.g / 16) * 890, { label: `${((p.g / 16) * 890).toFixed(0)} kJ` }); },
        readout: (p) => meter('放出的熱', `${((p.g / 16) * 890).toFixed(0)} kJ`) + eq(`${p.g} g ÷ 16 g/mol = ${(p.g / 16).toFixed(2)} mol × 890 kJ/mol`),
      }),
    },
  ],
  keyPoints: [
    '放熱反應：產物能量總和低於反應物，放出熱量（ΔH < 0）。',
    '吸熱反應：產物能量總和高於反應物，吸收熱量（ΔH > 0）。',
    '燃燒、中和、暖暖包為放熱；光合作用、電解水、冷敷包（硝酸銨溶解）為吸熱。',
    '能量轉換遵守能量守恆；反應熱與反應物的量成正比。',
  ],
  exam: {
    tests: [
      '由能量圖判斷放熱或吸熱、比較反應物與產物的能量。',
      '計算燃燒一定量燃料放出的熱。',
      '生活應用：暖暖包、冷敷包、燃料的選擇。',
    ],
    traps: [
      '放熱反應周圍變「熱」，吸熱反應周圍變「冷」（冷敷包摸起來是冰的）。',
      '「需要點火才會開始」不代表是吸熱反應（燃燒是放熱，只是需要活化能）。',
      'ΔH 的正負：吸熱為正、放熱為負。',
    ],
    scope: 'CBa-Vc-1、2：放熱、吸熱與能量守恆。反應熱為大約值。',
  },
  quiz: [
    { type: 'choice', q: '冷敷包中硝酸銨溶於水時，包裝摸起來變冰。這個過程屬於？', options: ['吸熱過程', '放熱過程', '沒有能量變化', '核反應'], answer: 0, explain: '吸收周圍的熱 → 周圍變冷。' },
    { type: 'number', q: '甲烷燃燒每莫耳放熱約 890 kJ。燃燒 8 g 甲烷約放出多少 kJ？（CH₄ = 16 g/mol）', answer: (8 / 16) * 890, unit: 'kJ', explain: '8 ÷ 16 = 0.5 mol，0.5 × 890 = 445 kJ。' },
    { type: 'choice', q: '某反應的產物能量總和比反應物高，這個反應是？', options: ['吸熱反應', '放熱反應', '一定是燃燒', '無法判斷'], answer: 0, explain: '產物能量較高 → 必須從外界吸收能量。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '下列哪些是放熱的過程？',
        options: ['天然氣燃燒', '暖暖包中鐵粉氧化', '光合作用', '酸鹼中和', '電解水'],
        answer: [0, 1, 3], explain: '光合作用與電解水要吸收能量。',
      },
      {
        type: 'group', title: '燃料比較',
        stem: '<p>每莫耳燃燒放熱：甲烷（CH₄，16 g/mol）約 890 kJ；氫氣（H₂，2 g/mol）約 286 kJ（生成液態水）。</p>',
        items: [
          { type: 'number', q: '每公克氫氣燃燒約放出多少 kJ？', answer: 286 / 2, unit: 'kJ', explain: '286 ÷ 2 = 143 kJ/g。' },
          { type: 'single', q: '以「每公克放出的熱」比較，下列何者正確？', options: ['氫氣約是甲烷的 2.6 倍', '甲烷約是氫氣的 2.6 倍', '兩者相同', '甲烷約是氫氣的 10 倍', '氫氣約是甲烷的 10 倍'], answer: 0, explain: '甲烷 890 ÷ 16 ≈ 55.6 kJ/g；143 ÷ 55.6 ≈ 2.6。' },
        ],
      },
      {
        type: 'single', q: '某反應的能量圖中，產物位置比反應物低 100 kJ。下列敘述何者正確？',
        options: ['反應不需要任何活化能', '此反應吸收 100 kJ 的熱', '此反應不遵守能量守恆', '產物比反應物不穩定', '此反應放出 100 kJ 的熱'],
        answer: 4, explain: '產物能量較低 → 放熱。能量低的產物較穩定（D 錯）。',
      },
      {
        type: 'single', q: '木炭需要點火才會燃燒，但燃燒開始後會持續放熱。這說明？',
        options: ['木炭本身沒有化學能', '燃燒是吸熱反應', '點火提供了全部放出的熱', '燃燒不遵守能量守恆', '燃燒是放熱反應，但開始反應需要能量（活化能）'],
        answer: 4, explain: '點火只提供啟動反應的能量；整體反應放熱。',
      },
    ],
  },
};
