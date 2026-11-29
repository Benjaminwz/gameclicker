// content/physics/p2-2.js：P2-2 牛頓三大運動定律（課綱 PEb-Vc-4）
import { panel, slider, readout, button, meter, eq, plotStep, Anim } from '../kit.js';

/** 無摩擦軌道上的小車：拉力 F、質量 m → a = F/m；下方畫 v–t 圖。 */
class Cart extends Anim {
  constructor(parent) { super(parent, { height: 300, label: '受力的小車與速度–時間圖' }); this.F = 2; this.m = 1; this.reset(); }
  reset() { this.t = 0; this.x = 0; this.v = 0; this.hist = []; this.refresh(); }
  get a() { return this.F / this.m; }
  update(dt) {
    this.v += this.a * dt; this.x += this.v * dt;
    this.hist.push([this.t, this.v]);
    while (this.hist.length && this.hist[0][0] < this.t - 8) this.hist.shift();
    if (Math.abs(this.v) > 12) this.reset();
  }
  render(ctx, W, H) {
    const c = this.c, ty = 90;
    ctx.strokeStyle = c.text2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, ty + 22); ctx.lineTo(W - 10, ty + 22); ctx.stroke();
    // 軌道上每 1 m 一個刻度，小車位置取除以畫面寬的餘數（軌道看成無限長）
    const pxm = 40, off = ((this.x * pxm) % pxm + pxm) % pxm;
    for (let px = 10 - off; px < W; px += pxm) { ctx.fillStyle = c.muted; ctx.fillRect(px, ty + 22, 1, 6); }
    const cx = W / 2;
    ctx.fillStyle = c.wave; ctx.fillRect(cx - 30, ty - 6, 60, 24);
    ctx.fillStyle = c.text2; for (const dx of [-18, 18]) { ctx.beginPath(); ctx.arc(cx + dx, ty + 18, 5, 0, Math.PI * 2); ctx.fill(); }
    this.text(`${this.m} kg`, cx, ty + 10, { size: 12, align: 'center', color: '#fff', weight: 700 });
    if (this.F) this.arrow(cx + Math.sign(this.F) * 32, ty + 6, cx + Math.sign(this.F) * (36 + 10 * Math.abs(this.F)), ty + 6, { color: c.vPos, width: 3 });
    if (this.F) this.text(`F = ${this.F} N`, cx + Math.sign(this.F) * 60, ty - 12, { size: 12, color: c.vPos, weight: 700, align: 'center' });
    this.text(`v = ${this.v.toFixed(2)} m/s`, cx, ty - 26, { size: 13, align: 'center', weight: 700, color: c.text });
    // v–t 圖
    const gx = 50, gy = ty + 60, gw = W - 70, gh = H - gy - 26, vmax = 12;
    ctx.strokeStyle = c.plotGrid; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
    ctx.beginPath(); ctx.moveTo(gx, gy + gh / 2); ctx.lineTo(gx + gw, gy + gh / 2); ctx.stroke();
    ctx.strokeStyle = c.wave2; ctx.lineWidth = 2; ctx.beginPath();
    this.hist.forEach(([t, v], i) => { const x = gx + gw - ((this.t - t) / 8) * gw, y = gy + gh / 2 - (v / vmax) * (gh / 2); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    ctx.stroke();
    this.text('速度–時間圖（最近 8 秒）：斜率 = 加速度', gx, gy - 6, { size: 11, color: c.muted });
    this.text('+12', gx - 4, gy + 10, { size: 10, align: 'right', color: c.muted });
    this.text('0', gx - 4, gy + gh / 2 + 4, { size: 10, align: 'right', color: c.muted });
  }
}

/** 兩個溜冰的人互推：推的 0.4 秒內作用力相等、方向相反。 */
class Skaters extends Anim {
  constructor(parent) { super(parent, { height: 240, label: '兩個溜冰者互推' }); this.m1 = 50; this.m2 = 75; this.F = 150; this.reset(); }
  reset() { this.t = 0; this.x1 = -0.3; this.x2 = 0.3; this.v1 = 0; this.v2 = 0; this.refresh(); }
  get pushing() { return this.t < 0.4; }
  update(dt) {
    if (this.pushing) { this.v1 -= (this.F / this.m1) * dt; this.v2 += (this.F / this.m2) * dt; }
    this.x1 += this.v1 * dt; this.x2 += this.v2 * dt;
    if (this.t > 4) this.reset();
  }
  render(ctx, W, H) {
    const c = this.c, cx = W / 2, y = H * 0.55, sc = 60;
    ctx.fillStyle = c.surface2; ctx.fillRect(0, y + 30, W, H - y - 30);
    const draw = (x, m, col, name) => {
      const px = cx + x * sc, r = 10 + m / 10;
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(px, y - r, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(px - 4, y - 2, 8, 30);
      this.text(`${name} ${m} kg`, px, y + 50, { size: 12, align: 'center', color: c.text, weight: 700 });
    };
    draw(this.x1, this.m1, c.wave, '甲');
    draw(this.x2, this.m2, c.wave2, '乙');
    if (this.pushing) {
      this.arrow(cx + this.x1 * sc, y - 50, cx + this.x1 * sc - 50, y - 50, { color: c.vPos, width: 3 });
      this.arrow(cx + this.x2 * sc, y - 50, cx + this.x2 * sc + 50, y - 50, { color: c.vPos, width: 3 });
      this.text(`乙推甲 ${this.F} N`, cx + this.x1 * sc - 25, y - 60, { size: 12, align: 'center', color: c.vPos, weight: 700 });
      this.text(`甲推乙 ${this.F} N`, cx + this.x2 * sc + 25, y - 60, { size: 12, align: 'center', color: c.vPos, weight: 700 });
    }
    this.text(`甲 ${Math.abs(this.v1).toFixed(2)} m/s ←　　→ 乙 ${this.v2.toFixed(2)} m/s`, cx, 20, { size: 13, align: 'center', weight: 700, color: c.text });
  }
}

export default {
  id: 'P2-2',
  title: '牛頓三大運動定律',
  minutes: 13,
  codes: ['PEb-Vc-4'],
  summary: '慣性、F = ma、作用力與反作用力：三條定律說完「力怎麼改變運動」',
  bridge: {
    known: '國中：力、牛頓第一～三運動定律的文字、F = ma 的簡單計算',
    added: '用 v–t 圖看加速度；「合力」才決定加速度；作用力與反作用力作用在「不同物體」上；用實驗數據驗證 a ∝ F、a ∝ 1/m',
  },
  steps: [
    {
      title: '第一與第二定律：合力改變速度',
      html: `
        <p><b>第一定律（慣性定律）</b>：物體所受<b>合力為零</b>時，靜者恆靜、動者恆作等速度運動。（伽利略的理想實驗，P2-1）</p>
        <p><b>第二定律</b>：合力不為零時，物體產生加速度，方向和合力相同：</p>
        <div class="formula">合力 F = m a　　（1 N = 1 kg·m/s²）</div>
        <p>下方的 v–t 圖：斜率就是加速度。力越大，線越陡；質量越大，同樣的力造成的加速度越小——質量就是「慣性」的大小。</p>
        <p class="note">這裡的軌道沒有摩擦，拉力就是合力。</p>`,
      try: '用 2 N 拉 1 kg 的車，v–t 是一條斜直線（等加速度）。把拉力調到 0：速度不變、線變成水平（第一定律）。再把質量加倍，同樣的力，斜率剩一半。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const cart = new Cart(visual);
        const out = readout(controls);
        const show = () => out.set(meter('加速度 a = F / m', `${cart.a.toFixed(2)} m/s²`) + eq(cart.F === 0 ? '合力 = 0 → 加速度 = 0 → 速度保持不變（第一定律）' : `a = ${cart.F} N ÷ ${cart.m} kg`));
        slider(controls, { label: '拉力 F', min: -4, max: 4, step: 0.5, value: 2, format: (v) => `${v} N`, onInput: (v) => { cart.F = v; show(); } });
        slider(controls, { label: '質量 m', min: 0.5, max: 4, step: 0.5, value: 1, format: (v) => `${v} kg`, onInput: (v) => { cart.m = v; show(); } });
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '停下重來', () => cart.reset());
        cart.playButton(r);
        show();
        return () => cart.destroy();
      },
    },
    {
      title: '用實驗驗證：a 和 F 成正比、和 m 成反比',
      html: `
        <p>學測常考「從實驗數據找關係」。實驗室裡用力感測器拉小車、量加速度：</p>
        <ul>
          <li><b>固定質量</b>、改變拉力：a–F 圖是一條<b>通過原點的直線</b>，斜率 = 1/m。</li>
          <li><b>固定拉力</b>、改變質量：a–m 圖是一條曲線；改畫 a–(1/m) 圖才是直線。</li>
        </ul>
        <p>一次只改變一個變因、其他固定，叫<b>控制變因</b>。點是加了測量誤差的「實驗數據」，直線是理論。</p>
        <p class="note">實驗數據的誤差是用固定的亂數模擬的，每次都一樣，方便比較。</p>`,
      try: '切到「a 對 1/m」：點排成直線。在 a–F 圖把質量加大，直線變平（斜率 = 1/m 變小）。',
      build: plotStep({
        x: (p) => (p.mode === 'F' ? { min: 0, max: 5, label: '拉力 F（N）' } : { min: 0, max: 2.2, label: '1/m（1/kg）' }),
        y: { min: 0, max: 10, label: '加速度 a（m/s²）' },
        params: [
          { key: 'm', label: '質量 m（a–F 圖用）', min: 0.5, max: 4, step: 0.5, value: 1, format: (v) => `${v} kg` },
          { key: 'F', label: '拉力 F（a–1/m 圖用）', min: 1, max: 4, step: 0.5, value: 2, format: (v) => `${v} N` },
        ],
        choices: [{ key: 'mode', label: '畫', value: 'F', options: [{ value: 'F', text: 'a 對 F（固定 m）' }, { value: 'inv', text: 'a 對 1/m（固定 F）' }] }],
        draw(g, p) {
          const noise = [0.06, -0.04, 0.08, -0.07, 0.03, -0.05];
          if (p.mode === 'F') {
            g.curve((F) => F / p.m, { label: `斜率 1/m = ${(1 / p.m).toFixed(2)}`, labelAt: 4 });
            [0.5, 1.5, 2.5, 3.5, 4.5].forEach((F, i) => g.point(F, (F / p.m) * (1 + noise[i]), { r: 4 }));
          } else {
            g.curve((u) => p.F * u, { label: `斜率 F = ${p.F}`, labelAt: 1.8 });
            [0.25, 0.5, 1, 1.5, 2].forEach((u, i) => g.point(u, p.F * u * (1 + noise[i]), { r: 4, label: i === 4 ? 'm = 0.5 kg' : i === 0 ? 'm = 4 kg' : null }));
          }
        },
        readout: (p) => (p.mode === 'F' ? eq(`固定 m = ${p.m} kg：a = F/m，直線通過原點`) : eq(`固定 F = ${p.F} N：a = F × (1/m)，所以 a–(1/m) 是直線`)),
      }),
    },
    {
      title: '第三定律：作用力與反作用力',
      html: `
        <p>甲推乙，乙也同時推甲：兩力<b>大小相等、方向相反、作用在同一直線上</b>，而且<b>同時出現、同時消失</b>。</p>
        <p>關鍵：這兩個力作用在<b>不同的物體</b>上（一個在甲、一個在乙），所以不能「互相抵消」。</p>
        <ul>
          <li>兩人受的力一樣大，但質量不同 → 加速度不同（a = F/m），輕的被推得比較快。</li>
          <li>對照：書靜止在桌上，書受的「重力」和「正向力」大小相等、方向相反——但兩者都作用在<b>書</b>上，是一對<b>平衡力</b>，不是作用力與反作用力。</li>
        </ul>`,
      try: '把兩人的質量調成一樣：滑開的速度一樣。把乙調到 100 kg：甲被推得比較快，但推的過程中兩個力一直是一樣大。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const s = new Skaters(visual);
        const out = readout(controls);
        const show = () => out.set(eq(`推 0.4 秒：甲的加速度 ${(s.F / s.m1).toFixed(1)} m/s²、乙 ${(s.F / s.m2).toFixed(1)} m/s²`) +
          eq(`分開後：甲 ${(s.F * 0.4 / s.m1).toFixed(2)} m/s、乙 ${(s.F * 0.4 / s.m2).toFixed(2)} m/s（質量 × 速度：${(s.F * 0.4).toFixed(0)} = ${(s.F * 0.4).toFixed(0)}）`));
        slider(controls, { label: '甲的質量', min: 30, max: 100, step: 5, value: 50, format: (v) => `${v} kg`, onInput: (v) => { s.m1 = v; s.reset(); show(); } });
        slider(controls, { label: '乙的質量', min: 30, max: 100, step: 5, value: 75, format: (v) => `${v} kg`, onInput: (v) => { s.m2 = v; s.reset(); show(); } });
        s.playButton(controls);
        show();
        return () => s.destroy();
      },
    },
  ],
  keyPoints: [
    '第一定律：合力為零 → 靜者恆靜、動者恆等速度（慣性）。質量越大，慣性越大。',
    '第二定律：合力 = ma，加速度方向與合力相同；v–t 圖的斜率是加速度。',
    '固定質量時 a ∝ F（a–F 為過原點直線）；固定力時 a ∝ 1/m。',
    '第三定律：作用力與反作用力大小相等、方向相反、同時出現，作用在<b>不同物體</b>上，不能互相抵消。',
    '平衡力作用在同一物體上；作用力與反作用力作用在兩個物體上——這是最常考的分辨。',
  ],
  exam: {
    tests: [
      '判斷物體受力與運動狀態（等速、加速）；用 F = ma 計算合力、加速度、質量。',
      '分辨「作用力與反作用力」和「平衡力」（書與桌子、人推牆、火箭噴氣）。',
      '探究題：由 a–F、a–m 數據圖判斷關係；控制變因。',
      'v–t 圖：斜率 = 加速度，面積 = 位移（國中已學，學測常拿來配圖）。',
    ],
    traps: [
      '物體在運動不代表受力：等速度運動時合力為零。',
      '作用力與反作用力大小<b>永遠</b>相等，即使一個物體大、一個小（卡車撞機車時兩者受力一樣大）。',
      '書的重力和桌面給書的正向力不是作用力與反作用力（是平衡力）；書的重力的反作用力是書吸引地球的力。',
      'a–m 圖是曲線，要畫 a–(1/m) 才是直線。',
    ],
    scope: 'PEb-Vc-4 只寫「牛頓三大運動定律」。動量守恆、衝量等是選修內容，這裡只在讀數裡出現「質量 × 速度相等」，不出題。',
  },
  quiz: [
    { type: 'number', q: '質量 2 kg 的物體在光滑水平面上受 6 N 的水平合力，加速度是多少 m/s²？', answer: 3, unit: 'm/s²', explain: 'a = F/m = 6 ÷ 2 = 3 m/s²。' },
    { type: 'choice', q: '汽車在平直道路上以等速度前進時，汽車所受的合力？', options: ['向前，等於引擎的推力', '為零', '向後，等於摩擦力', '向下，等於重力'], answer: 1, explain: '等速度 → 加速度為零 → 合力為零（推力和阻力平衡）。' },
    { type: 'choice', q: '一本書靜止在桌上。「書受到的重力」的反作用力是哪一個力？', options: ['桌面對書的正向力', '書對桌面的壓力', '書對地球的吸引力', '桌子對地面的壓力'], answer: 2, explain: '地球吸引書，書也吸引地球——作用在不同物體（書、地球）上的一對力。正向力和重力是平衡力。' },
  ],
  practice: {
    items: [
      {
        type: 'single', q: '公車突然向前起動時，站著的乘客會向後傾倒。這個現象最適合用哪一個定律解釋？',
        options: ['克卜勒第二定律', '牛頓第三運動定律', '萬有引力定律', '虎克定律', '牛頓第一運動定律（慣性）'],
        answer: 4, explain: '乘客的身體原本靜止，傾向保持靜止；腳隨車向前，上身相對向後倒——慣性。',
      },
      {
        type: 'multi', q: '小明用力推牆，牆沒有動。下列敘述哪些正確？',
        options: ['小明推牆的力與牆推小明的力大小相等', '牆推小明的力比小明推牆的力小，所以牆不動', '這兩個力作用在不同物體上', '這兩個力是一對平衡力', '牆不動是因為牆受到的合力為零'],
        answer: [0, 2, 4], explain: '作用與反作用力大小相等、作用在不同物體上（A、C），不是平衡力（D 錯）。牆不動是因為牆受的所有力（人推、地面摩擦等）合力為零（E）。',
      },
      {
        type: 'group', title: '小車實驗',
        stem: '<p>某生在光滑水平軌道上，用力感測器以不同的水平拉力拉同一輛小車，測得加速度如下表：</p>',
        figure(box) {
          const m = 0.5;
          box.innerHTML = `<table><thead><tr><th>拉力 F（N）</th>${[0.2, 0.4, 0.6, 0.8].map((F) => `<th>${F}</th>`).join('')}</tr></thead><tbody><tr><th>加速度 a（m/s²）</th>${[0.2, 0.4, 0.6, 0.8].map((F) => `<td>${(F / m).toFixed(1)}</td>`).join('')}</tr></tbody></table>`;
        },
        items: [
          { type: 'number', q: '小車的質量是多少 kg？', answer: 0.5, unit: 'kg', explain: 'm = F/a = 0.2 ÷ 0.4 = 0.5 kg（每一組都一樣）。' },
          { type: 'single', q: '若以加速度為縱軸、拉力為橫軸作圖，最可能得到哪一種圖形？', options: ['不通過原點的直線，截距為負', '水平直線', '開口向上的拋物線', '雙曲線', '通過原點的直線'], answer: 4, explain: 'a = F/m，a ∝ F，是通過原點、斜率 1/m 的直線。' },
          { type: 'single', q: '若在小車上加一個 0.5 kg 的砝碼，再用 0.8 N 拉，加速度為多少 m/s²？', options: ['0.4', '0.8', '1.6', '3.2', '0.2'], answer: 1, explain: '總質量 1.0 kg，a = 0.8 ÷ 1.0 = 0.8 m/s²。' },
        ],
      },
      {
        type: 'single', q: '一輛大卡車與一輛機車正面相撞。撞擊過程中，下列敘述何者正確？',
        options: ['卡車對機車的力大於機車對卡車的力', '兩者受到的力大小相等', '機車對卡車的力比較大', '兩者的加速度大小相等', '卡車質量大，所以完全不受力'],
        answer: 1, explain: '作用力與反作用力大小相等；機車質量小，所以加速度（速度變化）大得多，比較危險。',
      },
      {
        type: 'number', q: '質量 1200 kg 的汽車，在 5 秒內由靜止等加速到 20 m/s。汽車所受的合力約為多少 N？',
        answer: 1200 * (20 / 5), unit: 'N', explain: 'a = 20 ÷ 5 = 4 m/s²，F = ma = 1200 × 4 = 4800 N。',
      },
    ],
  },
};
