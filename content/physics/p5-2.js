// content/physics/p5-2.js：P5-2 溫度、熱與熱能（課綱 PBb-Vc-1～4）
import { panel, slider, readout, meter, eq, plotStep, Anim } from '../kit.js';

/** 盒子裡的氣體分子：速率 ∝ √T（平均動能 ∝ 絕對溫度）。 */
class Gas extends Anim {
  constructor(parent) {
    super(parent, { height: 280, label: '氣體分子的運動與溫度' });
    this.T = 300;
    // 固定的亂數種子：每次打開都一樣
    let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    this.p = Array.from({ length: 60 }, () => { const a = rnd() * Math.PI * 2, v = 0.6 + rnd() * 0.8; return { x: rnd(), y: rnd(), vx: Math.cos(a) * v, vy: Math.sin(a) * v }; });
  }
  update(dt) {
    const k = 0.12 * Math.sqrt(this.T / 300);
    for (const q of this.p) {
      q.x += q.vx * k * dt; q.y += q.vy * k * dt;
      if (q.x < 0 || q.x > 1) { q.vx *= -1; q.x = Math.max(0, Math.min(1, q.x)); }
      if (q.y < 0 || q.y > 1) { q.vy *= -1; q.y = Math.max(0, Math.min(1, q.y)); }
    }
  }
  render(ctx, W, H) {
    const c = this.c, bw = Math.min(W * 0.55, H - 30), x0 = 16, y0 = 16;
    ctx.strokeStyle = c.text2; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, bw, bw * 0.9);
    const heat = Math.min(1, this.T / 600);
    for (const q of this.p) {
      ctx.fillStyle = `rgb(${Math.round(60 + 190 * heat)}, ${Math.round(110 - 40 * heat)}, ${Math.round(220 - 170 * heat)})`;
      ctx.beginPath(); ctx.arc(x0 + 6 + q.x * (bw - 12), y0 + 6 + q.y * (bw * 0.9 - 12), 4, 0, Math.PI * 2); ctx.fill();
    }
    // 溫度計：克氏與攝氏
    const tx = x0 + bw + 50, top = 30, bot = H - 30, Y = (K) => bot - (K / 600) * (bot - top);
    ctx.fillStyle = c.surface2; ctx.fillRect(tx - 6, top, 12, bot - top);
    ctx.fillStyle = c.vPos; ctx.fillRect(tx - 6, Y(this.T), 12, bot - Y(this.T));
    for (const K of [0, 100, 200, 273, 300, 373, 500, 600]) {
      ctx.fillStyle = c.muted; ctx.fillRect(tx + 6, Y(K), 6, 1);
      this.text(`${K} K = ${K - 273} °C`, tx + 16, Y(K) + 4, { size: 10, color: K === 273 || K === 373 ? c.text : c.muted });
    }
  }
}

export default {
  id: 'P5-2',
  title: '溫度、熱與熱能',
  minutes: 11,
  codes: ['PBb-Vc-1', 'PBb-Vc-2', 'PBb-Vc-3', 'PBb-Vc-4'],
  summary: '溫度反映分子運動的激烈程度；熱是因溫度差而傳遞的能量；功變熱容易，熱變功卻不能百分之百',
  bridge: {
    known: '國中：溫度與熱量不同、比熱 H = msΔT、熱平衡（高溫物體放熱、低溫物體吸熱）',
    added: '克氏溫標（絕對溫度）與分子動能；熱能 vs 熱 vs 溫度的區別；理想氣體的內能；熱機效率不可能 100%',
  },
  steps: [
    {
      title: '溫度：分子跑得多快',
      html: `
        <p>物體內的原子、分子不停地運動並互相作用。這些運動的動能與交互作用能量合稱<b>熱能</b>（PBb-Vc-3）。</p>
        <p><b>溫度</b>是分子平均動能的指標：溫度越高，分子平均跑得越快。</p>
        <div class="formula">克氏溫度 T(K) = 攝氏溫度(°C) + 273　　分子平均動能 ∝ T</div>
        <ul>
          <li>0 K（約 −273 °C）是<b>絕對零度</b>，理論上的最低溫度，不會有負的克氏溫度。</li>
          <li>理想氣體（分子之間沒有作用力）的<b>內能</b>就是所有分子動能的總和，只和溫度（與分子數）有關。</li>
          <li>溫度變 2 倍是指<b>克氏</b>溫度變 2 倍：分子平均動能變 2 倍、平均速率變 √2 倍。</li>
        </ul>
        <p class="note">分子的速率照 √T 縮放（平均動能 ∝ T）。真實氣體分子的速率每秒數百公尺，這裡是慢動作。</p>`,
      try: '把溫度從 300 K 拉到 600 K：分子平均速率只增加約 1.4 倍（√2），不是 2 倍。拉到接近 0 K，分子幾乎停下。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const gas = new Gas(visual);
        const out = readout(controls);
        const show = () => out.set(meter('溫度', `${gas.T} K = ${gas.T - 273} °C`) + eq(`和 300 K 相比：平均動能 × ${(gas.T / 300).toFixed(2)}、平均速率 × ${Math.sqrt(gas.T / 300).toFixed(2)}`));
        slider(controls, { label: '溫度', min: 10, max: 600, step: 10, value: 300, format: (v) => `${v} K`, onInput: (v) => { gas.T = v; show(); } });
        show();
        gas.playButton(controls);
        return () => gas.destroy();
      },
    },
    {
      title: '熱：溫度不同所傳遞的能量',
      html: `
        <p><b>熱</b>不是物體「擁有」的東西，而是因為<b>溫度不同</b>而從高溫物體傳到低溫物體的能量（PBb-Vc-4）。傳到兩者溫度相同（熱平衡）就停止。</p>
        <p>沒有熱散失到外界時，熱水放出的熱 = 冷水吸收的熱：</p>
        <div class="formula">m₁s₁(T₁ − T) = m₂s₂(T − T₂)　→　T = (m₁s₁T₁ + m₂s₂T₂) / (m₁s₁ + m₂s₂)</div>
        <p>曲線是兩杯水的溫度隨時間變化（越接近越慢），最後停在同一個溫度。</p>
        <p class="note">溫度變化的「快慢」用簡化的冷卻模型畫出（溫差越大傳得越快），最終溫度由上面的公式決定。</p>`,
      try: '把熱水的質量調成冷水的 3 倍：最終溫度更接近熱水的溫度。兩杯一樣多時，剛好是平均。',
      build: plotStep({
        x: { min: 0, max: 10, label: '時間（分鐘）' },
        y: { min: 0, max: 100, label: '溫度（°C）' },
        params: [
          { key: 'm1', label: '熱水質量', min: 50, max: 300, step: 10, value: 100, format: (v) => `${v} g` },
          { key: 'T1', label: '熱水溫度', min: 40, max: 100, step: 1, value: 80, format: (v) => `${v} °C` },
          { key: 'm2', label: '冷水質量', min: 50, max: 300, step: 10, value: 100, format: (v) => `${v} g` },
          { key: 'T2', label: '冷水溫度', min: 0, max: 40, step: 1, value: 20, format: (v) => `${v} °C` },
        ],
        draw(gr, p) {
          const Tf = (p.m1 * p.T1 + p.m2 * p.T2) / (p.m1 + p.m2), k = 0.6 * (1 / p.m1 + 1 / p.m2) * 100;
          gr.hline(Tf, { label: `熱平衡 ${Tf.toFixed(1)} °C` });
          gr.curve((t) => Tf + (p.T1 - Tf) * Math.exp(-k * t), { color: gr.c.vPos, label: '熱水', labelAt: 1 });
          gr.curve((t) => Tf + (p.T2 - Tf) * Math.exp(-k * t), { color: gr.c.vNeg, label: '冷水', labelAt: 1 });
        },
        readout: (p) => {
          const Tf = (p.m1 * p.T1 + p.m2 * p.T2) / (p.m1 + p.m2), Q = p.m1 * 1 * (p.T1 - Tf);
          return meter('最終溫度', `${Tf.toFixed(1)} °C`) + eq(`熱水放出 = 冷水吸收 = ${Q.toFixed(0)} cal（水的比熱 1 cal/(g·°C)）`);
        },
      }),
    },
    {
      title: '功變熱很容易，熱變功卻不能百分之百',
      html: `
        <p>雙手搓一搓就熱了：<b>功可以完全變成熱</b>。但反過來，<b>熱沒辦法完全變成功</b>（PBb-Vc-2，這是實驗事實）。</p>
        <p><b>熱機</b>（汽車引擎、火力發電的蒸汽渦輪）從高溫熱源吸熱 Q<sub>高</sub>，一部分變成功 W，其餘的 Q<sub>低</sub> 一定要排到低溫的環境：</p>
        <div class="formula">Q高 = W + Q低　（能量守恆）　　效率 = W / Q高 ＜ 100%</div>
        <p>這就是發電廠要有冷卻水、汽車要有散熱器和排氣的原因——排出的熱不是浪費設計不好，而是熱機原理上必須付出的。</p>
        <p class="note">延伸（不在必修）：理想熱機的最高效率只和兩個熱源的克氏溫度有關，高溫越高、低溫越低，效率上限越高。</p>`,
      try: '把效率調到最高：仍然有熱排到低溫環境。效率 30% 時，每 100 J 的燃料熱，有 70 J 排掉。',
      build: plotStep({
        x: { min: 0, max: 1, label: '' , ticks: [] },
        y: { min: 0, max: 110, label: '能量（J）', ticks: [0, 25, 50, 75, 100] },
        params: [{ key: 'eff', label: '熱機效率', min: 0.05, max: 0.6, step: 0.01, value: 0.3, format: (v) => `${Math.round(v * 100)}%` }],
        draw(gr, p) {
          const bar = (x0, x1, y0, y1, color, label) => { gr.fill(() => y1, { from: x0, to: x1, base: y0, color, alpha: 0.75, n: 2 }); gr.label(label, (x0 + x1) / 2 - 0.08, (y0 + y1) / 2); };
          bar(0.08, 0.32, 0, 100, gr.c.vPos, 'Q高 100 J');
          bar(0.45, 0.66, 0, p.eff * 100, gr.c.good, `功 ${(p.eff * 100).toFixed(0)} J`);
          bar(0.74, 0.95, 0, (1 - p.eff) * 100, gr.c.vNeg, `Q低 ${((1 - p.eff) * 100).toFixed(0)} J`);
        },
        readout: (p) => meter('輸出的功', `${(p.eff * 100).toFixed(0)} J`) + eq(`100 J = ${(p.eff * 100).toFixed(0)} J（功）+ ${((1 - p.eff) * 100).toFixed(0)} J（排到低溫處的熱）`),
      }),
    },
  ],
  keyPoints: [
    '熱能：物體內原子、分子運動的動能與交互作用能量的總和。',
    '溫度反映分子平均動能；克氏溫度 T(K) = °C + 273，平均動能 ∝ T；0 K 是絕對零度。',
    '理想氣體的內能只與溫度（與分子數）有關。',
    '熱：因溫度差而傳遞的能量，高溫 → 低溫，直到熱平衡。',
    '功可以完全變成熱，熱不能完全變成功：熱機效率一定小於 100%。',
  ],
  exam: {
    tests: [
      '區分溫度、熱能、熱三個概念。',
      '克氏溫度與攝氏溫度換算；溫度變為幾倍時分子平均動能的變化。',
      '熱平衡的計算（熱水冷水混合、比熱）。',
      '熱機：效率的意義、為什麼必須排熱。',
    ],
    traps: [
      '「溫度加倍」要用克氏溫度：20 °C → 40 °C 不是溫度加倍（293 K → 313 K）。',
      '物體不「含有」熱；熱是傳遞中的能量。溫度高的物體熱能不一定多（還和質量有關）。',
      '平均動能 ∝ T，但平均速率 ∝ √T。',
      '熱機效率不可能 100%，即使沒有摩擦。',
    ],
    scope: 'PBb-Vc-1～4：克氏溫標、理想氣體內能的簡單說明、熱與熱能、功與熱轉換的方向性。熱力學定律的定量形式屬選修。',
  },
  quiz: [
    { type: 'number', q: '27 °C 等於多少 K？', answer: 27 + 273, unit: 'K', explain: 'T = 27 + 273 = 300 K。' },
    { type: 'choice', q: '理想氣體的克氏溫度由 300 K 升高到 600 K，分子平均動能變為原來的幾倍？', options: ['√2 倍', '2 倍', '4 倍', '不變'], answer: 1, explain: '平均動能 ∝ 克氏溫度，2 倍。（平均速率才是 √2 倍。）' },
    { type: 'number', q: '100 g、80 °C 的水和 300 g、20 °C 的水混合（不計熱散失），最後溫度是多少 °C？', answer: (100 * 80 + 300 * 20) / 400, unit: '°C', explain: 'T = (100×80 + 300×20) ÷ 400 = 35 °C。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於溫度、熱與熱能，下列敘述哪些正確？',
        options: ['溫度越高，分子的平均動能越大', '熱是因溫度差而傳遞的能量', '溫度高的物體所含的熱一定比較多', '0 K 是理論上可能的最低溫度', '兩物體接觸時，熱從熱能多的流向熱能少的'],
        answer: [0, 1, 3], explain: '物體不「含」熱，且熱能多少還與質量有關（C 錯）；熱由高溫流向低溫，與熱能多寡無關（E 錯：一大池溫水熱能可能比一小杯熱水多）。',
      },
      {
        type: 'single', q: '某理想氣體的溫度由 27 °C 升高到 327 °C，分子的平均動能變為原來的幾倍？',
        options: ['12.1 倍', '2 倍', '√2 倍', '4 倍', '不變'],
        answer: 1, explain: '300 K → 600 K，平均動能 ∝ T → 2 倍。用攝氏 327/27 ≈ 12 是常見錯誤。',
      },
      {
        type: 'group', title: '汽車引擎',
        stem: '<p>某汽車引擎每秒燃燒汽油放出 1.0 × 10⁵ J 的熱，其中 3.0 × 10⁴ J 轉為推動汽車的功。</p>',
        items: [
          { type: 'number', q: '這個引擎的效率是百分之多少？', answer: (3e4 / 1e5) * 100, unit: '%', explain: '3.0×10⁴ ÷ 1.0×10⁵ = 0.30 = 30%。' },
          {
            type: 'multi', q: '關於這個引擎，下列敘述哪些正確？',
            options: ['每秒約有 7.0 × 10⁴ J 的熱排到環境（廢氣、散熱器）', '只要完全消除摩擦，效率就能達到 100%', '排出的熱代表能量消失了', '熱機必須把一部分的熱排到低溫處', '把功轉換成熱可以達到 100%'],
            answer: [0, 3, 4], explain: '熱不能完全轉成功，即使沒有摩擦（B 錯）；能量守恆，只是變成排出的熱（C 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '一大桶 40 °C 的溫水和一小杯 90 °C 的熱水接觸（不計散熱），熱的傳遞方向為何？',
        options: ['先往一邊傳，再往另一邊傳', '由大桶溫水傳到小杯熱水，因為它的熱能多', '不會傳遞', '由小杯熱水傳到大桶溫水', '取決於容器的材料'],
        answer: 3, explain: '熱由高溫流向低溫，和誰的熱能比較多無關。',
      },
    ],
  },
};
