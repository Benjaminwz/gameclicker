// content/physics/p2-1.js：P2-1 從亞里斯多德到伽利略（課綱 PEb-Vc-1、PEb-Vc-2）
import { panel, slider, toggle, readout, button, meter, eq, Anim } from '../kit.js';
import { fall, terminalV, sAt, g0 } from '../../sim/mechanics.js';

const DEG = Math.PI / 180;
// 兩顆球（質量 kg、半徑 m）
export const BALLS = { bowl: { m: 6, r: 0.11, name: '保齡球 6 kg' }, pong: { m: 0.0027, r: 0.02, name: '乒乓球 2.7 g' } };
const area = (b) => Math.PI * b.r * b.r;

/** 兩顆球從 20 m 高同時放手，數值積分 m dv/dt = mg − ½ρC_dAv²。 */
class DropRace extends Anim {
  constructor(parent) {
    super(parent, { height: 320, label: '保齡球和乒乓球同時落下' });
    this.h = 20; this.air = true; this.reset();
  }
  reset() { this.t = 0; this.st = Object.fromEntries(Object.keys(BALLS).map((k) => [k, { y: 0, v: 0, land: null }])); this.refresh(); }
  update(dt) {
    for (const [k, s] of Object.entries(this.st)) {
      if (s.land !== null) continue;
      const b = BALLS[k], kd = this.air ? (0.5 * 1.2 * 0.47 * area(b)) / b.m : 0;
      for (let i = 0; i < 10; i++) { const d = dt / 10; s.v += (g0 - kd * s.v * s.v) * d; s.y += s.v * d; }
      if (s.y >= this.h) { s.y = this.h; s.land = this.t; }
    }
    if (Object.values(this.st).every((s) => s.land !== null) && this.t > Math.max(...Object.values(this.st).map((s) => s.land)) + 1.5) this.reset();
  }
  render(ctx, W, H) {
    const c = this.c, top = 30, bot = H - 30, Y = (y) => top + (y / this.h) * (bot - top);
    ctx.fillStyle = c.surface2; ctx.fillRect(0, bot, W, H - bot);
    for (let m = 0; m <= this.h; m += 5) { ctx.fillStyle = c.muted; ctx.fillRect(18, Y(m), 6, 1); this.text(`${m} m`, 28, Y(m) + 4, { size: 10, color: c.muted }); }
    Object.entries(this.st).forEach(([k, s], i) => {
      const x = W * (0.42 + i * 0.3), b = BALLS[k];
      ctx.fillStyle = i ? c.wave2 : c.wave;
      ctx.beginPath(); ctx.arc(x, Y(s.y) - (i ? 6 : 12), i ? 6 : 12, 0, Math.PI * 2); ctx.fill();
      this.text(b.name, x, 16, { size: 12, weight: 700, align: 'center', color: c.text });
      this.text(s.land !== null ? `落地 ${s.land.toFixed(2)} s` : `${s.v.toFixed(1)} m/s`, x, H - 10, { size: 12, align: 'center', color: i ? c.wave2 : c.wave, weight: 600 });
    });
    this.text(this.air ? '有空氣' : '真空', W - 12, 16, { size: 12, align: 'right', weight: 700, color: this.air ? c.text2 : c.good });
  }
}

/** 斜面實驗：每隔相同時間標一次位置。為了簡單，球當成無摩擦地「滑」下（a = g sinθ）。 */
class Ramp extends Anim {
  constructor(parent) { super(parent, { height: 300, label: '伽利略的斜面實驗' }); this.theta = 8; this.tick = 0.5; this.t = 0; }
  get a() { return g0 * Math.sin(this.theta * DEG); }
  get L() { return 4; } // 斜面長 4 m
  update() { if (sAt(this.a, this.t) > this.L + 1.5) this.t = 0; }
  marks() { const out = []; for (let k = 1; sAt(this.a, k * this.tick) <= this.L; k++) out.push(sAt(this.a, k * this.tick)); return out; }
  render(ctx, W, H) {
    const c = this.c, th = this.theta * DEG;
    const x0 = 40, y0 = 40, sc = Math.min((W - 80) / (this.L * Math.cos(th)), (H - 90) / Math.max(0.3, this.L * Math.sin(th)));
    const P = (s) => [x0 + s * Math.cos(th) * sc, y0 + s * Math.sin(th) * sc];
    const [ex, ey] = P(this.L);
    ctx.strokeStyle = c.text2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(ex, ey); ctx.lineTo(x0, ey); ctx.stroke();
    const ms = this.marks();
    let prev = 0;
    ms.forEach((s, i) => {
      const [x, y] = P(s);
      ctx.strokeStyle = c.vPos; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 6 * Math.sin(th), y + 6 * Math.cos(th) - 14); ctx.lineTo(x + 6 * Math.sin(th), y + 6 * Math.cos(th) + 0); ctx.stroke();
      this.text(`${((s - prev) / ms[0]).toFixed(1)}`, x, y - 16, { size: 11, align: 'center', color: c.vPos, weight: 700, bg: true });
      prev = s;
    });
    const s = Math.min(this.L, sAt(this.a, this.t));
    const [bx, by] = P(s);
    ctx.fillStyle = c.wave; ctx.beginPath(); ctx.arc(bx - 9 * Math.sin(th), by - 9 * Math.cos(th), 9, 0, Math.PI * 2); ctx.fill();
    this.text(`每 ${this.tick} 秒標一次：每段距離是第一段的幾倍（紅字）`, 12, H - 10, { size: 12, color: c.text2 });
  }
}

/** 雙斜面：左邊放手，右邊斜面越平，球滾得越遠（沒摩擦時都回到原來的高度）。 */
class TwoRamps extends Anim {
  constructor(parent) { super(parent, { height: 260, label: '伽利略的雙斜面理想實驗' }); this.right = 30; this.mu = 0; this.reset(); }
  reset() { this.t = 0; this.s = 0; this.v = 0; this.phase = 'down'; this.maxH = 0; this.refresh(); }
  update(dt) {
    const left = 30 * DEG, right = this.right * DEG, n = 20;
    for (let i = 0; i < n; i++) {
      const d = dt / n;
      if (this.phase === 'down') {
        this.v += g0 * (Math.sin(left) - this.mu * Math.cos(left)) * d; this.s += this.v * d;
        if (this.s >= 2) { this.phase = right > 0 ? 'up' : 'flat'; this.s = 0; }
      } else if (this.phase === 'up') {
        this.v -= g0 * (Math.sin(right) + this.mu * Math.cos(right)) * d;
        if (this.v <= 0) { this.v = 0; this.phase = 'stop'; } else this.s += this.v * d;
        this.maxH = this.s * Math.sin(right);
      } else if (this.phase === 'flat') {
        this.v = Math.max(0, this.v - g0 * this.mu * d); this.s += this.v * d;
        if (this.v === 0) this.phase = 'stop';
      }
    }
    if (this.phase === 'stop' && (this.stopAt ??= this.t) && this.t - this.stopAt > 1.5) { this.stopAt = null; this.reset(); }
    if (this.phase === 'flat' && this.s > 40) this.reset();
  }
  render(ctx, W, H) {
    const c = this.c, h0 = 2 * Math.sin(30 * DEG), sc = (H - 70) / h0;
    const bx = W * 0.3, by = H - 30, left = 30 * DEG, right = this.right * DEG;
    ctx.strokeStyle = c.text2; ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(bx - 2 * Math.cos(left) * sc, by - h0 * sc); ctx.lineTo(bx, by);
    const far = right > 0 ? Math.min(W - bx - 10, (h0 / Math.tan(right)) * sc + 20) : W - bx - 10;
    ctx.lineTo(bx + far, by - (right > 0 ? far * Math.tan(right) : 0)); ctx.stroke();
    ctx.strokeStyle = c.good; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(10, by - h0 * sc); ctx.lineTo(W - 10, by - h0 * sc); ctx.stroke(); ctx.setLineDash([]);
    this.text('出發的高度', W - 12, by - h0 * sc - 6, { size: 11, align: 'right', color: c.good });
    let x, y;
    if (this.phase === 'down') { x = bx - (2 - this.s) * Math.cos(left) * sc; y = by - (2 - this.s) * Math.sin(left) * sc; }
    else if (this.phase === 'flat' || (this.phase === 'stop' && right === 0)) { x = bx + Math.min(this.s * sc, W - bx - 12); y = by; }
    else { x = bx + this.s * Math.cos(right) * sc; y = by - this.s * Math.sin(right) * sc; }
    ctx.fillStyle = c.wave; ctx.beginPath(); ctx.arc(x, y - 8, 8, 0, Math.PI * 2); ctx.fill();
    if (right > 0) this.text(`右邊最高爬到 ${(this.maxH / h0 * 100).toFixed(0)}% 的出發高度`, 12, 18, { size: 12, color: c.text, weight: 600 });
    else this.text(this.mu === 0 ? '右邊是水平面、又沒有摩擦：球會一直滾下去（慣性）' : '水平面＋摩擦：球慢慢停下', 12, 18, { size: 12, color: c.text, weight: 600 });
  }
}

export default {
  id: 'P2-1',
  title: '從亞里斯多德到伽利略',
  minutes: 12,
  codes: ['PEb-Vc-1', 'PEb-Vc-2'],
  summary: '重的東西掉得比較快嗎？伽利略用實驗和推理推翻了兩千年的直覺，也發現了慣性',
  bridge: {
    known: '國中：自由落體、加速度；生活經驗是羽毛比石頭掉得慢',
    added: '亞里斯多德的運動觀、伽利略的斜面實驗（距離 ∝ 時間²）與理想實驗（慣性）——學測愛考這段科學史的推理',
  },
  steps: [
    {
      title: '重的一定掉得快嗎？',
      html: `
        <p><b>亞里斯多德</b>（西元前 4 世紀）認為：重的物體天生落得快，落下的快慢和重量成正比；而且物體要一直有東西推它才會動。這和日常經驗很像（石頭比羽毛快），所以被相信了將近兩千年。</p>
        <p><b>伽利略</b>（16–17 世紀）用推理反駁：把一重一輕的石頭綁在一起——輕的會拖慢重的，整體應該比重的慢；但綁起來後總重更大，又應該比重的快。兩個結論互相矛盾，所以「越重越快」不成立。</p>
        <p>我們看到羽毛掉得慢，是因為<b>空氣阻力</b>，不是因為它輕。</p>
        <p class="note">動畫用真實的空氣阻力（½ρC<sub>D</sub>Av²）一步一步算出兩顆球的速度。</p>`,
      try: '先在有空氣時看：乒乓球慢一點落地，而且很快就到不了更快的速度（終端速度）。再關掉空氣：兩顆一起落地。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const race = new DropRace(visual);
        toggle(controls, { label: '有空氣（關掉 = 真空）', value: true, onChange: (v) => { race.air = v; race.reset(); show(); } });
        const out = readout(controls);
        const show = () => {
          const rho = race.air ? 1.2 : 0;
          const tb = fall(20, { m: BALLS.bowl.m, area: area(BALLS.bowl), rho }).t, tp = fall(20, { m: BALLS.pong.m, area: area(BALLS.pong), rho }).t;
          out.set(meter('保齡球落地', `${tb.toFixed(2)} s`) + meter('乒乓球落地', `${tp.toFixed(2)} s`) +
            eq(race.air ? `乒乓球的終端速度約 ${terminalV(BALLS.pong.m, area(BALLS.pong)).toFixed(1)} m/s；保齡球重 2000 多倍，卻沒有快 2000 倍` : `真空中 t = √(2h/g) = √(2×20/9.8) ≈ ${Math.sqrt(40 / g0).toFixed(2)} s，和質量無關`));
        };
        show();
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '重新放手', () => race.reset());
        race.playButton(r);
        return () => race.destroy();
      },
    },
    {
      title: '斜面實驗：距離和時間的平方成正比',
      html: `
        <p>自由落體太快、當時沒有碼表，伽利略就讓球從<b>很緩的斜面</b>滾下，把運動「放慢」來量（用水鐘計時）。</p>
        <p>他發現：在連續相等的時間間隔裡，球走的距離比是 <b>1 : 3 : 5 : 7 …</b>（奇數比），所以從靜止開始的總距離比是 1 : 4 : 9 : 16 …</p>
        <div class="formula">距離 ∝ 時間²　→　這是「等加速度運動」：s = ½at²</div>
        <p>把斜面越抬越陡，規律不變，只是加速度變大；推到 90° 就是自由落體——所以自由落體也是等加速度運動。這是用實驗加上<b>外推</b>得到結論。</p>
        <p class="note">動畫把球當成無摩擦地滑下（a = g sinθ）。真實滾動的球加速度比較小，但「距離 ∝ 時間²」不變。</p>`,
      try: '看紅字：每一段都是第一段的 1、3、5、7 倍。把角度調大，每段都變長，但比例完全一樣。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const ramp = new Ramp(visual);
        const out = readout(controls);
        const show = () => {
          const ms = ramp.marks();
          out.set(meter('加速度 a = g sinθ', `${ramp.a.toFixed(2)} m/s²`) + eq(`各時間點的總距離：${ms.map((s) => s.toFixed(2)).join('、')} m`) +
            eq(`總距離比 ${ms.map((s) => (s / ms[0]).toFixed(1)).join(' : ')}（= 1² : 2² : 3² …）`));
        };
        slider(controls, { label: '斜面角度', min: 3, max: 20, step: 1, value: 8, format: (v) => `${v}°`, onInput: (v) => { ramp.theta = v; ramp.t = 0; show(); } });
        show();
        ramp.playButton(controls);
        return () => ramp.destroy();
      },
    },
    {
      title: '理想實驗：沒有摩擦，球會一直走下去',
      html: `
        <p>伽利略再想像：球從左邊斜面滾下，衝上右邊斜面。如果<b>完全沒有摩擦</b>，球會爬回原來的高度。</p>
        <ul>
          <li>右邊斜面越平，球要走越遠才能爬回那個高度。</li>
          <li>右邊變成<b>水平</b>：永遠爬不到原來的高度——球就<b>一直等速走下去</b>。</li>
        </ul>
        <p>結論：物體不需要力來「維持」運動；運動會停下來，是因為摩擦等外力。這就是<b>慣性</b>的概念，後來成為牛頓第一運動定律（P2-2）。</p>
        <p>這種實驗沒辦法真的做到（不可能完全沒摩擦），靠的是<b>推理</b>——叫「理想實驗」或「思想實驗」。</p>`,
      try: '把右邊斜面角度一路調到 0°：球越走越遠。再打開一點摩擦，看它在水平面上停下來。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const tr = new TwoRamps(visual);
        slider(controls, { label: '右邊斜面', min: 0, max: 60, step: 1, value: 30, format: (v) => `${v}°`, onInput: (v) => { tr.right = v; tr.reset(); } });
        slider(controls, { label: '摩擦係數', min: 0, max: 0.2, step: 0.01, value: 0, format: (v) => v.toFixed(2), onInput: (v) => { tr.mu = v; tr.reset(); } });
        tr.playButton(controls);
        return () => tr.destroy();
      },
    },
  ],
  keyPoints: [
    '亞里斯多德：重的落得快、運動需要持續的推動；這些看法來自日常觀察，沒有經過控制實驗。',
    '伽利略：用推理（綁在一起的兩顆石頭）和實驗反駁「越重越快」；沒有空氣阻力時，物體落下快慢和質量無關。',
    '斜面實驗：相等時間間隔的距離比 1:3:5:7，總距離 ∝ 時間² → 等加速度運動，外推到自由落體。',
    '理想實驗：沒有摩擦時，物體會一直運動下去 → 慣性（牛頓第一定律的前身）。',
  ],
  exam: {
    tests: [
      '科學史：亞里斯多德、伽利略各自的主張，以及伽利略用了什麼方法（實驗、推理、外推、理想實驗）。',
      '由連續相等時間的位移比 1:3:5:7 判斷等加速度；由 s ∝ t² 讀數據表。',
      '空氣阻力讓輕的物體落得慢；真空中（如月球）羽毛和鐵鎚一起落地。',
    ],
    traps: [
      '伽利略「沒有」主張重的掉得快；他是推翻這個說法的人。',
      '「位移比 1:3:5」是<b>每一段</b>的距離；從起點算的<b>總</b>距離比是 1:4:9。',
      '羽毛落得慢是空氣阻力造成的，不是重力比較小造成「加速度本質不同」。',
      '理想實驗不是「做不出來所以不科學」：它是用推理延伸實驗結果。',
    ],
    scope: 'PEb-Vc-1、2 著重在「觀察與思辯的歷程」。等加速度公式 s = ½at² 是國中已學的工具，學測可能拿來判讀數據。',
  },
  quiz: [
    { type: 'choice', q: '伽利略的斜面實驗中，球從靜止滾下，第 1 秒內走了 0.2 m，則第 3 秒內（第 2 秒末到第 3 秒末）走了多少？', options: ['0.6 m', '1.0 m', '1.8 m', '0.2 m'], answer: 1, explain: '連續相等時間的距離比 1:3:5，第 3 秒內是 5 × 0.2 = 1.0 m。' },
    { type: 'number', q: '真空中，物體從靜止自由落下 2 秒，落下的距離是多少公尺？（g = 9.8 m/s²）', answer: sAt(9.8, 2), unit: 'm', explain: 's = ½gt² = ½ × 9.8 × 2² = 19.6 m。' },
    { type: 'choice', q: '伽利略的雙斜面理想實驗，最主要推論出什麼？', options: ['重的物體落得比較快', '物體不受外力時會保持原來的運動狀態', '斜面越陡，球越慢', '摩擦力和速度成正比'], answer: 1, explain: '右斜面越平球走越遠，水平時會一直走下去 → 慣性。' },
  ],
  practice: {
    items: [
      {
        type: 'single', q: '下列關於亞里斯多德對運動的看法，何者正確？',
        options: ['在真空中所有物體落下的加速度相同', '物體要持續受到推動才能保持運動', '物體的運動狀態只會因外力而改變', '落體運動是等加速度運動', '輕重不同的物體同時落地'],
        answer: 1, explain: '亞里斯多德認為運動需要持續的推動、重的落得快。A、C、D、E 都是伽利略或牛頓之後的觀點。',
      },
      {
        type: 'multi', q: '關於伽利略研究落體運動的方法，下列敘述哪些正確？',
        options: ['利用斜面「放慢」運動，以便測量時間', '用邏輯推理找出「越重越快」說法中的矛盾', '用精密的電子碼表直接量自由落體的時間', '由斜面實驗的結果外推到自由落體', '他證明了重的物體在空氣中一定落得比較慢'],
        answer: [0, 1, 3], explain: '當時沒有精準的計時器（用水鐘）（C 錯）。他主張沒有空氣阻力時落下快慢與重量無關，不是重的比較慢（E 錯）。',
      },
      {
        type: 'group', title: '斜面上的數據',
        stem: '<p>某生重做伽利略的斜面實驗，讓小球從斜面頂端由靜止釋放，每隔 0.5 秒記錄小球從頂端走過的總距離：</p>',
        figure(box) {
          const a = 0.8;
          box.innerHTML = `<table><thead><tr><th>時間（s）</th><th>0.5</th><th>1.0</th><th>1.5</th><th>2.0</th></tr></thead><tbody><tr><th>總距離（cm）</th>${[0.5, 1, 1.5, 2].map((t) => `<td>${(sAt(a, t) * 100).toFixed(0)}</td>`).join('')}</tr></tbody></table>`;
        },
        items: [
          { type: 'single', q: '在 1.0 s 到 1.5 s 之間，小球走了多少 cm？', options: ['10', '20', '30', '50', '90'], answer: 3, explain: '90 − 40 = 50 cm；也可以用奇數比：第三段是第一段（10 cm）的 5 倍。' },
          { type: 'number', q: '依此數據，小球沿斜面的加速度約為多少 m/s²？', answer: 0.8, unit: 'm/s²', explain: 's = ½at²：0.1 m = ½ × a × 0.5² → a = 0.8 m/s²（任一組數據都相同）。' },
          {
            type: 'multi', q: '關於這組數據，下列推論哪些合理？',
            options: ['總距離與時間的平方成正比', '小球做等速度運動', '相等時間間隔內的位移比為 1:3:5:7', '若斜面更陡，加速度會變大', '若改用較重的小球，總距離與時間的關係就不再是平方關係'],
            answer: [0, 2, 3], explain: '10:40:90:160 = 1:4:9:16 ∝ t²（A）；每段 10:30:50:70 = 1:3:5:7（C）；等加速度不是等速度（B 錯）；角度變大加速度變大（D）；平方關係和球的質量無關（E 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '太空人在月球（幾乎沒有大氣）上同時從同一高度放開一根羽毛和一把鐵鎚，結果最可能是？',
        options: ['鐵鎚先落地', '羽毛先落地', '兩者同時落地', '羽毛會飄在空中', '鐵鎚落下，羽毛往上飄'],
        answer: 2, explain: '沒有空氣阻力時，落下的加速度都是當地的重力加速度，和質量無關。（1971 年阿波羅 15 號的太空人真的做過這個示範。）',
      },
      {
        type: 'written', points: 3,
        q: '伽利略的雙斜面理想實驗：小球從左斜面滾下，再滾上右斜面。請說明他如何由此推論出「物體不需要力來維持運動」。',
        ref: '沒有摩擦時，小球會滾上右斜面、回到原來的高度。右斜面越平緩，小球要走越遠才能到達原高度；當右斜面變成水平，小球永遠到不了原高度，就會一直以相同速度運動下去。所以運動不需要力來維持，使物體停下的是摩擦等外力。',
        rubric: ['沒有摩擦時小球會回到原來的高度', '右斜面越平，走得越遠；水平時會一直運動下去', '結論：運動不需要力維持，停下是因為摩擦等外力'],
      },
    ],
  },
};
