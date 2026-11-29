// content/lab/bl-3.js：生物實驗 BL-3 DCPIP：光反應需要光和葉綠體（課綱 BDa-Vc-4、CJc-Vc-1）
// 大考中心考試說明（111 學年度起適用）的示例題就是這個實驗；這裡用自己設計的五支試管。
import { panel, slider, choice, readout, liveText, clarify } from '../kit.js';
import { DCPIP_TUBES, DCPIP_K, dcpipReduced, dcpipColor, tubeSVG } from '../../ui/widgets/lab.js';

/** 兩支試管比較：差了哪些條件、能得到什麼結論。 */
const PAIRS = {
  '1-2': ['1 和 2', '只差「有沒有葉綠體」', '光反應需要葉綠體；光本身不會讓 DCPIP 褪色（1 是對照）。'],
  '2-3': ['2 和 3', '只差「有沒有光」', '光反應需要光。'],
  '2-4': ['2 和 4', '只差「葉綠體有沒有煮過」', '葉綠體要有正常功能（構造與酵素完好）才能進行光反應。'],
  '2-5': ['2 和 5', '只差「葉綠體的量」', '葉綠體越多，DCPIP 褪色越快。'],
  '1-3': ['1 和 3', '差了「葉綠體」和「光」兩個條件', '兩個條件同時不同，<b>無法</b>判斷是哪一個造成的。'],
};

export default {
  id: 'BL-3',
  title: 'DCPIP：光反應需要光和葉綠體',
  minutes: 12,
  codes: ['BDa-Vc-4', 'CJc-Vc-1'],
  summary: '藍色的 DCPIP 接住光反應放出的電子就變成無色：看顏色就知道光反應有沒有在進行',
  bridge: {
    known: '國中：光合作用需要光、葉綠體，產生氧氣和葡萄糖',
    added: '光反應（分解水、放出電子與氧氣、產生 ATP）與碳反應；DCPIP 當電子受體（得到電子 = 還原）；對照組與單一變因',
  },
  steps: [
    {
      title: '動手做：五支試管放在燈下',
      html: `
        <p>葉綠體照光時，光反應把水分解，放出 O₂、H⁺ 和<b>電子</b>。加入藍色的 <b>DCPIP</b>，它接受電子（<b>被還原</b>）後變成無色。所以：藍色褪得越快，光反應越快。</p>
        <table class="lab-log"><thead><tr><th>試管</th><th>內容</th></tr></thead><tbody>${DCPIP_TUBES.map((t) => `<tr><td>${t.name}</td><td>${t.note}</td></tr>`).join('')}</tbody></table>
        <p class="note">褪色快慢用簡單的模型算（速率 ∝ 葉綠體量，只有「有光且葉綠體有活性」才進行）。葉綠體本身是綠的，所以有葉綠體的試管最後是綠色而不是透明。</p>`,
      try: '把時間拉到 30 分鐘：2 號變成綠色，5 號還有點藍綠，1、3、4 號幾乎沒變。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const bench = document.createElement('div'); bench.className = 'bench'; visual.append(bench);
        const out = readout(visual);
        const show = liveText(out);
        const draw = (min) => {
          bench.innerHTML = DCPIP_TUBES.map((t) => tubeSVG({ liquid: dcpipColor(t, min), label: `${t.name} 號` })).join('');
          show(`<table class="lab-log"><thead><tr><th>試管</th><th>DCPIP 已褪色</th></tr></thead><tbody>${DCPIP_TUBES.map((t) => `<tr><td>${t.name} 號（${t.note}）</td><td>${Math.round(dcpipReduced(t, min) * 100)}%</td></tr>`).join('')}</tbody></table>`);
        };
        slider(controls, { label: '照光時間', min: 0, max: 30, step: 1, value: 10, format: (v) => `${v} 分鐘`, onInput: draw });
        draw(10);
        return null;
      },
    },
    {
      title: '誰跟誰比？',
      html: '<p>每一個結論，都要靠「只差一個條件」的兩支試管。選一組來看能得到什麼結論：</p>',
      try: '選「1 和 3」：差了兩個條件，什麼都不能說。這種選項是學測最愛的陷阱。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const draw = (k) => { const [name, diff, concl] = PAIRS[k]; out.set(`<div class="kv"><b>${name}</b>：${diff}</div><p>結論：${concl}</p>`); };
        choice(controls, { label: '比較', value: '1-2', options: Object.entries(PAIRS).map(([value, p]) => ({ value, text: p[0] })), onChange: draw });
        draw('1-2');
        return null;
      },
    },
    {
      title: '關燈以後：光反應、碳反應、呼吸作用',
      html: `
        <ul><li><b>光反應</b>（類囊體）：需要光。分解水、放出 O₂，產生 ATP 等能量分子。</li>
        <li><b>碳反應（固碳反應）</b>（基質）：不直接需要光，但要用光反應的產物把 CO₂ 固定成醣。</li>
        <li><b>呼吸作用</b>（細胞質＋粒線體）：白天晚上都在進行，分解醣類產生 ATP。</li></ul>
        <p>把植物移到黑暗：光反應立刻停，固碳反應跟著停；呼吸作用繼續，細胞開始消耗儲存的醣類。</p>`,
      try: '切到「黑暗」：只剩呼吸作用在運作，醣類從「累積」變成「消耗」。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const ROWS = [['光反應', true, false], ['碳反應（固碳）', true, false], ['呼吸作用', true, true]];
        const draw = (light) => out.set(`<table class="lab-log"><thead><tr><th>作用</th><th>${light ? '照光' : '黑暗'}</th></tr></thead><tbody>${ROWS.map(([n, a, b]) => `<tr><td>${n}</td><td class="${(light ? a : b) ? 'good' : 'bad'}"><b>${(light ? a : b) ? '進行' : '停止'}</b></td></tr>`).join('')}</tbody></table><p>${light ? '光合作用製造的醣 > 呼吸作用消耗的醣：醣類累積。' : '只消耗不製造：細胞分解儲存的醣類來維持生命。'}</p>`);
        choice(controls, { label: '環境', value: true, options: [{ value: true, text: '照光' }, { value: false, text: '黑暗' }], onChange: draw });
        draw(true);
        return null;
      },
    },
    {
      title: '觀念釐清',
      html: '<p>先自己判斷，再看解釋。</p>',
      try: '五張都做完。',
      build(stage) {
        clarify(stage, [
          { say: '植物只在晚上進行呼吸作用。', ok: false, why: '呼吸作用<b>日夜都在進行</b>；白天光合作用比較強，所以看起來像是只在「吸收 CO₂」。' },
          { say: 'DCPIP 褪色是因為被光直接分解了。', ok: false, why: '1 號（只有 DCPIP、照光）沒有褪色，證明光本身不會讓它褪色。' },
          { say: '光反應放出的氧氣，來自水分子。', ok: true, why: '光反應分解水，放出 O₂、H⁺ 和電子；CO₂ 的碳和氧進到醣類裡。' },
          { say: '煮沸過的葉綠體照光後，DCPIP 也會褪色。', ok: false, why: '加熱破壞了葉綠體的構造和酵素，光反應無法進行。' },
          { say: 'DCPIP 由藍色變成無色，表示它得到電子，被還原。', ok: true, why: '得到電子 = 還原。DCPIP 在這裡是<b>電子受體</b>，代替了植物體內本來接電子的分子。' },
        ]);
        return null;
      },
    },
  ],
  keyPoints: [
    '光反應：需要光與有功能的葉綠體，分解水放出 O₂、H⁺、電子，產生 ATP。',
    'DCPIP 是電子受體：得到電子（被還原）由藍色變無色，用來偵測光反應。',
    '每個結論都要靠只差一個條件的兩組比較；只含 DCPIP 照光的試管是對照組。',
    '碳反應用光反應的產物固定 CO₂；黑暗中兩者都停止，呼吸作用日夜都進行。',
    '葉綠體的量越多，光反應越快（DCPIP 褪色越快）。',
  ],
  exam: {
    tests: [
      '由實驗試管設計判斷哪些推論成立（控制變因、對照組）。',
      '改變葉綠體量或 DCPIP 濃度時，褪色時間怎麼變。',
      '光反應與碳反應的條件與產物；植物移到黑暗後的生理變化。',
      '光合作用與呼吸作用的場所、ATP 的來源。',
    ],
    traps: [
      '比較兩組時沒注意差了兩個條件。',
      '以為植物晚上才呼吸。',
      '以為光合作用的氧氣來自 CO₂：來自水。',
      '以為 DCPIP 褪色是被光分解。',
    ],
    past: [
      ['115-29', '豆苗移入黑暗仍存活：固碳反應停止，細胞為維持機能而分解醣類'],
      ['111-21', '光合作用與呼吸作用：進行的胞器、ATP 的產生、發酵的場所'],
      ['115-32', 'ATP：組成、由粒線體產生、是細胞代謝的主要能量來源'],
      ['113-2', '兩種葉菜在不同溫度下的光合作用效率：配合全年氣溫判斷適合栽種的季節'],
    ],
    scope: '課綱 BDa-Vc-4（光合作用與呼吸作用的能量轉換）、CJc-Vc-1（得到電子為還原）。DCPIP 實驗是大考中心考試說明（111 學年度起適用）裡的示例題；這裡的試管設計是另外出的。',
  },
  quiz: [
    { type: 'choice', q: 'DCPIP 由藍色變成無色，代表它發生了什麼變化？', options: ['被氧化', '被還原（得到電子）', '被光分解', '和葉綠素結合'], answer: 1, explain: '光反應放出的電子傳給 DCPIP，DCPIP 被還原而褪色。' },
    { type: 'choice', q: '光反應在哪裡進行？', options: ['粒線體', '葉綠體', '細胞核', '細胞壁'], answer: 1, explain: '葉綠體的類囊體。' },
    { type: 'number', q: '葉綠體的量加倍，DCPIP 褪色一半所需的時間變為原來的幾倍？', answer: 0.5, unit: '倍', explain: '速率 ∝ 葉綠體量：量加倍 → 速率加倍 → 時間減半。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '五支試管的光反應實驗',
        stem: `<p>小晴取菠菜葉綠體懸浮液，設計五支試管，各加入等量藍色 DCPIP，置於燈下（3 號以鋁箔包住）：${DCPIP_TUBES.map((t) => `${t.name} 號：${t.note}`).join('；')}。</p>`,
        items: [
          { type: 'single', q: '要證明「光反應需要光」，應比較哪兩支試管？', options: ['1 和 2', '2 和 3', '2 和 4', '2 和 5', '1 和 3'], answer: 1, explain: '2 和 3 只差光。1 和 3 同時差了葉綠體和光。' },
          {
            type: 'multi', q: '照光 30 分鐘後，下列哪些描述最合理？',
            options: ['1 號仍為藍色', '2 號由藍綠色變成綠色', '3 號仍為藍綠色', '4 號由藍綠色變成綠色', '5 號的褪色速率比 2 號慢'],
            answer: [0, 1, 2, 4],
            explain: '4 號的葉綠體煮過，光反應無法進行，仍為藍綠色（D 錯）。5 號葉綠體只有一半，較慢（E）。',
          },
          { type: 'number', q: '若 2 號約 10 分鐘褪色一半，葉綠體量只有一半的 5 號，約需多少分鐘才褪色一半？', answer: 10 * (1 / 0.5), unit: '分鐘', explain: '速率 ∝ 葉綠體量：一半的量 → 一半的速率 → 時間加倍，20 分鐘。' },
        ],
      },
      { type: 'single', q: 'DCPIP 在這個實驗中扮演什麼角色？', options: ['提供光能', '接受電子的物質（電子受體）', '提供二氧化碳', '分解葡萄糖', '吸收紅光'], answer: 1, explain: 'DCPIP 接住光反應放出的電子而被還原。' },
      { type: 'single', q: '把正在照光的植物移到黑暗處，最先停止的是什麼？', options: ['呼吸作用', '光反應', '細胞分裂', '水分的吸收', '蛋白質的合成'], answer: 1, explain: '光反應直接需要光；碳反應隨後因缺少光反應的產物而停止；呼吸作用繼續。' },
      {
        type: 'multi', q: '下列有關光合作用與呼吸作用的敘述，哪些正確？',
        options: ['光合作用在葉綠體進行', '有氧呼吸主要在粒線體產生大量 ATP', '植物白天只進行光合作用，不進行呼吸作用', '光反應的產物可用於碳反應', '光合作用產生的氧氣來自二氧化碳'],
        answer: [0, 1, 3],
        explain: '呼吸作用日夜進行（C 錯）；氧氣來自水（E 錯）。',
      },
      { type: 'single', q: '在實驗中設置「只加 DCPIP、照光、不加葉綠體」的 1 號試管，目的是什麼？', options: ['提供電子給 DCPIP', '作為對照，確認光本身不會使 DCPIP 褪色', '增加葉綠體的數量', '測量溫度的影響', '提供二氧化碳'], answer: 1, explain: '對照組排除「光直接讓 DCPIP 褪色」的可能。' },
    ],
  },
};
