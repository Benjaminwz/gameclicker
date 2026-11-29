// content/earth/e2-1.js：E2-1 地震波與地球的分層（課綱 EFa-Vc-1、EFa-Vc-2）
import { panel, choice, readout, meter, eq, plotStep, Anim } from '../kit.js';
import { quakeDistance } from '../../sim/earth.js';

const R = 6371, CMB = 3480, ICB = 1220; // 地表、核幔邊界、內外核邊界（距地心 km）
/**
 * 波速隨深度變化（km/s）：地函取 PREM 地球模型的大約值（上部地函增加得快、下部地函較緩），外核 P 波從 8.0 往下增加。
 * S 波在液態外核速度為 0。為了讓主要的陰影區清楚，省略了內核界面（它造成的微弱反射波，正是雷曼在 1936 年發現內核的線索）。
 */
const PM = [[0, 8.0], [410, 8.9], [660, 10.2], [2200, 13.3], [2891, 13.6]];
const SM = [[0, 4.5], [410, 4.9], [660, 5.6], [2200, 7.0], [2891, 7.25]];
const prof = (pts, depth) => {
  for (let i = 1; i < pts.length; i++) if (depth <= pts[i][0]) { const [d0, v0] = pts[i - 1], [d1, v1] = pts[i]; return v0 + ((depth - d0) * (v1 - v0)) / (d1 - d0); }
  return pts[pts.length - 1][1];
};
export function vAt(r, kind) {
  if (r > CMB) return prof(kind === 'P' ? PM : SM, R - r);
  return kind === 'P' ? 8.0 + ((CMB - r) * (11.2 - 8.0)) / CMB : 0;
}

/**
 * 球對稱介質中的射線：射線參數 p = r sin(i) / v 沿路徑守恆（在不連續面上就是司乃耳定律）。
 * 從震源以出射角 i₀ 往下發出，一步步走，回傳路徑與到達地表時的震央角距（度）；S 波進入外核就停止。
 */
export function traceRay(i0Deg, kind, ds = 15) {
  const p = (R * Math.sin((i0Deg * Math.PI) / 180)) / vAt(R - 1, kind);
  let r = R - 1, phi = 0, dir = -1;
  const path = [[r, phi]];
  for (let k = 0; k < 4000; k++) {
    const v = vAt(r, kind);
    if (v === 0) return { path, dist: null, absorbed: true };
    let s = (p * v) / r;
    if (s >= 1) { s = 1; dir = 1; }            // 轉折點：開始往上
    const c = Math.sqrt(1 - s * s);
    r += dir * Math.max(c, 0.02) * ds; phi += (s * ds) / r;
    path.push([r, phi]);
    if (r >= R) return { path, dist: (phi * 180) / Math.PI };
  }
  return { path, dist: null };
}

class Earth extends Anim {
  constructor(parent) { super(parent, { height: 360, label: '地震波在地球內部的路徑', still: true }); this.kind = 'P'; }
  render(ctx, W, H) {
    const c = this.c, cx = W / 2, cy = H / 2 + 6, sc = (Math.min(W, H) / 2 - 18) / R;
    const circ = (rr, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(cx, cy, rr * sc, 0, Math.PI * 2); ctx.fill(); };
    circ(R, c.surface2); circ(CMB, 'rgba(230, 150, 60, 0.35)'); circ(ICB, 'rgba(230, 110, 40, 0.55)');
    this.text('地函', cx, cy - (R + CMB) / 2 * sc, { size: 11, align: 'center', color: c.text2 });
    this.text('外核（液態）', cx, cy - (CMB + ICB) / 2 * sc, { size: 11, align: 'center', color: c.text2 });
    this.text('內核', cx, cy + 4, { size: 11, align: 'center', color: c.text2 });
    const P = ([r, phi]) => [cx + r * sc * Math.sin(phi), cy - r * sc * Math.cos(phi)];
    const dists = [];
    // 出射角：一般間隔 3°，在「剛好擦過地核」的角度附近加密，陰影區的邊界才算得準
    const angles = [];
    for (let a = 4; a <= 88; a += 3) angles.push(a);
    for (let a = 14; a <= 24; a += 0.25) angles.push(a);
    for (const a of angles) {
      const ray = traceRay(a, this.kind);
      ctx.strokeStyle = this.kind === 'P' ? c.wave : c.vPos; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.8;
      for (const sgn of [1, -1]) { ctx.beginPath(); ray.path.forEach((pt, i) => { const [x, y] = P([pt[0], sgn * pt[1]]); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke(); }
      ctx.globalAlpha = 1;
      if (ray.dist !== null) dists.push(ray.dist);
    }
    // 陰影區：收不到直接波的震央角距範圍
    const shadow = this.shadow(dists);
    ctx.strokeStyle = c.bad; ctx.lineWidth = 6;
    for (const sgn of [1, -1]) { ctx.beginPath(); ctx.arc(cx, cy, R * sc + 4, -Math.PI / 2 + sgn * shadow[0] * Math.PI / 180, -Math.PI / 2 + sgn * shadow[1] * Math.PI / 180, sgn < 0); ctx.stroke(); }
    ctx.fillStyle = c.warn; ctx.beginPath(); ctx.arc(cx, cy - R * sc, 6, 0, Math.PI * 2); ctx.fill();
    this.text('震源', cx + 10, cy - R * sc - 4, { size: 12, weight: 700, color: c.warn });
    this.shadowRange = shadow;
    this.text(`紅色弧：${this.kind} 波的陰影區約 ${shadow[0].toFixed(0)}°–${shadow[1] >= 179 ? '180' : shadow[1].toFixed(0)}°`, 12, 18, { size: 12, weight: 700, color: c.bad, bg: true });
  }
  /** 從各射線的到達角距，找出最大的空缺（陰影區）。 */
  shadow(d) {
    const s = [...d].sort((a, b) => a - b);
    if (this.kind === 'S') return [s[s.length - 1], 180];
    let best = [0, 0];
    for (let i = 1; i < s.length; i++) if (s[i] - s[i - 1] > best[1] - best[0]) best = [s[i - 1], s[i]];
    return best;
  }
}

export default {
  id: 'E2-1',
  title: '地震波與地球的分層',
  minutes: 12,
  codes: ['EFa-Vc-1', 'EFa-Vc-2'],
  summary: '地震波在地球內部轉彎、某些地方收不到——由此推知地球分成地殼、地函、液態外核與固態內核',
  bridge: {
    known: '國中：地球分層（地殼、地函、地核）；P3-1：P 波是縱波、S 波是橫波；P3-3：波進入不同介質會折射',
    added: 'S 波不能在液體中傳播 → 外核是液態；P 波進入外核變慢而折射 → P 波陰影區；用 S−P 時間差求震源距離',
  },
  steps: [
    {
      title: '陰影區：地球內部的「Ｘ光」',
      html: `
        <p>地震發生後，全球的地震站會收到兩種體波：</p>
        <ul>
          <li><b>P 波</b>（縱波）：速度較快，固體、液體都能傳。</li>
          <li><b>S 波</b>（橫波）：較慢，<b>不能在液體中傳播</b>（液體沒有抵抗剪切的力量）。</li>
        </ul>
        <p>觀測發現：</p>
        <ul>
          <li>震央角距約 103° 以外收不到直接的 <b>S 波</b> → 地球深處有一層<b>液態的外核</b>擋住了 S 波。</li>
          <li><b>P 波</b>在約 103°–142° 之間收不到 → P 波進入外核速度變慢、往法線偏折（P3-3 的折射），形成<b>P 波陰影區</b>。</li>
        </ul>
        <p>波速在介面突然改變，讓科學家找到了地殼與地函的界面（莫氏不連續面）、地函與地核的界面（古氏不連續面）。</p>
        <p class="note">射線是用「射線參數 p = r sin i / v 守恆」一步一步追出來的，速度取 PREM 地球模型的大約值，所以陰影區是算出來的，不是畫上去的。這個簡化模型沒有考慮繞射與內核的微弱反射，算出的邊界（約 98°–145°）和課本值（103°–142°）略有差距；考試請用課本值。</p>`,
      try: '切換 P 波和 S 波：S 波的射線全部停在外核表面，陰影區從約 103° 一直延伸到地球另一面；P 波則在某個角度範圍完全沒有射線到達。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const e = new Earth(visual);
        const out = readout(controls);
        const show = () => { e.refresh(); const s = e.shadowRange; out.set(meter(`${e.kind} 波陰影區（這個模型算出）`, `${s[0].toFixed(0)}° – ${s[1] >= 179 ? 180 : s[1].toFixed(0)}°`) + eq('課本常用值：P 波約 103°–142°；S 波約 103° 以外')); };
        choice(controls, { label: '地震波', value: 'P', options: [{ value: 'P', text: 'P 波（縱波）' }, { value: 'S', text: 'S 波（橫波）' }], onChange: (v) => { e.kind = v; show(); } });
        show();
        return () => e.destroy();
      },
    },
    {
      title: '用 P 波和 S 波的時間差，算出震源多遠',
      html: `
        <p>P 波比 S 波快，所以地震站總是先感覺到 P 波（上下搖），再感覺到 S 波（左右晃，通常較強）。距離越遠，兩者到達的<b>時間差越大</b>：</p>
        <div class="formula">時間差 Δt = d / v_S − d / v_P　→　d = Δt ÷ (1/v_S − 1/v_P)</div>
        <p>三個以上的地震站各自算出距離，以各站為圓心畫圓，交點就是震央。地震預警也是利用 P 波先到的這段時間差。</p>
        <p class="note">這裡用淺層的大約波速 v_P ≈ 6 km/s、v_S ≈ 3.5 km/s。</p>`,
      try: '把時間差從 5 秒拉到 20 秒：距離也變成 4 倍（成正比）。',
      build: plotStep({
        x: { min: 0, max: 300, label: '震源距離（km）' },
        y: { min: 0, max: 90, label: '到達時間（s）' },
        params: [{ key: 'dt', label: 'S−P 時間差', min: 2, max: 30, step: 1, value: 10, format: (v) => `${v} s` }],
        draw(g, p) {
          g.curve((d) => d / 6, { color: g.c.wave, label: 'P 波', labelAt: 260 });
          g.curve((d) => d / 3.5, { color: g.c.vPos, label: 'S 波', labelAt: 230 });
          const d = quakeDistance(p.dt);
          g.vline(d, { label: `${d.toFixed(0)} km` });
          g.ctx.strokeStyle = g.c.warn; g.ctx.lineWidth = 3; g.ctx.beginPath(); g.ctx.moveTo(g.X(d), g.Y(d / 6)); g.ctx.lineTo(g.X(d), g.Y(d / 3.5)); g.ctx.stroke();
        },
        readout: (p) => meter('震源距離', `${quakeDistance(p.dt).toFixed(0)} km`) + eq(`d = ${p.dt} ÷ (1/3.5 − 1/6) ≈ ${p.dt} × ${(1 / (1 / 3.5 - 1 / 6)).toFixed(1)} km`),
      }),
    },
  ],
  keyPoints: [
    'P 波是縱波，速度快，可通過固、液體；S 波是橫波，較慢，不能通過液體。',
    'S 波在約 103° 以外收不到 → 外核是液態；P 波在約 103°–142° 有陰影區 → 進入外核速度變慢而折射。',
    '地球分層：地殼、地函（固態，可緩慢流動）、外核（液態）、內核（固態），各層組成與物理狀態不同。',
    '波速突然改變的界面：莫氏不連續面（地殼／地函）、古氏不連續面（地函／外核）。',
    '由 S−P 到時差可求震源距離；三個以上測站可定出震央。',
  ],
  exam: {
    tests: [
      '由陰影區的觀測推論地球內部構造（特別是外核為液態的證據）。',
      '地震波走時圖判讀：時間差與距離的關係、求震源距離。',
      '地球各分層的組成與狀態（地殼與地函以岩石為主、地核以鐵鎳為主）。',
    ],
    traps: [
      'S 波不能通過的是「液態」外核；內核是固態。',
      'P 波陰影區是「折射」造成的，不是 P 波被擋住。',
      'S−P 時間差越大，震源越「遠」。',
      '地函雖然是固態，但在長時間尺度下可以緩慢流動（板塊運動的基礎）。',
    ],
    scope: 'EFa-Vc-1、2：由地震波了解地球分層、各層的組成與狀態。射線的計算方法不在範圍內（只用來畫圖）。',
  },
  quiz: [
    { type: 'choice', q: '地震學家推論外核是液態，主要的證據是？', options: ['S 波無法通過外核', 'P 波無法通過外核', '外核溫度比地表高', '地球有磁場'], answer: 0, explain: 'S 波是橫波，不能在液體中傳播；在約 103° 以外收不到直接的 S 波。' },
    { type: 'number', q: '某地震站測得 S 波比 P 波晚 12 秒到達，若 v_P = 6 km/s、v_S = 3 km/s，震源距離約多少 km？', answer: quakeDistance(12, 6, 3), unit: 'km', explain: 'd = 12 ÷ (1/3 − 1/6) = 12 × 6 = 72 km。' },
    { type: 'choice', q: 'P 波陰影區（約 103°–142°）的成因是？', options: ['P 波進入外核時速度變慢、發生折射', 'P 波被內核吸收', '地殼太厚', 'P 波不能通過液體'], answer: 0, explain: 'P 波可通過液體，但在外核中變慢而偏折，使某段角距收不到直接的 P 波。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於地震波與地球內部構造，下列敘述哪些正確？',
        options: ['P 波可以通過固體與液體', 'S 波可以通過液態外核', '外核為液態，內核為固態', 'P 波的傳播速度比 S 波快', '地函是液態的岩漿'],
        answer: [0, 2, 3], explain: 'S 波不能通過液體（B 錯）；地函是固態（可緩慢流動），不是液態岩漿（E 錯）。',
      },
      {
        type: 'group', title: '三個測站',
        stem: '<p>某次地震，甲、乙、丙三個測站記錄到的 S 波與 P 波到達時間差分別為 5 秒、10 秒、15 秒。（v_P = 6 km/s、v_S = 3.5 km/s）</p>',
        items: [
          { type: 'single', q: '哪一個測站離震源最近？', options: ['三站一樣近', '乙', '丙', '甲', '無法判斷'], answer: 3, explain: '時間差越小，距離越近。' },
          { type: 'number', q: '丙站距震源約多少 km？（四捨五入到整數）', answer: quakeDistance(15), tol: 0.02, unit: 'km', explain: 'd = 15 ÷ (1/3.5 − 1/6) = 15 × 8.4 = 126 km。' },
          { type: 'single', q: '若要定出震央的位置，至少需要幾個測站的距離資料？', options: ['1 個', '2 個', '3 個', '5 個', '10 個'], answer: 2, explain: '以三個測站為圓心、距離為半徑畫圓，三圓的交點就是震央（兩個圓會有兩個交點）。' },
        ],
      },
      {
        type: 'single', q: '某地震發生後，位於震央角距 120° 的測站可以收到下列哪一種直接波？',
        options: ['P 波和 S 波都收得到', '只收得到 P 波', '只收得到 S 波', '兩種都收不到', '只收得到表面波以外的所有波'],
        answer: 3, explain: '120° 在 P 波陰影區（約 103°–142°）內，也超過 S 波的 103° 界線，兩種直接波都收不到。',
      },
      {
        type: 'single', q: '地殼與地函的界面，最早是如何被發現的？',
        options: ['人造衛星拍攝', '直接鑽探到地函', '測量地表溫度', '觀察火山噴發的顏色', '地震波傳到某一深度時速度突然改變'],
        answer: 4, explain: '莫霍洛維奇發現地震波在某深度速度突然增加，推論出地殼與地函的界面（莫氏不連續面）。',
      },
    ],
  },
};
