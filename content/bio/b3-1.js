// content/bio/b3-1.js：B3-1 孟德爾的遺傳法則（課綱 BGa-Vc-1、BMb-Vc-2）
import { panel, choice, toggle, readout, meter, eq, plotStep, Anim } from '../kit.js';
import { punnett, rng } from '../../sim/bio.js';

// 孟德爾 1865 年發表的豌豆 F2 數據（教科書常引用的兩組）
export const MENDEL = [
  { trait: '種子形狀', dom: '圓形', rec: '皺皮', d: 5474, r: 1850 },
  { trait: '子葉顏色', dom: '黃色', rec: '綠色', d: 6022, r: 2001 },
];

/** 表現型比例寫成「格數」：例如一對性狀 4 格 → A 3 : a 1；兩對性狀 16 格 → AB 9 : Ab 3 : aB 3 : ab 1。 */
const fmtRatio = (obj, n) => Object.entries(obj).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round(v * n)}`).join(' : ') + `（共 ${n} 格）`;

class Square extends Anim {
  constructor(parent) { super(parent, { height: 300, label: '棋盤方格', still: true }); this.p1 = 'Aa'; this.p2 = 'Aa'; }
  render(ctx, W, H) {
    const c = this.c, P = punnett(this.p1, this.p2), nr = P.rows.length, nc = P.cols.length;
    const cell = Math.min((W - 120) / nc, (H - 70) / nr, 70), x0 = (W - cell * nc) / 2 + 20, y0 = 50;
    this.text(`♀ ${this.p1}`, x0 - 30, y0 - 26, { size: 13, weight: 700, color: c.text, align: 'right' });
    this.text(`♂ ${this.p2}`, x0 + (cell * nc) / 2, y0 - 26, { size: 13, weight: 700, color: c.text, align: 'center' });
    P.cols.forEach((g, j) => this.text(g, x0 + j * cell + cell / 2, y0 - 8, { size: 13, align: 'center', color: c.wave }));
    P.rows.forEach((g, i) => this.text(g, x0 - 10, y0 + i * cell + cell / 2 + 5, { size: 13, align: 'right', color: c.wave }));
    P.cells.forEach((row, i) => row.forEach((g, j) => {
      const recA = g.slice(0, 2) === 'aa', recB = g.length > 2 && g.slice(2, 4) === 'bb';
      ctx.fillStyle = recA && recB ? 'rgba(120, 120, 120, 0.35)' : recA ? 'rgba(80, 160, 80, 0.35)' : recB ? 'rgba(220, 170, 40, 0.35)' : 'rgba(200, 80, 160, 0.25)';
      ctx.fillRect(x0 + j * cell + 1, y0 + i * cell + 1, cell - 2, cell - 2);
      this.text(g, x0 + j * cell + cell / 2, y0 + i * cell + cell / 2 + 5, { size: nc > 2 ? 12 : 15, align: 'center', color: c.text, weight: 600 });
    }));
  }
}

export default {
  id: 'B3-1',
  title: '孟德爾的遺傳法則',
  minutes: 11,
  codes: ['BGa-Vc-1', 'BMb-Vc-2'],
  summary: '每個性狀由一對遺傳因子控制，形成配子時分離、不同對獨立分配：用棋盤方格算出 3 : 1 與 9 : 3 : 3 : 1',
  bridge: {
    known: '國中：顯性與隱性、基因型與表現型、棋盤方格（一對性狀）',
    added: '孟德爾的實驗設計與推論（BMb-Vc-2）；分離律與獨立分配律；兩對性狀的雜交；試交；用大量數據檢驗比例',
  },
  steps: [
    {
      title: '棋盤方格：配子怎麼組合',
      html: `
        <p>孟德爾用豌豆做實驗，推論出（BGa-Vc-1）：</p>
        <ul>
          <li>每個性狀由一對<b>遺傳因子</b>（等位基因）控制，一個來自父方、一個來自母方。</li>
          <li><b>分離律</b>：形成配子時，成對的等位基因彼此分離，每個配子只得到一個。</li>
          <li><b>獨立分配律</b>：不同對的等位基因（位在不同對染色體上）分離時互不影響。</li>
        </ul>
        <p>把雙親的配子分別寫在棋盤方格的上方與左側，每一格就是一種機會相等的子代。</p>
        <p class="note">顏色：粉紅＝兩個顯性表徵、綠＝第一對隱性、黃＝第二對隱性、灰＝兩對都隱性。</p>`,
      try: '先做 Aa × Aa：顯性 : 隱性 = 3 : 1。再打開「兩對性狀」做 AaBb × AaBb，數一數四種顏色：9 : 3 : 3 : 1。試試 Aa × aa（試交）。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const sq = new Square(visual);
        const out = readout(controls);
        let two = false, m = 'Aa', f = 'Aa';
        const show = () => {
          sq.p1 = two ? m + (m === 'aa' ? 'bb' : m === 'AA' ? 'BB' : 'Bb') : m; sq.p2 = two ? f + (f === 'aa' ? 'bb' : f === 'AA' ? 'BB' : 'Bb') : f;
          const P = punnett(sq.p1, sq.p2);
          out.set(meter('表現型（大寫＝顯性表徵）', fmtRatio(P.pheno, P.rows.length * P.cols.length)) + eq(`基因型 ${Object.keys(P.geno).length} 種：${Object.entries(P.geno).map(([g, v]) => `${g} ${(v * 100).toFixed(1)}%`).join('、')}`));
          sq.refresh();
        };
        const opts = [{ value: 'AA', text: 'AA' }, { value: 'Aa', text: 'Aa' }, { value: 'aa', text: 'aa' }];
        choice(controls, { label: '♀ 母方', value: 'Aa', options: opts, onChange: (v) => { m = v; show(); } });
        choice(controls, { label: '♂ 父方', value: 'Aa', options: opts, onChange: (v) => { f = v; show(); } });
        toggle(controls, { label: '兩對性狀（第二對和第一對同型：AA→AABB、Aa→AaBb、aa→aabb）', value: false, onChange: (v) => { two = v; show(); } });
        show();
        return () => sq.destroy();
      },
    },
    {
      title: '為什麼要數那麼多顆豌豆',
      html: `
        <p>3 : 1 是<b>機率</b>。只生 4 個子代，不一定剛好 3 個顯性、1 個隱性；數量越多，比例越接近 3 : 1。</p>
        <p>孟德爾成功的原因（BMb-Vc-2）：選用容易栽培、可自花授粉、性狀明顯的豌豆；先確定親代是<b>純品系</b>；一次只看一對性狀；<b>統計大量的後代</b>，用數學比例推論規律。</p>
        <p>他的 F2 數據：種子圓形 5474、皺皮 1850（2.96 : 1）；子葉黃色 6022、綠色 2001（3.01 : 1）。</p>
        <p><b>試交</b>：要知道一個顯性表徵的個體是 AA 還是 Aa，讓它和隱性的 aa 交配：子代全為顯性 → AA；顯性 : 隱性 = 1 : 1 → Aa。</p>
        <p class="note">圖中的子代是用亂數模擬 Aa × Aa（每個子代有 1/4 的機會是隱性）。</p>`,
      try: '子代數從 4 開始往上加：小樣本時比例忽高忽低，到幾千個時就很穩定地接近 3。',
      build: plotStep({
        x: { min: 0.5, max: 4, label: '子代數（以 10 的次方表示：1 → 10 個、4 → 10000 個）' },
        y: { min: 0, max: 8, label: '顯性 ÷ 隱性' },
        params: [{ key: 'n', label: '子代數', min: 4, max: 10000, log: true, value: 20, format: (v) => `${Math.round(v)} 個` }],
        toggles: [{ key: 'seed2', label: '換一組亂數', value: false }],
        draw(g, p) {
          const rand = rng(p.seed2 ? 7 : 3), pts = [];
          let d = 0, r = 0;
          for (let i = 1; i <= 10000; i++) { if (rand() < 0.25) r++; else d++; if (i >= 10 && (i < 100 || i % 10 === 0)) pts.push([Math.log10(i), r ? d / r : 8]); }
          g.hline(3, { label: '3 : 1' });
          g.polyline(pts);
          const rr = rng(p.seed2 ? 7 : 3); let dd = 0, rc = 0; for (let i = 0; i < Math.round(p.n); i++) { if (rr() < 0.25) rc++; else dd++; }
          g.point(Math.log10(p.n), rc ? Math.min(8, dd / rc) : 8, { label: `${dd} : ${rc}` });
          MENDEL.forEach((m) => g.point(Math.log10(m.d + m.r), m.d / m.r, { color: g.c.good, label: `孟德爾 ${m.trait}` }));
        },
        readout: (p) => { const rr = rng(p.seed2 ? 7 : 3); let d = 0, r = 0; for (let i = 0; i < Math.round(p.n); i++) { if (rr() < 0.25) r++; else d++; } return meter('模擬結果', `顯性 ${d}、隱性 ${r}`) + eq(r ? `比值 ${(d / r).toFixed(2)} : 1` : '隱性 0 個（樣本太小）') + eq(MENDEL.map((m) => `孟德爾 ${m.trait}：${m.d} : ${m.r} = ${(m.d / m.r).toFixed(2)} : 1`).join('<br>')); },
      }),
    },
  ],
  keyPoints: [
    '每個性狀由一對等位基因控制；一個來自父方、一個來自母方。',
    '分離律：形成配子時成對的等位基因分離；Aa × Aa → 顯性 : 隱性 = 3 : 1（基因型 1 : 2 : 1）。',
    '獨立分配律：不同對等位基因獨立分配；AaBb × AaBb → 9 : 3 : 3 : 1。',
    '試交：與隱性個體交配，判斷顯性個體是同型或異型合子。',
    '孟德爾成功：純品系、一次一對性狀、大量統計、用數學比例推論。',
  ],
  exam: {
    tests: [
      '由親代推子代的基因型、表現型比例（一對、兩對性狀）。',
      '由子代比例反推親代基因型；試交的判讀。',
      '孟德爾實驗方法的評析（科學史閱讀）。',
    ],
    traps: [
      '3 : 1 是機率，子代少時不一定剛好。',
      'Aa × Aa 的顯性子代中，Aa 占 2/3（不是 1/2）。',
      '基因型 1 : 2 : 1，表現型 3 : 1（完全顯性時）。',
      '孟德爾當時沒有「基因」「染色體」的概念，稱為遺傳因子。',
    ],
    scope: 'BGa-Vc-1、BMb-Vc-2。兩對性狀只討論位於不同對染色體上（獨立分配）的情形。',
  },
  quiz: [
    { type: 'number', q: 'Aa × Aa 的子代中，隱性表徵（aa）占幾分之幾？（以小數作答）', answer: 1 / 4, unit: '', explain: '1/4 = 0.25。' },
    { type: 'number', q: 'AaBb × AaBb（兩對獨立分配、完全顯性），子代中兩對都是隱性表徵的比例是？（以小數作答，到小數第四位）', answer: 1 / 16, tol: 0.002, unit: '', explain: '1/4 × 1/4 = 1/16 = 0.0625。' },
    { type: 'choice', q: '一株紅花（顯性）豌豆與白花豌豆試交，子代紅花 : 白花 = 1 : 1。這株紅花的基因型是？', options: ['異型合子 Rr', '同型合子 RR', 'rr', '無法判斷'], answer: 0, explain: 'Rr × rr → 1 Rr : 1 rr。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '豌豆雜交',
        stem: '<p>豌豆的種子圓形（R）對皺皮（r）為顯性，子葉黃色（Y）對綠色（y）為顯性，兩對基因位於不同對染色體上。以純品系的圓形黃色與皺皮綠色豌豆雜交得 F1，F1 自花授粉得 F2，共 1600 顆種子。</p>',
        items: [
          { type: 'single', q: 'F1 的基因型為？', options: ['RRYY', 'rryy', 'RrYy', 'RRyy', 'rrYY'], answer: 2, explain: 'RRYY × rryy → 全部 RrYy。' },
          { type: 'number', q: 'F2 中，理論上皺皮黃色的種子約有幾顆？', answer: 1600 * 3 / 16, unit: '顆', explain: '皺皮黃色 = rrY_ = 1/4 × 3/4 = 3/16 → 300 顆。' },
          { type: 'number', q: 'F2 的圓形種子中，基因型為 RR 的比例是多少？（以小數作答，到小數第二位）', answer: 1 / 3, tol: 0.02, unit: '', explain: '圓形中 RR : Rr = 1 : 2 → 1/3 ≈ 0.33。' },
        ],
      },
      {
        type: 'multi', q: '關於孟德爾的豌豆實驗，下列敘述哪些正確？',
        options: ['選用可自花授粉、性狀容易區分的豌豆', '先確認親代是純品系', '統計大量子代，用比例推論規律', '孟德爾已經知道遺傳因子位於染色體上', '孟德爾的結論是由少數幾株豌豆得出的'],
        answer: [0, 1, 2], explain: '染色體學說是 20 世紀初才提出（D 錯）；他統計了上萬株（E 錯）。',
      },
      {
        type: 'single', q: '某性狀由一對等位基因控制，兩個顯性表徵的親代交配，子代出現隱性表徵。兩個親代的基因型為？',
        options: ['都是同型合子顯性', '一個同型、一個異型', '都是隱性', '無法有隱性子代', '都是異型合子'], answer: 4,
        explain: '子代 aa 需要雙親各給一個 a，所以雙親都是 Aa。',
      },
      {
        type: 'single', q: 'Aa × aa 生下 4 個子代，下列敘述何者最正確？',
        options: ['一定 2 個顯性、2 個隱性', '每個子代是顯性表徵的機率都是 1/2', '不可能 4 個都是顯性', '第 1 個是顯性，第 2 個一定是隱性', '隱性的機率是 1/4'], answer: 1,
        explain: '每個子代獨立，機率各 1/2；4 個都是顯性的機率是 1/16，並非不可能。',
      },
    ],
  },
};
