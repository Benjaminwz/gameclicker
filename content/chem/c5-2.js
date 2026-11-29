// content/chem/c5-2.js：C5-2 氧化劑、還原劑與金屬的活性（課綱 CJc-Vc-2）
import { panel, slider, readout, meter, eq, plotStep, Anim } from '../kit.js';
import { displaces, molarMass } from '../../sim/chem.js';

const NAMES = { K: '鉀', Na: '鈉', Ca: '鈣', Mg: '鎂', Al: '鋁', Zn: '鋅', Fe: '鐵', Pb: '鉛', H: '氫', Cu: '銅', Ag: '銀', Au: '金' };
const METALS = ['Mg', 'Zn', 'Fe', 'Cu', 'Ag'];

/** 金屬放入另一種金屬離子溶液：會不會反應的矩陣。 */
class Matrix extends Anim {
  constructor(parent) { super(parent, { height: 260, label: '金屬與金屬離子溶液的反應', still: true }); this.a = 1; this.b = 3; }
  render(ctx, W, H) {
    const c = this.c, n = METALS.length, cell = Math.min((W - 120) / n, 46), x0 = 100, y0 = 40;
    METALS.forEach((m, j) => this.text(`${m}²⁺/⁺ 溶液`.replace('Ag²⁺/⁺', 'Ag⁺').replace('²⁺/⁺', '²⁺'), x0 + j * cell + cell / 2, y0 - 8, { size: 10, align: 'center', color: c.text2 }));
    METALS.forEach((A, i) => {
      this.text(`${NAMES[A]} ${A}`, x0 - 8, y0 + i * cell + cell / 2 + 4, { size: 12, align: 'right', color: c.text });
      METALS.forEach((B, j) => {
        const x = x0 + j * cell, y = y0 + i * cell, yes = displaces(A, B), sel = i === this.a && j === this.b;
        ctx.fillStyle = A === B ? c.surface2 : yes ? 'rgba(80, 180, 90, 0.55)' : 'rgba(200, 200, 200, 0.35)';
        ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
        if (sel) { ctx.strokeStyle = c.vPos; ctx.lineWidth = 3; ctx.strokeRect(x + 2, y + 2, cell - 4, cell - 4); }
        if (A !== B) this.text(yes ? '✓' : '—', x + cell / 2, y + cell / 2 + 5, { size: 14, align: 'center', color: c.text });
      });
    });
    this.text('✓ = 金屬會溶解、置換出溶液中的金屬', 12, H - 10, { size: 12, color: c.text2 });
  }
}

export default {
  id: 'C5-2',
  title: '氧化劑、還原劑與金屬的活性',
  minutes: 10,
  codes: ['CJc-Vc-2'],
  summary: '會搶電子的是氧化劑、會給電子的是還原劑；活性大的金屬能把活性小的金屬從溶液中置換出來',
  bridge: {
    known: 'C5-1：失去電子＝氧化；國中：金屬活性、煉鐵、生鏽',
    added: '氧化劑與還原劑的定義與常見例子；金屬活性順序與置換反應；生活中的氧化還原（漂白、消毒、抗氧化、煉鐵）',
  },
  steps: [
    {
      title: '金屬活性順序：誰能置換誰',
      html: `
        <p>本身容易<b>失去</b>電子、使別人被還原的物質是<b>還原劑</b>；容易<b>得到</b>電子、使別人被氧化的是<b>氧化劑</b>（CJc-Vc-2）。</p>
        <p>金屬都是還原劑，但「給電子」的能力不同——<b>金屬活性順序</b>：</p>
        <div class="formula">K > Na > Ca > Mg > Al > Zn > Fe > Pb >（H）> Cu > Ag > Au</div>
        <p>活性大的金屬放入活性小的金屬離子溶液中，會把它置換出來（例：鐵放入硫酸銅 → 析出銅）；反過來就不會反應。排在氫前面的金屬能和稀酸反應放出氫氣。</p>`,
      try: '用滑桿選一個金屬和一個溶液：鎂幾乎能置換所有其他金屬；銀什麼都置換不了。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const m = new Matrix(visual);
        const out = readout(controls);
        const show = () => { const A = METALS[m.a], B = METALS[m.b]; out.set(meter(`${NAMES[A]}放入含 ${NAMES[B]} 離子的溶液`, A === B ? '同一種金屬' : displaces(A, B) ? `會反應：${NAMES[A]}被氧化、${NAMES[B]}離子被還原` : '不會反應')); m.refresh(); };
        slider(controls, { label: '放入的金屬', min: 0, max: METALS.length - 1, step: 1, value: 1, format: (v) => NAMES[METALS[v]], onInput: (v) => { m.a = v; show(); } });
        slider(controls, { label: '溶液中的離子', min: 0, max: METALS.length - 1, step: 1, value: 3, format: (v) => `${NAMES[METALS[v]]}離子`, onInput: (v) => { m.b = v; show(); } });
        show();
        return () => m.destroy();
      },
    },
    {
      title: '生活中的氧化劑與還原劑',
      html: `
        <ul>
          <li><b>常見氧化劑</b>：氧氣、氯氣與漂白水（次氯酸鈉，消毒、漂白）、過氧化氫（雙氧水）、過錳酸鉀。</li>
          <li><b>常見還原劑</b>：活性大的金屬、碳與一氧化碳（煉鐵）、維生素 C 等抗氧化劑（自己先被氧化，保護食物）。</li>
        </ul>
        <p><b>煉鐵</b>：在高爐中，一氧化碳把氧化鐵還原成鐵：</p>
        <div class="formula">Fe₂O₃ + 3CO → 2Fe + 3CO₂（CO 是還原劑，被氧化成 CO₂）</div>
        <p>鐵生鏽則是鐵被氧氣（和水）氧化；在鐵上鍍鋅（鍍鋅鐵）可以保護鐵：鋅比鐵活潑，會先被氧化。</p>`,
      try: '用滑桿改變氧化鐵的質量，看理論上可以煉出多少鐵（以化學計量算）。',
      build: plotStep({
        x: { min: 0, max: 1000, label: 'Fe₂O₃（kg）' },
        y: { min: 0, max: 800, label: '鐵（kg）' },
        params: [{ key: 'm', label: '氧化鐵', min: 10, max: 1000, step: 10, value: 160, format: (v) => `${v} kg` }],
        draw(g, p) { const r = (2 * molarMass('Fe')) / molarMass('Fe2O3'); g.curve((m) => m * r, { label: `鐵占 ${(r * 100).toFixed(0)}%`, labelAt: 800 }); g.point(p.m, p.m * r, { label: `${(p.m * r).toFixed(0)} kg` }); },
        readout: (p) => { const n = p.m * 1000 / molarMass('Fe2O3'); return meter('理論上可得鐵', `${(2 * n * molarMass('Fe') / 1000).toFixed(1)} kg`) + eq(`Fe₂O₃ ${n.toFixed(0)} mol → Fe ${(2 * n).toFixed(0)} mol；需要 CO ${(3 * n).toFixed(0)} mol`); },
      }),
    },
  ],
  keyPoints: [
    '氧化劑：得到電子、使他物氧化，本身被還原；還原劑：失去電子、使他物還原，本身被氧化。',
    '金屬活性：K > Na > Ca > Mg > Al > Zn > Fe > Pb >（H）> Cu > Ag > Au；活性大的金屬可置換活性小的金屬離子。',
    '常見氧化劑：O₂、Cl₂、漂白水、H₂O₂、KMnO₄；常見還原劑：活潑金屬、C、CO、維生素 C。',
    '煉鐵：Fe₂O₃ + 3CO → 2Fe + 3CO₂；鍍鋅可保護鐵不生鏽。',
  ],
  exam: {
    tests: [
      '判斷金屬與金屬離子溶液是否反應、推出活性順序。',
      '指出反應中的氧化劑與還原劑。',
      '生活應用：漂白、消毒、抗氧化、煉鐵、防鏽。',
    ],
    traps: [
      '氧化劑本身被「還原」；還原劑本身被「氧化」。',
      '銅放入稀鹽酸不會產生氫氣（銅在氫的後面）。',
      '抗氧化劑（如維生素 C）是還原劑。',
    ],
    scope: 'CJc-Vc-2：氧化劑、還原劑及常見例子。電化電池屬選修。',
  },
  quiz: [
    { type: 'choice', q: '將銅片放入硝酸銀溶液中，會發生什麼事？', options: ['銅溶解、析出銀', '沒有反應', '銀溶解、析出銅', '產生氫氣'], answer: 0, explain: '銅比銀活潑：Cu + 2Ag⁺ → Cu²⁺ + 2Ag。' },
    { type: 'choice', q: '在 Fe₂O₃ + 3CO → 2Fe + 3CO₂ 中，還原劑是？', options: ['CO', 'Fe₂O₃', 'Fe', 'CO₂'], answer: 0, explain: 'CO 把氧化鐵還原，本身被氧化成 CO₂。' },
    { type: 'number', q: '理論上 160 kg 的 Fe₂O₃（160 g/mol）可煉出多少公斤的鐵？（Fe = 56）', answer: (160 / 160) * 2 * 56, unit: 'kg', explain: '1 kmol Fe₂O₃ → 2 kmol Fe → 112 kg。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '金屬活性實驗',
        stem: '<p>某生把甲、乙、丙三種金屬分別放入彼此的硝酸鹽溶液中：甲放入乙的溶液有乙析出；乙放入丙的溶液沒有變化；丙放入乙的溶液有乙析出。</p>',
        items: [
          { type: 'single', q: '三種金屬的活性大小順序為何？', options: ['丙 > 乙，甲 > 乙（甲與丙的大小無法由此判斷）', '乙 > 甲 > 丙', '乙 > 丙 > 甲', '甲 > 乙 > 丙', '三者相同'], answer: 0, explain: '甲 > 乙、丙 > 乙；甲和丙之間沒有比較。' },
          { type: 'single', q: '若要比較甲與丙的活性，應補做哪一個實驗？', options: ['甲放入稀鹽酸', '乙放入甲的溶液', '甲放入丙的溶液（或丙放入甲的溶液）', '丙放入純水', '加熱乙的溶液'], answer: 2, explain: '直接比較甲、丙兩者誰能置換誰。' },
        ],
      },
      {
        type: 'multi', q: '下列哪些物質常作為氧化劑？',
        options: ['氧氣', '漂白水（次氯酸鈉）', '過氧化氫', '維生素 C', '一氧化碳'],
        answer: [0, 1, 2], explain: '維生素 C、一氧化碳是還原劑。',
      },
      {
        type: 'single', q: '鐵製品鍍上一層鋅可以防鏽，主要原因是？',
        options: ['鋅和氧氣完全不反應', '鋅比鐵不活潑，不會反應', '鋅能把鐵鏽還原', '鋅比鐵活潑，會優先被氧化而保護鐵', '鋅會吸收空氣中的水'],
        answer: 3, explain: '鋅較易失去電子，先被氧化（犧牲自己保護鐵）。',
      },
      {
        type: 'single', q: '下列哪一種金屬放入稀鹽酸中「不會」產生氫氣？',
        options: ['鋁', '鎂', '鋅', '鐵', '銅'],
        answer: 4, explain: '銅在活性順序中排在氫之後。',
      },
    ],
  },
};
