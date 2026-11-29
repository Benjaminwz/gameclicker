// content/earth/e2-3.js：E2-3 臺灣的板塊與地震（課綱 EIa-Vc-4、EMd-Vc-4）
import { panel, choice, readout, meter, eq, plotStep, Anim } from '../kit.js';

/** 規模每增加 1，釋放的能量約增為 10^1.5 ≈ 32 倍。 */
export const energyRatio = (dM) => 10 ** (1.5 * dM);

/** 臺灣附近的兩條隱沒帶剖面：震源深度隨距離傾斜（示意資料，依固定種子產生）。 */
class Section extends Anim {
  constructor(parent) { super(parent, { height: 300, label: '臺灣附近隱沒帶的震源分布（示意）', still: true }); this.k = 'NE'; }
  render(ctx, W, H) {
    const c = this.c, L = 50, Rr = W - 20, top = 40, bot = H - 30;
    const X = (km) => L + (km / 400) * (Rr - L), Y = (d) => top + (d / 300) * (bot - top);
    ctx.strokeStyle = c.text2; ctx.beginPath(); ctx.moveTo(L, top); ctx.lineTo(Rr, top); ctx.stroke();
    for (const d of [0, 100, 200, 300]) this.text(`${d} km`, L - 6, Y(d) + 4, { size: 10, align: 'right', color: c.muted });
    let s = this.k === 'NE' ? 5 : 17; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    // 東北部（琉球隱沒帶）：菲律賓海板塊往「北」隱沒到歐亞板塊下 → 剖面由南（左）往北（右）震源加深
    // 南部（馬尼拉隱沒帶）：歐亞板塊（南海）往「東」隱沒到菲律賓海板塊下 → 剖面由西（左）往東（右）加深
    for (let i = 0; i < 120; i++) {
      const x = rnd() * 330 + 30, slab = (x - 40) * 0.75, d = i < 40 ? rnd() * 25 : Math.max(0, slab + (rnd() - 0.5) * 30);
      ctx.fillStyle = c.bad; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(X(x), Y(Math.min(290, d)), 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    const [a, b] = this.k === 'NE' ? ['南', '北'] : ['西', '東'];
    this.text(a, L, top - 10, { size: 13, weight: 700, color: c.text }); this.text(b, Rr, top - 10, { size: 13, weight: 700, align: 'right', color: c.text });
    this.text(this.k === 'NE' ? '臺灣東北方：菲律賓海板塊向北隱沒（震源往北加深）' : '臺灣南方：歐亞板塊向東隱沒（震源往東加深）', L, H - 8, { size: 12, weight: 700, color: c.text });
  }
}

export default {
  id: 'E2-3',
  title: '臺灣的板塊與地震',
  minutes: 11,
  codes: ['EIa-Vc-4', 'EMd-Vc-4'],
  summary: '臺灣位在歐亞板塊與菲律賓海板塊的聚合邊界：東北和南方的隱沒方向相反，中間碰撞造山',
  bridge: {
    known: '國中：臺灣位於板塊交界、地震頻繁；地震規模與震度',
    added: '由地質構造與震源分布推論臺灣位於聚合型板塊邊界；兩條隱沒帶的方向；規模每差 1 能量約差 32 倍；臺灣的震度分級與防災',
  },
  steps: [
    {
      title: '臺灣：兩條方向相反的隱沒帶',
      html: `
        <p>臺灣位在<b>歐亞板塊</b>與<b>菲律賓海板塊</b>之間，菲律賓海板塊相對歐亞板塊每年約向西北移動 7–8 公分（EIa-Vc-4）：</p>
        <ul>
          <li><b>東北方（琉球海溝）</b>：菲律賓海板塊向北<b>隱沒</b>到歐亞板塊下方 → 震源由南往北加深；有琉球島弧與龜山島、大屯火山群等火山。</li>
          <li><b>南方（馬尼拉海溝）</b>：歐亞板塊（南海）向東<b>隱沒</b>到菲律賓海板塊下方 → 震源由西往東加深；呂宋島弧（包括綠島、蘭嶼）。</li>
          <li><b>中間（臺灣本島）</b>：呂宋島弧和歐亞大陸邊緣<b>碰撞</b>，擠壓出中央山脈，地震多為淺源。</li>
        </ul>
        <p>由這些地質構造與震源分布，可以推論臺灣位於聚合型板塊邊界。</p>
        <p class="note">右圖的震源是依兩條隱沒帶大約的傾斜方向產生的示意資料，不是真實的地震目錄。</p>`,
      try: '切換「東北方」和「南方」兩個剖面：都是越往某一側越深，但方向不同——它告訴你哪一塊板塊往下插。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const sec = new Section(visual);
        const out = readout(controls);
        const show = () => { out.set(sec.k === 'NE' ? meter('隱沒的板塊', '菲律賓海板塊（往北插到歐亞板塊下）') : meter('隱沒的板塊', '歐亞板塊（南海，往東插到菲律賓海板塊下）')); sec.refresh(); };
        choice(controls, { label: '剖面', value: 'NE', options: [{ value: 'NE', text: '東北方（南→北）' }, { value: 'S', text: '南方（西→東）' }], onChange: (v) => { sec.k = v; show(); } });
        show();
        return () => sec.destroy();
      },
    },
    {
      title: '規模與震度：一個是能量，一個是搖晃程度',
      html: `
        <ul>
          <li><b>規模（M）</b>：地震本身釋放的能量大小，一次地震只有一個規模。規模每增加 1，能量約增加 <b>32 倍</b>（10^1.5）；增加 2，約 1000 倍。</li>
          <li><b>震度</b>：各地感受到的搖晃程度，同一次地震，離震央近、地盤鬆軟的地方震度較大。臺灣的震度分為 0～7 級，其中 5、6 級再分「弱」「強」，共 10 級。</li>
        </ul>
        <p>臺灣的地震災害常由<b>斷層</b>活動引起，例如 1999 年 921 集集地震（規模 7.3）與車籠埔斷層。防災：地震時「趴下、掩護、穩住」，平時固定家具、準備緊急避難包，並了解住家附近的活動斷層。</p>`,
      try: '比較規模 6 和規模 7：能量差約 32 倍；規模 5 和 7 差約 1000 倍。',
      build: plotStep({
        x: { min: 4, max: 8, label: '規模 M' },
        y: { min: 1, max: 1e6, log: true, label: '能量（以規模 4 為 1）', fmt: (v) => String(v) },
        params: [{ key: 'a', label: '規模甲', min: 4, max: 8, step: 0.1, value: 6, format: (v) => v.toFixed(1) }, { key: 'b', label: '規模乙', min: 4, max: 8, step: 0.1, value: 7, format: (v) => v.toFixed(1) }],
        draw(g, p) {
          g.curve((M) => energyRatio(M - 4), { label: 'E ∝ 10^(1.5M)', labelAt: 5.2 });
          g.point(p.a, energyRatio(p.a - 4), { label: '甲' }); g.point(p.b, energyRatio(p.b - 4), { label: '乙', color: g.c.wave3 });
        },
        readout: (p) => meter('乙 ÷ 甲 的能量', `${energyRatio(p.b - p.a).toFixed(p.b - p.a < 1 ? 2 : 0)} 倍`) + eq(`10^(1.5 × ${(p.b - p.a).toFixed(1)})`),
      }),
    },
  ],
  keyPoints: [
    '臺灣位於歐亞板塊與菲律賓海板塊的聚合型邊界。',
    '東北方：菲律賓海板塊向北隱沒到歐亞板塊下（琉球島弧）；南方：歐亞板塊向東隱沒到菲律賓海板塊下（呂宋島弧）。',
    '臺灣本島是島弧與大陸邊緣碰撞擠壓形成的，地震頻繁。',
    '規模是地震能量的大小（每差 1 約 32 倍）；震度是各地搖晃的程度（臺灣分 10 級）。',
    '斷層活動造成的地震常帶來重大災害（921 地震、車籠埔斷層）；要做好防災。',
  ],
  exam: {
    tests: [
      '由震源深度分布圖判斷隱沒方向與哪一個板塊隱沒。',
      '臺灣附近的板塊名稱、運動方向與相關地形（海溝、島弧、山脈）。',
      '規模與震度的區別；規模差與能量比的換算。',
    ],
    traps: [
      '臺灣東北方與南方的隱沒方向「相反」，隱沒的板塊也不同。',
      '一次地震只有一個規模，但各地震度不同。',
      '規模差 2 → 能量差約 1000 倍（32 × 32），不是 64 倍。',
    ],
    scope: 'EIa-Vc-4、EMd-Vc-4：臺灣的板塊構造與地震災害。震源分布圖是示意資料；板塊移動速率是常見的大約值。',
  },
  quiz: [
    { type: 'number', q: '規模 7 的地震釋放的能量約為規模 5 的幾倍？（每差 1 規模約 32 倍，四捨五入到百位）', answer: energyRatio(2), tol: 0.05, unit: '倍', explain: '10^(1.5×2) = 10³ = 1000 倍。' },
    { type: 'choice', q: '臺灣東北方外海的隱沒帶中，哪一個板塊隱沒到另一個板塊之下？', options: ['菲律賓海板塊隱沒到歐亞板塊之下', '歐亞板塊隱沒到菲律賓海板塊之下', '太平洋板塊隱沒到歐亞板塊之下', '沒有隱沒'], answer: 0, explain: '琉球隱沒帶：菲律賓海板塊向北隱沒。' },
    { type: 'choice', q: '同一次地震，各地「震度」不同，主要原因不包括下列哪一項？', options: ['離震央的距離', '當地的地質與地盤', '地震的規模每個地方都不同', '震源深度'], answer: 2, explain: '一次地震只有一個規模；震度因距離、地盤、深度等不同。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '震源分布',
        stem: '<p>某研究整理臺灣附近兩個區域的震源資料：甲區沿南—北方向的剖面，震源由南往北逐漸加深到約 250 公里；乙區沿西—東方向的剖面，震源由西往東逐漸加深。</p>',
        items: [
          { type: 'single', q: '甲區最可能位於臺灣的哪個方位？', options: ['南方外海', '西南方的臺灣海峽', '正西方的福建沿海', '中央山脈正下方', '東北方外海'], answer: 4, explain: '震源往北加深 → 板塊往北隱沒 → 琉球隱沒帶（東北方）。' },
          {
            type: 'multi', q: '下列推論哪些合理？',
            options: ['甲區是菲律賓海板塊向北隱沒到歐亞板塊之下', '乙區是歐亞板塊向東隱沒', '兩區隱沒的方向相同', '這些證據支持臺灣位於聚合型板塊邊界', '兩區都屬於張裂型邊界'],
            answer: [0, 1, 3], explain: '兩區隱沒方向相反（C 錯）；隱沒屬聚合型（E 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '規模 6.0 與規模 7.0 的地震相比，規模 7.0 釋放的能量約為幾倍？',
        options: ['1.5 倍', '10 倍', '32 倍', '100 倍', '1000 倍'],
        answer: 2, explain: '規模差 1，能量約差 10^1.5 ≈ 32 倍。',
      },
      {
        type: 'multi', q: '關於地震的規模與震度，下列敘述哪些正確？',
        options: ['規模代表地震釋放能量的大小', '同一次地震，各地的震度可能不同', '同一次地震，各地的規模不同', '臺灣的震度分級中，5 級與 6 級又分為弱、強', '震度只和規模有關，和距離無關'],
        answer: [0, 1, 3], explain: '一次地震只有一個規模（C 錯）；震度也和距離、地盤等有關（E 錯）。',
      },
      {
        type: 'single', q: '地震發生時，在室內最適當的避難動作是？',
        options: ['馬上開車離開', '立刻搭電梯下樓', '跑到窗戶旁邊看', '站在大型書櫃旁', '趴下、掩護、穩住'],
        answer: 4, explain: '先保護自己避免被掉落物砸傷；不要搭電梯、遠離窗戶與易倒的家具。',
      },
    ],
  },
};
