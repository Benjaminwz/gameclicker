// content/physics/p6-2.js：P6-2 原子光譜與能階（課綱 PKd-Vc-3、PKd-Vc-4）
import { panel, slider, choice, readout, meter, eq, Anim } from '../kit.js';
import { hLevel, transitionLambda } from '../../sim/electro.js';
import { wavelengthRGB } from '../../sim/waves.js';

// 常見元素的可見亮線（nm）。氫用能階公式算；氦、鈉是常見的實驗值。
export const LINES = {
  H: { name: '氫', lines: [3, 4, 5, 6].map((n) => transitionLambda(n, 2) * 1e9) },
  He: { name: '氦', lines: [447.1, 501.6, 587.6, 667.8] },
  Na: { name: '鈉', lines: [589.0, 589.6] },
};

/** 氫原子能階圖：選上下兩個能階，畫出躍遷與放出的光。 */
class Levels extends Anim {
  constructor(parent) { super(parent, { height: 330, label: '氫原子能階與躍遷', still: true }); this.hi = 3; this.lo = 2; }
  render(ctx, W, H) {
    const c = this.c, x0 = 70, x1 = W * 0.55, top = 24, bot = H - 30;
    const Y = (E) => top + ((E - 0) / (-13.6)) * (bot - top) * 0.97;
    for (let n = 1; n <= 7; n++) {
      const y = Y(hLevel(n));
      ctx.strokeStyle = n === this.hi || n === this.lo ? c.text : c.border; ctx.lineWidth = n === this.hi || n === this.lo ? 2.5 : 1.2;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
      if (n <= 5 || n === 7) this.text(n === 7 ? 'n → ∞（0 eV）' : `n = ${n}　${hLevel(n).toFixed(2)} eV`, x1 + 6, y + 4, { size: 11, color: c.text2 });
    }
    ctx.strokeStyle = c.border; ctx.beginPath(); ctx.moveTo(x0, Y(0)); ctx.lineTo(x1, Y(0)); ctx.stroke();
    const lam = transitionLambda(this.hi, this.lo) * 1e9, rgb = wavelengthRGB(lam);
    const col = rgb ? `rgb(${rgb.join(',')})` : c.muted;
    this.arrow((x0 + x1) / 2, Y(hLevel(this.hi)), (x0 + x1) / 2, Y(hLevel(this.lo)), { color: c.vPos, width: 3 });
    // 放出的光子：一段波
    const ax = (x0 + x1) / 2 + 12, ay = (Y(hLevel(this.hi)) + Y(hLevel(this.lo))) / 2;
    ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let i = 0; i <= 60; i++) { const x = ax + i * 1.6, y = ay + 7 * Math.sin(i / (2 + lam / 200)); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.stroke();
    const series = { 1: '來曼系（紫外線）', 2: '巴耳末系（可見光為主）', 3: '帕申系（紅外線）' }[this.lo];
    this.text(`${this.hi} → ${this.lo}：λ = ${lam.toFixed(1)} nm　${series}`, 12, 16, { size: 13, weight: 700, color: c.text });
    this.text(rgb ? '可見光' : lam < 380 ? '紫外線（看不見）' : '紅外線（看不見）', ax + 100, ay + 4, { size: 12, weight: 700, color: rgb ? col : c.muted });
  }
}

/** 光譜：連續、放射（亮線）、吸收（暗線）。 */
class Spectra extends Anim {
  constructor(parent) { super(parent, { height: 220, label: '連續光譜、放射光譜與吸收光譜', still: true }); this.el = 'H'; }
  render(ctx, W, H) {
    const c = this.c, lo = 380, hi = 750, L = 16, R = W - 16, X = (nm) => L + ((nm - lo) / (hi - lo)) * (R - L);
    const band = (y, kind, label) => {
      for (let px = L; px < R; px++) {
        const nm = lo + ((px - L) / (R - L)) * (hi - lo), rgb = wavelengthRGB(nm) ?? [0, 0, 0];
        ctx.fillStyle = kind === 'emit' ? '#000' : `rgb(${rgb.join(',')})`;
        ctx.fillRect(px, y, 1.5, 40);
      }
      if (kind !== 'cont') for (const nm of LINES[this.el].lines) {
        const rgb = wavelengthRGB(nm) ?? [255, 255, 255];
        ctx.fillStyle = kind === 'emit' ? `rgb(${rgb.join(',')})` : '#000';
        ctx.fillRect(X(nm) - 1.5, y, 3, 40);
      }
      this.text(label, L, y - 6, { size: 12, weight: 600, color: c.text });
    };
    band(24, 'cont', '連續光譜（白熾燈、太陽表面）');
    band(92, 'emit', `放射光譜：${LINES[this.el].name}的高溫稀薄氣體發光（亮線）`);
    band(160, 'abs', `吸收光譜：白光穿過${LINES[this.el].name}的低溫氣體（暗線）`);
  }
}

export default {
  id: 'P6-2',
  title: '原子光譜與能階',
  minutes: 11,
  codes: ['PKd-Vc-3', 'PKd-Vc-4'],
  summary: '原子的能量只能是特定的值（能階）；電子在能階之間跳，就放出或吸收特定顏色的光',
  bridge: {
    known: 'P6-1：光子能量 E = hf = hc/λ；國中：原子由原子核與電子組成；P3-2：氫的譜線條碼',
    added: '能階的概念、躍遷時光子能量 = 能階差；放射光譜與吸收光譜；光譜是元素的「指紋」',
  },
  steps: [
    {
      title: '能階：電子的能量只能是某些值',
      html: `
        <p>高溫的氫氣發出的光，經稜鏡（或光柵）分開後不是連續的彩虹，而是幾條特定顏色的<b>亮線</b>——每一種元素都有自己的一組亮線（<b>原子光譜</b>）。</p>
        <p>解釋：原子中電子的能量只能是一些特定的值，叫<b>能階</b>（像樓梯的一階一階，不能停在中間）。氫原子的能階：</p>
        <div class="formula">E_n = −13.6 / n² eV　（n = 1, 2, 3, …；n = 1 是最低的基態）</div>
        <p>電子從高能階跳到低能階時，放出一個光子，<b>光子能量剛好等於兩能階的差</b>：</p>
        <div class="formula">hf = hc / λ = E高 − E低</div>
        <p>能階差是固定的，所以放出的光只有特定的頻率（顏色）。</p>`,
      try: '固定下能階 n = 2，把上能階從 3 調到 6：放出的光從紅（656 nm）變成藍紫（410 nm）——這就是 P3-2 的氫譜線。再把下能階改成 1：全部變成紫外線。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const lv = new Levels(visual);
        const out = readout(controls);
        const show = () => {
          if (lv.hi <= lv.lo) lv.hi = lv.lo + 1;
          const dE = hLevel(lv.hi) - hLevel(lv.lo);
          out.set(meter('光子能量 = 能階差', `${dE.toFixed(2)} eV`) + eq(`λ = hc / ΔE = 1240 eV·nm ÷ ${dE.toFixed(2)} eV ≈ ${(transitionLambda(lv.hi, lv.lo) * 1e9).toFixed(1)} nm`));
          lv.refresh();
        };
        const hiS = slider(controls, { label: '上能階 n', min: 2, max: 7, step: 1, value: 3, format: (v) => `${v}`, onInput: (v) => { lv.hi = Math.max(v, lv.lo + 1); hiS.set(lv.hi); show(); } });
        choice(controls, { label: '下能階', value: 2, options: [1, 2, 3].map((n) => ({ value: n, text: `n = ${n}` })), onChange: (v) => { lv.lo = v; if (lv.hi <= v) { lv.hi = v + 1; hiS.set(lv.hi); } show(); } });
        show();
        return () => lv.destroy();
      },
    },
    {
      title: '放射光譜與吸收光譜：元素的指紋',
      html: `
        <ul>
          <li><b>連續光譜</b>：高溫的固體、液體或高密度氣體（白熾燈、太陽表面）發出各種顏色連在一起的光。</li>
          <li><b>放射光譜（亮線）</b>：高溫稀薄氣體的原子從高能階往下跳，只發出特定波長的光。</li>
          <li><b>吸收光譜（暗線）</b>：白光穿過低溫的氣體，原子只吸收能把電子從低能階打到高能階的那些光子——在連續光譜上留下暗線。</li>
        </ul>
        <p>同一種元素，<b>暗線和亮線的位置相同</b>（能階差一樣）。所以分析星光的暗線，就知道恆星大氣裡有哪些元素——天文學家就是這樣知道太陽有氦的（氦就是先在太陽光譜中發現的）。也連到地科：恆星的顏色與光譜（E1）。</p>`,
      try: '切換氫、氦、鈉：每種元素的「條碼」都不一樣。比較中間（亮線）和下面（暗線）：位置完全對齊。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const sp = new Spectra(visual);
        const out = readout(controls);
        const show = () => { out.set(eq(`${LINES[sp.el].name}的可見光譜線：${LINES[sp.el].lines.map((x) => x.toFixed(1)).join('、')} nm`)); sp.refresh(); };
        choice(controls, { label: '元素', value: 'H', options: Object.entries(LINES).map(([k, v]) => ({ value: k, text: v.name })), onChange: (v) => { sp.el = v; show(); } });
        show();
        return () => sp.destroy();
      },
    },
  ],
  keyPoints: [
    '原子中電子的能量是不連續的（能階）；氫原子 E_n = −13.6/n² eV，n = 1 為基態。',
    '電子由高能階躍遷到低能階，放出光子：hf = E高 − E低；吸收光子則由低到高。',
    '原子光譜是線狀光譜，每種元素不同，可用來鑑定元素（光譜分析）。',
    '同一元素的放射光譜亮線與吸收光譜暗線位置相同。',
    '氫的可見光譜線（巴耳末系）來自 n ≥ 3 躍遷到 n = 2；到 n = 1 的是紫外線。',
  ],
  exam: {
    tests: [
      '由能階圖算光子能量、比較波長（能階差越大，波長越短）。',
      '判斷連續光譜、放射光譜、吸收光譜的成因。',
      '光譜分析的應用：鑑定元素、恆星的組成（常與地科恆星光譜一起考）。',
    ],
    traps: [
      '能階差越大 → 光子能量越大 → 頻率越高 → 波長越短。',
      '電子只能吸收「剛好」等於能階差的光子能量；不夠或多一點都不行（游離除外）。',
      '吸收光譜是「暗線」，位置和放射光譜的亮線相同，不是互補的位置。',
      '能階是負值：越往上（n 越大）能量越高、越接近 0。',
    ],
    scope: 'PKd-Vc-3、4：原子光譜與能階的概念。波耳模型的半徑、能階公式推導屬選修；這裡的 −13.6/n² 只用來算圖。',
  },
  quiz: [
    { type: 'number', q: '氫原子的電子從 n = 2 躍遷到 n = 1，放出光子的能量是多少 eV？（E_n = −13.6/n² eV）', answer: hLevel(2) - hLevel(1), unit: 'eV', explain: 'ΔE = −3.4 − (−13.6) = 10.2 eV（紫外線）。' },
    { type: 'choice', q: '氫原子由 n = 4 → 2 與 n = 3 → 2 的躍遷相比，哪一個放出的光波長較短？', options: ['4 → 2', '3 → 2', '一樣長'], answer: 0, explain: '4 → 2 的能階差較大 → 光子能量較大 → 波長較短（486 nm 比 656 nm 短）。' },
    { type: 'choice', q: '白光通過低溫的鈉蒸氣，光譜上會看到什麼？', options: ['連續光譜', '鈉特定波長位置的暗線', '鈉特定波長位置的亮線', '全部變暗'], answer: 1, explain: '低溫氣體吸收特定波長 → 吸收光譜的暗線，位置和鈉的亮線相同（約 589 nm）。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '氫原子能階',
        stem: '<p>氫原子的能階為 E₁ = −13.6 eV、E₂ = −3.40 eV、E₃ = −1.51 eV、E₄ = −0.85 eV。（hc ≈ 1240 eV·nm）</p>',
        items: [
          { type: 'number', q: '電子由 n = 3 躍遷到 n = 2，放出光子的波長約為多少 nm？', answer: 1240 / (3.40 - 1.51), tol: 0.02, unit: 'nm', explain: 'ΔE = 3.40 − 1.51 = 1.89 eV，λ = 1240 ÷ 1.89 ≈ 656 nm（紅光）。' },
          {
            type: 'multi', q: '下列敘述哪些正確？',
            options: ['由 n = 4 躍遷到 n = 1 放出的光子能量最大（在這四個能階之間）', '由 n = 2 躍遷到 n = 1 放出的是紫外線', '由 n = 1 躍遷到 n = 3 需要吸收 12.09 eV 的光子', '能量 5 eV 的光子可以讓基態電子躍遷到 n = 2', '能階越高，能量越負'],
            answer: [0, 1, 2], explain: 'n = 1 → 2 需要剛好 10.2 eV，5 eV 不夠（D 錯）；能階越高越接近 0（E 錯）。C：−1.51 − (−13.6) = 12.09 eV。',
          },
        ],
      },
      {
        type: 'single', q: '天文學家分析太陽光譜，發現許多暗線。這些暗線主要是怎麼產生的？',
        options: ['望遠鏡的鏡片刮傷', '地球的海水反射', '太陽內部的核分裂', '太陽外層較冷的氣體吸收了特定波長的光', '光在太空中被減速'],
        answer: 3, explain: '太陽表面發出連續光譜，經過外層氣體時特定波長被吸收，形成吸收光譜的暗線（夫朗和斐譜線）。',
      },
      {
        type: 'multi', q: '關於光譜，下列敘述哪些正確？',
        options: ['每種元素的原子光譜都不同，可用來鑑定元素', '白熾燈發出的是連續光譜', '同一元素的吸收暗線與放射亮線在相同波長位置', '原子光譜是連續光譜', '霓虹燈管中稀薄的氣體通電發光，產生的是線狀光譜'],
        answer: [0, 1, 2, 4], explain: '原子光譜是線狀（不連續）光譜（D 錯）。',
      },
      {
        type: 'single', q: '為什麼原子只能放出特定波長的光，而不是連續光譜？',
        options: ['原子核只能吸收特定的光', '光在原子中會被過濾', '原子太小，只能放出短波長的光', '電子繞原子核的速率固定', '原子中電子的能量只能是特定的值（能階）'],
        answer: 4, explain: '能階不連續 → 能階差是固定的幾個值 → 光子能量（頻率）只有特定幾個。',
      },
    ],
  },
};
