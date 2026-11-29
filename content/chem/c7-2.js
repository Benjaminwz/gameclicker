// content/chem/c7-2.js：C7-2 水的處理、工業廢水與生活中的化學
// （課綱 CMc-Vc-1、CMe-Vc-4、CMc-Vc-2、CMc-Vc-3、CMa-Vc-1、CMb-Vc-1、CMb-Vc-2）
import { panel, choice, readout, meter, eq, plotStep, Anim } from '../kit.js';
import { molarMass } from '../../sim/chem.js';

// 淨水流程：每一關能去除哪些東西（定性的示意，不是真實的去除率）
const STAGES = [
  { key: 'raw', name: '原水', removes: [], what: '河水、水庫水：含泥沙、膠體（細小懸浮物）、細菌、溶解的離子。' },
  { key: 'coag', name: '混凝', removes: [], clump: true, what: '加入明礬或多元氯化鋁，生成的膠狀氫氧化鋁把細小顆粒黏成較大的「膠羽」。' },
  { key: 'settle', name: '沉澱', removes: ['sand', 'floc'], what: '膠羽和泥沙在沉澱池中沉到底部。' },
  { key: 'filter', name: '過濾', removes: ['sand', 'floc', 'colloid'], what: '經過砂、礫石（有時加活性碳吸附異味），濾掉剩下的懸浮物。' },
  { key: 'cl', name: '消毒', removes: ['sand', 'floc', 'colloid', 'germ'], what: '加氯：Cl₂ + H₂O ⇌ HCl + HClO，次氯酸 HClO 殺菌；水管中保留少量餘氯。' },
];
const KINDS = { sand: ['泥沙', '#a0784a', 6], colloid: ['膠體', '#9a9a9a', 2.5], germ: ['細菌', '#3aa35a', 3], ion: ['離子（Ca²⁺、Na⁺…）', '#4a7bd0', 2] };

class Tank extends Anim {
  constructor(parent) {
    super(parent, { height: 230, label: '自來水的淨水流程' });
    this.stage = 0;
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    this.ps = [];
    for (const [k, n] of [['sand', 14], ['colloid', 40], ['germ', 16], ['ion', 30]]) for (let i = 0; i < n; i++) this.ps.push({ k, x: rnd(), y: rnd(), ph: rnd() * 6.28 });
  }
  render(ctx, W, H) {
    const c = this.c, S = STAGES[this.stage], x0 = 30, y0 = 20, w = W - 60, h = H - 60;
    ctx.fillStyle = 'rgba(120, 170, 230, 0.18)'; ctx.fillRect(x0, y0, w, h);
    ctx.strokeStyle = c.text2; ctx.strokeRect(x0, y0, w, h);
    for (const p of this.ps) {
      const gone = S.removes.includes(p.k) || (p.k === 'colloid' && S.removes.includes('floc') && !S.removes.includes('colloid') && p.x < 0.8);
      if (gone) continue;
      const [, col, r] = KINDS[p.k];
      let x = x0 + p.x * w + Math.sin(this.t + p.ph) * 3, y = y0 + p.y * h + Math.cos(this.t * 0.8 + p.ph) * 3;
      if (S.clump && p.k === 'colloid') { const gx = Math.floor(p.x * 6), gy = Math.floor(p.y * 3); x = x0 + ((gx + 0.5) / 6) * w + (p.x * 60 % 10) - 5; y = y0 + ((gy + 0.5) / 3) * h + (p.y * 60 % 10) - 5; }
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    let lx = x0;
    for (const [, [name, col]] of Object.entries(KINDS)) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(lx + 5, H - 18, 5, 0, Math.PI * 2); ctx.fill(); this.text(name, lx + 14, H - 14, { size: 11 }); lx += 26 + name.length * 12; }
  }
}

/** 含銅廢水加 NaOH：Cu²⁺ + 2OH⁻ → Cu(OH)₂↓。V 立方公尺、c mg/L。回傳 kg。 */
export function copperTreat(V, c) {
  const nCu = (V * 1000 * c) / 1000 / molarMass('Cu'); // mol
  return { nCu, NaOH: (2 * nCu * molarMass('NaOH')) / 1000, sludge: (nCu * molarMass('Cu(OH)2')) / 1000 };
}

// 抗酸劑：每個化學式單位可中和幾個 H⁺
export const ANTACID = {
  NaHCO3: { name: '碳酸氫鈉（小蘇打）', h: 1, rx: 'NaHCO₃ + HCl → NaCl + H₂O + CO₂' },
  'Mg(OH)2': { name: '氫氧化鎂', h: 2, rx: 'Mg(OH)₂ + 2HCl → MgCl₂ + 2H₂O' },
  'Al(OH)3': { name: '氫氧化鋁', h: 3, rx: 'Al(OH)₃ + 3HCl → AlCl₃ + 3H₂O' },
};
export const neutralizes = (k, g) => (g / molarMass(k)) * ANTACID[k].h; // mol H⁺

export default {
  id: 'C7-2',
  title: '水的處理、工業廢水與生活中的化學',
  minutes: 12,
  codes: ['CMc-Vc-1', 'CMe-Vc-4', 'CMc-Vc-2', 'CMc-Vc-3', 'CMa-Vc-1', 'CMb-Vc-1', 'CMb-Vc-2'],
  summary: '自來水怎麼變乾淨、含重金屬的廢水怎麼處理；藥品、先進材料與化學史上的人物',
  bridge: {
    known: 'C6-1：過濾、硬水；C4-2：酸鹼中和；國中：水汙染',
    added: '淨水流程（混凝、沉澱、過濾、消毒）；重金屬廢水的沉澱處理與計量；抗酸劑的中和計算；化學在先進科技的應用；化學史與製程對社會的影響',
  },
  steps: [
    {
      title: '自來水的淨水流程',
      html: `
        <p>淨水廠把河水、水庫水處理成自來水（CMc-Vc-1）：</p>
        <div class="formula">混凝 → 沉澱 → 過濾 → 消毒</div>
        <ul>
          <li><b>混凝</b>：加入明礬（含 Al³⁺）或多元氯化鋁，生成膠狀的氫氧化鋁，吸附細小顆粒形成膠羽。</li>
          <li><b>沉澱、過濾</b>：除去膠羽、泥沙等不溶物；活性碳可吸附色素與異味。</li>
          <li><b>消毒</b>：加氯（或臭氧）殺菌。</li>
        </ul>
        <p>注意：這些步驟<b>不會</b>除去溶解的離子，所以自來水仍可能是硬水；要除去離子得用蒸餾、離子交換或逆滲透。</p>
        <p class="note">畫面是示意圖，顆粒的多寡不代表真實的含量。</p>`,
      try: '一關一關往下切：泥沙在哪一關不見？細菌呢？到最後還剩下什麼？',
      build(stage) {
        const { visual, controls } = panel(stage);
        const t = new Tank(visual);
        const out = readout(controls);
        const show = () => { const S = STAGES[t.stage]; out.set(meter(S.name, S.what) + eq('最後仍留在水中：溶解的離子（淨水流程不處理）')); t.refresh(); };
        choice(controls, { label: '流程', value: 0, options: STAGES.map((s, i) => ({ value: i, text: s.name })), onChange: (v) => { t.stage = v; show(); } });
        show(); t.playButton(controls);
        return () => t.destroy();
      },
    },
    {
      title: '工業廢水：重金屬要沉澱回收',
      html: `
        <p>電鍍、金屬加工、電子業的廢水可能含 Cu²⁺、Cd²⁺、Hg²⁺、Cr 等<b>重金屬</b>。重金屬會在生物體內累積：日本的<b>水俁病</b>（汞）、<b>痛痛病</b>（鎘）；臺灣也曾發生農田被含鎘廢水汙染、生產「鎘米」的事件（CMe-Vc-4）。</p>
        <p>常用處理：加鹼使重金屬離子形成難溶的<b>氫氧化物沉澱</b>，再分離出汙泥；處理後的水可回收再利用，金屬也可回收。</p>
        <div class="formula">Cu²⁺ + 2OH⁻ → Cu(OH)₂↓（藍色沉澱）</div>`,
      try: '100 m³ 含銅 50 mg/L 的廢水：約有 79 mol 的 Cu²⁺，需要約 6.3 kg 的 NaOH。',
      build: plotStep({
        x: { min: 0, max: 200, label: '廢水中 Cu²⁺ 濃度（mg/L）' },
        y: { min: 0, max: 30, label: '需要的 NaOH（kg）' },
        params: [
          { key: 'c', label: 'Cu²⁺ 濃度', min: 5, max: 200, step: 5, value: 50, format: (v) => `${v} mg/L` },
          { key: 'V', label: '廢水體積', min: 10, max: 200, step: 10, value: 100, format: (v) => `${v} m³` },
        ],
        draw(g, p) { g.curve((c) => copperTreat(p.V, c).NaOH, { label: `${p.V} m³`, labelAt: 180 }); g.point(p.c, copperTreat(p.V, p.c).NaOH, { label: `${copperTreat(p.V, p.c).NaOH.toFixed(1)} kg` }); },
        readout: (p) => { const r = copperTreat(p.V, p.c); return meter('需要的 NaOH（理論量）', `${r.NaOH.toFixed(2)} kg`) + eq(`Cu²⁺ ${r.nCu.toFixed(1)} mol → OH⁻ ${(2 * r.nCu).toFixed(1)} mol；生成 Cu(OH)₂ ${r.sludge.toFixed(2)} kg`) + eq('1 m³ = 1000 L；mg/L × L = mg'); },
      }),
    },
    {
      title: '藥品、先進科技與化學史',
      html: `
        <p><b>常見藥品</b>（CMc-Vc-2）：阿斯匹靈（乙醯水楊酸，解熱鎮痛）；抗生素（如弗萊明發現的盤尼西林，對抗細菌，對病毒無效）；<b>抗酸劑</b>（碳酸氫鈉、氫氧化鎂、氫氧化鋁）中和過多的胃酸。藥品要依醫囑使用。</p>
        <p><b>先進科技</b>（CMc-Vc-3）：高純度的矽做成半導體晶片；鋰離子電池；奈米材料（石墨烯、奈米碳管）；液晶與 OLED 顯示器。</p>
        <p><b>化學史</b>（CMb-Vc-1、2）：拉瓦節（質量守恆）、道耳頓（原子說）、門得列夫（週期表）、<b>居禮夫人</b>（發現釙、鐳，兩度獲諾貝爾獎）、<b>李遠哲</b>（交叉分子束，1986 年諾貝爾化學獎）。未來的方向之一是<b>綠色化學</b>：從源頭減少有害物質與廢棄物。</p>
        <p><b>製程的兩面</b>（CMa-Vc-1）：哈伯的合成氨製造了大量肥料、養活更多人口，但同樣的技術也用於製造炸藥；化學製程帶來經濟發展，也可能汙染環境。</p>`,
      try: '比較同樣 0.5 g 的三種抗酸劑：氫氧化鋁每個能中和 3 個 H⁺，中和的胃酸最多。',
      build: plotStep({
        x: { min: 0, max: 1, label: '抗酸劑質量（g）' },
        y: { min: 0, max: 40, label: '可中和的 H⁺（mmol）' },
        params: [{ key: 'g', label: '一錠的質量', min: 0.1, max: 1, step: 0.05, value: 0.5, format: (v) => `${v.toFixed(2)} g` }],
        choices: [{ key: 'k', label: '成分', value: 'Al(OH)3', options: Object.entries(ANTACID).map(([k, a]) => ({ value: k, text: a.name.split('（')[0] })) }],
        draw(g, p) {
          for (const k of Object.keys(ANTACID)) g.curve((m) => neutralizes(k, m) * 1000, { color: k === p.k ? g.c.vPos : g.c.muted, width: k === p.k ? 2.6 : 1.4, label: ANTACID[k].name.split('（')[0], labelAt: 0.95 });
          g.point(p.g, neutralizes(p.k, p.g) * 1000);
        },
        readout: (p) => { const n = neutralizes(p.k, p.g) * 1000; return meter('可中和的 H⁺', `${n.toFixed(1)} mmol`) + eq(ANTACID[p.k].rx) + eq(`相當於 0.10 M 鹽酸 ${(n / 0.1).toFixed(0)} mL（示範濃度）`); },
      }),
    },
  ],
  keyPoints: [
    '淨水流程：混凝（明礬、多元氯化鋁）→ 沉澱 → 過濾 → 消毒（加氯，HClO 殺菌）；不會除去溶解的離子。',
    '重金屬廢水（汞、鎘、銅…）會在生物體累積；可加鹼生成氫氧化物沉澱後回收。',
    '抗酸劑（NaHCO₃、Mg(OH)₂、Al(OH)₃）中和胃酸；抗生素對病毒無效。',
    '先進科技：半導體矽、鋰離子電池、奈米材料、OLED。',
    '化學史人物與貢獻；化學製程對社會、經濟、環境有正反兩面的影響。',
  ],
  exam: {
    tests: [
      '淨水流程各步驟的目的與使用的物質。',
      '重金屬汙染的例子與處理方法；沉澱反應的計量。',
      '抗酸劑的中和反應與計量；生活中常見藥品的作用。',
    ],
    traps: [
      '明礬是混凝劑，不是消毒劑；消毒用氯或臭氧。',
      '一般淨水流程不會使硬水變軟。',
      'Mg(OH)₂ 一個化學式能中和 2 個 H⁺，Al(OH)₃ 能中和 3 個。',
    ],
    scope: 'CMc-Vc-1～3、CMe-Vc-4、CMa-Vc-1、CMb-Vc-1～2。淨水動畫為示意，計量題用整數原子量（Cu 63.5）。',
  },
  quiz: [
    { type: 'choice', q: '淨水廠加入明礬的主要目的是？', options: ['使細小顆粒凝聚成膠羽', '殺死細菌', '軟化硬水', '調整 pH 為 7'], answer: 0, explain: '明礬是混凝劑。' },
    { type: 'number', q: '1.0 g 的氫氧化鎂（Mg(OH)₂，58.3 g/mol）最多可中和多少 mmol 的 H⁺？', answer: neutralizes('Mg(OH)2', 1) * 1000, unit: 'mmol', explain: '1.0 ÷ 58.3 = 17.2 mmol，× 2 = 34.3 mmol。' },
    { type: 'choice', q: '下列哪一個公害事件與「鎘」有關？', options: ['痛痛病', '水俁病', '臭氧層破洞', '酸雨'], answer: 0, explain: '痛痛病：鎘；水俁病：汞。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '含銅廢水',
        stem: '<p>某電鍍廠有 20 m³ 的廢水，其中 Cu²⁺ 的濃度為 127 mg/L。工廠加入氫氧化鈉使銅離子完全沉澱為 Cu(OH)₂。（Cu = 63.5、Na = 23、O = 16、H = 1）</p>',
        items: [
          { type: 'number', q: '廢水中 Cu²⁺ 共有多少莫耳？', answer: copperTreat(20, 127).nCu, unit: 'mol', explain: '20 m³ = 2.0×10⁴ L；127 mg/L × 2.0×10⁴ L = 2540 g → 2540 ÷ 63.5 = 40 mol。' },
          { type: 'number', q: '理論上至少需要多少公斤的 NaOH？', answer: copperTreat(20, 127).NaOH, unit: 'kg', explain: '需 OH⁻ 80 mol × 40 g/mol = 3200 g = 3.2 kg。' },
          { type: 'single', q: '生成的 Cu(OH)₂ 沉澱是什麼顏色？', options: ['白色', '黃色', '黑色', '藍色', '紅褐色'], answer: 3, explain: '氫氧化銅是藍色沉澱。' },
        ],
      },
      {
        type: 'multi', q: '關於自來水的淨水流程，下列敘述哪些正確？',
        options: ['明礬可作為混凝劑', '加氯消毒時生成的次氯酸可以殺菌', '活性碳可以吸附異味與色素', '經過淨水流程後，水中不含任何離子', '過濾可以除去水中溶解的 Ca²⁺'],
        answer: [0, 1, 2], explain: '淨水流程不除去溶解的離子（D、E 錯）。',
      },
      {
        type: 'single', q: '感冒多半由病毒引起。關於抗生素，下列何者正確？',
        options: ['抗生素是由居禮夫人發現的', '抗生素可以殺死所有病毒', '抗生素就是抗酸劑', '抗生素越多吃越好', '抗生素對病毒無效，不應自行服用'], answer: 4,
        explain: '抗生素對抗細菌；盤尼西林由弗萊明發現。',
      },
      {
        type: 'single', q: '下列哪一位科學家因「交叉分子束」研究獲得 1986 年諾貝爾化學獎？',
        options: ['居禮夫人', '哈伯', '門得列夫', '李遠哲', '拉瓦節'], answer: 3,
        explain: '李遠哲以交叉分子束研究化學反應的動態過程。',
      },
      {
        type: 'multi', q: '關於化學與先進科技、社會，下列敘述哪些正確？',
        options: ['半導體晶片需要高純度的矽', '哈伯的合成氨對農業生產有重大影響', '綠色化學主張從源頭減少有害物質', '奈米材料只存在於理論中，尚無應用', '化學製程只會帶來好處'],
        answer: [0, 1, 2], explain: '奈米材料已廣泛應用（D 錯）；製程也可能汙染環境（E 錯）。',
      },
    ],
  },
};
