// content/chem/c2-1.js：C2-1 離子鍵、共價鍵與金屬鍵（課綱 CCb-Vc-1、CAb-Vc-3）
import { panel, slider, readout, meter, eq, Anim } from '../kit.js';
import { ELEMENTS, valence } from '../../sim/chem.js';

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** 主族元素常見的離子電荷（金屬失去價電子、非金屬得到 8 − 價電子）。 */
export const ionCharge = (e) => (e.kind === 'metal' ? valence(e) : e.sym === 'H' ? -1 : -(8 - valence(e))); // 氫只差 1 個就像氦（2 個）
/** 兩元素結合的鍵與化學式（只處理典型情況）。 */
export function bond(a, b) {
  if (a.kind === 'noble' || b.kind === 'noble') return { type: 'none', formula: '—' };
  if (a.kind === 'metal' && b.kind === 'metal') return { type: 'metallic', formula: a.Z === b.Z ? a.sym : `${a.sym}–${b.sym} 合金` };
  if (a.kind === 'metal' || b.kind === 'metal') {
    const [m, n] = a.kind === 'metal' ? [a, b] : [b, a];
    const cp = ionCharge(m), cn = -ionCharge(n), l = (cp * cn) / gcd(cp, cn);
    const sub = (k) => (k === 1 ? '' : String(k).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]));
    return { type: 'ionic', formula: `${m.sym}${sub(l / cp)}${n.sym}${sub(l / cn)}`, cation: `${m.sym}${cp === 1 ? '' : cp}⁺`, anion: `${n.sym}${cn === 1 ? '' : cn}⁻` };
  }
  return { type: 'covalent', formula: a.Z === b.Z ? `${a.sym}₂（或更多原子）` : `${a.sym} 與 ${b.sym} 共用電子` };
}
const NAME = { ionic: '離子鍵', covalent: '共價鍵', metallic: '金屬鍵', none: '不易形成化合物（鈍氣）' };

class BondView extends Anim {
  constructor(parent) { super(parent, { height: 260, label: '兩個原子之間的鍵' }); this.a = 11; this.b = 17; }
  render(ctx, W, H) {
    const c = this.c, A = ELEMENTS[this.a - 1], B = ELEMENTS[this.b - 1], r = bond(A, B), cy = H / 2;
    const ph = (Math.sin(this.t * 1.5) + 1) / 2; // 0..1：電子移動的進度
    const atom = (x, e, n, label) => {
      ctx.strokeStyle = c.border; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, cy, 44, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = e.kind === 'metal' ? '#7aa6d8' : e.kind === 'noble' ? '#e6b866' : '#8cc58c';
      ctx.beginPath(); ctx.arc(x, cy, 16, 0, Math.PI * 2); ctx.fill();
      this.text(e.sym, x, cy + 5, { size: 14, weight: 700, align: 'center', color: '#222' });
      for (let k = 0; k < n; k++) { const a = (2 * Math.PI * k) / Math.max(n, 1) - Math.PI / 2; ctx.fillStyle = c.vNeg; ctx.beginPath(); ctx.arc(x + 44 * Math.cos(a), cy + 44 * Math.sin(a), 4, 0, Math.PI * 2); ctx.fill(); }
      if (label) this.text(label, x, cy + 70, { size: 13, weight: 700, align: 'center', color: c.text });
    };
    const xa = W * 0.3, xb = W * 0.7;
    if (r.type === 'ionic') {
      const [m, n] = A.kind === 'metal' ? [A, B] : [B, A], give = valence(m);
      atom(xa, m, Math.round(give * (1 - ph)), ph > 0.9 ? r.cation : '');
      atom(xb, n, valence(n) + Math.round(give * ph * (ionCharge(n) === -1 ? 1 / give : 1) * Math.min(1, (8 - valence(n)) / give)), ph > 0.9 ? r.anion : '');
      for (let k = 0; k < give; k++) { const x = xa + 44 + (xb - xa - 88) * ph, y = cy - 10 + k * 10; ctx.fillStyle = c.vPos; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); }
      this.text('金屬原子把價電子「給」非金屬原子 → 陽離子與陰離子靠靜電力吸引', W / 2, 18, { size: 12, align: 'center', color: c.text2 });
    } else if (r.type === 'covalent') {
      atom(W * 0.38, A, valence(A)); atom(W * 0.62, B, valence(B));
      ctx.fillStyle = c.vPos; ctx.globalAlpha = 0.25 + 0.2 * ph; ctx.beginPath(); ctx.ellipse(W / 2, cy, 26, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      this.text('非金屬原子「共用」電子對', W / 2, 18, { size: 12, align: 'center', color: c.text2 });
    } else if (r.type === 'metallic') {
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const x = W * 0.2 + i * W * 0.15, y = cy - 50 + j * 50; ctx.fillStyle = '#7aa6d8'; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill(); this.text('+', x, y + 5, { size: 13, align: 'center', weight: 700, color: '#222' }); }
      for (let k = 0; k < 18; k++) { const x = W * 0.15 + ((k * 53 + this.t * 60) % (W * 0.7)), y = cy - 60 + ((k * 37) % 120); ctx.fillStyle = c.vNeg; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill(); }
      this.text('金屬陽離子浸在可自由移動的「電子海」中', W / 2, 18, { size: 12, align: 'center', color: c.text2 });
    } else { atom(xa, A, valence(A)); atom(xb, B, valence(B)); }
    this.text(`${NAME[r.type]}：${r.formula}`, W / 2, H - 10, { size: 14, weight: 700, align: 'center', color: c.text });
  }
}

export default {
  id: 'C2-1',
  title: '離子鍵、共價鍵與金屬鍵',
  minutes: 10,
  codes: ['CCb-Vc-1', 'CAb-Vc-3'],
  summary: '金屬給電子、非金屬收電子形成離子鍵；非金屬之間共用電子形成共價鍵；金屬原子靠電子海結合',
  bridge: {
    known: '國中：離子、離子化合物、分子；原子的價電子（C1-2）',
    added: '三種化學鍵的形成方式；由價電子推出離子電荷與化學式；離子化合物與分子化合物的區分',
  },
  steps: [
    {
      title: '三種化學鍵',
      html: `
        <p>原子之間會以不同方式形成化學鍵（CCb-Vc-1），大致由兩個原子是金屬還是非金屬決定：</p>
        <ul>
          <li><b>離子鍵</b>（金屬＋非金屬）：金屬失去價電子成為陽離子，非金屬得到電子成為陰離子，正負離子以靜電力吸引。例：NaCl、MgO。</li>
          <li><b>共價鍵</b>（非金屬＋非金屬）：原子共用電子對。例：H₂、H₂O、CO₂。</li>
          <li><b>金屬鍵</b>（金屬）：金屬原子放出價電子形成「電子海」，陽離子浸在其中。</li>
        </ul>
        <p>化合物可分為<b>離子化合物</b>與<b>分子化合物</b>（CAb-Vc-3）。</p>`,
      try: '左邊選鈉（11）、右邊選氯（17）：鈉給 1 個電子 → NaCl。換成鎂（12）＋氯：MgCl₂。換成碳（6）＋氧（8）：共價鍵。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const bv = new BondView(visual);
        const out = readout(controls);
        const show = () => { const A = ELEMENTS[bv.a - 1], B = ELEMENTS[bv.b - 1], r = bond(A, B); out.set(meter(`${A.name} ＋ ${B.name}`, NAME[r.type]) + eq(r.type === 'ionic' ? `${r.cation} 與 ${r.anion} → 電荷總和為零：${r.formula}` : `價電子：${A.sym} ${valence(A)} 個、${B.sym} ${valence(B)} 個`)); bv.refresh(); };
        slider(controls, { label: '原子甲（原子序）', min: 1, max: 20, step: 1, value: 11, format: (v) => `${ELEMENTS[v - 1].name} ${ELEMENTS[v - 1].sym}`, onInput: (v) => { bv.a = v; show(); } });
        slider(controls, { label: '原子乙（原子序）', min: 1, max: 20, step: 1, value: 17, format: (v) => `${ELEMENTS[v - 1].name} ${ELEMENTS[v - 1].sym}`, onInput: (v) => { bv.b = v; show(); } });
        show();
        bv.playButton(controls);
        return () => bv.destroy();
      },
    },
    {
      title: '由價電子推出化學式',
      html: `
        <p>主族元素傾向得失電子，使最外層變成和鈍氣一樣穩定（8 個，氫和鋰附近是 2 個）：</p>
        <ul>
          <li>第 1、2、13 族金屬：失去 1、2、3 個電子 → +1、+2、+3。</li>
          <li>第 15、16、17 族非金屬：得到 3、2、1 個電子 → −3、−2、−1。</li>
        </ul>
        <div class="formula">離子化合物中正負電荷總和為零：Al³⁺ 與 O²⁻ → Al₂O₃（2 × 3 = 3 × 2）</div>
        <p>共價分子則用「每個原子還差幾個電子到 8」來共用：N 差 3 → NH₃、O 差 2 → H₂O、C 差 4 → CH₄。</p>`,
      try: '試試鋁（13）＋氧（8）、鈣（20）＋氯（17）、鉀（19）＋硫（16），先自己寫化學式再看答案。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const bv = new BondView(visual); bv.a = 13; bv.b = 8;
        const out = readout(controls);
        const show = () => { const A = ELEMENTS[bv.a - 1], B = ELEMENTS[bv.b - 1], r = bond(A, B); out.set(meter('化學式', r.formula) + eq(r.type === 'ionic' ? `${r.cation}、${r.anion}` : NAME[r.type])); bv.refresh(); };
        slider(controls, { label: '金屬', min: 1, max: 20, step: 1, value: 13, format: (v) => `${ELEMENTS[v - 1].name} ${ELEMENTS[v - 1].sym}`, onInput: (v) => { bv.a = v; show(); } });
        slider(controls, { label: '非金屬', min: 1, max: 20, step: 1, value: 8, format: (v) => `${ELEMENTS[v - 1].name} ${ELEMENTS[v - 1].sym}`, onInput: (v) => { bv.b = v; show(); } });
        show();
        return () => bv.destroy();
      },
    },
  ],
  keyPoints: [
    '離子鍵：金屬失去電子成陽離子、非金屬得到電子成陰離子，靠靜電力結合。',
    '共價鍵：非金屬原子之間共用電子對（如 H₂O、CO₂、CH₄）。',
    '金屬鍵：金屬陽離子與可自由移動的電子海之間的吸引。',
    '離子化合物的正負電荷總和為零：可由價電子推出化學式（Al₂O₃、MgCl₂）。',
    '化合物可分為離子化合物與分子化合物。',
  ],
  exam: {
    tests: [
      '判斷化學鍵類型（由元素是金屬或非金屬）。',
      '由價電子或離子電荷寫出化學式。',
      '區分離子化合物與分子化合物（常配合性質，見 C2-2）。',
    ],
    traps: [
      'NaCl 不是「分子」：離子化合物沒有獨立的分子，化學式只表示離子比例。',
      '氫（第 1 族）是非金屬：HCl 是共價分子。',
      '金屬元素和非金屬元素組成的不一定都是典型的離子化合物，但學測的基本判斷以此為準。',
    ],
    scope: 'CCb-Vc-1、CAb-Vc-3：化學鍵的種類與化合物分類。電子點式、混成軌域等細節屬選修。',
  },
  quiz: [
    { type: 'choice', q: '氧化鎂（MgO）中的化學鍵屬於？', options: ['離子鍵', '共價鍵', '金屬鍵', '氫鍵'], answer: 0, explain: '金屬鎂給電子、非金屬氧收電子。' },
    { type: 'choice', q: '鋁離子為 Al³⁺、硫離子為 S²⁻，硫化鋁的化學式為？', options: ['Al₂S₃', 'AlS', 'Al₃S₂', 'AlS₃'], answer: 0, explain: '電荷總和為零：2 × (+3) + 3 × (−2) = 0。' },
    { type: 'choice', q: '下列何者是分子化合物？', options: ['二氧化碳', '氯化鈉', '氧化鈣', '氯化鎂'], answer: 0, explain: 'CO₂ 由非金屬原子以共價鍵組成；其他三者是離子化合物。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '下列哪些物質主要以離子鍵結合？',
        options: ['氯化鈉', '氧化鈣', '水', '氯化鉀', '甲烷'],
        answer: [0, 1, 3], explain: '水、甲烷由非金屬原子以共價鍵結合。',
      },
      {
        type: 'group', title: '四種元素',
        stem: '<p>甲、乙、丙、丁四種元素的原子序分別為 8、11、12、17。</p>',
        items: [
          { type: 'single', q: '乙與丁形成的化合物，化學式與鍵結為何？', options: ['NaCl，離子鍵', 'NaCl，共價鍵', 'Na₂Cl，離子鍵', 'NaCl₂，金屬鍵', 'Cl₂，共價鍵'], answer: 0, explain: '乙是鈉（Na⁺）、丁是氯（Cl⁻）。' },
          { type: 'single', q: '丙與甲形成的化合物為何？', options: ['Mg₂O', 'MgO', 'MgO₂', 'Mg₂O₃', 'Mg₃O₂'], answer: 1, explain: 'Mg²⁺ 與 O²⁻ 一比一。' },
          { type: 'single', q: '甲與甲之間最可能以哪一種方式結合？', options: ['氫鍵', '離子鍵', '金屬鍵', '不會結合', '共價鍵（O₂）'], answer: 4, explain: '兩個非金屬原子共用電子：O₂。' },
        ],
      },
      {
        type: 'single', q: '金屬有良好的導電性，以化學鍵的觀點最合理的解釋是？',
        options: ['金屬中有大量的陰離子', '金屬原子之間共用固定的電子對', '金屬中的陽離子可以自由移動', '金屬鍵中有可以自由移動的電子', '金屬原子沒有電子'],
        answer: 3, explain: '電子海中的電子可以自由移動，所以導電。',
      },
      {
        type: 'single', q: '氮（第 15 族）與氫形成的化合物，最可能的化學式是？',
        options: ['N₂H', 'NH', 'NH₂', 'NH₄', 'NH₃'],
        answer: 4, explain: '氮差 3 個電子到 8，和 3 個氫各共用一對電子 → NH₃（氨）。',
      },
    ],
  },
};
