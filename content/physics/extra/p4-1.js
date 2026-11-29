// content/physics/p4-1.js：P4-1 庫侖定律與電場（課綱 PKc-Vc-1、PKc-Vc-2）
import { panel, slider, choice, readout, liveText, svgPlot, sci } from '../../kit.js';
import { CoulombPair } from '../../../ui/widgets/emag.js';
import { coulomb, gravity, K_E, G, E_CHARGE, M_P, M_E } from '../../../sim/phys.js';

export const HYD = { r: 5.3e-11 }; // 氫原子中質子與電子的平均距離（m）

export default {
  id: 'P4-1',
  title: '庫侖定律與電場',
  minutes: 12,
  codes: ['PKc-Vc-1', 'PKc-Vc-2'],
  summary: '靜電力和萬有引力長得很像（都是平方反比），但在原子裡，電力大了 10³⁹ 倍',
  bridge: {
    known: '國中：摩擦起電、同性相斥異性相吸、電荷的單位庫侖',
    added: '庫侖定律 F = kq₁q₂/r²；電場 = 單位正電荷受的力（N/C）；原子靠電力維持；畫力–位置圖',
  },
  steps: [
    {
      title: '庫侖定律：和電量乘積成正比、距離平方成反比',
      html: `
        <div class="formula">F = k q₁q₂ / r²　　k ≈ 9 × 10⁹ N·m²/C²</div>
        <p>同性相斥、異性相吸。兩個電荷受的力<b>一樣大、方向相反</b>（牛頓第三定律），不管誰的電量比較大。</p>
        <p>距離變 2 倍，力變 1/4；電量各變 2 倍，力變 4 倍。比例題用這兩條就夠了。</p>`,
      try: '把 q₁ 拉到 +3、q₂ 設 −1：兩個紅箭頭還是一樣長。再把距離從 2 cm 拉到 4 cm，看讀數變成 1/4。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const w = new CoulombPair(visual, { q1: 2, q2: -1, r: 3 });
        const out = readout(controls);
        const show = liveText(out);
        const draw = () => show(`F = 9×10⁹ × |${w.q1}×10⁻⁶ × ${w.q2}×10⁻⁶| ÷ (${w.r}×10⁻²)² ≈ <b>${Math.abs(w.force()).toFixed(1)} N</b>`);
        slider(controls, { label: 'q₁', min: -3, max: 3, step: 1, value: 2, format: (v) => `${v} μC`, onInput: (v) => { w.set('q1', v); draw(); } });
        slider(controls, { label: 'q₂', min: -3, max: 3, step: 1, value: -1, format: (v) => `${v} μC`, onInput: (v) => { w.set('q2', v); draw(); } });
        slider(controls, { label: '距離 r', min: 1, max: 6, step: 0.5, value: 3, format: (v) => `${v} cm`, onInput: (v) => { w.set('r', v); draw(); } });
        draw();
        return () => w.destroy();
      },
    },
    {
      title: '電場：每單位正電荷受多少力',
      html: `
        <p>電荷 Q 會在周圍的空間產生<b>電場</b>。在某處放一個測試電荷 q，它受的力除以 q，就是那裡的電場：</p>
        <div class="formula">E = F / q（單位 N/C）　　點電荷：E = kQ / r²</div>
        <p>電場的方向定義為「<b>正</b>電荷受力的方向」。負電荷（例如電子）受力方向和電場<b>相反</b>。</p>
        <p>下圖：質子固定在原點，把一個電子放在 x 軸上不同位置，算它受的力（向 +x 為正）。電子被吸向原點，所以在右邊受力向左（負）、在左邊受力向右（正），越靠近越大。</p>`,
      try: '切換成「正電荷」：整條曲線上下顛倒，因為變成互斥。注意曲線在原點兩側「跳」正負號，而且是平方反比，不是直線。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const fig = document.createElement('div');
        fig.className = 'figure';
        visual.append(fig);
        const draw = (sign) => {
          // x 以 0.1 nm 為單位；F 以 10⁻⁸ N 為單位
          const F = (x) => { if (Math.abs(x) < 1e-9) return NaN; const r = Math.abs(x) * 1e-10; const mag = coulomb(E_CHARGE, E_CHARGE, r) / 1e-8; return -sign * Math.sign(x) * mag; };
          fig.innerHTML = svgPlot({ title: `質子在原點，${sign < 0 ? '電子' : '正電荷'}受的力`, xmin: -3, xmax: 3, ymin: -6, ymax: 6, xticks: [-3, -2, -1, 0, 1, 2, 3], yticks: [-5, 0, 5], xlabel: 'x（0.1 nm）', ylabel: 'F（10⁻⁸ N，向 +x 為正）', series: [{ fn: F, color: sign < 0 ? 'var(--v-neg)' : 'var(--v-pos)' }], n: 600 });
        };
        choice(controls, { label: '放入', value: -1, options: [{ value: -1, text: '電子（−e）' }, { value: 1, text: '正電荷（+e）' }], onChange: draw });
        draw(-1);
        return null;
      },
    },
    {
      title: '原子靠電力，不是靠萬有引力',
      html: `
        <p>氫原子裡，質子和電子之間既有靜電吸引力，也有萬有引力，兩者都和距離平方成反比。比比看誰大：</p>
        <div class="formula">F<sub>電</sub> / F<sub>引</sub> = k e² / (G m<sub>p</sub> m<sub>e</sub>) ≈ 2 × 10³⁹</div>
        <p>距離被約掉了，所以不管距離多少，比值都一樣。<b>原子、分子、所有「接觸力」都是電磁力撐起來的</b>；萬有引力要到星球那麼大的質量才顯得重要。</p>`,
      try: '拉動距離：兩個力一起變，比值永遠是 2.3 × 10³⁹。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const show = liveText(out);
        const draw = (pm) => {
          const r = pm * 1e-12;
          const fe = coulomb(E_CHARGE, E_CHARGE, r), fg = gravity(M_P, M_E, r);
          show(`<div class="kv">靜電力 <b>${sci(fe)} N</b></div><div class="kv">萬有引力 <b>${sci(fg)} N</b></div><div class="kv">比值 <b>${sci(fe / fg)}</b></div>`);
        };
        slider(controls, { label: '質子–電子距離', min: 10, max: 500, value: 53, log: true, format: (v) => `${v} pm`, onInput: draw });
        draw(53);
        return null;
      },
    },
  ],
  keyPoints: [
    '庫侖定律 F = kq₁q₂/r²：電量乘積加倍 → 力加倍；距離加倍 → 力變 1/4。',
    '兩電荷受力大小相等、方向相反，和誰的電量大無關。',
    '電場 E = F/q，單位 N/C（= V/m）；方向是正電荷受力方向，負電荷受力和電場反向。',
    '原子中電子被原子核的<b>靜電力</b>吸住；電力是萬有引力的約 10³⁹ 倍。',
    '力–位置圖：吸引力指向原點，所以原點兩側正負號相反，越近越大（平方反比，不是直線）。',
  ],
  exam: {
    tests: [
      '庫侖定律的比例：改變電量或距離，力變幾倍。',
      '畫或選「力–位置」圖：原子核在原點，電子在不同位置受力的方向與大小。',
      '電場的定義與單位（N/C）。',
      '比較原子內各種力的大小：靜電力、萬有引力（常和強力、弱力一起考，見 P6-3）。',
    ],
    traps: [
      '以為電量大的那邊受力比較大：兩邊<b>一樣大</b>。',
      '距離加倍以為力變一半：是 <b>1/4</b>。',
      '電子受力方向和電場方向<b>相反</b>。',
      '以為電子繞核是靠萬有引力（像行星繞太陽）：是<b>靜電力</b>。',
      '圖形題看清楚正方向的定義：題目常規定「朝 +x 為正」，左右兩側的正負號要分開判斷。',
    ],
    past: [
      ['115-16', '質子在原點：氫原子中電子所受靜電力 F 隨位置 x 的變化圖'],
      ['115-14', '氦原子內：兩質子間靜電力、質子與電子間靜電力、兩中子間重力的大小關係'],
      ['115-15', '由電場的定義判斷電場的 SI 單位（N/C）'],
      ['114-26', '原子中電子繞原子核不是靠萬有引力；地板的支撐力來自電磁力'],
      ['113-20', '電子繞著原子核運動主要是因為電磁力而不是重力'],
    ],
    scope: '課綱 PKc-Vc-1（電荷產生電場、庫侖定律）、PKc-Vc-2（原子內電子與原子核以電力吸引）。',
  },
  quiz: [
    { type: 'choice', q: '兩點電荷的電量不變，距離變為原來的 2 倍，靜電力變為原來的幾倍？', options: ['2 倍', '1/2', '1/4', '4 倍'], answer: 2, explain: 'F ∝ 1/r²：(1/2)² = 1/4。' },
    { type: 'choice', q: '原子中的電子能繞著原子核運動，主要靠哪一種力？', options: ['萬有引力', '靜電力', '強力', '弱力'], answer: 1, explain: '原子核帶正電、電子帶負電，彼此以靜電力吸引；萬有引力小了約 10³⁹ 倍。' },
    { type: 'number', q: '電量 2 μC 的點電荷在某處受到 0.01 N 的靜電力，該處的電場量值為多少 N/C？', answer: 0.01 / 2e-6, unit: 'N/C', explain: 'E = F/q = 0.01 ÷ (2 × 10⁻⁶) = 5000 N/C。' },
  ],
  practice: {
    items: [
      {
        type: 'single', q: '兩點電荷相距 r 時，彼此的靜電力量值為 F。若兩者的電量都變為原來的 2 倍，距離也變為 2r，則靜電力量值變為多少？',
        options: ['F/4', 'F/2', 'F', '2F', '4F'],
        answer: 2,
        explain: '電量乘積 × 4、距離平方 × 4，兩者抵銷，仍為 F。',
      },
      {
        type: 'group', title: '氫原子中的電力與萬有引力',
        stem: `<p>氫原子中，質子與電子的平均距離約為 ${HYD.r.toExponential(1).replace('e-11', ' × 10⁻¹¹')} m。已知 k = 9.0 × 10⁹ N·m²/C²、G = 6.7 × 10⁻¹¹ N·m²/kg²、基本電荷 e = 1.6 × 10⁻¹⁹ C、質子質量 1.7 × 10⁻²⁷ kg、電子質量 9.1 × 10⁻³¹ kg。</p>`,
        items: [
          {
            type: 'number', q: '質子與電子間的靜電力量值約為多少 N？（可用科學記號作答，例如 8e-8）',
            answer: (9.0e9 * 1.6e-19 * 1.6e-19) / (HYD.r * HYD.r), unit: 'N', tol: 0.03,
            explain: 'F = 9.0×10⁹ × (1.6×10⁻¹⁹)² ÷ (5.3×10⁻¹¹)² ≈ 8.2 × 10⁻⁸ N。',
          },
          {
            type: 'single', q: '靜電力約為兩者間萬有引力的多少倍？',
            options: ['10⁹', '10¹⁹', '10²⁹', '10³⁹', '10⁴⁹'],
            answer: 3,
            explain: 'ke² / (Gm<sub>p</sub>m<sub>e</sub>) ≈ 2.3 × 10³⁹，距離被約掉了。',
          },
          {
            type: 'multi', q: '下列哪些正確？',
            options: ['電子繞原子核運動主要靠靜電吸引力', '質子對電子的力大於電子對質子的力', '若兩者距離變為一半，靜電力變為 4 倍', '原子內的萬有引力和靜電力都與距離平方成反比', '原子能維持穩定，主要是靠萬有引力'],
            answer: [0, 2, 3],
            explain: '作用力與反作用力一樣大（B 錯）；原子靠電力維持（E 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '下列何者可以作為電場的單位？',
        options: ['J/C', 'N·m', 'V/m', 'C/N', 'V·m'],
        answer: 2,
        explain: '電場 = 力 ÷ 電荷（N/C），也等於電壓 ÷ 距離（V/m）。J/C 是電壓（伏特）。',
      },
      {
        type: 'multi', q: '點電荷 +Q 固定在 x 軸的原點，將一個帶負電的電荷 −q 放在 x 軸上不同位置。下列哪些正確？',
        options: ['在 x > 0 處，−q 受力指向 −x 方向', '在 x < 0 處，−q 受力指向 −x 方向', '−q 越靠近原點，受力越大', '−q 與原點的距離加倍，受力變為 1/2', '−q 所在處的電場方向，與 −q 的受力方向相反'],
        answer: [0, 2, 4],
        explain: '異性相吸：受力永遠指向原點，所以 x > 0 時向 −x（A）、x < 0 時向 +x（B 錯）；平方反比 → 越近越大（C）、距離加倍變 1/4（D 錯）；負電荷受力與電場反向（E）。',
      },
      {
        type: 'single', q: '甲帶電 +2 μC、乙帶電 −1 μC，相距 3 cm。甲受乙的力與乙受甲的力，量值比為何？',
        options: ['2 : 1', '1 : 2', '1 : 1', '4 : 1', '1 : 4'],
        answer: 2,
        explain: '作用力與反作用力大小相等，和電量誰大無關。',
      },
      {
        type: 'number', q: '兩個各帶 +1 μC 的點電荷相距 3 cm，彼此間的靜電力量值約為多少 N？（k = 9 × 10⁹ N·m²/C²）',
        answer: (9e9 * 1e-6 * 1e-6) / (0.03 * 0.03), unit: 'N',
        explain: 'F = 9×10⁹ × (10⁻⁶)² ÷ (0.03)² = 9×10⁻³ ÷ 9×10⁻⁴ = 10 N。',
      },
    ],
  },
};

export const RATIO = (K_E * E_CHARGE * E_CHARGE) / (G * M_P * M_E);
