// content/lab/cl-3.js：化學實驗 CL-3 做乳酪：發酵、pH 與蛋白質凝聚（課綱 CJd-Vc-3、CJf-Vc-1、BDa-Vc-4）
// 112 學測有一整個題組在考這個實驗（pH 換算、發酵、控制變因）。
import { panel, choice, slider, readout, liveText, clarify } from '../kit.js';
import { CheeseLab, CULTURE, CURD_PH } from '../../ui/widgets/lab.js';

/** 練習用的實驗設計表（自己設計的，不是 112 學測的表）。 */
export const DESIGN = [
  { g: 1, bug: 'A', temp: 32, hr: 12, salt: 0.1 },
  { g: 2, bug: 'A', temp: 28, hr: 12, salt: 0.1 },
  { g: 3, bug: 'B', temp: 32, hr: 12, salt: 0.1 },
  { g: 4, bug: 'A', temp: 40, hr: 12, salt: 0.1 },
  { g: 5, bug: 'A', temp: 32, hr: 24, salt: 0.1 },
  { g: 6, bug: 'A', temp: 32, hr: 12, salt: 0.5 },
  { g: 7, bug: 'B', temp: 28, hr: 24, salt: 0.1 },
];
const KEYS = { bug: '菌種', temp: '溫度（℃）', hr: '熟成時間（小時）', salt: '食鹽（%）' };
/** 兩組之間不同的變因有哪些。 */
export const diff = (a, b) => Object.keys(KEYS).filter((k) => a[k] !== b[k]);
const table = (hl = []) => `<table class="lab-log"><thead><tr><th>組</th>${Object.values(KEYS).map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${DESIGN.map((r) => `<tr${hl.includes(r.g) ? ' style="background:var(--accent-soft)"' : ''}><td>${r.g}</td>${Object.keys(KEYS).map((k) => `<td>${r[k]}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

export default {
  id: 'CL-3',
  title: '做乳酪：發酵、pH 與蛋白質凝聚',
  minutes: 13,
  codes: ['CJd-Vc-3', 'CJf-Vc-1', 'BDa-Vc-4'],
  summary: '乳酸菌把乳糖變成乳酸，pH 一路下降；降到 5.3 左右，酪蛋白就凝聚成凝乳',
  bridge: {
    known: '國中：發酵、蛋白質、酸鹼與 pH',
    added: '乳酸發酵（不需要氧氣）；pH 下降與 [H⁺] 的倍數；酪蛋白在酸性下凝聚、乳清蛋白仍溶解；設計實驗時一次只改一個變因',
  },
  steps: [
    {
      title: '動手做：把牛奶放進恆溫箱',
      html: `
        <p>牛奶加入乳酸菌後放在恆溫箱。菌把乳糖發酵成乳酸：</p>
        <div class="formula">C₁₂H₂₂O₁₁（乳糖）＋ H₂O → 4 C₃H₆O₃（乳酸）</div>
        <p>乳酸越來越多，pH 從 6.6 往下掉。牛奶裡的<b>酪蛋白</b>在酸性下親水性改變、聚在一起，變成凝乳；<b>乳清蛋白</b>仍溶在液體（乳清）裡。</p>
        <p class="note">這裡的 pH 曲線是示意模型（形狀合理，數字不是實測）；「pH 5.3 開始凝聚」取自 112 學測的題目敘述。菌種的最適溫度也是假設的。</p>`,
      try: '比較 28、32、40 ℃：32 ℃ 最快到 pH 5.3，40 ℃ 反而最慢。溫度不是越高越好：超過最適溫度，菌的酵素會失去作用。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const lab = new CheeseLab(visual, { temp: 32 });
        choice(controls, { label: '恆溫箱', value: 32, options: Object.keys(CULTURE).map((t) => ({ value: Number(t), text: `${t} ℃` })), onChange: (v) => lab.set('temp', v) });
        lab.playButton(controls);
        return () => lab.destroy();
      },
    },
    {
      title: 'pH 下降 1.3，[H⁺] 變幾倍？',
      html: `
        <p>pH 是 [H⁺] 的負對數，所以 pH 下降 x，[H⁺] 變成 10<sup>x</sup> 倍。</p>
        <div class="formula">6.6 → 5.3：10<sup>1.3</sup> = 10 × 10<sup>0.3</sup> ≈ 10 × 2 = 20 倍（log 2 ≈ 0.30）</div>
        <p>學測常給 log 2 = 0.30、log 3 = 0.48 這種近似值，要你把小數部分「拆」成乘法。</p>`,
      try: '把 pH 拉到 4.6：差 2.0，剛好 100 倍。拉到 6.3：差 0.3，約 2 倍。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const show = liveText(out);
        const draw = (p) => {
          const d = 6.6 - p;
          show(`<div class="formula">10<sup>${d.toFixed(1)}</sup> ≈ <b>${Math.pow(10, d).toFixed(1)} 倍</b></div><div class="kv">${p <= CURD_PH ? '已低於 5.3：酪蛋白凝聚' : '還沒到 5.3：牛奶仍是液體'}</div>`);
        };
        slider(controls, { label: '目前 pH', min: 4.4, max: 6.6, step: 0.1, value: 5.3, format: (v) => v.toFixed(1), onInput: draw });
        draw(5.3);
        return null;
      },
    },
    {
      title: '設計實驗：一次只改一個變因',
      html: `
        <p>想知道某個因素（變因）的影響，就要找<b>只有那一項不同、其他都相同</b>的幾組來比。同時有兩項不同，就分不出是誰造成的。</p>
        ${table()}`,
      try: '選「溫度」：亮起的是 1、2、4 組（菌種、時間、鹽都一樣）。第 7 組跟誰都差了兩項以上，哪一題都用不上。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual);
        const draw = (k) => {
          // 找出和第 1 組只差 k 這一項的組（加上第 1 組自己）
          const base = DESIGN[0];
          const ok = DESIGN.filter((r) => r === base || (diff(base, r).length === 1 && diff(base, r)[0] === k)).map((r) => r.g);
          out.set(`<p>研究<b>${KEYS[k]}</b>的影響：比較第 <b>${ok.join('、')}</b> 組。</p>${table(ok)}`);
        };
        choice(controls, { label: '想研究', value: 'temp', options: Object.entries(KEYS).map(([value, text]) => ({ value, text: text.split('（')[0] })), onChange: draw });
        draw('temp');
        return null;
      },
    },
    {
      title: '觀念釐清',
      html: '<p>先自己判斷，再看解釋。</p>',
      try: '五張都做完。',
      build(stage) {
        clarify(stage, [
          { say: '乳酸發酵需要氧氣才能進行。', ok: false, why: '發酵是<b>不需要氧氣</b>的代謝方式（無氧時也能進行）。但這不表示乳酸菌在有氧環境就會死。' },
          { say: 'pH 由 6.6 降到 5.3，[H⁺] 約變為 20 倍。', ok: true, why: '10<sup>1.3</sup> = 10 × 10<sup>0.3</sup> ≈ 10 × 2 = 20。' },
          { say: '發酵一段時間後，pH 會慢慢回升到 6.6。', ok: false, why: '乳酸持續累積，pH 只會下降到某個值後持平，不會回升。' },
          { say: '凝成凝乳的主要是酪蛋白，乳清蛋白仍溶在乳清裡。', ok: true, why: '兩種蛋白質在酸性下的溶解度不同：酪蛋白凝聚、乳清蛋白仍溶於水。' },
          { say: '恆溫箱溫度越高，發酵一定越快。', ok: false, why: '微生物的酵素有<b>最適溫度</b>，太高會使酵素結構改變而失去作用。' },
        ]);
        return null;
      },
    },
  ],
  keyPoints: [
    '乳酸發酵：乳糖 → 乳酸，不需要氧氣，pH 逐漸下降。',
    'pH 下降 x → [H⁺] 變 10<sup>x</sup> 倍；用 log 2 ≈ 0.30 拆小數（10<sup>1.3</sup> ≈ 20）。',
    '酪蛋白在酸性下凝聚成凝乳；乳清蛋白仍溶於乳清。蛋白質的性質會隨 pH 改變。',
    '酵素、微生物有最適溫度，溫度太高反而變慢。',
    '控制變因：要研究某因素，只能改那一項，其餘都相同。',
  ],
  exam: {
    tests: [
      'pH 變化對應的 [H⁺] 倍數（配合 log 近似值）。',
      '發酵與氧氣的關係、蛋白質性質隨 pH 改變。',
      '寫出發酵的化學反應式並平衡（非選）。',
      '從實驗條件表挑出能研究某一變因的組別，並說明理由（非選）。',
    ],
    traps: [
      'pH 差 1.3 誤算成 1.3 倍或 13%：是 10<sup>1.3</sup> ≈ 20 倍。',
      '以為發酵需要氧氣。',
      '挑組別時漏看「其他變因要相同」：差了兩項的組不能比。',
      '以為溫度越高反應一定越快：生物的反應有最適溫度。',
    ],
    past: [
      ['112-45', '牛乳 pH 6.6、乳酪凝聚始於 pH 5.3：氫離子濃度約增加 20 倍（log 2 = 0.30）'],
      ['112-46', '乳酪製作：發酵是否需要氧氣、pH 的變化、酪蛋白與乳清蛋白的親水性'],
      ['112-47', '（非選）寫出乳糖發酵成乳酸的平衡反應式；從條件表挑出研究熟成時間的三組並說明'],
      ['111-18', '酵素是生化反應的催化劑，活性受溫度、酸鹼性、受質濃度和專一性影響'],
    ],
    scope: '課綱 CJd-Vc-3（pH）、CJf-Vc-1（蛋白質的性質與功能）、BDa-Vc-4（光合作用與呼吸作用的能量轉換，發酵是無氧的呼吸方式）。乳酸發酵的反應式在 112 學測以題目資訊提供。',
  },
  quiz: [
    { type: 'number', q: 'pH 由 6 降為 5，[H⁺] 變為原來的幾倍？', answer: 10, unit: '倍', explain: '差 1 → 10 倍。' },
    { type: 'choice', q: '牛奶變成凝乳時，凝聚的主要是什麼？', options: ['乳糖', '酪蛋白', '乳酸', '水'], answer: 1, explain: '酪蛋白在酸性下凝聚；乳糖是被發酵的原料，乳酸是產物。' },
    { type: 'choice', q: '乳酸發酵需要氧氣嗎？', options: ['需要', '只在高溫時需要', '不需要', '只有 pH 低時需要'], answer: 2, explain: '發酵是不需要氧氣的代謝方式。' },
  ],
  practice: {
    items: [
      { type: 'number', q: '牛奶 pH 6.6，發酵後降到 4.6，[H⁺] 變為原來的幾倍？', answer: Math.pow(10, 6.6 - 4.6), unit: '倍', explain: '10^(6.6 − 4.6) = 10² = 100 倍。' },
      { type: 'single', q: '依 C₁₂H₂₂O₁₁ + H₂O → 4 C₃H₆O₃，1 莫耳乳糖完全發酵可產生幾莫耳乳酸？', options: ['1', '2', '3', '4', '6'], answer: 3, explain: '係數比 1 : 4。也可以數原子：左邊 C₁₂，右邊 4 × C₃ = C₁₂，平衡。' },
      {
        type: 'group', title: '乳酪實驗的設計',
        stem: `<p>小真設計了七組乳酪實驗（下表）。</p>${table()}`,
        items: [
          { type: 'single', q: '想研究溫度對乳酪製作的影響，應比較哪幾組？', options: ['1、2、4', '1、3、7', '2、4、7', '1、5、6', '3、7'], answer: 0, explain: '1、2、4 只有溫度不同（菌種 A、12 小時、0.1% 都相同）。' },
          { type: 'single', q: '想研究菌種的影響，應比較哪兩組？', options: ['1、7', '2、7', '1、3', '3、5', '5、6'], answer: 2, explain: '1 和 3 只差菌種。1 和 7 還差了溫度和時間。' },
          {
            type: 'multi', q: '下列哪些兩組的比較，無法得到「單一變因」的結論？',
            options: ['1 與 7', '1 與 5', '2 與 7', '4 與 6', '1 與 6'],
            answer: [0, 2, 3],
            explain: '1 與 7 差三項；2 與 7 差菌種和時間；4 與 6 差溫度和鹽。1 與 5 只差時間、1 與 6 只差鹽，可以比。',
          },
        ],
      },
      {
        type: 'multi', q: '下列有關乳酪製作的敘述，哪些正確？',
        options: ['乳酸發酵不需要氧氣', '發酵過程中溶液的 pH 逐漸下降', '酪蛋白在酸性條件下溶解度增加', '乳酸是一種有機酸', '發酵能為微生物提供能量'],
        answer: [0, 1, 3, 4],
        explain: '酪蛋白在酸性下<b>凝聚</b>（溶解度下降），C 錯。',
      },
      {
        type: 'single', q: '溫度超過最適溫度後，酵素的活性反而下降，主要原因是什麼？',
        options: ['酵素被分解成胺基酸', '酵素的立體結構改變', '受質全部消失', '酵素的數量增加', '溶液的 pH 自動上升'],
        answer: 1,
        explain: '酵素是蛋白質，高溫使立體結構改變（變性），活性部位不再適合受質。',
      },
    ],
  },
};
