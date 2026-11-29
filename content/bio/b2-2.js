// content/bio/b2-2.js：B2-2 減數分裂、受精與分化（課綱 BDa-Vc-8、BDa-Vc-9）
import { panel, slider, button, readout, meter, eq, liveText, Anim } from '../kit.js';
import { Division, MEIOSIS } from './division.js';

/** n 對同源染色體獨立分配：一個人能產生的配子組合數 2ⁿ；受精後的組合 2ⁿ × 2ⁿ（不算互換）。 */
export const gameteKinds = (n) => 2 ** n;

class Assort extends Anim {
  constructor(parent) { super(parent, { height: 220, label: '同源染色體隨機排列', still: true }); this.n = 3; this.flips = [0, 1, 0]; }
  shuffle() { this.flips = Array.from({ length: this.n }, () => (Math.random() < 0.5 ? 0 : 1)); this.refresh(); }
  render(ctx, W, H) {
    const c = this.c, n = this.n, gap = Math.min(30, (H - 60) / n), y0 = H / 2 - ((n - 1) * gap) / 2, cx = W / 2;
    ctx.strokeStyle = c.muted; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(cx, 20); ctx.lineTo(cx, H - 30); ctx.stroke(); ctx.setLineDash([]);
    this.text('中期 I 的赤道板', cx, 14, { size: 11, align: 'center' });
    let left = '';
    for (let i = 0; i < n; i++) {
      const y = y0 + i * gap, f = this.flips[i] ?? 0, cols = ['#d0473d', '#f0a39c'];
      ctx.lineCap = 'round'; ctx.lineWidth = 7;
      ctx.strokeStyle = cols[f]; ctx.beginPath(); ctx.moveTo(cx - 40, y); ctx.lineTo(cx - 10, y); ctx.stroke();
      ctx.strokeStyle = cols[1 - f]; ctx.beginPath(); ctx.moveTo(cx + 10, y); ctx.lineTo(cx + 40, y); ctx.stroke();
      left += f ? '父' : '母';
    }
    this.text('← 移向這一極', cx - 60, H - 12, { size: 11, align: 'right' });
    this.text(`這一極的配子：${[...left].join('')}`, 14, 40, { size: 12, color: c.text });
  }
}

export default {
  id: 'B2-2',
  title: '減數分裂、受精與分化',
  minutes: 11,
  codes: ['BDa-Vc-8', 'BDa-Vc-9'],
  summary: '減數分裂讓配子的染色體減半（2n → n），受精又恢復 2n；同源染色體的隨機分配與互換造成後代的多樣性',
  bridge: {
    known: 'B2-1：有絲分裂；國中：有性生殖、精子與卵',
    added: '減數分裂兩次分裂的染色體行為；聯會與互換；獨立分配造成 2ⁿ 種配子；受精卵經有絲分裂與分化形成不同細胞',
  },
  steps: [
    {
      title: '減數分裂：分兩次，數目減半',
      html: `
        <p>動物的生殖細胞要經過<b>減數分裂</b>才形成配子（BDa-Vc-8）：DNA 只複製<b>一次</b>，細胞卻分裂<b>兩次</b>。</p>
        <ul>
          <li><b>減數分裂 I</b>：同源染色體<b>配對（聯會）</b>，可能發生<b>互換</b>；之後同源染色體分離 → 染色體數 2n → n。</li>
          <li><b>減數分裂 II</b>：像有絲分裂，<b>姊妹染色分體</b>分離。</li>
          <li>結果：1 個細胞 → 4 個細胞，每個 n 條染色體。</li>
        </ul>
        <p>和有絲分裂的關鍵差別：有絲分裂<b>沒有</b>同源染色體配對，子細胞仍是 2n。</p>
        <p class="note">示意圖 2n = 4；長的那一對畫出一次互換（末端顏色交換）。</p>`,
      try: '停在「末期 I」：每個細胞剩幾條染色體？再看「末期 II」的 4 個細胞，哪幾個帶有互換過的染色體？',
      build(stage) {
        const { visual, controls } = panel(stage);
        const d = new Division(visual, 'meiosis');
        const out = readout(controls), set = liveText(out);
        const show = (s) => { const S = MEIOSIS[s]; set(meter(S.name, `每個細胞 ${S.chr} 條染色體${s < 4 ? '（2n）' : s === 6 ? '（暫時）' : '（n）'}`) + eq(S.note) + eq(`DNA 量 ${S.dna}（G1 = 1）；細胞數 ${S.cells}`)); };
        const sl = slider(controls, { label: '時期', min: 0, max: MEIOSIS.length - 1, step: 1, value: 0, format: (v) => MEIOSIS[v].name, onInput: (v) => { d.auto = false; d.pause(); d.stage = v; show(v); d.refresh(); } });
        d.onStage = (s) => { show(s); sl.set(s); };
        show(0); const b = d.playButton(controls); b.addEventListener('click', () => { d.auto = true; d.t = d.stage * 1.8; });
        return () => d.destroy();
      },
    },
    {
      title: '為什麼兄弟姊妹長得不一樣',
      html: `
        <p>中期 I 時，每一對同源染色體「哪一條朝哪一極」是<b>隨機</b>的，彼此獨立。有 n 對同源染色體，就有：</p>
        <div class="formula">配子的染色體組合 = 2ⁿ 種（人類 n = 23：約 840 萬種）</div>
        <p>再加上<b>互換</b>與<b>精卵隨機結合</b>，同一對父母的孩子幾乎不可能完全相同（同卵雙胞胎除外）。</p>
        <p><b>受精</b>：精子（n）＋卵（n）→ 受精卵（2n）。受精卵經<b>有絲分裂</b>變成很多細胞，再經<b>細胞分化</b>成為神經、肌肉、血球等不同細胞（BDa-Vc-9）。分化的細胞 DNA 都相同，差別在於<b>表現（使用）不同的基因</b>。</p>`,
      try: '按「重新排列」幾次，看這一極拿到的組合；把同源染色體的對數拉到 23，組合數有多少？',
      build(stage) {
        const { visual, controls } = panel(stage);
        const a = new Assort(visual);
        const out = readout(controls);
        const show = () => out.set(meter('配子的組合數', gameteKinds(a.n).toLocaleString('zh-TW')) + eq(`2^${a.n}；一對父母的受精卵組合 ≈ ${(gameteKinds(a.n) ** 2).toExponential(1).replace('e+', ' × 10^')} 種（不算互換）`));
        slider(controls, { label: '同源染色體對數', min: 1, max: 23, step: 1, value: 3, format: (v) => `${v} 對`, onInput: (v) => { a.n = v; a.shuffle(); show(); } });
        button(controls, '重新排列', () => a.shuffle());
        show();
        return () => a.destroy();
      },
    },
  ],
  keyPoints: [
    '減數分裂：DNA 複製一次、細胞分裂兩次，1 個細胞形成 4 個 n 的細胞。',
    '減數分裂 I：同源染色體聯會、可能互換，之後同源染色體分離（2n → n）。',
    '減數分裂 II：姊妹染色分體分離。',
    'n 對同源染色體獨立分配，配子有 2ⁿ 種組合；互換與隨機受精再增加多樣性。',
    '受精卵（2n）經有絲分裂與細胞分化形成不同類型的細胞；分化的細胞 DNA 相同、表現的基因不同。',
  ],
  exam: {
    tests: [
      '減數分裂與有絲分裂的比較（次數、同源染色體行為、子細胞數與套數）。',
      '各時期的染色體數、DNA 量；由圖判斷是哪一種分裂、哪一期。',
      '配子組合數的計算；細胞分化的意義。',
    ],
    traps: [
      '同源染色體分離在減數分裂 I；姊妹染色分體分離在減數分裂 II（和有絲分裂後期）。',
      '減數分裂 I 結束時染色體數已減半，但每條仍有兩條染色分體。',
      '分化的細胞 DNA 並沒有改變，只是表現的基因不同。',
      '植物的配子形成過程和動物不同，課綱這裡講的是動物。',
    ],
    scope: 'BDa-Vc-8、BDa-Vc-9。互換只畫一次示意；精子與卵形成過程的細節（極體）可略。',
  },
  quiz: [
    { type: 'number', q: '某動物 2n = 8。它的精子中有幾條染色體？', answer: 8 / 2, unit: '條', explain: '減數分裂後為 n = 4。' },
    { type: 'number', q: '某生物有 4 對同源染色體，不考慮互換，一個個體可產生幾種染色體組合不同的配子？', answer: 2 ** 4, unit: '種', explain: '2⁴ = 16。' },
    { type: 'choice', q: '同源染色體配對（聯會）發生在？', options: ['減數分裂 I 前期', '減數分裂 II 前期', '有絲分裂前期', '間期 S 期'], answer: 0, explain: '只有減數分裂 I 有聯會。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '比較有絲分裂與減數分裂，下列敘述哪些正確？',
        options: ['減數分裂的細胞分裂兩次', '有絲分裂的子細胞染色體數與母細胞相同', '減數分裂 I 時同源染色體分離', '有絲分裂中會發生同源染色體聯會', '減數分裂的 DNA 複製兩次'],
        answer: [0, 1, 2], explain: '聯會只在減數分裂（D 錯）；DNA 只複製一次（E 錯）。',
      },
      {
        type: 'group', title: '果蠅的配子',
        stem: '<p>果蠅的體細胞有 8 條染色體（2n = 8）。某雄果蠅的精原細胞進行減數分裂形成精子。（不考慮互換）</p>',
        items: [
          { type: 'number', q: '減數分裂 I 中期時，一個細胞內有多少條染色分體？', answer: 8 * 2, unit: '條', explain: '8 條染色體，每條 2 條染色分體 → 16。' },
          { type: 'number', q: '這隻雄果蠅最多能產生幾種染色體組合不同的精子？', answer: 2 ** 4, unit: '種', explain: '4 對同源染色體 → 2⁴ = 16。' },
          { type: 'single', q: '減數分裂 II 後期，一個細胞內有幾條染色體？', options: ['16 條', '4 條', '2 條', '12 條', '8 條'], answer: 4, explain: '減數分裂 I 後每個細胞 4 條，II 後期姊妹染色分體分離暫時變成 8 條。' },
        ],
      },
      {
        type: 'single', q: '人體的神經細胞與肌肉細胞形態、功能不同，主要原因是？',
        options: ['兩者所含的 DNA 不同', '兩者的染色體數目不同', '兩者表現（使用）的基因不同', '神經細胞經減數分裂形成', '肌肉細胞沒有細胞核'], answer: 2,
        explain: '來自同一個受精卵，DNA 相同；細胞分化使表現的基因不同。',
      },
      {
        type: 'single', q: '下列哪一項「不是」有性生殖的後代具有多樣性的原因？',
        options: ['減數分裂時同源染色體隨機分配', '同源染色體發生互換', '精子與卵隨機結合', '受精卵經有絲分裂產生相同的細胞', '父母雙方各提供一套染色體'], answer: 3,
        explain: '有絲分裂產生相同的細胞，不增加多樣性。',
      },
    ],
  },
};
