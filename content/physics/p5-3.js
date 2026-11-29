// content/physics/p5-3.js：P5-3 質能互換、核能與輻射安全（課綱 PBa-Vc-3、PBa-Vc-4、PNc-Vc-1、PNc-Vc-2）
import { panel, slider, readout, button, meter, eq, plotStep, Anim, sci } from '../kit.js';
import { massEnergy } from '../../sim/electro.js';

export const TNT_TON = 4.184e9; // 1 噸 TNT 的能量（J，定義值）

/** 核分裂連鎖反應：每次分裂放出 2～3 個中子，其中一部分被控制棒吸收或跑掉。 */
class Chain extends Anim {
  constructor(parent) { super(parent, { height: 300, label: '核分裂的連鎖反應' }); this.absorb = 0.55; this.reset(); }
  reset() { this.t = 0; this.gen = [1]; this.timer = 0; this.seed = 11; this.refresh(); }
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  get k() { return 2.5 * (1 - this.absorb); } // 平均每次分裂引起的下一代分裂數
  update(dt) {
    this.timer += dt;
    if (this.timer > 0.6 && this.gen.length < 14) {
      this.timer = 0;
      const last = this.gen[this.gen.length - 1];
      let next = 0;
      for (let i = 0; i < Math.min(last, 4000); i++) { const n = this.rnd() < 0.5 ? 2 : 3; for (let j = 0; j < n; j++) if (this.rnd() > this.absorb) next++; }
      if (last > 4000) next = Math.round(next * (last / 4000));
      this.gen.push(next);
    }
    if (this.gen.length >= 14 && this.timer > 2) this.reset();
  }
  render(ctx, W, H) {
    const c = this.c, gx = 50, gy = 30, gw = W - 70, gh = H - 70, max = Math.max(10, ...this.gen);
    const L = (v) => (v <= 0 ? 0 : Math.log10(v + 1) / Math.log10(max + 1));
    ctx.strokeStyle = c.text2; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
    const bw = gw / 14;
    this.gen.forEach((v, i) => {
      const h = L(v) * gh;
      ctx.fillStyle = this.k > 1.02 ? c.bad : this.k < 0.98 ? c.wave : c.good;
      ctx.fillRect(gx + i * bw + 3, gy + gh - h, bw - 6, h);
      this.text(String(v), gx + i * bw + bw / 2, gy + gh - h - 4, { size: 10, align: 'center', color: c.text2 });
    });
    this.text('每一代的分裂次數（縱軸是對數）', gx, gy - 10, { size: 11, color: c.muted });
    this.text('代數 →', gx + gw, gy + gh + 16, { size: 11, align: 'right', color: c.muted });
    const state = this.k > 1.02 ? '超臨界：越來越多（失控／原子彈）' : this.k < 0.98 ? '次臨界：越來越少，反應停止' : '臨界：每代差不多一樣（核電廠穩定運轉）';
    this.text(`每次分裂平均引起下一代 ${this.k.toFixed(2)} 次分裂 → ${state}`, 12, H - 8, { size: 12, weight: 700, color: c.text });
  }
}

export default {
  id: 'P5-3',
  title: '質能互換、核能與輻射安全',
  minutes: 12,
  codes: ['PBa-Vc-3', 'PBa-Vc-4', 'PNc-Vc-1', 'PNc-Vc-2'],
  summary: '一點點質量就等於巨大的能量（E = mc²）；核分裂與核融合都是把質量變成能量',
  bridge: {
    known: '國中：原子核由質子和中子組成；核能發電、放射性的初步認識',
    added: '質能互換 E = mc²；核分裂的連鎖反應與核電廠的控制；核融合是太陽的能源；輻射劑量與防護',
  },
  steps: [
    {
      title: 'E = mc²：質量就是能量',
      html: `
        <p>愛因斯坦（1905 年）由相對論推出：質量和能量可以互相轉換：</p>
        <div class="formula">E = m c²　　c = 3 × 10⁸ m/s，c² = 9 × 10¹⁶ m²/s²</div>
        <p>c² 是個巨大的數字，所以<b>極少的質量就對應極大的能量</b>：1 公克的質量完全變成能量，約 9 × 10¹³ J，相當於兩萬多噸 TNT 炸藥。</p>
        <p>核反應中，反應後粒子的總質量比反應前<b>少一點點</b>（質量虧損），少掉的質量 Δm 就以 E = Δmc² 的能量放出。化學反應也有質量變化，但小到量不出來。</p>`,
      try: '把質量從 1 g 調到 1 mg：能量也變成千分之一，但仍然相當於二十多噸 TNT。',
      build: plotStep({
        x: { min: 1e-9, max: 1, log: true, label: '質量（kg）' },
        y: { min: 1e7, max: 1e17, log: true, label: '能量（J）' },
        params: [{ key: 'm', label: '轉換的質量', min: 1e-9, max: 1, log: true, value: 1e-3, format: (v) => (v >= 1e-3 ? `${(v * 1000).toPrecision(3)} g` : `${(v * 1e6).toPrecision(3)} mg`) }],
        draw(g, p) {
          g.curve(massEnergy, { label: 'E = mc²', labelAt: 1e-6 });
          g.point(p.m, massEnergy(p.m), { label: `${sci(massEnergy(p.m))} J` });
        },
        readout: (p) => meter('能量', `${sci(massEnergy(p.m))} J`) + eq(`約等於 ${sci(massEnergy(p.m) / TNT_TON)} 噸 TNT（1 噸 TNT ≈ 4.2×10⁹ J）`),
      }),
    },
    {
      title: '核分裂與連鎖反應',
      html: `
        <p>鈾-235 的原子核吸收一個中子後，分裂成兩個較小的原子核，並放出 <b>2～3 個中子</b>和大量能量（約 2 × 10⁸ eV，產物質量比反應前少了約千分之一）。</p>
        <p>放出的中子又能引發其他鈾核分裂——<b>連鎖反應</b>：</p>
        <ul>
          <li>平均每次分裂引起下一代超過 1 次：數量爆炸性增加（原子彈）。</li>
          <li>剛好 1 次：穩定進行（<b>核電廠</b>）。核電廠用<b>控制棒</b>吸收多餘的中子來控制。</li>
          <li>小於 1 次：反應逐漸停止。</li>
        </ul>
        <p>核電廠：核分裂的熱把水變成蒸汽 → 推動渦輪 → 發電機發電（和火力發電後半段一樣）。</p>
        <p class="note">每次分裂放出 2 或 3 個中子、每個中子被吸收或跑掉的機率由滑桿決定，用固定種子的亂數模擬。</p>`,
      try: '把「被吸收的比例」調到 60%：每代約 1 次，數量大致穩定。調低到 40%：數量暴增；調高到 70%：很快歸零。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const ch = new Chain(visual);
        slider(controls, { label: '中子被控制棒吸收或逃走的比例', min: 0.3, max: 0.8, step: 0.01, value: 0.55, format: (v) => `${Math.round(v * 100)}%`, onInput: (v) => { ch.absorb = v; ch.reset(); } });
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '重新開始', () => ch.reset());
        ch.playButton(r);
        return () => ch.destroy();
      },
    },
    {
      title: '核融合、太陽，以及輻射安全',
      html: `
        <p><b>核融合</b>：輕的原子核結合成較重的原子核，也會損失質量、放出能量。太陽核心把氫融合成氦（4 個氫核 → 1 個氦核，約 0.7% 的質量變成能量），每秒損失約 400 萬噸質量——這就是陽光的來源。</p>
        <p>核融合發電的燃料豐富、放射性廢料較少，但需要上億度的高溫，目前仍在研究中。</p>
        <p><b>輻射安全</b>（PNc-Vc-2）：輻射對人體的影響用<b>西弗（Sv）</b>表示的劑量來衡量。防護三原則：<b>時間</b>（越短越好）、<b>距離</b>（越遠越好）、<b>屏蔽</b>（用鉛、混凝土、水擋住）。核電廠的爭議包括核廢料處理與事故風險。</p>
        <p class="note">右圖的劑量是常見的大約值（全球平均天然背景約 2.4 mSv/年；一般民眾人造輻射的限值 1 mSv/年），實際依地區、檢查項目與機器而異。</p>`,
      try: '比較一次胸部 X 光和一年的天然背景輻射：差了上百倍。',
      build: plotStep({
        x: { min: 0.001, max: 1000, log: true, label: '劑量（mSv，對數刻度）', fmt: (v) => String(v) },
        y: { min: 0, max: 6, label: '', ticks: [] },
        params: [],
        draw(g) {
          const items = [[0.02, '胸部 X 光一次（約）'], [1, '一般民眾人造輻射年限值'], [2.4, '全球平均天然背景（每年）'], [7, '腹部電腦斷層一次（約）'], [20, '輻射工作人員年平均限值'], [100, '超過此值，癌症風險可量出增加']];
          items.forEach(([v, name], i) => { const y = 5.4 - i * 0.95; g.ctx.fillStyle = i === 5 ? g.c.bad : g.c.wave; g.ctx.fillRect(g.X(0.001), g.Y(y) - 8, g.X(v) - g.X(0.001), 16); g.label(`${name}：${v} mSv`, 0.0012, y + 0.42); });
        },
        readout: () => eq('1 mSv = 0.001 Sv。劑量越高，罹癌等長期風險越高；短時間接受很大的劑量才會有立即的傷害。'),
      }),
    },
  ],
  keyPoints: [
    '質能互換 E = mc²：極少的質量對應極大的能量（1 g ≈ 9×10¹³ J）。',
    '核反應放出的能量來自質量虧損 Δm：E = Δmc²。',
    '核分裂：重核（如鈾-235）吸收中子後分裂，放出 2～3 個中子與能量 → 連鎖反應；核電廠用控制棒維持「臨界」。',
    '核融合：輕核結合成較重的核，是太陽的能量來源。',
    '輻射防護：時間、距離、屏蔽；劑量單位西弗（Sv）。',
  ],
  exam: {
    tests: [
      '用 E = mc² 計算質量虧損對應的能量（或反推）。',
      '核分裂與核融合的區別、連鎖反應與臨界、核電廠如何控制。',
      '核能發電的能量轉換過程；核能的優缺點、核廢料與輻射安全（常以時事、圖表出題）。',
    ],
    traps: [
      '核反應前後「質量數」（核子數）守恆，但「質量」不守恆（少掉的變成能量）。',
      '核電廠不會像原子彈一樣爆炸：燃料濃度不同，而且用控制棒維持臨界。',
      '太陽是核「融合」，不是核分裂。',
      'E = mc² 的 c² 要用 (3×10⁸)² = 9×10¹⁶，不要忘了平方。',
    ],
    scope: 'PBa-Vc-3、4、PNc-Vc-1、2：質能互換、核分裂與核融合、核能發電與輻射安全。核反應式的配平、結合能曲線屬選修或化學。',
  },
  quiz: [
    { type: 'number', q: '1 g 的質量完全轉換成能量，約為多少 J？（c = 3×10⁸ m/s，以 a×10^b 表示）', answer: 1e-3 * 9e16, unit: 'J', explain: 'E = mc² = 10⁻³ × (3×10⁸)² = 9×10¹³ J。' },
    { type: 'choice', q: '核電廠中「控制棒」的主要功能是什麼？', options: ['吸收中子，控制連鎖反應的速率', '把熱傳給水', '提供更多中子', '把核能直接轉成電能'], answer: 0, explain: '控制棒吸收中子，讓每次分裂平均只引起下一代 1 次分裂（臨界）。' },
    { type: 'choice', q: '太陽的能量主要來自哪一種反應？', options: ['化學燃燒', '核分裂', '核融合', '放射性衰變'], answer: 2, explain: '太陽核心把氫融合成氦，質量虧損轉成能量。' },
  ],
  practice: {
    items: [
      {
        type: 'single', q: '某核反應的質量虧損為 1.0 × 10⁻²⁸ kg，放出的能量約為多少 J？（c = 3.0 × 10⁸ m/s）',
        options: ['3.0 × 10⁻²⁰', '9.0 × 10⁻¹²', '3.0 × 10⁻¹²', '9.0 × 10⁻²⁰', '9.0 × 10⁴'],
        answer: 1, explain: 'E = Δmc² = 1.0×10⁻²⁸ × 9.0×10¹⁶ = 9.0×10⁻¹² J。',
      },
      {
        type: 'multi', q: '關於核分裂與核融合，下列敘述哪些正確？',
        options: ['兩者放出的能量都來自質量虧損', '核電廠目前利用的是核分裂', '太陽的能量來自核分裂', '核分裂時會放出中子，可引發連鎖反應', '核反應前後總質量守恆'],
        answer: [0, 1, 3], explain: '太陽是核融合（C 錯）；核反應後總質量變少（E 錯）。',
      },
      {
        type: 'group', title: '核能發電',
        stem: '<p>核能電廠中，鈾-235 吸收中子後分裂，放出能量與 2～3 個中子；反應爐中的水被加熱成蒸汽，推動渦輪機帶動發電機發電；控制棒可以吸收中子。</p>',
        items: [
          { type: 'single', q: '核能電廠中，能量轉換的順序何者正確？', options: ['核能 → 熱能 → 力學能 → 電能', '核能 → 電能 → 熱能 → 力學能', '核能 → 力學能 → 熱能 → 電能', '化學能 → 熱能 → 力學能 → 電能', '核能 → 光能 → 電能'], answer: 0, explain: '核分裂產生熱 → 蒸汽推動渦輪（力學能）→ 發電機（電能）。D 是火力發電。' },
          {
            type: 'multi', q: '若要讓反應爐的功率降低，下列哪些做法合理？',
            options: ['把控制棒插得更深', '使平均每次分裂引起的下一代分裂數小於 1', '移除所有控制棒', '增加反應爐中可引發分裂的中子數', '吸收更多中子'],
            answer: [0, 1, 4], explain: '控制棒吸收中子 → 連鎖反應減弱（A、B、E）；C、D 會讓反應更劇烈。',
          },
        ],
      },
      {
        type: 'multi', q: '關於輻射防護，下列哪些做法正確？',
        options: ['縮短接觸輻射源的時間', '盡量遠離輻射源', '用鉛板、混凝土等屏蔽', '輻射看不見，所以不用防護', '只要戴口罩就能完全阻擋所有輻射'],
        answer: [0, 1, 2], explain: '時間、距離、屏蔽是輻射防護三原則。',
      },
    ],
  },
};
