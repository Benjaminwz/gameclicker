// content/physics/p1-1.js：P1-1 國際單位與測量（課綱 PEa-Vc-1、PEa-Vc-2、PMc-Vc-3）
import { panel, slider, choice, readout, meter, eq, plotStep, Anim } from '../kit.js';

// 導出單位 → 基本單位的次方（m, kg, s, A）
export const DERIVED = {
  N: { name: '力：牛頓 N', formula: 'F = ma', dims: { kg: 1, m: 1, s: -2 } },
  J: { name: '能量、功：焦耳 J', formula: 'W = Fd', dims: { kg: 1, m: 2, s: -2 } },
  W: { name: '功率：瓦特 W', formula: 'P = W/t', dims: { kg: 1, m: 2, s: -3 } },
  Pa: { name: '壓力：帕斯卡 Pa', formula: 'P = F/A', dims: { kg: 1, m: -1, s: -2 } },
  C: { name: '電荷：庫侖 C', formula: 'Q = It', dims: { A: 1, s: 1 } },
  V: { name: '電壓：伏特 V', formula: 'V = P/I', dims: { kg: 1, m: 2, s: -3, A: -1 } },
  Hz: { name: '頻率：赫茲 Hz', formula: 'f = 1/T', dims: { s: -1 } },
};
const BASE = [['m', '公尺（長度）'], ['kg', '公斤（質量）'], ['s', '秒（時間）'], ['A', '安培（電流）']];

/** 把導出單位拆成基本單位：每個基本單位畫一條長條，高度 = 次方。 */
class Dims extends Anim {
  constructor(parent) { super(parent, { height: 240, label: '導出單位拆成基本單位', still: true }); this.u = 'N'; }
  render(ctx, W, H) {
    const c = this.c, d = DERIVED[this.u].dims, mid = H / 2, bw = (W - 80) / BASE.length, sc = 26;
    ctx.strokeStyle = c.text2; ctx.beginPath(); ctx.moveTo(40, mid); ctx.lineTo(W - 20, mid); ctx.stroke();
    BASE.forEach(([u, name], i) => {
      const p = d[u] ?? 0, x = 50 + i * bw;
      ctx.fillStyle = p > 0 ? c.wave : c.wave2;
      ctx.fillRect(x + 10, p > 0 ? mid - p * sc : mid, bw - 30, Math.abs(p) * sc);
      this.text(`${u}${p ? (p === 1 ? '' : `^${p}`) : '⁰'}`, x + bw / 2 - 5, p >= 0 ? mid - p * sc - 6 : mid - p * sc + 16, { size: 14, weight: 700, align: 'center', color: p ? c.text : c.muted });
      this.text(name, x + bw / 2 - 5, H - 8, { size: 11, align: 'center', color: c.muted });
    });
    const str = BASE.filter(([u]) => d[u]).map(([u]) => (d[u] === 1 ? u : `${u}^${d[u]}`)).join('·');
    this.text(`1 ${this.u} = 1 ${str}`, 12, 20, { size: 14, weight: 700, color: c.text });
  }
}

export default {
  id: 'P1-1',
  title: '國際單位與測量',
  minutes: 9,
  codes: ['PEa-Vc-1', 'PEa-Vc-2', 'PMc-Vc-3'],
  summary: '所有物理量都能用 7 個基本單位組合出來；很多量是「先量基本量，再算出來」的',
  bridge: {
    known: '國中：公尺、公斤、秒；長度、質量、時間的測量；有效數字的初步概念',
    added: 'SI 七個基本單位與導出單位；由基本量間接測量（例：紙的厚度）；2019 年起基本單位改由物理常數定義；科學的態度與方法',
  },
  steps: [
    {
      title: '七個基本單位，組合出所有單位',
      html: `
        <p>國際單位制（SI）只有 7 個<b>基本單位</b>：公尺 m（長度）、公斤 kg（質量）、秒 s（時間）、安培 A（電流）、克耳文 K（溫度）、莫耳 mol（物質的量）、燭光 cd（發光強度）。</p>
        <p>其他單位都是由它們組合成的<b>導出單位</b>，從定義公式就能拆出來。例如力 F = ma，所以 1 N = 1 kg·m/s²。</p>
        <p>2019 年起，所有基本單位都改用<b>物理常數</b>來定義（例如公尺由光速、公斤由普朗克常數、秒由銫原子的特定躍遷頻率定義），不再依靠實體的「標準器」——任何實驗室原則上都能重現。</p>
        <p class="note">用單位檢查公式（因次分析）是好習慣：等號兩邊的單位必須相同。</p>`,
      try: '依序看 N、J、W：每多除一次時間，s 的次方就少 1。再看 V（伏特），它竟然要用到 4 個基本單位。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const dm = new Dims(visual);
        const out = readout(controls);
        const show = () => { out.set(meter(DERIVED[dm.u].name, DERIVED[dm.u].formula)); dm.refresh(); };
        choice(controls, { label: '導出單位', value: 'N', options: Object.keys(DERIVED).map((k) => ({ value: k, text: k })), onChange: (v) => { dm.u = v; show(); } });
        show();
        return () => dm.destroy();
      },
    },
    {
      title: '間接測量：怎麼量一張紙的厚度？',
      html: `
        <p>很多量沒辦法直接量，要<b>先量基本量、再計算</b>（PEa-Vc-2）。例如一張紙約 0.1 mm，用最小刻度 1 mm 的直尺直接量，根本量不出來。</p>
        <p>辦法：疊 N 張一起量，再除以 N。直尺的讀數誤差約 ±0.5 mm（固定），除以 N 之後，每張的誤差只剩 ±0.5/N mm——<b>疊越多張，結果越準</b>。</p>
        <p>同樣的想法：量 20 次擺動的總時間再除以 20 得到單擺週期；量一疊硬幣的總質量求一枚的質量。</p>
        <p class="note">科學的態度與方法（PMc-Vc-3）：測量一定有誤差；好的實驗設計會想辦法讓誤差變小，並且誠實寫出誤差範圍。</p>`,
      try: '從 5 張開始，慢慢加到 200 張：估計值的誤差條越縮越短，逼近真正的 0.1 mm。',
      build: plotStep({
        x: { min: 0, max: 200, label: '疊幾張（N）' },
        y: { min: 0, max: 0.3, label: '估計每張厚度（mm）' },
        params: [{ key: 'N', label: '疊的張數', min: 5, max: 200, step: 5, value: 10, format: (v) => `${v} 張` }],
        draw(g, p) {
          g.hline(0.1, { label: '真正的厚度 0.1 mm', color: g.c.good });
          g.curve((N) => 0.1 + 0.5 / N, { color: g.c.muted, dash: [4, 4], from: 2 });
          g.curve((N) => Math.max(0, 0.1 - 0.5 / N), { color: g.c.muted, dash: [4, 4], from: 2 });
          for (let N = 5; N <= p.N; N += 5) {
            const est = Math.round(N * 0.1) / N; // 直尺只能讀到整數 mm
            g.ctx.strokeStyle = g.c.wave; g.ctx.lineWidth = 1.2; g.ctx.beginPath(); g.ctx.moveTo(g.X(N), g.Y(est + 0.5 / N)); g.ctx.lineTo(g.X(N), g.Y(Math.max(0, est - 0.5 / N))); g.ctx.stroke();
            g.point(N, est, { r: 3 });
          }
        },
        readout: (p) => { const mm = Math.round(p.N * 0.1); return meter('直尺讀數（整疊）', `${mm} mm`) + eq(`每張 ≈ ${mm} ÷ ${p.N} = ${(mm / p.N).toFixed(3)} mm，誤差 ±${(0.5 / p.N).toFixed(3)} mm`); },
      }),
    },
  ],
  keyPoints: [
    'SI 七個基本單位：m、kg、s、A、K、mol、cd；其他都是導出單位（如 N = kg·m/s²、J = kg·m²/s²）。',
    '2019 年起，基本單位都以物理常數定義（光速、普朗克常數、銫原子頻率等）。',
    '許多物理量是由基本量的測量計算而得（間接測量）。',
    '把很小的量累積起來測量（疊紙、量多次擺動），可以減小誤差。',
    '測量一定有誤差；科學方法要設計實驗減小誤差並如實報告。',
  ],
  exam: {
    tests: [
      '辨認基本單位與導出單位；把導出單位化為基本單位（因次分析）。',
      '實驗設計：如何間接測量很小或很快的量、如何減小誤差。',
      '科學本質：單位定義的演進（從實體標準器到物理常數）。',
    ],
    traps: [
      '牛頓（N）、焦耳（J）、瓦特（W）、伏特（V）都是導出單位，不是基本單位。',
      '溫度的基本單位是克耳文 K，不是攝氏度。',
      '疊越多張紙「讀數誤差」不變（±0.5 mm），但「每張的誤差」變小。',
    ],
    scope: 'PEa-Vc-1、2、PMc-Vc-3：單位、間接測量、科學的態度與方法。',
  },
  quiz: [
    { type: 'choice', q: '下列哪一個是 SI 的基本單位？', options: ['牛頓', '焦耳', '安培', '伏特'], answer: 2, explain: '安培是電流的基本單位；其他三個都是導出單位。' },
    { type: 'choice', q: '焦耳（J）以基本單位表示為何？', options: ['kg·m/s', 'kg·m/s²', 'kg·m²/s²', 'kg·m²/s³'], answer: 2, explain: '功 = 力 × 距離 → (kg·m/s²) × m = kg·m²/s²。' },
    { type: 'number', q: '200 張紙疊起來厚 2.0 cm，平均每張厚多少 mm？', answer: 20 / 200, unit: 'mm', explain: '2.0 cm = 20 mm，20 ÷ 200 = 0.1 mm。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '下列哪些是國際單位制（SI）的基本單位？',
        options: ['公斤（kg）', '秒（s）', '牛頓（N）', '克耳文（K）', '瓦特（W）'],
        answer: [0, 1, 3], explain: '牛頓、瓦特是導出單位。',
      },
      {
        type: 'single', q: '功率的單位瓦特（W），以 SI 基本單位表示為何？',
        options: ['kg·m²/s', 'kg·m²/s²', 'kg·m/s²', 'kg·m/s³', 'kg·m²/s³'],
        answer: 4, explain: 'W = J/s = kg·m²/s² ÷ s = kg·m²/s³。',
      },
      {
        type: 'group', title: '量單擺的週期',
        stem: '<p>某生用手按碼表測量單擺的週期。他的反應時間造成每次按錶約有 ±0.2 s 的誤差。單擺的週期約 1.4 s。</p>',
        items: [
          { type: 'single', q: '下列哪一種做法，求得的週期誤差最小？', options: ['量半次擺動的時間再乘以 2', '只量 1 次擺動的時間', '量 1 次擺動的時間，重複 2 次取平均', '量擺動 20 次的總時間，再除以 20', '用目測估計'], answer: 3, explain: '總時間的誤差仍約 ±0.2 s，除以 20 後每次只剩約 ±0.01 s。' },
          { type: 'number', q: '他量到 20 次擺動共 28.4 s，單擺週期為多少 s？', answer: 28.4 / 20, unit: 's', explain: 'T = 28.4 ÷ 20 = 1.42 s。' },
        ],
      },
      {
        type: 'single', q: '2019 年國際度量衡大會修訂 SI，「公斤」改用下列哪一種方式定義？',
        options: ['以光速定義', '以存放在法國的鉑銥合金圓柱的質量定義', '以 1 公升水的質量定義', '以地球質量的一部分定義', '以普朗克常數的固定數值定義'],
        answer: 4, explain: '公斤改以普朗克常數 h 的固定數值定義，不再依靠實體標準器（國際公斤原器）。',
      },
      {
        type: 'single', q: '某公式寫成「速度 = 加速度 × 時間²」。用單位檢查，這個公式？',
        options: ['錯誤，右邊的單位是 m/s³', '正確', '錯誤，右邊的單位是 m，不是 m/s', '無法用單位判斷', '正確，因為都是 SI 單位'],
        answer: 2, explain: '(m/s²) × s² = m，左邊是 m/s，兩邊單位不同，公式一定錯。',
      },
    ],
  },
};
