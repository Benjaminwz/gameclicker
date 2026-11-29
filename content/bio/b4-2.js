// content/bio/b4-2.js：B4-2 基因轉殖與生物技術（課綱 BMc-Vc-1）
import { panel, choice, toggle, readout, meter, eq, plotStep, Anim } from '../kit.js';
import { cutSites, fragments } from '../../sim/bio.js';

// 常見的三種限制酶與它們的辨識序列（^ 是切開的位置），這些是真實的序列。
export const ENZYMES = {
  EcoRI: { site: 'GAATTC', cut: 1, show: 'G^AATTC' },
  BamHI: { site: 'GGATCC', cut: 1, show: 'G^GATCC' },
  HindIII: { site: 'AAGCTT', cut: 1, show: 'A^AGCTT' },
};
// 示範用的環狀「質體」序列（自己設計的，只有 78 個鹼基對；真實的質體有數千個）
export const PLASMID = 'ATGCGTACCTAG' + 'GAATTC' + 'TTAGCCATGCAAGT' + 'GGATCC' + 'ACGTTGCAATCG' + 'AAGCTT' + 'CCGATAGCTTGA' + 'GGATCC' + 'TGCA';

/** 用一種或多種限制酶切環狀質體，回傳切位與片段長度。 */
export function digest(names, circular = true) {
  const cuts = [...new Set(names.flatMap((n) => cutSites(PLASMID, ENZYMES[n].site, ENZYMES[n].cut)))].sort((a, b) => a - b);
  return { cuts, frags: fragments(PLASMID.length, cuts, circular) };
}

class PlasmidView extends Anim {
  constructor(parent) { super(parent, { height: 260, label: '質體與限制酶切位', still: true }); this.use = ['EcoRI']; this.circular = true; }
  render(ctx, W, H) {
    const c = this.c, L = PLASMID.length, { cuts } = digest(this.use, this.circular), cx = W / 2, cy = H / 2 + 4, R = Math.min(90, H * 0.34);
    const colOf = { EcoRI: '#d0473d', BamHI: '#3d6fd0', HindIII: '#3aa35a' };
    if (this.circular) {
      ctx.strokeStyle = c.text2; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
      for (const n of Object.keys(ENZYMES)) for (const pos of cutSites(PLASMID, ENZYMES[n].site, ENZYMES[n].cut)) {
        const a = (pos / L) * Math.PI * 2 - Math.PI / 2, on = this.use.includes(n);
        ctx.strokeStyle = on ? colOf[n] : c.muted; ctx.lineWidth = on ? 4 : 1.5; ctx.beginPath(); ctx.moveTo(cx + (R - 14) * Math.cos(a), cy + (R - 14) * Math.sin(a)); ctx.lineTo(cx + (R + 14) * Math.cos(a), cy + (R + 14) * Math.sin(a)); ctx.stroke();
        this.text(`${n}（${pos}）`, cx + (R + 22) * Math.cos(a), cy + (R + 22) * Math.sin(a) + 4, { size: 11, align: Math.cos(a) >= 0 ? 'left' : 'right', color: on ? colOf[n] : c.muted, bg: true });
      }
      this.text(`${L} bp 的環狀質體`, cx, cy + 4, { size: 12, align: 'center', color: c.text });
    } else {
      const x0 = 30, x1 = W - 30, y = cy;
      ctx.strokeStyle = c.text2; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
      for (const pos of cuts) { const x = x0 + (pos / L) * (x1 - x0); ctx.strokeStyle = c.bad; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x, y + 18); ctx.stroke(); this.text(String(pos), x, y - 24, { size: 11, align: 'center' }); }
      this.text(`把同樣的序列當成一段 ${L} bp 的線狀 DNA`, W / 2, y + 44, { size: 12, align: 'center', color: c.text });
    }
  }
}

export default {
  id: 'B4-2',
  title: '基因轉殖與生物技術',
  minutes: 10,
  codes: ['BMc-Vc-1'],
  summary: '用限制酶剪、DNA 連接酶接，把一種生物的基因放進另一種生物：細菌製造胰島素、抗蟲作物',
  bridge: {
    known: 'B4-1：DNA 與中心法則（所有生物共用同一套密碼子）；國中：生物技術',
    added: '限制酶與黏性末端；重組質體與基因轉殖的步驟；基因轉殖的應用與爭議',
  },
  steps: [
    {
      title: '限制酶：在特定序列剪開 DNA',
      html: `
        <p><b>限制酶</b>只認得特定的短序列，在固定位置剪開。例如 <b>EcoRI</b> 認得 GAATTC，在 G 和 A 之間剪：</p>
        <div class="formula">5'-G^AATTC-3'　→　兩端各留下一段單股的 AATT（黏性末端）</div>
        <p>用<b>同一種</b>限制酶切開質體和目標基因，兩者的黏性末端可以互補配對，再用 <b>DNA 連接酶</b>接起來，就成了<b>重組 DNA</b>。</p>
        <p>環狀 DNA 切 n 刀得到 n 段；線狀 DNA 切 n 刀得到 n + 1 段。</p>
        <p class="note">質體序列是自己設計的 78 bp 示範序列；三種限制酶的辨識序列是真實的。</p>`,
      try: '只用 BamHI：環狀質體被切成幾段？各多長？再加上 EcoRI 和 HindIII，數一數片段。換成線狀 DNA，段數多一段。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const v = new PlasmidView(visual);
        const out = readout(controls);
        const on = { EcoRI: true, BamHI: false, HindIII: false };
        const show = () => { v.use = Object.keys(on).filter((k) => on[k]); const d = digest(v.use, v.circular); out.set(meter('片段', d.cuts.length ? `${d.frags.length} 段：${d.frags.join('、')} bp` : '沒有切到（完整的 DNA）') + eq(v.use.map((n) => `${n} ${ENZYMES[n].show}`).join('；') || '沒有選限制酶') + eq(`總長 ${d.frags.reduce((a, b) => a + b, 0)} bp（片段加起來等於原長）`)); v.refresh(); };
        for (const n of Object.keys(ENZYMES)) toggle(controls, { label: `${n}（${ENZYMES[n].show}）`, value: on[n], onChange: (x) => { on[n] = x; show(); } });
        choice(controls, { label: 'DNA 形狀', value: 'c', options: [{ value: 'c', text: '環狀（質體）' }, { value: 'l', text: '線狀' }], onChange: (x) => { v.circular = x === 'c'; show(); } });
        show();
        return () => v.destroy();
      },
    },
    {
      title: '讓細菌替我們製造胰島素',
      html: `
        <p><b>基因轉殖</b>的步驟：</p>
        <div class="formula">取出目標基因 → 限制酶切開質體與基因 → 連接酶接成重組質體 → 送入細菌 → 篩選 → 大量培養、表現</div>
        <p>因為所有生物都用<b>同一套遺傳密碼</b>，細菌能照著人類的胰島素基因做出胰島素。重組的人類胰島素在 1980 年代上市，取代了從動物胰臟萃取的胰島素。</p>
        <p>其他應用（BMc-Vc-1）：抗蟲作物（放入蘇力菌的殺蟲蛋白基因）、黃金米（含 β-胡蘿蔔素）、基因轉殖螢光魚（臺灣也曾培育）、疫苗與檢驗試劑。</p>
        <p><b>爭議</b>：基因可能流入野生族群、生態影響；食品安全與過敏；臺灣規定基因改造食品要<b>標示</b>，讓消費者選擇。</p>
        <p class="note">細菌數假設在理想條件下每 20 分鐘分裂一次（大腸桿菌的常見值），實際會因養分耗盡而停止成長。</p>`,
      try: '從 1 個帶重組質體的細菌開始：8 小時後理論上有多少個？為什麼細菌是很好的「工廠」？',
      build: plotStep({
        x: { min: 0, max: 12, label: '培養時間（小時）' },
        y: { min: 1, max: 1e12, log: true, label: '細菌數（個）' },
        params: [
          { key: 't', label: '培養時間', min: 0, max: 12, step: 0.5, value: 8, format: (v) => `${v} 小時` },
          { key: 'g', label: '分裂一次需要', min: 20, max: 60, step: 5, value: 20, format: (v) => `${v} 分鐘` },
        ],
        draw(g, p) { g.curve((t) => 2 ** ((t * 60) / p.g), { n: 300 }); g.point(p.t, 2 ** ((p.t * 60) / p.g), { label: (2 ** ((p.t * 60) / p.g)).toExponential(1).replace('e+', '×10^') }); },
        readout: (p) => { const n = (p.t * 60) / p.g; return meter('細菌數', (2 ** n).toExponential(2).replace('e+', ' × 10^')) + eq(`分裂了 ${n.toFixed(0)} 代：2^${n.toFixed(0)}`); },
      }),
    },
  ],
  keyPoints: [
    '限制酶辨認特定序列並切開 DNA，常留下黏性末端；DNA 連接酶把 DNA 片段接起來。',
    '用同一種限制酶切質體與目標基因，黏性末端互補，可接成重組質體。',
    '基因轉殖步驟：取基因 → 切 → 接 → 送入宿主 → 篩選 → 培養表現。',
    '所有生物共用遺傳密碼，所以細菌能表現人類的基因（如胰島素）。',
    '應用：胰島素、抗蟲作物、黃金米、螢光魚；爭議：生態、食安、標示。',
  ],
  exam: {
    tests: [
      '基因轉殖的步驟與所用的酵素（限制酶、連接酶）。',
      '限制酶切位與片段數、片段長度的推算（環狀與線狀）。',
      '基因轉殖的應用與倫理、生態爭議。',
    ],
    traps: [
      '限制酶「切」、連接酶「接」，不要弄反。',
      '環狀 DNA 切 n 刀得 n 段；線狀切 n 刀得 n + 1 段。',
      '細菌能表現人類基因，是因為遺傳密碼通用，不是因為細菌有人類的基因。',
    ],
    scope: 'BMc-Vc-1：基因轉殖技術的應用。質體為示範序列；細菌成長假設理想條件。',
  },
  quiz: [
    { type: 'number', q: '一個環狀質體上有 3 個 EcoRI 切位，用 EcoRI 完全切割後得到幾段 DNA？', answer: 3, unit: '段', explain: '環狀 DNA：切 n 刀得 n 段。' },
    { type: 'choice', q: '把切開的 DNA 片段接在一起的酵素是？', options: ['DNA 連接酶', '限制酶', 'RNA 聚合酶', '澱粉酶'], answer: 0, explain: '連接酶把 DNA 骨架接起來。' },
    { type: 'number', q: '細菌每 20 分鐘分裂一次，從 1 個開始，2 小時後理論上有幾個？', answer: 2 ** 6, unit: '個', explain: '2 小時 = 6 代 → 2⁶ = 64。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '切質體',
        stem: '<p>某環狀質體全長 5000 bp，上面有一個 EcoRI 切位（位置 1000）和兩個 BamHI 切位（位置 2000 與 4500）。</p>',
        items: [
          { type: 'number', q: '只用 BamHI 完全切割，最長的片段有多少 bp？', answer: Math.max(...fragments(5000, [2000, 4500], true)), unit: 'bp', explain: '兩段：2500（2000→4500）與 2500（4500→5000→2000）。都是 2500。' },
          { type: 'number', q: '同時用 EcoRI 和 BamHI 完全切割，會得到幾段？', answer: fragments(5000, [1000, 2000, 4500], true).length, unit: '段', explain: '環狀、3 個切位 → 3 段（1000、2500、1500）。' },
          { type: 'single', q: '承上，最短的片段長度為何？', options: ['500 bp', '2500 bp', '1500 bp', '2000 bp', '1000 bp'], answer: 4, explain: '片段：1000→2000 是 1000、2000→4500 是 2500、4500→1000 是 1500。' },
        ],
      },
      {
        type: 'multi', q: '關於基因轉殖，下列敘述哪些正確？',
        options: ['限制酶可在特定的鹼基序列切開 DNA', 'DNA 連接酶可接合 DNA 片段', '細菌能以人類胰島素基因合成胰島素', '基因轉殖只能在同種生物之間進行', '基因轉殖作物沒有任何爭議'],
        answer: [0, 1, 2], explain: '可跨物種（D 錯）；仍有生態與食安爭議（E 錯）。',
      },
      {
        type: 'single', q: '細菌能利用人類的基因製造人類的蛋白質，主要原因是？',
        options: ['細菌和人類的 DNA 完全相同', '遺傳密碼在生物之間通用', '細菌本來就有胰島素基因', '人類的蛋白質會自己複製', '質體可以直接變成蛋白質'], answer: 1,
        explain: '同樣的密碼子對應同樣的胺基酸。',
      },
      {
        type: 'single', q: '抗蟲玉米中轉入的基因，最初來自何者？',
        options: ['人類', '病毒', '果蠅', '水母', '蘇力菌（一種細菌）'], answer: 4,
        explain: '蘇力菌的殺蟲蛋白基因。',
      },
    ],
  },
};
