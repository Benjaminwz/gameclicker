// content/lab/cl-2.js：化學實驗 CL-2 雙氧水分解：催化劑、接觸面積與排水集氣（課綱 CJa-Vc-3、CJe-Vc-2、CEc-Vc-1）
import { panel, slider, choice, button, readout, liveText, svgPlot, clarify } from '../kit.js';
import { PeroxideLab, CATALYST, o2Total, MOLAR_V } from '../../ui/widgets/lab.js';

/** 常見氣體：分子量（空氣約 29）、在水中的溶解度（定性）。 */
export const GASES = {
  O2: { name: '氧氣 O₂', M: 32, sol: '難溶', way: '排水集氣（也可向上排氣）' },
  H2: { name: '氫氣 H₂', M: 2, sol: '難溶', way: '排水集氣（也可向下排氣）' },
  CO2: { name: '二氧化碳 CO₂', M: 44, sol: '可溶（一部分會溶掉）', way: '向上排氣；排水集氣會損失一部分' },
  NH3: { name: '氨 NH₃', M: 17, sol: '極易溶', way: '只能向下排氣（比空氣輕）' },
  HCl: { name: '氯化氫 HCl', M: 36.5, sol: '極易溶', way: '只能向上排氣（比空氣重）' },
};

export default {
  id: 'CL-2',
  title: '雙氧水分解：催化劑與排水集氣',
  minutes: 13,
  codes: ['CJa-Vc-3', 'CJe-Vc-2', 'CEc-Vc-1'],
  summary: '產生多少氧氣由雙氧水的莫耳數決定；二氧化錳和它的接觸面積只決定「多快」',
  bridge: {
    known: '國中：雙氧水加二氧化錳製氧、排水集氣法、氧氣助燃',
    added: '用莫耳數算氧氣體積（25 ℃、1 atm 時 1 莫耳氣體 24.5 L）；接觸面積影響反應速率；依溶解度與密度選集氣法',
  },
  steps: [
    {
      title: '動手做：加不加二氧化錳、粉末還是塊狀',
      html: `
        <div class="formula">2H₂O₂ → 2H₂O + O₂　　氧氣莫耳數 = 雙氧水莫耳數 ÷ 2</div>
        <p>倒立的量筒先裝滿水，氧氣進去把水擠出來（<b>排水集氣</b>）。右邊的圖畫出收集到的氧氣體積隨時間的變化。</p>
        <p>二氧化錳是<b>催化劑</b>：讓反應變快，自己不被消耗。把它磨成<b>粉末</b>，和雙氧水接觸的面積變大，就更快。但最後的氧氣量只看雙氧水有多少。</p>
        <p class="note">課綱必修只要求「接觸面積影響反應速率」；催化劑的原理不在必修，但學測情境常出現二氧化錳，知道「改變速率、不改變產量、本身不消耗」就夠。</p>`,
      try: '先用「不加」跑一次、按「保留這條線」，再換塊狀、粉末各跑一次：三條線最後都會趨近同一個高度（虛線），只是快慢不同。再把雙氧水體積加倍，虛線也跟著加倍。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const lab = new PeroxideLab(visual, { mL: 20, percent: 3, cat: 'powder' });
        const out = readout(controls);
        const show = liveText(out);
        const calc = () => show(`預測：${lab.percent}% 雙氧水約 ${(lab.percent * 10 / 34).toFixed(2)} M × ${lab.mL} mL → H₂O₂ ${(lab.percent * 10 / 34 * lab.mL / 1000).toFixed(4)} mol → O₂ ${(lab.percent * 10 / 34 * lab.mL / 1000 / 2).toFixed(4)} mol × 24.5 L/mol ≈ <b>${o2Total(lab.mL, lab.percent).toFixed(0)} mL</b>`);
        choice(controls, { label: '二氧化錳', value: 'powder', options: Object.entries(CATALYST).map(([value, c]) => ({ value, text: c.name })), onChange: (v) => { lab.set('cat', v); calc(); } });
        slider(controls, { label: '雙氧水體積', min: 10, max: 40, step: 5, value: 20, format: (v) => `${v} mL`, onInput: (v) => { lab.set('mL', v); calc(); } });
        slider(controls, { label: '濃度', min: 1, max: 6, step: 0.5, value: 3, format: (v) => `${v}%`, onInput: (v) => { lab.set('percent', v); calc(); } });
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '保留這條線', () => lab.keep());
        button(r, '重新開始', () => lab.reset());
        lab.playButton(r);
        calc();
        return () => lab.destroy();
      },
    },
    {
      title: '哪些氣體可以用排水集氣？',
      html: `
        <p>選集氣法看兩件事：</p>
        <ul><li><b>溶解度</b>：難溶於水 → 排水集氣（最純，看得到收集了多少）。</li>
        <li><b>密度</b>（和空氣比，空氣平均分子量約 29）：比空氣重 → 向上排氣；比空氣輕 → 向下排氣。</li></ul>
        <p>剛開始冒出的氣泡大多是裝置裡原本的<b>空氣</b>，要等一下再收集。檢驗氧氣：帶火星的線香伸進去會<b>復燃</b>（助燃性）。</p>`,
      try: '比較氨和氯化氫：都極易溶於水，不能排水集氣；但一個比空氣輕、一個比空氣重，集氣瓶的開口方向剛好相反。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const draw = (k) => {
          const g = GASES[k];
          out.set(`<div class="kv"><b>${g.name}</b>　分子量 ${g.M}（空氣約 29 → ${g.M > 29 ? '比空氣重' : '比空氣輕'}）</div><div class="kv">在水中：${g.sol}</div><div class="kv">集氣法：<b>${g.way}</b></div>`);
        };
        choice(controls, { label: '氣體', value: 'O2', options: Object.entries(GASES).map(([value, g]) => ({ value, text: g.name.split(' ')[0] })), onChange: draw });
        draw('O2');
        return null;
      },
    },
    {
      title: '觀念釐清',
      html: '<p>先自己判斷，再看解釋。</p>',
      try: '把「催化劑」那幾張做完，再回到實驗台看三條線的終點。',
      build(stage) {
        clarify(stage, [
          { say: '加了二氧化錳，最後收集到的氧氣會比較多。', ok: false, why: '催化劑只改變<b>速率</b>。氧氣總量由雙氧水的莫耳數決定（2H₂O₂ → O₂）。' },
          { say: '反應結束後，二氧化錳的質量變少了。', ok: false, why: '催化劑不被消耗，反應後過濾、烘乾，質量和原來一樣。' },
          { say: '把二氧化錳磨成粉末，產生氧氣的速率會變快。', ok: true, why: '粉末和雙氧水的<b>接觸面積</b>大，單位時間內反應的分子多。這正是課綱的「接觸面積影響反應速率」。' },
          { say: '雙氧水分解後，剩下的溶液呈酸性。', ok: false, why: '產物只有水和氧氣，溶液接近中性。' },
          { say: '二氧化碳完全不溶於水，所以最適合用排水集氣法。', ok: false, why: '二氧化碳<b>可溶</b>於水（汽水就是例子），排水集氣會損失一部分，常用向上排氣法。' },
        ]);
        return null;
      },
    },
  ],
  keyPoints: [
    '2H₂O₂ → 2H₂O + O₂：氧氣莫耳數是雙氧水的一半；25 ℃、1 atm 時 1 莫耳氣體 24.5 L。',
    '催化劑改變反應速率、不改變產物的量，本身不被消耗。',
    '接觸面積越大（粉末），反應越快；濃度、溫度提高通常也會加快。',
    '集氣法：難溶 → 排水集氣；易溶時看密度：比空氣重向上排氣、比空氣輕向下排氣。',
    '氧氣有助燃性：帶火星的線香復燃。',
  ],
  exam: {
    tests: [
      '由反應物的質量或莫耳數，算出產生氣體的體積（題目會給 1 莫耳氣體的體積）。',
      '實驗裝置題：二氧化錳的角色、產生的氣體性質（助燃）、產物的酸鹼性。',
      '影響反應速率的因素：接觸面積、濃度、溫度；「速率」和「產量」的區別。',
      '選擇氣體的收集或測量方法（排水集氣、吸收後秤重）。',
    ],
    traps: [
      '以為加催化劑會增加產量：只會變快。',
      '忘記係數比：2 莫耳 H₂O₂ 只產生 1 莫耳 O₂。',
      '以為二氧化碳不溶於水。',
      '最先排出的氣體是裝置內原有的空氣，不是純的產物。',
    ],
    past: [
      ['112-27', '二氧化錳加過氧化氫製氣體：氣體具助燃性，並用來探究同族元素的週期規律'],
      ['115-19', '3% 雙氧水以二氧化錳當催化劑分解後，溶液不會使藍色石蕊試紙變紅'],
      ['113-14', '硼烷氨與鹽酸反應：由質量算產生氫氣的體積（1 莫耳氣體 24.5 L）'],
      ['111-41', '測量黑碳含量：燃燒後的氣體用排水集氣，還是通入吸收劑後秤重比較準確'],
    ],
    scope: '課綱 CJa-Vc-3（莫耳與簡單的化學計量）、CJe-Vc-2（接觸面積對反應速率的影響）、CEc-Vc-1（氣體的基本性質）。催化劑原理不在必修，以題目情境的程度理解即可。',
  },
  quiz: [
    { type: 'choice', q: '二氧化錳在雙氧水分解中的作用為何？', options: ['增加氧氣的產量', '改變反應速率，本身不被消耗', '提供氧原子', '吸收產生的水'], answer: 1, explain: '催化劑加快反應，反應前後的量不變。' },
    { type: 'number', q: '0.020 mol 的 H₂O₂ 完全分解，可產生多少 mol 的 O₂？', answer: 0.02 / 2, unit: 'mol', explain: '2H₂O₂ → 2H₂O + O₂：氧氣是一半，0.010 mol。' },
    { type: 'choice', q: '氧氣可以用排水集氣法收集，主要是因為什麼？', options: ['密度比空氣小', '難溶於水', '有顏色', '會和水反應'], answer: 1, explain: '難溶於水才不會溶掉；排水集氣還能直接讀出體積。' },
  ],
  practice: {
    items: [
      {
        type: 'number', q: '20 mL 濃度 1.0 M 的雙氧水完全分解，在 25 ℃、1 atm 下可收集到多少毫升的氧氣？（1 莫耳氣體體積為 24.5 L）',
        answer: (1.0 * 0.020) / 2 * MOLAR_V * 1000, unit: 'mL',
        explain: 'H₂O₂ = 1.0 × 0.020 = 0.020 mol → O₂ = 0.010 mol → 0.010 × 24.5 L = 0.245 L = 245 mL。',
      },
      {
        type: 'group', title: '三組雙氧水實驗',
        stem: '<p>三支錐形瓶各裝 20 mL、3% 的雙氧水（約 0.88 M）：A 不加任何物質，B 加 1 g 塊狀二氧化錳，C 加 1 g 粉末狀二氧化錳。以排水集氣法收集氧氣，體積隨時間變化如下圖（25 ℃、1 atm，1 莫耳氣體 24.5 L）。</p>',
        figure(box) {
          const vmax = 0.88 * 0.020 / 2 * 24.5 * 1000;
          box.innerHTML = svgPlot({ title: '收集到的氧氣', xmin: 0, xmax: 120, ymin: 0, ymax: 250, xticks: [0, 30, 60, 90, 120], yticks: [0, 100, 200], xlabel: '時間（s）', ylabel: '體積（mL）',
            series: [{ fn: (t) => vmax * (1 - Math.exp(-CATALYST.powder.k * t)), label: 'C', labelAt: 40 }, { fn: (t) => vmax * (1 - Math.exp(-CATALYST.lump.k * t)), color: 'var(--good)', label: 'B', labelAt: 115 }, { fn: (t) => vmax * (1 - Math.exp(-CATALYST.none.k * t)), color: 'var(--text-2)', label: 'A', labelAt: 115 }] });
        },
        items: [
          {
            type: 'multi', q: '下列哪些正確？',
            options: ['反應完全後，B 和 C 收集到的氧氣體積相同', 'C 的反應較 B 快，是因為接觸面積較大', 'A 若等待夠久，最後也會產生同樣多的氧氣', '反應後，C 中二氧化錳的質量變少', '若 C 改用 40 mL 同濃度的雙氧水，最終氧氣體積變為 2 倍'],
            answer: [0, 1, 2, 4],
            explain: '催化劑不被消耗（D 錯）。產量由雙氧水的量決定：同量 → 同體積（A、C）；量加倍 → 體積加倍（E）。',
          },
          { type: 'number', q: '反應完全時，C 約可收集多少毫升的氧氣？', answer: 0.88 * 0.020 / 2 * 24.5 * 1000, unit: 'mL', explain: '0.88 × 0.020 = 0.0176 mol H₂O₂ → 0.0088 mol O₂ × 24.5 L ≈ 0.216 L ≈ 216 mL。' },
          { type: 'single', q: '以排水集氣法收集時，最初收集到的氣體中，含量最多的通常是什麼？', options: ['氧氣', '裝置中原有的空氣', '水蒸氣', '二氧化錳粉末', '氫氣'], answer: 1, explain: '一開始被推出來的是錐形瓶和導管裡原本的空氣，所以要等一會兒再收集。' },
        ],
      },
      { type: 'single', q: '下列哪一種氣體最不適合用排水集氣法收集？', options: ['氧氣', '氫氣', '氮氣', '氨', '一氧化碳'], answer: 3, explain: '氨極易溶於水。其他幾種都難溶於水。' },
      { type: 'single', q: '把帶有火星的線香伸入收集到的氧氣中，會看到什麼現象？', options: ['火星熄滅', '線香復燃', '發出爆鳴聲', '澄清石灰水變混濁', '沒有任何變化'], answer: 1, explain: '氧氣助燃。爆鳴聲是氫氣的檢驗；石灰水變混濁是二氧化碳的檢驗。' },
      {
        type: 'multi', q: '下列有關反應速率的敘述，哪些正確？',
        options: ['顆粒越小，接觸面積越大，反應越快', '催化劑能增加產物的總量', '反應物濃度提高，反應通常變快', '溫度升高，反應通常變快', '催化劑在反應中會被消耗完'],
        answer: [0, 2, 3],
        explain: '催化劑不改變產量、也不被消耗（B、E 錯）。',
      },
    ],
  },
};
