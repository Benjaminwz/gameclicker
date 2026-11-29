// content/chem/c3-2.js：C3-2 莫耳與化學計量（課綱 CJa-Vc-3）
import { meter, eq, plotStep } from '../kit.js';
import { molarMass, NA } from '../../sim/chem.js';

/** N₂ + 3H₂ → 2NH₃：給定莫耳數，求限量試劑、生成的氨與剩下的反應物。 */
export function ammonia(nN2, nH2) {
  const ext = Math.min(nN2, nH2 / 3); // 反應進行的「份數」
  return { NH3: 2 * ext, leftN2: nN2 - ext, leftH2: nH2 - 3 * ext, limiting: nN2 < nH2 / 3 ? 'N₂' : nN2 > nH2 / 3 ? 'H₂' : '剛好完全反應' };
}

export default {
  id: 'C3-2',
  title: '莫耳與化學計量',
  minutes: 11,
  codes: ['CJa-Vc-3'],
  summary: '一莫耳 = 6.02×10²³ 個粒子，質量就是分子量公克；用莫耳數比算出需要多少、生成多少、剩多少',
  bridge: {
    known: '國中：原子量、分子量、莫耳的初步概念',
    added: '質量 ↔ 莫耳 ↔ 粒子數的換算；用係數比做計量；限量試劑與剩餘反應物',
  },
  steps: [
    {
      title: '莫耳：化學家的「一打」',
      html: `
        <p>原子太小，化學家用<b>莫耳</b>（mol）來數：1 mol = 6.02 × 10²³ 個粒子（亞佛加厥數）。</p>
        <div class="formula">莫耳數 = 質量（g）÷ 莫耳質量（g/mol）　　粒子數 = 莫耳數 × 6.02×10²³</div>
        <p>1 mol 物質的質量（g）在數值上等於它的分子量（或式量）：H₂O = 2 × 1.0 + 16.0 = 18.0 g/mol。</p>`,
      try: '把水的質量拉到 36 g：剛好 2 mol，約 1.2 × 10²⁴ 個分子。換成二氧化碳（44 g/mol），同樣 36 g 只有約 0.82 mol。',
      build: plotStep({
        x: { min: 0, max: 100, label: '質量（g）' },
        y: { min: 0, max: 6, label: '莫耳數（mol）' },
        params: [{ key: 'g', label: '質量', min: 1, max: 100, step: 1, value: 36, format: (v) => `${v} g` }],
        choices: [{ key: 'f', label: '物質', value: 'H2O', options: [{ value: 'H2O', text: '水 H₂O' }, { value: 'CO2', text: '二氧化碳 CO₂' }, { value: 'NaCl', text: '氯化鈉 NaCl' }, { value: 'C6H12O6', text: '葡萄糖' }] }],
        draw(gr, p) {
          const M = molarMass(p.f);
          gr.curve((g) => g / M, { label: `斜率 1/${M.toFixed(1)}`, labelAt: 80 });
          gr.point(p.g, p.g / M, { label: `${(p.g / M).toFixed(2)} mol` });
        },
        readout: (p) => { const M = molarMass(p.f), n = p.g / M; return meter('莫耳數', `${n.toFixed(3)} mol`) + eq(`莫耳質量 ${M.toFixed(1)} g/mol｜粒子數 ≈ ${(n * NA).toExponential(2).replace('e+', ' × 10^')}`); },
      }),
    },
    {
      title: '限量試劑：誰先用完，就決定生成多少',
      html: `
        <p>哈柏法製氨：N₂ + 3H₂ → 2NH₃。係數比 = 莫耳數比：1 mol N₂ 要配 3 mol H₂，生成 2 mol NH₃。</p>
        <p>兩種反應物不一定剛好按比例。<b>先用完的叫限量試劑</b>，它決定了生成物的量；另一種會剩下來。</p>
        <div class="formula">步驟：換成莫耳 → 用係數比找出誰不夠 → 由限量試劑算生成物</div>`,
      try: 'N₂ 固定 2 mol，把 H₂ 從 0 加到 10 mol：生成的氨先直線增加，到 H₂ = 6 mol 後停住，之後剩下的變成 H₂。',
      build: plotStep({
        x: { min: 0, max: 10, label: '加入的 H₂（mol）' },
        y: { min: 0, max: 6, label: '莫耳數（mol）' },
        params: [
          { key: 'n', label: 'N₂', min: 0.5, max: 3, step: 0.5, value: 2, format: (v) => `${v} mol` },
          { key: 'h', label: 'H₂', min: 0, max: 10, step: 0.5, value: 4.5, format: (v) => `${v} mol` },
        ],
        draw(gr, p) {
          gr.curve((h) => ammonia(p.n, h).NH3, { label: '生成的 NH₃', labelAt: 8.5 });
          gr.curve((h) => ammonia(p.n, h).leftN2, { color: gr.c.wave3, dash: [5, 4], label: '剩下的 N₂', labelAt: 1 });
          gr.curve((h) => ammonia(p.n, h).leftH2, { color: gr.c.wave2, dash: [5, 4], label: '剩下的 H₂', labelAt: 9.5 });
          gr.vline(3 * p.n, { label: `H₂ = 3 × N₂ = ${3 * p.n}` });
          gr.point(p.h, ammonia(p.n, p.h).NH3);
        },
        readout: (p) => { const r = ammonia(p.n, p.h); return meter('限量試劑', r.limiting) + eq(`生成 NH₃ ${r.NH3.toFixed(2)} mol（${(r.NH3 * molarMass('NH3')).toFixed(1)} g）；剩 N₂ ${r.leftN2.toFixed(2)} mol、H₂ ${r.leftH2.toFixed(2)} mol`); },
      }),
    },
  ],
  keyPoints: [
    '1 mol = 6.02×10²³ 個粒子；1 mol 的質量（g）= 分子量（式量）。',
    '莫耳數 = 質量 ÷ 莫耳質量；粒子數 = 莫耳數 × 亞佛加厥數。',
    '反應式係數比 = 莫耳數比。',
    '限量試劑先用完，決定生成物的量；其他反應物有剩餘。',
  ],
  exam: {
    tests: [
      '質量、莫耳數、粒子數的換算（含原子數，如 1 mol H₂O 有 3 mol 原子）。',
      '由反應式做計量：求生成物質量、需要的反應物。',
      '判斷限量試劑與剩餘量。',
    ],
    traps: [
      '1 mol H₂O 含 2 mol H 原子、1 mol O 原子，共 3 mol 原子。',
      '係數比是莫耳比，要先把質量換成莫耳才能比。',
      '限量試劑不一定是質量比較小的那個。',
    ],
    scope: 'CJa-Vc-3：莫耳與簡單的化學計量。原子量取一位小數（H 1.0、C 12.0、N 14.0、O 16.0）。',
  },
  quiz: [
    { type: 'number', q: '88 g 的二氧化碳是多少莫耳？（C = 12、O = 16）', answer: 88 / molarMass('CO2'), unit: 'mol', explain: 'CO₂ = 44 g/mol，88 ÷ 44 = 2 mol。' },
    { type: 'number', q: '0.5 mol 的水含有多少個水分子？（以 a×10^b 表示）', answer: 0.5 * NA, unit: '個', explain: '0.5 × 6.02×10²³ = 3.01×10²³ 個。' },
    { type: 'number', q: 'N₂ + 3H₂ → 2NH₃。1 mol N₂ 與 6 mol H₂ 反應，最多生成多少 mol NH₃？', answer: ammonia(1, 6).NH3, unit: 'mol', explain: '1 mol N₂ 只需 3 mol H₂，N₂ 是限量試劑 → 生成 2 mol NH₃，剩 3 mol H₂。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '甲烷燃燒',
        stem: '<p>CH₄ + 2O₂ → CO₂ + 2H₂O。某生將 16 g 甲烷與 48 g 氧氣混合後點燃，使其充分反應。（H = 1、C = 12、O = 16）</p>',
        items: [
          { type: 'single', q: '哪一個是限量試劑？', options: ['甲烷', '氧氣', '兩者剛好完全反應', '二氧化碳', '水'], answer: 1, explain: '甲烷 1 mol 需要 2 mol 氧（64 g），但只有 48 g（1.5 mol）→ 氧不夠，是限量試劑。' },
          { type: 'number', q: '最多可生成多少公克的二氧化碳？', answer: (48 / 32 / 2) * 44, unit: 'g', explain: '1.5 mol O₂ → 0.75 mol CO₂ → 0.75 × 44 = 33 g。' },
          { type: 'number', q: '反應後剩下多少公克的甲烷？', answer: 16 - (48 / 32 / 2) * 16, unit: 'g', explain: '用掉 0.75 mol（12 g），剩 16 − 12 = 4 g。' },
        ],
      },
      {
        type: 'multi', q: '關於 1 mol 的水（H₂O），下列敘述哪些正確？',
        options: ['質量約為 18 g', '含有約 6.02×10²³ 個水分子', '含有 2 mol 的氫原子', '含有約 6.02×10²³ 個原子', '含有 1 mol 的氧分子'],
        answer: [0, 1, 2], explain: '共有 3 mol 原子（約 1.8×10²⁴ 個）（D 錯）；水中是氧原子，不是氧分子（E 錯）。',
      },
      {
        type: 'number', q: '9.0 g 的水（H₂O）中含有多少莫耳的氫原子？（H = 1、O = 16）',
        answer: (9.0 / 18) * 2, unit: 'mol', explain: '9.0 ÷ 18 = 0.5 mol 水，每個水分子有 2 個 H → 1.0 mol 氫原子。',
      },
      {
        type: 'single', q: '下列何者所含的分子數最多？',
        options: ['2 g 氫氣（H₂）', '32 g 氧氣（O₂）', '44 g 二氧化碳', '36 g 水', '28 g 氮氣（N₂）'],
        answer: 3, explain: '36 g 水 = 2 mol；其他都是 1 mol。',
      },
    ],
  },
};
