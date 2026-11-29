// content/physics/p5-2.js：P5-2 溫度、熱與熱機（課綱 PBb-Vc-1–4）
import { panel, slider, choice, readout, liveText, sci } from '../../kit.js';
import { GasBox } from '../../../ui/widgets/modern.js';
import { kelvin, heatMoved, KWH } from '../../../sim/phys.js';

export const FRIDGE = { cop: 3.0, work: KWH };
export const ICE = { L: 3.3e5, P: 1000, t: 3600 };

export default {
  id: 'P5-2',
  title: '溫度、熱與熱機',
  minutes: 13,
  codes: ['PBb-Vc-1', 'PBb-Vc-2', 'PBb-Vc-3', 'PBb-Vc-4'],
  summary: '溫度是分子動得多快：平均動能 ∝ 克氏溫度。功變熱很容易，熱變功卻永遠做不完',
  bridge: {
    known: '國中：溫度與熱量、比熱、熱的傳播（傳導、對流、輻射）、熱平衡',
    added: '克氏溫標：分子平均動能 ∝ T(K)；熱能與熱的區分；熱機和冰箱的能量流；性能係數；融化熱估算',
  },
  steps: [
    {
      title: '溫度 = 分子平均動能（要用克氏溫度）',
      html: `
        <p>氣體分子一直在亂跑、互撞。溫度越高，分子平均跑得越快。精確的說法是：</p>
        <div class="formula">分子平均動能 ∝ 克氏溫度 T（K）　　T(K) = t(℃) + 273</div>
        <p>−273 ℃ = 0 K 時分子平均動能為零，這是溫度的下限，所以克氏溫標沒有負數。</p>
        <p>學測很愛考比例：從 27 ℃ 加熱到 327 ℃，平均動能不是變 12 倍，而是 600 K ÷ 300 K = <b>2 倍</b>。</p>`,
      try: '把溫度從 27 ℃ 拉到 327 ℃：分子變快，但讀數只說平均動能變 2 倍。拉到 −273 ℃：全部停下來。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const g = new GasBox(visual, { celsius: 27 });
        const out = readout(controls);
        const show = liveText(out);
        const draw = (c) => {
          g.setC(c);
          const T = kelvin(c);
          show(`和 27 ℃（300 K）比：平均動能 = ${T} ÷ 300 = <b>${(T / 300).toFixed(2)} 倍</b>　（用攝氏算會得到錯誤的 ${c === 0 ? '0' : (c / 27).toFixed(2)} 倍）`);
        };
        slider(controls, { label: '溫度', min: -273, max: 600, step: 1, value: 27, format: (v) => `${v} ℃`, onInput: draw });
        draw(27);
        g.playButton(controls);
        return () => g.destroy();
      },
    },
    {
      title: '熱能、熱、熱平衡',
      html: `
        <p>兩個詞很像，但意思不同：</p>
        <ul><li><b>熱能</b>：物體內所有原子的動能＋彼此交互作用的能量（物體「有」多少）。</li>
        <li><b>熱</b>：因為<b>溫度不同</b>而傳遞的能量（過程中「流」了多少）。</li></ul>
        <p>熱由高溫流向低溫，直到兩邊溫度相同（熱平衡）。傳的方式有三種：<b>傳導</b>（接觸，例如冰枕）、<b>對流</b>（流體流動）、<b>輻射</b>（電磁波，真空中也能傳；額溫槍就是偵測額頭發出的紅外線）。</p>
        <p>相變時溫度不變，但會吸收或放出熱：冰融化要吸收融化熱。</p>`,
      try: '選「融化冰」：一台 1000 W 的電熱器開 1 小時（3.6 × 10⁶ J），只能融化約 11 kg 的 0 ℃ 冰。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const CASES = {
          cond: ['傳導', '冰枕貼額頭：熱從額頭直接傳到冰枕（接觸）。金屬傳得快、空氣傳得慢。'],
          conv: ['對流', '暖氣放在低處：熱空氣上升、冷空氣下降，整個房間循環。只發生在流體（液體、氣體）。'],
          rad: ['輻射', '額溫槍、太陽曬：以電磁波（紅外線）傳遞，不需要介質，真空中也行。溫度越高輻射越強。'],
          melt: ['融化冰', `1000 W × 3600 s = 3.6 × 10⁶ J；冰的融化熱約 3.3 × 10⁵ J/kg → 可融化約 <b>${(ICE.P * ICE.t / ICE.L).toFixed(1)} kg</b>。融化過程溫度一直是 0 ℃。`],
        };
        const draw = (k) => out.set(`<div class="kv"><b>${CASES[k][0]}</b></div><p>${CASES[k][1]}</p>`);
        choice(controls, { label: '例子', value: 'rad', options: Object.entries(CASES).map(([value, c]) => ({ value, text: c[0] })), onChange: draw });
        draw('rad');
        return null;
      },
    },
    {
      title: '熱機與冰箱：熱無法完全變成功',
      html: `
        <p>摩擦生熱很容易（功 → 熱可以 100%）。反過來，<b>熱機</b>從高溫吸熱 Q<sub>H</sub>，只能把一部分變成功 W，其餘 Q<sub>C</sub> 一定要排到低溫處。</p>
        <p><b>冰箱</b>是倒過來：用電能作功 W，把冰箱內的熱 Q<sub>C</sub> 搬到外面，排到房間的是 Q<sub>H</sub> = Q<sub>C</sub> + W。</p>
        <div class="formula">性能係數 COP = 搬走的熱 Q<sub>C</sub> ÷ 輸入的功 W</div>
        <p>所以在密閉房間打開冰箱門開著，房間<b>只會更熱</b>：多出來的就是那份電能 W。</p>`,
      try: '把 COP 設 2.5、輸入 1 度電：冰箱內搬走 9.0 × 10⁶ J，排到房間 1.26 × 10⁷ J，房間淨增加 3.6 × 10⁶ J。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const show = liveText(out);
        let cop = 2.5, kwh = 1;
        const draw = () => {
          const W = kwh * KWH, Qc = heatMoved(cop, W), Qh = Qc + W;
          const max = Qh;
          const bar = (name, v, col) => `<div class="bar-row"><span>${name}</span><span class="bar" style="--w:${(v / max) * 100}%;--c:${col}"></span><b>${sci(v)} J</b></div>`;
          show(`<div class="bars">${bar('輸入的電能 W', W, 'var(--wave)')}${bar('從冰箱內搬走 Q_C', Qc, 'var(--v-neg)')}${bar('排到房間 Q_H', Qh, 'var(--v-pos)')}</div>
            <p>密閉房間、冰箱門打開時：房間淨增加 Q<sub>H</sub> − Q<sub>C</sub> = W = ${sci(W)} J → 變熱。</p>`);
        };
        slider(controls, { label: '性能係數', min: 1, max: 5, step: 0.1, value: cop, format: (v) => v.toFixed(1), onInput: (v) => { cop = v; draw(); } });
        slider(controls, { label: '輸入電能', min: 0.5, max: 3, step: 0.5, value: kwh, format: (v) => `${v} 度`, onInput: (v) => { kwh = v; draw(); } });
        draw();
        return null;
      },
    },
  ],
  keyPoints: [
    '分子平均動能 ∝ 克氏溫度；比例一定要先換成 K（加 273）。',
    '熱能是物體內原子的動能＋交互作用能；熱是因溫度差而傳遞的能量。',
    '熱的傳播：傳導（接觸）、對流（流體）、輻射（電磁波，真空也行）。',
    '功 → 熱容易；熱 → 功無法 100%，一定有熱排到低溫處。',
    '冰箱：搬走的熱 = COP × 輸入的功；排出的熱 = 搬走的熱 + 功，所以密閉房間會變熱。',
  ],
  exam: {
    tests: [
      '溫度比例題：分子平均動能、與絕對溫度成正比的物理量，給攝氏溫度要先換成克氏。',
      '冰箱、冷氣：能量流向、性能係數計算、開冰箱門能否降溫。',
      '熱傳播的方式（額溫槍、冰枕、溫室效應的熱輻射）。',
      '熱機、汽缸：功和熱的轉換方向，熱無法完全變成功。',
      '融化熱、比熱的能量估算（常配合大數據情境求數量級）。',
    ],
    traps: [
      '用攝氏溫度直接相除：121 ℃ 和 −133 ℃ 的比要用 394 K ÷ 140 K。',
      '以為打開冰箱門可以讓密閉房間變涼：房間會變熱。',
      '把「熱」當成物體擁有的東西：熱是傳遞中的能量，物體擁有的是熱能（內能）。',
      '以為真空不能傳熱：輻射可以。',
      '以為冰箱的冷媒在冰箱內是「高壓」：在冰箱內吸熱時是低溫低壓，被壓縮後才是高溫高壓。',
    ],
    past: [
      ['115-17', '月球赤道日夜均溫 121 ℃、−133 ℃：氣體分子平均動能的比（394/140）'],
      ['114-48', '平衡電壓與絕對溫度成正比：27 ℃ 與 17 ℃ 時的比值（300/290）'],
      ['113-24', '電冰箱：用電能作功把熱從冰箱內移到外；密閉室內開冰箱門長時間運轉，室溫升高'],
      ['113-25', '冰箱性能係數 2.5：輸入 1 度電可轉移多少熱能'],
      ['112-35', '絕熱汽缸與理想彈簧：重力作的功變成熱能後，無法完全用來把活塞推回原高度'],
      ['112-29', '額溫槍（熱輻射）、冰枕（熱傳導）、熱平衡、負壓病房'],
      ['114-20', '比特幣一年耗電全部變成熱，約可融化多少公斤的冰（融化熱）'],
      ['111-7、8', '簡化的氣候模型：大氣向外熱輻射的等效溫度、CO₂ 增加時大氣內外溫度的變化'],
    ],
    scope: '課綱 PBb-Vc-1（克氏溫標、理想氣體內能）、PBb-Vc-2（功變熱容易、熱不能完全變功）、PBb-Vc-3（熱能）、PBb-Vc-4（熱）。',
  },
  quiz: [
    { type: 'number', q: '27 ℃ 等於多少 K？', answer: kelvin(27), unit: 'K', explain: 'T = 27 + 273 = 300 K。' },
    { type: 'choice', q: '理想氣體分子的平均動能和下列何者成正比？', options: ['攝氏溫度', '克氏溫度', '體積', '分子數'], answer: 1, explain: '平均動能 ∝ 絕對溫度（克氏溫度）。' },
    { type: 'choice', q: '下列哪一種熱的傳播方式可以在真空中進行？', options: ['傳導', '對流', '輻射', '三者都不行'], answer: 2, explain: '輻射靠電磁波，不需要介質；太陽的熱就是這樣穿過太空到達地球。' },
  ],
  practice: {
    items: [
      {
        type: 'single', q: '一定量的理想氣體由 27 ℃ 加熱到 327 ℃，氣體分子的平均動能變為原來的幾倍？',
        options: ['12.1', '2', '1/2', '1.1', '√2'],
        answer: 1,
        explain: '(327 + 273) ÷ (27 + 273) = 600 ÷ 300 = 2。用攝氏相除（327/27 ≈ 12.1）是陷阱。',
      },
      {
        type: 'multi', q: '下列有關熱與溫度的敘述，哪些正確？',
        options: ['熱是因溫度不同而傳遞的能量', '溫度較高的物體一定含有較多的熱', '物體內原子的動能與原子間交互作用的能量合稱為熱能', '兩物體達到熱平衡時溫度相同', '真空中無法傳遞熱'],
        answer: [0, 2, 3],
        explain: '熱是傳遞中的能量，不是物體「含有」的（B 錯）；輻射可在真空中傳熱（E 錯）。',
      },
      {
        type: 'group', title: '電冰箱的能量流',
        stem: `<p>電冰箱的壓縮機作功，把冰箱內的熱搬到冰箱外。性能係數（COP）＝從冰箱內移走的熱 ÷ 輸入的功。某冰箱的 COP 為 ${FRIDGE.cop}，輸入的電能可視為輸入的功（1 度 = 3.6 × 10⁶ J）。</p>`,
        items: [
          { type: 'number', q: '輸入 1 度電，可從冰箱內移走多少焦耳的熱？', answer: heatMoved(FRIDGE.cop, FRIDGE.work), unit: 'J', explain: '3.0 × 3.6 × 10⁶ = 1.08 × 10⁷ J。' },
          { type: 'number', q: '同時由冰箱背後的散熱片排到室內的熱共多少焦耳？', answer: heatMoved(FRIDGE.cop, FRIDGE.work) + FRIDGE.work, unit: 'J', explain: '能量守恆：排出的熱 = 移走的熱 + 輸入的功 = 1.08 × 10⁷ + 3.6 × 10⁶ = 1.44 × 10⁷ J。' },
          {
            type: 'single', q: '若把這台冰箱放在密閉且隔熱的房間中，打開冰箱門長時間運轉，房間的平均溫度會如何變化？',
            options: ['下降', '不變', '上升', '先下降，最後回到原來的溫度', '視 COP 而定，可能下降'],
            answer: 2,
            explain: '冰箱只是把房間裡的熱搬來搬去，另外還輸入了電能，最後都變成熱留在房間裡。',
          },
        ],
      },
      {
        type: 'single', q: '下列敘述何者正確？',
        options: ['熱機可以把吸收的熱全部轉換成功', '功可以完全轉換成熱，但熱無法完全轉換成功', '冰箱不需要輸入能量，就能把熱從低溫處移到高溫處', '因為能量守恆，熱機的效率可以達到 100%', '摩擦生熱的過程中能量不守恆'],
        answer: 1,
        explain: '課綱 PBb-Vc-2：把功轉換成熱很容易，卻無法把熱完全轉換為功。',
      },
      {
        type: 'number', q: '冰的融化熱約為 3.3 × 10⁵ J/kg。一台 1000 W 的電熱器運轉 1 小時，所放出的熱若全部用來融化 0 ℃ 的冰，約可融化多少公斤？',
        answer: (ICE.P * ICE.t) / ICE.L, unit: 'kg',
        explain: 'Q = Pt = 1000 × 3600 = 3.6 × 10⁶ J；m = Q/L = 3.6 × 10⁶ ÷ 3.3 × 10⁵ ≈ 11 kg。',
      },
      {
        type: 'multi', q: '下列有關熱的傳播，哪些正確？',
        options: ['額溫槍是偵測額頭發出的紅外線（熱輻射）', '冰枕使額頭降溫，主要靠熱傳導', '太陽的能量靠熱對流傳到地球', '溫度越高的物體，熱輻射越強', '人體體溫正常時，一定與周圍環境處於熱平衡'],
        answer: [0, 1, 3],
        explain: '太陽和地球之間是真空，靠輻射（C 錯）。人體體溫（約 37 ℃）通常高於環境，持續散熱，不是熱平衡（E 錯）。',
      },
    ],
  },
};
