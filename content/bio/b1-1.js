// content/bio/b1-1.js：B1-1 細胞的構造與種類（課綱 BDa-Vc-1、BDa-Vc-2、BMb-Vc-1）
import { panel, choice, slider, readout, meter, eq, plotStep, Anim } from '../kit.js';
import { saOverV } from '../../sim/bio.js';

// 擴散到細胞中心所需的時間 t ≈ x² / (2D)，x 是到中心的距離（邊長的一半）。
// 氧氣在水中的擴散係數 D ≈ 2 × 10⁻⁹ m²/s = 2000 μm²/s（常用值）。
export const D_O2 = 2000; // μm²/s
export const diffuseTime = (a) => (a / 2) ** 2 / (2 * D_O2);

const CELLS = {
  bac: {
    name: '細菌（原核細胞）', size: '約 1～10 μm',
    has: ['細胞膜', '細胞質', '核糖體', 'DNA（在擬核區，沒有核膜包住）', '細胞壁（多數細菌有）'],
    no: '沒有細胞核、沒有粒線體等膜狀胞器',
  },
  ani: {
    name: '動物細胞（真核細胞）', size: '約 10～100 μm',
    has: ['細胞膜', '細胞核（核膜包住 DNA）', '粒線體（呼吸作用、產生 ATP）', '內質網、高基氏體（合成與運送）', '溶體（分解）', '核糖體（合成蛋白質）', '中心粒'],
    no: '沒有細胞壁、沒有葉綠體',
  },
  pla: {
    name: '植物細胞（真核細胞）', size: '約 10～100 μm',
    has: ['細胞壁（纖維素）', '細胞膜', '細胞核', '葉綠體（光合作用）', '粒線體', '大型液泡', '內質網、高基氏體、核糖體'],
    no: '一般沒有中心粒',
  },
};

class CellView extends Anim {
  constructor(parent) { super(parent, { height: 260, label: '細胞構造示意圖', still: true }); this.k = 'ani'; }
  render(ctx, W, H) {
    const c = this.c, cx = W / 2, cy = H / 2, k = this.k;
    const lbl = (s, x, y, tx, ty) => { ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke(); this.text(s, tx + (tx > cx ? 4 : -4), ty + 4, { size: 11, align: tx > cx ? 'left' : 'right', color: c.text }); };
    if (k === 'bac') {
      const w = 160, h = 70;
      ctx.fillStyle = '#c9b48a'; ctx.beginPath(); ctx.ellipse(cx, cy, w / 2 + 8, h / 2 + 8, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#f3ead2'; ctx.beginPath(); ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#7a4fb0'; ctx.lineWidth = 2; ctx.beginPath(); for (let t = 0; t < 7; t += 0.1) ctx.lineTo(cx - 20 + 28 * Math.cos(t) + 6 * Math.sin(5 * t), cy + 14 * Math.sin(t)); ctx.stroke();
      ctx.fillStyle = c.text2; for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.arc(cx + 30 + ((i * 37) % 40) - 10, cy - 20 + ((i * 23) % 40), 2, 0, 7); ctx.fill(); }
      lbl('細胞壁', cx - w / 2 - 6, cy - 10, cx - 140, cy - 60); lbl('DNA（擬核區）', cx - 30, cy, cx - 140, cy + 60); lbl('核糖體', cx + 40, cy + 10, cx + 140, cy + 50); lbl('細胞膜', cx + w / 2, cy - 8, cx + 140, cy - 50);
      this.text('比例尺：細菌約為動物細胞的 1/10', 12, H - 10, { size: 11 });
      return;
    }
    const R = Math.min(W * 0.28, 105);
    if (k === 'pla') { ctx.fillStyle = '#8cbf6a'; ctx.fillRect(cx - R - 10, cy - R + 5, 2 * R + 20, 2 * R - 10); ctx.fillStyle = '#eef6e4'; ctx.fillRect(cx - R, cy - R + 15, 2 * R, 2 * R - 30); ctx.fillStyle = 'rgba(120, 170, 230, 0.35)'; ctx.fillRect(cx - R * 0.2, cy - R * 0.6, R * 1.1, R * 1.1); lbl('細胞壁', cx - R - 10, cy - R * 0.5, cx - R - 40, cy - R * 0.9); lbl('液泡', cx + R * 0.5, cy - R * 0.2, cx + R + 30, cy - R * 0.7); for (let i = 0; i < 4; i++) { ctx.fillStyle = '#3f9a3a'; ctx.beginPath(); ctx.ellipse(cx - R * 0.6 + i * 18, cy + R * 0.55 - (i % 2) * 14, 12, 6, 0.4, 0, 7); ctx.fill(); } lbl('葉綠體', cx - R * 0.55, cy + R * 0.55, cx - R - 40, cy + R * 0.7); }
    else { ctx.fillStyle = '#f6e3d6'; ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.85, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#c98b6b'; ctx.lineWidth = 2; ctx.stroke(); lbl('細胞膜', cx + R * 0.95, cy - R * 0.25, cx + R + 30, cy - R * 0.6); }
    ctx.fillStyle = '#b8a1d9'; ctx.beginPath(); ctx.arc(cx - R * 0.35, cy - R * 0.2, R * 0.28, 0, 7); ctx.fill(); ctx.fillStyle = '#7a4fb0'; ctx.beginPath(); ctx.arc(cx - R * 0.35, cy - R * 0.2, R * 0.1, 0, 7); ctx.fill();
    lbl('細胞核', cx - R * 0.5, cy - R * 0.35, cx - R - 40, cy - R * 0.4);
    ctx.fillStyle = '#e08a4a'; for (const [dx, dy] of [[0.35, 0.35], [0.5, -0.05], [0.05, 0.5]]) { ctx.beginPath(); ctx.ellipse(cx + dx * R, cy + dy * R, 14, 7, 0.6, 0, 7); ctx.fill(); }
    lbl('粒線體', cx + 0.35 * R, cy + 0.35 * R, cx + R + 30, cy + R * 0.6);
  }
}

export default {
  id: 'B1-1',
  title: '細胞的構造與種類',
  minutes: 10,
  codes: ['BDa-Vc-1', 'BDa-Vc-2', 'BMb-Vc-1'],
  summary: '細胞是生命的基本單位：大小受表面積與擴散限制；原核細胞沒有核膜，真核細胞有膜狀胞器分工',
  bridge: {
    known: '國中：細胞的構造（細胞膜、細胞質、細胞核、細胞壁、葉綠體）、顯微鏡',
    added: '細胞為什麼這麼小（表面積與體積比、擴散）；不同細胞的形態配合功能；原核與真核細胞的比較；細胞學說的發展',
  },
  steps: [
    {
      title: '細胞為什麼這麼小？',
      html: `
        <p>細胞靠表面的細胞膜和外界交換氧氣、養分與廢物，物質在細胞內主要靠<b>擴散</b>移動。</p>
        <ul>
          <li>細胞變大時，體積增加得比表面積快：立方體的 <b>表面積 ÷ 體積 = 6 ÷ 邊長</b>，邊長變 10 倍，比值只剩 1/10。</li>
          <li>擴散到中心的時間約與距離的<b>平方</b>成正比：距離變 10 倍，時間變 100 倍。</li>
        </ul>
        <p>所以細胞大多只有幾到幾十微米。不同細胞的<b>形態配合功能</b>（BDa-Vc-1）：神經細胞有很長的突起可傳遞訊息；根毛細胞的突起增加吸收面積；紅血球呈雙凹圓盤狀（哺乳類成熟的紅血球沒有細胞核），利於攜帶氧氣。</p>
        <p class="note">擴散時間用 t ≈ x² ÷ (2D) 估計，氧氣在水中 D ≈ 2000 μm²/s。</p>`,
      try: '把邊長從 10 μm 拉到 1000 μm（1 mm）：表面積 ÷ 體積變成 1/100，氧氣擴散到中心從幾毫秒變成一分鐘以上。',
      build: plotStep({
        x: { min: 1, max: 1000, log: true, label: '細胞邊長（μm）' },
        y: { min: 0.001, max: 10, log: true, label: '表面積 ÷ 體積（1/μm）' },
        params: [{ key: 'a', label: '細胞邊長', min: 1, max: 1000, log: true, value: 10, format: (v) => `${v} μm` }],
        draw(g, p) { g.curve(saOverV, { label: '6 ÷ 邊長', labelAt: 300 }); g.point(p.a, saOverV(p.a), { label: `${saOverV(p.a).toPrecision(2)}` }); },
        readout: (p) => { const t = diffuseTime(p.a); return meter('氧氣擴散到中心約需', t < 1 ? `${(t * 1000).toPrecision(2)} 毫秒` : `${t.toPrecision(2)} 秒`) + eq(`表面積 ÷ 體積 = 6 ÷ ${p.a} = ${saOverV(p.a).toPrecision(2)} μm⁻¹`); },
      }),
    },
    {
      title: '原核細胞與真核細胞',
      html: `
        <p>依有沒有<b>核膜</b>包住遺傳物質，細胞分成兩大類（BDa-Vc-2）：</p>
        <ul>
          <li><b>原核細胞</b>（細菌）：DNA 在細胞質中的擬核區；只有核糖體，沒有粒線體、內質網等<b>膜狀胞器</b>；體積小。</li>
          <li><b>真核細胞</b>（原生生物、真菌、植物、動物）：有細胞核與各種膜狀胞器，分工合作。</li>
        </ul>
        <p>兩者<b>都有</b>：細胞膜、細胞質、核糖體、DNA。植物細胞另有細胞壁（纖維素）、葉綠體與大型液泡。</p>
        <p class="note">示意圖不是真實比例。</p>`,
      try: '切換三種細胞：哪些構造三種都有？哪一個構造只有植物細胞有？',
      build(stage) {
        const { visual, controls } = panel(stage);
        const v = new CellView(visual);
        const out = readout(controls);
        const show = () => { const C = CELLS[v.k]; out.set(meter(C.name, C.size) + eq(`有：${C.has.join('、')}`) + eq(`沒有：${C.no}`)); v.refresh(); };
        choice(controls, { label: '細胞', value: 'ani', options: [{ value: 'bac', text: '細菌' }, { value: 'ani', text: '動物細胞' }, { value: 'pla', text: '植物細胞' }], onChange: (k) => { v.k = k; show(); } });
        show();
        return () => v.destroy();
      },
    },
    {
      title: '細胞學說是怎麼來的',
      html: `
        <p>細胞學說不是一個人想出來的，而是兩百年間的觀察累積（BMb-Vc-1）：</p>
        <ul>
          <li>1665 <b>虎克</b>用自製顯微鏡觀察軟木薄片，看到一格一格的小室，命名為 cell（其實是死細胞留下的細胞壁）。</li>
          <li>1670 年代 <b>雷文霍克</b>用高倍率的單透鏡顯微鏡看到活的微生物、精子、紅血球。</li>
          <li>1831 <b>布朗</b>描述植物細胞中的細胞核。</li>
          <li>1838–1839 <b>許來登</b>（植物）、<b>許旺</b>（動物）：生物體都由細胞構成。</li>
          <li>1855 <b>魏修</b>：細胞來自原已存在的細胞。</li>
        </ul>
        <div class="formula">細胞學說：生物由細胞組成；細胞是生物構造與功能的基本單位；細胞由原有的細胞分裂而來</div>`,
      try: '拉動年份，看每一步是誰、靠什麼發現的。為什麼顯微鏡的進步這麼重要？',
      build(stage) {
        const EVENTS = [[1665, '虎克：軟木的「小室」'], [1674, '雷文霍克：活的微生物'], [1831, '布朗：細胞核'], [1838, '許來登：植物由細胞構成'], [1839, '許旺：動物也由細胞構成'], [1855, '魏修：細胞來自細胞']];
        const { visual, controls } = panel(stage);
        const tl = new (class extends Anim {
          constructor(p) { super(p, { height: 200, label: '細胞學說的時間軸', still: true }); this.year = 1700; }
          render(ctx, W, H) {
            const c = this.c, X = (y) => 40 + ((y - 1650) / 220) * (W - 80), y0 = H / 2;
            ctx.strokeStyle = c.text2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(1650), y0); ctx.lineTo(X(1870), y0); ctx.stroke();
            EVENTS.forEach(([yr, s], i) => { const on = yr <= this.year; ctx.fillStyle = on ? c.vPos : c.muted; ctx.beginPath(); ctx.arc(X(yr), y0, 6, 0, 7); ctx.fill(); if (on) this.text(`${yr} ${s}`, X(yr), y0 + (i % 2 ? 34 : -18) + (i > 2 ? (i % 2 ? 22 : -22) : 0), { size: 11, align: X(yr) > W * 0.7 ? 'right' : 'left', color: c.text }); });
            ctx.strokeStyle = c.wave; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(this.year), 10); ctx.lineTo(X(this.year), H - 10); ctx.stroke(); ctx.setLineDash([]);
          }
        })(visual);
        const out = readout(controls);
        const show = () => { const done = EVENTS.filter(([y]) => y <= tl.year); out.set(meter(`到 ${tl.year} 年為止`, `${done.length} 項發現`) + (done.length ? eq(done[done.length - 1][1]) : eq('還沒有人看過細胞'))); tl.refresh(); };
        slider(controls, { label: '年份', min: 1650, max: 1870, step: 1, value: 1700, format: (v) => `${v} 年`, onInput: (v) => { tl.year = v; show(); } });
        show();
        return () => tl.destroy();
      },
    },
  ],
  keyPoints: [
    '細胞小，才有足夠的表面積 ÷ 體積與夠短的擴散距離；表面積 ÷ 體積 = 6 ÷ 邊長（立方體）。',
    '細胞的形態配合功能：神經細胞的長突起、根毛、雙凹圓盤狀的紅血球。',
    '原核細胞沒有核膜與膜狀胞器（細菌）；真核細胞有細胞核、粒線體、內質網、高基氏體等。',
    '原核與真核都有細胞膜、細胞質、核糖體、DNA；植物細胞另有細胞壁、葉綠體、大型液泡。',
    '細胞學說：虎克命名、雷文霍克觀察活細胞、許來登與許旺提出生物由細胞構成、魏修提出細胞來自細胞。',
  ],
  exam: {
    tests: [
      '原核與真核細胞構造的比較（哪些都有、哪些只有一方有）。',
      '胞器的功能；細胞形態與功能的關係。',
      '細胞學說發展的人物與順序（科學史閱讀題）。',
    ],
    traps: [
      '原核細胞也有核糖體和 DNA，只是沒有核膜。',
      '虎克看到的是死細胞的細胞壁，不是活細胞。',
      '病毒不是細胞（沒有細胞構造），不屬於原核生物。',
      '細胞變大，表面積 ÷ 體積變「小」。',
    ],
    scope: 'BDa-Vc-1、BDa-Vc-2、BMb-Vc-1。擴散時間只是數量級的估計。',
  },
  quiz: [
    { type: 'number', q: '邊長 2 μm 的立方體細胞，表面積 ÷ 體積是多少（μm⁻¹）？', answer: saOverV(2), unit: 'μm⁻¹', explain: '表面積 6 × 2² = 24，體積 2³ = 8，24 ÷ 8 = 3。' },
    { type: 'choice', q: '下列哪一個構造是原核細胞和真核細胞「都有」的？', options: ['核糖體', '細胞核', '粒線體', '葉綠體'], answer: 0, explain: '原核細胞沒有核膜與膜狀胞器，但有核糖體。' },
    { type: 'choice', q: '提出「細胞來自原已存在的細胞」的是？', options: ['魏修', '虎克', '雷文霍克', '孟德爾'], answer: 0, explain: '1855 年魏修。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於原核細胞與真核細胞，下列敘述哪些正確？',
        options: ['細菌是原核生物', '原核細胞沒有核膜包圍的細胞核', '原核細胞具有核糖體', '真核細胞都有細胞壁', '原核細胞具有粒線體'],
        answer: [0, 1, 2], explain: '動物細胞沒有細胞壁（D 錯）；原核細胞沒有粒線體（E 錯）。',
      },
      {
        type: 'group', title: '細胞的大小',
        stem: '<p>某生用邊長 1 cm、2 cm、4 cm 的洋菜立方塊（含酚酞）泡入氫氧化鈉溶液 10 分鐘，再切開觀察變成粉紅色的部分，以模擬細胞的物質交換。</p>',
        items: [
          { type: 'number', q: '邊長 4 cm 的立方塊，表面積 ÷ 體積是多少（cm⁻¹）？', answer: saOverV(4), unit: 'cm⁻¹', explain: '6 × 16 ÷ 64 = 1.5。' },
          { type: 'single', q: '哪一個立方塊「變色部分占總體積的比例」最大？', options: ['4 cm', '2 cm', '1 cm', '三者相同', '無法判斷'], answer: 2, explain: '小的立方塊表面積 ÷ 體積大，相同時間內擴散到的體積比例最大。' },
          {
            type: 'multi', q: '由這個實驗可推論哪些？',
            options: ['細胞越小，越容易靠擴散與外界交換物質', '細胞的表面積 ÷ 體積隨細胞變大而減少', '大型生物由很多小細胞組成，而不是少數巨大的細胞', '擴散的距離與細胞大小無關', '細胞越大，物質交換越有效率'],
            answer: [0, 1, 2], explain: '擴散距離隨大小增加（D 錯）；細胞越大越沒效率（E 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '植物細胞中，進行光合作用的胞器是？',
        options: ['粒線體', '液泡', '高基氏體', '葉綠體', '溶體'], answer: 3,
        explain: '葉綠體進行光合作用；粒線體進行呼吸作用。',
      },
      {
        type: 'single', q: '關於細胞學說的發展，下列何者正確？',
        options: ['虎克觀察軟木看到的是活細胞的細胞核', '許來登與許旺分別提出植物與動物由細胞構成', '細胞學說由一位科學家在一年內完成', '雷文霍克提出細胞來自細胞', '魏修最早用顯微鏡觀察軟木'], answer: 1,
        explain: '虎克看到的是細胞壁；細胞學說經過多位科學家累積；「細胞來自細胞」是魏修。',
      },
    ],
  },
};
