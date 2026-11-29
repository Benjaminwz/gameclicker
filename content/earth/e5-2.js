// content/earth/e5-2.js：E5-2 潮汐、海流與波浪（課綱 EIc-Vc-1、EIc-Vc-2、EIc-Vc-3、EIc-Vc-4）
import { panel, slider, readout, meter, eq, plotStep, Anim } from '../kit.js';

/** 半日潮：月球（週期 12.42 h）和太陽（12 h）兩個分量相加。phase = 月相角（0 = 朔、180 = 望）。 */
export function tideHeight(tHours, phaseDeg, { M2 = 1, S2 = 0.46 } = {}) {
  // 太陽分量的相位：朔望時（月、日、地成一直線）兩者同相 → 大潮；上下弦差 90° 月相 → 兩分量反相 → 小潮
  return M2 * Math.cos((2 * Math.PI * tHours) / 12.42) + S2 * Math.cos((2 * Math.PI * tHours) / 12 - 2 * (phaseDeg * Math.PI) / 180);
}
/** 大小潮的潮差比例：2 × |M2 + S2·e^{i2φ}|。 */
export const tideRange = (phaseDeg, M2 = 1, S2 = 0.46) => 2 * Math.hypot(M2 + S2 * Math.cos(2 * phaseDeg * Math.PI / 180), S2 * Math.sin(2 * phaseDeg * Math.PI / 180));

/** 斯托梅爾（Stommel, 1948）的風驅環流：西邊界的流特別窄而強（黑潮、灣流）。ψ 為流函數。 */
export function gyrePsi(x, y, d = 0.06) {
  return Math.sin(Math.PI * y) * (1 - x - (1 - x) * Math.exp(-x / d)) ;
}

class Gyre extends Anim {
  constructor(parent) {
    super(parent, { height: 300, label: '北太平洋副熱帶環流與黑潮' });
    this.d = 0.06;
    let s = 4; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    this.p = Array.from({ length: 140 }, () => ({ x: rnd() * 0.96 + 0.02, y: rnd() * 0.96 + 0.02 }));
  }
  vel(x, y) {
    const h = 1e-3, psi = (a, b) => gyrePsi(a, b, this.d);
    // 順時針環流：u = −∂ψ/∂y、v = ∂ψ/∂x（座標 y 向北）
    return [-(psi(x, y + h) - psi(x, y - h)) / (2 * h), (psi(x + h, y) - psi(x - h, y)) / (2 * h)];
  }
  update(dt) {
    for (const q of this.p) {
      const [u, v] = this.vel(q.x, q.y);
      q.x += u * dt * 0.02; q.y += v * dt * 0.02;
      if (q.x < 0.005 || q.x > 0.995 || q.y < 0.005 || q.y > 0.995) { q.x = 0.1 + Math.random() * 0.8; q.y = 0.1 + Math.random() * 0.8; }
    }
  }
  render(ctx, W, H) {
    const c = this.c, L = 40, R = W - 20, T = 20, B = H - 30, X = (x) => L + x * (R - L), Y = (y) => B - y * (B - T);
    ctx.fillStyle = 'rgba(80, 150, 230, 0.1)'; ctx.fillRect(L, T, R - L, B - T);
    for (const q of this.p) {
      const [u, v] = this.vel(q.x, q.y), sp = Math.hypot(u, v);
      ctx.fillStyle = sp > 12 ? c.vPos : c.wave; ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), sp > 12 ? 2.6 : 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(120, 160, 90, 0.6)'; ctx.fillRect(10, T, L - 10, B - T);
    this.text('亞洲（西岸）', 14, T + 14, { size: 11, color: c.text });
    ctx.beginPath(); ctx.ellipse(L - 2, Y(0.45), 5, 14, 0, 0, Math.PI * 2); ctx.fill(); this.text('臺灣', L + 8, Y(0.45) + 4, { size: 11, weight: 700, color: c.text });
    this.text('西風 →', W / 2, T + 14, { size: 12, color: c.text2 }); this.text('← 信風（東北信風）', W / 2, B - 6, { size: 12, color: c.text2 });
    this.text('紅點：流速特別快的地方——擠在西邊（黑潮）', W - 10, B + 20, { size: 11, align: 'right', color: c.vPos });
  }
}

/** 波浪接近有岬角的海岸：水淺處波速慢（c = √(gh)），波峰轉彎、能量集中到岬角。 */
class Coast extends Anim {
  constructor(parent) { super(parent, { height: 300, label: '波浪在岬角與海灣的折射' }); this.crests = []; this.timer = 1e9; }
  coastY(x, W, H) { const u = (x / W - 0.5) / 0.16; return H - 40 - 90 * Math.exp(-u * u); } // 中間凸出的岬角
  depth(x, y, W, H) { return Math.max(0.6, (this.coastY(x, W, H) - y) / 14); }
  update(dt) {
    const W = this.W, H = this.H;
    this.timer += dt;
    if (this.timer > 1.6) { this.timer = 0; this.crests.push(Array.from({ length: 90 }, (_, i) => ({ x: (W * i) / 89, y: 8, done: false }))); }
    for (const cr of this.crests) {
      for (let i = 0; i < cr.length; i++) {
        const p = cr[i]; if (p.done) continue;
        const a = cr[Math.max(0, i - 1)], b = cr[Math.min(cr.length - 1, i + 1)];
        let tx = b.x - a.x, ty = b.y - a.y; const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L;
        const nx = -ty, ny = tx; // 指向岸邊（往下）的法線
        const cspd = 9 * Math.sqrt(this.depth(p.x, p.y, W, H));
        p.x += nx * cspd * dt; p.y += ny * cspd * dt;
        if (p.y >= this.coastY(p.x, W, H) - 2) { p.y = this.coastY(p.x, W, H) - 2; p.done = true; }
      }
    }
    this.crests = this.crests.filter((cr) => !cr.every((p) => p.done)).slice(-8);
  }
  render(ctx, W, H) {
    const c = this.c;
    ctx.fillStyle = 'rgba(80, 150, 230, 0.12)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(200, 170, 110, 0.7)'; ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 4) ctx.lineTo(x, this.coastY(x, W, H)); ctx.lineTo(W, H); ctx.fill();
    ctx.strokeStyle = c.wave; ctx.lineWidth = 2;
    for (const cr of this.crests) { ctx.beginPath(); cr.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); }
    this.text('岬角：波浪能量集中 → 侵蝕（海蝕崖、海蝕平台）', W / 2, this.coastY(W / 2, W, H) + 18, { size: 12, align: 'center', weight: 700, color: c.text });
    this.text('海灣：能量分散 → 堆積（沙灘）', 12, H - 10, { size: 12, color: c.text });
  }
}

export default {
  id: 'E5-2',
  title: '潮汐、海流與波浪',
  minutes: 13,
  codes: ['EIc-Vc-1', 'EIc-Vc-2', 'EIc-Vc-3', 'EIc-Vc-4'],
  summary: '潮汐由日、月引力造成，朔望大潮、上下弦小潮；風吹出表面海流；波浪的能量集中在岬角',
  bridge: {
    known: '國中：潮汐與月相、黑潮、波浪的形成',
    added: '大潮小潮的成因（日月引潮力的疊加）；風驅動的表面海流與西邊界的強流（黑潮）；波浪折射與海岸地形；臺灣海峽的潮差',
  },
  steps: [
    {
      title: '潮汐：月亮和太陽一起拉',
      html: `
        <p>月球和太陽的引潮力使海面週期性升降（EIc-Vc-3）。大部分地方一天約有<b>兩次漲潮、兩次退潮</b>（約每 12 小時 25 分一次；月球的分量週期約 12.42 小時）。</p>
        <ul>
          <li><b>大潮</b>：朔（初一）、望（十五）時，日、月、地球大致成一直線，兩者的引潮力相加 → 潮差最大。</li>
          <li><b>小潮</b>：上弦、下弦時，日、月對地球成直角，引潮力部分抵消 → 潮差最小。</li>
        </ul>
        <p><b>臺灣海峽</b>的潮流隨地點不同（EIc-Vc-4）：海峽中段（如臺中港附近）潮差特別大，可達 4–5 公尺；北端、南端較小。</p>
        <p class="note">曲線是月球、太陽兩個半日潮分量的和，太陽分量取月球的約 0.46 倍（常用的平衡潮比例）。</p>`,
      try: '把月相從朔（0°）拉到上弦（90°）：兩天內的潮差從最大變到最小；再到望（180°）又變回大潮。',
      build: plotStep({
        x: { min: 0, max: 48, label: '時間（小時）' },
        y: { min: -1.8, max: 1.8, label: '海面高度（相對）' },
        params: [{ key: 'ph', label: '月相', min: 0, max: 360, step: 15, value: 0, format: (v) => ({ 0: '朔（初一）', 90: '上弦', 180: '望（十五）', 270: '下弦', 360: '朔' }[v] ?? `${v}°`) }],
        draw(g, p) { g.curve((t) => tideHeight(t, p.ph), { label: `潮差 ${tideRange(p.ph).toFixed(2)}`, labelAt: 40 }); },
        readout: (p) => meter('潮差（相對）', `${tideRange(p.ph).toFixed(2)}`) + eq(`大潮 ${tideRange(0).toFixed(2)}、小潮 ${tideRange(90).toFixed(2)}：大潮約是小潮的 ${(tideRange(0) / tideRange(90)).toFixed(1)} 倍`),
      }),
    },
    {
      title: '風吹出海流：為什麼黑潮又窄又快',
      html: `
        <p>表面海流主要由<b>盛行風</b>吹動（EIc-Vc-1）。北太平洋低緯吹東北信風、中緯吹西風，加上地球自轉，形成<b>順時針</b>的副熱帶環流。</p>
        <p>環流在大洋<b>西側</b>特別窄、特別強——這就是<b>黑潮</b>：沿著臺灣東岸往北流的暖流，流速快、水溫高、鹽度高、清澈（營養鹽少，看起來深藍）。黑潮對臺灣的氣候、漁業都有影響。</p>
        <p>冬季東北季風時，<b>中國沿岸流</b>（冷水）會沿臺灣海峽往南流。</p>
        <p class="note">流場用斯托梅爾（1948）的風驅環流解，西邊界流的寬度由滑桿控制。它說明了「為什麼強流在西邊」，但不是真實的海流資料。</p>`,
      try: '看紅點：流速最快的部分全擠在左（西）邊。把西邊界層調寬，強流就散開變慢。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const gy = new Gyre(visual);
        slider(controls, { label: '西邊界層寬度', min: 0.03, max: 0.3, step: 0.01, value: 0.06, format: (v) => v.toFixed(2), onInput: (v) => { gy.d = v; } });
        gy.playButton(controls);
        return () => gy.destroy();
      },
    },
    {
      title: '波浪與海岸地形',
      html: `
        <p>波浪主要是<b>風吹海面</b>形成的（EIc-Vc-2）。接近岸邊時，水變淺、波速變慢（淺水波速 ∝ √水深），波峰會轉彎（折射，和 P3-3 一樣的道理）：</p>
        <ul>
          <li>波浪向<b>岬角</b>集中 → 能量集中、侵蝕旺盛 → 海蝕崖、海蝕平台。</li>
          <li>在<b>海灣</b>發散 → 能量較小 → 泥沙堆積成沙灘。</li>
        </ul>
        <p>長期下來，曲折的海岸會被「磨平」。</p>
        <p class="note">每一道波峰是一串點，每個點沿著波峰的法線方向以 √(水深) 的速度前進（一步步算出來的）。</p>`,
      try: '看波峰接近岸邊時怎麼彎：正對岬角的部分先慢下來，兩側的波峰往岬角包過去。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const co = new Coast(visual);
        co.playButton(controls);
        const out = readout(controls);
        out.set(eq('淺水波速 c = √(gh)：水越淺越慢 → 波峰往淺處（岬角）彎'));
        return () => co.destroy();
      },
    },
  ],
  keyPoints: [
    '潮汐由月球與太陽的引潮力造成；多數地方一天約兩次漲退潮（約每 12 小時 25 分）。',
    '大潮：朔、望（日月地成一直線）；小潮：上、下弦（成直角）。',
    '表面海流主要由盛行風驅動；北太平洋副熱帶環流為順時針，西側的黑潮又窄又強。',
    '黑潮沿臺灣東岸北流，屬於暖流；冬季中國沿岸流沿臺灣海峽南下。',
    '波浪由風吹海面形成；在岬角集中侵蝕、在海灣發散堆積。臺灣海峽中段潮差大。',
  ],
  exam: {
    tests: [
      '月相與大潮、小潮的對應；潮位曲線判讀（漲退潮次數、時間）。',
      '海流的成因與臺灣附近的海流（黑潮、中國沿岸流）的特性與季節。',
      '岬角侵蝕、海灣堆積等海岸地形的成因。',
      '臺灣海峽各地潮差的差異。',
    ],
    traps: [
      '朔「和」望都是大潮（不是只有滿月）。',
      '黑潮是暖流、往北流；中國沿岸流是冷流，冬季才明顯。',
      '岬角的波浪能量「集中」→ 侵蝕；海灣「發散」→ 堆積。',
      '漲潮的時間每天約延後 50 分鐘（月球的周期）。',
    ],
    scope: 'EIc-Vc-1～4：海流、波浪、潮汐、臺灣海峽的潮流。潮汐曲線、環流與波浪折射都是示意模型。',
  },
  quiz: [
    { type: 'choice', q: '下列哪一個月相時最可能出現大潮？', options: ['朔（初一）', '上弦', '下弦', '月相與潮汐無關'], answer: 0, explain: '朔、望時日月地成一直線，引潮力相加。' },
    { type: 'choice', q: '流經臺灣東岸的黑潮，下列敘述何者正確？', options: ['由南往北流的暖流', '由北往南流的冷流', '只在冬季出現', '水溫比周圍海水低'], answer: 0, explain: '黑潮是北太平洋副熱帶環流的西邊界流，由南往北，溫暖。' },
    { type: 'choice', q: '波浪接近海岸時，能量最容易集中在哪裡？', options: ['岬角', '海灣', '平直的沙灘', '外海深水區'], answer: 0, explain: '波峰折射往淺處（岬角）彎，能量集中。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於潮汐，下列敘述哪些正確？',
        options: ['主要由月球與太陽的引潮力造成', '朔與望時常出現大潮', '上弦與下弦時常出現小潮', '大部分地方一天只有一次漲潮', '月球的引潮力比太陽大'],
        answer: [0, 1, 2, 4], explain: '大部分地方一天約兩次漲退潮（D 錯）。月球雖小但近，引潮力約為太陽的兩倍多（E 對）。',
      },
      {
        type: 'group', title: '潮位紀錄',
        stem: '<p>某港口某日的潮位紀錄顯示：最高潮出現在 03:10 與 15:35，最低潮出現在 09:20 與 21:45。</p>',
        items: [
          { type: 'single', q: '該港口這天的潮汐屬於哪一種類型？', options: ['一天四次漲潮', '一天一次漲、一次退（全日潮）', '沒有潮汐', '一天兩次漲、兩次退（半日潮）', '無法判斷'], answer: 3, explain: '兩次高潮、兩次低潮，間隔約 12 小時 25 分。' },
          { type: 'number', q: '兩次最高潮相隔約幾小時？（以小時表示，到小數第二位）', answer: (15 * 60 + 35 - (3 * 60 + 10)) / 60, tol: 0.01, unit: '小時', explain: '15:35 − 03:10 = 12 小時 25 分 ≈ 12.42 小時。' },
        ],
      },
      {
        type: 'multi', q: '關於臺灣附近的海流，下列敘述哪些正確？',
        options: ['黑潮流經臺灣東岸，向北流動', '黑潮屬於暖流', '冬季東北季風時，中國沿岸流沿臺灣海峽南下', '表面海流主要由盛行風驅動', '黑潮的營養鹽豐富，所以海水呈綠色'],
        answer: [0, 1, 2, 3], explain: '黑潮營養鹽少、浮游生物少，海水深藍（E 錯）。',
      },
      {
        type: 'single', q: '某海岸有凸出的岬角與內凹的海灣，經長期波浪作用後，最可能出現哪一種地形組合？',
        options: ['岬角越來越凸出', '岬角形成沙灘，海灣形成海蝕崖', '兩處都形成沙灘', '兩處都形成海蝕崖', '岬角形成海蝕崖，海灣形成沙灘'],
        answer: 4, explain: '岬角能量集中 → 侵蝕；海灣能量發散 → 堆積。',
      },
    ],
  },
};
