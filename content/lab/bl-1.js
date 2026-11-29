// content/lab/bl-1.js：生物實驗 BL-1 洋蔥根尖：顯微觀察有絲分裂（課綱 BDa-Vc-5、BDa-Vc-6、BDa-Vc-7）
import { panel, choice, toggle, slider, readout, liveText, svgPlot, clarify } from '../kit.js';
import { RootTip, PHASES } from '../../ui/widgets/lab.js';

export const FIELD = { n: 200, counts: [170, 14, 6, 4, 6], cycleH: 20 }; // 練習題的視野計數
const CYCLE = [ // 一個細胞週期（20 小時）中每段的起點與 DNA 含量（相對值，G1 = 2）
  ['G1 期（間期）', 0, 8], ['S 期（間期）：DNA 複製', 8, 14], ['G2 期（間期）', 14, 18], ['前期', 18, 18.8], ['中期', 18.8, 19.2], ['後期', 19.2, 19.5], ['末期', 19.5, 20],
];
const dnaAt = (t) => (t < 8 ? 2 : t < 14 ? 2 + (2 * (t - 8)) / 6 : t < 20 ? 4 : 2);
const chromAt = (t) => (t >= 19.2 && t < 20 ? 32 : 16); // 洋蔥 2n = 16；後期姊妹染色分體分開 → 32

/** 標本 → 製作方法。 */
const SLIDES = {
  root: ['洋蔥根尖', '剪下根尖 → 稀鹽酸解離（軟化、使細胞容易分開）→ 水洗 → 醋酸洋紅（或龍膽紫）染色 → 蓋上蓋玻片後<b>壓片</b>，讓細胞分散成一層。'],
  scale: ['洋蔥鱗葉表皮', '用鑷子<b>撕取</b>內表皮，平鋪在水滴上。鱗葉細胞<b>沒有葉綠體</b>，看不到葉綠體流動。'],
  leaf: ['紫背萬年青、石蓮的下表皮（保衛細胞）', '<b>折撕法</b>：把葉片對折後反向撕開，在不平整的撕口取下一小片透明的表皮。'],
  cheek: ['口腔上皮細胞', '用乾淨的牙籤輕刮口腔內側，<b>塗抹</b>在載玻片的水滴中，再染色。'],
};

export default {
  id: 'BL-1',
  title: '洋蔥根尖：顯微觀察有絲分裂',
  minutes: 14,
  codes: ['BDa-Vc-5', 'BDa-Vc-6', 'BDa-Vc-7'],
  summary: '視野裡大部分細胞在間期；數一數各時期的細胞，就能估出每個時期花多少時間',
  bridge: {
    known: '國中：顯微鏡操作、細胞分裂、染色體',
    added: '根尖玻片的製作；從視野計數推時期長短；DNA 含量和染色體數目在各時期的變化（兩者不一樣）',
  },
  steps: [
    {
      title: '顯微視野：數一數各時期',
      html: `
        <p>根尖的<b>分生區</b>細胞一直在分裂，所以取根尖。製片：稀鹽酸解離 → 水洗 → 染色 → 壓片。</p>
        <p>每個細胞停在週期的不同位置。<b>視野中某時期的細胞比例 ≈ 該時期占細胞週期時間的比例</b>，所以數得越多，估得越準。</p>
        <div class="formula">某時期的時間 ≈ 細胞週期 × （該時期細胞數 ÷ 總細胞數）</div>`,
      try: '打開「標示時期」，再用「只看」選中期：中期細胞的染色體排在中央一條線上，這時最適合數染色體。看看讀數算出的中期時間。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const rt = new RootTip(visual);
        const out = readout(controls);
        const n = rt.cells.length, cnt = rt.counts();
        out.set(`視野共 ${n} 個細胞（假設週期 20 小時）：${PHASES.map((p, k) => `${p.name} ${cnt[k]} 個 ≈ ${((cnt[k] / n) * 20).toFixed(1)} h`).join('、')}`);
        toggle(controls, { label: '標示時期', value: false, onChange: (v) => rt.set('labels', v) });
        choice(controls, { label: '只看', value: null, options: [{ value: null, text: '全部' }, ...PHASES.map((p, k) => ({ value: k, text: p.name }))], onChange: (v) => rt.set('pick', v) });
        return () => rt.destroy();
      },
    },
    {
      title: 'DNA 含量 ≠ 染色體數目',
      html: `
        <p>DNA 在<b>間期的 S 期</b>就複製好了，所以從 G2 一路到後期，每個細胞的 DNA 都是 2 倍（4）。但這時每條染色體有兩條姊妹染色分體，<b>染色體數目還是 16</b>。</p>
        <p>到了<b>後期</b>，姊妹染色分體分開，染色體數目變 32，DNA 含量不變；末期結束、細胞分成兩個，每個子細胞回到 DNA 2、染色體 16。</p>`,
      try: '把時間拉過 8～14 小時：DNA 慢慢從 2 變 4，染色體數沒變。拉到 19.3 小時（後期）：染色體跳到 32，DNA 還是 4。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const fig = document.createElement('div'); fig.className = 'figure'; visual.append(fig);
        fig.innerHTML = svgPlot({ title: '一個細胞的 DNA 含量（G1 = 2）', xmin: 0, xmax: 20.99, ymin: 0, ymax: 5, xticks: [0, 4, 8, 12, 16, 20], yticks: [0, 2, 4], xlabel: '時間（小時）', ylabel: 'DNA 含量', series: [{ fn: dnaAt }], n: 800 });
        const out = readout(visual, 'big');
        const show = liveText(out);
        const draw = (t) => {
          const ph = CYCLE.find(([, a, b]) => t >= a && t < b) ?? ['分裂完成：兩個子細胞的其中一個', 20, 21];
          show(`<div class="kv"><b>${ph[0]}</b></div><div class="kv">DNA 含量 ${dnaAt(t).toFixed(1)}　染色體數 ${chromAt(t)} 條</div>`);
        };
        slider(controls, { label: '時間', min: 0, max: 20.9, step: 0.1, value: 4, format: (v) => `${v.toFixed(1)} h`, onInput: draw });
        draw(4);
        return null;
      },
    },
    {
      title: '不同標本，不同的製片方法',
      html: '<p>學測很愛考「這個材料要怎麼做玻片」。選一個標本看看：</p>',
      try: '比較洋蔥根尖（壓片）和洋蔥鱗葉表皮（撕取）：同一種植物，目的不同，做法也不同。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const draw = (k) => out.set(`<div class="kv"><b>${SLIDES[k][0]}</b></div><p>${SLIDES[k][1]}</p>`);
        choice(controls, { label: '標本', value: 'root', options: Object.entries(SLIDES).map(([value, s]) => ({ value, text: s[0].split('（')[0].split('、')[0] })), onChange: draw });
        draw('root');
        return null;
      },
    },
    {
      title: '觀念釐清',
      html: '<p>先自己判斷，再看解釋。</p>',
      try: '五張都做完。',
      build(stage) {
        clarify(stage, [
          { say: '間期的細胞沒有在做事，只是在休息。', ok: false, why: '間期細胞在生長、合成蛋白質，<b>S 期還要複製 DNA</b>，是準備分裂的關鍵時期。' },
          { say: '視野中間期的細胞最多，表示間期占細胞週期的時間最長。', ok: true, why: '每個細胞停在哪個時期是隨機的，停留越久的時期，被看到的機會越大。' },
          { say: 'DNA 複製發生在細胞分裂期。', ok: false, why: 'DNA 在<b>間期（S 期）</b>複製；進入前期時 DNA 已經是 2 倍。' },
          { say: '後期染色體數目加倍，DNA 含量也跟著加倍。', ok: false, why: '後期只是姊妹染色分體分開，<b>染色體數目</b>加倍；DNA 含量在 S 期就已經加倍，後期不變。' },
          { say: '成熟的神經細胞也很適合用來觀察有絲分裂。', ok: false, why: '成熟神經細胞已經不再分裂。要找分裂中的細胞：根尖、莖頂、修復中的組織。' },
        ]);
        return null;
      },
    },
  ],
  keyPoints: [
    '根尖分生區細胞分裂旺盛；製片：解離 → 水洗 → 染色 → 壓片。',
    '某時期的細胞比例 ≈ 該時期占細胞週期的時間比例；間期最長。',
    'DNA 在間期 S 期複製：G2 到後期 DNA 都是 2 倍；後期染色體數目才加倍。',
    '中期染色體排在中央，最適合觀察染色體數目與形態。',
    '不同標本用不同製片法：壓片（根尖）、撕取（鱗葉表皮）、折撕（葉下表皮）、塗抹（口腔上皮）。',
  ],
  exam: {
    tests: [
      '由視野中各時期的細胞數推估時期長短。',
      '有絲分裂各時期的特徵與順序；哪一個時期最早有 2 倍 DNA。',
      'DNA 含量（或螢光強度）、染色體數目在各時期的變化。',
      '哪些部位的細胞適合觀察分裂；玻片的製作方法與染色。',
    ],
    traps: [
      '以為 DNA 在分裂期複製：在間期。',
      '把「染色體數目」和「DNA 含量」混為一談：後期染色體數加倍，DNA 不變。',
      '以為間期是休息期。',
      '洋蔥鱗葉表皮沒有葉綠體。',
    ],
    past: [
      ['115-28', '洋蔥根尖切片中五種分裂樣態依序排列：哪一個進程最早形成 2 倍量的 DNA'],
      ['111-19', '以螢光測細胞 DNA 含量：分裂完成時、DNA 複製完成時的螢光強度與套數'],
      ['111-20', '取哪些部位的細胞分析 DNA 含量，較可能得到正在分裂的結果（根尖、修復中的皮膚）'],
      ['112-15', '生殖母細胞雙套染色體數為 12：四分體數、同源染色體對數、減數分裂後的染色體數'],
      ['114-1', '有絲分裂與減數分裂的比較'],
      ['112-13', '觀察石蓮葉片保衛細胞的最佳玻片製作法（折撕）'],
      ['114-3', '葉片表皮標本的製作與觀察：折撕法的做法、洋蔥表皮與葉綠體、亞甲藍染色'],
      ['113-1', '觀察染色後細胞的形態圖，判斷樣本來源'],
    ],
    scope: '課綱 BDa-Vc-5（細胞週期包括間期與分裂期）、BDa-Vc-6（真核細胞的細胞分裂）、BDa-Vc-7（有絲分裂的過程）。根尖的解離、染色試劑名稱各版本課本略有不同，學測以題目敘述為準。',
  },
  quiz: [
    { type: 'choice', q: '觀察根尖時，視野中數量最多的是哪一個時期的細胞？', options: ['前期', '間期', '中期', '後期'], answer: 1, explain: '間期占細胞週期的時間最長。' },
    { type: 'choice', q: '有絲分裂的後期發生什麼事？', options: ['DNA 複製', '姊妹染色分體分開，移向兩極', '核膜重新出現', '染色體排列在細胞中央'], answer: 1, explain: 'DNA 複製在間期；核膜重新出現在末期；排在中央是中期。' },
    { type: 'number', q: '視野中 200 個細胞有 10 個在中期，細胞週期為 20 小時，中期約占多少小時？', answer: (10 / 200) * 20, unit: '小時', explain: '20 × 10/200 = 1 小時。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '根尖視野計數',
        stem: `<p>某生觀察洋蔥根尖分生區，在數個視野中共數了 ${FIELD.n} 個細胞：${PHASES.map((p, k) => `${p.name} ${FIELD.counts[k]} 個`).join('、')}。已知此處細胞週期約為 ${FIELD.cycleH} 小時。</p>`,
        items: [
          { type: 'number', q: '中期約持續多少分鐘？', answer: (FIELD.counts[2] / FIELD.n) * FIELD.cycleH * 60, unit: '分鐘', explain: '20 h × 6/200 = 0.6 h = 36 分鐘。' },
          { type: 'single', q: '哪一個時期最適合觀察染色體的數目與形態？', options: ['間期', '前期', '中期', '後期', '末期'], answer: 2, explain: '中期染色體濃縮到最明顯，又排在中央一條線上。' },
          {
            type: 'multi', q: '下列敘述哪些正確？',
            options: ['間期占細胞週期時間的比例最大', '後期細胞中的染色體數目是 G1 期的 2 倍', '前期細胞的 DNA 含量是剛分裂完的子細胞的 2 倍', '末期細胞的 DNA 含量是 G1 期的 4 倍', '根尖先用稀鹽酸處理，細胞才容易分散'],
            answer: [0, 1, 2, 4],
            explain: 'DNA 最多就是 2 倍（D 錯）。後期姊妹染色分體分開，染色體數目暫時加倍（B）。',
          },
        ],
      },
      { type: 'single', q: '洋蔥體細胞有 16 條染色體。有絲分裂後期，一個細胞中有幾條染色體？', options: ['8', '16', '24', '32', '64'], answer: 3, explain: '姊妹染色分體分開後各自成為一條染色體：16 × 2 = 32。' },
      { type: 'single', q: '取下列哪一個部位，最容易觀察到正在分裂的細胞？', options: ['成熟葉片的表皮', '根尖分生區', '莖的木質部', '人類的成熟紅血球', '成熟的神經細胞'], answer: 1, explain: '根尖分生區不斷分裂；木質部導管細胞已死亡；紅血球沒有細胞核；神經細胞不再分裂。' },
      {
        type: 'multi', q: '下列有關玻片製作的敘述，哪些正確？',
        options: ['觀察紫背萬年青的下表皮可用折撕法', '觀察口腔上皮細胞可用牙籤刮取後塗抹', '觀察根尖有絲分裂要壓片，使細胞分散成一層', '觀察葉綠體的流動，最適合用洋蔥鱗葉表皮', '亞甲藍染色可使葉綠體的外膜更清楚'],
        answer: [0, 1, 2],
        explain: '洋蔥鱗葉沒有葉綠體（D 錯）；亞甲藍主要讓細胞核等構造著色，不是用來看葉綠體外膜（E 錯）。',
      },
      { type: 'single', q: 'DNA 的複製發生在細胞週期的哪一個時期？', options: ['前期', '中期', '間期', '後期', '末期'], answer: 2, explain: '間期的 S 期。' },
    ],
  },
};
