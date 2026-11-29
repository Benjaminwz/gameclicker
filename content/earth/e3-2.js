// content/earth/e3-2.js：E3-2 放射性定年與地球環境的演變（課綱 EHb-Vc-2、EHa-Vc-2、EHa-Vc-3）
import { panel, slider, choice, readout, button, meter, eq, plotStep, Anim } from '../kit.js';
import { remaining, ageFrom, HALF_LIFE } from '../../sim/earth.js';

/** 100 顆放射性原子，每一個半衰期每顆都有一半的機率衰變（固定種子的亂數）。 */
class Atoms extends Anim {
  constructor(parent) { super(parent, { height: 240, label: '放射性原子一顆顆衰變' }); this.reset(); }
  reset() { this.t = 0; this.seed = 21; this.alive = Array(100).fill(true); this.halves = 0; this.timer = 0; this.refresh(); }
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  update(dt) {
    this.timer += dt;
    if (this.timer > 1.2 && this.halves < 6) { this.timer = 0; this.halves++; this.alive = this.alive.map((a) => a && this.rnd() >= 0.5); }
    if (this.halves >= 6 && this.timer > 2) this.reset();
  }
  render(ctx, W, H) {
    const c = this.c, n = this.alive.filter(Boolean).length, cell = Math.min((W - 40) / 20, 18);
    this.alive.forEach((a, i) => {
      const x = 20 + (i % 20) * cell + cell / 2, y = 40 + Math.floor(i / 20) * cell + cell / 2;
      ctx.fillStyle = a ? c.vPos : c.surface2; ctx.strokeStyle = c.border;
      ctx.beginPath(); ctx.arc(x, y, cell * 0.38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    this.text(`經過 ${this.halves} 個半衰期：還剩 ${n} 顆母元素（理論值 ${(100 * remaining(this.halves, 1)).toFixed(1)}）`, 20, 22, { size: 13, weight: 700, color: c.text });
    this.text('紅＝還沒衰變的母元素　灰＝已變成子元素', 20, H - 10, { size: 12, color: c.text2 });
  }
}

export default {
  id: 'E3-2',
  title: '放射性定年與地球環境的演變',
  minutes: 11,
  codes: ['EHb-Vc-2', 'EHa-Vc-2', 'EHa-Vc-3'],
  summary: '放射性元素以固定的半衰期衰變，像時鐘一樣告訴我們岩石幾歲；地球的大氣因海洋與生物而大大改變',
  bridge: {
    known: 'E3-1：相對地質年代；國中：同位素的概念',
    added: '半衰期與絕對年代；碳-14 與長半衰期元素的用途；地球適合生命的條件；海洋吸收二氧化碳、生物製造氧氣',
  },
  steps: [
    {
      title: '半衰期：原子的時鐘',
      html: `
        <p>放射性元素（母元素）會自發衰變成另一種元素（子元素）。每經過一個<b>半衰期</b>，剩下的母元素就少一半：</p>
        <div class="formula">剩下的比例 = (1/2)^(t ÷ 半衰期)</div>
        <p>單一原子什麼時候衰變是隨機的，但大量原子的整體行為非常穩定，而且<b>不受溫度、壓力影響</b>——所以可以當作時鐘。</p>
        <p>測岩石裡「母元素：子元素」的比例，就能算出岩石形成到現在經過多久（<b>絕對年代</b>）。</p>`,
      try: '看 100 顆原子：每個半衰期大約剩一半，但不會剛好一半（隨機）。再看圖：剩 25% 時經過了幾個半衰期？',
      build(stage) {
        const { visual, controls } = panel(stage);
        const at = new Atoms(visual);
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '重新開始', () => at.reset());
        at.playButton(r);
        const out = readout(controls);
        out.set(eq('1 個半衰期剩 1/2、2 個剩 1/4、3 個剩 1/8……'));
        return () => at.destroy();
      },
    },
    {
      title: '用剩下的比例算年代',
      html: `
        <p>反過來，量到剩下的比例，就能算出經過的時間：</p>
        <div class="formula">t = 半衰期 × log₂(1 / 剩下比例)　（剩 1/4 → 2 個半衰期）</div>
        <p>不同的元素適合不同的年代範圍（EHb-Vc-2）：</p>
        <ul>
          <li><b>碳-14</b>（半衰期約 5730 年）：適合數萬年內的<b>生物遺骸</b>（木頭、骨頭）。</li>
          <li><b>鉀-40</b>（約 12.5 億年）、<b>鈾-238</b>（約 45 億年）：適合古老的<b>火成岩</b>，用來定出地球年齡約 46 億年。</li>
        </ul>
        <p>沉積岩的顆粒來自更老的岩石，通常用夾在其中的火成岩（例如火山灰層）定年，再配合化石。</p>`,
      try: '選碳-14，把剩下比例拉到 25%：約 11460 年（兩個半衰期）。換成鈾-238 再看，同樣 25% 要九十億年。',
      build: plotStep({
        x: { min: 0, max: 5, label: '經過幾個半衰期' },
        y: { min: 0, max: 100, label: '母元素剩下（%）' },
        params: [{ key: 'f', label: '剩下的比例', min: 3, max: 99, step: 1, value: 25, format: (v) => `${v}%` }],
        choices: [{ key: 'iso', label: '元素', value: 'C14', options: [{ value: 'C14', text: '碳-14' }, { value: 'K40', text: '鉀-40' }, { value: 'U238', text: '鈾-238' }] }],
        draw(g, p) {
          g.curve((n) => 100 * remaining(n, 1), { label: '(1/2)^n', labelAt: 3.2 });
          g.curve((n) => 100 - 100 * remaining(n, 1), { color: g.c.muted, dash: [4, 4], label: '子元素', labelAt: 3.2 });
          const n = Math.log2(100 / p.f);
          g.point(n, p.f, { label: `${n.toFixed(2)} 個半衰期` });
          g.vline(n);
        },
        readout: (p) => {
          const T = HALF_LIFE[p.iso], t = ageFrom(p.f / 100, T);
          return meter('年代', t >= 1e8 ? `${(t / 1e8).toFixed(1)} 億年` : `${Math.round(t).toLocaleString()} 年`) + eq(`半衰期 ${T >= 1e8 ? `${T / 1e8} 億年` : `${T} 年`} × log₂(100/${p.f}) = ${T >= 1e8 ? `${(T / 1e8).toFixed(1)} 億` : T} × ${Math.log2(100 / p.f).toFixed(2)}`);
        },
      }),
    },
    {
      title: '地球的大氣是被海洋和生物改造的',
      html: `
        <p>和金星、火星相比，地球有<b>液態水</b>、合適的溫度、磁場保護，非常適合生命（EHa-Vc-2）。</p>
        <p>大氣的演化（EHa-Vc-3）：</p>
        <ul>
          <li>早期大氣主要來自火山噴出的氣體：二氧化碳、水氣、氮氣，幾乎<b>沒有氧氣</b>。</li>
          <li>地球冷卻，水氣凝結成<b>海洋</b>；大量二氧化碳溶進海洋，最後形成碳酸鹽岩（石灰岩）沉積下來。</li>
          <li>海中的<b>藍綠菌</b>進行光合作用，釋放氧氣；氧氣逐漸累積，形成<b>臭氧層</b>擋住紫外線，生物才得以登上陸地。</li>
        </ul>
        <p class="note">右圖是示意的趨勢（不是精確數值）：二氧化碳占比大幅下降、氧氣在約二十多億年前開始明顯增加。</p>`,
      try: '把時間軸從 46 億年前拖到現在，看二氧化碳和氧氣的趨勢怎麼交換位置。',
      build: plotStep({
        x: { min: 0, max: 4.6, label: '距今（十億年前） ← 越往右越古老', fmt: (v) => String(v) },
        y: { min: 0, max: 100, label: '相對含量（示意）' },
        params: [{ key: 't', label: '時間', min: 0, max: 4.6, step: 0.1, value: 2.4, format: (v) => `${v} 十億年前` }],
        draw(g, p) {
          const co2 = (t) => 5 + 90 / (1 + Math.exp(-(t - 3.2) * 3));
          const o2 = (t) => 21 / (1 + Math.exp((t - 2.2) * 4)); // 約二十多億年前開始明顯增加（示意）
          g.curve(co2, { color: g.c.wave2, label: '二氧化碳', labelAt: 3.9 });
          g.curve(o2, { color: g.c.wave, label: '氧氣', labelAt: 0.8 });
          g.vline(p.t, { label: `${p.t} 十億年前` });
        },
        readout: (p) => eq(p.t > 3.5 ? '早期：火山氣體為主，二氧化碳多、幾乎沒有氧氣' : p.t > 2.4 ? '海洋形成、二氧化碳溶入海水；藍綠菌開始製造氧氣' : p.t > 0.5 ? '氧氣累積，臭氧層逐漸形成' : '生物登陸、大氣接近現在的組成'),
      }),
    },
  ],
  keyPoints: [
    '放射性元素以固定半衰期衰變：剩下比例 = (1/2)^(t/半衰期)，不受溫度壓力影響。',
    '由母、子元素比例可算出絕對年代；碳-14（約 5730 年）適用於數萬年內的生物遺骸，鉀-40、鈾-238 適用於古老岩石。',
    '地球年齡約 46 億年；化石與放射性定年合用，推論地層的絕對年代。',
    '地球有液態水、合適溫度與磁場，適合生命。',
    '早期大氣富含二氧化碳；海洋吸收二氧化碳形成碳酸鹽岩，藍綠菌光合作用產生氧氣與臭氧層。',
  ],
  exam: {
    tests: [
      '半衰期計算：剩下的比例 ↔ 經過時間；衰變曲線判讀。',
      '選擇適當的定年元素（碳-14 vs 長半衰期元素）。',
      '地球大氣演化的過程與海洋、生物的角色。',
    ],
    traps: [
      '經過 2 個半衰期剩 1/4（不是 0）；經過 3 個剩 1/8。',
      '碳-14 不能用來定幾億年的岩石年代（早就衰變光了）；也不能用在不含碳的岩石。',
      '早期大氣的氧氣不是火山噴出的，而是生物光合作用產生的。',
    ],
    scope: 'EHb-Vc-2、EHa-Vc-2、3：放射性定年概念與地球大氣的演化。大氣演化圖為示意趨勢。',
  },
  quiz: [
    { type: 'number', q: '某木頭化石中的碳-14 剩下原來的 1/4，碳-14 半衰期約 5730 年，這塊木頭死亡至今約幾年？', answer: ageFrom(0.25, 5730), unit: '年', explain: '剩 1/4 → 2 個半衰期 → 2 × 5730 = 11460 年。' },
    { type: 'number', q: '某放射性元素半衰期 10 億年，經過 30 億年後剩下原來的百分之多少？', answer: 100 * remaining(30, 10), unit: '%', explain: '3 個半衰期 → (1/2)³ = 1/8 = 12.5%。' },
    { type: 'choice', q: '地球早期大氣中的氧氣主要來自？', options: ['藍綠菌等生物的光合作用', '火山噴發', '隕石撞擊', '海水蒸發'], answer: 0, explain: '早期大氣幾乎沒有氧氣；氧氣由光合作用生物逐漸釋放累積。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '放射性定年',
        stem: '<p>某火成岩中含有鉀-40（半衰期約 12.5 億年），測得母元素鉀-40 剩下原來的 1/8（假設子元素都留在岩石中）。</p>',
        items: [
          { type: 'number', q: '這塊岩石形成至今約多少億年？', answer: ageFrom(1 / 8, 12.5), unit: '億年', explain: '1/8 → 3 個半衰期 → 3 × 12.5 = 37.5 億年。' },
          {
            type: 'multi', q: '下列敘述哪些正確？',
            options: ['岩石中子元素與母元素的數量比約為 7 : 1', '若用碳-14 定這塊岩石的年代會比較準', '半衰期不受岩石溫度與壓力的影響', '再經過 12.5 億年，鉀-40 會剩下原來的 1/16', '放射性定年可以得到絕對年代'],
            answer: [0, 2, 3, 4], explain: '剩 1/8，已衰變 7/8 → 7 : 1（A）；碳-14 半衰期太短，不適合（B 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '考古學家想知道一處遺址中木炭（約數千年前）的年代，最適合用哪一種方法？',
        options: ['測量木炭的重量', '鈾-238 定年', '數年輪', '疊置定律', '碳-14 定年'],
        answer: 4, explain: '數千年的生物遺骸適合用碳-14（半衰期約 5730 年）。',
      },
      {
        type: 'multi', q: '關於地球大氣的演化，下列敘述哪些正確？',
        options: ['早期大氣以二氧化碳、水氣、氮氣為主', '海洋吸收大量二氧化碳，部分形成碳酸鹽岩', '大氣中的氧氣主要由生物光合作用產生', '臭氧層形成之前，生物就已大量生活在陸地上', '地球的大氣自形成以來組成幾乎不變'],
        answer: [0, 1, 2], explain: '臭氧層形成後擋住紫外線，生物才登陸（D 錯）；組成有巨大的改變（E 錯）。',
      },
      {
        type: 'single', q: '與金星、火星相比，下列何者是地球特別適合生命的條件？',
        options: ['表面溫度高達數百度', '大氣以二氧化碳為主', '沒有磁場', '地表有大量液態水', '沒有大氣'],
        answer: 3, explain: '地球的溫度讓水能以液態存在，加上磁場與適當的大氣，適合生命。',
      },
    ],
  },
};
