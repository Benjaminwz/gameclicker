// content/physics/p3-4.js：P3-4 干涉（課綱 PKa-Vc-5、PKa-Vc-6；最後一步預告 PKd-Vc-5、PKd-Vc-6）
import { panel, slider, choice, toggle, readout, liveText, svgPlot, button } from '../kit.js';
import { twoSource, DoubleSlit } from '../../ui/widgets/interference.js';
import { doubleSlitI, fringeSpacing } from '../../sim/waves.js';

// 題組圖：同一組雙狹縫（d、L）分別用藍光、紅光（測試會重算條紋間距）
export const FIG = { d: 0.3e-3, L: 1.5, blue: 450e-9, red: 650e-9 };

export default {
  id: 'P3-4',
  title: '干涉',
  minutes: 15,
  codes: ['PKa-Vc-5', 'PKa-Vc-6'],
  summary: '兩個波相遇會疊加：程差決定加強還是抵消。雙狹縫的亮暗紋是「光是波」的證據',
  bridge: {
    known: '國中：光的反射與折射；生活中看過肥皂泡上的彩色花紋',
    added: '波的疊加 → 建設性與破壞性干涉；水波槽的節線；楊氏雙狹縫，以及光子一顆顆打出條紋（量子的預告）',
  },
  steps: [
    {
      title: '兩個波相遇：位移直接相加',
      html: `
        <p>水波槽裡有兩個<b>同步</b>上下振動的波源 S₁、S₂。兩個波在水面上相遇時，每一點的位移就是兩個波的位移<b>相加</b>（疊加原理）。</p>
        <ul>
          <li>波峰遇到波峰、波谷遇到波谷 → 加強：<b>建設性干涉</b>。</li>
          <li>波峰遇到波谷 → 互相抵消：<b>破壞性干涉</b>。</li>
        </ul>
        <p>畫面每一個點都是程式把兩個圓形波加起來算出來的。看得到一條條幾乎不動的「安靜帶」從兩波源之間放射出去，那就是破壞性干涉的位置。</p>`,
      try: '點一下水面放探針，讀它到 S₁、S₂ 的距離差。找一個「程差 ≈ 1.0 λ」和一個「≈ 0.5 λ」的點，比較那裡的水面振動得大不大。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(controls);
        const show = liveText(out);
        const ts = twoSource(visual, {
          lamCm: 2.5, dCm: 7,
          onProbe: (i) => show(i
            ? `<p class="eq">到 S₁ 的距離 ${i.r1.toFixed(2)} cm、到 S₂ ${i.r2.toFixed(2)} cm</p>` +
              `<div class="meter"><span class="meter-label">程差 |r₁ − r₂|</span><span class="meter-value">${i.delta.toFixed(2)} cm = ${i.ratio.toFixed(2)} λ</span></div>` +
              `<p class="eq">疊加後的振幅 = 兩個波振幅相加的 ${Math.round(i.rel * 100)}%（100% 完全加強、0% 完全抵消）</p>`
            : '<p class="small muted">點水面放探針。</p>'),
        });
        slider(controls, { label: '波長 λ', min: 1.5, max: 4, step: 0.1, value: 2.5, format: (v) => `${v.toFixed(1)} cm`, onInput: (v) => ts.set('lamCm', v) });
        slider(controls, { label: '波源間距 d', min: 2, max: 12, step: 0.5, value: 7, format: (v) => `${v.toFixed(1)} cm`, onInput: (v) => ts.set('dCm', v) });
        ts.field.playButton(controls);
        return () => ts.destroy();
      },
    },
    {
      title: '程差決定亮或暗：節線',
      html: `
        <p>兩個同步的波源，波從 S₁、S₂ 走到 P 點的距離分別是 r₁、r₂。差 Δ = |r₁ − r₂| 叫<b>程差</b>：</p>
        <div class="formula">Δ = 0、λ、2λ、… → 步調一致 → 建設性（腹線）<br>Δ = ½λ、1½λ、2½λ、… → 步調相反 → 破壞性（節線）</div>
        <p>「到兩點距離差固定」的曲線是<b>雙曲線</b>，所以節線是一條條雙曲線。程差最大只能到 d（在兩波源連線上），所以</p>
        <ul>
          <li>波源間距 d 越大、或波長 λ 越短 → 能放進的「半波長奇數倍」越多 → <b>節線越多、越密</b>。</li>
        </ul>
        <p>切到「振動的強弱」：顏色深 = 振動大，白色的線就是節線。</p>
        <p class="note">延伸：兩波源「反相」（一個往上時另一個往下）時，條件剛好對調，中垂線會變成節線。</p>`,
      try: 'd = 7 cm、λ = 2.5 cm 時數一數節線，再看讀數算的對不對。然後把 λ 調小：節線變多；把 d 調小：節線變少。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(controls);
        const ts = twoSource(visual, { lamCm: 2.5, dCm: 7, mode: 'amp' });
        const show = () => {
          const p = ts.p;
          const n = ts.nodal();
          const list = [];
          if (p.inPhase) for (let m = 0; (m + 0.5) * p.lamCm < p.dCm; m++) list.push(`${(m + 0.5)}λ = ${((m + 0.5) * p.lamCm).toFixed(1)} cm`);
          else for (let m = 0; m * p.lamCm < p.dCm; m++) list.push(`${m}λ = ${(m * p.lamCm).toFixed(1)} cm`);
          out.set(`<div class="meter"><span class="meter-label">整個水面的節線</span><span class="meter-value">${n} 條</span></div>` +
            `<p class="eq">程差要小於 d = ${p.dCm.toFixed(1)} cm 才存在：${list.join('、')}</p>` +
            `<p class="eq">${p.inPhase ? '每一個程差對應一條雙曲線的兩支（S₁ 側、S₂ 側）' : '程差 0 是中垂線（1 條），其他每個程差兩支'}</p>`);
        };
        slider(controls, { label: '波長 λ', min: 1.5, max: 4, step: 0.1, value: 2.5, format: (v) => `${v.toFixed(1)} cm`, onInput: (v) => { ts.set('lamCm', v); show(); } });
        slider(controls, { label: '波源間距 d', min: 2, max: 12, step: 0.5, value: 7, format: (v) => `${v.toFixed(1)} cm`, onInput: (v) => { ts.set('dCm', v); show(); } });
        choice(controls, { label: '畫面', value: 'amp', options: [{ value: 'wave', text: '瞬間的水面' }, { value: 'amp', text: '振動的強弱' }], onChange: (m) => ts.set('mode', m) });
        toggle(controls, { label: '兩波源反相（延伸）', value: false, onChange: (v) => { ts.set('inPhase', !v); show(); } });
        show();
        return () => ts.destroy();
      },
    },
    {
      title: '楊氏雙狹縫：光也會干涉',
      html: `
        <p>1801 年前後，楊氏讓一道光通過兩條很靠近的狹縫。兩條縫來自同一道光，就像兩個<b>同步的波源</b>，在屏幕上疊加出<b>亮暗相間的條紋</b>。</p>
        <p>「光 + 光 = 暗」只有波才做得到（波峰遇波谷抵消），所以干涉條紋是光具有<b>波動性</b>的有力證據。</p>
        <p>改變條件時，條紋間距的趨勢（必修重點是這個）：</p>
        <ul>
          <li>波長 λ 變長（藍 → 紅）→ 間距變大</li>
          <li>縫距 d 變大 → 間距變小</li>
          <li>屏幕距離 L 變遠 → 間距變大</li>
        </ul>
        <p>白光含有各種波長：中央每種顏色都是亮紋 → <b>中央是白色</b>；兩旁紅光的條紋比較寬，所以會出現彩色的邊。</p>
        <p class="note">讀數裡的 Δy ≈ Lλ/d 只是用來讓圖正確；圖上的強度是用波的疊加算的。</p>`,
      try: '把波長從 450 nm 拉到 650 nm，看條紋變寬；縫距加大，條紋變密。最後勾「白光」，看中央白、兩邊彩色。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const ds = new DoubleSlit(visual, { nm: 550, dmm: 0.25, Lm: 1.0 });
        const out = readout(controls);
        const show = () => {
          if (ds.white) { out.set('<p class="eq">白光：每個波長各自干涉，再把顏色加起來。</p>'); return; }
          const th = ds.theorySpacing(), me = ds.measuredSpacing();
          out.set(`<div class="meter"><span class="meter-label">相鄰亮紋間距（從強度圖量）</span><span class="meter-value">${me ? me.toFixed(2) + ' mm' : '超出畫面'}</span></div>` +
            `<p class="eq">對照 Lλ/d = ${ds.Lm.toFixed(2)} × ${ds.nm} nm ÷ ${ds.dmm.toFixed(2)} mm = ${th.toFixed(2)} mm</p>`);
        };
        slider(controls, { label: '波長 λ', min: 400, max: 700, step: 5, value: 550, format: (v) => `${v} nm`, onInput: (v) => { ds.set('nm', v); show(); } });
        slider(controls, { label: '縫距 d', min: 0.1, max: 1.0, step: 0.01, value: 0.25, format: (v) => `${v.toFixed(2)} mm`, onInput: (v) => { ds.set('dmm', v); show(); } });
        slider(controls, { label: '屏幕距離 L', min: 0.5, max: 3, step: 0.05, value: 1.0, format: (v) => `${v.toFixed(2)} m`, onInput: (v) => { ds.set('Lm', v); show(); } });
        toggle(controls, { label: '白光', value: false, onChange: (v) => { ds.set('white', v); show(); } });
        show();
        return () => ds.destroy();
      },
    },
    {
      title: '一顆一顆的光子，也會排出條紋',
      html: `
        <p>把光調到非常暗，暗到光子一次只有一顆通過裝置。每顆光子在屏幕上只留下<b>一個點</b>，落點看起來很隨機。</p>
        <p>但點累積多了，<b>干涉條紋就浮現出來</b>：每顆光子落在哪裡的「機率」，正好跟波的強度分布一樣。</p>
        <p>切到「沒有干涉」：如果兩條縫的光只是強度相加（像兩把噴漆），屏幕上只有一大片，沒有暗紋。</p>
        <p>電子做雙狹縫實驗也會得到干涉條紋——光和電子都同時有粒子性和波動性（<b>波粒二象性</b>，P6 會再學）。</p>
        <p class="note">落點是依強度分布隨機抽樣產生的，每次重來都不一樣，但累積的形狀一定一樣。</p>`,
      try: '按「清空」，先只看前 50 顆：看得出條紋嗎？等到幾千顆，條紋就清楚了。切換「沒有干涉」再比較。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const ds = new DoubleSlit(visual, { nm: 550, dmm: 0.25, Lm: 1.0, photons: true, rate: 40 });
        choice(controls, { label: '模型', value: 'q', options: [{ value: 'q', text: '光子（有干涉）' }, { value: 'c', text: '沒有干涉（強度直接相加）' }], onChange: (v) => ds.set('quantum', v === 'q') });
        slider(controls, { label: '光子數／秒', min: 5, max: 400, log: true, value: 40, format: (v) => `${Math.round(v)}`, onInput: (v) => { ds.rate = v; } });
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '清空', () => { ds.clearHits(); ds.refresh(); });
        ds.playButton(r);
        return () => ds.destroy();
      },
    },
  ],
  keyPoints: [
    '疊加原理：兩波相遇時，位移相加；相遇後各自繼續前進。',
    '同相波源：程差 = 整數倍波長 → 建設性（腹線）；程差 = 半波長的奇數倍 → 破壞性（節線）。',
    '節線是雙曲線；波源間距 d 越大、波長越短 → 節線越多越密。',
    '雙狹縫干涉的亮暗紋是光具有波動性的證據；λ 變長、L 變大、d 變小 → 條紋間距變大。',
    '白光干涉：中央白色、兩側彩色。光子（或電子）一顆顆累積，也會出現干涉條紋 → 波粒二象性。',
  ],
  exam: {
    tests: [
      '水波槽：算某點的程差是幾個波長，判斷在節線或腹線上；改變 λ、d 時節線數目與疏密的變化。',
      '雙狹縫：換色光、改縫距、改屏距時條紋間距的變化（定性）；白光的條紋顏色。',
      '干涉是「波」的特性 → 雙狹縫實驗支持光的波動說（常和 P3-3 的科學史一起考）。',
      '跨到量子：光子、電子一顆顆打在屏幕上也累積出條紋（PKd-Vc-5、PKd-Vc-6）。',
    ],
    traps: [
      '節線是「振動最小」的地方，不是「波谷」；波谷會移動，節線不會。',
      '程差是「到兩個波源的距離差」，不是到兩波源連線中點的距離。',
      '紅光波長比藍光長 → 紅光的條紋比較寬（不是比較密）。',
      '兩波源反相時，條件對調：中垂線變成節線。',
      '把光源調亮，條紋只是變亮，間距不變。',
    ],
    past: [
      ['112-30', 'X 光在晶體兩層原子反射：程差 2L 造成建設性干涉，波長與原子間距同數量級'],
      ['112-31', '雙狹縫：暗紋處波峰與波谷同時抵達；原子、電子也會干涉'],
      ['115-49', '（非選）多層膜反射：畫出使反射光建設性干涉的電場圖形'],
    ],
    scope: '必修條文寫「光除了反射和折射現象外，也有干涉及繞射現象」與「惠更斯原理可以解釋……干涉」。程差條件用來理解圖形；條紋間距的定量公式只當動畫的讀數，練習以定性為主。',
  },
  quiz: [
    { type: 'choice', q: '兩個同相波源發出波長 2 cm 的水波。P 點到兩波源的距離分別為 10 cm 和 13 cm，P 點發生何種干涉？', options: ['建設性干涉（在腹線上）', '破壞性干涉（在節線上）', '無法判斷'], answer: 1, explain: '程差 3 cm = 1.5 λ，是半波長的奇數倍 → 破壞性。' },
    { type: 'choice', q: '雙狹縫實驗中，把綠光換成紅光（其他條件不變），亮紋的間距如何變化？', options: ['變大', '變小', '不變'], answer: 0, explain: '紅光波長較長，條紋間距變大。' },
    { type: 'number', q: '兩個同相波源相距 5 cm，水波波長 2 cm。整個水面上共有幾條節線？', answer: 4, unit: '條', explain: '程差須小於 5 cm：0.5λ = 1 cm、1.5λ = 3 cm 成立，2.5λ = 5 cm 不成立。兩個程差各對應兩支雙曲線 → 4 條。' },
  ],
  practice: {
    items: [
      {
        type: 'single', q: '水波槽中兩個同相點波源 S₁、S₂ 發出波長 λ 的水波。若 P 點位於節線上，則 |PS₁ − PS₂| 可能為下列何者？',
        options: ['λ', '1.5λ', '2λ', '0', '0.75λ'],
        answer: 1, explain: '同相波源的節線：程差為半波長的奇數倍（0.5λ、1.5λ、2.5λ…）。',
      },
      {
        type: 'number', q: '兩個同相波源相距 9.0 cm，產生波長 2.0 cm 的水波。整個水面上共有幾條節線？',
        answer: 8, unit: '條', explain: '程差 (m + ½)λ < 9 cm：1、3、5、7 cm 共 4 個值，每個值對應雙曲線的兩支 → 8 條。',
      },
      {
        type: 'multi', q: '做雙狹縫干涉實驗時，下列哪些操作會使屏幕上的亮紋間距變大？',
        options: ['改用波長較長的單色光', '把屏幕移近雙狹縫', '增加兩狹縫的間距', '把屏幕移遠', '把光源調得更亮'],
        answer: [0, 3], explain: '間距隨 λ 與 L 增加、隨 d 增加而減小；亮度不影響間距。',
      },
      {
        type: 'group', title: '兩種色光的雙狹縫',
        stem: `<p>以同一組雙狹縫（縫距 ${FIG.d * 1e3} mm、狹縫到屏幕 ${FIG.L} m）分別進行藍光（450 nm）與紅光（650 nm）的干涉實驗。下圖是屏幕上兩種色光的相對強度分布，曲線甲、乙各代表其中一種色光。</p>`,
        figure(box) {
          const I = (lam) => (ymm) => doubleSlitI(ymm * 1e-3, { lambda: lam, d: FIG.d, L: FIG.L });
          box.innerHTML = svgPlot({
            w: 460, h: 220, xmin: -8, xmax: 8, ymin: 0, ymax: 1.25, xticks: [-8, -6, -4, -2, 0, 2, 4, 6, 8], yticks: [0, 0.5, 1],
            xlabel: '屏幕上的位置 y（mm）', ylabel: '相對強度', fmtY: (v) => v.toFixed(1), n: 800,
            series: [
              // 兩條線都用中性色（實線／虛線），顏色不能洩漏答案：要從亮紋間距判斷
              { fn: I(FIG.red), color: 'var(--text)', label: '甲', labelAt: -3.25 },
              { fn: I(FIG.blue), color: 'var(--text-2)', label: '乙', labelAt: 2.25, dash: true },
            ],
          });
        },
        items: [
          { type: 'single', q: '曲線甲、乙分別是哪一種色光？', options: ['甲是紅光、乙是藍光', '甲是藍光、乙是紅光', '兩者都是紅光', '兩者都是藍光', '無法判斷'], answer: 0, explain: '甲的亮紋間距較大（約 3.3 mm）、乙較小（約 2.3 mm）；波長較長的紅光間距較大。' },
          { type: 'single', q: '若改用白光照射同一組雙狹縫，屏幕中央（y = 0）的顏色最可能是？', options: ['綠色', '紅色', '藍色', '黑色', '白色'], answer: 4, explain: '中央到兩縫的程差為 0，所有波長都是建設性干涉，疊起來是白色。' },
          {
            type: 'written', points: 3, q: '為什麼楊氏雙狹縫實驗被視為光具有波動性的證據？',
            ref: '屏幕上出現亮暗相間的條紋。暗紋處，兩條縫傳來的光疊加後互相抵消（破壞性干涉）——「光加光變暗」只有波的疊加才做得到。若光只是古典的粒子，屏幕上只會有縫後面的亮帶，不會出現規律的暗紋。',
            rubric: ['指出屏幕上出現亮暗相間的干涉條紋', '說明暗紋是兩道光破壞性干涉（互相抵消），這是波才有的性質', '對比：古典粒子只會形成亮帶，不會有暗紋'],
          },
        ],
      },
      {
        type: 'single', q: '以極微弱的光做雙狹縫實驗，光子一個一個打到屏幕上。下列敘述何者正確？',
        options: ['每個光子都在屏幕上留下一整組干涉條紋', '一開始落點看似隨機，累積大量光子後出現干涉條紋', '光子只會落在兩條狹縫的正後方', '光子數太少，永遠不會出現干涉條紋', '若改用電子，就不會出現干涉條紋'],
        answer: 1, explain: '單一光子只留下一個點；大量累積後，落點的分布呈現干涉條紋。電子也有同樣的現象（波粒二象性）。',
      },
    ],
  },
};
