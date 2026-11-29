// content/physics/p4-1.js：P4-1 庫侖定律與電場（課綱 PKc-Vc-1、PKc-Vc-2）
import { panel, slider, choice, readout, meter, eq, plotStep, Anim, sci } from '../kit.js';
import { coulomb, field, K, E_CHARGE, M_E, M_P, G, BOHR } from '../../sim/electro.js';

/** 兩個點電荷的電力線：從正電荷出發，沿著電場方向一小步一小步走（數值積分）。 */
class FieldLines extends Anim {
  constructor(parent) { super(parent, { height: 320, label: '兩個點電荷的電力線', still: true }); this.q2 = -1; this.probe = null; }
  charges(W, H) { return [{ x: W * 0.33, y: H / 2, q: 1 }, { x: W * 0.67, y: H / 2, q: this.q2 }]; }
  render(ctx, W, H) {
    const c = this.c, cs = this.charges(W, H);
    const lines = [];
    for (const src of cs.filter((q) => q.q > 0)) {
      for (let k = 0; k < 16; k++) {
        const a = (2 * Math.PI * k) / 16;
        let x = src.x + 8 * Math.cos(a), y = src.y + 8 * Math.sin(a);
        const pts = [[x, y]];
        for (let i = 0; i < 900; i++) {
          const [Ex, Ey] = field(cs, x, y), m = Math.hypot(Ex, Ey) || 1;
          x += (3 * Ex) / m; y += (3 * Ey) / m; pts.push([x, y]);
          if (x < -20 || x > W + 20 || y < -20 || y > H + 20) break;
          if (cs.some((q) => q.q < 0 && Math.hypot(x - q.x, y - q.y) < 8)) break;
        }
        lines.push(pts);
      }
    }
    ctx.strokeStyle = c.wave; ctx.lineWidth = 1.3;
    for (const pts of lines) {
      ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      const m = pts[Math.floor(pts.length / 3)], n = pts[Math.floor(pts.length / 3) + 2];
      if (m && n) this.arrow(m[0], m[1], n[0], n[1], { color: c.wave, width: 1.3, head: 7 });
    }
    for (const q of cs) {
      ctx.fillStyle = q.q > 0 ? c.vPos : c.vNeg; ctx.beginPath(); ctx.arc(q.x, q.y, 12, 0, Math.PI * 2); ctx.fill();
      this.text(q.q > 0 ? '+' : '−', q.x, q.y + 5, { size: 16, weight: 700, align: 'center', color: '#fff' });
    }
    this.text(this.q2 > 0 ? '同性電荷：電力線互相排開，中間有一點電場為零' : '異性電荷：電力線從 + 出發、終止於 −', 12, 18, { size: 12, weight: 600, color: c.text, bg: true });
  }
}

/** 對數長條：氫原子裡的電力 vs 萬有引力。 */
class Compare extends Anim {
  constructor(parent) { super(parent, { height: 170, label: '氫原子中電力與萬有引力的比較', still: true }); }
  render(ctx, W, H) {
    const c = this.c, Fe = Math.abs(coulomb(E_CHARGE, -E_CHARGE, BOHR)), Fg = (G * M_E * M_P) / (BOHR * BOHR);
    const lo = -50, hi = -5, X = (v) => 20 + ((Math.log10(v) - lo) / (hi - lo)) * (W - 40);
    for (const [y, v, name, col] of [[50, Fe, '電力（庫侖力）', c.vPos], [110, Fg, '萬有引力', c.wave]]) {
      ctx.fillStyle = c.surface2; ctx.fillRect(20, y, W - 40, 22);
      ctx.fillStyle = col; ctx.fillRect(20, y, X(v) - 20, 22);
      this.text(`${name}：${sci(v)} N`, 24, y - 6, { size: 12, weight: 700, color: c.text });
    }
    for (let e = lo; e <= hi; e += 5) this.text(`10${e < 0 ? '⁻' : ''}${String(Math.abs(e)).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')}`, X(10 ** e), H - 8, { size: 10, align: 'center', color: c.muted });
  }
}

export default {
  id: 'P4-1',
  title: '庫侖定律與電場',
  minutes: 11,
  codes: ['PKc-Vc-1', 'PKc-Vc-2'],
  summary: '電荷之間的力和電量乘積成正比、和距離平方成反比；電荷在周圍產生電場',
  bridge: {
    known: '國中：同性相斥、異性相吸；摩擦起電；原子由原子核和電子組成',
    added: '庫侖定律 F = kq₁q₂/r²（平方反比，和萬有引力同樣的形式）；電場與電力線；原子靠電力維持結構',
  },
  steps: [
    {
      title: '庫侖定律：平方反比',
      html: `
        <p>1785 年前後，庫侖用扭秤測量帶電小球之間的力，得到：</p>
        <div class="formula">F = k q₁ q₂ / r²　　k ≈ 9.0 × 10⁹ N·m²/C²</div>
        <ul>
          <li>和兩電荷的<b>電量乘積</b>成正比；和<b>距離平方</b>成反比（距離變 2 倍，力變 1/4）。</li>
          <li>同性相斥、異性相吸；力沿著兩電荷的連線。</li>
          <li>形式和萬有引力 F = GMm/r² 一模一樣，但萬有引力只有吸引。</li>
        </ul>`,
      try: '固定電量，把距離從 2 cm 拉到 4 cm：力變成 1/4。再把其中一個電量加倍：力加倍。',
      build: plotStep({
        x: { min: 1, max: 10, label: '距離 r（cm）' },
        y: { min: 0, max: 100, label: '電力 F（N）' },
        params: [
          { key: 'q1', label: '電荷 q₁', min: 0.1, max: 1, step: 0.1, value: 0.5, format: (v) => `${v.toFixed(1)} µC` },
          { key: 'q2', label: '電荷 q₂', min: 0.1, max: 1, step: 0.1, value: 0.5, format: (v) => `${v.toFixed(1)} µC` },
          { key: 'r', label: '距離 r', min: 1, max: 10, step: 0.5, value: 3, format: (v) => `${v.toFixed(1)} cm` },
        ],
        draw(g, p) {
          const F = (r) => coulomb(p.q1 * 1e-6, p.q2 * 1e-6, r / 100);
          g.curve(F, { label: 'F ∝ 1/r²', labelAt: 6 });
          g.point(p.r, F(p.r), { label: `${F(p.r).toFixed(1)} N` });
          if (p.r * 2 <= 10) g.point(p.r * 2, F(p.r * 2), { color: g.c.wave3, label: '距離 2 倍 → 1/4' });
        },
        readout: (p) => meter('電力大小', `${coulomb(p.q1 * 1e-6, p.q2 * 1e-6, p.r / 100).toFixed(2)} N`) + eq(`F = 9×10⁹ × ${p.q1}×10⁻⁶ × ${p.q2}×10⁻⁶ ÷ (${(p.r / 100).toFixed(3)})²`),
      }),
    },
    {
      title: '電場：電荷改變了周圍的空間',
      html: `
        <p>電荷不必接觸就能施力，我們說它在周圍產生了<b>電場</b>。在某點放一個小小的正電荷 q（試驗電荷），它受的力 F 除以 q，就是那點的電場：</p>
        <div class="formula">E = F / q　（單位 N/C）　點電荷：E = kQ / r²</div>
        <p><b>電力線</b>是用來「看見」電場的線：</p>
        <ul>
          <li>從正電荷出發、終止於負電荷；任一點的切線方向就是電場方向。</li>
          <li>越密的地方電場越強；電力線不會相交。</li>
        </ul>
        <p class="note">畫面上的線是程式從正電荷出發，沿著兩個電荷電場的合成方向一步一步走出來的。</p>`,
      try: '切換「異性」和「同性」：異性時線從 + 連到 −；同性時線互相排開，兩電荷正中間沒有線經過（那裡電場為零）。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const fl = new FieldLines(visual);
        choice(controls, { label: '右邊的電荷', value: -1, options: [{ value: -1, text: '負（異性）' }, { value: 1, text: '正（同性）' }], onChange: (v) => { fl.q2 = v; fl.refresh(); } });
        return () => fl.destroy();
      },
    },
    {
      title: '原子為什麼不會散開？靠電力',
      html: `
        <p>原子由帶正電的原子核和帶負電的電子組成。把它們綁在一起的是<b>電力</b>（PKc-Vc-2）。</p>
        <p>以氫原子為例（電子和質子相距約 5.3 × 10⁻¹¹ m），算算兩種力：</p>
        <ul>
          <li>電力：F = ke²/r² ≈ 8 × 10⁻⁸ N</li>
          <li>萬有引力：F = Gm<sub>e</sub>m<sub>p</sub>/r² ≈ 4 × 10⁻⁴⁷ N</li>
        </ul>
        <p>電力大了約 10³⁹ 倍！所以在原子、分子、化學反應的尺度，<b>重力完全可以忽略</b>，主角是電力。重力要在行星、恆星這種巨大的質量才顯得重要（而且大物體通常是電中性，電力互相抵消）。</p>`,
      try: '看長條圖的刻度：每一格是 10 萬倍（10⁵），兩條長條差了快八格。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const cp = new Compare(visual);
        const Fe = Math.abs(coulomb(E_CHARGE, -E_CHARGE, BOHR)), Fg = (G * M_E * M_P) / (BOHR * BOHR);
        const out = readout(controls);
        out.set(meter('電力 ÷ 萬有引力', `≈ ${sci(Fe / Fg, 2)} 倍`) + eq(`k = ${sci(K)}、e = 1.6×10⁻¹⁹ C、r = 5.3×10⁻¹¹ m`));
        return () => cp.destroy();
      },
    },
  ],
  keyPoints: [
    '庫侖定律：F = kq₁q₂/r²，與電量乘積成正比、與距離平方成反比；同性相斥、異性相吸。',
    '電場 E = F/q；點電荷的電場 E = kQ/r²，方向背離正電荷、指向負電荷。',
    '電力線從正電荷出發、終止於負電荷，越密電場越強，互不相交。',
    '原子中電子與原子核靠電力吸引；在原子尺度，電力比萬有引力大約 10³⁹ 倍。',
  ],
  exam: {
    tests: [
      '庫侖定律的比例推理：電量、距離改變時力變幾倍。',
      '電力線圖：判斷電荷的正負、電場強弱與方向。',
      '比較電力與萬有引力（形式相同、強弱懸殊、電力有吸有斥）。',
    ],
    traps: [
      '距離變為 3 倍，力變為 1/9（不是 1/3）。',
      '兩電荷互相施力大小相等（第三定律），即使電量不同。',
      '電力線不是電荷運動的軌跡。',
      '同性電荷連線中點的電場為零，但異性電荷連線中點的電場「不」為零。',
    ],
    scope: 'PKc-Vc-1、2：點電荷的電力與電場、原子結構靠電力。電位、電位能是選修內容。',
  },
  quiz: [
    { type: 'choice', q: '兩點電荷的距離變為原來的 3 倍，電力變為原來的幾倍？', options: ['3 倍', '1/3', '1/9', '9 倍'], answer: 2, explain: 'F ∝ 1/r²，3 倍距離 → 1/9。' },
    { type: 'number', q: '兩個各帶 1 µC 的點電荷相距 0.3 m，兩者之間的電力是多少 N？（k = 9×10⁹ N·m²/C²）', answer: (9e9 * 1e-6 * 1e-6) / 0.09, unit: 'N', explain: 'F = 9×10⁹ × 10⁻⁶ × 10⁻⁶ ÷ 0.09 = 0.1 N。' },
    { type: 'choice', q: '使原子中的電子和原子核結合在一起的主要是哪一種力？', options: ['萬有引力', '電力', '強力', '摩擦力'], answer: 1, explain: '電子帶負電、原子核帶正電，靠電力吸引。強力是讓原子核內的質子、中子結合的力。' },
  ],
  practice: {
    items: [
      {
        type: 'single', q: '甲、乙兩個點電荷相距 r 時，甲受乙的電力大小為 F。若甲的電量變為 2 倍、乙變為 3 倍，距離變為 2r，則甲受乙的電力大小為？',
        options: ['F', '1.5F', '3F', '6F', '12F'],
        answer: 1, explain: 'F ∝ q₁q₂/r² → 2 × 3 ÷ 2² = 1.5 倍。',
      },
      {
        type: 'multi', q: '關於電力線，下列敘述哪些正確？',
        options: ['電力線從正電荷出發，終止於負電荷', '電力線越密的地方，電場越強', '兩條電力線可以相交', '電力線上某點的切線方向，就是該點的電場方向', '電力線就是帶電粒子運動的路徑'],
        answer: [0, 1, 3], explain: '電力線不會相交（否則一點有兩個電場方向）（C 錯）；也不一定是運動路徑（E 錯）。',
      },
      {
        type: 'group', title: '電力與萬有引力',
        stem: '<p>氫原子中，電子與質子的距離約 5.3 × 10⁻¹¹ m。電子質量 9.1 × 10⁻³¹ kg、質子質量 1.67 × 10⁻²⁷ kg，基本電荷 1.6 × 10⁻¹⁹ C。k = 9 × 10⁹ N·m²/C²、G = 6.67 × 10⁻¹¹ N·m²/kg²。</p>',
        items: [
          { type: 'number', q: '電子與質子之間的電力約為多少 N？（以 a×10^b 表示，有效數字兩位即可）', answer: (9e9 * 1.6e-19 * 1.6e-19) / (5.3e-11) ** 2, tol: 0.03, unit: 'N', explain: 'F = 9×10⁹ × (1.6×10⁻¹⁹)² ÷ (5.3×10⁻¹¹)² ≈ 8.2×10⁻⁸ N。' },
          {
            type: 'multi', q: '根據這個比較，下列推論哪些合理？',
            options: ['在原子尺度，萬有引力可以忽略', '電力與萬有引力都和距離平方成反比', '萬有引力比電力大很多，所以行星繞太陽', '電力有吸引也有排斥，萬有引力只有吸引', '電子不會掉進原子核，是因為萬有引力把它拉開'],
            answer: [0, 1, 3], explain: '電力約為萬有引力的 10³⁹ 倍（A）。行星尺度重力重要，是因為大物體電中性、電力互相抵消，不是重力本身比較大（C 錯）。E 是錯的說法（原子為何穩定要用量子力學解釋）。',
          },
        ],
      },
      {
        type: 'single', q: '兩個帶等量正電的點電荷固定在 A、B 兩點。A、B 連線中點 M 的電場為何？',
        options: ['無法判斷', '指向 A', '指向 B', '垂直 AB 連線向上', '零'],
        answer: 4, explain: '兩電荷在 M 點產生的電場大小相等、方向相反，合成為零。',
      },
      {
        type: 'number', q: '一個 2 µC 的試驗電荷放在某點，受到 0.04 N 的電力。該點的電場大小為多少 N/C？',
        answer: 0.04 / 2e-6, unit: 'N/C', explain: 'E = F/q = 0.04 ÷ 2×10⁻⁶ = 2×10⁴ N/C。',
      },
    ],
  },
};
