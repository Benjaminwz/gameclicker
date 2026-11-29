// content/bio/b2-1.js：B2-1 細胞週期與有絲分裂（課綱 BDa-Vc-5、BDa-Vc-6、BDa-Vc-7）
import { panel, slider, readout, meter, eq, plotStep, liveText } from '../kit.js';
import { CYCLE, CYCLE_HOURS, dnaAt, phaseAt } from '../../sim/bio.js';
import { Division, MITOSIS } from './division.js';

const PHASE_NAME = { G1: 'G1 期（生長）', S: 'S 期（DNA 複製）', G2: 'G2 期（準備分裂）', M: 'M 期（分裂）' };

export default {
  id: 'B2-1',
  title: '細胞週期與有絲分裂',
  minutes: 11,
  codes: ['BDa-Vc-5', 'BDa-Vc-6', 'BDa-Vc-7'],
  summary: '細胞大部分時間在間期生長、複製 DNA；有絲分裂把複製好的染色體平均分給兩個子細胞',
  bridge: {
    known: '國中：細胞分裂、染色體、生長與修補',
    added: '細胞週期的四個時期與 DNA 含量變化；有絲分裂各期的染色體行為；染色體與染色分體的數目；動植物細胞質分裂的差異',
  },
  steps: [
    {
      title: '細胞週期：間期很長，分裂很短',
      html: `
        <p>真核細胞的<b>細胞週期</b>分成<b>間期</b>與<b>分裂期（M 期）</b>（BDa-Vc-5）：</p>
        <ul>
          <li><b>G1 期</b>：細胞生長、合成蛋白質。</li>
          <li><b>S 期</b>：<b>DNA 複製</b>，DNA 含量加倍（染色體數目不變）。</li>
          <li><b>G2 期</b>：繼續生長，準備分裂。</li>
          <li><b>M 期</b>：有絲分裂與細胞質分裂，DNA 平分給兩個子細胞。</li>
        </ul>
        <p>在顯微鏡下看一群細胞，處於某一期的細胞<b>比例</b> ≈ 該期占整個週期的<b>時間比例</b>——大部分細胞都在間期。</p>
        <p class="note">時間用典型的培養人類細胞（約 24 小時：G1 11、S 8、G2 4、M 1 小時）。不同細胞差很多。</p>`,
      try: '把時間拉過 S 期（第 11～19 小時）：DNA 含量從 1 慢慢變成 2；到 M 期結束，每個子細胞又回到 1。',
      build: plotStep({
        x: { min: 0, max: 48, label: '時間（小時）' },
        y: { min: 0, max: 2.5, label: '每個細胞的 DNA 含量（G1 = 1）' },
        params: [{ key: 't', label: '時間', min: 0, max: 47.9, step: 0.1, value: 15, format: (v) => `${v.toFixed(1)} h` }],
        draw(g, p) {
          let x0 = 0;
          for (let k = 0; k < 2; k++) for (const [name, h] of CYCLE) { if (name === 'M') g.fill(() => 2.5, { from: x0, to: x0 + h, alpha: 0.12, color: g.c.vPos, n: 2 }); if (name === 'S') g.fill(() => 2.5, { from: x0, to: x0 + h, alpha: 0.08, n: 2 }); x0 += h; }
          g.curve(dnaAt, { n: 1200 });
          g.point(p.t, dnaAt(p.t), { label: phaseAt(p.t) });
        },
        readout: (p) => { const ph = phaseAt(p.t); return meter('目前', PHASE_NAME[ph]) + eq(`DNA 含量 ${dnaAt(p.t).toFixed(2)}；第 ${Math.floor(p.t / CYCLE_HOURS) + 1} 個週期`) + eq(CYCLE.map(([n, h]) => `${n} ${((h / CYCLE_HOURS) * 100).toFixed(0)}%`).join('、')); },
      }),
    },
    {
      title: '有絲分裂：染色體怎麼平分',
      html: `
        <p>有絲分裂（BDa-Vc-6、7）把複製好的染色體精確地分給兩個子細胞，所以子細胞的染色體和母細胞<b>完全相同</b>：</p>
        <div class="formula">前期（濃縮、核膜消失）→ 中期（排在赤道板）→ 後期（姊妹染色分體分離）→ 末期（核膜重現、細胞質分裂）</div>
        <ul>
          <li><b>染色體數</b>看著絲點的數目；<b>後期</b>著絲點分開，染色體數暫時加倍。</li>
          <li>動物細胞：細胞膜由外向內凹陷；植物細胞：中央形成<b>細胞板</b>，向外發展成新的細胞壁。</li>
          <li>用途：生長、修補傷口、無性生殖。</li>
        </ul>
        <p class="note">示意圖：2n = 4（紅、藍為一套，淺紅、淺藍為另一套）。</p>`,
      try: '按播放看一輪，再用滑桿停在「後期」：這時細胞裡有幾條染色體？為什麼？',
      build(stage) {
        const { visual, controls } = panel(stage);
        const d = new Division(visual, 'mitosis');
        const out = readout(controls), set = liveText(out);
        const show = (s) => { const S = MITOSIS[s]; set(meter(S.name, `染色體 ${S.chr} 條／每個細胞`) + eq(S.note) + eq(`染色分體 ${S.chromatids === S.chr ? '（每條染色體只有一條）' : S.chromatids + ' 條'}；DNA 量 ${S.dna}；細胞數 ${S.cells}`)); };
        d.onStage = show;
        const sl = slider(controls, { label: '時期', min: 0, max: MITOSIS.length - 1, step: 1, value: 0, format: (v) => MITOSIS[v].name, onInput: (v) => { d.auto = false; d.pause(); d.stage = v; show(v); d.refresh(); } });
        d.onStage = (s) => { show(s); sl.set(s); };
        show(0); const b = d.playButton(controls); b.addEventListener('click', () => { d.auto = true; d.t = d.stage * 1.8; });
        return () => d.destroy();
      },
    },
  ],
  keyPoints: [
    '細胞週期：G1（生長）→ S（DNA 複製）→ G2（準備）→ M（分裂）；間期占大部分時間。',
    'S 期 DNA 含量加倍，但染色體數目不變（每條變成兩條姊妹染色分體）。',
    '有絲分裂：前期、中期、後期、末期；後期姊妹染色分體分離，染色體數暫時加倍。',
    '子細胞與母細胞的染色體數目與遺傳物質相同。',
    '細胞質分裂：動物細胞膜凹陷，植物細胞形成細胞板。',
  ],
  exam: {
    tests: [
      '細胞週期各時期的事件；由 DNA 含量圖判斷時期。',
      '有絲分裂各期的特徵；染色體數、染色分體數、DNA 量的變化。',
      '由觀察到的細胞比例推算各時期的時間（洋蔥根尖實驗）。',
    ],
    traps: [
      'DNA 複製在 S 期（間期），不是在分裂期。',
      '中期的染色體數 = 母細胞的染色體數；後期才加倍。',
      '數染色體看著絲點，一條染色體可以有兩條染色分體。',
      '觀察到最多細胞的時期是間期。',
    ],
    scope: 'BDa-Vc-5～7。週期時間為典型值；細胞週期的調控與癌細胞屬選修補充。',
  },
  quiz: [
    { type: 'choice', q: 'DNA 複製發生在細胞週期的哪一期？', options: ['S 期', 'G1 期', 'G2 期', 'M 期的後期'], answer: 0, explain: 'S 期（合成期）。' },
    { type: 'number', q: '某細胞 2n = 46。有絲分裂後期時，一個細胞內有多少條染色體？', answer: 46 * 2, unit: '條', explain: '姊妹染色分體分離，染色體暫時加倍：92 條。' },
    { type: 'choice', q: '植物細胞在有絲分裂末期，分成兩個細胞的方式是？', options: ['形成細胞板', '細胞膜向內凹陷', '細胞壁溶解', '不需要分開'], answer: 0, explain: '植物細胞有細胞壁，在中央形成細胞板。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '洋蔥根尖',
        stem: '<p>某生觀察洋蔥根尖的分生組織，在視野中數了 200 個細胞：間期 180 個、前期 10 個、中期 4 個、後期 2 個、末期 4 個。已知洋蔥根尖細胞的細胞週期約為 20 小時。</p>',
        items: [
          { type: 'number', q: '估計分裂期（前、中、後、末期合計）約占幾小時？', answer: 20 * (10 + 4 + 2 + 4) / 200, unit: '小時', explain: '(10 + 4 + 2 + 4) ÷ 200 = 10%，20 × 10% = 2 小時。' },
          { type: 'single', q: '要計數染色體的數目，最適合觀察哪一期的細胞？', options: ['間期', '前期', '後期', '末期', '中期'], answer: 4, explain: '中期染色體最濃縮、排列整齊。' },
          {
            type: 'multi', q: '下列推論哪些合理？',
            options: ['間期占細胞週期大部分的時間', '處於某時期的細胞比例越高，該時期持續越久', '後期的細胞數最少，表示後期最短', '間期細胞沒有任何活動', '要觀察到分裂中的細胞，應取根尖的分生組織'],
            answer: [0, 1, 2, 4], explain: '間期細胞在生長、複製 DNA，非常活躍（D 錯）。',
          },
        ],
      },
      {
        type: 'multi', q: '關於有絲分裂，下列敘述哪些正確？',
        options: ['產生的兩個子細胞染色體數目與母細胞相同', '前期時核膜消失', '後期時同源染色體分離', '中期時染色體排列在赤道板上', '有絲分裂可用於生物的生長與修補'],
        answer: [0, 1, 3, 4], explain: '有絲分裂後期分離的是姊妹染色分體，同源染色體分離是減數分裂 I（C 錯）。',
      },
      {
        type: 'single', q: '某細胞 G1 期的 DNA 含量為 X。下列何者正確？',
        options: ['G2 期 DNA 含量為 X', '有絲分裂中期 DNA 含量為 2X', '有絲分裂後子細胞 DNA 含量為 2X', 'S 期結束時 DNA 含量為 X/2', 'G1 期染色體已有兩條姊妹染色分體'], answer: 1,
        explain: 'S 期複製後為 2X，直到分裂完成才回到 X。',
      },
      {
        type: 'single', q: '動物細胞與植物細胞的有絲分裂，主要的差異在於？',
        options: ['染色體的數目變化不同', 'DNA 複製的時期不同', '細胞質分裂的方式不同', '植物細胞沒有中期', '動物細胞不形成紡錘絲'], answer: 2,
        explain: '動物細胞膜凹陷；植物細胞形成細胞板。',
      },
    ],
  },
};
