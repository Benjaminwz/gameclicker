// content/chem/c4-3.js：C4-3 強酸弱酸、反應速率與氣體性質（課綱 CJd-Vc-4、CJe-Vc-2、CEc-Vc-1）
import { panel, slider, readout, meter, eq, plotStep, Anim } from '../kit.js';
import { pH, weakAcidH, KA_ACETIC } from '../../sim/chem.js';

/** 同樣質量的固體切成 n×n×n 個小方塊時的總表面積（相對於一整塊）。 */
export const surfaceFactor = (n) => n;

/** 碳酸鈣和鹽酸：反應速率 ∝ 接觸面積。一塊大理石 vs 磨成粉，看產生的氣體累積。 */
class Rate extends Anim {
  constructor(parent) { super(parent, { height: 260, label: '接觸面積與反應速率' }); this.n = 4; this.reset(); }
  reset() { this.t = 0; this.gasA = 0; this.gasB = 0; this.hist = []; this.refresh(); }
  update(dt) {
    // 速率 ∝ 表面積 × 剩下的反應物：一整塊的時間常數 6 秒，切碎 n 倍面積就快 n 倍
    this.gasA += (1 / 6) * (100 - this.gasA) * dt;
    this.gasB += (this.n / 6) * (100 - this.gasB) * dt;
    this.hist.push([this.t, this.gasA, this.gasB]);
    if (this.t > 18) this.reset();
  }
  render(ctx, W, H) {
    const c = this.c, gx = 50, gy = 20, gw = W - 70, gh = H - 60;
    ctx.strokeStyle = c.text2; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
    const line = (k, col) => { ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); this.hist.forEach((h, i) => { const x = gx + (h[0] / 18) * gw, y = gy + gh - (h[k] / 100) * gh; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke(); };
    line(1, c.wave); line(2, c.vPos);
    this.text('一整塊大理石', gx + gw - 4, gy + gh - (this.gasA / 100) * gh - 6, { size: 12, align: 'right', color: c.wave, weight: 700, bg: true });
    this.text(`磨碎（表面積 ×${this.n}）`, gx + gw - 4, gy + gh - (this.gasB / 100) * gh - 6, { size: 12, align: 'right', color: c.vPos, weight: 700, bg: true });
    this.text('產生的 CO₂（%）', gx + 4, gy + 10, { size: 11, color: c.muted });
    this.text('時間 →', gx + gw, gy + gh + 16, { size: 11, align: 'right', color: c.muted });
  }
}

export default {
  id: 'C4-3',
  title: '強酸弱酸、反應速率與氣體',
  minutes: 12,
  codes: ['CJd-Vc-4', 'CJe-Vc-2', 'CEc-Vc-1'],
  summary: '強酸幾乎完全解離、弱酸只解離一點點；接觸面積越大反應越快；氣體的體積隨壓力、溫度改變',
  bridge: {
    known: '國中：鹽酸、醋酸；反應速率與顆粒大小；氣體的壓力與溫度',
    added: '解離程度與 pH：同濃度的強酸與弱酸 pH 不同；接觸面積對速率的影響；波以耳定律與查理定律的比例關係',
  },
  steps: [
    {
      title: '同樣 0.1 M，鹽酸和醋酸的 pH 差很多',
      html: `
        <p>在水中幾乎 100% 解離的酸或鹼叫<b>強酸、強鹼</b>（HCl、HNO₃、H₂SO₄、NaOH、KOH）；只解離一小部分的叫<b>弱酸、弱鹼</b>（醋酸、碳酸、氨水）（CJd-Vc-4）。</p>
        <ul>
          <li>0.1 M 鹽酸：[H⁺] ≈ 0.1 M → pH 1。</li>
          <li>0.1 M 醋酸：只有約 1.3% 解離 → [H⁺] ≈ 1.3×10⁻³ M → pH 約 2.9。</li>
        </ul>
        <p>「強、弱」講的是<b>解離程度</b>，不是濃度：很稀的鹽酸 pH 也可能比較濃的醋酸高。</p>
        <p class="note">醋酸的 [H⁺] 用解離常數 Ka ≈ 1.8×10⁻⁵ 解 x²/(C − x) = Ka 算出（計算本身不在必修，只用來畫圖）。</p>`,
      try: '把濃度從 0.1 M 降到 0.001 M：鹽酸的 pH 每降十倍就加 1；醋酸變化較小，而且解離百分比反而變大。',
      build: plotStep({
        x: { min: 1e-4, max: 1, log: true, label: '濃度（M）', fmt: (v) => String(v) },
        y: { min: 0, max: 5, label: 'pH' },
        params: [{ key: 'C', label: '濃度', min: 1e-4, max: 1, log: true, value: 0.1, format: (v) => `${v} M` }],
        draw(g, p) {
          g.curve((C) => pH(C), { color: g.c.vPos, label: '鹽酸（強酸）', labelAt: 0.003 });
          g.curve((C) => pH(weakAcidH(C, KA_ACETIC)), { color: g.c.wave, label: '醋酸（弱酸）', labelAt: 0.3 });
          g.vline(p.C);
        },
        readout: (p) => { const h = weakAcidH(p.C, KA_ACETIC); return meter('鹽酸 pH ／ 醋酸 pH', `${pH(p.C).toFixed(2)} ／ ${pH(h).toFixed(2)}`) + eq(`醋酸解離百分比 ≈ ${((h / p.C) * 100).toFixed(1)}%`); },
      }),
    },
    {
      title: '接觸面積越大，反應越快',
      html: `
        <p>反應要靠粒子互相碰撞。固體只有<b>表面</b>的粒子能和溶液接觸（CJe-Vc-2）：</p>
        <ul>
          <li>把一塊大理石（碳酸鈣）切碎或磨成粉，表面積變大 → 和鹽酸反應產生二氧化碳的速率變快。</li>
          <li>總產量由反應物的量決定，不會因為磨碎而變多；只是比較快完成。</li>
        </ul>
        <p>生活例子：麵粉粉塵遇火可能爆炸、細的木屑比木頭容易點燃、藥錠磨碎比較快溶。</p>
        <p class="note">一個邊長切成 n 份的立方體，總表面積變成 n 倍。曲線假設速率和表面積、剩餘反應物成正比（示意）。</p>`,
      try: '把切碎的倍數從 2 調到 8：紅線越陡，但最後兩條線都到同一個高度。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const r = new Rate(visual);
        slider(controls, { label: '每邊切成幾份', min: 1, max: 8, step: 1, value: 4, format: (v) => `${v}（表面積 ×${surfaceFactor(v)}）`, onInput: (v) => { r.n = v; r.reset(); } });
        r.playButton(controls);
        return () => r.destroy();
      },
    },
    {
      title: '氣體的基本性質',
      html: `
        <p>氣體分子之間距離大、可以被壓縮，會充滿整個容器（CEc-Vc-1）。定量的氣體：</p>
        <ul>
          <li><b>波以耳定律</b>：溫度固定，壓力 × 體積 = 定值（壓力加倍，體積減半）。</li>
          <li><b>查理定律</b>：壓力固定，體積和<b>克氏溫度</b>成正比（P5-2 的絕對溫度）。</li>
        </ul>
        <p>從分子的觀點：壓力來自分子撞擊器壁；體積變小，單位時間撞擊次數變多，壓力變大。</p>`,
      try: '固定溫度把壓力從 1 atm 加到 4 atm：體積變成四分之一。再把溫度從 300 K 加到 600 K：體積加倍。',
      build: plotStep({
        x: { min: 0.5, max: 5, label: '壓力（atm）' },
        y: { min: 0, max: 60, label: '體積（L）' },
        params: [
          { key: 'P', label: '壓力', min: 0.5, max: 5, step: 0.1, value: 1, format: (v) => `${v.toFixed(1)} atm` },
          { key: 'T', label: '溫度', min: 150, max: 600, step: 10, value: 300, format: (v) => `${v} K` },
        ],
        draw(g, p) {
          const V = (P, T) => (24.6 * T) / 300 / P; // 1 mol 理想氣體：300 K、1 atm 約 24.6 L
          g.curve((P) => V(P, 300), { color: g.c.muted, dash: [4, 4], label: '300 K', labelAt: 4.5 });
          g.curve((P) => V(P, p.T), { color: g.c.wave, label: `${p.T} K`, labelAt: 3.6 });
          g.point(p.P, V(p.P, p.T), { label: `${V(p.P, p.T).toFixed(1)} L` });
        },
        readout: (p) => meter('1 mol 氣體的體積', `${((24.6 * p.T) / 300 / p.P).toFixed(2)} L`) + eq(`PV = ${((24.6 * p.T) / 300).toFixed(1)} atm·L（溫度固定時不變）；V ∝ T（壓力固定時）`),
      }),
    },
  ],
  keyPoints: [
    '強酸（HCl、HNO₃、H₂SO₄）、強鹼（NaOH、KOH）幾乎完全解離；弱酸（醋酸、碳酸）、弱鹼（氨水）只部分解離。',
    '同濃度時，強酸的 [H⁺] 大、pH 小；強弱指解離程度，不是濃度。',
    '固體反應物的接觸面積越大，反應速率越快；但生成物總量不變。',
    '氣體：溫度固定時 PV 為定值（波以耳）；壓力固定時 V ∝ 克氏溫度（查理）。',
  ],
  exam: {
    tests: [
      '比較同濃度強酸、弱酸的 pH、導電度、與金屬反應的快慢。',
      '影響反應速率的因素（接觸面積）的實驗設計與數據判讀。',
      '氣體的壓力、體積、溫度關係的簡單比例計算。',
    ],
    traps: [
      '「強酸」不等於「濃酸」：很稀的強酸 pH 可能比較濃的弱酸高。',
      '磨碎只改變「速率」，不改變生成物的「總量」。',
      '查理定律要用克氏溫度：20 °C → 40 °C 體積不是加倍。',
    ],
    scope: 'CJd-Vc-4、CJe-Vc-2、CEc-Vc-1：強弱酸鹼、接觸面積與速率、氣體基本性質。弱酸的 pH 計算不在必修，只用來畫圖。',
  },
  quiz: [
    { type: 'choice', q: '同為 0.1 M 的鹽酸與醋酸，下列何者正確？', options: ['鹽酸的 pH 較小', '醋酸的 pH 較小', '兩者 pH 相同', '醋酸解離得比較完全'], answer: 0, explain: '鹽酸幾乎完全解離，[H⁺] 較大、pH 較小。' },
    { type: 'number', q: '溫度不變，一定量氣體在 1 atm 時體積 12 L，壓力增加到 3 atm 時體積為多少 L？', answer: (1 * 12) / 3, unit: 'L', explain: 'PV 不變：1 × 12 = 3 × V → V = 4 L。' },
    { type: 'choice', q: '用同質量的大理石塊與大理石粉分別和足量鹽酸反應，下列何者正確？', options: ['粉末反應較快，最終產生的 CO₂ 一樣多', '石塊反應較快', '粉末產生較多的 CO₂', '兩者速率相同'], answer: 0, explain: '粉末接觸面積大 → 速率快；總量由碳酸鈣的量決定。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '下列哪些是強酸或強鹼？',
        options: ['鹽酸', '氫氧化鈉', '醋酸', '硝酸', '氨水'],
        answer: [0, 1, 3], explain: '醋酸是弱酸、氨水是弱鹼。',
      },
      {
        type: 'group', title: '大理石與鹽酸',
        stem: '<p>某生取 10 g 碳酸鈣分別以「一整塊」與「粉末」兩種形式，各加入足量的同濃度鹽酸，記錄產生的二氧化碳體積隨時間的變化。</p>',
        items: [
          { type: 'single', q: '這個實驗的操縱變因是？', options: ['碳酸鈣的顆粒大小（接觸面積）', '鹽酸的濃度', '碳酸鈣的質量', '反應的溫度', '產生的二氧化碳體積'], answer: 0, explain: '只改變顆粒大小，其他（質量、濃度、溫度）固定。' },
          {
            type: 'multi', q: '關於實驗結果，下列推論哪些合理？',
            options: ['粉末組一開始產生氣體的速率較快', '反應結束時，兩組產生的二氧化碳總量相同', '一整塊組最後產生較多的二氧化碳', '接觸面積越大，反應速率越快', '若改用較稀的鹽酸，兩組的總產量都會減少（鹽酸仍足量）'],
            answer: [0, 1, 3], explain: '總量由碳酸鈣決定，兩組相同（C 錯）；鹽酸仍足量時，總產量不變（E 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '0.1 M 醋酸的 pH 約為 2.9，而 0.1 M 鹽酸的 pH 約為 1。由此可推論醋酸？',
        options: ['濃度比鹽酸大', '在水中完全解離', '是一種鹼', '不含氫', '在水中只有部分解離'],
        answer: 4, explain: '若完全解離，[H⁺] 應為 0.1 M、pH 1；實際 pH 較大 → 部分解離（弱酸）。',
      },
      {
        type: 'number', q: '壓力固定時，一定量氣體在 27 °C 的體積為 10 L。加熱到 327 °C 時體積為多少 L？',
        answer: (10 * (327 + 273)) / (27 + 273), unit: 'L', explain: '300 K → 600 K，體積加倍：20 L。',
      },
    ],
  },
};
