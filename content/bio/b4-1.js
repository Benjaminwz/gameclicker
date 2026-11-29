// content/bio/b4-1.js：B4-1 遺傳物質與中心法則（課綱 BGa-Vc-5、BGa-Vc-6）
import { panel, slider, choice, readout, meter, eq, liveText, Anim } from '../kit.js';
import { transcribe, translate, AA_NAME } from '../../sim/bio.js';

// 示範用的基因（自己設計的短序列，不是真實的基因）：
// mRNA：AUG GCU UGG AAA CAC UUC GGU UAA → Met-Ala-Trp-Lys-His-Phe-Gly-終止
export const TEMPLATE = 'TACCGAACCTTTGTGAAGCCAATT'; // DNA 模板股（依 3'→5' 方向寫）

/** 把模板股第 i 個鹼基換成 b，回傳突變的種類。 */
export function mutate(i, b) {
  const t = TEMPLATE.slice(0, i) + b + TEMPLATE.slice(i + 1);
  const before = translate(transcribe(TEMPLATE)), after = translate(transcribe(t));
  let kind;
  if (t === TEMPLATE) kind = '沒有改變';
  else if (after.start !== before.start) kind = '起始密碼被破壞：無法正常轉譯';
  else {
    const k = Math.floor((i - before.start) / 3), a0 = before.aa[k], a1 = after.aa[k];
    kind = a0 === a1 ? '沉默突變：密碼子變了，胺基酸沒變' : a1 === '*' ? '無意義突變：提早出現終止密碼，蛋白質變短' : a0 === '*' ? '終止密碼被破壞：蛋白質變長' : `錯義突變：${AA_NAME[a0][1]} → ${AA_NAME[a1][1]}`;
  }
  return { t, mrna: transcribe(t), before, after, kind };
}

class Dogma extends Anim {
  constructor(parent) { super(parent, { height: 230, label: 'DNA 轉錄成 mRNA、再轉譯成胺基酸', still: true }); this.i = 7; this.b = 'T'; }
  render(ctx, W, H) {
    const c = this.c, r = mutate(this.i, this.b), n = TEMPLATE.length, cw = Math.min(26, (W - 40) / n), x0 = (W - cw * n) / 2;
    const col = { A: '#3aa35a', T: '#d0473d', U: '#d0473d', C: '#3d6fd0', G: '#e0a040' };
    const row = (s, y, label, hi) => {
      this.text(label, x0 - 6, y + 4, { size: 11, align: 'right' });
      [...s].forEach((ch, k) => { ctx.fillStyle = col[ch]; ctx.globalAlpha = k === hi ? 1 : 0.7; ctx.fillRect(x0 + k * cw + 1, y - 10, cw - 2, 18); ctx.globalAlpha = 1; this.text(ch, x0 + k * cw + cw / 2, y + 4, { size: 11, align: 'center', color: '#fff', weight: 700 }); if (k === hi) { ctx.strokeStyle = c.text; ctx.lineWidth = 2; ctx.strokeRect(x0 + k * cw, y - 11, cw, 20); } });
    };
    this.text('DNA 模板股', 12, 18, { size: 11, color: c.text2 });
    row(r.t, 40, "3'", this.i);
    this.text('↓ 轉錄（在細胞核）', W / 2, 70, { size: 11, align: 'center', color: c.wave });
    row(r.mrna, 90, "5'", this.i);
    this.text('↓ 轉譯（在核糖體，三個鹼基一組）', W / 2, 122, { size: 11, align: 'center', color: c.wave });
    r.after.aa.forEach((a, k) => {
      const x = x0 + (r.after.start + k * 3) * cw, w = 3 * cw - 3;
      ctx.fillStyle = a === '*' ? c.muted : '#a07ad0'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x + 1, 140, w, 26, 8); else ctx.rect(x + 1, 140, w, 26); ctx.fill();
      this.text(AA_NAME[a][0], x + 1 + w / 2, 158, { size: 11, align: 'center', color: '#fff', weight: 700 });
    });
    this.text(r.kind, W / 2, H - 16, { size: 13, align: 'center', weight: 700, color: r.kind.startsWith('沉默') || r.kind === '沒有改變' ? c.good : c.bad });
  }
}

// 赫希–蔡斯實驗：放射性在哪裡？
class Phage extends Anim {
  constructor(parent) { super(parent, { height: 230, label: '赫希與蔡斯的噬菌體實驗', still: true }); this.label = 'P'; this.step = 0; }
  render(ctx, W, H) {
    const c = this.c, glowDNA = this.label === 'P', glowCoat = this.label === 'S';
    const hot = (on) => (on ? '#ff5a3c' : c.muted);
    if (this.step < 2) {
      // 噬菌體附著在細菌上；step 1：DNA 已注入
      ctx.fillStyle = 'rgba(160, 200, 120, 0.4)'; ctx.beginPath(); ctx.ellipse(W / 2, H / 2 + 30, 130, 50, 0, 0, 7); ctx.fill();
      this.text('大腸桿菌', W / 2, H / 2 + 92, { size: 11, align: 'center' });
      for (let k = 0; k < 3; k++) {
        const x = W / 2 - 70 + k * 70, y = H / 2 - 40;
        ctx.strokeStyle = hot(glowCoat); ctx.lineWidth = 3; ctx.beginPath(); for (let a = 0; a < 6; a++) ctx.lineTo(x + 16 * Math.cos(a * Math.PI / 3), y - 20 + 16 * Math.sin(a * Math.PI / 3)); ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 22); ctx.stroke();
        if (this.step === 0) { ctx.strokeStyle = hot(glowDNA); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - 20, 7, 0, 7); ctx.stroke(); }
        else { ctx.strokeStyle = hot(glowDNA); ctx.lineWidth = 2; ctx.beginPath(); for (let t = 0; t < 6; t += 0.2) ctx.lineTo(x + 10 * Math.sin(t * 2), y + 40 + t * 4); ctx.stroke(); }
      }
      this.text(this.step === 0 ? '① 帶標記的噬菌體感染細菌' : '② 噬菌體把 DNA 注入細菌（外殼留在外面）', W / 2, 18, { size: 13, align: 'center', weight: 700, color: c.text });
    } else {
      // 攪拌、離心：試管
      const x = W / 2, top = 40, bot = H - 30;
      ctx.strokeStyle = c.text2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 40, top); ctx.lineTo(x - 40, bot - 20); ctx.quadraticCurveTo(x, bot + 14, x + 40, bot - 20); ctx.lineTo(x + 40, top); ctx.stroke();
      ctx.fillStyle = glowCoat ? 'rgba(255, 90, 60, 0.35)' : 'rgba(120, 170, 230, 0.2)'; ctx.fillRect(x - 38, top + 20, 76, bot - top - 50);
      ctx.fillStyle = glowDNA ? 'rgba(255, 90, 60, 0.8)' : 'rgba(160, 200, 120, 0.8)'; ctx.beginPath(); ctx.ellipse(x, bot - 14, 30, 10, 0, 0, 7); ctx.fill();
      this.text('上清液：噬菌體外殼', x + 50, top + 60, { size: 12, color: c.text });
      this.text('沉澱：細菌（含注入的 DNA）', x + 50, bot - 10, { size: 12, color: c.text });
      this.text('③ 攪拌把外殼打下來，離心後分層', W / 2, 18, { size: 13, align: 'center', weight: 700, color: c.text });
    }
  }
}

export default {
  id: 'B4-1',
  title: '遺傳物質與中心法則',
  minutes: 12,
  codes: ['BGa-Vc-5', 'BGa-Vc-6'],
  summary: '實驗證明遺傳物質是 DNA；DNA 的鹼基序列經轉錄成 mRNA、再轉譯成蛋白質（中心法則）',
  bridge: {
    known: 'B3：基因位於染色體上；C6-2：核酸由核苷酸組成；國中：DNA、基因、突變',
    added: '證明 DNA 是遺傳物質的實驗（格里夫茲、艾佛瑞、赫希與蔡斯）；DNA 雙股螺旋與鹼基配對；轉錄、轉譯與密碼子；點突變的影響',
  },
  steps: [
    {
      title: '遺傳物質是 DNA，不是蛋白質',
      html: `
        <p>染色體由 DNA 和蛋白質組成，哪一個才是遺傳物質（BGa-Vc-5）？</p>
        <ul>
          <li>1928 <b>格里夫茲</b>：加熱殺死的致病型肺炎雙球菌，能使活的無害型「轉形」成致病型 → 有某種「轉形物質」。</li>
          <li>1944 <b>艾佛瑞</b>等人：分別破壞蛋白質、RNA、DNA，只有破壞 DNA 時轉形不再發生 → 轉形物質是 DNA。</li>
          <li>1952 <b>赫希與蔡斯</b>：噬菌體（只有蛋白質外殼＋DNA）。用 ³⁵S 標記蛋白質（含硫）、³²P 標記 DNA（含磷），看誰進入細菌。</li>
        </ul>
        <p>DNA 的結構（1953 華生與克里克）：兩股以鹼基配對形成<b>雙股螺旋</b>，A 配 T、C 配 G（所以 A = T、C = G 的含量相等）。有些病毒的遺傳物質是 RNA。</p>`,
      try: '先選 ³²P，一步一步做：放射性最後在沉澱（細菌）裡。再換 ³⁵S：放射性留在上清液（外殼）。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const ph = new Phage(visual);
        const out = readout(controls);
        const show = () => { const P = ph.label === 'P'; out.set(meter('放射性主要出現在', ph.step < 2 ? '（還沒分離）' : P ? '沉澱（細菌內）' : '上清液（外殼）') + eq(P ? '³²P 標記 DNA：DNA 進入細菌' : '³⁵S 標記蛋白質：蛋白質沒有進入細菌') + eq(ph.step === 2 ? '進入細菌、指揮製造新噬菌體的是 DNA → DNA 是遺傳物質' : '')); ph.refresh(); };
        choice(controls, { label: '標記', value: 'P', options: [{ value: 'P', text: '³²P（DNA）' }, { value: 'S', text: '³⁵S（蛋白質）' }], onChange: (v) => { ph.label = v; show(); } });
        slider(controls, { label: '步驟', min: 0, max: 2, step: 1, value: 0, format: (v) => ['感染', '注入', '攪拌離心'][v], onInput: (v) => { ph.step = v; show(); } });
        show();
        return () => ph.destroy();
      },
    },
    {
      title: '中心法則：DNA → RNA → 蛋白質',
      html: `
        <div class="formula">DNA ──轉錄──→ mRNA ──轉譯──→ 蛋白質（BGa-Vc-6）</div>
        <ul>
          <li><b>轉錄</b>（真核細胞在細胞核）：以 DNA 的一股為模板，依鹼基配對合成 mRNA（A→U、T→A、C→G、G→C；RNA 用 U 代替 T）。</li>
          <li><b>轉譯</b>（在核糖體）：mRNA 上每三個鹼基是一個<b>密碼子</b>，對應一種胺基酸；AUG 是起始密碼（甲硫胺酸），UAA、UAG、UGA 是終止密碼。</li>
          <li><b>突變</b>：DNA 的鹼基改變，可能改變胺基酸（錯義）、不改變（沉默，因為多個密碼子對應同一胺基酸）、或提早終止（無意義）。</li>
        </ul>
        <p class="note">序列是自己設計的示範用短基因；密碼子對照用標準遺傳密碼表。</p>`,
      try: '把第 6 個鹼基（第 2 個密碼子的最後一個）換掉：常常是沉默突變。再試著改第 7～9 個（色胺酸 UGG），找出能讓蛋白質提早終止的那一種。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const d = new Dogma(visual);
        const out = readout(controls), set = liveText(out);
        let base = 'T';
        const show = () => { d.b = base; const r = mutate(d.i, base); set(meter('蛋白質', r.after.aa.map((a) => AA_NAME[a][0]).join('－')) + eq(`mRNA：${r.after.codons.join(' ')}`) + eq(r.kind)); d.refresh(); };
        slider(controls, { label: '改第幾個鹼基', min: 1, max: TEMPLATE.length, step: 1, value: 8, format: (v) => `第 ${v} 個（原本 ${TEMPLATE[v - 1]}）`, onInput: (v) => { d.i = v - 1; show(); } });
        choice(controls, { label: '換成', value: 'T', options: ['A', 'T', 'C', 'G'].map((b) => ({ value: b, text: b })), onChange: (v) => { base = v; show(); } });
        show();
        return () => d.destroy();
      },
    },
  ],
  keyPoints: [
    '格里夫茲發現轉形；艾佛瑞證明轉形物質是 DNA；赫希與蔡斯用 ³²P、³⁵S 證明進入細菌的是 DNA。',
    'DNA 為雙股螺旋，A 配 T、C 配 G（A = T、C = G）。',
    '中心法則：DNA 轉錄成 mRNA（細胞核），mRNA 在核糖體轉譯成蛋白質。',
    '三個鹼基為一個密碼子；AUG 起始，UAA、UAG、UGA 終止。',
    '點突變可能是沉默、錯義或無意義突變。',
  ],
  exam: {
    tests: [
      '證明 DNA 為遺傳物質的實驗設計與推論（標記的元素、結果的解讀）。',
      '鹼基配對與含量計算（A = T、C = G）。',
      '轉錄、轉譯的場所與方向；由 DNA 序列推 mRNA 與胺基酸。',
    ],
    traps: [
      '³⁵S 標記的是蛋白質（DNA 不含硫），³²P 標記的是 DNA。',
      'RNA 中沒有 T，以 U 取代。',
      'mRNA 與 DNA「模板股」互補，與另一股（編碼股）只差 T 換成 U。',
      '突變不一定改變蛋白質（沉默突變）。',
    ],
    scope: 'BGa-Vc-5、BGa-Vc-6。不要求背密碼子表（題目會附）；示範序列為自行設計。',
  },
  quiz: [
    { type: 'number', q: '某雙股 DNA 中，腺嘌呤（A）占所有鹼基的 30%。胞嘧啶（C）占多少百分比？', answer: (100 - 2 * 30) / 2, unit: '%', explain: 'A = T = 30%，C + G = 40%，C = G = 20%。' },
    { type: 'choice', q: 'DNA 模板股的序列為 TAC，轉錄出的 mRNA 為？', options: ['AUG', 'ATG', 'UAC', 'TAC'], answer: 0, explain: 'T→A、A→U、C→G。' },
    { type: 'choice', q: '赫希與蔡斯的實驗中，以 ³²P 標記的噬菌體感染細菌，離心後放射性主要在？', options: ['沉澱的細菌中', '上清液的外殼中', '平均分布', '全部消失'], answer: 0, explain: 'DNA 進入細菌。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '轉錄與轉譯',
        stem: '<p>某段 DNA 模板股的序列（依序讀取）為：TAC AAA CCG ATT。附密碼子：AUG 甲硫胺酸、UUU 苯丙胺酸、GGC 甘胺酸、UAA 終止。</p>',
        items: [
          { type: 'single', q: '轉錄出的 mRNA 序列為？', options: ['ATG TTT GGC TAA', 'TAC AAA CCG ATT', 'UAC AAA CCG AUU', 'GCA UUU AAC CGG', 'AUG UUU GGC UAA'], answer: 4, explain: '與模板股互補，T 換成 U 的位置是 A→U。' },
          { type: 'number', q: '這段 mRNA 轉譯出的胜肽含有幾個胺基酸？', answer: translate(transcribe('TACAAACCGATT')).aa.filter((a) => a !== '*').length, unit: '個', explain: 'AUG、UUU、GGC 三個，UAA 是終止。' },
          {
            type: 'multi', q: '下列敘述哪些正確？',
            options: ['轉錄主要在細胞核中進行', '轉譯在核糖體上進行', '終止密碼不對應任何胺基酸', 'mRNA 中含有胸腺嘧啶（T）', '每兩個鹼基決定一個胺基酸'],
            answer: [0, 1, 2], explain: 'RNA 用 U 不用 T（D 錯）；三個鹼基一個密碼子（E 錯）。',
          },
        ],
      },
      {
        type: 'multi', q: '關於證明 DNA 是遺傳物質的實驗，下列敘述哪些正確？',
        options: ['格里夫茲發現死的致病菌能使活的無害菌轉形', '艾佛瑞發現破壞 DNA 後轉形不再發生', '赫希與蔡斯以 ³⁵S 標記噬菌體的蛋白質外殼', '赫希與蔡斯以 ³²P 標記噬菌體的蛋白質', '這些實驗證明蛋白質是遺傳物質'],
        answer: [0, 1, 2], explain: '³²P 標記 DNA（D 錯）；結論是 DNA（E 錯）。',
      },
      {
        type: 'number', q: '某雙股 DNA 共有 1000 個鹼基對，其中鳥嘌呤（G）有 300 個。腺嘌呤（A）有幾個？',
        answer: (2 * 1000 - 2 * 300) / 2, unit: '個', explain: '共 2000 個鹼基；G = C = 300，A + T = 1400，A = 700。',
      },
      {
        type: 'single', q: '某基因的一個鹼基發生取代，但合成的蛋白質完全相同。最可能的原因是？',
        options: ['突變發生在 RNA 而不是 DNA', '突變使轉錄停止', '細胞會自動修復所有突變', '新密碼子與原密碼子對應同一種胺基酸', '蛋白質不是由 DNA 決定'], answer: 3,
        explain: '遺傳密碼有重複性：多個密碼子對應同一胺基酸（沉默突變）。',
      },
    ],
  },
};
