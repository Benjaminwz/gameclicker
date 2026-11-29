// content/chem/c1-2.js：C1-2 原子結構、同位素與週期表（課綱 CAa-Vc-3、CAa-Vc-4）
import { panel, slider, readout, meter, eq, plotStep } from '../kit.js';
import { PTable } from './ptable.js';
import { ELEMENTS, valence, shells, avgMass } from '../../sim/chem.js';

export default {
  id: 'C1-2',
  title: '原子結構、同位素與週期表',
  minutes: 11,
  codes: ['CAa-Vc-3', 'CAa-Vc-4'],
  summary: '元素依原子序排在週期表上，同族元素價電子數相同、性質相似；同位素是質子數相同、中子數不同',
  bridge: {
    known: '國中：原子由質子、中子、電子組成；週期表的族與週期',
    added: '原子序 = 質子數；前 20 號元素的電子排列與價電子；週期表的規律；同位素與平均原子量的計算',
  },
  steps: [
    {
      title: '週期表：照原子序排，同族性質相似',
      html: `
        <p>元素依<b>原子序</b>（＝質子數）由小到大排列，性質呈現週期性的變化（CAa-Vc-3）：</p>
        <ul>
          <li><b>週期</b>（橫列）：電子殼層數相同。</li>
          <li><b>族</b>（直行）：最外層電子（<b>價電子</b>）數相同 → 化學性質相似。例如第 1 族的鋰、鈉、鉀都是活潑金屬，第 17 族的氟、氯是活潑非金屬，第 18 族是不活潑的鈍氣。</li>
        </ul>
        <p>右邊的殼層圖：電子依序填入 K（2 個）、L（8 個）、M 層……藍色是價電子。</p>`,
      try: '從原子序 3（鋰）拉到 11（鈉）再到 19（鉀）：都在第 1 族，價電子都是 1 個。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const pt = new PTable(visual, { Z: 11 });
        const out = readout(controls);
        const show = () => { const e = ELEMENTS[pt.Z - 1]; out.set(meter(`${e.name}（${e.sym}）`, `價電子 ${valence(e)}`) + eq(`質子 ${e.Z}、電子 ${e.Z}（中性原子）｜電子排列 ${shells(e.Z).join('、')}`)); pt.refresh(); };
        slider(controls, { label: '原子序', min: 1, max: 20, step: 1, value: 11, format: (v) => `${v}`, onInput: (v) => { pt.Z = v; show(); } });
        show();
        return () => pt.destroy();
      },
    },
    {
      title: '同位素與平均原子量',
      html: `
        <p><b>同位素</b>：質子數相同（同一元素）、中子數不同 → 質量數不同（CAa-Vc-4）。化學性質幾乎相同（由電子決定），但質量不同。</p>
        <ul>
          <li>氫：¹H、²H（氘）、³H（氚）；碳：¹²C、¹³C、¹⁴C（放射性，E3-2 的定年）。</li>
          <li>氯：³⁵Cl 約 75.8%、³⁷Cl 約 24.2%。</li>
        </ul>
        <p>週期表上的<b>原子量</b>是各同位素依天然豐度的<b>加權平均</b>：</p>
        <div class="formula">平均原子量 = Σ（同位素質量 × 豐度）</div>`,
      try: '把 ³⁵Cl 的豐度從 50% 調到 75.8%：平均原子量從 36 變成約 35.5，越接近豐度高的那個同位素。',
      build: plotStep({
        x: { min: 34, max: 38, label: '質量數', ticks: [34, 35, 36, 37, 38] },
        y: { min: 0, max: 100, label: '豐度（%）' },
        params: [{ key: 'p', label: '³⁵Cl 的豐度', min: 0, max: 100, step: 0.1, value: 75.8, format: (v) => `${v.toFixed(1)}%` }],
        draw(g, p) {
          g.fill(() => p.p, { from: 34.85, to: 35.15, color: g.c.wave, alpha: 0.8, n: 2 });
          g.fill(() => 100 - p.p, { from: 36.85, to: 37.15, color: g.c.wave2, alpha: 0.8, n: 2 });
          const m = avgMass([[35, p.p], [37, 100 - p.p]]);
          g.vline(m, { label: `平均 ${m.toFixed(2)}`, color: g.c.vPos });
        },
        readout: (p) => meter('平均原子量', avgMass([[35, p.p], [37, 100 - p.p]]).toFixed(2)) + eq(`35 × ${(p.p / 100).toFixed(3)} + 37 × ${(1 - p.p / 100).toFixed(3)}`),
      }),
    },
  ],
  keyPoints: [
    '原子序 = 質子數 = 中性原子的電子數；質量數 = 質子數 + 中子數。',
    '週期表依原子序排列；同週期殼層數相同，同族價電子數相同、化學性質相似。',
    '第 1 族（鹼金屬）活潑金屬、第 17 族（鹵素）活潑非金屬、第 18 族（鈍氣）穩定。',
    '同位素：質子數相同、中子數不同；化學性質幾乎相同。',
    '原子量是同位素依天然豐度的加權平均（如氯約 35.5）。',
  ],
  exam: {
    tests: [
      '由原子序寫出電子排列、價電子數、在週期表的位置。',
      '同位素的辨認（質子數、中子數、質量數）與平均原子量計算。',
      '週期表的規律：同族性質相似。',
    ],
    traps: [
      '同位素「質子數」相同、「中子數」不同；不是電子數不同。',
      '原子量是加權平均，不一定是整數，也不等於任何一個同位素的質量數。',
      '週期表是依「原子序」排，不是依原子量排（例：Ar 39.9 排在 K 39.1 前面）。',
    ],
    scope: 'CAa-Vc-3、4：週期表與同位素。電子排列只到前 20 號（K、L、M、N 殼層）。',
  },
  quiz: [
    { type: 'number', q: '硫（原子序 16）的價電子有幾個？', answer: valence(ELEMENTS[15]), unit: '個', explain: '電子排列 2、8、6 → 價電子 6 個（第 16 族）。' },
    { type: 'choice', q: '¹²C 與 ¹⁴C 的差別在於？', options: ['中子數不同', '質子數不同', '電子數不同', '化學性質完全不同'], answer: 0, explain: '同位素：質子數都是 6，中子數 6 與 8。' },
    { type: 'number', q: '某元素有兩種同位素：質量 10 占 20%、質量 11 占 80%，平均原子量是多少？', answer: avgMass([[10, 20], [11, 80]]), unit: '', explain: '10 × 0.2 + 11 × 0.8 = 10.8（硼）。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於週期表，下列敘述哪些正確？',
        options: ['元素依原子序由小到大排列', '同一族的元素價電子數相同', '同一週期的元素化學性質相似', '鈍氣位於第 18 族，化學性質穩定', '鈉和鉀位於同一族，都是活潑的金屬'],
        answer: [0, 1, 3, 4], explain: '同「族」性質相似，同「週期」性質逐漸改變（C 錯）。',
      },
      {
        type: 'group', title: '三種粒子',
        stem: '<p>甲、乙、丙三種原子的資料：甲有 17 個質子、18 個中子；乙有 17 個質子、20 個中子；丙有 18 個質子、22 個中子。</p>',
        items: [
          { type: 'single', q: '哪兩者互為同位素？', options: ['甲與丙', '乙與丙', '甲與乙', '三者都是', '三者都不是'], answer: 2, explain: '甲、乙質子數都是 17（氯），中子數不同。' },
          { type: 'number', q: '乙的質量數是多少？', answer: 17 + 20, unit: '', explain: '質量數 = 17 + 20 = 37。' },
          { type: 'single', q: '丙最可能是哪一種元素？', options: ['氯', '鉀', '鈣', '氬', '硫'], answer: 3, explain: '質子數 18 → 氬。' },
        ],
      },
      {
        type: 'single', q: '鎂（原子序 12）的電子排列為何？',
        options: ['8、4', '2、10', '2、8、1、1', '2、8、2', '2、6、4'],
        answer: 3, explain: 'K 層 2、L 層 8、M 層 2；價電子 2，位於第 2 族。',
      },
      {
        type: 'number', q: '銅有兩種同位素：⁶³Cu 占 69%、⁶⁵Cu 占 31%。銅的平均原子量約為多少？（取到小數第一位）',
        answer: avgMass([[63, 69], [65, 31]]), tol: 0.005, unit: '', explain: '63 × 0.69 + 65 × 0.31 = 63.62 ≈ 63.6。',
      },
    ],
  },
};
