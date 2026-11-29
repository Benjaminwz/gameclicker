// content/physics/p2-4.js：P2-4 克卜勒定律與萬有引力（課綱 PEb-Vc-3、PKb-Vc-1、PKb-Vc-2）
import { panel, slider, readout, button, meter, eq, plotStep, Anim } from '../kit.js';
import { orbitStep, keplerT, circularV, escapeV, GM_EARTH, R_EARTH, PLANETS } from '../../sim/mechanics.js';

/** 繞太陽的橢圓軌道（GM = 1 的單位）。每隔相同時間，把行星和太陽的連線掃過的面積塗一塊。 */
class Orbit extends Anim {
  constructor(parent) { super(parent, { height: 330, label: '行星的橢圓軌道與等面積' }); this.e = 0.5; this.reset(); }
  reset() {
    // 從近日點出發：r = a(1 − e)，速度 √(GM(1+e)/(a(1−e)))，a = 1
    const a = 1, rp = a * (1 - this.e);
    this.s = { x: rp, y: 0, vx: 0, vy: Math.sqrt((1 + this.e) / rp) };
    this.t = 0; this.simT = 0; this.sectors = []; this.cur = [[this.s.x, this.s.y]]; this.next = this.period / 12;
    this.refresh();
  }
  get period() { return 2 * Math.PI; } // a = 1、GM = 1 → T = 2π
  update(dt) {
    const sim = dt * 1.4;
    const n = 40;
    for (let i = 0; i < n; i++) {
      this.s = orbitStep(this.s, sim / n, 1);
      this.simT = (this.simT ?? 0) + sim / n;
      this.cur.push([this.s.x, this.s.y]);
      if (this.simT >= this.next) { this.sectors.push(this.cur); this.cur = [[this.s.x, this.s.y]]; this.next += this.period / 12; }
    }
    if (this.sectors.length > 12) { this.sectors = this.sectors.slice(-12); }
  }
  render(ctx, W, H) {
    const c = this.c, a = 1, e = this.e, sc = Math.min((W - 40) / (2 * a), (H - 40) / (2 * a * Math.sqrt(1 - e * e)));
    const ox = W / 2 + a * e * sc, oy = H / 2; // 太陽在焦點
    const P = ([x, y]) => [ox + x * sc, oy - y * sc];
    ctx.strokeStyle = c.plotGrid; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(W / 2, oy, a * sc, a * Math.sqrt(1 - e * e) * sc, 0, 0, Math.PI * 2); ctx.stroke();
    this.sectors.forEach((sec, i) => {
      ctx.fillStyle = i % 2 ? c.wave : c.wave2; ctx.globalAlpha = 0.22;
      ctx.beginPath(); ctx.moveTo(ox, oy); for (const p of sec) ctx.lineTo(...P(p)); ctx.closePath(); ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = c.warn; ctx.beginPath(); ctx.arc(ox, oy, 9, 0, Math.PI * 2); ctx.fill();
    const [px, py] = P([this.s.x, this.s.y]);
    ctx.fillStyle = c.wave; ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c.text2; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(px, py); ctx.stroke();
    const v = Math.hypot(this.s.vx, this.s.vy);
    this.text(`行星速率 ${v.toFixed(2)}（近日點最快、遠日點最慢）`, 12, 18, { size: 12, weight: 600, color: c.text });
    this.text('每一塊色塊：相同時間掃過的面積', 12, H - 10, { size: 12, color: c.text2 });
  }
}

/** 牛頓的大砲：從高山上水平發射，速度越快落得越遠，夠快就繞地球一圈。 */
class Cannon extends Anim {
  constructor(parent) { super(parent, { height: 330, label: '牛頓的大砲：水平發射的速度與軌跡' }); this.v = 6000; this.reset(); }
  reset() {
    const r0 = R_EARTH + 300e3; // 想像的高山：300 km（真的山不可能，這只是思想實驗）
    this.s = { x: 0, y: r0, vx: this.v, vy: 0 };
    this.path = [[0, r0]]; this.state = 'fly'; this.t = 0; this.simT = 0; this.refresh();
  }
  update(dt) {
    if (this.state !== 'fly') { if (this.t > (this.doneAt ?? 0) + 2) this.reset(); return; }
    const steps = 60, h = (dt * 1200) / steps; // 1 秒 ≈ 20 分鐘的模擬時間
    for (let i = 0; i < steps; i++) {
      this.s = orbitStep(this.s, h, GM_EARTH);
      this.simT += h;
      const r = Math.hypot(this.s.x, this.s.y);
      if (r <= R_EARTH) { this.state = 'land'; this.doneAt = this.t; break; }
      if (r > R_EARTH * 6) { this.state = 'escape'; this.doneAt = this.t; break; }
      if (this.simT > 6.5 * 3600) { this.state = 'orbit'; this.doneAt = this.t; break; }
    }
    this.path.push([this.s.x, this.s.y]);
  }
  render(ctx, W, H) {
    const c = this.c, sc = Math.min(W, H) / (2 * R_EARTH * 2.6), cx = W / 2, cy = H / 2;
    ctx.fillStyle = c.surface2; ctx.strokeStyle = c.good; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, R_EARTH * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    this.text('地球', cx, cy + 4, { size: 13, align: 'center', color: c.text2 });
    ctx.fillStyle = c.text2; ctx.beginPath(); ctx.moveTo(cx - 10, cy - R_EARTH * sc + 2); ctx.lineTo(cx, cy - (R_EARTH + 300e3) * sc); ctx.lineTo(cx + 10, cy - R_EARTH * sc + 2); ctx.fill();
    ctx.strokeStyle = c.wave2; ctx.lineWidth = 2; ctx.beginPath();
    this.path.forEach(([x, y], i) => { const px = cx + x * sc, py = cy - y * sc; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); });
    ctx.stroke();
    const px = cx + this.s.x * sc, py = cy - this.s.y * sc;
    ctx.fillStyle = c.wave2; ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
    const msg = { fly: '飛行中…', land: '落回地面', orbit: '繞地球一圈回來了（軌道）', escape: '飛離地球（超過脫離速率）' }[this.state];
    this.text(`發射速度 ${(this.v / 1000).toFixed(1)} km/s：${msg}`, 12, 18, { size: 13, weight: 700, color: c.text });
  }
}

export default {
  id: 'P2-4',
  title: '克卜勒定律與萬有引力',
  minutes: 14,
  codes: ['PEb-Vc-3', 'PKb-Vc-1', 'PKb-Vc-2'],
  summary: '克卜勒從觀測數據找出行星運動的三條規律；牛頓用萬有引力加運動定律解釋了它們',
  bridge: {
    known: '國中：地球繞太陽公轉、萬有引力（質量越大、距離越近，引力越大）',
    added: '克卜勒三定律的內容與歷史背景（第谷的數據）；F = GMm/r²；牛頓把「蘋果落地」和「月球繞地球」統一起來；拋體與軌道的定性描述',
  },
  steps: [
    {
      title: '第一、二定律：橢圓軌道、等面積',
      html: `
        <p>16 世紀末，<b>第谷</b>用肉眼儀器累積了極精確的行星位置數據。他的助手<b>克卜勒</b>花了多年分析火星的數據，在 1609 年與 1619 年發表三條定律：</p>
        <ul>
          <li><b>第一定律（軌道定律）</b>：行星繞太陽的軌道是<b>橢圓</b>，太陽在其中一個<b>焦點</b>上。</li>
          <li><b>第二定律（等面積定律）</b>：行星和太陽的連線，在<b>相同時間內掃過相同的面積</b> → 離太陽近時跑得快、遠時跑得慢。</li>
        </ul>
        <p>這打破了「天體一定做完美圓周運動」的千年觀念。克卜勒的定律是從數據<b>歸納</b>出來的，但他不知道「為什麼」。</p>
        <p class="note">軌道是用牛頓的萬有引力一步步積分算出來的（不是畫好的橢圓），色塊的面積就自然相等。</p>`,
      try: '把離心率調大：軌道變扁，近日點附近的色塊又短又胖、遠日點附近又細又長——但每塊面積一樣。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const o = new Orbit(visual);
        slider(controls, { label: '離心率 e', min: 0, max: 0.8, step: 0.05, value: 0.5, format: (v) => v.toFixed(2), onInput: (v) => { o.e = v; o.simT = 0; o.reset(); } });
        const out = readout(controls);
        out.set(eq('真實的行星軌道都很接近圓：地球 e ≈ 0.017、火星 ≈ 0.093。這裡把 e 放大，才看得出差別。'));
        o.playButton(controls);
        return () => o.destroy();
      },
    },
    {
      title: '第三定律：週期² ∝ 半長軸³',
      html: `
        <p><b>第三定律（週期定律）</b>：行星公轉週期 T 的平方，和軌道半長軸 a 的三次方成正比：</p>
        <div class="formula">T² / a³ = 定值（同一個中心天體）　　以「年」和「天文單位 AU」為單位時：T² = a³</div>
        <p>牛頓（1687 年《自然哲學的數學原理》）證明：如果行星受到太陽的<b>萬有引力</b></p>
        <div class="formula">F = G M m / r²</div>
        <p>再用運動定律（引力提供圓周運動所需的力），就能推出克卜勒的三條定律。比例常數和中心天體的質量 M 有關：繞木星的衛星有另一個 T²/a³。</p>
        <p>這是物理史上的大統一：讓蘋果落地的力，和讓月球繞地球、行星繞太陽的力，是同一種力。</p>`,
      try: '切到「T² 對 a³」：六顆行星排在同一條直線上。拉滑桿算算看：半長軸 4 AU 的小行星，週期是幾年？',
      build: plotStep({
        x: (p) => (p.mode === 'cube' ? { min: 0, max: 900, label: 'a³（AU³）' } : { min: 0, max: 10, label: '半長軸 a（AU）' }),
        y: (p) => (p.mode === 'cube' ? { min: 0, max: 900, label: 'T²（年²）' } : { min: 0, max: 32, label: '週期 T（年）' }),
        params: [{ key: 'a', label: '假想天體 a', min: 0.3, max: 9.5, step: 0.1, value: 4, format: (v) => `${v.toFixed(1)} AU` }],
        choices: [{ key: 'mode', label: '畫', value: 'raw', options: [{ value: 'raw', text: 'T 對 a' }, { value: 'cube', text: 'T² 對 a³' }] }],
        draw(g, p) {
          if (p.mode === 'cube') {
            g.curve((x) => x, { label: 'T² = a³', labelAt: 700 });
            for (const pl of PLANETS) g.point(pl.a ** 3, pl.T ** 2, { label: pl.a > 4 ? pl.name : null, r: 4 });
            g.point(p.a ** 3, keplerT(p.a) ** 2, { color: g.c.vPos, label: '假想天體' });
          } else {
            g.curve((a) => keplerT(a), { label: 'T = a^1.5', labelAt: 8.5 });
            for (const pl of PLANETS) g.point(pl.a, pl.T, { label: pl.name, r: 4 });
            g.point(p.a, keplerT(p.a), { color: g.c.vPos });
          }
        },
        readout: (p) => meter(`a = ${p.a.toFixed(1)} AU 的週期`, `${keplerT(p.a).toFixed(2)} 年`) + eq(`T = a^(3/2) = ${p.a.toFixed(1)}^1.5`) +
          eq(`對照真實數據：${PLANETS.map((pl) => `${pl.name} ${(pl.T ** 2 / pl.a ** 3).toFixed(3)}`).join('、')}（T²/a³ 都 ≈ 1）`),
      }),
    },
    {
      title: '牛頓的大砲：拋體和軌道是同一件事',
      html: `
        <p>牛頓想像：在很高的山上水平發射砲彈。</p>
        <ul>
          <li>速度小：砲彈畫出一條彎曲的路徑落地（地表附近看起來是<b>拋物線</b>）。</li>
          <li>速度越大：落得越遠。地球是圓的，地面也一直「彎下去」。</li>
          <li>速度大到某個值（地表附近約 <b>7.9 km/s</b>）：砲彈一直在「落下」，卻永遠落不到地面——這就是<b>繞地球的軌道</b>。</li>
          <li>再更快（約 <b>11.2 km/s</b>，脫離速率）：飛離地球。</li>
        </ul>
        <p>所以太空站裡的人「無重量感」不是因為沒有重力，而是他們和太空站<b>一起在自由落下</b>。</p>
        <p class="note">課綱寫「物體在重力場中運動的<b>定性</b>描述」：學測考的是這種圖像，不考軌道計算。山高 300 km 是想像的。</p>`,
      try: '從 4 km/s 慢慢加到 8 km/s，看落地點越來越遠，最後繞地球一圈。再試 11 km/s 以上。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const cn = new Cannon(visual);
        const out = readout(controls);
        const r0 = R_EARTH + 300e3;
        out.set(eq(`在這個高度：圓軌道速率 √(GM/r) ≈ ${(circularV(GM_EARTH, r0) / 1000).toFixed(2)} km/s，脫離速率 √(2GM/r) ≈ ${(escapeV(GM_EARTH, r0) / 1000).toFixed(2)} km/s`));
        slider(controls, { label: '發射速度', min: 2000, max: 11500, step: 250, value: 6000, format: (v) => `${(v / 1000).toFixed(2)} km/s`, onInput: (v) => { cn.v = v; cn.reset(); } });
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '再發射一次', () => cn.reset());
        cn.playButton(r);
        return () => cn.destroy();
      },
    },
  ],
  keyPoints: [
    '第谷累積精確觀測數據，克卜勒分析數據歸納出三定律（1609、1619 年）。',
    '第一定律：橢圓軌道，太陽在焦點。第二定律：相同時間掃過相同面積 → 近日點快、遠日點慢。',
    '第三定律：T² ∝ a³（同一中心天體）；以年、AU 為單位時 T² = a³。',
    '牛頓：萬有引力 F = GMm/r² 加上運動定律，可以解釋克卜勒定律；天上和地上的運動遵守同一套定律。',
    '拋體與繞地軌道是同一件事：水平速度夠大，物體一直落下卻落不到地面。',
  ],
  exam: {
    tests: [
      '克卜勒三定律的內容與判斷（近日點、遠日點速率比較；週期與半長軸的關係）。',
      '科學史：第谷（觀測數據）→ 克卜勒（歸納規律）→ 牛頓（萬有引力解釋原因）。',
      '萬有引力與質量、距離的關係（距離變 2 倍，引力變 1/4）。',
      '定性：人造衛星、太空站失重、拋體運動的軌跡。',
    ],
    traps: [
      '第二定律是「面積」相等，不是「弧長」或「速率」相等。',
      'T² ∝ a³ 只在<b>同一個中心天體</b>成立；繞地球的衛星和繞太陽的行星比例常數不同。',
      '太空站裡無重量感不是因為沒有重力（那裡的重力仍約為地面的九成），而是處於自由落下。',
      '克卜勒定律是由觀測「歸納」出來的經驗定律；解釋「為什麼」的是牛頓。',
    ],
    scope: '課綱 PKb-Vc-2 是「定性描述」；萬有引力的定量計算以比例推理為主（距離、質量變幾倍）。',
  },
  quiz: [
    { type: 'number', q: '某小行星繞太陽的軌道半長軸為 4 AU，公轉週期約為幾年？', answer: keplerT(4), unit: '年', explain: 'T² = a³ = 64 → T = 8 年。' },
    { type: 'choice', q: '依克卜勒第二定律，地球在一年中何時公轉速率最快？', options: ['離太陽最近時（近日點）', '離太陽最遠時（遠日點）', '一年四季都一樣快', '春分與秋分'], answer: 0, explain: '相同時間掃過相同面積：離太陽近時半徑短，必須走得快。（地球約在每年 1 月初經過近日點。）' },
    { type: 'choice', q: '兩物體之間的距離變為原來的 2 倍，兩者之間的萬有引力變為原來的幾倍？', options: ['2 倍', '1/2', '1/4', '4 倍'], answer: 2, explain: 'F ∝ 1/r²，距離 2 倍 → 引力 1/4。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於克卜勒行星運動定律的歷史，下列敘述哪些正確？',
        options: ['克卜勒利用第谷累積的觀測數據歸納出定律', '克卜勒用萬有引力定律推導出三大定律', '第一定律指出行星軌道是橢圓，太陽位於橢圓中心', '牛頓的萬有引力定律可以解釋克卜勒定律', '克卜勒定律推翻了天體必做等速圓周運動的觀念'],
        answer: [0, 3, 4], explain: '克卜勒是由數據歸納，不是用萬有引力推導（B 錯）；太陽在「焦點」不是中心（C 錯）。',
      },
      {
        type: 'group', title: '彗星的軌道',
        stem: '<p>某彗星沿很扁的橢圓軌道繞太陽運行，近日點距太陽 1 AU，遠日點距太陽 35 AU。</p>',
        items: [
          { type: 'single', q: '這顆彗星在何處的速率最大？', options: ['遠日點', '近日點', '在軌道上各處速率相同', '在橢圓短軸的兩端', '無法判斷'], answer: 1, explain: '等面積定律：近日點離太陽最近，速率最大。' },
          { type: 'number', q: '這顆彗星的公轉週期約為多少年？（提示：半長軸 = (近日距 + 遠日距) ÷ 2）', answer: keplerT(18), tol: 0.03, unit: '年', explain: 'a = (1 + 35) ÷ 2 = 18 AU，T = 18^1.5 ≈ 76 年。（哈雷彗星的週期約 76 年，軌道和這個很像。）' },
          {
            type: 'multi', q: '關於這顆彗星，下列敘述哪些正確？',
            options: ['它在遠日點附近停留的時間比在近日點附近長', '它受到太陽的引力在近日點最大', '它的軌道半長軸是 35 AU', '它的週期比木星（a ≈ 5.2 AU）長', '它的軌道是圓形'],
            answer: [0, 1, 3], explain: '遠日點附近走得慢、停留久（A）；距離最近引力最大（B）；半長軸是 18 AU（C 錯）；a 越大週期越長（D）；很扁的橢圓（E 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '國際太空站在離地面約 400 km 的軌道上運行，太空人在站內飄浮。下列解釋何者正確？',
        options: ['太空站已經離開地球的重力範圍', '太空站和太空人都在自由落下（繞地球的軌道運動），所以感覺不到重量', '太空站內有反重力裝置', '太空人的質量在太空中變為零', '太空站的速度太快，使重力消失'],
        answer: 1, explain: '400 km 高度的重力仍約為地面的 89%；太空站和裡面的人一起繞地球「落下」，所以處於失重狀態。',
      },
      {
        type: 'single', q: '甲、乙兩顆衛星繞地球做圓周運動，甲的軌道半徑是乙的 4 倍。甲的公轉週期是乙的幾倍？',
        options: ['2 倍', '4 倍', '8 倍', '16 倍', '64 倍'],
        answer: 2, explain: '同一中心天體 T² ∝ r³：r 變 4 倍 → T² 變 64 倍 → T 變 8 倍。',
      },
      {
        type: 'written', points: 3,
        q: '牛頓說「讓蘋果落地的力，和讓月球繞地球的力是同一種力」。請說明為什麼月球受到地球的引力，卻不會掉到地面上。',
        ref: '月球確實一直受地球引力而「落向」地球，但它同時有很大的切線方向速度。引力只改變它的運動方向，使它不斷偏離直線、繞著地球轉；它每往下落一點，地球表面也因為是球面而「彎下去」，所以永遠落不到地面——就像速度夠快的牛頓大砲砲彈。',
        rubric: ['月球受地球引力（一直在向地球落下）', '月球有很大的切線方向速度', '引力只改變運動方向，使它繞地球運動而不撞上地面'],
      },
    ],
  },
};
