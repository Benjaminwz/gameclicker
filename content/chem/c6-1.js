// content/chem/c6-1.js：C6-1 混合物的分離與純化（課綱 CCa-Vc-1）
import { panel, slider, choice, readout, meter, eq, plotStep, liveText, Anim } from '../kit.js';

// ── 蒸餾的小模擬 ──
// 兩種互溶液體 A（沸點低）、B（沸點高），當成「理想溶液」：
//   蒸氣壓用克勞修斯–克拉佩龍式 P(T) = exp(−ΔH/R·(1/T − 1/Tb)) atm，ΔH 用楚頓規則 ≈ 88 J/(mol·K) × Tb 估計；
//   沸騰溫度：x·P_A(T) + (1−x)·P_B(T) = 1 atm（拉午耳定律）；蒸氣中 A 的比例 y = x·P_A(T)。
//   一邊蒸、一邊把蒸氣收走（瑞立方程式）：d(Lx) = y·dL。
// 真實的液體（例如酒精和水）不是理想溶液，酒精最多只能蒸到約 95%；這裡只拿來比較「沸點差」與「分餾」的效果。
const R = 8.314;
const vp = (T, Tb) => Math.exp(-((88 * Tb) / R) * (1 / T - 1 / Tb));
export function boilT(x, TbA, TbB) {
  let lo = Math.min(TbA, TbB) - 1, hi = Math.max(TbA, TbB) + 1;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (x * vp(m, TbA) + (1 - x) * vp(m, TbB) > 1) hi = m; else lo = m; }
  return (lo + hi) / 2;
}
/**
 * 蒸餾：回傳 [{ f: 已蒸出的比例, T: 溫度計讀數（°C）, y: 此刻餾出液中 A 的比例 }]。
 * N = 「汽化—冷凝」重複幾次（理論板數）：1 是簡單蒸餾；分餾管讓蒸氣在管內反覆冷凝、再汽化，N 就變大。
 * （把每一板當成剛好達到平衡、且蒸得很慢的理想情況；真實的分餾管效果會差一些。）
 */
export function distill(bpA, bpB, N = 1, x0 = 0.5) {
  const TbA = bpA + 273.15, TbB = bpB + 273.15, out = [];
  let L = 1, x = x0;
  while (L > 0.02) {
    let xs = x, T = 0;
    for (let k = 0; k < N; k++) { T = boilT(xs, TbA, TbB); xs = Math.min(1, xs * vp(T, TbA)); } // 每一板：液體 → 平衡的蒸氣
    out.push({ f: 1 - L, T: T - 273.15, y: xs });
    const dL = 0.004; x = Math.max(0, (L * x - xs * dL) / (L - dL)); L -= dL; // 瑞立：收走 dL 的蒸氣
  }
  return out;
}
/** 取最接近「已蒸出 f」的那一點。 */
export const at = (d, f) => d.reduce((a, q) => (Math.abs(q.f - f) < Math.abs(a.f - f) ? q : a));

// 色層分析：濾紙上的溶劑前緣隨時間上升（越來越慢，約與 √t 成正比），每種成分跑的距離 = Rf × 溶劑跑的距離。
// 下面三種墨水的成分和 Rf 是「示範用的假設值」，真實的 Rf 會隨溶劑、濾紙而改變。
const INKS = {
  black: { name: '黑色墨水', parts: [['黃色', 0.82, '#e0b400'], ['紅色', 0.55, '#d8443a'], ['藍色', 0.28, '#3a6fd8']] },
  green: { name: '綠色墨水', parts: [['黃色', 0.82, '#e0b400'], ['藍色', 0.28, '#3a6fd8']] },
  red: { name: '紅色墨水', parts: [['紅色', 0.55, '#d8443a']] },
};

class Paper extends Anim {
  constructor(parent) { super(parent, { height: 300, label: '濾紙色層分析' }); this.ink = 'black'; }
  front() { return Math.min(1, Math.sqrt(this.t / 40)); } // 0 → 1（40 秒到頂）
  render(ctx, W, H) {
    const c = this.c, x0 = W / 2 - 60, w = 120, top = 30, base = H - 60, len = base - top, f = this.front();
    ctx.fillStyle = 'rgba(160, 200, 255, 0.25)'; ctx.fillRect(W / 2 - 110, base + 14, 220, 40); // 溶劑
    ctx.fillStyle = '#fbf8ef'; ctx.fillRect(x0, top - 10, w, len + 60);
    ctx.fillStyle = 'rgba(120, 170, 230, 0.18)'; ctx.fillRect(x0, base - f * len, w, f * len + 50); // 濕掉的部分
    ctx.strokeStyle = c.muted; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(x0 - 20, base); ctx.lineTo(x0 + w + 20, base); ctx.stroke();
    ctx.strokeStyle = c.wave; ctx.beginPath(); ctx.moveTo(x0 - 20, base - f * len); ctx.lineTo(x0 + w + 20, base - f * len); ctx.stroke(); ctx.setLineDash([]);
    this.text('起始線', x0 + w + 24, base + 4, { size: 11 });
    this.text('溶劑前緣', x0 + w + 24, base - f * len + 4, { size: 11, color: c.wave });
    for (const [name, rf, col] of INKS[this.ink].parts) {
      const y = base - rf * f * len;
      ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(W / 2, y, 14, 9 + 6 * f * rf, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      if (f > 0.15) this.text(`${name} Rf ${rf.toFixed(2)}`, x0 - 24, y + 4, { size: 11, align: 'right', color: c.text });
    }
    if (f >= 1) this.t = 40; // 到頂就停在那裡
  }
}

export default {
  id: 'C6-1',
  title: '混合物的分離與純化',
  minutes: 11,
  codes: ['CCa-Vc-1'],
  summary: '利用沸點、溶解度、吸附力的差異把混合物分開：蒸餾、萃取、色層分析、硬水軟化、海水純化',
  bridge: {
    known: '國中：純物質與混合物；過濾、蒸發、結晶；水的軟硬',
    added: '蒸餾的溫度變化與分餾；萃取選溶劑的條件；色層分析的 Rf 值；硬水軟化與海水淡化的方法',
  },
  steps: [
    {
      title: '蒸餾：靠沸點的差異',
      html: `
        <p>把混合液加熱，沸點低的成分比較容易變成蒸氣，冷凝後收集起來（餾出液）。溫度計放在<b>支管口</b>，量的是蒸氣的溫度。</p>
        <ul>
          <li>簡單蒸餾只有「汽化、冷凝」<b>一次</b>：蒸氣裡 A 比較多，但 B 也跟著出來，溫度一路慢慢上升。</li>
          <li><b>分餾</b>：在蒸餾瓶上加一支分餾管，蒸氣在管內反覆冷凝、再汽化，每多一次，A 就更濃一些。溫度會先穩定在 A 的沸點附近，A 蒸完才跳到 B 的沸點。</li>
          <li>兩種液體沸點<b>越接近</b>，越難分；溫度計讀數穩定也不代表餾出液是純物質。</li>
        </ul>
        <p class="note">曲線由「理想溶液＋邊蒸邊收走蒸氣」算出（拉午耳定律、瑞立方程式，每一次汽化都當成達到平衡），只用來比較；酒精與水不是理想溶液，蒸餾最多約得 95% 的酒精。</p>`,
      try: '先用簡單蒸餾（1 次）：一開始的餾出液 A 只占約 79%。把次數調到 5：溫度停在 56 °C 附近很久，前段幾乎是純的 A。再把 B 的沸點降到 70 °C，看分餾也變得吃力。',
      build: plotStep({
        x: { min: 0, max: 1, label: '已蒸出的比例' },
        y: { min: 40, max: 130, label: '溫度計讀數（°C）' },
        params: [
          { key: 'b', label: 'B 的沸點', min: 70, max: 130, step: 1, value: 100, format: (v) => `${v} °C` },
          { key: 'N', label: '汽化—冷凝次數', min: 1, max: 6, step: 1, value: 1, format: (v) => (v === 1 ? '1（簡單蒸餾）' : `${v}（分餾）`) },
          { key: 'f', label: '看第幾段', min: 0.05, max: 0.95, step: 0.01, value: 0.3, format: (v) => `蒸出 ${(v * 100).toFixed(0)}%` },
        ],
        draw(g, p) {
          const d = distill(56, p.b, p.N);
          g.polyline(d.map((r) => [r.f, r.T]));
          g.hline(56, { label: 'A 的沸點 56 °C' }); g.hline(p.b, { label: `B 的沸點 ${p.b} °C` });
          const r = at(d, p.f);
          g.point(r.f, r.T, { label: `${r.T.toFixed(0)} °C` });
        },
        readout: (p) => { const r = at(distill(56, p.b, p.N), p.f); return meter('此刻餾出液中 A 的比例', `${(r.y * 100).toFixed(0)}%`) + eq(`A、B 各半（莫耳比 1 : 1）；沸點差 ${p.b - 56} °C`); },
      }),
    },
    {
      title: '色層分析：跑得遠近不同',
      html: `
        <p>把墨水點在濾紙的起始線上，下端浸入溶劑。溶劑沿濾紙往上爬，帶著墨水的成分一起移動：</p>
        <ul>
          <li>對濾紙吸附力<b>弱</b>、在溶劑中溶解度<b>大</b>的成分跑得遠；反之跑得近。</li>
          <li>同一種物質在相同條件下，比值固定：</li>
        </ul>
        <div class="formula">Rf = 成分移動的距離 ÷ 溶劑移動的距離（0 &lt; Rf &lt; 1）</div>
        <p>所以色層分析可以<b>分離</b>，也可以<b>鑑定</b>（和已知物質的 Rf 比對）。</p>
        <p class="note">三種墨水的成分和 Rf 是示範用的假設值。</p>`,
      try: '按播放，看溶劑前緣往上爬：每個斑點和前緣的距離比例一直不變（那就是 Rf）。換成綠色墨水：它由哪兩種成分組成？',
      build(stage) {
        const { visual, controls } = panel(stage);
        const pa = new Paper(visual);
        const out = readout(controls), set = liveText(out);
        const show = () => { const f = pa.front(); set(meter('溶劑前緣（離起始線）', `${(f * 10).toFixed(1)} cm`) + INKS[pa.ink].parts.map(([n, rf]) => eq(`${n}：${(rf * f * 10).toFixed(1)} cm → Rf = ${rf.toFixed(2)}`)).join('')); };
        pa.update = () => show();
        choice(controls, { label: '樣品', value: 'black', options: Object.entries(INKS).map(([k, v]) => ({ value: k, text: v.name })), onChange: (v) => { pa.ink = v; pa.t = 0; show(); pa.refresh(); } });
        slider(controls, { label: '經過時間', min: 0, max: 40, step: 1, value: 0, format: (v) => `${v} s`, onInput: (v) => { pa.t = v; show(); pa.refresh(); } });
        pa.t = 10; show(); pa.playButton(controls);
        return () => pa.destroy();
      },
    },
    {
      title: '萃取、硬水軟化、海水純化',
      html: `
        <p><b>萃取</b>：加入另一種溶劑，把溶質「拉」過去。條件：① 和原溶劑<b>互不相溶</b>（會分層）② 溶質在新溶劑中的溶解度<b>大得多</b>。例：用正己烷從碘水中萃取碘（上層變紫色），用分液漏斗分開兩層。</p>
        <p>同樣多的萃取劑，<b>分成幾次</b>萃取比一次全部加入萃得更乾淨（右圖由分配平衡算出）。</p>
        <p><b>硬水</b>含較多 Ca²⁺、Mg²⁺，和肥皂生成沉澱（浮渣）、加熱會產生鍋垢。軟化：煮沸（使碳酸氫鈣分解成碳酸鈣沉澱）、加入碳酸鈉沉澱、<b>離子交換樹脂</b>（以 Na⁺ 或 H⁺ 交換 Ca²⁺、Mg²⁺）。</p>
        <p><b>海水純化</b>：蒸餾、<b>逆滲透</b>（加壓使水分子穿過半透膜，留下鹽類）。</p>`,
      try: '分配係數 K = 10、總共 30 mL 正己烷：一次加完，水裡剩約 25%；分三次各 10 mL，只剩約 13%。',
      build: plotStep({
        x: { min: 0.5, max: 6.5, label: '分成幾次萃取', ticks: [1, 2, 3, 4, 5, 6] },
        y: { min: 0, max: 100, label: '水中剩下的溶質（%）' },
        params: [
          { key: 'K', label: '分配係數 K', min: 1, max: 30, step: 1, value: 10, format: (v) => `${v}（在有機層濃度 ÷ 在水層濃度）` },
          { key: 'V', label: '萃取劑總量', min: 5, max: 60, step: 5, value: 30, format: (v) => `${v} mL（水 100 mL）` },
        ],
        draw(g, p) {
          for (let n = 1; n <= 6; n++) { const left = 100 * (100 / (100 + (p.K * p.V) / n)) ** n; g.fill(() => left, { from: n - 0.3, to: n + 0.3, alpha: 0.7, n: 2 }); g.label(`${left.toFixed(0)}%`, n - 0.25, left + 4); }
        },
        readout: (p) => meter('一次萃取後水中剩', `${(100 * (100 / (100 + p.K * p.V))).toFixed(1)}%`) + eq(`每次後剩下的比例 = 100 ÷ (100 + K × 每次的體積)；分 n 次就乘 n 次`),
      }),
    },
  ],
  keyPoints: [
    '蒸餾利用沸點差異；溫度計在支管口量蒸氣溫度；沸點接近要用分餾。',
    '萃取：萃取劑與原溶劑互不相溶，且溶質在萃取劑中溶解度大；同量萃取劑分多次較有效。',
    '色層分析：Rf = 成分移動距離 ÷ 溶劑移動距離，可用來分離與鑑定。',
    '硬水含 Ca²⁺、Mg²⁺；可用煮沸、加碳酸鈉、離子交換樹脂軟化。',
    '海水純化：蒸餾、逆滲透。',
  ],
  exam: {
    tests: [
      '依物質性質（沸點、溶解度、吸附）選擇合適的分離方法。',
      '色層分析 Rf 的計算與判讀（混合物由哪些成分組成）。',
      '萃取劑的選擇條件；蒸餾裝置的細節（溫度計位置、冷凝水方向）。',
    ],
    traps: [
      '萃取劑必須和原溶劑「不互溶」，乙醇和水互溶，不能用來萃取水中的碘。',
      'Rf 是比值，沒有單位；同一物質在不同溶劑中 Rf 不同。',
      '冷凝管的冷卻水由下方進、上方出。',
      '蒸餾時溫度計的球部在支管口，不是插進液體。',
    ],
    scope: 'CCa-Vc-1：蒸餾、萃取、色層分析、硬水軟化、海水純化。蒸餾與萃取的圖是理想化模型。',
  },
  quiz: [
    { type: 'number', q: '濾紙色層分析中，溶劑前緣離起始線 8.0 cm，某成分離起始線 2.0 cm。它的 Rf 是多少？', answer: 2.0 / 8.0, unit: '', explain: 'Rf = 2.0 ÷ 8.0 = 0.25。' },
    { type: 'choice', q: '要從碘水中把碘萃取出來，下列哪一種溶劑最合適？', options: ['正己烷', '乙醇', '純水', '食鹽水'], answer: 0, explain: '正己烷與水不互溶，碘在其中溶解度大；乙醇會和水互溶。' },
    { type: 'choice', q: '下列哪一種方法「不能」使硬水軟化？', options: ['加入食鹽', '煮沸', '離子交換樹脂', '加入碳酸鈉'], answer: 0, explain: '食鹽不會除去 Ca²⁺、Mg²⁺。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '色層分析',
        stem: '<p>某生用濾紙色層分析檢驗一種綠色食用色素 X，並與已知色素甲、乙、丙比較。展開後溶劑前緣離起始線 10.0 cm；X 出現兩個斑點，分別在 3.0 cm 與 7.5 cm；甲在 7.5 cm，乙在 5.0 cm，丙在 3.0 cm。</p>',
        items: [
          { type: 'number', q: '乙的 Rf 值為多少？', answer: 5.0 / 10.0, unit: '', explain: '5.0 ÷ 10.0 = 0.50。' },
          { type: 'single', q: 'X 最可能由哪些色素組成？', options: ['甲與乙', '乙與丙', '甲與丙', '只有乙', '甲、乙、丙'], answer: 2, explain: 'X 的兩個斑點 Rf = 0.30、0.75，與丙（0.30）、甲（0.75）相同。' },
          {
            type: 'multi', q: '下列敘述哪些正確？',
            options: ['起始線應高於溶劑的液面', '甲對濾紙的吸附力比丙弱', '改用不同的溶劑，各色素的 Rf 可能改變', 'Rf 的單位是 cm', '展開時間越久，Rf 會越大'],
            answer: [0, 1, 2], explain: 'Rf 是比值沒有單位（D 錯）；時間久了兩個距離同比例變大，Rf 不變（E 錯）。',
          },
        ],
      },
      {
        type: 'multi', q: '關於分離方法的選擇，下列哪些正確？',
        options: ['分離酒精和水可用蒸餾', '從海水得到淡水可用逆滲透', '從碘水中取出碘可用正己烷萃取', '分離沸點很接近的兩種液體，簡單蒸餾就能分得很乾淨', '分離食鹽和水用過濾'],
        answer: [0, 1, 2], explain: '沸點接近要用分餾（D 錯）；食鹽溶於水，過濾分不開（E 錯）。',
      },
      {
        type: 'single', q: '蒸餾裝置中，溫度計球部應該放在哪裡？',
        options: ['蒸餾瓶的液面下', '蒸餾瓶底部', '蒸餾瓶的支管口', '冷凝管出口', '收集瓶中'], answer: 2,
        explain: '要量的是即將進入冷凝管的蒸氣溫度。',
      },
      {
        type: 'single', q: '關於離子交換樹脂軟化硬水，下列何者正確？',
        options: ['軟化後的水完全不含任何離子', '樹脂把水分子吸附起來', '樹脂把 Ca²⁺ 還原成鈣金屬', '樹脂會釋放出 Ca²⁺', '樹脂上的 Na⁺ 與水中的 Ca²⁺、Mg²⁺ 交換'], answer: 4,
        explain: '1 個 Ca²⁺ 換出 2 個 Na⁺；水中仍含 Na⁺。',
      },
    ],
  },
};
