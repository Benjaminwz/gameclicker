// content/physics/p6-3.js：P6-3 物質波、波粒二象性與基本交互作用（課綱 PKd-Vc-5～7、PKe-Vc-1～3）
import { panel, slider, choice, readout, button, meter, eq, plotStep, sci } from '../kit.js';
import { DoubleSlit } from '../../ui/widgets/interference.js';
import { deBroglie, M_E } from '../../sim/electro.js';

// 四種基本交互作用：相對強度（以強力為 1 的數量級，不同書的數字略有不同）與作用範圍
export const FORCES = [
  { name: '強力', s: 1, range: '約 10⁻¹⁵ m（原子核大小）', does: '把質子、中子綁在原子核裡' },
  { name: '電磁力', s: 1e-2, range: '無限遠（隨距離平方減弱）', does: '原子、分子、化學鍵、摩擦力、彈力' },
  { name: '弱作用', s: 1e-6, range: '約 10⁻¹⁸ m', does: '中子衰變成質子（β 衰變）、太陽核融合的一步' },
  { name: '重力', s: 1e-38, range: '無限遠（隨距離平方減弱）', does: '行星、恆星、星系的運動' },
];

export default {
  id: 'P6-3',
  title: '物質波與四種基本交互作用',
  minutes: 12,
  codes: ['PKd-Vc-5', 'PKd-Vc-6', 'PKd-Vc-7', 'PKe-Vc-1', 'PKe-Vc-2', 'PKe-Vc-3'],
  summary: '電子也會干涉：所有微觀粒子都有波粒二象性；自然界的一切交互作用歸結為四種基本力',
  bridge: {
    known: 'P3-4：雙狹縫干涉、光子一顆顆打出條紋；P6-1：光的粒子性；國中：原子核由質子與中子組成',
    added: '電子的雙狹縫干涉（物質波 λ = h/mv）；波粒二象性；牛頓力學在原子尺度不適用；強力、弱作用與四種基本交互作用',
  },
  steps: [
    {
      title: '電子的雙狹縫：電子也是波',
      html: `
        <p>光有波動性（干涉）也有粒子性（光電效應）。1924 年德布羅意大膽主張：<b>電子等粒子也有波動性</b>，波長</p>
        <div class="formula">λ = h / (m v)　（物質波）</div>
        <p>讓電子一個一個通過雙狹縫，每個電子在屏幕上只留下一個點，但累積之後出現<b>干涉條紋</b>——和 P3-4 的光子一模一樣。1927 年電子繞射實驗證實了物質波。</p>
        <p><b>波粒二象性</b>（PKd-Vc-6）：光子、電子以及所有微觀粒子，都同時具有粒子性和波動性；到底呈現哪一面，看實驗怎麼做。</p>
        <p class="note">電子的波長由下面的速度算出（約零點零幾奈米），所以狹縫要用微米等級；屏幕上的點依干涉強度隨機抽樣。</p>`,
      try: '把電子速度加倍：波長變一半，條紋間距也變一半。按「清空」，看條紋從隨機的點裡慢慢浮現。',
      build(stage) {
        const { visual, controls } = panel(stage);
        let v = 2e7;
        const nmOf = (vv) => deBroglie(M_E, vv) * 1e9;
        const ds = new DoubleSlit(visual, { nm: nmOf(v), dmm: 0.002, Lm: 1, amm: 0.0004, photons: true, rate: 80, Ymm: 0.08 });
        const out = readout(controls);
        const show = () => out.set(meter('電子的物質波波長', `${(nmOf(v) * 1000).toFixed(1)} pm`) + eq(`λ = h/(mv) = 6.63×10⁻³⁴ ÷ (9.11×10⁻³¹ × ${sci(v, 2)}) m　｜　縫距 2 µm、屏幕 1 m`));
        slider(controls, { label: '電子速度', min: 5e6, max: 5e7, log: true, value: v, format: (x) => `${sci(x, 2)} m/s`, onInput: (x) => { v = x; ds.set('nm', nmOf(x)); show(); } });
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '清空', () => { ds.clearHits(); ds.refresh(); });
        ds.playButton(r);
        show();
        return () => ds.destroy();
      },
    },
    {
      title: '為什麼棒球不會干涉？牛頓力學的適用範圍',
      html: `
        <p>如果所有東西都有物質波，為什麼丟出去的棒球不會繞射？因為它的波長小得離譜：</p>
        <ul>
          <li>棒球 0.145 kg、40 m/s：λ ≈ 10⁻³⁴ m，比原子核還小 10¹⁹ 倍，完全觀察不到波動性。</li>
          <li>電子 10⁶ m/s：λ ≈ 7 × 10⁻¹⁰ m，和原子的大小（10⁻¹⁰ m）差不多——波動性主導一切。</li>
        </ul>
        <p>所以在日常尺度，牛頓力學非常準；但到了<b>原子尺度以下，牛頓運動定律不再適用</b>（PKd-Vc-7），要用量子力學描述（例如電子不是沿著固定軌道繞原子核轉）。</p>`,
      try: '把質量從電子一路拉到棒球：波長和「物體大小」的差距越來越懸殊。',
      build: plotStep({
        x: { min: 1e-31, max: 1, log: true, label: '質量（kg）' },
        y: { min: 1e-36, max: 1e-6, log: true, label: '物質波波長（m）' },
        params: [{ key: 'm', label: '質量', min: 1e-31, max: 1, log: true, value: M_E, format: (x) => `${sci(x, 2)} kg` }, { key: 'v', label: '速度', min: 1, max: 1e6, log: true, value: 1e6, format: (x) => `${sci(x, 2)} m/s` }],
        draw(g, p) {
          g.hline(1e-10, { label: '原子大小 10⁻¹⁰ m' });
          g.hline(1e-15, { label: '原子核大小 10⁻¹⁵ m' });
          g.curve((m) => deBroglie(m, p.v), { label: `v = ${sci(p.v, 1)} m/s`, labelAt: 1e-20 });
          g.point(M_E, deBroglie(M_E, p.v), { color: g.c.wave3, label: '電子' });
          g.point(0.145, deBroglie(0.145, p.v), { color: g.c.wave2, label: '棒球', align: 'right' });
          g.point(p.m, deBroglie(p.m, p.v), { color: g.c.vPos });
        },
        readout: (p) => meter('物質波波長', `${sci(deBroglie(p.m, p.v), 2)} m`) + eq(`λ = h/(mv)。λ 遠小於物體或狹縫的大小 → 看不到波動性，牛頓力學適用`),
      }),
    },
    {
      title: '四種基本交互作用',
      html: `
        <p>原子核裡的質子都帶正電、互相排斥，為什麼原子核沒有散開？因為質子與質子、質子與中子、中子與中子之間有更強的吸引力——<b>強力</b>（PKe-Vc-1），但它只在原子核那麼小的距離內作用。</p>
        <p>單獨的中子不穩定，約十分鐘就會透過<b>弱作用</b>衰變成質子、電子和反微中子（PKe-Vc-2）。</p>
        <p>物理學家發現，自然界所有的交互作用都可以歸結為<b>四種基本交互作用</b>（PKe-Vc-3）：重力、電磁力、強力、弱作用。摩擦力、彈力、正向力、化學鍵……其實都是<b>電磁力</b>的表現。</p>
        <p class="note">相對強度是數量級（以強力為 1）；不同書、不同比較方式的數字略有不同，重點是「強力 &gt; 電磁力 &gt; 弱作用 &gt;&gt; 重力」。</p>`,
      try: '點選每一種力，看它的作用範圍和負責的現象。重力最弱，為什麼卻主宰宇宙？（提示：作用範圍無限遠、只有吸引、大物體電中性）',
      build: plotStep({
        x: { min: 1e-40, max: 10, log: true, label: '相對強度（以強力為 1，對數刻度）' },
        y: { min: 0, max: 5, label: '', ticks: [] },
        choices: [{ key: 'k', label: '看哪一種', value: 0, options: FORCES.map((f, i) => ({ value: i, text: f.name })) }],
        draw(g, p) {
          FORCES.forEach((f, i) => {
            const y = 4.2 - i;
            g.ctx.fillStyle = i === p.k ? g.c.vPos : g.c.wave; g.ctx.globalAlpha = i === p.k ? 1 : 0.55;
            g.ctx.fillRect(g.X(1e-40), g.Y(y) - 10, g.X(f.s) - g.X(1e-40), 20); g.ctx.globalAlpha = 1;
            g.label(`${f.name}　${f.s === 1 ? '1' : `10${String(Math.round(Math.log10(f.s))).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`}`, 1e-39, y + 0.45);
          });
        },
        readout: (p) => { const f = FORCES[p.k]; return meter(f.name, `作用範圍：${f.range}`) + eq(`負責：${f.does}`); },
      }),
    },
  ],
  keyPoints: [
    '物質波：粒子也有波動性，λ = h/(mv)；電子的雙狹縫干涉證實電子的波動性。',
    '波粒二象性：光子、電子及所有微觀粒子都同時具有粒子性和波動性。',
    '牛頓運動定律在原子尺度以下不適用，需要量子力學。',
    '強力：原子核內核子之間的吸引力，作用範圍約 10⁻¹⁵ m；弱作用：使中子衰變成質子等粒子。',
    '四種基本交互作用：重力、電磁力、強力、弱作用；日常的接觸力都是電磁力。',
  ],
  exam: {
    tests: [
      '電子雙狹縫實驗的意義（物質波、波粒二象性）；與光的雙狹縫、光電效應一起比較。',
      '物質波波長的比例推理（速度加倍、質量不同）。',
      '四種基本交互作用的辨認：原子核為何不散開、中子衰變、摩擦力屬於哪一種。',
    ],
    traps: [
      '摩擦力、彈力、正向力不是「基本」交互作用，它們是電磁力的表現。',
      '強力只在極短距離作用，所以原子核外感受不到。',
      '物質波波長和動量 mv 成反比：速度越快、質量越大，波長越短。',
      '波粒二象性不是「有時是波、有時是粒子」的物質在變身，而是同時具有兩種性質。',
    ],
    scope: 'PKd-Vc-5～7、PKe-Vc-1～3：都是定性或簡單比例。λ = h/mv 只做比例推理。',
  },
  quiz: [
    { type: 'choice', q: '電子的速度變為原來的 2 倍，它的物質波波長變為原來的幾倍？', options: ['2 倍', '1/2', '4 倍', '不變'], answer: 1, explain: 'λ = h/(mv)，v 變 2 倍 → λ 變 1/2。' },
    { type: 'choice', q: '使原子核中的質子不會因為電力互相排斥而散開的主要是哪一種力？', options: ['重力', '電磁力', '強力', '弱作用'], answer: 2, explain: '強力在原子核尺度比電磁力強，把核子綁在一起。' },
    { type: 'choice', q: '下列哪一個「不是」四種基本交互作用之一？', options: ['重力', '摩擦力', '強力', '弱作用'], answer: 1, explain: '摩擦力是原子、分子之間電磁力的表現，不是基本交互作用。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於電子的雙狹縫實驗，下列敘述哪些正確？',
        options: ['電子一個一個通過狹縫，累積後在屏幕上形成干涉條紋', '這個實驗顯示電子具有波動性', '每一個電子在屏幕上留下一整組條紋', '電子的物質波波長與其動量成反比', '電子只具有粒子性，所以不會形成條紋'],
        answer: [0, 1, 3], explain: '每個電子只留下一個點（C 錯）；電子有波粒二象性（E 錯）。',
      },
      {
        type: 'single', q: '一顆棒球和一個電子以相同的速率運動，誰的物質波波長比較長？',
        options: ['電子', '棒球', '一樣長', '棒球沒有物質波', '無法比較'],
        answer: 0, explain: 'λ = h/(mv)，速率相同時質量小的電子波長長得多。棒球也有物質波，只是極短。',
      },
      {
        type: 'group', title: '基本交互作用',
        stem: '<p>自然界的一切交互作用可歸納為重力、電磁力、強力、弱作用四種。</p>',
        items: [
          { type: 'single', q: '「自由中子約十分鐘會衰變成質子、電子和反微中子」主要與哪一種交互作用有關？', options: ['重力', '電磁力', '強力', '弱作用', '摩擦力'], answer: 3, explain: '中子衰變（β 衰變）是弱作用造成的。' },
          {
            type: 'multi', q: '下列配對哪些正確？',
            options: ['月球繞地球運行——重力', '原子核內質子與中子結合——強力', '書本放在桌上受到的正向力——電磁力', '電子繞原子核——強力', '物體間的摩擦力——弱作用'],
            answer: [0, 1, 2], explain: '電子與原子核靠電磁力（D 錯）；摩擦力是電磁力（E 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '下列關於牛頓運動定律適用範圍的敘述，何者正確？',
        options: ['只在真空中適用', '在任何尺度都完全適用', '只適用於天體運動', '只適用於電子的運動', '在原子尺度以下不適用，需用量子力學描述'],
        answer: 4, explain: 'PKd-Vc-7：牛頓運動定律在原子尺度以下不適用。',
      },
    ],
  },
};
