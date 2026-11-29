// content/physics/p1-2.js：P1-2 從原子核到宇宙的尺度（課綱 PEa-Vc-3、PMc-Vc-4）
import { panel, slider, readout, button, meter, eq, Anim, sci } from '../kit.js';

// 各種東西的大約尺寸（m）：取常見的數量級
export const THINGS = [
  [1e-15, '質子、原子核'], [1e-10, '原子'], [2e-9, 'DNA 雙螺旋的寬度'], [1e-7, '病毒'], [1e-6, '細菌'], [8e-6, '紅血球'],
  [7e-5, '頭髮的粗細'], [1.7, '人'], [508, '臺北 101'], [1.27e7, '地球直徑'], [3.84e8, '地球到月球'], [1.39e9, '太陽直徑'],
  [1.5e11, '地球到太陽（1 AU）'], [9.46e15, '1 光年'], [1e21, '銀河系直徑（約 10 萬光年）'], [8.8e26, '可觀測宇宙的直徑'],
];

/** 十的次方：對數尺上的位置＋附近的東西。 */
class Powers extends Anim {
  constructor(parent) { super(parent, { height: 260, label: '從原子核到宇宙的尺度', still: true }); this.e = 0; }
  render(ctx, W, H) {
    const c = this.c, lo = -16, hi = 27, L = 20, R = W - 20, X = (e) => L + ((e - lo) / (hi - lo)) * (R - L), y = 70;
    ctx.strokeStyle = c.text2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(R, y); ctx.stroke();
    for (let e = -15; e <= 25; e += 5) { ctx.fillStyle = c.muted; ctx.fillRect(X(e), y - 6, 1, 12); this.text(`10${String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`, X(e), y + 22, { size: 10, align: 'center', color: c.muted }); }
    THINGS.forEach(([s, name], i) => {
      const e = Math.log10(s), near = Math.abs(e - this.e) < 1.5;
      ctx.fillStyle = near ? c.vPos : c.wave; ctx.beginPath(); ctx.arc(X(e), y, near ? 6 : 3.5, 0, Math.PI * 2); ctx.fill();
      if (near) this.text(`${name}：約 ${sci(s, 2)} m`, X(e), y - 14 - (i % 2) * 14, { size: 12, weight: 700, align: 'center', color: c.text, bg: true });
    });
    ctx.fillStyle = c.text; ctx.beginPath(); ctx.moveTo(X(this.e), y + 34); ctx.lineTo(X(this.e) - 7, y + 46); ctx.lineTo(X(this.e) + 7, y + 46); ctx.fill();
    const lst = THINGS.filter(([s]) => Math.abs(Math.log10(s) - this.e) < 1.5).map(([s, n]) => `${n}（${sci(s, 2)} m）`);
    this.text(lst.length ? lst.join('、') : '這個尺度附近：（拖動滑桿）', 12, H - 50, { size: 12, color: c.text2 });
    this.text(`你在 10${String(Math.round(this.e)).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])} m 附近；從原子核到可觀測宇宙跨了約 42 個數量級`, 12, H - 22, { size: 12, weight: 700, color: c.text });
  }
}

/** 拉塞福散射：α 粒子射向金原子核，受庫侖斥力偏折（數值積分）。原子大部分是空的，所以多數直直穿過。 */
class Rutherford extends Anim {
  constructor(parent) { super(parent, { height: 300, label: '拉塞福的 α 粒子散射' }); this.k = 4000; this.reset(); }
  reset() { this.t = 0; this.ps = []; this.next = 0; this.seed = 3; this.big = 0; this.n = 0; this.refresh(); }
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  update(dt) {
    const W = this.W, H = this.H, cx = W * 0.55, cy = H / 2;
    this.next -= dt;
    while (this.next <= 0) { this.next += 0.06; this.ps.push({ x: 0, y: cy + (this.rnd() - 0.5) * (H - 40), vx: 220, vy: 0, path: [] }); this.n++; }
    for (const p of this.ps) {
      for (let i = 0; i < 8; i++) {
        const d = dt / 8, dx = p.x - cx, dy = p.y - cy, r2 = dx * dx + dy * dy + 4, r = Math.sqrt(r2), a = this.k * 220 / r2;
        p.vx += (a * dx / r) * d; p.vy += (a * dy / r) * d; p.x += p.vx * d; p.y += p.vy * d;
      }
      p.path.push([p.x, p.y]); if (p.path.length > 80) p.path.shift();
      if (!p.counted && (p.x < -5 || p.x > W + 5 || p.y < -5 || p.y > H + 5)) { p.counted = true; if (Math.abs(Math.atan2(p.vy, p.vx)) > Math.PI / 2) this.big++; }
    }
    this.ps = this.ps.filter((p) => p.x > -10 && p.x < W + 10 && p.y > -10 && p.y < H + 10);
    if (this.n > 600) this.reset();
  }
  render(ctx, W, H) {
    const c = this.c, cx = W * 0.55, cy = H / 2;
    ctx.fillStyle = c.warn; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c.plotGrid; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(cx, cy, H * 0.45, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    this.text('原子的大小（虛線）：原子核其實小到畫不出來（只有原子的十萬分之一）', 12, H - 8, { size: 11, color: c.text2 });
    ctx.strokeStyle = c.wave; ctx.lineWidth = 1;
    for (const p of this.ps) { ctx.beginPath(); p.path.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }
    this.text(`已射出 ${this.n} 個 α 粒子，其中 ${this.big} 個被反彈（偏轉超過 90°）`, 12, 18, { size: 12, weight: 700, color: c.text });
  }
}

export default {
  id: 'P1-2',
  title: '從原子核到宇宙的尺度',
  minutes: 10,
  codes: ['PEa-Vc-3', 'PMc-Vc-4'],
  summary: '原子約 10⁻¹⁰ m、原子核約 10⁻¹⁵ m：原子幾乎是空的；科學家怎麼發現這件事',
  bridge: {
    known: '國中：科學記號、原子由原子核與電子組成',
    added: '原子與原子核的尺度（差十萬倍）；拉塞福 α 粒子散射實驗；跨越 40 多個數量級的自然界尺度；近代物理的發展與各種背景的貢獻者',
  },
  steps: [
    {
      title: '十的次方：從原子核到宇宙',
      html: `
        <p>自然界的尺度跨度驚人，必須用<b>科學記號</b>（十的次方）才寫得下：</p>
        <ul>
          <li>原子的大小約 <b>10⁻¹⁰ m</b>，原子核約 <b>10⁻¹⁵ m</b>（PEa-Vc-3）。</li>
          <li>人約 10⁰ m（1 m 多），地球直徑約 10⁷ m，日地距離約 10¹¹ m。</li>
          <li>可觀測宇宙約 10²⁷ m。</li>
        </ul>
        <p>每往右一格就大 10 倍；這種「每格十倍」的尺叫<b>對數尺</b>，地科（天體距離）、化學（pH）、生物（細胞大小）都會用到。</p>`,
      try: '把滑桿拖到 10⁻¹⁰（原子），再到 10⁻⁶（細菌）、10⁷（地球）。原子和原子核差了幾格？',
      build(stage) {
        const { visual, controls } = panel(stage);
        const pw = new Powers(visual);
        slider(controls, { label: '尺度', min: -15, max: 26, step: 0.5, value: -10, format: (v) => `10^${v} m`, onInput: (v) => { pw.e = v; pw.refresh(); } });
        pw.e = -10; pw.refresh();
        const out = readout(controls);
        out.set(meter('原子 ÷ 原子核', '約 10⁵ 倍') + eq('如果原子核放大成一顆 1 cm 的彈珠，整個原子約有 1 km 大——中間幾乎都是空的'));
        return () => pw.destroy();
      },
    },
    {
      title: '拉塞福：原子幾乎是空的',
      html: `
        <p>20 世紀初，拉塞福的團隊（蓋革、馬斯登，約 1909–1911 年）用帶正電的 <b>α 粒子</b>射向很薄的金箔：</p>
        <ul>
          <li><b>絕大多數</b>直直穿過，幾乎不偏轉 → 原子大部分是空的。</li>
          <li><b>極少數</b>偏轉很大，甚至反彈 → 原子中有一個體積極小、質量集中、帶正電的<b>原子核</b>。</li>
        </ul>
        <p>這推翻了「正電均勻分布、電子嵌在其中」的葡萄乾布丁模型。</p>
        <p class="note">動畫中每個 α 粒子都受原子核的庫侖斥力（∝ 1/r²），軌跡是一步步積分出來的。為了看得到，原子核畫得比真實的比例大很多；真實的比例下，被大角度反彈的比例更小（約數千分之一）。</p>`,
      try: '看計數：大部分 α 粒子幾乎直線通過，只有正對著原子核射過去的少數被彈回。把原子核電量（斥力）調小，反彈的更少。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const rf = new Rutherford(visual);
        slider(controls, { label: '原子核的斥力（相對）', min: 1000, max: 8000, step: 500, value: 4000, format: (v) => `${v / 1000}`, onInput: (v) => { rf.k = v; rf.reset(); } });
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '重新開始', () => rf.reset());
        rf.playButton(r);
        return () => rf.destroy();
      },
    },
    {
      title: '近代物理是很多人一起推進的',
      html: `
        <p>近代物理的發展，來自不同性別、背景、族群的科學家（PMc-Vc-4）。幾個例子：</p>
        <ul>
          <li><b>瑪麗·居禮</b>：研究放射性，發現釙與鐳；第一位獲諾貝爾獎的女性，也是少數在兩個不同科學領域（物理、化學）獲獎的人。</li>
          <li><b>莉澤·邁特納</b>：和同事一起提出核分裂的理論解釋，在納粹時期被迫離開德國。</li>
          <li><b>吳健雄</b>：以精密的實驗證實弱作用中「宇稱不守恆」（1957 年發表），被譽為實驗物理的權威。</li>
          <li><b>愛因斯坦</b>：光子（光電效應）、相對論與質能互換；為躲避迫害移居美國。</li>
        </ul>
        <p>科學知識是一個社群在證據上不斷修正、累積出來的，不是少數天才的獨角戲。</p>
        <p class="note">這一步沒有動畫，下面是本單元常用尺度的對照。</p>`,
      try: '回想：本單元的 P3、P5、P6 分別用到哪幾位科學家的成果？',
      build(stage) {
        const { visual } = panel(stage);
        const pw = new Powers(visual);
        pw.e = -12.5; pw.refresh();
        return () => pw.destroy();
      },
    },
  ],
  keyPoints: [
    '原子的大小約 10⁻¹⁰ m，原子核約 10⁻¹⁵ m，相差約十萬倍：原子大部分是空的。',
    '拉塞福散射實驗：多數 α 粒子直穿、少數大角度偏折 → 原子核體積小、帶正電、集中了大部分質量。',
    '自然界尺度跨越約 40 個數量級，需用科學記號與對數尺表示。',
    '近代物理由許多不同背景的科學家共同推進（居禮夫人、邁特納、吳健雄……）。',
  ],
  exam: {
    tests: [
      '原子、原子核的尺度與比例；用科學記號比較大小。',
      '拉塞福散射實驗的現象與推論（常和化學的原子模型演進一起考）。',
      '科學史與科學本質：模型如何因新證據而修正。',
    ],
    traps: [
      '原子核「小」（約十萬分之一原子半徑）但「重」（集中了幾乎全部質量）。',
      '多數 α 粒子直穿過去，說明的是「原子大部分是空的」，不是「沒有原子核」。',
      '10⁻¹⁵ 比 10⁻¹⁰ 小 10⁵ 倍（不是 5 倍）。',
    ],
    scope: 'PEa-Vc-3：原子與原子核的大小；PMc-Vc-4：近代物理發展與多元貢獻者。散射角的計算不在範圍內。',
  },
  quiz: [
    { type: 'number', q: '原子大小約 10⁻¹⁰ m、原子核約 10⁻¹⁵ m，原子的直徑約是原子核的幾倍？', answer: 1e5, unit: '倍', explain: '10⁻¹⁰ ÷ 10⁻¹⁵ = 10⁵ = 十萬倍。' },
    { type: 'choice', q: '拉塞福的實驗中，絕大多數 α 粒子直接穿過金箔。這表示什麼？', options: ['原子大部分是空的', '金原子沒有原子核', 'α 粒子不帶電', '金箔太厚'], answer: 0, explain: '原子核極小，大部分 α 粒子離它很遠，幾乎不受影響。' },
    { type: 'choice', q: '拉塞福實驗中，少數 α 粒子被大角度反彈，最能支持哪一個結論？', options: ['原子中有體積小、帶正電且質量集中的原子核', '電子的質量很大', '原子是實心的球', '正電荷均勻分布在整個原子中'], answer: 0, explain: '只有集中在極小區域的大正電荷與質量，才能把 α 粒子反彈回來。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於拉塞福的 α 粒子散射實驗，下列敘述哪些正確？',
        options: ['大部分 α 粒子幾乎不偏轉地穿過金箔', '少數 α 粒子發生大角度偏轉', '實驗結果支持葡萄乾布丁模型', '推論出原子核體積很小但集中了大部分質量', 'α 粒子偏轉是因為受到原子核的萬有引力'],
        answer: [0, 1, 3], explain: '結果推翻了布丁模型（C 錯）；偏轉是庫侖斥力（E 錯）。',
      },
      {
        type: 'single', q: '若把一個原子的原子核放大成直徑 1 cm 的彈珠，依同樣比例，整個原子的直徑最接近？',
        options: ['1 m', '10 m', '100 m', '1 km', '100 km'],
        answer: 3, explain: '原子約為原子核的 10⁵ 倍：1 cm × 10⁵ = 10⁵ cm = 1 km。',
      },
      {
        type: 'group', title: '尺度的比較',
        stem: '<p>下表是幾種物體的大約尺寸：</p>',
        figure(box) { box.innerHTML = `<table><thead><tr><th>物體</th><th>大約尺寸（m）</th></tr></thead><tbody><tr><td>病毒</td><td>10⁻⁷</td></tr><tr><td>細菌</td><td>10⁻⁶</td></tr><tr><td>人</td><td>10⁰</td></tr><tr><td>地球直徑</td><td>10⁷</td></tr></tbody></table>`; },
        items: [
          { type: 'single', q: '地球直徑約為人身高的幾倍？', options: ['10³', '10⁵', '10⁷', '10⁹', '10¹⁴'], answer: 2, explain: '10⁷ ÷ 10⁰ = 10⁷。' },
          { type: 'single', q: '一個細菌約可排下幾個病毒（以直徑相比）？', options: ['1 個', '10 個', '100 個', '1000 個', '10⁶ 個'], answer: 1, explain: '10⁻⁶ ÷ 10⁻⁷ = 10。' },
        ],
      },
      {
        type: 'single', q: '下列哪一位科學家以實驗證實了弱作用中的「宇稱不守恆」？',
        options: ['伽利略', '瑪麗·居禮', '牛頓', '吳健雄', '克卜勒'],
        answer: 3, explain: '吳健雄的實驗（1957 年發表）證實弱作用中宇稱不守恆。',
      },
    ],
  },
};
