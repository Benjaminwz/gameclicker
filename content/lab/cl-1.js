// content/lab/cl-1.js：化學實驗 CL-1 用指示劑判別未知溶液（課綱 CJd-Vc-1–4）
// 111、112、115 學測都考過「看指示劑顏色推 pH」，這課讓你真的一滴一滴測。
import { panel, choice, button, slider, readout, liveText, clarify } from '../kit.js';
import { INDICATORS, indicatorColor, rangeFrom, tubeSVG } from '../../ui/widgets/lab.js';

/** 未知溶液（pH 先藏起來，做完才揭曉）。 */
const UNKNOWN = [
  { id: 1, name: '稀鹽酸', pH: 2.0 },
  { id: 2, name: '酸雨水樣', pH: 4.8 },
  { id: 3, name: '食鹽水', pH: 7.0 },
  { id: 4, name: '小蘇打水', pH: 8.3 },
  { id: 5, name: '澄清石灰水', pH: 12.3 },
];
const byId = (id) => INDICATORS.find((i) => i.id === id);
// 練習題組的觀察結果（指示劑、看到的顏色區段）
export const OBS = { 甲: ['mr', 'base'], 乙: ['btb', 'acid'], 丙: ['pp', 'base'], 丁: ['mo', 'acid'], 戊: ['pr', 'mid'] };

export default {
  id: 'CL-1',
  title: '用指示劑判別未知溶液',
  minutes: 14,
  codes: ['CJd-Vc-1', 'CJd-Vc-2', 'CJd-Vc-3', 'CJd-Vc-4'],
  summary: '一種指示劑只能告訴你「pH 在某個值以上或以下」；換幾種指示劑，才能把範圍夾出來',
  bridge: {
    known: '國中：石蕊試紙、酚酞；酸性 pH < 7、鹼性 pH > 7',
    added: '每種指示劑的變色範圍；用好幾種指示劑「夾」出 pH 範圍；pH 差 1 → [H⁺] 差 10 倍；強酸與弱酸',
  },
  steps: [
    {
      title: '實驗台：一滴一滴測出 pH',
      html: `
        <p>桌上有 5 瓶未知溶液。每次選一瓶、滴一種指示劑，看顏色：</p>
        <ul><li>呈<b>酸型顏色</b> → pH ≤ 變色範圍的下限</li><li>呈<b>鹼型顏色</b> → pH ≥ 上限</li><li>呈<b>中間色</b>（橙、綠）→ pH 在範圍之內</li></ul>
        <p>右邊的紀錄表會把每次的結果交集起來，算出「目前能確定的 pH 範圍」。用最少次數把範圍夾到 2 個 pH 以內，再按揭曉。</p>
        <table class="lab-log"><thead><tr><th>指示劑</th><th>變色範圍</th><th>酸型 → 鹼型</th></tr></thead><tbody>
        ${INDICATORS.map((i) => `<tr><td>${i.name}</td><td>${i.lo}～${i.hi}</td><td>${i.an} → ${i.bn}</td></tr>`).join('')}</tbody></table>`,
      try: '先對 3 號溶液滴溴瑞香草酚藍：綠色，pH 夾在 6.0～7.6。再對 4 號滴酚紅：橙色，但用酚酞會是淡紅色，範圍更窄。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const bench = document.createElement('div');
        bench.className = 'bench';
        visual.append(bench);
        const log = readout(visual);
        let sol = 3, ind = 'btb', reveal = false;
        const tests = []; // { sol, ind, where, text, color }
        const range = (id) => tests.filter((t) => t.sol === id).reduce(([a, b], t) => { const [lo, hi] = rangeFrom(byId(t.ind), t.where); return [Math.max(a, lo), Math.min(b, hi)]; }, [0, 14]);
        const draw = () => {
          bench.innerHTML = UNKNOWN.map((u) => {
            const last = [...tests].reverse().find((t) => t.sol === u.id);
            return tubeSVG({ liquid: last?.color ?? null, alpha: last?.alpha ?? 1, label: reveal ? `${u.id} pH ${u.pH}` : `${u.id} 號` });
          }).join('');
          const rows = UNKNOWN.map((u) => {
            const ts = tests.filter((t) => t.sol === u.id);
            const [lo, hi] = range(u.id);
            return `<tr><td>${u.id} 號${reveal ? `（${u.name}）` : ''}</td><td>${ts.map((t) => `${byId(t.ind).name}：${t.text}`).join('、') || '—'}</td><td><b>${ts.length ? `${lo}～${hi}` : '0～14'}</b></td></tr>`;
          }).join('');
          log.set(`<table class="lab-log"><thead><tr><th>溶液</th><th>觀察</th><th>能確定的 pH</th></tr></thead><tbody>${rows}</tbody></table>`);
        };
        choice(controls, { label: '溶液', value: sol, options: UNKNOWN.map((u) => ({ value: u.id, text: `${u.id} 號` })), onChange: (v) => { sol = v; } });
        choice(controls, { label: '指示劑', value: ind, options: INDICATORS.map((i) => ({ value: i.id, text: i.name })), onChange: (v) => { ind = v; } });
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '滴入', () => { const u = UNKNOWN.find((x) => x.id === sol); const res = indicatorColor(byId(ind), u.pH); tests.push({ sol, ind, ...res }); draw(); }, 'btn primary small');
        button(r, '揭曉', () => { reveal = !reveal; draw(); });
        button(r, '重來', () => { tests.length = 0; reveal = false; draw(); });
        draw();
        return null;
      },
    },
    {
      title: 'pH 和 [H⁺]：差 1 就是 10 倍',
      html: `
        <div class="formula">pH = −log[H⁺]　　25 ℃ 時 [H⁺][OH⁻] = 10⁻¹⁴</div>
        <p>水本身會微微解離出 H⁺ 和 OH⁻。阿瑞尼斯：溶於水產生 H⁺ 的是酸、產生 OH⁻ 的是鹼。</p>
        <p><b>強酸</b>（鹽酸）幾乎 100% 解離；<b>弱酸</b>（醋酸）只解離一小部分。所以濃度一樣時，弱酸的 [H⁺] 小很多、pH 比較大。</p>`,
      try: '把濃度拉到 0.01 M：鹽酸 pH = 2，醋酸約 3.4，[H⁺] 差了約 24 倍。再把濃度降 10 倍：鹽酸 pH 剛好 +1，醋酸只 +0.5。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const show = liveText(out);
        const Ka = 1.8e-5; // 醋酸的解離常數（25 ℃）
        const draw = (C) => {
          const hS = C, hW = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * C)) / 2; // 弱酸：x²/(C − x) = Ka
          const pS = -Math.log10(hS), pW = -Math.log10(hW);
          show(`<table class="lab-log"><thead><tr><th>${C} M</th><th>[H⁺]</th><th>pH</th><th>解離比例</th></tr></thead><tbody>
            <tr><td>鹽酸（強酸）</td><td>${hS.toExponential(1)} M</td><td><b>${pS.toFixed(2)}</b></td><td>約 100%</td></tr>
            <tr><td>醋酸（弱酸）</td><td>${hW.toExponential(1)} M</td><td><b>${pW.toFixed(2)}</b></td><td>${((hW / C) * 100).toFixed(1)}%</td></tr></tbody></table>`);
        };
        slider(controls, { label: '酸的濃度', min: 0.0001, max: 1, value: 0.01, log: true, format: (v) => `${v} M`, onInput: draw });
        draw(0.01);
        return null;
      },
    },
    {
      title: '觀念釐清',
      html: '<p>先自己判斷對錯，再看解釋。這些句子都改寫自學測常見的選項。</p>',
      try: '五張都做完。錯的那幾張，回到實驗台實際滴滴看。',
      build(stage) {
        clarify(stage, [
          { say: '指示劑會隨 pH 改變顏色，表示指示劑本身能和酸或鹼反應。', ok: true, why: '指示劑本身就是弱酸或弱鹼，它的酸型和鹼型顏色不同。H⁺ 多時偏向酸型、少時偏向鹼型。' },
          { say: '食鹽水滴入甲基紅，會呈現紅黃混合的橙色。', ok: false, why: '食鹽水 pH 約 7，高於甲基紅的上限 6.3，呈<b>鹼型的黃色</b>。橙色要 pH 在 4.2～6.3 之間。' },
          { say: '同濃度、同體積的鹽酸和氫氧化鈉混合後，滴酚酞會變紅。', ok: false, why: '剛好中和，pH = 7，低於酚酞的 8.2，<b>無色</b>。' },
          { say: 'pH 從 5 變成 4，[H⁺] 增加為 2 倍。', ok: false, why: 'pH 是對數：小 1 就是 <b>10 倍</b>。' },
          { say: '濃度相同時，醋酸的 pH 比鹽酸大。', ok: true, why: '醋酸是弱酸，只部分解離，[H⁺] 較小，所以 pH 較大。濃度不同時就不一定了。' },
        ]);
        return null;
      },
    },
  ],
  keyPoints: [
    '一種指示劑只告訴你 pH 在變色範圍的「哪一邊」或「之內」；多種指示劑交集才能夾出範圍。',
    '中間色（甲基紅、甲基橙的橙色；溴瑞香草酚藍的綠色）表示 pH 在變色範圍之內。',
    'pH = −log[H⁺]：差 1 → [H⁺] 差 10 倍；25 ℃ 時 [H⁺][OH⁻] = 10⁻¹⁴，中性 pH = 7。',
    '強酸、強鹼幾乎完全解離；弱酸、弱鹼只部分解離。同濃度時弱酸 pH 較大。',
    '指示劑本身是弱酸或弱鹼，所以才會隨 [H⁺] 變色。',
  ],
  exam: {
    tests: [
      '給一張指示劑變色範圍表和幾種溶液的顏色，比較 [H⁺] 或排出酸鹼性。',
      '判斷某溶液加某指示劑的顏色（食鹽水、中和後的溶液、反應後的產物）。',
      'pH 與 [H⁺] 的換算（常用 log2 = 0.30 之類的近似值）。',
      '哪些反應的產物會讓藍色石蕊試紙變紅（產物是酸性的）。',
    ],
    traps: [
      '把「酸型顏色」誤當成「酸性溶液」：酚紅呈黃色只表示 pH ≤ 6.8，可能是 6.5 的弱酸性，不一定很酸。',
      '酚酞無色以為一定是酸性：pH 7 或 8 也是無色。',
      'pH 差 1 以為差 1 倍：是 10 倍。',
      '以為濃度一樣時強酸、弱酸 pH 一樣：弱酸解離少，pH 較大。',
    ],
    past: [
      ['115-21', '五種指示劑的變色範圍表＋五種溶液的顏色：比較氫離子濃度的大小'],
      ['112-19', '指示劑敘述的正誤：指示劑本身會和酸鹼反應、食鹽水加甲基紅、中和後加酚酞'],
      ['111-13', '兩種指示劑的變色範圍：由顏色推斷溶液的 pH'],
      ['115-19', '哪一個反應得到的溶液能使藍色石蕊試紙變紅（二氧化硫溶於雨水）'],
      ['112-45', '牛乳 pH 6.6 到乳酪凝聚的 pH 5.3：[H⁺] 約增加 20 倍'],
    ],
    scope: '課綱 CJd-Vc-1（水的自解離）、CJd-Vc-2（阿瑞尼斯酸鹼學說）、CJd-Vc-3（pH = −log[H⁺]）、CJd-Vc-4（強酸強鹼與弱酸弱鹼）。指示劑的變色範圍由題目給，不必背。',
  },
  quiz: [
    { type: 'choice', q: '酚酞（變色範圍 8.2～10.0，無色→紅色）滴入 pH 7 的溶液中，呈現什麼顏色？', options: ['紅色', '無色', '黃色', '藍色'], answer: 1, explain: 'pH 7 低於 8.2，呈酸型的無色。' },
    { type: 'number', q: '某溶液 [H⁺] = 1 × 10⁻⁴ M，其 pH 為多少？', answer: 4, explain: 'pH = −log(10⁻⁴) = 4。' },
    { type: 'choice', q: 'pH 3 溶液的 [H⁺] 是 pH 5 溶液的幾倍？', options: ['2 倍', '20 倍', '100 倍', '1/100 倍'], answer: 2, explain: '差 2 個 pH → 10² = 100 倍。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '五瓶溶液的顏色',
        stem: `<p>小安在甲～戊五瓶溶液中各滴入一種指示劑，結果如下：甲加甲基紅呈黃色；乙加溴瑞香草酚藍呈黃色；丙加酚酞呈紅色；丁加甲基橙呈紅色；戊加酚紅呈橙色。指示劑的變色範圍：${INDICATORS.map((i) => `${i.name} ${i.lo}～${i.hi}（${i.an}→${i.bn}）`).join('；')}。</p>`,
        items: [
          { type: 'single', q: '哪一瓶溶液的 [H⁺] 一定最大？', options: ['甲', '乙', '丙', '丁', '戊'], answer: 3, explain: '丁：甲基橙呈紅色 → pH ≤ 3.2，比其他任何一瓶的可能範圍都低。乙只知道 pH ≤ 6.0。' },
          {
            type: 'multi', q: '下列敘述哪些一定正確？',
            options: ['甲的 pH ≥ 6.3', '乙是酸性溶液', '丙的 pH 一定大於 10', '戊的 pH 介於 6.8 與 8.4 之間', '丁的 pH 一定小於乙'],
            answer: [0, 1, 3],
            explain: '甲基紅黃色 → ≥ 6.3（A）；溴瑞香草酚藍黃色 → ≤ 6.0，25 ℃ 下是酸性（B）；酚酞紅色只知 ≥ 8.2（C 錯）；酚紅中間色 → 6.8～8.4（D）；乙可能 pH 2，不一定比丁大（E 錯）。',
          },
          {
            type: 'single', q: '若再對甲加溴瑞香草酚藍呈藍色、加酚酞呈無色，則甲的 pH 範圍為何？',
            options: ['6.3～7.6', '7.6～8.2', '8.2～10.0', '10.0 以上', '6.0 以下'],
            answer: 1,
            explain: '溴瑞香草酚藍藍色 → ≥ 7.6；酚酞無色 → ≤ 8.2。交集 7.6～8.2。',
          },
        ],
      },
      { type: 'number', q: '0.001 M 的鹽酸（視為完全解離）pH 為多少？', answer: 3, explain: '[H⁺] = 10⁻³ M，pH = 3。' },
      {
        type: 'single', q: '同濃度、同體積的鹽酸與氫氧化鈉水溶液混合後，分別滴入下列指示劑，何者描述正確？',
        options: ['加酚酞呈紅色', '加甲基橙呈紅色', '加溴瑞香草酚藍呈綠色', '加甲基紅呈紅色', '加酚紅呈紅色'],
        answer: 2,
        explain: '恰好中和，pH 7：溴瑞香草酚藍在 6.0～7.6 內 → 綠色。酚酞無色、甲基橙黃色、甲基紅黃色、酚紅接近黃色。',
      },
      {
        type: 'multi', q: '下列有關酸鹼的敘述，哪些正確？',
        options: ['同濃度時，鹽酸的 pH 比醋酸小', '醋酸在水中幾乎 100% 解離', '把 pH 2 的鹽酸稀釋成 10 倍體積，pH 變為 3', '把 pH 2 的鹽酸稀釋成 10 倍體積，[H⁺] 變為 2 倍', '25 ℃ 時純水的 [H⁺] = [OH⁻] = 10⁻⁷ M'],
        answer: [0, 2, 4],
        explain: '醋酸是弱酸，只部分解離（B 錯）；稀釋 10 倍 → [H⁺] 變 1/10，pH +1（C 對、D 錯）。',
      },
      { type: 'number', q: '某湖水的 pH 由 6.0 降為 4.0，[H⁺] 變為原來的幾倍？', answer: 100, unit: '倍', explain: '10^(6 − 4) = 100 倍。' },
      {
        type: 'single', q: '下列哪一種溶液能使藍色石蕊試紙變紅？',
        options: ['小蘇打水', '澄清石灰水', '溶有二氧化碳的汽水', '氨水', '食鹽水'],
        answer: 2,
        explain: 'CO₂ 溶於水形成碳酸，呈酸性。小蘇打水、石灰水、氨水是鹼性；食鹽水中性。',
      },
    ],
  },
};
