// content/lab/bl-2.js：生物實驗 BL-2 奇異果 DNA 粗萃取（課綱 BGa-Vc-5、CJf-Vc-1、CJf-Vc-3）
// 生物和化學的交界：清潔劑是界面活性劑、鳳梨汁有蛋白酶、DNA 不溶於酒精。
import { panel, choice, button, readout, liveText, clarify } from '../kit.js';
import { DNAExtract, DNA_STEPS } from '../../ui/widgets/lab.js';

export const STRAND = 'TACGGATC';
const PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' };
export const complement = (s) => [...s].map((b) => PAIR[b]).join('');

/** 少了某一步會怎樣（相對的 DNA 產量是示意值）。 */
const SKIP = {
  none: ['照步驟做', 1, '交界處出現明顯的白色棉絮。'],
  soap: ['不加清潔劑', 0.15, '細胞膜、核膜沒有被溶解，DNA 大多還關在細胞和細胞核裡，只得到很少的棉絮。'],
  salt: ['不加食鹽水', 0.5, 'DNA 帶負電的磷酸根沒有被中和，分子不容易聚集，析出的棉絮較少、較散。'],
  can: ['改用罐頭鳳梨汁', 0.6, '罐頭加熱過，蛋白酶已經失去活性；DNA 上還纏著蛋白質，棉絮較少、雜質較多。'],
  warm: ['酒精用室溫的', 0.7, '冰酒精讓 DNA 析出得更多、更快；室溫也看得到，只是比較少。'],
};

export default {
  id: 'BL-2',
  title: '奇異果 DNA 粗萃取',
  minutes: 12,
  codes: ['BGa-Vc-5', 'CJf-Vc-1', 'CJf-Vc-3'],
  summary: '打碎、溶膜、拆蛋白、析出：每一種試劑都對應一層「擋住 DNA 的東西」',
  bridge: {
    known: '國中：細胞構造、DNA 在細胞核、清潔劑去油污',
    added: '每一步試劑的作用（界面活性劑溶膜、蛋白酶分解蛋白質、DNA 不溶於酒精）；析出物的本質；DNA 的組成與互補配對',
  },
  steps: [
    {
      title: '動手做：七個步驟',
      html: '<p>按「做下一個步驟」一步一步做。每一步注意看：這一步打破了什麼、拿掉了什麼？</p>',
      try: '走到第 3 步（清潔劑）：綠色的膜碎掉，紫色的 DNA 跑出來。第 5 步（鳳梨汁）：灰色的蛋白質變成小碎點。最後一步：白色棉絮出現在兩層液體的交界。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const lab = new DNAExtract(visual);
        const out = readout(controls);
        const show = liveText(out);
        const draw = () => show(`<b>${DNA_STEPS[lab.step][0]}</b>：${DNA_STEPS[lab.step][1]}`);
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '◀ 退回上一個步驟', () => { lab.set('step', Math.max(0, lab.step - 1)); draw(); });
        button(r, '▶ 做下一個步驟', () => { lab.set('step', Math.min(DNA_STEPS.length - 1, lab.step + 1)); draw(); }, 'btn primary small');
        draw();
        return () => lab.destroy();
      },
    },
    {
      title: '少做一步會怎樣？',
      html: '<p>理解每一步最好的方法：想像<b>少了它</b>會發生什麼事。下面的產量長條是示意值，用來比較高低。</p>',
      try: '比較「不加清潔劑」和「改用罐頭鳳梨汁」：前者 DNA 根本出不來，後者出來了但還纏著蛋白質。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const draw = (k) => {
          const [name, y, why] = SKIP[k];
          out.set(`<div class="kv"><b>${name}</b></div><div class="bars"><div class="bar-row"><span>DNA 棉絮（相對）</span><span class="bar" style="--w:${y * 100}%;--c:var(--wave-3)"></span><b>${Math.round(y * 100)}%</b></div></div><p>${why}</p>`);
        };
        choice(controls, { label: '情況', value: 'none', options: Object.entries(SKIP).map(([value, s]) => ({ value, text: s[0] })), onChange: draw });
        draw('none');
        return null;
      },
    },
    {
      title: '這團白絲是什麼？',
      html: `
        <p>白色棉絮是<b>非常多條 DNA 分子</b>糾結在一起（混了一些 RNA、蛋白質），肉眼看得到是因為數量龐大，不是因為一條 DNA 很粗。它<b>不是染色體</b>：染色體是 DNA 纏在組蛋白上、在細胞分裂時濃縮的結構，萃取過程已經把蛋白質拆掉了。</p>
        <p>DNA 是由<b>核苷酸</b>連成的長鏈：每個核苷酸 = 磷酸 + 去氧核糖 + 含氮鹼基（A、T、C、G）。兩股之間 A 配 T、C 配 G。</p>
        <p>下面輸入一股的鹼基序列，看另一股。</p>`,
      try: '輸入 ATGC：另一股是 TACG。再數數雙股中 A 和 T 的總數：一定相等。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const input = document.createElement('input');
        input.type = 'text'; input.value = STRAND; input.maxLength = 24; input.setAttribute('aria-label', '一股 DNA 的鹼基序列');
        input.className = 'code-box'; input.style.fontSize = '18px'; input.style.letterSpacing = '0.15em';
        controls.append(input);
        const draw = () => {
          const s = input.value.toUpperCase().replace(/[^ATCG]/g, '');
          const c = complement(s);
          const count = (b) => (s + c).split('').filter((x) => x === b).length;
          out.set(`<div class="formula">5′ ${s || '…'} 3′<br>3′ ${c || '…'} 5′</div><div class="kv">雙股合計：A ${count('A')}、T ${count('T')}、C ${count('C')}、G ${count('G')}（A = T、C = G）</div>`);
        };
        input.addEventListener('input', draw);
        draw();
        return null;
      },
    },
    {
      title: '觀念釐清',
      html: '<p>先自己判斷，再看解釋。第一張和最後一張改寫自 115 學測的選項。</p>',
      try: '五張都做完。',
      build(stage) {
        clarify(stage, [
          { say: '析出的白色棉絮染色後，會呈現像細胞裡染色體那樣的棍棒狀。', ok: false, why: '萃取時蛋白質已被拆掉，DNA 分子散亂糾結，不會重新組成染色體。' },
          { say: '清潔劑的作用是溶解植物的細胞壁。', ok: false, why: '細胞壁主要是纖維素，靠果汁機打碎；清潔劑溶解的是<b>由磷脂質組成的細胞膜和核膜</b>。' },
          { say: '用罐頭鳳梨汁代替新鮮鳳梨汁，效果一樣。', ok: false, why: '罐頭經過加熱，蛋白酶已變性失去活性。' },
          { say: '棉絮狀物質經水解後會得到核苷酸。', ok: true, why: 'DNA 是核苷酸聚合成的長鏈，水解就斷回單體（再徹底水解可得磷酸、去氧核糖、鹼基）。' },
          { say: '把奇異果的 DNA 和草莓的 DNA 混在一起，會形成完全互補的雙股 DNA。', ok: false, why: '不同物種的序列不同，不會完全互補。' },
        ]);
        return null;
      },
    },
  ],
  keyPoints: [
    '打碎（分散組織）→ 清潔劑（界面活性劑溶解細胞膜、核膜）→ 食鹽（中和 DNA 的負電，使其聚集）→ 鳳梨汁（蛋白酶分解蛋白質）→ 過濾 → 冰酒精（DNA 不溶於酒精而析出）。',
    '白色棉絮是大量 DNA 分子（混有少量 RNA、蛋白質），不是染色體。',
    'DNA 是核苷酸的聚合物；核苷酸 = 磷酸 + 去氧核糖 + 含氮鹼基。水解得到核苷酸。',
    '雙股 DNA：A 配 T、C 配 G，所以 A = T、C = G、A + G = C + T。',
    '酵素（蛋白酶）加熱會變性失去活性。',
  ],
  exam: {
    tests: [
      '萃取步驟中每一種試劑的作用。',
      '萃取物的本質與後續處理（染色、水解的產物、能否互補配對）。',
      'DNA 的組成、互補配對與鹼基數量的計算。',
      '界面活性劑（清潔劑、肥皂）溶解油脂與細胞膜的原理（和化學一起考）。',
    ],
    traps: [
      '以為棉絮就是染色體。',
      '以為清潔劑溶解細胞壁：溶的是膜。',
      '以為 DNA 溶於酒精：是<b>不溶</b>，所以析出。',
      'RNA 才有 U；DNA 是 T。',
    ],
    past: [
      ['115-33', '奇異果 DNA 粗萃取：棉絮狀物質染色、水解、加胺基酸、與草莓 DNA 混合，哪一項理論上正確'],
      ['113-6', '已知一股的鹼基序列，推另一股與相關的鹼基計算'],
      ['111-46', '核苷酸的構造：磷酸、五碳糖、含氮鹼基的辨認'],
      ['114-5', '病毒的遺傳物質：DNA 或 RNA、單股或雙股'],
    ],
    scope: '課綱 BGa-Vc-5（遺傳物質為核酸）、CJf-Vc-1（核酸、蛋白質的性質與功能）、CJf-Vc-3（界面活性劑的性質與應用）。實驗細節（食鹽、鳳梨汁的用量）以題目敘述為準。',
  },
  quiz: [
    { type: 'choice', q: 'DNA 粗萃取時加入清潔劑的目的是什麼？', options: ['分解蛋白質', '溶解細胞膜與核膜', '使 DNA 析出', '中和 DNA 的電荷'], answer: 1, explain: '清潔劑是界面活性劑，能溶解由磷脂質組成的膜。' },
    { type: 'choice', q: '加入冰酒精後，DNA 會出現在哪裡？', options: ['杯底的沉澱', '濾紙上', '濾液與酒精的交界處', '酒精層的最上方'], answer: 2, explain: 'DNA 不溶於酒精，在兩層交界處析出成白色棉絮。' },
    { type: 'choice', q: 'DNA 的基本組成單位是什麼？', options: ['胺基酸', '核苷酸', '葡萄糖', '脂肪酸'], answer: 1, explain: 'DNA 是核苷酸聚合成的長鏈。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '在奇異果 DNA 粗萃取實驗中，下列敘述哪些正確？',
        options: ['清潔劑可溶解細胞膜與核膜', '加入新鮮鳳梨汁是為了分解蛋白質', 'DNA 易溶於酒精，所以加酒精可把 DNA 溶出來', '過濾是為了除去果肉碎片', '白色棉絮狀物質的主要成分是 DNA'],
        answer: [0, 1, 3, 4],
        explain: 'DNA 不溶於酒精，才會析出（C 錯）。',
      },
      { type: 'single', q: '析出的白色棉絮狀物質經水解處理後，主要得到什麼？', options: ['胺基酸', '葡萄糖', '核苷酸', '脂肪酸', '甘油'], answer: 2, explain: 'DNA 是核苷酸的聚合物。' },
      { type: 'single', q: '實驗中不能用罐頭鳳梨汁取代新鮮鳳梨汁，主要原因為何？', options: ['罐頭鳳梨汁太甜', '加熱使蛋白酶變性、失去活性', '罐頭鳳梨汁本身含有 DNA', '罐頭鳳梨汁太酸會分解 DNA', '罐頭鳳梨汁會溶解細胞膜'], answer: 1, explain: '罐頭製程有加熱殺菌，酵素結構改變而失去作用。' },
      {
        type: 'group', title: '互補的另一股',
        stem: `<p>一段雙股 DNA，其中一股的鹼基序列（由左到右）為 ${STRAND}。</p>`,
        items: [
          { type: 'single', q: '另一股對應的序列（由左到右）為何？', options: ['ATGCCTAG', 'TACGGATC', 'AUGCCUAG', 'CTAGGCAT', 'GATCCGTA'], answer: 0, explain: 'T→A、A→T、C→G、G→C：ATGCCTAG。AUGCCUAG 含 U，是 RNA 的寫法。' },
          { type: 'number', q: '這段雙股 DNA 中，鳥糞嘌呤（G）共有幾個？', answer: (STRAND + complement(STRAND)).split('').filter((b) => b === 'G').length, unit: '個', explain: '這一股有 2 個 G；另一股的 G 對應這一股的 C，也是 2 個，共 4 個。' },
          {
            type: 'multi', q: '下列有關 DNA 的敘述，哪些正確？',
            options: ['雙股 DNA 中，A 的數目等於 T 的數目', '雙股 DNA 中，A + G 的數目等於 C + T 的數目', 'DNA 含有尿嘧啶（U）', 'DNA 的五碳糖是去氧核糖', '兩股 DNA 的鹼基之間以氫鍵配對'],
            answer: [0, 1, 3, 4],
            explain: 'U 存在於 RNA；DNA 用 T（C 錯）。A = T、G = C，所以 A + G = T + C（B）。',
          },
        ],
      },
      { type: 'single', q: '清潔劑在 DNA 萃取中的作用，和下列哪一個現象的原理最接近？', options: ['肥皂洗去衣服上的油污', '食鹽溶於水', '醋讓牛奶凝聚', '酒精用來消毒', '鳳梨酵素讓肉變嫩'], answer: 0, explain: '都是界面活性劑：親油端抓住油脂（或膜的磷脂質），親水端朝向水。' },
    ],
  },
};
