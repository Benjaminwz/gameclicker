// content/chem/c1-1.js：C1-1 元素與原子說（課綱 CAa-Vc-1、CAa-Vc-2、CJa-Vc-1）
import { meter, eq, plotStep } from '../kit.js';

/** 氫和氧反應生成水：質量比固定 H : O = 1 : 8（定比定律）。回傳生成的水與剩下的反應物（g）。 */
export function makeWater(gH, gO) {
  const usedH = Math.min(gH, gO / 8), usedO = usedH * 8;
  return { water: usedH + usedO, leftH: gH - usedH, leftO: gO - usedO };
}

// 倍比定律的例子：固定 1 份「甲元素」時，和它結合的「乙元素」質量（g）
export const SERIES = {
  C: { name: '碳的氧化物（固定 12 g 碳）', items: [['CO', 16], ['CO₂', 32]] },
  N: { name: '氮的氧化物（固定 14 g 氮）', items: [['N₂O', 8], ['NO', 16], ['NO₂', 32]] },
  H: { name: '氫的氧化物（固定 2 g 氫）', items: [['H₂O', 16], ['H₂O₂', 32]] },
};

export default {
  id: 'C1-1',
  title: '元素與原子說',
  minutes: 10,
  codes: ['CAa-Vc-1', 'CAa-Vc-2', 'CJa-Vc-1'],
  summary: '拉瓦節用天平證明質量守恆、提出元素；道耳頓用定比與倍比定律推出原子說',
  bridge: {
    known: '國中：元素、化合物、質量守恆、原子與分子',
    added: '拉瓦節的元素觀與定量方法；定比定律、倍比定律的數據意義；道耳頓原子說的內容與後來的修正',
  },
  steps: [
    {
      title: '質量守恆與定比定律',
      html: `
        <p>18 世紀末，<b>拉瓦節</b>用精密天平做定量實驗：在密閉容器中反應，反應前後總質量不變（<b>質量守恆定律</b>，CJa-Vc-1）。他也提出物質最基本的組成是<b>元素</b>（不能再用化學方法分解的物質）（CAa-Vc-1）。</p>
        <p><b>定比定律</b>：一種化合物不論怎麼製備，組成元素的質量比都固定。例如水中氫 : 氧 = 1 : 8（質量比）。</p>
        <p>所以氫和氧反應時，多出來的那一個就會剩下來——生成的水量由「不夠的那一方」決定。</p>`,
      try: '把氫固定 2 g，慢慢增加氧：氧不到 16 g 時，水量隨氧增加；超過 16 g 後，水固定 18 g、多的氧剩下。',
      build: plotStep({
        x: { min: 0, max: 30, label: '加入的氧（g）' },
        y: { min: 0, max: 30, label: '質量（g）' },
        params: [
          { key: 'H', label: '氫', min: 0.5, max: 3, step: 0.25, value: 2, format: (v) => `${v} g` },
          { key: 'O', label: '氧', min: 0, max: 30, step: 1, value: 10, format: (v) => `${v} g` },
        ],
        draw(g, p) {
          g.curve((o) => makeWater(p.H, o).water, { label: '生成的水', labelAt: 25 });
          g.curve((o) => makeWater(p.H, o).leftO, { color: g.c.wave2, dash: [5, 4], label: '剩下的氧', labelAt: 26 });
          g.vline(8 * p.H, { label: `氧 = 8 × 氫 = ${8 * p.H} g` });
          g.point(p.O, makeWater(p.H, p.O).water);
        },
        readout: (p) => { const r = makeWater(p.H, p.O); return meter('生成的水', `${r.water.toFixed(2)} g`) + eq(`剩下氫 ${r.leftH.toFixed(2)} g、氧 ${r.leftO.toFixed(2)} g｜反應前 ${p.H + p.O} g = 反應後 ${(r.water + r.leftH + r.leftO).toFixed(2)} g（質量守恆）`); },
      }),
    },
    {
      title: '倍比定律與道耳頓原子說',
      html: `
        <p><b>倍比定律</b>：兩種元素能形成兩種以上的化合物時，固定其中一種元素的質量，另一種元素的質量成<b>簡單整數比</b>。例如固定 12 g 碳：CO 中氧 16 g、CO₂ 中氧 32 g → 1 : 2。</p>
        <p><b>道耳頓</b>（19 世紀初）根據定比、倍比、質量守恆與元素的概念，提出<b>原子說</b>（CAa-Vc-2）：</p>
        <ul>
          <li>元素由微小、不可分割的原子組成；同一元素的原子質量、性質相同。</li>
          <li>化合物由不同原子以簡單整數比結合；化學反應只是原子重新排列，原子不生不滅。</li>
        </ul>
        <p>「整數比」正是因為原子是一顆一顆的。後來的修正：原子可再分（質子、中子、電子），同一元素也有質量不同的<b>同位素</b>（C1-2）。</p>`,
      try: '切到「氮的氧化物」：三種化合物中氧的質量比是 1 : 2 : 4，都是簡單整數比。',
      build: plotStep({
        x: { min: 0, max: 4, label: '化合物', ticks: [] },
        y: { min: 0, max: 36, label: '與固定量甲元素結合的氧（g）' },
        choices: [{ key: 's', label: '系列', value: 'C', options: Object.entries(SERIES).map(([k, v]) => ({ value: k, text: v.name.split('（')[0] })) }],
        draw(g, p) {
          const items = SERIES[p.s].items;
          items.forEach(([name, m], i) => { const x = 0.6 + i * 1.2; g.fill(() => m, { from: x, to: x + 0.7, color: g.c.wave, alpha: 0.7, n: 2 }); g.label(`${name}：${m} g`, x - 0.05, m + 2); });
        },
        readout: (p) => { const it = SERIES[p.s].items, base = it[0][1]; return meter(SERIES[p.s].name, it.map(([, m]) => m / base).join(' : ')) + eq('簡單整數比 → 物質由一顆顆的原子組成'); },
      }),
    },
  ],
  keyPoints: [
    '拉瓦節：以定量方法驗證質量守恆；物質最基本的組成是元素。',
    '定比定律：化合物的組成元素質量比固定（水 H : O = 1 : 8）。',
    '倍比定律：兩元素形成多種化合物時，固定一者質量，另一者質量成簡單整數比。',
    '道耳頓原子說：原子不可分割、同元素原子相同、化合物是原子以整數比結合、反應是原子重新排列。',
    '後來的修正：原子可再分；同一元素有不同質量的同位素。',
  ],
  exam: {
    tests: [
      '由實驗數據判斷符合定比定律或倍比定律；計算反應後剩下的物質。',
      '原子說的內容、證據，以及哪些部分後來被修正。',
      '科學史：拉瓦節、道耳頓的貢獻。',
    ],
    traps: [
      '倍比定律比較的是「不同化合物」；定比定律講的是「同一化合物」。',
      '質量守恆在密閉系統才看得出來（開放容器中氣體會跑掉）。',
      '「原子不可分割」「同元素原子都相同」是後來被修正的部分。',
    ],
    scope: 'CAa-Vc-1、2、CJa-Vc-1：元素、原子說、質量守恆。',
  },
  quiz: [
    { type: 'number', q: '水中氫與氧的質量比為 1 : 8。4 g 氫與 40 g 氧充分反應，最多生成多少公克的水？', answer: makeWater(4, 40).water, unit: 'g', explain: '4 g 氫需要 32 g 氧，氧過量 → 水 = 4 + 32 = 36 g，剩 8 g 氧。' },
    { type: 'choice', q: '一氧化碳與二氧化碳中，與 12 g 碳結合的氧分別為 16 g 與 32 g。這個數據可用來說明？', options: ['倍比定律', '定比定律', '亞佛加厥定律', '質量守恆只適用於氣體'], answer: 0, explain: '兩種化合物、固定碳的質量，氧的質量比 1 : 2。' },
    { type: 'choice', q: '道耳頓原子說中，下列哪一項後來被證明需要修正？', options: ['原子不可分割', '化學反應是原子的重新排列', '化合物由不同原子以整數比結合', '物質由原子組成'], answer: 0, explain: '原子由質子、中子、電子組成，可以再分。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '銅的氧化',
        stem: '<p>某生將不同質量的銅粉在空氣中充分加熱，生成黑色的氧化銅，數據如下：</p>',
        figure(box) { box.innerHTML = '<table><thead><tr><th>銅（g）</th><th>0.64</th><th>1.28</th><th>1.92</th></tr></thead><tbody><tr><th>氧化銅（g）</th><td>0.80</td><td>1.60</td><td>2.40</td></tr></tbody></table>'; },
        items: [
          { type: 'single', q: '氧化銅中銅與氧的質量比為何？', options: ['1 : 4', '2 : 1', '4 : 1', '4 : 5', '5 : 4'], answer: 2, explain: '0.64 g 銅結合 0.80 − 0.64 = 0.16 g 氧，0.64 : 0.16 = 4 : 1。' },
          { type: 'number', q: '若要生成 4.0 g 氧化銅，需要多少公克的銅？', answer: 4.0 * (0.64 / 0.80), unit: 'g', explain: '銅占氧化銅質量的 0.64/0.80 = 80%，4.0 × 0.8 = 3.2 g。' },
          { type: 'single', q: '這組實驗最能支持哪一個定律？', options: ['定比定律', '倍比定律', '氣體反應體積定律', '亞佛加厥定律', '波以耳定律'], answer: 0, explain: '同一化合物的組成質量比固定。' },
        ],
      },
      {
        type: 'multi', q: '關於道耳頓原子說，下列敘述哪些正確？',
        options: ['原子說可以解釋質量守恆定律', '原子說可以解釋定比定律與倍比定律', '依原子說，同一元素的原子質量都相同，這點後來因發現同位素而修正', '道耳頓已經知道原子由質子、中子、電子組成', '原子說主張化學反應會使原子消失'],
        answer: [0, 1, 2], explain: '次原子粒子是後來才發現的（D 錯）；反應中原子不生不滅（E 錯）。',
      },
      {
        type: 'single', q: '氮的氧化物 N₂O、NO、NO₂ 中，與 14 g 氮結合的氧質量比為何？',
        options: ['1 : 1 : 1', '1 : 2 : 3', '1 : 2 : 4', '2 : 1 : 1', '1 : 4 : 8'],
        answer: 2, explain: '14 g 氮：N₂O 含 8 g 氧、NO 含 16 g、NO₂ 含 32 g → 1 : 2 : 4。',
      },
      {
        type: 'single', q: '拉瓦節驗證質量守恆定律時，實驗設計中最關鍵的是？',
        options: ['使用大量的反應物', '只秤量固體的質量', '在開放的空氣中加熱', '只觀察顏色的變化', '在密閉容器中反應並精確秤量反應前後的質量'],
        answer: 4, explain: '密閉才能確保氣體不進出；精確秤量是他的定量方法。',
      },
    ],
  },
};
