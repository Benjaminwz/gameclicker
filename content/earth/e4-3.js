// content/earth/e4-3.js：E4-3 風、颱風與聖嬰（課綱 EIb-Vc-5、EIb-Vc-6、EIb-Vc-7、EMd-Vc-1、EMd-Vc-2、EMd-Vc-3）
import { panel, slider, choice, toggle, readout, button, meter, eq, Anim } from '../kit.js';

/**
 * 北半球的空氣塊：氣壓梯度力（指向低壓）＋科氏力（垂直速度、往右偏）＋摩擦力（和速度反向）。
 * dv/dt = G − f k×v − r v。一開始靜止，最後：沒有摩擦 → 平行等壓線吹（地轉風）；有摩擦 → 斜斜吹向低壓。
 */
export function windStep(s, dt, { G = 1, f = 1, r = 0 } = {}) {
  // 等壓線水平（東西向），低壓在北方：梯度力 = (0, +G)；科氏力（北半球）= f × (vy, −vx)
  const ax = f * s.vy - r * s.vx, ay = G - f * s.vx - r * s.vy;
  return { x: s.x + s.vx * dt, y: s.y + s.vy * dt, vx: s.vx + ax * dt, vy: s.vy + ay * dt };
}

class Wind extends Anim {
  // r：摩擦。高空也留一點點（0.15）：完全沒有摩擦的空氣塊會一直「慣性振盪」停不下來（真實大氣靠其他過程調整）
  constructor(parent) { super(parent, { height: 300, label: '氣壓梯度力、科氏力與摩擦力' }); this.r = 0.15; this.reset(); }
  reset() { this.t = 0; this.s = { x: 0, y: 0, vx: 0, vy: 0 }; this.path = [[0, 0]]; this.refresh(); }
  update(dt) {
    for (let i = 0; i < 20; i++) this.s = windStep(this.s, (dt * 2) / 20, { r: this.r });
    this.path.push([this.s.x, this.s.y]);
    if (this.t > 13) this.reset();
  }
  render(ctx, W, H) {
    const c = this.c, sc = 22, ox = 50, oy = H - 50;
    for (let k = 0; k < 6; k++) { const y = oy - k * 45; ctx.strokeStyle = c.plotGrid; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(W - 10, y); ctx.stroke(); this.text(`${1012 - k * 2} hPa`, W - 12, y - 4, { size: 10, align: 'right', color: c.muted }); }
    this.text('低壓（北）', W / 2, 16, { size: 12, align: 'center', weight: 700, color: c.vNeg }); this.text('高壓（南）', W / 2, H - 8, { size: 12, align: 'center', weight: 700, color: c.vPos });
    ctx.strokeStyle = c.wave; ctx.lineWidth = 2.5; ctx.beginPath();
    this.path.forEach(([x, y], i) => { const px = ox + x * sc, py = oy - y * sc; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); });
    ctx.stroke();
    const px = ox + this.s.x * sc, py = oy - this.s.y * sc, sp = Math.hypot(this.s.vx, this.s.vy);
    ctx.fillStyle = c.wave; ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
    // 三個力的箭頭
    const F = (fx, fy, col, name) => { this.arrow(px, py, px + fx * 28, py - fy * 28, { color: col, width: 2.5 }); this.text(name, px + fx * 30 + 4, py - fy * 30, { size: 11, weight: 700, color: col, bg: true }); };
    F(0, 1, c.vNeg, '梯度力');
    if (sp > 0.05) { F(this.s.vy, -this.s.vx, c.wave2, '科氏力'); if (this.r > 0.1) F(-this.r * this.s.vx * 2, -this.r * this.s.vy * 2, c.muted, '摩擦'); }
    const ang = (Math.atan2(this.s.vy, this.s.vx) * 180) / Math.PI;
    this.text(`風向和等壓線的夾角：${Math.abs(ang).toFixed(0)}°`, 12, 34, { size: 12, color: c.text, weight: 600, bg: true });
  }
}

/** 颱風被太平洋高壓「引導」：高壓周圍順時針的氣流把颱風往西推，繞到高壓西緣再往北轉。 */
class Steer extends Anim {
  constructor(parent) { super(parent, { height: 320, label: '太平洋高壓引導颱風的路徑' }); this.hx = 0.75; this.reset(); }
  reset() { this.t = 0; this.p = { x: 0.9, y: 0.25 }; this.path = [[0.9, 0.25]]; this.refresh(); }
  update(dt) {
    const hx = this.hx, hy = 0.5;
    for (let i = 0; i < 10; i++) {
      const dx = this.p.x - hx, dy = this.p.y - hy, r = Math.hypot(dx, dy) + 0.05;
      // 高壓周圍的順時針環流（北半球）：速度 ∝ (dy, −dx)。高壓北側（中緯度）改由西風主導，所以那裡的環流逐漸淡出
      const w = 0.35 * Math.exp(-((r - 0.32) ** 2) / 0.06) * (dy > 0 ? Math.max(0, 1 - dy / 0.18) : 1);
      let vx = (w * dy) / r, vy = (-w * dx) / r;
      vy += 0.02; vx -= 0.01;                              // 颱風本身緩慢往西北漂移（示意）
      vx += 0.35 * Math.max(0, this.p.y - 0.62);           // 中緯度的西風：北轉之後被往東北帶走
      this.p.x += vx * dt * 0.25; this.p.y += vy * dt * 0.25; // 資料座標 y 向上（北）
    }
    this.path.push([this.p.x, this.p.y]);
    if (this.t > 14 || this.p.x < 0.02 || this.p.x > 1.02 || this.p.y > 0.98) this.reset();
  }
  render(ctx, W, H) {
    const c = this.c, X = (x) => x * W, Y = (y) => H - y * H;
    ctx.fillStyle = 'rgba(80, 150, 230, 0.12)'; ctx.fillRect(0, 0, W, H);
    // 陸地示意：左上是亞洲大陸、臺灣
    ctx.fillStyle = 'rgba(120, 160, 90, 0.5)'; ctx.fillRect(0, 0, X(0.18), Y(0.35)); ctx.beginPath(); ctx.ellipse(X(0.27), Y(0.55), 7, 18, 0.2, 0, Math.PI * 2); ctx.fill();
    this.text('臺灣', X(0.27) + 10, Y(0.55), { size: 11, color: c.text }); this.text('亞洲大陸', 8, 18, { size: 11, color: c.text });
    ctx.strokeStyle = c.vPos; ctx.lineWidth = 1.5;
    for (const rr of [0.12, 0.22, 0.32]) { ctx.beginPath(); ctx.ellipse(X(this.hx), Y(0.5), rr * W, rr * H, 0, 0, Math.PI * 2); ctx.stroke(); }
    this.text('H 太平洋高壓', X(this.hx), Y(0.5) + 5, { size: 14, weight: 700, align: 'center', color: c.vPos });
    ctx.strokeStyle = c.wave3; ctx.lineWidth = 2.5; ctx.beginPath();
    this.path.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.stroke();
    this.text('🌀', X(this.p.x) - 9, Y(this.p.y) + 7, { size: 18 });
  }
}

/** 赤道太平洋的剖面：信風強弱決定暖水堆積的位置與斜溫層的傾斜。 */
class Nino extends Anim {
  constructor(parent) { super(parent, { height: 260, label: '聖嬰現象：赤道太平洋剖面', still: true }); this.trade = 1; }
  render(ctx, W, H) {
    const c = this.c, top = 50, bot = H - 30, tw = this.trade;
    // 海面溫度沿經度：西暖東冷，信風越弱越平
    for (let x = 0; x < W; x++) {
      const u = x / W, sst = 28 - (1 - u) * 0 - u * 4 * tw - (1 - tw) * 0.5 * (1 - u);
      const t = (sst - 22) / 8;
      ctx.fillStyle = `rgb(${Math.round(60 + 190 * t)}, ${Math.round(110 + 40 * (1 - t))}, ${Math.round(220 - 160 * t)})`;
      ctx.fillRect(x, top, 1.2, 24);
    }
    // 斜溫層（暖水層的底）：信風強時西深東淺
    ctx.strokeStyle = c.text; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = 0; x <= W; x += 4) { const u = x / W, d = 60 + (1 - u) * 70 * tw + u * 20 * (1 - tw) + 15 * (1 - tw); const y = top + 24 + d * (bot - top - 24) / 160; if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.stroke();
    this.text('斜溫層（暖水層底部）', W / 2, bot - 4, { size: 11, align: 'center', color: c.text2 });
    this.text('西太平洋（印尼、澳洲）', 8, top - 8, { size: 12, color: c.text }); this.text('東太平洋（秘魯）', W - 8, top - 8, { size: 12, align: 'right', color: c.text });
    const n = Math.max(1, Math.round(4 * tw));
    for (let i = 0; i < n; i++) this.arrow(W * 0.75 - i * 60, 24, W * 0.75 - i * 60 - 40, 24, { color: c.wave, width: 2 });
    this.text(tw > 0.7 ? '正常：信風強，暖水堆在西邊，東邊冷水湧升' : tw > 0.35 ? '信風減弱' : '聖嬰：信風很弱，暖水東移，秘魯外海湧升減弱、變暖', W / 2, 18, { size: 12, align: 'center', weight: 700, color: c.text, bg: true });
  }
}

export default {
  id: 'E4-3',
  title: '風、天氣圖、颱風與聖嬰',
  minutes: 14,
  codes: ['EIb-Vc-5', 'EIb-Vc-6', 'EIb-Vc-7', 'EMd-Vc-1', 'EMd-Vc-2', 'EMd-Vc-3'],
  summary: '風由氣壓梯度力推動、被科氏力轉向、被摩擦力減速；颱風的路徑由太平洋高壓引導',
  bridge: {
    known: '國中：高氣壓、低氣壓、等壓線；颱風的基本認識',
    added: '氣壓梯度力、科氏力、摩擦力如何決定風向；天氣圖判讀；颱風形成條件、結構與路徑；聖嬰現象',
  },
  steps: [
    {
      title: '三個力決定風往哪吹',
      html: `
        <p>大氣的水平運動主要受三個力影響（EIb-Vc-5）：</p>
        <ul>
          <li><b>氣壓梯度力</b>：由高壓指向低壓，等壓線越密越大（風越強）。</li>
          <li><b>科氏力</b>：地球自轉造成的偏向效果，<b>北半球向右偏</b>、南半球向左偏；永遠垂直於運動方向，赤道上為零。</li>
          <li><b>摩擦力</b>：近地面才明顯，和風向相反，使風速變小。</li>
        </ul>
        <p>結果：高空（摩擦小）的風最後<b>平行等壓線</b>吹（地轉風）；近地面的風會<b>斜穿等壓線吹向低壓</b>。所以北半球低氣壓周圍的風是<b>逆時針</b>吹入、高氣壓是<b>順時針</b>吹出。</p>
        <p class="note">空氣塊的軌跡用 dv/dt = 梯度力 + 科氏力 + 摩擦力 一步步算出（單位經過簡化）。</p>`,
      try: '先看高空（摩擦很小）：空氣從靜止被推向北，越跑越往右偏，繞幾個彎後幾乎平行等壓線（夾角很小）。再勾「近地面」：最後的風斜斜地吹向低壓。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const w = new Wind(visual);
        toggle(controls, { label: '近地面（摩擦力大）；不勾 = 高空（摩擦很小）', value: false, onChange: (v) => { w.r = v ? 0.45 : 0.15; w.reset(); } });
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '重新出發', () => w.reset());
        w.playButton(r);
        const out = readout(controls);
        out.set(eq('北半球：科氏力指向運動方向的右邊；最後梯度力、科氏力（與摩擦力）達成平衡'));
        return () => w.destroy();
      },
    },
    {
      title: '颱風：形成、結構與路徑',
      html: `
        <p><b>形成條件</b>（EMd-Vc-1）：海水溫度高（約 26.5 °C 以上）提供大量水氣與潛熱；離赤道有一段距離（約 5° 以上，才有足夠的科氏力讓氣流旋轉）；高低空風速差小。</p>
        <p><b>結構</b>（EMd-Vc-2）：螺旋狀雲帶，中心<b>氣壓最低</b>；颱風眼內下沉氣流、風雨小；眼牆的雲最高、風雨最強。北半球的颱風逆時針旋轉。</p>
        <p><b>路徑</b>（EMd-Vc-3）：颱風主要被<b>太平洋高壓</b>引導——沿著高壓的南緣往西走，繞到高壓西緣後往北轉。高壓向西伸展得多，颱風就容易西行侵臺或到華南；高壓偏東，颱風容易提早北轉。不同路徑對臺灣各地的風雨影響不同（例如颱風北邊的東北風、颱風過後的西南氣流）。</p>
        <p class="note">右圖的環流是示意：用高壓周圍的順時針氣流加上一點往西北的漂移，把颱風一步步「推」出路徑。</p>`,
      try: '把太平洋高壓往西拉（伸展到臺灣附近）：颱風一路西行。往東收：颱風提早往北轉。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const st = new Steer(visual);
        slider(controls, { label: '太平洋高壓中心', min: 0.5, max: 0.95, step: 0.01, value: 0.75, format: (v) => (v < 0.65 ? '偏西（伸展）' : v > 0.85 ? '偏東（減弱東退）' : '中間'), onInput: (v) => { st.hx = v; st.reset(); } });
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '重新出發', () => st.reset());
        st.playButton(r);
        return () => st.destroy();
      },
    },
    {
      title: '聖嬰現象：大氣和海洋一起變',
      html: `
        <p>正常年份，赤道太平洋吹<b>東風（信風）</b>，把溫暖的表層海水推到西太平洋堆積；東太平洋（秘魯外海）則有冷水<b>湧升</b>，帶來營養鹽，漁獲豐富。</p>
        <p><b>聖嬰</b>（EIb-Vc-7）：信風減弱，暖水往東流，東太平洋海溫異常升高、湧升減弱（漁獲減少）；降雨區跟著東移——秘魯可能洪水、印尼和澳洲可能乾旱。這是<b>大氣與海洋的交互作用</b>影響天氣、造成氣候變化的例子。</p>
        <p class="note">剖面是示意：信風強度決定暖水在東西的分布與斜溫層的傾斜，數值不是觀測資料。</p>`,
      try: '把信風從「強」慢慢調到「很弱」：東邊的海面變暖，斜溫層從西深東淺變得平坦。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const n = new Nino(visual);
        slider(controls, { label: '信風強度', min: 0.1, max: 1, step: 0.05, value: 1, format: (v) => (v > 0.7 ? '強（正常）' : v > 0.35 ? '減弱' : '很弱（聖嬰）'), onInput: (v) => { n.trade = v; n.refresh(); } });
        return () => n.destroy();
      },
    },
  ],
  keyPoints: [
    '水平風受氣壓梯度力（高壓→低壓）、科氏力（北半球向右偏）、摩擦力（近地面）影響。',
    '高空風平行等壓線（地轉風）；近地面風斜穿等壓線吹向低壓。北半球低壓逆時針吹入、高壓順時針吹出。',
    '天氣圖由各地觀測資料繪成；等壓線越密，風越強。',
    '颱風形成：暖海水（約 26.5 °C 以上）、足夠的科氏力；結構：螺旋雲帶、中心氣壓最低、颱風眼；路徑受太平洋高壓引導。',
    '聖嬰：信風減弱，暖水東移，東太平洋增溫、湧升減弱，全球天氣受影響。',
  ],
  exam: {
    tests: [
      '天氣圖判讀：高低壓位置、風向、等壓線疏密與風速、鋒面。',
      '北半球高、低壓的風向（順、逆時針；吹入、吹出）。',
      '颱風的形成條件、結構、路徑與對臺灣各地的影響。',
      '聖嬰現象的海氣交互作用（常配海溫距平圖）。',
    ],
    traps: [
      '科氏力只改變風向、不改變風速；赤道上科氏力為零，所以颱風不在赤道附近形成。',
      '南半球偏向「左」，低壓順時針旋轉。',
      '颱風眼內風雨小，最強的風雨在眼牆。',
      '聖嬰是東太平洋「變暖」、信風「減弱」。',
    ],
    scope: 'EIb-Vc-5～7、EMd-Vc-1～3。風的軌跡、颱風路徑與聖嬰剖面都是示意模型。',
  },
  quiz: [
    { type: 'choice', q: '北半球近地面低氣壓中心附近的風，風向如何？', options: ['逆時針方向吹入', '順時針方向吹入', '逆時針方向吹出', '順時針方向吹出'], answer: 0, explain: '風吹向低壓並向右偏，形成逆時針吹入。' },
    { type: 'choice', q: '颱風很少在赤道附近（緯度 5° 以內）形成，主要原因是？', options: ['那裡的科氏力太小', '海水溫度太低', '太陽輻射太弱', '那裡沒有水氣'], answer: 0, explain: '赤道附近科氏力接近零，氣流不易形成旋轉。' },
    { type: 'choice', q: '聖嬰年時，赤道東太平洋（秘魯外海）的海面溫度通常？', options: ['比正常高', '比正常低', '和正常一樣', '先降後升'], answer: 0, explain: '信風減弱，暖水東移、冷水湧升減弱 → 海溫偏高。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於影響風的力，下列敘述哪些正確？',
        options: ['氣壓梯度力由高壓指向低壓', '北半球的科氏力使運動方向向右偏', '摩擦力在高空比近地面更明顯', '等壓線越密，氣壓梯度力越大', '科氏力會使風速變大'],
        answer: [0, 1, 3], explain: '摩擦力在近地面明顯（C 錯）；科氏力垂直於運動方向，只改變方向（E 錯）。',
      },
      {
        type: 'group', title: '颱風',
        stem: '<p>某颱風在西太平洋形成後向西北移動。氣象報告指出太平洋高壓勢力強盛並向西伸展到臺灣東方海面。</p>',
        items: [
          { type: 'single', q: '此颱風最可能的路徑是？', options: ['向東移回太平洋中部', '立刻向東北轉向日本', '停留原地不動', '向南移到赤道', '持續向西或西北移動，可能侵臺或進入華南'], answer: 4, explain: '高壓強且向西伸展，颱風沿其南緣、西南緣持續西行。' },
          {
            type: 'multi', q: '關於颱風的結構，下列敘述哪些正確？',
            options: ['颱風中心的氣壓最低', '颱風眼內為下沉氣流，風雨較小', '北半球的颱風呈順時針旋轉', '颱風的雲系呈螺旋狀', '眼牆附近的風雨最強'],
            answer: [0, 1, 3, 4], explain: '北半球颱風是逆時針旋轉（C 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '聖嬰現象發生時，下列何者最可能發生？',
        options: ['全球天氣完全不受影響', '赤道太平洋的信風增強', '西太平洋的海溫明顯升高', '東太平洋的海溫明顯降低', '秘魯外海冷水湧升減弱，漁獲減少'],
        answer: 4, explain: '信風減弱 → 暖水東移、湧升減弱 → 營養鹽減少、漁獲減少。',
      },
      {
        type: 'single', q: '在天氣圖上，甲地附近的等壓線比乙地密集，可推論？',
        options: ['乙地的風速比較大', '甲地的氣壓比較高', '甲地的氣溫比較低', '甲地的風速比較大', '兩地風速一樣'],
        answer: 3, explain: '等壓線越密，氣壓梯度力越大，風越強。',
      },
    ],
  },
};
