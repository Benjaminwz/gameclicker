// content/chem/c4-2.js：C4-2 酸鹼與 pH（課綱 CJd-Vc-1、CJd-Vc-2、CJd-Vc-3）
import { meter, eq, plotStep } from '../kit.js';
import { pH, KW } from '../../sim/chem.js';

/** 強酸 HCl（Ca M、Va mL）中加入強鹼 NaOH（Cb M、Vb mL）後的 pH（25 °C）。 */
export function mixPH(Ca, Va, Cb, Vb) {
  const nH = Ca * Va, nOH = Cb * Vb, V = Va + Vb; // mmol、mL → M
  if (Math.abs(nH - nOH) < 1e-12) return 7;
  if (nH > nOH) return pH((nH - nOH) / V);
  return 14 + Math.log10((nOH - nH) / V);
}

export const COMMON = [['胃酸', 1.5], ['檸檬汁', 2.3], ['可樂', 2.5], ['醋', 2.9], ['正常雨水', 5.6], ['純水（25 °C）', 7], ['血液', 7.4], ['海水', 8.1], ['小蘇打水', 8.3], ['肥皂水', 10], ['氨水（家用）', 11.5], ['漂白水', 12.5]];

export default {
  id: 'C4-2',
  title: '酸鹼與 pH',
  minutes: 11,
  codes: ['CJd-Vc-1', 'CJd-Vc-2', 'CJd-Vc-3'],
  summary: '酸在水中放出 H⁺、鹼放出 OH⁻；pH = −log[H⁺]，每差 1 就差 10 倍',
  bridge: {
    known: '國中：酸鹼指示劑、pH 值、酸鹼中和',
    added: '水的自解離與 [H⁺][OH⁻] = 10⁻¹⁴；阿瑞尼斯酸鹼定義；pH 的對數意義與計算；中和過程 pH 的變化',
  },
  steps: [
    {
      title: 'pH 是對數尺：每差 1，[H⁺] 差 10 倍',
      html: `
        <p>水會微量自解離：H₂O ⇌ H⁺ + OH⁻（CJd-Vc-1）。25 °C 時：</p>
        <div class="formula">[H⁺] × [OH⁻] = 1.0 × 10⁻¹⁴　　純水 [H⁺] = [OH⁻] = 10⁻⁷ M → pH 7</div>
        <p><b>阿瑞尼斯</b>的定義（CJd-Vc-2）：溶於水能解離出 <b>H⁺</b> 的是酸，解離出 <b>OH⁻</b> 的是鹼。</p>
        <div class="formula">pH = −log[H⁺]（CJd-Vc-3）：pH &lt; 7 酸性、= 7 中性、&gt; 7 鹼性</div>
        <p>pH 每少 1，[H⁺] 變成 10 倍：pH 3 的溶液酸度是 pH 5 的 100 倍。</p>`,
      try: '把 [H⁺] 從 10⁻⁷ M 調到 10⁻³ M：pH 從 7 變 3，[OH⁻] 同時變成 10⁻¹¹ M（兩者乘積永遠是 10⁻¹⁴）。',
      build: plotStep({
        x: { min: 0, max: 14, label: 'pH' },
        y: { min: 0, max: 13, label: '', ticks: [] },
        params: [{ key: 'h', label: '[H⁺]', min: 1e-13, max: 1, log: true, value: 1e-3, format: (v) => `${v.toExponential(0).replace('e', '×10^')} M` }],
        draw(g, p) {
          for (let x = 0; x < 14; x += 0.05) { const t = x / 14; g.ctx.fillStyle = `hsl(${t * 260}, 70%, 55%)`; g.ctx.fillRect(g.X(x), g.Y(1.2), g.X(x + 0.06) - g.X(x), g.Y(0) - g.Y(1.2)); }
          COMMON.forEach(([name, v], i) => { const y = 2 + (i % 6) * 1.7; g.point(v, y, { r: 3.5, color: g.c.text2 }); g.label(`${name} ${v}`, v + 0.15, y - 0.25); });
          g.vline(pH(p.h), { label: `pH ${pH(p.h).toFixed(1)}`, color: g.c.vPos });
        },
        readout: (p) => meter('pH', pH(p.h).toFixed(2)) + eq(`[OH⁻] = 10⁻¹⁴ ÷ [H⁺] = ${(KW / p.h).toExponential(1)} M；${pH(p.h) < 7 ? '酸性' : pH(p.h) > 7 ? '鹼性' : '中性'}`),
      }),
    },
    {
      title: '中和：加鹼時 pH 怎麼變',
      html: `
        <p>強酸和強鹼中和：H⁺ + OH⁻ → H₂O。在 0.1 M 鹽酸 25 mL 中逐滴加入 0.1 M 氫氧化鈉：</p>
        <ul>
          <li>一開始 pH 上升得很慢（H⁺ 還很多，少掉一點對數值影響小）。</li>
          <li>接近<b>當量點</b>（加入 25 mL，H⁺ 與 OH⁻ 莫耳數相等）時，pH 急遽上升，強酸強鹼的當量點 pH = 7。</li>
          <li>之後 OH⁻ 過量，溶液變鹼性。</li>
        </ul>
        <p class="note">曲線由「剩下的 H⁺ 或 OH⁻ 莫耳數 ÷ 總體積」算出（只適用強酸強鹼）。</p>`,
      try: '把加入的體積從 24 mL 拉到 26 mL：只差 2 mL，pH 從約 2.7 跳到約 11.3。',
      build: plotStep({
        x: { min: 0, max: 50, label: '加入 0.1 M NaOH 的體積（mL）' },
        y: { min: 0, max: 14, label: 'pH' },
        params: [{ key: 'V', label: '加入的 NaOH', min: 0, max: 50, step: 0.5, value: 20, format: (v) => `${v} mL` }],
        draw(g, p) { g.curve((V) => mixPH(0.1, 25, 0.1, V), { n: 600 }); g.vline(25, { label: '當量點 25 mL' }); g.hline(7); g.point(p.V, mixPH(0.1, 25, 0.1, p.V), { label: `pH ${mixPH(0.1, 25, 0.1, p.V).toFixed(2)}` }); },
        readout: (p) => meter('pH', mixPH(0.1, 25, 0.1, p.V).toFixed(2)) + eq(`H⁺ ${(2.5).toFixed(2)} mmol、OH⁻ ${(0.1 * p.V).toFixed(2)} mmol、總體積 ${25 + p.V} mL`),
      }),
    },
  ],
  keyPoints: [
    '水的自解離：H₂O ⇌ H⁺ + OH⁻；25 °C 時 [H⁺][OH⁻] = 1.0×10⁻¹⁴，純水 pH = 7。',
    '阿瑞尼斯：溶於水解離出 H⁺ 為酸、解離出 OH⁻ 為鹼。',
    'pH = −log[H⁺]；pH 差 1，[H⁺] 差 10 倍。',
    '酸鹼中和：H⁺ + OH⁻ → H₂O；強酸強鹼當量點 pH = 7，附近 pH 急遽變化。',
  ],
  exam: {
    tests: [
      'pH 與 [H⁺]、[OH⁻] 的換算；比較不同溶液的酸鹼性強弱。',
      '中和計算：當量點需要的體積、混合後的 pH（強酸強鹼）。',
      '生活中常見物質的酸鹼性。',
    ],
    traps: [
      'pH 3 的 [H⁺] 是 pH 5 的 100 倍（不是 2 倍或 5/3 倍）。',
      '稀釋酸時 pH 變大（往 7 靠近），但不會超過 7。',
      '[H⁺][OH⁻] = 10⁻¹⁴ 只在 25 °C 成立。',
    ],
    scope: 'CJd-Vc-1～3：水的解離、阿瑞尼斯酸鹼、pH。滴定曲線只用強酸強鹼示範。',
  },
  quiz: [
    { type: 'number', q: '[H⁺] = 1.0×10⁻⁴ M 的溶液，pH 是多少？', answer: pH(1e-4), unit: '', explain: 'pH = −log(10⁻⁴) = 4。' },
    { type: 'number', q: '25 °C 時某溶液 pH = 11，[OH⁻] 是多少 M？（以 a×10^b 表示）', answer: KW / 1e-11, unit: 'M', explain: '[H⁺] = 10⁻¹¹，[OH⁻] = 10⁻¹⁴ ÷ 10⁻¹¹ = 10⁻³ M。' },
    { type: 'choice', q: 'pH = 2 的溶液與 pH = 4 的溶液相比，[H⁺] 是幾倍？', options: ['100 倍', '2 倍', '0.5 倍', '1/100 倍'], answer: 0, explain: 'pH 差 2，[H⁺] 差 10² = 100 倍。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於 25 °C 的水溶液，下列敘述哪些正確？',
        options: ['[H⁺] 與 [OH⁻] 的乘積為 1.0×10⁻¹⁴', 'pH = 7 的溶液為中性', '鹼性溶液中沒有 H⁺', 'pH 越小，酸性越強', 'pH = 3 的溶液稀釋 10 倍後 pH = 4（強酸）'],
        answer: [0, 1, 3, 4], explain: '鹼性溶液中仍有少量 H⁺，只是比 OH⁻ 少（C 錯）。',
      },
      {
        type: 'group', title: '中和',
        stem: '<p>取 0.10 M 鹽酸 20 mL，逐滴加入 0.10 M 氫氧化鈉溶液。（強酸強鹼，25 °C）</p>',
        items: [
          { type: 'number', q: '達到當量點時，需加入多少 mL 的氫氧化鈉溶液？', answer: (0.1 * 20) / 0.1, unit: 'mL', explain: 'H⁺ 2.0 mmol，需 OH⁻ 2.0 mmol → 20 mL。' },
          { type: 'number', q: '加入 10 mL 氫氧化鈉後，溶液的 pH 約為多少？（log 3.33 ≈ 0.52，到小數第一位）', answer: mixPH(0.1, 20, 0.1, 10), tol: 0.02, unit: '', explain: '剩 H⁺ = 2.0 − 1.0 = 1.0 mmol，體積 30 mL → [H⁺] = 0.0333 M → pH ≈ 1.5。' },
          { type: 'single', q: '當量點時溶液的 pH 最接近？', options: ['1', '4', '7', '10', '13'], answer: 2, explain: '強酸強鹼完全中和，生成 NaCl 與水 → 中性。' },
        ],
      },
      {
        type: 'number', q: 'pH = 3 的鹽酸，用純水稀釋成原體積的 100 倍，稀釋後的 pH 約為多少？（25 °C）',
        answer: -Math.log10(1e-3 / 100), unit: '', explain: '[H⁺] 由 10⁻³ 變成 10⁻⁵ M → pH 5。',
      },
      {
        type: 'single', q: '下列何者符合阿瑞尼斯的「鹼」的定義？',
        options: ['能使藍色石蕊試紙變紅的物質', '溶於水能解離出 H⁺ 的物質', '溶於水能解離出 OH⁻ 的物質', '所有含氧的化合物', '所有含氫的化合物'],
        answer: 2, explain: '阿瑞尼斯：鹼解離出 OH⁻；酸解離出 H⁺。',
      },
    ],
  },
};
