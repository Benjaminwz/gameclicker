// content/physics/p5-1.js：P5-1 能量的形式、轉換與守恆（課綱 PBa-Vc-2、PNc-Vc-3、PNc-Vc-4）
import { panel, slider, choice, readout, button, meter, eq, Anim } from '../kit.js';

export const g = 9.8;

/** 單擺＋空氣阻力：位能、動能、熱能三條能量長條，總和不變。 */
class Pendulum extends Anim {
  constructor(parent) { super(parent, { height: 320, label: '單擺的能量轉換' }); this.L = 1.5; this.m = 1; this.b = 0.15; this.th0 = 50; this.reset(); }
  reset() { this.t = 0; this.th = (this.th0 * Math.PI) / 180; this.w = 0; this.E0 = this.PE(); this.refresh(); }
  PE() { return this.m * g * this.L * (1 - Math.cos(this.th)); }
  KE() { return 0.5 * this.m * (this.L * this.w) ** 2; }
  update(dt) {
    const n = 20;
    for (let i = 0; i < n; i++) {
      const d = dt / n;
      const a = -(g / this.L) * Math.sin(this.th) - this.b * this.w; // 阻力 ∝ 速度（簡化）
      this.w += a * d; this.th += this.w * d;
    }
    if (this.t > 40) this.reset();
  }
  render(ctx, W, H) {
    const c = this.c, px = W * 0.3, py = 30, Lp = H - 110;
    const bx = px + Lp * Math.sin(this.th), by = py + Lp * Math.cos(this.th);
    ctx.strokeStyle = c.text2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
    ctx.fillStyle = c.wave; ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c.plotGrid; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(px - Lp, py + Lp); ctx.lineTo(px + Lp, py + Lp); ctx.stroke(); ctx.setLineDash([]);
    this.text('最低點（位能 0）', px - Lp * 0.7, py + Lp + 16, { size: 11, color: c.muted });
    const PE = this.PE(), KE = this.KE(), Q = Math.max(0, this.E0 - PE - KE);
    const bars = [['位能 mgh', PE, c.wave], ['動能 ½mv²', KE, c.vPos], ['熱能（空氣阻力）', Q, c.warn], ['總和', PE + KE + Q, c.text]];
    const x0 = W * 0.62, bw = W - x0 - 20, top = 40;
    bars.forEach(([name, v, col], i) => {
      const y = top + i * 52;
      ctx.fillStyle = c.surface2; ctx.fillRect(x0, y, bw, 22);
      ctx.fillStyle = col; ctx.fillRect(x0, y, (v / this.E0) * bw, 22);
      this.text(`${name}：${v.toFixed(2)} J`, x0, y - 5, { size: 12, color: c.text, weight: 600 });
    });
  }
}

/** 能量轉換鏈：每一步都有一部分變成熱散掉（桑基圖的簡化）。 */
class Chain extends Anim {
  constructor(parent) { super(parent, { height: 260, label: '能量轉換鏈與損失', still: true }); this.kind = 'hydro'; this.eff = null; }
  stages() {
    return {
      hydro: [['水的位能', 1], ['水輪機的動能', 0.9], ['發電機的電能', 0.95], ['輸電到你家', 0.93], ['LED 的光', 0.4]],
      car: [['汽油的化學能', 1], ['引擎的力學能', 0.3], ['傳動到輪子', 0.85]],
      fire: [['煤的化學能', 1], ['鍋爐的熱能', 0.88], ['蒸汽推動渦輪', 0.42], ['發電機的電能', 0.98]],
    }[this.kind];
  }
  render(ctx, W, H) {
    const c = this.c, st = this.stages();
    let e = 1, heat = 0;
    const colW = (W - 40) / st.length;
    st.forEach(([name, eff], i) => {
      const before = e; e *= eff; heat += before - e;
      const x = 20 + i * colW, h = (H - 90) * e;
      ctx.fillStyle = c.wave; ctx.fillRect(x + 8, H - 40 - h, colW - 30, h);
      ctx.fillStyle = c.warn; ctx.globalAlpha = 0.5; ctx.fillRect(x + 8, H - 40 - h - (before - e) * (H - 90), colW - 30, (before - e) * (H - 90)); ctx.globalAlpha = 1;
      this.text(name, x + colW / 2 - 7, H - 22, { size: 11, align: 'center', color: c.text });
      this.text(`${(e * 100).toFixed(0)}%`, x + colW / 2 - 7, H - 46 - h, { size: 12, align: 'center', weight: 700, color: c.wave });
      if (i) this.text(`效率 ${(eff * 100).toFixed(0)}%`, x + colW / 2 - 7, 18, { size: 11, align: 'center', color: c.muted });
    });
    this.text(`藍 = 還能用的能量　橘 = 這一步變成熱散掉（總共 ${(heat * 100).toFixed(0)}%）`, 12, H - 4, { size: 11, color: c.text2 });
    this.useful = e;
  }
}

export default {
  id: 'P5-1',
  title: '能量的形式、轉換與守恆',
  minutes: 11,
  codes: ['PBa-Vc-2', 'PNc-Vc-3', 'PNc-Vc-4'],
  summary: '能量可以換來換去，總量不變；但每換一次，通常都有一部分變成難以利用的熱',
  bridge: {
    known: '國中：動能、位能、力學能守恆；能量的各種形式（熱能、電能、化學能、光能）',
    added: '有摩擦時力學能「不見」的部分變成熱能（總能量仍守恆）；能量形式因觀察尺度而異；能量品質：轉換後作功能力會降低',
  },
  steps: [
    {
      title: '單擺：位能、動能、熱能的總和不變',
      html: `
        <p>擺錘從高處放手：<b>位能</b>減少、<b>動能</b>增加；擺到另一邊，動能又變回位能。</p>
        <p>如果有空氣阻力，每一擺都比上一擺低一點——力學能變少了。但能量沒有消失：它變成了空氣和擺錘的<b>熱能</b>（分子更亂的運動）。三條加起來的「總和」永遠不變：</p>
        <div class="formula">能量守恆：能量會轉換形式，但總量不變</div>
        <p>「能量的形式因<b>觀察尺度</b>不同而有不同說法」：從巨觀看，擺錘的動能「不見了」；放大到分子尺度看，它變成了無數分子雜亂的動能——也就是熱能。</p>
        <p class="note">動畫用單擺的運動方程式（含與速度成正比的阻力）一步步算出角度與速度，再算各種能量。</p>`,
      try: '先把阻力調到 0：位能和動能來回交換，熱能一直是 0。再把阻力加大：擺越擺越低，橘色的熱能越來越多，最下面的「總和」始終不變。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const p = new Pendulum(visual);
        slider(controls, { label: '空氣阻力', min: 0, max: 0.6, step: 0.05, value: 0.15, format: (v) => v.toFixed(2), onInput: (v) => { p.b = v; p.reset(); } });
        slider(controls, { label: '放手角度', min: 10, max: 80, step: 5, value: 50, format: (v) => `${v}°`, onInput: (v) => { p.th0 = v; p.reset(); } });
        const out = readout(controls);
        const show = () => out.set(eq(`擺長 ${p.L} m、質量 ${p.m} kg：一開始的位能 mgh = ${p.E0.toFixed(2)} J`));
        show();
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '重新放手', () => { p.reset(); show(); });
        p.playButton(r);
        return () => p.destroy();
      },
    },
    {
      title: '能量品質：守恆，卻越來越不好用',
      html: `
        <p>既然能量守恆，為什麼還要「節約能源」？因為每一次轉換，都有一部分變成<b>分散、溫度不高的熱</b>，很難再拿來作功。</p>
        <ul>
          <li><b>能量一樣的系統，作功能力不一定相同</b>（PNc-Vc-3）：一杯 1000 J 的高溫蒸汽能推動渦輪，散在一大池溫水裡的 1000 J 幾乎推不動任何東西。</li>
          <li><b>能量一旦轉換形式，作功效能通常會降低</b>（PNc-Vc-4）：能量沒有少，但「品質」變差了。</li>
        </ul>
        <div class="formula">效率 = 有用的輸出能量 ÷ 輸入的能量 × 100%　　多步驟時：總效率 = 各步驟效率相乘</div>
        <p class="note">各步驟的效率是常見的大約值（例如火力發電廠的蒸汽渦輪約 40%、汽車引擎約 30%），實際依設備而異。</p>`,
      try: '比較三條轉換鏈：火力發電的最終效率只有約三分之一，其餘都成了熱。注意每一欄「藍＋橘」的高度 = 前一欄的藍色：能量守恆。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const ch = new Chain(visual);
        const out = readout(controls);
        const show = () => { ch.refresh(); out.set(meter('最後還能用的能量', `${(ch.useful * 100).toFixed(1)}%`) + eq(`總效率 = ${ch.stages().slice(1).map(([, e]) => e.toFixed(2)).join(' × ')}`)); };
        choice(controls, { label: '轉換鏈', value: 'hydro', options: [{ value: 'hydro', text: '水力發電 → LED' }, { value: 'fire', text: '燃煤發電' }, { value: 'car', text: '汽車' }], onChange: (v) => { ch.kind = v; show(); } });
        show();
        return () => ch.destroy();
      },
    },
  ],
  keyPoints: [
    '能量守恆：能量可以在各種形式間轉換，總量不變。',
    '有摩擦或阻力時，力學能減少的部分轉換成熱能；總能量仍守恆。',
    '能量的形式因觀察尺度而異：巨觀的動能，在分子尺度是分子雜亂運動的熱能。',
    '能量一樣，作功能力不一定一樣；每次轉換通常有一部分變成難利用的熱，作功效能降低——所以要節約能源。',
    '多步驟轉換的總效率 = 各步驟效率相乘。',
  ],
  exam: {
    tests: [
      '描述能量轉換過程（如水力發電、單擺、雲霄飛車）中各種能量的增減。',
      '有摩擦時「力學能不守恆、總能量守恆」的判斷。',
      '效率的計算與比較；能量品質與節能的概念題。',
    ],
    traps: [
      '「能量守恆」和「力學能守恆」不同：有摩擦時力學能不守恆，但總能量守恆。',
      '能量守恆不代表不用節能：可用的（高品質）能量會越用越少。',
      '效率不可能超過 100%；串聯的步驟越多，總效率越低。',
    ],
    scope: 'PBa-Vc-2、PNc-Vc-3、4：能量轉換與守恆、能量品質。熵等熱力學第二定律的定量內容不在必修。',
  },
  quiz: [
    { type: 'number', q: '1 kg 的擺錘從比最低點高 0.2 m 處由靜止放手，忽略阻力，擺到最低點時的動能是多少 J？（g = 9.8 m/s²）', answer: 1 * 9.8 * 0.2, unit: 'J', explain: '位能全部轉為動能：mgh = 1 × 9.8 × 0.2 = 1.96 J。' },
    { type: 'choice', q: '擺錘因空氣阻力越擺越低，最後停下。下列敘述何者正確？', options: ['能量消失了', '力學能轉換成熱能，總能量守恆', '力學能守恆', '位能變成了質量'], answer: 1, explain: '力學能減少，轉為空氣與擺錘的熱能，總能量不變。' },
    { type: 'number', q: '一個過程分兩步，效率分別是 50% 和 80%，總效率是多少 %？', answer: 50 * 0.8, unit: '%', explain: '0.5 × 0.8 = 0.4 = 40%。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於能量，下列敘述哪些正確？',
        options: ['能量可以在不同形式之間轉換', '在任何過程中，總能量守恆', '有摩擦力作用時，力學能仍然守恆', '能量守恆，所以不需要節約能源', '能量轉換的過程中，常有一部分轉換成熱能散失'],
        answer: [0, 1, 4], explain: '有摩擦時力學能不守恆（C 錯）；可用的高品質能量會越用越少，仍要節能（D 錯）。',
      },
      {
        type: 'group', title: '雲霄飛車',
        stem: '<p>質量 500 kg 的雲霄飛車從離地 30 m 的最高點由靜止出發，沿軌道滑下。（g = 10 m/s²）</p>',
        items: [
          { type: 'number', q: '忽略摩擦，車滑到離地 10 m 處時，動能為多少 J？', answer: 500 * 10 * (30 - 10), unit: 'J', explain: '減少的位能 = mgΔh = 500 × 10 × 20 = 1.0×10⁵ J，全部變成動能。' },
          { type: 'single', q: '實際上車到達離地 10 m 處時，動能只有 9.0 × 10⁴ J。減少的 1.0 × 10⁴ J 最可能到哪裡去了？', options: ['變成了車的質量', '憑空消失', '變成熱能（摩擦與空氣阻力）', '儲存成化學能', '轉成核能'], answer: 2, explain: '摩擦與空氣阻力把一部分力學能轉成熱能；總能量仍守恆。' },
        ],
      },
      {
        type: 'single', q: '一池 30 °C 的溫水和一小鍋 300 °C 的熱油，假設兩者相對於 20 °C 的環境都多出相同的熱能。哪一個比較容易用來推動熱機作功？',
        options: ['溫水，因為體積比較大', '30 °C 的溫水', '兩者完全相同', '兩者都不能作功', '300 °C 的熱油'],
        answer: 4, explain: '能量一樣，作功能力不一定一樣：溫度高、集中的熱能「品質」較高，比較能用來作功。',
      },
      {
        type: 'number', q: '火力發電廠燃料的化學能有 40% 轉為電能，輸電過程又損失 5%（剩 95%）。用戶收到的電能占燃料化學能的百分之多少？',
        answer: 40 * 0.95, unit: '%', explain: '0.40 × 0.95 = 0.38 = 38%。',
      },
      {
        type: 'written', points: 2, q: '既然總能量守恆，為什麼我們還說有「能源危機」、要節約能源？',
        ref: '能量雖然不會消失，但每次轉換都有一部分變成分散、溫度不高的熱能，很難再用來作功；可利用的高品質能源（如化石燃料）會越用越少，所以仍要節約。',
        rubric: ['指出能量轉換時會變成難以利用的熱能（作功能力降低）', '說明可用的能源會減少，所以要節約'],
      },
    ],
  },
};
