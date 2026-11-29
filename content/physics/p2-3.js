// content/physics/p2-3.js：P2-3 常見的力：彈力、正向力、摩擦力（課綱 PEb-Vc-5）
import { panel, slider, readout, button, meter, eq, Anim } from '../kit.js';
import { pull, incline, springX, g0 } from '../../sim/mechanics.js';

const DEG = Math.PI / 180;

/** 掛重物的彈簧＋旁邊的 F–x 圖。 */
class Spring extends Anim {
  constructor(parent) { super(parent, { height: 300, label: '彈簧掛重物：伸長量與彈力', still: true }); this.k = 20; this.m = 0.2; }
  render(ctx, W, H) {
    const c = this.c, F = this.m * g0, x = springX(F, this.k), sx = 80, top = 24, L0 = 70, pxm = 600;
    const len = L0 + x * pxm;
    ctx.fillStyle = c.text2; ctx.fillRect(sx - 40, top - 8, 80, 8);
    ctx.strokeStyle = c.wave; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, top);
    const n = 14; for (let i = 1; i <= n; i++) ctx.lineTo(sx + (i % 2 ? 12 : -12), top + (len * i) / (n + 1));
    ctx.lineTo(sx, top + len); ctx.stroke();
    ctx.fillStyle = c.wave2; ctx.fillRect(sx - 18, top + len, 36, 26);
    this.text(`${(this.m * 1000).toFixed(0)} g`, sx, top + len + 17, { size: 11, align: 'center', color: '#fff', weight: 700 });
    ctx.strokeStyle = c.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(sx + 22, top + L0); ctx.lineTo(sx + 60, top + L0); ctx.stroke(); ctx.setLineDash([]);
    this.text(`伸長 x = ${(x * 100).toFixed(1)} cm`, sx + 30, top + L0 + (x * pxm) / 2 + 4, { size: 12, color: c.accentInk, weight: 700 });
    // F–x 圖
    const gx = W * 0.45, gy = 30, gw = W - gx - 20, gh = H - 70, Fmax = 10, Xmax = 0.5;
    ctx.strokeStyle = c.text2; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
    ctx.strokeStyle = c.wave; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, gy + gh);
    const xe = Math.min(Xmax, Fmax / this.k); ctx.lineTo(gx + (xe / Xmax) * gw, gy + gh - (this.k * xe / Fmax) * gh); ctx.stroke();
    ctx.fillStyle = c.wave2; ctx.beginPath(); ctx.arc(gx + (Math.min(x, Xmax) / Xmax) * gw, gy + gh - (Math.min(F, Fmax) / Fmax) * gh, 5, 0, Math.PI * 2); ctx.fill();
    this.text('彈力 F（N）', gx + 4, gy - 8, { size: 11, color: c.muted });
    this.text('伸長量 x（m）', gx + gw, gy + gh + 16, { size: 11, align: 'right', color: c.muted });
    this.text(`斜率 = k = ${this.k} N/m`, gx + gw - 4, gy + 14, { size: 12, align: 'right', color: c.wave, weight: 700 });
  }
}

/** 用彈簧秤水平拉木塊：拉力慢慢加大，看摩擦力怎麼變（右邊畫摩擦力–拉力圖）。 */
class Pull extends Anim {
  constructor(parent) { super(parent, { height: 300, label: '拉木塊：靜摩擦力與動摩擦力' }); this.m = 2; this.muS = 0.5; this.muK = 0.3; this.reset(); }
  reset() { this.t = 0; this.x = 0; this.v = 0; this.pts = []; this.refresh(); }
  get F() { return Math.min(16, 2.5 * this.t); } // 拉力每秒增加 2.5 N
  update(dt) {
    const r = pull(this.F, this);
    if (r.sliding) { this.v += r.a * dt; this.x += this.v * dt; }
    this.pts.push([this.F, r.f, r.sliding]);
    if (this.t > 8) this.reset();
  }
  render(ctx, W, H) {
    const c = this.c, r = pull(this.F, this), fy = 100;
    ctx.fillStyle = c.surface2; ctx.fillRect(0, fy, W, 10);
    const bx = 60 + ((this.x * 40) % (W * 0.4));
    ctx.fillStyle = c.wave; ctx.fillRect(bx, fy - 40, 60, 40);
    this.text(`${this.m} kg`, bx + 30, fy - 16, { size: 12, align: 'center', color: '#fff', weight: 700 });
    this.arrow(bx + 60, fy - 22, bx + 66 + this.F * 5, fy - 22, { color: c.vPos, width: 3 });
    this.text(`拉力 ${this.F.toFixed(1)} N`, bx + 70 + this.F * 5, fy - 28, { size: 12, color: c.vPos, weight: 700 });
    this.arrow(bx, fy - 6, bx - 4 - r.f * 5, fy - 6, { color: c.wave2, width: 3 });
    this.text(`摩擦 ${r.f.toFixed(1)} N`, bx - 8 - r.f * 5, fy + 26, { size: 12, color: c.wave2, weight: 700 });
    this.text(r.sliding ? '滑動中：動摩擦力 = μk N（固定）' : '還沒動：靜摩擦力 = 拉力', 12, 20, { size: 13, weight: 700, color: c.text });
    const gx = 50, gy = 140, gw = W - 70, gh = H - gy - 30, Fm = 16, fm = 12;
    ctx.strokeStyle = c.text2; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
    ctx.strokeStyle = c.wave2; ctx.lineWidth = 2; ctx.beginPath();
    this.pts.forEach(([F, f], i) => { const x = gx + (F / Fm) * gw, y = gy + gh - (f / fm) * gh; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    ctx.stroke();
    const N = this.m * g0;
    for (const [v, lab] of [[this.muS * N, `最大靜摩擦 μs N = ${(this.muS * N).toFixed(1)} N`], [this.muK * N, `動摩擦 μk N = ${(this.muK * N).toFixed(1)} N`]]) {
      const y = gy + gh - (v / fm) * gh;
      ctx.strokeStyle = c.muted; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + gw, y); ctx.stroke(); ctx.setLineDash([]);
      this.text(lab, gx + gw - 4, y - 4, { size: 11, align: 'right', color: c.muted, bg: true });
    }
    this.text('摩擦力（N）', gx + 4, gy - 6, { size: 11, color: c.muted });
    this.text('拉力（N）', gx + gw, gy + gh + 16, { size: 11, align: 'right', color: c.muted });
  }
}

/** 斜面上的木塊：受力圖、會不會滑。 */
class Slope extends Anim {
  constructor(parent) { super(parent, { height: 300, label: '斜面上木塊的受力', still: true }); this.theta = 20; this.m = 2; this.muS = 0.5; this.muK = 0.4; }
  render(ctx, W, H) {
    const c = this.c, th = this.theta * DEG, r = incline(th, this);
    const x0 = 30, y0 = H - 30, L = W - 60;
    ctx.fillStyle = c.surface2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + L, y0); ctx.lineTo(x0 + L, y0 - L * Math.tan(th)); ctx.closePath(); ctx.fill();
    const s = L * 0.55, bx = x0 + s, by = y0 - s * Math.tan(th), sc = 4;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(-th);
    ctx.fillStyle = c.wave; ctx.fillRect(-26, -36, 52, 36); ctx.restore();
    const cx = bx - 18 * Math.sin(th), cy = by - 18 * Math.cos(th);
    const W_ = this.m * g0;
    this.arrow(cx, cy, cx, cy + W_ * sc, { color: c.text, width: 2.5 });
    this.text(`重力 mg = ${W_.toFixed(1)} N`, cx + 6, cy + W_ * sc + 4, { size: 11, color: c.text, weight: 700, bg: true });
    this.arrow(cx, cy, cx - Math.sin(th) * r.N * sc, cy - Math.cos(th) * r.N * sc, { color: c.good, width: 2.5 });
    this.text(`正向力 N = ${r.N.toFixed(1)} N`, cx - Math.sin(th) * r.N * sc - 4, cy - Math.cos(th) * r.N * sc - 6, { size: 11, color: c.good, weight: 700, align: 'right', bg: true });
    this.arrow(cx, cy, cx + Math.cos(th) * r.f * sc, cy - Math.sin(th) * r.f * sc, { color: c.wave2, width: 2.5 });
    this.text(`摩擦 ${r.f.toFixed(1)} N`, cx + Math.cos(th) * r.f * sc + 6, cy - Math.sin(th) * r.f * sc, { size: 11, color: c.wave2, weight: 700, bg: true });
    this.text(r.sliding ? `會下滑：a = ${r.a.toFixed(2)} m/s²` : '靜止（靜摩擦力剛好平衡下滑分力）', 12, 20, { size: 13, weight: 700, color: r.sliding ? c.bad : c.good });
  }
}

export default {
  id: 'P2-3',
  title: '常見的力：彈力、正向力、摩擦力',
  minutes: 12,
  codes: ['PEb-Vc-5'],
  summary: '彈簧的彈力和伸長量成正比；正向力和摩擦力是接觸面「回應」出來的力',
  bridge: {
    known: '國中：虎克定律、摩擦力的大小與接觸面的性質、正向力有關',
    added: '靜摩擦力會「隨拉力調整」、最大靜摩擦力大於動摩擦力；斜面上把重力分解；用受力圖判斷物體會不會動',
  },
  steps: [
    {
      title: '彈力：虎克定律',
      html: `
        <p>彈簧被拉長（或壓縮）時，會產生想回到原長的<b>彈力</b>。在彈性限度內：</p>
        <div class="formula">F = k x　　（k：彈力常數，單位 N/m；x：伸長量）</div>
        <p>掛的重物越重，伸長量越大，F–x 圖是一條<b>通過原點的直線</b>，斜率就是 k。k 越大的彈簧越「硬」。</p>
        <p>彈簧秤就是利用這個原理：伸長量和力成正比，刻度才會是等間隔的。超過彈性限度，彈簧就回不去了，比例關係也不成立。</p>`,
      try: '把重物從 100 g 加到 400 g，伸長量變 4 倍；再換一條 k 比較大的彈簧，同樣的重物伸長變少。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const sp = new Spring(visual);
        const out = readout(controls);
        const show = () => { const F = sp.m * g0; out.set(meter('彈力 = 重物的重量', `${F.toFixed(2)} N`) + eq(`x = F / k = ${F.toFixed(2)} ÷ ${sp.k} = ${(springX(F, sp.k) * 100).toFixed(1)} cm`)); sp.refresh(); };
        slider(controls, { label: '重物', min: 0.05, max: 0.5, step: 0.05, value: 0.2, format: (v) => `${(v * 1000).toFixed(0)} g`, onInput: (v) => { sp.m = v; show(); } });
        slider(controls, { label: '彈力常數 k', min: 10, max: 60, step: 5, value: 20, format: (v) => `${v} N/m`, onInput: (v) => { sp.k = v; show(); } });
        show();
        return () => sp.destroy();
      },
    },
    {
      title: '摩擦力：還沒動、剛要動、已經在滑',
      html: `
        <p>用彈簧秤水平拉放在地上的木塊，拉力慢慢加大：</p>
        <ul>
          <li><b>還沒動</b>：摩擦力 = 拉力（靜摩擦力會跟著拉力變大，剛好抵銷）。</li>
          <li><b>剛要動</b>：靜摩擦力達到最大值 <b>f<sub>s,max</sub> = μ<sub>s</sub> N</b>。</li>
          <li><b>滑動後</b>：變成動摩擦力 <b>f<sub>k</sub> = μ<sub>k</sub> N</b>，大小固定，通常比最大靜摩擦力小——所以「推動之後比較省力」。</li>
        </ul>
        <p>N 是<b>正向力</b>：接觸面垂直推回物體的力。水平地面上 N = mg；摩擦力和接觸面積大小大致無關，和 N 與表面性質有關。</p>`,
      try: '看右下的圖：摩擦力先沿著 45° 斜線上升（= 拉力），到最大靜摩擦後突然掉到動摩擦的高度。把質量加倍，兩條虛線都變兩倍。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const pl = new Pull(visual);
        slider(controls, { label: '質量 m', min: 1, max: 3, step: 0.5, value: 2, format: (v) => `${v} kg`, onInput: (v) => { pl.m = v; pl.reset(); } });
        slider(controls, { label: '靜摩擦係數 μs', min: 0.2, max: 0.8, step: 0.05, value: 0.5, format: (v) => v.toFixed(2), onInput: (v) => { pl.muS = v; pl.muK = Math.min(pl.muK, v); pl.reset(); } });
        slider(controls, { label: '動摩擦係數 μk', min: 0.1, max: 0.6, step: 0.05, value: 0.3, format: (v) => v.toFixed(2), onInput: (v) => { pl.muK = Math.min(v, pl.muS); pl.reset(); } });
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '重來', () => pl.reset());
        pl.playButton(r);
        return () => pl.destroy();
      },
    },
    {
      title: '斜面上的木塊：把重力拆成兩個方向',
      html: `
        <p>木塊在斜角 θ 的斜面上，重力 mg 可以拆成：</p>
        <ul>
          <li>垂直斜面：mg cosθ，被<b>正向力</b>抵銷 → N = mg cosθ（比在平地上小）。</li>
          <li>沿斜面向下：mg sinθ，由<b>摩擦力</b>抵抗。</li>
        </ul>
        <p>只要 mg sinθ ≤ μ<sub>s</sub> mg cosθ（也就是 tanθ ≤ μ<sub>s</sub>）木塊就不會滑；角度更大就滑下，加速度 a = g(sinθ − μ<sub>k</sub> cosθ)。</p>
        <p class="note">注意：會不會滑只看 tanθ 和 μs，和質量無關。</p>`,
      try: '慢慢加大角度，找出木塊開始下滑的角度（μs = 0.5 時約 26.6°）。再改質量：臨界角不變。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const sl = new Slope(visual);
        const out = readout(controls);
        const show = () => { const th = sl.theta * DEG, r = incline(th, sl); out.set(eq(`下滑分力 mg sinθ = ${r.down.toFixed(2)} N；最大靜摩擦 μs·mg cosθ = ${(sl.muS * r.N).toFixed(2)} N`) + eq(`臨界角 tanθ = μs → θ = ${(Math.atan(sl.muS) / DEG).toFixed(1)}°`)); sl.refresh(); };
        slider(controls, { label: '斜面角度 θ', min: 0, max: 45, step: 1, value: 20, format: (v) => `${v}°`, onInput: (v) => { sl.theta = v; show(); } });
        slider(controls, { label: '質量 m', min: 1, max: 4, step: 0.5, value: 2, format: (v) => `${v} kg`, onInput: (v) => { sl.m = v; show(); } });
        slider(controls, { label: '靜摩擦係數 μs', min: 0.1, max: 0.9, step: 0.05, value: 0.5, format: (v) => v.toFixed(2), onInput: (v) => { sl.muS = v; sl.muK = Math.min(sl.muK, v); show(); } });
        show();
        return () => sl.destroy();
      },
    },
  ],
  keyPoints: [
    '虎克定律：彈性限度內 F = kx；F–x 圖是過原點的直線，斜率為 k。',
    '正向力：接觸面垂直推物體的力；水平面上 N = mg，斜面上 N = mg cosθ。',
    '靜摩擦力隨外力調整，最大值 μs N；動摩擦力 μk N 固定，一般 μk < μs。',
    '摩擦力大小和正向力、接觸面性質有關，和接觸面積大致無關。',
    '斜面上不滑動的條件 tanθ ≤ μs，與質量無關。',
  ],
  exam: {
    tests: [
      '彈簧：由 F–x 圖求 k、比較兩條彈簧的軟硬；掛重物求伸長量。',
      '拉木塊的摩擦力–拉力圖：判讀最大靜摩擦、動摩擦、何時開始滑。',
      '受力分析：畫出物體受的力（重力、正向力、摩擦力、彈力），判斷合力與運動。',
    ],
    traps: [
      '靜摩擦力不一定等於 μs N：還沒滑時它等於外力，μs N 只是「最大值」。',
      '斜面上的正向力是 mg cosθ，不是 mg。',
      '摩擦力的方向和「相對運動（或趨勢）」相反，不一定和運動方向相反（走路時地面給腳的摩擦力向前）。',
      '彈簧串聯、並聯的定量計算不在必修範圍，但「同樣的力，k 越大伸長越少」要會。',
    ],
    scope: 'PEb-Vc-5 是「摩擦力、正向力、彈力等常見的作用力」。斜面的力分解是常見的情境題工具。',
  },
  quiz: [
    { type: 'number', q: '一條彈力常數 50 N/m 的彈簧，受 2 N 的拉力時伸長多少公分？', answer: springX(2, 50) * 100, unit: 'cm', explain: 'x = F/k = 2 ÷ 50 = 0.04 m = 4 cm。' },
    { type: 'choice', q: '用 3 N 的水平力推一個靜止的木箱，木箱沒有動。此時木箱受到的靜摩擦力是多少？', options: ['0 N', '3 N', '大於 3 N', '等於 μs mg'], answer: 1, explain: '沒有動 → 合力為零 → 靜摩擦力剛好等於推力 3 N。' },
    { type: 'choice', q: '同一個木塊放在斜面上，斜面角度變大（木塊仍靜止），正向力如何變化？', options: ['變大', '變小', '不變'], answer: 1, explain: 'N = mg cosθ，θ 變大 → cosθ 變小 → 正向力變小。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '兩條彈簧',
        stem: '<p>甲、乙兩條彈簧分別掛上不同質量的砝碼，測得彈力 F 與伸長量 x 的關係如下表（都在彈性限度內）：</p>',
        figure(box) {
          box.innerHTML = `<table><thead><tr><th>F（N）</th><th>1.0</th><th>2.0</th><th>3.0</th></tr></thead><tbody><tr><th>甲的 x（cm）</th><td>2.0</td><td>4.0</td><td>6.0</td></tr><tr><th>乙的 x（cm）</th><td>5.0</td><td>10.0</td><td>15.0</td></tr></tbody></table>`;
        },
        items: [
          { type: 'number', q: '甲彈簧的彈力常數為多少 N/m？', answer: 1.0 / 0.02, unit: 'N/m', explain: 'k = F/x = 1.0 N ÷ 0.020 m = 50 N/m。' },
          {
            type: 'multi', q: '關於甲、乙兩條彈簧，下列敘述哪些正確？',
            options: ['乙的彈力常數是 20 N/m', '甲比乙「硬」', '以 F 為縱軸、x 為橫軸作圖，乙的直線斜率較大', '兩條彈簧都掛 4.0 N，乙伸長 20 cm', '彈力和伸長量的平方成正比'],
            answer: [0, 1, 3], explain: '乙：1.0 ÷ 0.05 = 20 N/m（A）；k 甲 > k 乙，甲較硬（B）；F–x 圖斜率 = k，甲較大（C 錯）；4.0 ÷ 20 = 0.2 m（D）；F ∝ x（E 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '用逐漸增大的水平力拉放在地上的木塊。下列關於摩擦力的敘述何者正確？',
        options: ['木塊還沒動時，摩擦力為零', '木塊還沒動時，摩擦力隨拉力增加而增加', '木塊開始滑動後，摩擦力隨拉力增加而增加', '最大靜摩擦力一定小於動摩擦力', '摩擦力大小與木塊的質量無關'],
        answer: 1, explain: '靜摩擦力隨拉力調整（B）；滑動後是固定的動摩擦力（C 錯）；一般 μs > μk（D 錯）；摩擦力與正向力（和質量有關）成正比（E 錯）。',
      },
      {
        type: 'single', q: '一個 2 kg 的木塊靜止在斜角 30° 的斜面上（g = 10 m/s²）。木塊受到的靜摩擦力大小為何？',
        options: ['0 N', '10 N', '17.3 N', '20 N', '無法判斷，需知道 μs'],
        answer: 1, explain: '靜止 → 摩擦力平衡下滑分力 mg sin30° = 2 × 10 × 0.5 = 10 N。不需要 μs（它只決定「最大」能到多少）。',
      },
      {
        type: 'multi', q: '人在地面上向前走路時，下列敘述哪些正確？',
        options: ['腳向後蹬地，地面給腳向前的摩擦力', '地面給腳的摩擦力方向與人前進方向相反', '若地面完全沒有摩擦，人很難往前走', '腳對地面的摩擦力向後', '地面給人的正向力與人的重力是作用力與反作用力'],
        answer: [0, 2, 3], explain: '腳相對地面有向後滑的趨勢，靜摩擦力向前（A、D 是一對作用與反作用力）。正向力與重力都作用在人身上，是平衡力（E 錯）。',
      },
      {
        type: 'number', q: '質量 5 kg 的木箱放在水平地面，μs = 0.4、μk = 0.3（g = 10 m/s²）。以 25 N 水平拉它，木箱的加速度為多少 m/s²？',
        answer: pull(25, { m: 5, muS: 0.4, muK: 0.3, g: 10 }).a, unit: 'm/s²', explain: '最大靜摩擦 0.4 × 50 = 20 N < 25 N → 會滑；動摩擦 0.3 × 50 = 15 N，a = (25 − 15) ÷ 5 = 2 m/s²。',
      },
    ],
  },
};
