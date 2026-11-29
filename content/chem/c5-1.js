// content/chem/c5-1.js：C5-1 氧化與還原：電子的得失（課綱 CJc-Vc-1）
import { panel, choice, readout, meter, eq, plotStep, Anim } from '../kit.js';
import { molarMass } from '../../sim/chem.js';

/** Zn + Cu²⁺ → Zn²⁺ + Cu：加入 gZn 克鋅到含 nCu 莫耳 Cu²⁺ 的溶液中。 */
export function znCu(gZn, nCu) {
  const nZn = gZn / molarMass('Zn'), ext = Math.min(nZn, nCu);
  return { reacted: ext, cuLeft: nCu - ext, znLeft: nZn - ext, cuMass: ext * molarMass('Cu') };
}

const REDOX = {
  zncu: { eq: 'Zn + Cu²⁺ → Zn²⁺ + Cu', ox: 'Zn（失去 2 個電子 → Zn²⁺）', red: 'Cu²⁺（得到 2 個電子 → Cu）', o: ['Zn', 'Zn²⁺'], r: ['Cu²⁺', 'Cu'], n: 2 },
  mgo: { eq: '2Mg + O₂ → 2MgO', ox: 'Mg（失去 2 個電子 → Mg²⁺）', red: 'O₂（每個 O 得到 2 個電子 → O²⁻）', o: ['Mg', 'Mg²⁺'], r: ['O', 'O²⁻'], n: 2 },
  nacl: { eq: '2Na + Cl₂ → 2NaCl', ox: 'Na（失去 1 個電子 → Na⁺）', red: 'Cl₂（每個 Cl 得到 1 個電子 → Cl⁻）', o: ['Na', 'Na⁺'], r: ['Cl', 'Cl⁻'], n: 1 },
};

class Transfer extends Anim {
  constructor(parent) { super(parent, { height: 220, label: '電子由還原劑轉移到氧化劑' }); this.k = 'zncu'; }
  render(ctx, W, H) {
    const c = this.c, R = REDOX[this.k], ph = (this.t % 2.5) / 2.5, xa = W * 0.25, xb = W * 0.75, y = H / 2;
    const ball = (x, label, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.fill(); this.text(label, x, y + 5, { size: 15, weight: 700, align: 'center', color: '#222' }); };
    // 電子跑完（ph > 0.85）之後，兩邊換成反應後的樣子：還原劑變成正離子，氧化劑的電荷變得更負
    const done = ph > 0.85 ? 1 : 0;
    ball(xa, R.o[done], '#7aa6d8');
    ball(xb, R.r[done], '#8cc58c');
    for (let k = 0; k < R.n; k++) { const x = xa + 34 + (xb - xa - 68) * Math.min(1, ph / 0.8), yy = y - 8 + k * 16; ctx.fillStyle = c.vNeg; ctx.beginPath(); ctx.arc(x, yy, 6, 0, Math.PI * 2); ctx.fill(); this.text('e⁻', x, yy + 4, { size: 9, align: 'center', color: '#fff', weight: 700 }); }
    this.text('失去電子：氧化（它是還原劑）', xa, y + 56, { size: 12, align: 'center', weight: 700, color: c.wave });
    this.text('得到電子：還原（它是氧化劑）', xb, y + 56, { size: 12, align: 'center', weight: 700, color: c.good });
    this.text(R.eq, W / 2, 20, { size: 15, align: 'center', weight: 700, color: c.text });
  }
}

export default {
  id: 'C5-1',
  title: '氧化與還原：電子的得失',
  minutes: 10,
  codes: ['CJc-Vc-1'],
  summary: '失去電子叫氧化、得到電子叫還原；兩者一定同時發生',
  bridge: {
    known: '國中：氧化是和氧結合、還原是失去氧（例如燃燒、煉鐵）',
    added: '廣義定義：失去電子＝氧化、得到電子＝還原；沒有氧參與的反應也可以是氧化還原；金屬置換反應的定量',
  },
  steps: [
    {
      title: '鋅放進硫酸銅溶液：藍色為什麼變淡',
      html: `
        <p>把鋅片放進藍色的硫酸銅溶液：鋅片表面長出紅褐色的銅，溶液的藍色（Cu²⁺ 的顏色）漸漸變淡。</p>
        <div class="formula">Zn + Cu²⁺ → Zn²⁺ + Cu</div>
        <ul>
          <li>鋅原子<b>失去</b> 2 個電子變成 Zn²⁺（溶入水中）→ 鋅被<b>氧化</b>。</li>
          <li>Cu²⁺ <b>得到</b> 2 個電子變成銅原子（析出）→ Cu²⁺ 被<b>還原</b>。</li>
        </ul>
        <p>每 1 mol 鋅反應，就析出 1 mol 銅、消耗 1 mol Cu²⁺。</p>
        <p class="note">溶液顏色的深淺依剩下的 Cu²⁺ 莫耳數畫出。</p>`,
      try: '溶液中有 0.1 mol Cu²⁺。把加入的鋅從 0 加到 10 g：約加到 6.5 g 時 Cu²⁺ 用完、溶液變無色，再多的鋅就剩下來。',
      build: plotStep({
        x: { min: 0, max: 10, label: '加入的鋅（g）' },
        y: { min: 0, max: 0.12, label: '莫耳數（mol）' },
        params: [{ key: 'g', label: '加入的鋅', min: 0, max: 10, step: 0.1, value: 3.3, format: (v) => `${v.toFixed(1)} g` }],
        draw(gr, p) {
          gr.curve((g) => znCu(g, 0.1).cuLeft, { color: gr.c.wave, label: '剩下的 Cu²⁺', labelAt: 1.5 });
          gr.curve((g) => znCu(g, 0.1).reacted, { color: gr.c.vPos, label: '析出的 Cu', labelAt: 8 });
          const left = znCu(p.g, 0.1).cuLeft / 0.1;
          gr.ctx.fillStyle = `rgba(40, 110, 220, ${0.1 + 0.6 * left})`; gr.ctx.fillRect(gr.W - 90, 30, 60, 80); gr.ctx.strokeStyle = gr.c.text2; gr.ctx.strokeRect(gr.W - 90, 30, 60, 80);
          gr.text('溶液顏色', gr.W - 60, 124, { size: 11, align: 'center', color: gr.c.muted });
          gr.vline(p.g);
        },
        readout: (p) => { const r = znCu(p.g, 0.1); return meter('析出的銅', `${r.cuMass.toFixed(2)} g`) + eq(`鋅 ${(p.g / molarMass('Zn')).toFixed(3)} mol；剩 Cu²⁺ ${r.cuLeft.toFixed(3)} mol、剩鋅 ${r.znLeft.toFixed(3)} mol`); },
      }),
    },
    {
      title: '廣義的定義：看電子，不只看氧',
      html: `
        <p>國中說「和氧結合是氧化」。高中用更廣的定義（CJc-Vc-1）：</p>
        <div class="formula">失去電子 → 氧化反應　　得到電子 → 還原反應</div>
        <ul>
          <li>鎂在空氣中燃燒：Mg 失去電子成為 Mg²⁺（被氧化），O 得到電子（被還原）。</li>
          <li>鈉在氯氣中燃燒：完全沒有氧，但 Na 失去電子、Cl 得到電子，一樣是氧化還原。</li>
        </ul>
        <p>電子不會憑空出現或消失：有物質失去電子，就一定有物質得到電子——<b>氧化與還原必同時發生</b>，而且失去的電子數 = 得到的電子數。</p>`,
      try: '切換三個反應：看電子從誰跑到誰。哪一個被氧化、哪一個被還原？',
      build(stage) {
        const { visual, controls } = panel(stage);
        const tr = new Transfer(visual);
        const out = readout(controls);
        const show = () => { const R = REDOX[tr.k]; out.set(meter('被氧化（失電子）', R.ox) + meter('被還原（得電子）', R.red)); tr.refresh(); };
        choice(controls, { label: '反應', value: 'zncu', options: [{ value: 'zncu', text: '鋅＋銅離子' }, { value: 'mgo', text: '鎂燃燒' }, { value: 'nacl', text: '鈉＋氯' }], onChange: (v) => { tr.k = v; show(); } });
        show();
        tr.playButton(controls);
        return () => tr.destroy();
      },
    },
  ],
  keyPoints: [
    '廣義的氧化還原：失去電子為氧化、得到電子為還原。',
    '氧化與還原必同時發生，失去與得到的電子數相等。',
    '沒有氧參與的反應（如 Na + Cl₂）也可以是氧化還原反應。',
    '金屬置換：Zn + Cu²⁺ → Zn²⁺ + Cu，鋅被氧化、銅離子被還原，藍色變淡。',
  ],
  exam: {
    tests: [
      '判斷反應中哪個物質被氧化、哪個被還原（看電子得失或電荷變化）。',
      '金屬置換反應的現象（顏色、析出物）與計量。',
    ],
    traps: [
      '「被氧化」的物質是失去電子的那一個（電荷變得更正）。',
      '氧化與還原不會單獨發生。',
      'Zn + CuSO₄ 中，SO₄²⁻ 沒有參與反應（旁觀離子）。',
    ],
    scope: 'CJc-Vc-1：氧化還原的廣義定義。氧化數的系統計算屬選修；這裡只用離子電荷判斷。',
  },
  quiz: [
    { type: 'choice', q: '在 Zn + Cu²⁺ → Zn²⁺ + Cu 中，被氧化的是？', options: ['Zn', 'Cu²⁺', 'Zn²⁺', 'Cu'], answer: 0, explain: '鋅失去電子成為 Zn²⁺。' },
    { type: 'number', q: '6.54 g 的鋅（65.4 g/mol）與足量的硫酸銅溶液完全反應，可析出多少公克的銅？（Cu = 63.5）', answer: (6.54 / 65.4) * 63.5, unit: 'g', explain: '0.1 mol Zn → 0.1 mol Cu → 6.35 g。' },
    { type: 'choice', q: '2Na + Cl₂ → 2NaCl 是否為氧化還原反應？', options: ['是，鈉失去電子、氯得到電子', '不是，因為沒有氧', '不是，因為沒有電子轉移', '只是物理變化'], answer: 0, explain: '依廣義定義，有電子轉移就是氧化還原。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於氧化還原反應，下列敘述哪些正確？',
        options: ['失去電子的反應稱為氧化反應', '氧化與還原一定同時發生', '沒有氧參與的反應不可能是氧化還原', '反應中失去的電子總數等於得到的電子總數', '得到電子的物質被氧化'],
        answer: [0, 1, 3], explain: '沒有氧也可以（C 錯）；得到電子是被還原（E 錯）。',
      },
      {
        type: 'group', title: '鋅與硫酸銅',
        stem: '<p>將一片鋅放入 100 mL、0.20 M 的硫酸銅溶液中，充分反應後鋅片仍有剩餘。（Zn = 65.4、Cu = 63.5）</p>',
        items: [
          { type: 'number', q: '溶液中的 Cu²⁺ 共有多少莫耳？', answer: 0.2 * 0.1, unit: 'mol', explain: '0.20 M × 0.100 L = 0.020 mol。' },
          { type: 'number', q: '最多析出多少公克的銅？', answer: 0.02 * 63.5, unit: 'g', explain: '0.020 mol × 63.5 = 1.27 g。' },
          {
            type: 'multi', q: '反應後，下列敘述哪些正確？',
            options: ['溶液的藍色變淡或消失', '鋅片表面有紅褐色的銅析出', '溶液中出現 Zn²⁺', '硫酸根離子被還原', '鋅片的質量增加 1.27 g'],
            answer: [0, 1, 2], explain: '硫酸根是旁觀離子（D 錯）；鋅溶解 1.31 g、銅析出 1.27 g，總質量略減，不是增加 1.27 g（E 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '鎂帶在空氣中燃燒生成氧化鎂。下列何者正確？',
        options: ['沒有電子轉移', '鎂被還原，氧被氧化', '鎂和氧都被氧化', '鎂被氧化，氧被還原', '氧失去電子'],
        answer: 3, explain: 'Mg 失去電子成為 Mg²⁺；O 得到電子成為 O²⁻。',
      },
      {
        type: 'single', q: '某金屬 M 與銅離子反應：M + Cu²⁺ → M²⁺ + Cu。反應中每個 M 原子失去幾個電子？',
        options: ['4 個', '1 個', '0 個', '3 個', '2 個'],
        answer: 4, explain: 'M → M²⁺，失去 2 個電子，正好由 Cu²⁺ 得到。',
      },
    ],
  },
};
