// content/chem/c7-3.js：C7-3 永續發展、碳循環與能源（課綱 CNa-Vc-1～4、CNc-Vc-1）
import { meter, eq, plotStep } from '../kit.js';
import { molarMass } from '../../sim/chem.js';

// ── 大氣 CO₂ 的簡化收支 ──
// 1 ppm 的大氣 CO₂ ≈ 2.13 GtC（十億噸碳）；人為排放中大約 45% 留在大氣（其餘被海洋和陸地植物吸收）。
// 兩個數字都是常用的估計值，真實的「留存比例」每年會變，這裡當成固定，只用來看「排放多少 → 濃度怎麼變」。
export const GTC_PER_PPM = 2.13, AIRBORNE = 0.45;
export const ppmAfter = (years, emit, start = 420) => start + (emit * AIRBORNE * years) / GTC_PER_PPM;

// ── 燃料的能量 ──（燃燒熱取標準值，生成液態水）
export const MJ_PER_KG = {
  H2: 286 / molarMass('H2'),          // 2H₂ + O₂ → 2H₂O：每莫耳 H₂ 放出 286 kJ
  C8H18: 5471 / molarMass('C8H18'),   // 汽油（辛烷）
  CH4: 890 / molarMass('CH4'),
};
/** 太陽能板：面積 A（m²）× 標準日照 1 kW/m² × 效率 × 每天的等效日照小時 → kWh/天。 */
export const solarKWh = (A, eff, hours) => A * 1 * eff * hours;

export default {
  id: 'C7-3',
  title: '永續發展、碳循環與能源',
  minutes: 10,
  codes: ['CNa-Vc-1', 'CNa-Vc-2', 'CNa-Vc-3', 'CNa-Vc-4', 'CNc-Vc-1'],
  summary: '滿足這一代的需求，又不犧牲下一代：碳循環的收支、水資源回收、臺灣發展中的新興能源',
  bridge: {
    known: '國中：碳循環、水循環、再生能源；C7-1：化石燃料與 CO₂',
    added: '永續發展的定義與生活中的實踐；以收支看大氣 CO₂ 的增加；水資源回收再利用；氫能、太陽光電等新興能源的計算',
  },
  steps: [
    {
      title: '碳循環的收支：排出去的 CO₂ 有一半留在空中',
      html: `
        <p><b>永續發展</b>：滿足當代人的需求，又不危及下一代的發展（CNa-Vc-1）。生活中的實踐：節能、減塑、資源回收、選擇低碳交通（CNa-Vc-2）。</p>
        <p><b>碳循環</b>（CNa-Vc-4）：碳在大氣（CO₂）、生物（光合作用、呼吸作用）、海洋（溶解、碳酸鹽）、岩石與化石燃料之間流動。自然的吸收與釋放原本大致平衡；燃燒化石燃料把埋在地下的碳快速放回大氣，海洋和植物只吸收了其中約一半。</p>
        <p><b>水循環</b>：蒸發、凝結、降水、逕流與入滲，太陽能驅動，讓水資源不斷更新。</p>
        <p class="note">計算假設：1 ppm CO₂ ≈ 2.13 GtC，排放的 45% 留在大氣（常用的估計值，實際每年不同）。</p>`,
      try: '每年排放 10 GtC（十億噸碳，接近近年的量）：大氣 CO₂ 每年約增加 2.1 ppm。把排放減半，再看 50 年後的濃度。',
      build: plotStep({
        x: { min: 0, max: 50, label: '從現在起的年數' },
        y: { min: 400, max: 700, label: '大氣 CO₂（ppm）' },
        params: [{ key: 'E', label: '每年排放', min: 0, max: 20, step: 0.5, value: 10, format: (v) => `${v} GtC／年` }],
        draw(g, p) { g.curve((t) => ppmAfter(t, 10), { color: g.c.muted, dash: [5, 4], label: '維持 10 GtC', labelAt: 45 }); g.curve((t) => ppmAfter(t, p.E)); g.point(50, ppmAfter(50, p.E), { label: `${ppmAfter(50, p.E).toFixed(0)} ppm`, align: 'right' }); },
        readout: (p) => meter('每年增加', `${((p.E * AIRBORNE) / GTC_PER_PPM).toFixed(2)} ppm`) + eq(`${p.E} GtC × 45% ÷ 2.13 GtC/ppm；50 年後約 ${ppmAfter(50, p.E).toFixed(0)} ppm`),
      }),
    },
    {
      title: '新興能源與水資源回收',
      html: `
        <p><b>臺灣發展中的新興與替代能源</b>（CNc-Vc-1）：太陽光電、離岸風力發電（臺灣海峽風力強）、地熱（例如宜蘭清水）、生質能、氫能與燃料電池。各有限制：太陽和風會隨天氣變動、需要儲能；地點與環境影響要評估。</p>
        <p><b>氫氣</b>燃燒只生成水：2H₂ + O₂ → 2H₂O。每公斤放出的熱量約是汽油的 3 倍，但氫氣多半由天然氣製造（仍排 CO₂）；用再生能源電解水得到的「綠氫」才真正低碳。</p>
        <p><b>水資源回收</b>（CNa-Vc-3）：雨水貯集、生活汙水處理後的「再生水」用於沖廁、澆灌、工業冷卻。</p>
        <p class="note">太陽能板用標準日照 1 kW/m² 計算；等效日照小時依地點、季節而不同。</p>`,
      try: '10 m² 的太陽能板、效率 20%、每天等效日照 3.5 小時：一天約發 7 kWh。比一比：1 kg 氫氣和 1 kg 汽油的熱量。',
      build: plotStep({
        x: { min: 0, max: 40, label: '太陽能板面積（m²）' },
        y: { min: 0, max: 50, label: '每天發電（kWh）' },
        params: [
          { key: 'A', label: '面積', min: 1, max: 40, step: 1, value: 10, format: (v) => `${v} m²` },
          { key: 'e', label: '效率', min: 0.1, max: 0.25, step: 0.01, value: 0.2, format: (v) => `${(v * 100).toFixed(0)}%` },
          { key: 'h', label: '等效日照', min: 2, max: 5, step: 0.5, value: 3.5, format: (v) => `${v} 小時／天` },
        ],
        draw(g, p) { g.curve((A) => solarKWh(A, p.e, p.h)); g.point(p.A, solarKWh(p.A, p.e, p.h), { label: `${solarKWh(p.A, p.e, p.h).toFixed(1)} kWh` }); },
        readout: (p) => meter('每天發電', `${solarKWh(p.A, p.e, p.h).toFixed(1)} kWh`) + eq(`${p.A} m² × 1 kW/m² × ${(p.e * 100).toFixed(0)}% × ${p.h} h`) + eq(`每公斤燃燒熱：氫氣 ${MJ_PER_KG.H2.toFixed(0)} MJ、甲烷 ${MJ_PER_KG.CH4.toFixed(0)} MJ、汽油（辛烷）${MJ_PER_KG.C8H18.toFixed(0)} MJ`),
      }),
    },
  ],
  keyPoints: [
    '永續發展：滿足當代需求，又不危及下一代的發展。',
    '碳循環：大氣、生物、海洋、岩石之間的碳流動；化石燃料把地下的碳快速放回大氣，約一半留在大氣中。',
    '水資源回收：雨水貯集、再生水；水循環由太陽能驅動。',
    '臺灣的新興能源：太陽光電、離岸風電、地熱、生質能、氫能；各有限制（間歇性、儲能、環境影響）。',
    '氫氣燃燒只生成水、每公斤熱量高，但製氫方式決定是否真的低碳。',
  ],
  exam: {
    tests: [
      '永續發展的意義與生活實踐。',
      '碳循環中的各個過程（光合作用、呼吸作用、燃燒、海洋吸收）。',
      '各種新興能源的原理、優點與限制。',
    ],
    traps: [
      '氫能本身不排 CO₂，但若用化石燃料製氫，整體仍會排碳。',
      '再生能源也有限制（太陽、風隨天氣變動）。',
      '海洋吸收 CO₂ 會使海水酸化，不是「沒有影響」。',
    ],
    scope: 'CNa-Vc-1～4、CNc-Vc-1。碳收支用固定的留存比例簡化；太陽能用標準日照計算。',
  },
  quiz: [
    { type: 'number', q: '若每年排放 8.52 GtC，其中 50% 留在大氣，1 ppm CO₂ ≈ 2.13 GtC，大氣 CO₂ 每年增加多少 ppm？', answer: (8.52 * 0.5) / 2.13, unit: 'ppm', explain: '8.52 × 0.5 ÷ 2.13 = 2.0 ppm。' },
    { type: 'choice', q: '下列何者最符合「永續發展」的意義？', options: ['滿足當代需求，又不危及下一代的發展', '盡量開發所有資源以發展經濟', '完全停止使用任何資源', '只考慮環境，不考慮經濟'], answer: 0, explain: '兼顧當代與後代的需求。' },
    { type: 'choice', q: '氫氣被視為潔淨燃料，主要是因為？', options: ['燃燒產物只有水', '燃燒不需要氧氣', '氫氣在自然界大量以單質存在', '氫氣不會燃燒'], answer: 0, explain: '2H₂ + O₂ → 2H₂O；但自然界幾乎沒有氫氣單質，必須製造。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於碳循環，下列敘述哪些正確？',
        options: ['光合作用把大氣中的 CO₂ 轉為有機物', '生物的呼吸作用會釋放 CO₂', '海洋可以吸收大氣中的 CO₂', '燃燒化石燃料把地下的碳釋放到大氣', '人為排放的 CO₂ 全部留在大氣中'],
        answer: [0, 1, 2, 3], explain: '約一半被海洋與陸地植物吸收（E 錯）。',
      },
      {
        type: 'group', title: '太陽光電',
        stem: '<p>某校在屋頂裝設 50 m² 的太陽能板，效率 20%。假設標準日照為 1 kW/m²，當地每天的等效日照時數為 3.0 小時。</p>',
        items: [
          { type: 'number', q: '這組太陽能板每天約可發電多少 kWh？', answer: solarKWh(50, 0.2, 3), unit: 'kWh', explain: '50 × 1 × 0.20 × 3.0 = 30 kWh。' },
          { type: 'single', q: '太陽光電最主要的限制是？', options: ['只能在夜間發電', '發電時排放大量 CO₂', '需要燃燒燃料', '發電量隨天氣與日夜變動', '會產生放射性廢料'], answer: 3, explain: '間歇性，需要儲能或搭配其他電源。' },
        ],
      },
      {
        type: 'single', q: '下列哪一項屬於「水資源回收與再利用」？',
        options: ['海水淡化後直接排回鹽水', '大量抽取地下水', '把工業廢水直接排入河川', '增加自來水的加氯量', '把生活汙水處理成再生水用於沖廁'], answer: 4,
        explain: '再生水、雨水貯集都是水資源回收。',
      },
      {
        type: 'single', q: '比較每公斤燃料完全燃燒放出的熱量（氫氣燃燒熱 286 kJ/mol，辛烷 5471 kJ/mol），氫氣約是辛烷的幾倍？',
        options: ['約 0.3 倍', '約 1 倍', '約 3 倍', '約 10 倍', '約 30 倍'], answer: 2,
        explain: '氫氣 286 ÷ 2 ≈ 143 MJ/kg；辛烷 5471 ÷ 114 ≈ 48 MJ/kg → 約 3 倍。',
      },
    ],
  },
};
