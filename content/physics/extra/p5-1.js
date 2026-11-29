// content/physics/p5-1.js：P5-1 能量的轉換與守恆（課綱 PBa-Vc-1、PBa-Vc-2、PNc-Vc-3、PNc-Vc-4）
// 學測最愛的題組：水力、潮汐、比特幣耗電……給一堆數據，要你算能量和數量級。
import { panel, slider, choice, readout, liveText, sci } from '../../kit.js';
import { vtAt, kinetic, waterPE, KWH, orderOf } from '../../../sim/phys.js';

export const DAM = { h: 80, Q: 50, eta: 0.9 };            // 題組：落差 80 m、每秒 50 m³、效率 90%
export const TIDE = { V: 1.0e6, h: 3, eta: 0.3 };         // 每次漲潮抬升的海水
const LIFT = { m: 500, pts: [[0, 0], [2, 1], [8, 1], [10, 0]] };

/** 常見的轉換效率（概略值，只用來比較高低）。 */
const DEVICES = {
  bulb: ['白熾燈', 0.05, '電能', '光', '大部分變成熱'],
  led: ['LED 燈', 0.35, '電能', '光', '同樣的電，亮很多'],
  motor: ['電動機（馬達）', 0.9, '電能', '力學能', '電磁轉換效率很高'],
  thermal: ['火力發電廠', 0.4, '化學能', '電能', '熱無法完全變成功'],
  nuclear: ['核能發電廠', 0.33, '核能', '電能', '同樣是「熱變功」，約三分之一'],
};

export default {
  id: 'P5-1',
  title: '能量的轉換與守恆',
  minutes: 14,
  codes: ['PBa-Vc-1', 'PBa-Vc-2', 'PNc-Vc-3', 'PNc-Vc-4'],
  summary: '總能量守恆，但每轉換一次，能拿來作功的部分通常變少；估算題就是一筆能量帳',
  bridge: {
    known: '國中：功 W = Fd、動能、位能、能量守恆、功率',
    added: '用 ΔK、ΔU 記能量帳；水力、潮汐發電的估算（ρVgh × 效率）；度和焦耳換算；能量品質與效率',
  },
  steps: [
    {
      title: '起重機的能量帳：ΔK、ΔU 和拉力作的功',
      html: `
        <p>起重機把 500 kg 的貨物由靜止吊起：加速、等速、減速、停下。每一段記一筆帳：</p>
        <div class="formula">拉力作的功 = ΔK（動能變化）+ ΔU（重力位能變化）</div>
        <ul><li>加速段：K 增加、U 增加</li><li>等速段：K 不變、U 增加</li><li>減速段：K <b>減少</b>，U 仍然<b>增加</b>（還在往上）</li></ul>
        <p>從靜止到靜止，全程 ΔK = 0，所以拉力作的總功剛好等於 mgh。</p>`,
      try: '拉時間滑桿到 2 秒（加速結束）、8 秒（等速結束）、10 秒（停下）。看 ΔK 先增後減回到 0，ΔU 一路增加。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const show = liveText(out);
        const bar = (name, v, max, col) => `<div class="bar-row"><span>${name}</span><span class="bar" style="--w:${Math.max(0, (v / max) * 100)}%;--c:${col}"></span><b>${v.toFixed(0)} J</b></div>`;
        const draw = (t) => {
          const s = vtAt(LIFT.pts, t);
          const K = kinetic(LIFT.m, s.v), U = LIFT.m * 9.8 * s.x;
          const max = LIFT.m * 9.8 * vtAt(LIFT.pts, 10).x;
          show(`<div class="kv">t = ${t.toFixed(1)} s　高度 ${s.x.toFixed(2)} m　速度 ${s.v.toFixed(2)} m/s</div>
            <div class="bars">${bar('動能 K', K, max / 40, 'var(--wave)')}${bar('重力位能 U', U, max, 'var(--good)')}${bar('拉力作的功', K + U, max, 'var(--wave-2)')}</div>
            <p class="small">動能的長條放大了 40 倍才看得到：這台起重機的能量幾乎都變成位能。</p>`);
        };
        slider(controls, { label: '時間', min: 0, max: 10, step: 0.1, value: 2, format: (v) => `${v.toFixed(1)} s`, onInput: draw });
        draw(2);
        return null;
      },
    },
    {
      title: '估算題：水力、潮汐發電',
      html: `
        <p>發電題組幾乎都是這條式子：</p>
        <div class="formula">電能 = 效率 × ρVgh　　（1 度 = 1 kWh = 3.6 × 10⁶ J）</div>
        <p>ρV 是水的質量（1 m³ 水 = 1000 kg），gh 是<b>每公斤</b>水落下 h 減少的位能（g = 10 時，落差 100 m → 每公斤 1000 J）。</p>
        <p>記得最後換成「度」，再看選項的數量級。</p>`,
      try: '試一座小水庫：每秒 50 m³、落差 80 m、效率 90%，功率約 36 MW。再把體積拉到 10⁶ m³、高度 3 m（一次漲潮），看看一次能發幾度電。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const show = liveText(out);
        let V = 50, h = 80, eta = 0.9;
        const draw = () => {
          const E = eta * waterPE(V, h);
          show(`<div class="formula">${eta} × 1000 × ${sci(V)} × 10 × ${h} = ${sci(E)} J</div>
            <div class="kv">= <b>${sci(E / KWH)} 度</b>（數量級 10<sup>${orderOf(E / KWH)}</sup>）　每公斤水的位能 gh = ${10 * h} J/kg</div>`);
        };
        slider(controls, { label: '水的體積', min: 1, max: 1e8, value: V, log: true, format: (v) => `${sci(v)} m³`, onInput: (v) => { V = v; draw(); } });
        slider(controls, { label: '落差 h', min: 1, max: 500, value: h, log: true, format: (v) => `${v} m`, onInput: (v) => { h = v; draw(); } });
        slider(controls, { label: '效率', min: 0.1, max: 1, step: 0.05, value: eta, format: (v) => `${Math.round(v * 100)}%`, onInput: (v) => { eta = v; draw(); } });
        draw();
        return null;
      },
    },
    {
      title: '能量守恆，但「品質」會變差',
      html: `
        <p>能量不會消失，但每次轉換，總有一部分變成散到環境裡的<b>熱</b>，再也很難拿回來作功。所以「能量守恆」和「要節約能源」並不矛盾。</p>
        <p>課綱的說法：<b>能量一樣的系統，作功的能力不一定相同</b>。100 J 的電能可以驅動馬達；100 J 散在室溫空氣裡的熱，幾乎什麼都做不了。</p>
        <p>電磁場也有能量：手機靠電磁波把能量和訊息送出去。</p>`,
      try: '比較白熾燈和 LED：輸入一樣的電，LED 變成光的比例大很多。再看發電廠：熱變成電大約只有三到四成。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const draw = (k) => {
          const [name, eta, from, to, note] = DEVICES[k];
          out.set(`<div class="kv"><b>${name}</b>：輸入 100 J 的${from}</div>
            <div class="bars"><div class="bar-row"><span>${to}</span><span class="bar" style="--w:${eta * 100}%;--c:var(--good)"></span><b>約 ${Math.round(eta * 100)} J</b></div>
            <div class="bar-row"><span>熱（散失）</span><span class="bar" style="--w:${(1 - eta) * 100}%;--c:var(--wave-2)"></span><b>約 ${Math.round((1 - eta) * 100)} J</b></div></div>
            <p>${note}。總和永遠是 100 J。</p><p class="small">百分比是常見的概略值，用來比較高低，不是考試要背的數字。</p>`);
        };
        choice(controls, { label: '裝置', value: 'bulb', options: Object.entries(DEVICES).map(([value, d]) => ({ value, text: d[0] })), onChange: draw });
        draw('bulb');
        return null;
      },
    },
  ],
  keyPoints: [
    '外力（拉力）作的功 = ΔK + ΔU。由靜止到靜止，ΔK = 0，拉力作的功全部變成位能。',
    '減速上升時動能減少，但位能仍增加；全程 ΔU = mgh。',
    '水力、潮汐發電：電能 = 效率 × ρVgh；每公斤水的位能 = gh；1 度 = 3.6 × 10⁶ J。',
    '能量守恆，但轉換後作功的能力通常降低（能量品質變差），大多變成散失的熱。',
    '電場、磁場都有能量，電磁波能傳遞能量。',
  ],
  exam: {
    tests: [
      '題組情境（水庫、潮汐、比特幣、起重機）中算能量、功率、發電量，並換算成度、選數量級。',
      '判斷各段運動中 ΔK、ΔU 的正負與關係。',
      '要估算某個量（發電量、CO₂ 減量），需要哪些參數。',
      '能量品質：效率、待機耗電、LED 與白熾燈、熱無法完全轉成功。',
    ],
    traps: [
      '忘了把 m³ 換成 kg（× 1000）或忘了乘效率。',
      '焦耳和度混用：1 度 = 1 kWh = 3.6 × 10⁶ J。',
      '減速上升時以為位能減少：高度還在增加，位能仍增加。',
      '以為能量守恆所以不必節能：能量的「品質」會下降。',
      '每年潮汐次數：一天兩次漲潮，一年約 730 次，不是 365 次。',
    ],
    past: [
      ['115-12', '起重機吊重物三段：各段重力位能變化與動能變化的關係'],
      ['115-52', '潮汐發電：海水體積、抬升高度、效率 → 每年發電量（度）；每年漲潮次數'],
      ['112-37', '水力發電：落差 100 m 時，每公斤水的重力位能'],
      ['112-38、39', '要確保發電功率、估算 CO₂ 減排量，需要知道哪些參數'],
      ['112-40', '（非選）用參數寫出每部發電機一年的電能與整座電廠的 CO₂ 減排量'],
      ['114-21', '比特幣一年耗電能把幾座水庫的水抬到玉山頂（ρVgh 的數量級）'],
      ['111-5', '由質量與動能求速率'],
      ['112-34', '能源敘述：待機耗電、載重與油耗、LED 與白熾燈的照明效能'],
    ],
    scope: '課綱 PBa-Vc-1（電磁場具有能量）、PBa-Vc-2（能量轉換與守恆）、PNc-Vc-3、PNc-Vc-4（能量品質：轉換後作功效能降低）。',
  },
  quiz: [
    { type: 'number', q: '質量 2 kg 的物體被鉛直舉高 5 m（g = 10 m/s²），重力位能增加多少焦耳？', answer: 2 * 10 * 5, unit: 'J', explain: 'ΔU = mgh = 2 × 10 × 5 = 100 J。' },
    { type: 'choice', q: '能量守恆定律的意思是什麼？', options: ['能量不能互相轉換', '總能量保持不變', '可以拿來作功的能量保持不變', '熱可以完全轉換成功'], answer: 1, explain: '總量不變，但可用來作功的部分通常會變少。' },
    { type: 'choice', q: '起重機以等速度吊起貨物，鋼索拉力作的功主要轉換成什麼？', options: ['動能', '熱能', '重力位能', '電能'], answer: 2, explain: '等速 → 動能不變，拉力作的功全部變成重力位能。' },
  ],
  practice: {
    items: [
      {
        type: 'number', q: '質量 900 kg 的汽車具有 1.8 × 10⁵ J 的動能，其速率為多少 m/s？',
        answer: Math.sqrt((2 * 1.8e5) / 900), unit: 'm/s',
        explain: 'K = ½mv² → v = √(2K/m) = √(400) = 20 m/s。',
      },
      {
        type: 'group', title: '水庫發電',
        stem: `<p>某水力發電廠的水位落差 h = ${DAM.h} m，每秒有 ${DAM.Q} m³ 的水流過水輪機，把水的重力位能轉換成電能的效率為 ${DAM.eta * 100}%。（g = 10 m/s²，水的密度 1000 kg/m³）</p>`,
        items: [
          { type: 'number', q: '每公斤的水落下 h，重力位能減少多少焦耳？', answer: 10 * DAM.h, unit: 'J/kg', explain: 'ΔU/m = gh = 10 × 80 = 800 J/kg。' },
          { type: 'number', q: '這座電廠的發電功率約為多少百萬瓦（MW）？', answer: (DAM.eta * waterPE(DAM.Q, DAM.h)) / 1e6, unit: 'MW', explain: '每秒水的質量 50 × 1000 = 5 × 10⁴ kg；P = 0.9 × 5×10⁴ × 10 × 80 = 3.6 × 10⁷ W = 36 MW。' },
          {
            type: 'single', q: '若要估算這座電廠取代燃煤發電後每年可減少多少 CO₂ 排放，下列哪一組資料最必要？',
            options: ['水庫的面積與水深', '每年的發電量，以及燃煤電廠每發一度電排放的 CO₂ 量', '水輪機的轉速與葉片數', '水的比熱與水溫', '發電機線圈的匝數'],
            answer: 1,
            explain: '減排量 = 每年發電量（度）× 燃煤每度電的排放量。其他都是發電細節，和減排量的估算無關。',
          },
        ],
      },
      {
        type: 'multi', q: '起重機把貨物從地面由靜止鉛直吊起，先加速、再等速、最後減速停在高處。下列哪些正確？',
        options: ['加速階段貨物的動能與重力位能都增加', '等速階段鋼索對貨物作的功等於貨物重力位能的增加量', '減速階段貨物的動能減少，重力位能也減少', '全程貨物的動能變化為零', '全程鋼索作的功等於貨物重力位能的增加量'],
        answer: [0, 1, 3, 4],
        explain: '減速階段仍在上升，位能仍增加（C 錯）。全程由靜止到靜止 ΔK = 0，所以拉力的功 = ΔU（E）。',
      },
      {
        type: 'single', q: '下列有關能量的敘述，何者正確？',
        options: ['能量守恆，所以地球上的能源不會短缺', '能量轉換後總量不變，但可用來作功的部分通常變少', '熱可以完全轉換成功而沒有其他影響', '同功率的 LED 燈與白熾燈，發出的光一定一樣亮', '電器關機後，只要插頭還插著就一定不耗電'],
        answer: 1,
        explain: '總量守恆，但品質下降（B）。熱不能完全變成功（C 錯）；LED 把較多電能轉成光（D 錯）；變壓器或待機電路仍會耗電（E 錯）。',
      },
      {
        type: 'number', q: '某潮汐發電設施，每次漲潮約有 1.0 × 10⁶ m³ 的海水被抬升 3 m，設施把這些重力位能轉換成電能的效率為 30%（g = 10 m/s²，海水密度取 1000 kg/m³）。每次漲潮約可發電多少度？',
        answer: (TIDE.eta * waterPE(TIDE.V, TIDE.h)) / KWH, unit: '度',
        explain: 'ρVgh = 1000 × 10⁶ × 10 × 3 = 3 × 10¹⁰ J；× 0.3 = 9 × 10⁹ J；÷ 3.6 × 10⁶ = 2500 度。',
      },
      {
        type: 'single', q: '手機可以用電磁波傳送訊息到基地台。這個例子最能說明下列哪一件事？',
        options: ['電場和磁場具有能量，電磁波能傳遞能量', '電磁波只傳遞訊息，不傳遞能量', '電磁波一定要靠空氣才能傳播', '電場有能量，但磁場沒有能量', '電磁波的能量只和距離有關'],
        answer: 0,
        explain: '課綱 PBa-Vc-1：電場與磁場均具有能量，手機傳訊息就是電磁場以電磁波的形式傳遞能量。',
      },
    ],
  },
};
