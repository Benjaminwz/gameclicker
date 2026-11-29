// content/chem/c7-1.js：C7-1 酸雨、全球暖化、臭氧層（課綱 CMe-Vc-1、CMe-Vc-2、CMe-Vc-3）
import { panel, choice, readout, meter, eq, plotStep, liveText, Anim } from '../kit.js';
import { molarMass } from '../../sim/chem.js';

// ── 雨水的 pH ──
// 雨滴和空氣中的 CO₂ 達成平衡：[H₂CO₃] = K_H × p(CO₂)；H₂CO₃ ⇌ H⁺ + HCO₃⁻（Ka1）。
// 再加上 SO₂、NOₓ 變成的強酸（硫酸、硝酸，濃度 C）。電荷平衡：[H⁺] = C + Ka1[H₂CO₃]/[H⁺] + Kw/[H⁺]
//   → [H⁺]² − C[H⁺] − (Ka1·[H₂CO₃] + Kw) = 0，取正根。常數取 25 °C 的常用值。
export const KH_CO2 = 0.034, KA1_CO2 = 4.5e-7;
export function rainPH(ppm, strongM = 0) {
  const s = KH_CO2 * ppm * 1e-6, k = KA1_CO2 * s + 1e-14;
  const h = (strongM + Math.sqrt(strongM * strongM + 4 * k)) / 2;
  return -Math.log10(h);
}

// ── 燃料燃燒產生的 CO₂ ──（莫耳燃燒熱取常用的標準值，生成液態水）
export const FUELS = {
  CH4: { name: '天然氣（甲烷 CH₄）', dH: 890, C: 1, formula: 'CH4' },
  C8H18: { name: '汽油（以辛烷 C₈H₁₈ 代表）', dH: 5471, C: 8, formula: 'C8H18' },
  C: { name: '煤（以碳 C 代表）', dH: 393.5, C: 1, formula: 'C' },
};
/** 每產生 1 MJ 熱量，排放多少公克 CO₂。 */
export const co2PerMJ = (k) => { const f = FUELS[k]; return (f.C * molarMass('CO2')) / (f.dH / 1000); };

class Ozone extends Anim {
  constructor(parent) { super(parent, { height: 240, label: '氯原子連鎖破壞臭氧' }); }
  render(ctx, W, H) {
    const c = this.c, period = 3, k = Math.floor(this.t / period), ph = (this.t % period) / period, cx = W / 2, cy = H / 2 + 6;
    const mol = (x, y, n, col, label) => { for (let i = 0; i < n; i++) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + (i - (n - 1) / 2) * 14, y, 8, 0, Math.PI * 2); ctx.fill(); } if (label) this.text(label, x, y + 24, { size: 11, align: 'center', color: c.text }); };
    // 左邊：Cl + O₃ → ClO + O₂；右邊：ClO + O → Cl + O₂
    const L = cx - W * 0.22, R = cx + W * 0.22;
    this.text('① Cl + O₃ → ClO + O₂', L, 26, { size: 13, align: 'center', weight: 700, color: c.text });
    this.text('② ClO + O → Cl + O₂', R, 26, { size: 13, align: 'center', weight: 700, color: c.text });
    if (ph < 0.5) {
      const q = ph / 0.5, x = R + (L - R) * q;
      mol(x, cy - 40, 1, '#3aa35a', q < 0.95 ? 'Cl' : '');
      mol(L, cy + 30, 3, '#4a7bd0', 'O₃');
    } else {
      const q = (ph - 0.5) / 0.5, x = L + (R - L) * q;
      mol(x, cy - 40, 2, '#3aa35a', 'ClO');
      mol(R, cy + 30, 1, '#d04a4a', 'O');
      mol(L, cy + 70, 2, c.muted, 'O₂');
    }
    this.text(`被破壞的 O₃：${k + (ph > 0.45 ? 1 : 0)} 個……氯原子還在`, cx, H - 10, { size: 13, align: 'center', weight: 700, color: c.bad });
  }
}

export default {
  id: 'C7-1',
  title: '酸雨、全球暖化與臭氧層',
  minutes: 11,
  codes: ['CMe-Vc-1', 'CMe-Vc-2', 'CMe-Vc-3'],
  summary: '三個全球環境問題的化學：SO₂、NOₓ 造成酸雨，燃燒化石燃料增加 CO₂，氟氯碳化物的氯原子連鎖破壞臭氧',
  bridge: {
    known: '國中：空氣汙染、溫室效應、臭氧層；C4-2 的 pH',
    added: '雨水 pH 的定量（CO₂ 平衡、強酸）；不同燃料的 CO₂ 排放比較；氯原子催化破壞臭氧的機制；各問題的防治方法',
  },
  steps: [
    {
      title: '酸雨：雨水本來就有點酸',
      html: `
        <p>未受汙染的雨水溶有空氣中的 CO₂（CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻），pH 約 <b>5.6</b>。</p>
        <p>燃燒煤和石油會放出 <b>SO₂</b>（燃料中的硫）和 <b>NOₓ</b>（高溫時空氣中的 N₂ 和 O₂ 反應），在空氣中氧化並溶於水成為<b>硫酸</b>、<b>硝酸</b>，使雨水 pH 更低——酸雨。</p>
        <ul>
          <li>影響：腐蝕大理石建築（CaCO₃ + 2H⁺ → Ca²⁺ + H₂O + CO₂）與金屬、湖泊酸化、土壤養分流失。</li>
          <li>防治：燃料<b>脫硫</b>、排煙脫硫（用石灰吸收 SO₂）、汽車<b>觸媒轉化器</b>、少用化石燃料；湖泊可加石灰中和。</li>
        </ul>
        <p class="note">曲線由「CO₂ 溶解平衡＋強酸」的電荷平衡算出（25 °C）；一般把 pH 低於 5.0 的雨稱為酸雨（也有書以 5.6 為界）。</p>`,
      try: '強酸為 0 時，CO₂ 420 ppm 的雨水 pH ≈ 5.6。把強酸加到 10 μM（百萬分之十莫耳每升），pH 就掉到約 5.0。',
      build: plotStep({
        x: { min: 0, max: 100, label: '雨水中的強酸（硫酸＋硝酸，μM 的 H⁺）' },
        y: { min: 3.5, max: 6, label: '雨水 pH' },
        params: [
          { key: 'C', label: '強酸', min: 0, max: 100, step: 1, value: 0, format: (v) => `${v} μM` },
          { key: 'ppm', label: '空氣中 CO₂', min: 280, max: 800, step: 10, value: 420, format: (v) => `${v} ppm` },
        ],
        draw(g, p) {
          g.curve((C) => rainPH(p.ppm, C * 1e-6));
          g.hline(5.6, { label: '自然雨水約 5.6' }); g.hline(5.0, { label: '5.0' });
          g.point(p.C, rainPH(p.ppm, p.C * 1e-6), { label: `pH ${rainPH(p.ppm, p.C * 1e-6).toFixed(2)}` });
        },
        readout: (p) => { const v = rainPH(p.ppm, p.C * 1e-6); return meter('雨水 pH', v.toFixed(2)) + eq(v < 5 ? '屬於酸雨（pH < 5.0）' : v < 5.6 ? '比自然雨水酸一些' : '接近未受汙染的雨水'); },
      }),
    },
    {
      title: '全球暖化：燒同樣多的能量，誰排的 CO₂ 最多',
      html: `
        <p>CO₂、CH₄、N₂O、氟氯碳化物等<b>溫室氣體</b>會吸收地表放出的紅外線，使大氣保留更多熱量。工業革命以來大量燃燒化石燃料，大氣 CO₂ 由約 280 ppm 增加到 400 ppm 以上。</p>
        <p>燃料的碳最後都變成 CO₂。用<b>燃燒熱</b>和<b>化學計量</b>就能比較：每得到 1 MJ 的熱量，排出多少 CO₂？</p>
        <div class="formula">CO₂（g/MJ）= 每莫耳燃料生成的 CO₂ 質量 ÷ 每莫耳燃料的燃燒熱（MJ）</div>
        <p>因應：節約能源、改用低碳或再生能源、碳捕捉與封存、植樹造林。</p>`,
      try: '比較三種燃料：煤（碳）每 MJ 約 112 g CO₂，天然氣只有約 49 g——同樣發電，燒天然氣的 CO₂ 不到煤的一半。',
      build: plotStep({
        x: { min: 0, max: 3, label: '', ticks: [] },
        y: { min: 0, max: 130, label: 'CO₂ 排放（g/MJ）' },
        params: [{ key: 'E', label: '需要的熱量', min: 10, max: 1000, step: 10, value: 100, format: (v) => `${v} MJ` }],
        choices: [{ key: 'k', label: '燃料', value: 'C', options: Object.entries(FUELS).map(([k, f]) => ({ value: k, text: f.name.split('（')[0] })) }],
        draw(g, p) {
          Object.keys(FUELS).forEach((k, i) => { const v = co2PerMJ(k); g.fill(() => v, { from: i + 0.2, to: i + 0.8, alpha: k === p.k ? 0.9 : 0.4, color: k === p.k ? g.c.vPos : g.c.wave, n: 2 }); g.label(`${FUELS[k].name.split('（')[0]} ${v.toFixed(0)}`, i + 0.2, v + 8); });
        },
        readout: (p) => { const f = FUELS[p.k], v = co2PerMJ(p.k); return meter(`${p.E} MJ 的熱量排出 CO₂`, `${((v * p.E) / 1000).toFixed(1)} kg`) + eq(`${f.name}：燃燒熱 ${f.dH} kJ/mol，每莫耳生成 ${f.C} mol CO₂（${f.C * 44} g）`); },
      }),
    },
    {
      title: '臭氧層破洞：一個氯原子，破壞上萬個臭氧',
      html: `
        <p>平流層的<b>臭氧層</b>（O₃）吸收太陽的紫外線，保護地表生物。過去冷媒、噴霧劑使用的<b>氟氯碳化物（CFCs）</b>很穩定，能飄到平流層，被紫外線分解放出<b>氯原子</b>：</p>
        <div class="formula">Cl + O₃ → ClO + O₂　　ClO + O → Cl + O₂</div>
        <p>氯原子反應後又被放回來（像<b>催化劑</b>），所以能連續破壞非常多個臭氧分子。南極上空每年春季出現臭氧濃度特別低的「破洞」。</p>
        <p>防治：<b>蒙特婁議定書</b>（1987）逐步禁用 CFCs，改用對臭氧層影響較小的替代品；臭氧層正在慢慢恢復。</p>`,
      try: '按播放：氯原子每轉一圈就破壞一個 O₃，自己卻沒有被用掉。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const o = new Ozone(visual);
        const out = readout(controls);
        out.set(meter('淨反應', 'O₃ + O → 2O₂') + eq('兩式相加，Cl 和 ClO 都消掉：Cl 是催化劑'));
        o.playButton(controls);
        return () => o.destroy();
      },
    },
  ],
  keyPoints: [
    '自然雨水因溶有 CO₂，pH 約 5.6；SO₂、NOₓ 形成硫酸、硝酸造成酸雨。',
    '酸雨防治：燃料脫硫、排煙脫硫、觸媒轉化器、減少化石燃料。',
    '溫室氣體（CO₂、CH₄、N₂O、CFCs）造成全球暖化；燃燒同樣熱量，煤排的 CO₂ 最多、天然氣較少。',
    'CFCs 在平流層放出氯原子，Cl 像催化劑一樣連鎖破壞 O₃；蒙特婁議定書禁用 CFCs。',
  ],
  exam: {
    tests: [
      '酸雨、全球暖化、臭氧層破洞的成因、影響與防治（不要混淆）。',
      '相關反應式：大理石被酸腐蝕、氯原子破壞臭氧。',
      '用化學計量比較燃料的 CO₂ 排放。',
    ],
    traps: [
      'CO₂ 不是造成酸雨的主因（只讓雨水 pH 到約 5.6）；主因是 SO₂、NOₓ。',
      '臭氧層破洞不是全球暖化的主因，兩者是不同的問題。',
      '平流層的臭氧是好的（擋紫外線）；地面附近的臭氧是汙染物。',
    ],
    scope: 'CMe-Vc-1～3：酸雨、全球暖化、臭氧層破洞的成因、影響及防治。雨水 pH 曲線用 25 °C 的平衡常數計算。',
  },
  quiz: [
    { type: 'choice', q: '造成酸雨的主要氣體是？', options: ['SO₂ 和 NOₓ', 'CO₂ 和 CH₄', 'O₃ 和 O₂', 'N₂ 和 Ar'], answer: 0, explain: 'SO₂、NOₓ 形成硫酸和硝酸。' },
    { type: 'choice', q: '氟氯碳化物破壞臭氧層時，真正與臭氧反應的是？', options: ['氯原子', '氟原子', '碳原子', '氫原子'], answer: 0, explain: '紫外線分解 CFCs 放出氯原子。' },
    { type: 'number', q: '甲烷燃燒：CH₄ + 2O₂ → CO₂ + 2H₂O，燃燒熱 890 kJ/mol。每產生 890 kJ 熱量，生成多少公克 CO₂？', answer: molarMass('CO2'), unit: 'g', explain: '1 mol CH₄ 放出 890 kJ，生成 1 mol CO₂ = 44 g。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於酸雨，下列敘述哪些正確？',
        options: ['未受汙染的雨水 pH 約為 5.6', '燃燒含硫的煤會產生 SO₂', '汽車引擎高溫使 N₂ 與 O₂ 反應產生 NOₓ', '酸雨的主要成因是 CO₂ 增加', '酸雨不會腐蝕大理石'],
        answer: [0, 1, 2], explain: '主因是 SO₂、NOₓ（D 錯）；大理石 CaCO₃ 會被酸腐蝕（E 錯）。',
      },
      {
        type: 'group', title: '燃料與二氧化碳',
        stem: '<p>某發電廠要產生 1.0 × 10⁶ MJ 的熱量，可選擇燃燒碳（燃燒熱 393.5 kJ/mol）或甲烷（燃燒熱 890 kJ/mol）。（C = 12、O = 16）</p>',
        items: [
          { type: 'number', q: '若燃燒碳，約需要多少莫耳的碳？（以 a×10^b 表示）', answer: 1e9 / 393.5, unit: 'mol', explain: '1.0×10⁹ kJ ÷ 393.5 kJ/mol ≈ 2.5×10⁶ mol。' },
          { type: 'number', q: '改燒甲烷，排放的 CO₂ 質量約為燒碳的幾倍？（到小數第二位）', answer: co2PerMJ('CH4') / co2PerMJ('C'), tol: 0.02, unit: '倍', explain: '每 MJ：甲烷 44/0.890 ≈ 49 g，碳 44/0.3935 ≈ 112 g → 約 0.44 倍。' },
          { type: 'single', q: '下列哪一種做法「無法」減少發電廠的 CO₂ 排放？', options: ['改用太陽能發電', '把煤改成天然氣', '加裝排煙脫硫設備', '碳捕捉與封存', '提高發電效率'], answer: 2, explain: '脫硫減少的是 SO₂（防治酸雨），不是 CO₂。' },
        ],
      },
      {
        type: 'single', q: '臭氧層破洞造成的主要影響是？',
        options: ['雨水的 pH 降低', '大氣中 CO₂ 增加', '到達地面的紫外線增加', '海平面上升', '地球的重力變小'], answer: 2,
        explain: '平流層臭氧吸收紫外線；臭氧變少，紫外線增加，皮膚癌、白內障風險上升。',
      },
      {
        type: 'single', q: '下列何者是 1987 年為保護臭氧層而簽訂的國際公約？',
        options: ['京都議定書', '巴黎協定', '蒙特婁議定書', '華盛頓公約', '拉姆薩公約'], answer: 2,
        explain: '蒙特婁議定書管制 CFCs；京都議定書、巴黎協定是減少溫室氣體。',
      },
    ],
  },
};
