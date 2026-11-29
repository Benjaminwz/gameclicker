// content/chem/c3-1.js：C3-1 平衡化學反應式（課綱 CJa-Vc-1、CJa-Vc-2）
import { panel, slider, choice, readout, meter, eq, Anim } from '../kit.js';
import { parseFormula } from '../../sim/chem.js';

export const REACTIONS = {
  water: { name: '氫燃燒', left: ['H2', 'O2'], right: ['H2O'], ans: [2, 1, 2] },
  methane: { name: '甲烷燃燒', left: ['CH4', 'O2'], right: ['CO2', 'H2O'], ans: [1, 2, 1, 2] },
  rust: { name: '鐵生鏽（簡化）', left: ['Fe', 'O2'], right: ['Fe2O3'], ans: [4, 3, 2] },
  photo: { name: '光合作用（總反應）', left: ['CO2', 'H2O'], right: ['C6H12O6', 'O2'], ans: [6, 6, 1, 6] },
  ammonia: { name: '哈柏法製氨', left: ['N2', 'H2'], right: ['NH3'], ans: [1, 3, 2] },
};
/** 計算一邊的各原子數。 */
export function countAtoms(formulas, coefs) {
  const out = {};
  formulas.forEach((f, i) => { for (const [k, n] of Object.entries(parseFormula(f))) out[k] = (out[k] ?? 0) + n * coefs[i]; });
  return out;
}
export const balanced = (r, coefs) => {
  const L = countAtoms(r.left, coefs.slice(0, r.left.length)), R = countAtoms(r.right, coefs.slice(r.left.length));
  return Object.keys({ ...L, ...R }).every((k) => (L[k] ?? 0) === (R[k] ?? 0));
};
const pretty = (f) => f.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);

class Balance extends Anim {
  constructor(parent) { super(parent, { height: 240, label: '反應式兩邊的原子數', still: true }); this.r = 'methane'; this.coefs = [1, 1, 1, 1]; }
  render(ctx, W, H) {
    const c = this.c, r = REACTIONS[this.r], n = r.left.length;
    const L = countAtoms(r.left, this.coefs.slice(0, n)), R = countAtoms(r.right, this.coefs.slice(n, n + r.right.length));
    const atoms = Object.keys({ ...L, ...R }), bw = (W - 80) / atoms.length, max = Math.max(1, ...Object.values(L), ...Object.values(R));
    atoms.forEach((a, i) => {
      const x = 50 + i * bw, l = L[a] ?? 0, rr = R[a] ?? 0, h = (H - 90) / max;
      ctx.fillStyle = c.wave; ctx.fillRect(x, H - 40 - l * h, bw * 0.35, l * h);
      ctx.fillStyle = c.wave2; ctx.fillRect(x + bw * 0.4, H - 40 - rr * h, bw * 0.35, rr * h);
      this.text(`${a}：${l} | ${rr}`, x + bw * 0.37, H - 22, { size: 13, weight: 700, align: 'center', color: l === rr ? c.good : c.bad });
    });
    const eqStr = r.left.map((f, i) => `${this.coefs[i] === 1 ? '' : this.coefs[i]}${pretty(f)}`).join(' + ') + ' → ' + r.right.map((f, i) => `${this.coefs[n + i] === 1 ? '' : this.coefs[n + i]}${pretty(f)}`).join(' + ');
    this.text(eqStr, W / 2, 22, { size: 16, weight: 700, align: 'center', color: balanced(r, this.coefs) ? c.good : c.text });
    this.text('藍＝反應物的原子數　橘＝生成物的原子數', W / 2, 42, { size: 11, align: 'center', color: c.muted });
  }
}

export default {
  id: 'C3-1',
  title: '平衡化學反應式',
  minutes: 9,
  codes: ['CJa-Vc-1', 'CJa-Vc-2'],
  summary: '化學反應只是原子重新排列：反應式兩邊每一種原子的個數都要相等',
  bridge: {
    known: '國中：化學反應式、質量守恆、係數',
    added: '用「原子個數不變」系統地平衡反應式；係數代表的粒子數比（下一課接到莫耳）',
  },
  steps: [
    {
      title: '原子不生不滅：兩邊數目要相等',
      html: `
        <p>化學反應只是原子的<b>重新排列組合</b>，個數不變（CJa-Vc-2）。所以平衡反應式，就是調整每個化學式前面的<b>係數</b>，讓兩邊每一種原子的數目都相等（化學式本身不能改）。</p>
        <p>技巧：先平衡只出現在一種反應物、一種生成物中的原子（例如甲烷燃燒先平衡 C，再 H，最後 O）。</p>
        <p class="note">長條圖是程式依係數與化學式即時數出來的原子個數。</p>`,
      try: '甲烷燃燒：先把 H₂O 的係數調成 2（平衡 H），再把 O₂ 調成 2（平衡 O）。全部變綠就完成了。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const b = new Balance(visual);
        const sliders = [];
        const out = readout(controls);
        const show = () => { const r = REACTIONS[b.r]; out.set(meter(r.name, balanced(r, b.coefs) ? '✓ 已平衡' : '還沒平衡')); b.refresh(); };
        const rebuild = () => {
          sliders.forEach((s) => s.row.remove()); sliders.length = 0;
          const r = REACTIONS[b.r], fs = [...r.left, ...r.right];
          b.coefs = fs.map(() => 1);
          fs.forEach((f, i) => sliders.push(slider(controls, { label: `${pretty(f)} 的係數`, min: 1, max: 8, step: 1, value: 1, format: (v) => `${v}`, onInput: (v) => { b.coefs[i] = v; show(); } })));
          show();
        };
        choice(controls, { label: '反應', value: 'methane', options: Object.entries(REACTIONS).map(([k, r]) => ({ value: k, text: r.name })), onChange: (v) => { b.r = v; rebuild(); } });
        rebuild();
        return () => b.destroy();
      },
    },
    {
      title: '係數的意義：粒子數的比',
      html: `
        <p>平衡後的係數代表參與反應的<b>粒子數比</b>（也就是莫耳數比，C3-2）：</p>
        <div class="formula">CH₄ + 2O₂ → CO₂ + 2H₂O：1 個甲烷分子和 2 個氧分子反應，生成 1 個二氧化碳和 2 個水分子</div>
        <p>係數比不是質量比：1 g 甲烷並不需要 2 g 氧氣（要換算成莫耳，再乘以分子量）。</p>
        <p>拉瓦節用定量分析驗證了質量守恆（CJa-Vc-1）：原子數不變 → 總質量不變。</p>`,
      try: '把光合作用的反應式平衡起來（提示：答案的係數是 6、6、1、6）。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const b = new Balance(visual); b.r = 'photo'; b.coefs = [6, 6, 1, 6];
        const out = readout(controls);
        const show = () => { out.set(meter('光合作用', balanced(REACTIONS.photo, b.coefs) ? '✓ 已平衡' : '還沒平衡') + eq('6 個 CO₂ 與 6 個 H₂O 生成 1 個葡萄糖與 6 個 O₂')); b.refresh(); };
        ['CO₂', 'H₂O', 'C₆H₁₂O₆', 'O₂'].forEach((f, i) => slider(controls, { label: `${f} 的係數`, min: 1, max: 8, step: 1, value: b.coefs[i], format: (v) => `${v}`, onInput: (v) => { b.coefs[i] = v; show(); } }));
        show();
        return () => b.destroy();
      },
    },
  ],
  keyPoints: [
    '化學反應只是原子的重新排列，原子個數不變 → 質量守恆。',
    '平衡反應式：調整係數使兩邊每種原子數相等；不能改化學式。',
    '係數比 = 粒子數比 = 莫耳數比，不是質量比。',
    '拉瓦節以定量分析驗證質量守恆定律。',
  ],
  exam: {
    tests: [
      '平衡反應式、求係數或係數和。',
      '由反應式判斷粒子數比、反應物與生成物的關係。',
    ],
    traps: [
      '平衡時只能改係數，不能改下標（H₂O 不能寫成 H₂O₂）。',
      '係數比是莫耳數比，不是質量比。',
      '係數通常化成最簡整數比。',
    ],
    scope: 'CJa-Vc-1、2：質量守恆與平衡反應式。',
  },
  quiz: [
    { type: 'number', q: '平衡 __Fe + __O₂ → __Fe₂O₃（最簡整數係數），係數和是多少？', answer: REACTIONS.rust.ans.reduce((a, b) => a + b, 0), unit: '', explain: '4Fe + 3O₂ → 2Fe₂O₃，4 + 3 + 2 = 9。' },
    { type: 'choice', q: '甲烷燃燒 CH₄ + 2O₂ → CO₂ + 2H₂O 中，係數比代表？', options: ['分子數（莫耳數）比', '質量比', '體積一定相同', '密度比'], answer: 0, explain: '係數比是粒子數比，也就是莫耳數比。' },
    { type: 'number', q: '平衡 __N₂ + __H₂ → __NH₃，H₂ 的係數是多少？', answer: REACTIONS.ammonia.ans[1], unit: '', explain: 'N₂ + 3H₂ → 2NH₃。' },
  ],
  practice: {
    items: [
      {
        type: 'single', q: '丙烷燃燒：C₃H₈ + a O₂ → b CO₂ + c H₂O，平衡後 a、b、c 依序為？',
        options: ['3、3、4', '5、3、4', '5、4、3', '4、3、4', '6、3、8'],
        answer: 1, explain: 'C：b = 3；H：2c = 8 → c = 4；O：2a = 2×3 + 4 = 10 → a = 5。',
      },
      {
        type: 'multi', q: '關於化學反應，下列敘述哪些正確？',
        options: ['反應前後原子的種類與數目不變', '反應前後分子的總數一定不變', '密閉容器中反應前後總質量不變', '平衡反應式時可以改變化學式的下標', '反應式的係數比等於莫耳數比'],
        answer: [0, 2, 4], explain: '分子數可能改變（如 2H₂ + O₂ → 2H₂O，3 個變 2 個）（B 錯）；不能改下標（D 錯）。',
      },
      {
        type: 'group', title: '平衡練習',
        stem: '<p>平衡下列反應式（最簡整數係數）：甲：__Al + __O₂ → __Al₂O₃；乙：__C₂H₆ + __O₂ → __CO₂ + __H₂O。</p>',
        items: [
          { type: 'number', q: '甲式的係數和為多少？', answer: 4 + 3 + 2, unit: '', explain: '4Al + 3O₂ → 2Al₂O₃。' },
          { type: 'number', q: '乙式中 O₂ 的係數為多少？', answer: 7, unit: '', explain: '2C₂H₆ + 7O₂ → 4CO₂ + 6H₂O。' },
        ],
      },
      {
        type: 'single', q: '2H₂ + O₂ → 2H₂O。下列敘述何者正確？',
        options: ['2 個氫分子與 1 個氧分子反應生成 2 個水分子', '2 g 氫與 1 g 氧反應生成 2 g 水', '反應後原子總數減少', '反應前後分子總數不變', '氧原子在反應中消失'],
        answer: 0, explain: '係數代表粒子數比。質量比是 4 : 32 : 36（B 錯）。',
      },
    ],
  },
};
