// content/physics/p4-2.js：P4-2 電流磁效應與電磁感應（課綱 PKc-Vc-3、PKc-Vc-4、PMc-Vc-2）
import { panel, slider, choice, readout, button, meter, eq, Anim, sci } from '../kit.js';
import { wireB, dipoleFlux } from '../../sim/electro.js';

const B_EARTH = 3.5e-5; // 假設的地磁水平分量（T），只用來決定指南針偏多少

/** 俯視：一根垂直穿出紙面的長直導線，周圍擺一圈指南針。 */
class Oersted extends Anim {
  constructor(parent) { super(parent, { height: 300, label: '奧斯特實驗：通電導線周圍的指南針', still: true }); this.I = 5; }
  render(ctx, W, H) {
    const c = this.c, cx = W / 2, cy = H / 2;
    // 導線（電流方向：⊙ 穿出紙面、⊗ 穿入紙面）
    ctx.fillStyle = c.surface2; ctx.strokeStyle = c.text; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (this.I > 0) { ctx.fillStyle = c.text; ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, Math.PI * 2); ctx.fill(); }
    else if (this.I < 0) { ctx.beginPath(); ctx.moveTo(cx - 6, cy - 6); ctx.lineTo(cx + 6, cy + 6); ctx.moveTo(cx + 6, cy - 6); ctx.lineTo(cx - 6, cy + 6); ctx.stroke(); }
    // 指南針：地磁指向畫面上方（北），導線的磁場沿逆時針（電流穿出紙面時）方向
    for (const r of [45, 90]) {
      for (let k = 0; k < 8; k++) {
        const a = (2 * Math.PI * k) / 8, px = cx + r * Math.cos(a), py = cy + r * Math.sin(a);
        const Bw = wireB(this.I, (r / 90) * 0.03); // 畫面 90 px 當成 3 cm
        // 逆時針切線方向（畫布 y 向下，所以逆時針是 (sin a, −cos a)）
        const bx = Bw * Math.sin(a), by = -Bw * Math.cos(a) - B_EARTH;
        const ang = Math.atan2(by, bx), L = 13;
        ctx.strokeStyle = c.border; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(px, py, 15, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = c.vPos; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + L * Math.cos(ang), py + L * Math.sin(ang)); ctx.stroke();
        ctx.strokeStyle = c.vNeg; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - L * Math.cos(ang), py - L * Math.sin(ang)); ctx.stroke();
      }
    }
    this.text('紅色 = 指南針的 N 極　｜　沒電流時都指向北方（畫面上方）', 12, H - 10, { size: 12, color: c.text2 });
    this.text(this.I > 0 ? '電流穿出畫面 ⊙：磁場逆時針' : this.I < 0 ? '電流穿入畫面 ⊗：磁場順時針' : '沒有電流', 12, 18, { size: 12, weight: 700, color: c.text });
  }
}

/** 磁鐵穿過線圈：磁通量 Φ(t) 與感應電動勢 ε = −N dΦ/dt。 */
class Induction extends Anim {
  constructor(parent) { super(parent, { height: 330, label: '磁鐵穿過線圈產生感應電流' }); this.speed = 0.3; this.N = 1; this.pole = 1; this.reset(); }
  reset() { this.t = 0; this.hist = []; this.refresh(); }
  x(t) { return -0.25 + this.speed * t; } // 磁鐵中心的位置（m），線圈在 x = 0
  update() {
    const t = this.t, dt = 1e-3;
    const phi = this.pole * dipoleFlux(this.x(t));
    const e = -this.N * this.pole * (dipoleFlux(this.x(t + dt)) - dipoleFlux(this.x(t - dt))) / (2 * dt);
    this.hist.push([t, phi, e]);
    if (this.x(t) > 0.25) this.reset();
  }
  render(ctx, W, H) {
    const c = this.c, top = 20, mid = 80, sc = (W - 40) / 0.5, cx = W / 2;
    // 線圈
    ctx.strokeStyle = c.warn; ctx.lineWidth = 3;
    for (let i = 0; i < Math.min(8, 2 + this.N); i++) { ctx.beginPath(); ctx.ellipse(cx - 12 + i * 4, mid, 8, 34, 0, 0, Math.PI * 2); ctx.stroke(); }
    // 磁鐵
    const mx = cx + this.x(this.t) * sc;
    ctx.fillStyle = this.pole > 0 ? c.vPos : c.vNeg; ctx.fillRect(mx, mid - 12, 40, 24);
    ctx.fillStyle = this.pole > 0 ? c.vNeg : c.vPos; ctx.fillRect(mx - 40, mid - 12, 40, 24);
    this.text(this.pole > 0 ? 'N' : 'S', mx + 20, mid + 5, { size: 13, weight: 700, align: 'center', color: '#fff' });
    this.text(this.pole > 0 ? 'S' : 'N', mx - 20, mid + 5, { size: 13, weight: 700, align: 'center', color: '#fff' });
    // 檢流計
    // 縱軸固定用「最快速度 0.6 m/s」時的峰值：|dΦ/dx| 最大為 0.8587/R²（在 x = R/2），所以速度加倍時峰值看得出加倍
    const e = this.hist.length ? this.hist[this.hist.length - 1][2] : 0, emax = this.N * 0.6 * 0.8587 / (0.03 ** 2);
    const peak = Math.max(0, ...this.hist.map((h) => Math.abs(h[2])));
    const gx = W - 60, gy = top + 30;
    ctx.strokeStyle = c.text2; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(gx, gy + 20, 28, Math.PI, 0); ctx.stroke();
    const needle = Math.max(-1, Math.min(1, e / emax)) * 1.2;
    ctx.strokeStyle = c.text; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, gy + 20); ctx.lineTo(gx + 26 * Math.sin(needle), gy + 20 - 26 * Math.cos(needle)); ctx.stroke();
    this.text('檢流計', gx, gy + 36, { size: 11, align: 'center', color: c.muted });
    // 圖：磁通量與電動勢
    const gx0 = 50, gy0 = 150, gw = W - 70, gh = (H - gy0 - 30) / 2, T = 0.5 / this.speed;
    const plot = (k, y0, color, label, scale) => {
      ctx.strokeStyle = c.plotGrid; ctx.lineWidth = 1; ctx.strokeRect(gx0, y0, gw, gh - 6);
      ctx.beginPath(); ctx.moveTo(gx0, y0 + (gh - 6) / 2); ctx.lineTo(gx0 + gw, y0 + (gh - 6) / 2); ctx.stroke();
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath();
      this.hist.forEach((h, i) => { const x = gx0 + (h[0] / T) * gw, y = y0 + (gh - 6) / 2 - (h[k] / scale) * ((gh - 6) / 2); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      ctx.stroke();
      this.text(label, gx0 + 4, y0 + 12, { size: 11, color, weight: 700 });
    };
    plot(1, gy0, c.wave, '穿過線圈的磁通量 Φ', 1 / 0.03 * 1.05);
    plot(2, gy0 + gh, c.vPos, `感應電動勢 ε = −N ΔΦ/Δt（峰值 ${peak.toFixed(0)}，相對單位）`, emax * 1.1);
  }
}

/** 發電機：線圈在均勻磁場中轉動，感應電動勢是正弦波。 */
class Generator extends Anim {
  constructor(parent) { super(parent, { height: 280, label: '發電機：轉動的線圈產生交流電' }); this.f = 0.5; this.hist = []; }
  update() { this.hist.push([this.t, Math.sin(2 * Math.PI * this.f * this.t)]); while (this.hist.length && this.hist[0][0] < this.t - 4) this.hist.shift(); }
  render(ctx, W, H) {
    const c = this.c, cx = 90, cy = H / 2, th = 2 * Math.PI * this.f * this.t;
    ctx.fillStyle = c.vPos; ctx.fillRect(cx - 80, cy - 50, 22, 100); ctx.fillStyle = c.vNeg; ctx.fillRect(cx + 58, cy - 50, 22, 100);
    this.text('N', cx - 69, cy + 5, { size: 13, weight: 700, align: 'center', color: '#fff' }); this.text('S', cx + 69, cy + 5, { size: 13, weight: 700, align: 'center', color: '#fff' });
    const w = 46 * Math.cos(th);
    ctx.strokeStyle = c.warn; ctx.lineWidth = 3; ctx.strokeRect(cx - Math.abs(w), cy - 40, 2 * Math.abs(w) || 1, 80);
    this.text('線圈（側看）', cx, cy + 60, { size: 11, align: 'center', color: c.muted });
    const gx = 200, gw = W - gx - 16, gh = H - 60, gy = 30;
    ctx.strokeStyle = c.plotGrid; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh); ctx.beginPath(); ctx.moveTo(gx, gy + gh / 2); ctx.lineTo(gx + gw, gy + gh / 2); ctx.stroke();
    ctx.strokeStyle = c.vPos; ctx.lineWidth = 2; ctx.beginPath();
    const amp = Math.min(1, this.f / 1.5);
    this.hist.forEach(([t, v], i) => { const x = gx + gw - ((this.t - t) / 4) * gw, y = gy + gh / 2 - v * amp * (gh / 2) * 0.95; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    ctx.stroke();
    this.text('輸出電壓（最近 4 秒）：轉越快，頻率越高、電壓越大', gx, gy - 8, { size: 11, color: c.muted });
  }
}

export default {
  id: 'P4-2',
  title: '電流磁效應與電磁感應',
  minutes: 13,
  codes: ['PKc-Vc-3', 'PKc-Vc-4', 'PMc-Vc-2'],
  summary: '電流會產生磁場；磁場變動會產生電場（感應電流）——電與磁是同一件事的兩面',
  bridge: {
    known: '國中：電流的磁效應（安培右手定則）、電磁感應（磁鐵進出線圈產生電流）',
    added: '「變動的磁場產生電場、變動的電場產生磁場」的統一說法；感應電流和「磁通量變化的快慢」有關；發電機、變壓器、無線充電的原理',
  },
  steps: [
    {
      title: '奧斯特：電流會產生磁場',
      html: `
        <p>1820 年，奧斯特發現通電導線旁的指南針會偏轉——<b>電流會產生磁場</b>，第一次把電和磁連在一起。</p>
        <ul>
          <li>長直導線的磁場是一圈圈<b>同心圓</b>；方向用<b>右手</b>判斷：拇指指電流方向，四指彎曲的方向就是磁場方向。</li>
          <li>電流越大、離導線越近，磁場越強（B ∝ I / r）。</li>
          <li>電流反向，磁場也反向。</li>
        </ul>
        <p class="note">指南針指的方向是「導線的磁場＋地磁」合起來的方向。這裡假設地磁水平分量約 3.5 × 10⁻⁵ T（數量級正確即可），所以離導線越近、電流越大，偏得越多。</p>`,
      try: '把電流從 0 加到 10 A：內圈的指南針偏得比外圈多。再把電流反向，所有指南針轉向另一邊。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const o = new Oersted(visual);
        const out = readout(controls);
        const show = () => { out.set(meter('離導線 1.5 cm 的磁場', `${sci(Math.abs(wireB(o.I, 0.015)))} T`) + eq(`B = μ₀I/(2πr)；地磁水平分量約 ${sci(B_EARTH)} T`)); o.refresh(); };
        slider(controls, { label: '電流 I', min: -10, max: 10, step: 1, value: 5, format: (v) => `${v} A`, onInput: (v) => { o.I = v; show(); } });
        show();
        return () => o.destroy();
      },
    },
    {
      title: '法拉第：磁場變動才會產生電流',
      html: `
        <p>既然電能生磁，磁能不能生電？1831 年<b>法拉第</b>發現：磁鐵靜止放在線圈裡，<b>沒有</b>電流；磁鐵<b>移動</b>時才有。關鍵是穿過線圈的磁場（磁通量 Φ）在<b>變化</b>：</p>
        <div class="formula">感應電動勢 ε = −N ΔΦ / Δt　（N：線圈匝數）</div>
        <ul>
          <li>磁鐵移動越快、線圈匝數越多 → 感應電流越大。</li>
          <li>磁鐵靠近時和離開時，電流方向相反（看下面紅線先正後負）。</li>
          <li>現代的說法：<b>變動的磁場會產生電場</b>，電場推動線圈裡的電荷形成電流（PKc-Vc-3）。</li>
        </ul>
        <p class="note">下圖是用磁鐵的磁場公式算出的磁通量，再數值微分得到電動勢。感應電流方向（冷次定律）是延伸內容。</p>`,
      try: '看兩條曲線：磁通量最大時（磁鐵在線圈正中央），電動勢反而是零——因為那一瞬間磁通量「不變」。把速度加倍：電動勢的峰值也加倍。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const ind = new Induction(visual);
        slider(controls, { label: '磁鐵速度', min: 0.1, max: 0.6, step: 0.05, value: 0.3, format: (v) => `${v.toFixed(2)} m/s`, onInput: (v) => { ind.speed = v; ind.reset(); } });
        slider(controls, { label: '線圈匝數 N', min: 1, max: 5, step: 1, value: 1, format: (v) => `${v} 匝（相對）`, onInput: (v) => { ind.N = v; ind.reset(); } });
        choice(controls, { label: '前面的磁極', value: 1, options: [{ value: 1, text: 'N 極在前' }, { value: -1, text: 'S 極在前' }], onChange: (v) => { ind.pole = v; ind.reset(); } });
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '再穿一次', () => ind.reset());
        ind.playButton(r);
        return () => ind.destroy();
      },
    },
    {
      title: '電在生活中的應用：發電機與變壓器',
      html: `
        <p>讓線圈在磁鐵之間<b>轉動</b>，穿過線圈的磁通量不斷變大變小，就產生方向週期性改變的<b>交流電</b>——這就是發電機。火力、水力、風力、核能發電廠，最後都是「讓線圈轉起來」。</p>
        <ul>
          <li><b>發電機</b>：力學能 → 電能（電磁感應）。</li>
          <li><b>馬達</b>：電能 → 力學能（電流在磁場中受力）。</li>
          <li><b>變壓器</b>：交流電讓一邊線圈的磁場不停變化，另一邊線圈感應出不同大小的電壓（只能用在交流電）。</li>
          <li>電磁爐、無線充電、悠遊卡感應：都是「變動的磁場產生電流」。</li>
        </ul>
        <p class="note">臺灣家用電是 110 V、60 Hz：發電機每秒轉出 60 個循環。</p>`,
      try: '把轉速加快：輸出的正弦波變密（頻率高）也變高（電壓大）。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const g = new Generator(visual);
        slider(controls, { label: '轉速', min: 0.2, max: 1.5, step: 0.1, value: 0.5, format: (v) => `${v.toFixed(1)} 圈/秒（慢動作）`, onInput: (v) => { g.f = v; } });
        g.playButton(controls);
        return () => g.destroy();
      },
    },
  ],
  keyPoints: [
    '奧斯特（1820）：電流產生磁場；長直導線的磁場是同心圓，方向由右手定則決定，B ∝ I/r。',
    '法拉第（1831）：穿過線圈的磁通量「變化」才產生感應電流；變化越快、匝數越多，感應電動勢越大。',
    '統一的說法：變動的磁場產生電場、變動的電場產生磁場；所有電磁現象由馬克士威方程式描述。',
    '應用：發電機（力學能→電能）、變壓器（只能用交流電）、電磁爐、無線充電。',
  ],
  exam: {
    tests: [
      '判斷感應電流有無：磁通量有沒有在變（磁鐵靜止 vs 移動、線圈轉動）。',
      '影響感應電流大小的因素：移動快慢、匝數、磁鐵強弱。',
      '電流磁效應：指南針偏轉方向、磁場方向與電流方向的關係。',
      '科學史：奧斯特、法拉第、馬克士威的貢獻（常和 P3-6 一起考）。',
    ],
    traps: [
      '磁鐵靜止在線圈中「沒有」感應電流，即使磁場很強。',
      '磁通量最大的瞬間，感應電動勢可能是零（變化率才重要）。',
      '變壓器只能用在交流電；直流電的磁場不變，不會感應。',
      '法拉第發現的是「磁生電」；「變動的電場產生磁場」是馬克士威補上的。',
    ],
    scope: '必修重點是定性：變動的磁場產生電場（感應電流）。冷次定律的方向判斷、法拉第定律的定量計算屬選修。',
  },
  quiz: [
    { type: 'choice', q: '把磁鐵靜止放在線圈中央不動，線圈中會有感應電流嗎？', options: ['有，而且很大', '有，但很小', '沒有', '要看磁鐵的顏色'], answer: 2, explain: '磁通量沒有變化 → 沒有感應電動勢、沒有感應電流。' },
    { type: 'choice', q: '下列哪一項設備主要利用電磁感應的原理？', options: ['電燈泡', '發電機', '電熱水壺的電熱絲', '乾電池'], answer: 1, explain: '發電機讓線圈在磁場中轉動，磁通量變化產生感應電流。' },
    { type: 'choice', q: '長直導線的電流變為 2 倍，離導線同一距離處的磁場變為幾倍？', options: ['1/2', '1 倍', '2 倍', '4 倍'], answer: 2, explain: 'B ∝ I/r，電流 2 倍 → 磁場 2 倍。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '一個線圈接上檢流計。下列哪些情況，檢流計的指針會偏轉？',
        options: ['把磁鐵快速插入線圈', '磁鐵靜止放在線圈中', '磁鐵在線圈中不動，線圈和磁鐵一起等速移動', '把磁鐵從線圈中抽出', '線圈在磁鐵附近轉動'],
        answer: [0, 3, 4], explain: '只有穿過線圈的磁通量改變時才有感應電流。C 中兩者相對靜止，磁通量不變。',
      },
      {
        type: 'single', q: '下列哪一種裝置「不能」在直流電下正常運作？',
        options: ['直流馬達', '電燈泡', '電熱器', '電解水裝置', '變壓器'],
        answer: 4, explain: '變壓器靠交流電造成的「變動磁場」在另一個線圈感應出電壓；直流電的磁場不變，無法感應。',
      },
      {
        type: 'group', title: '磁鐵穿過線圈',
        stem: '<p>某生讓一根條形磁鐵以固定速度穿過一個線圈，並用電腦記錄線圈兩端的電壓隨時間的變化：磁鐵接近時電壓為正、離開時為負，磁鐵正好在線圈中央時電壓為零。</p>',
        items: [
          { type: 'single', q: '磁鐵正好在線圈中央時，電壓為零的原因最可能是？', options: ['磁鐵在中央時速度為零', '那一瞬間磁鐵的磁場消失了', '線圈的電阻在中央變成無限大', '那一瞬間穿過線圈的磁通量不再變化', '電腦記錄失誤'], answer: 3, explain: '磁通量在中央達到最大值，最大值附近的變化率為零 → 感應電動勢為零。' },
          {
            type: 'multi', q: '若只改變一個條件，下列哪些會使電壓的峰值變大？',
            options: ['讓磁鐵移動得更快', '改用匝數較多的線圈', '改用磁性較弱的磁鐵', '讓磁鐵停在線圈外面不動', '使用磁性較強的磁鐵'],
            answer: [0, 1, 4], explain: '磁通量變化越快（速度大、磁鐵強）、匝數越多，感應電動勢越大。',
          },
        ],
      },
      {
        type: 'single', q: '奧斯特將指南針放在一條南北走向的導線正下方。導線通電後，指南針最可能如何？',
        options: ['不會轉動', '偏轉（N 極偏向東或西方）', '一直旋轉不停', '指向導線', '失去磁性'],
        answer: 1, explain: '電流產生的磁場方向繞著導線，在導線正下方是東西方向，所以指南針會偏轉。',
      },
      {
        type: 'multi', q: '下列敘述哪些正確？',
        options: ['變動的磁場會產生電場', '變動的電場會產生磁場', '靜止的電荷周圍有磁場', '發電機把力學能轉換成電能', '電磁爐利用電流的熱效應直接加熱鍋子底部的電熱絲'],
        answer: [0, 1, 3], explain: '靜止電荷只有電場（C 錯）。電磁爐用快速變化的磁場在鍋底感應出電流（渦電流）加熱鍋子，不是電熱絲（E 錯）。',
      },
    ],
  },
};
