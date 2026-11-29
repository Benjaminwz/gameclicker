// content/chem/c2-2.js：C2-2 結構決定性質（課綱 CCb-Vc-2、CCa-Vc-2、CAb-Vc-3）
import { meter, eq, plotStep } from '../kit.js';

// 常見物質的性質（熔點 °C：常用手冊值的大約數；導電性：固態／液態或水溶液）
export const SUBSTANCES = [
  { name: '氯化鈉 NaCl', type: '離子晶體', mp: 801, solid: false, melt: true, why: '離子鍵很強；固態時離子不能移動，熔融或溶於水後離子可移動而導電' },
  { name: '銅 Cu', type: '金屬晶體', mp: 1085, solid: true, melt: true, why: '金屬鍵；電子海可自由移動，固態就能導電' },
  { name: '鑽石 C', type: '共價網狀固體', mp: 3550, solid: false, melt: false, why: '每個碳以共價鍵連成立體網狀，非常硬、熔點極高、不導電' },
  { name: '石墨 C', type: '共價網狀固體（層狀）', mp: 3650, solid: true, melt: false, why: '層內共價鍵很強，層與層之間結合弱；每個碳有一個可移動的電子，能導電' },
  { name: '蔗糖 C₁₂H₂₂O₁₁', type: '分子晶體', mp: 186, solid: false, melt: false, why: '分子內是共價鍵，分子之間的作用力較弱，熔點低（加熱會分解）；水溶液不導電' },
  { name: '冰 H₂O', type: '分子晶體', mp: 0, solid: false, melt: false, why: '分子之間的作用力弱，熔點低' },
];

export default {
  id: 'C2-2',
  title: '結構決定性質',
  minutes: 9,
  codes: ['CCb-Vc-2', 'CCa-Vc-2', 'CAb-Vc-3'],
  summary: '同樣是碳，鑽石和石墨的性質天差地遠：化學鍵與結構決定了熔點、硬度與導電性',
  bridge: {
    known: 'C2-1：三種化學鍵；國中：電解質與非電解質',
    added: '離子晶體、金屬晶體、共價網狀固體、分子晶體的性質比較；同素異形體（鑽石、石墨）；用性質鑑別化合物',
  },
  steps: [
    {
      title: '四種固體，四種性質',
      html: `
        <p>化學鍵的特性會影響物質的結構，並決定它的功能（CCb-Vc-2）：</p>
        <ul>
          <li><b>離子晶體</b>（NaCl）：熔點高、硬而脆；固態不導電，<b>熔融或水溶液可導電</b>（電解質）。</li>
          <li><b>金屬晶體</b>（Cu）：固態就能導電導熱、有延展性。</li>
          <li><b>共價網狀固體</b>（鑽石、石英）：原子間全靠共價鍵連成網，熔點極高、非常硬。</li>
          <li><b>分子晶體</b>（冰、蔗糖）：分子之間的作用力弱，熔點低；多不導電。</li>
        </ul>
        <p class="note">熔點是常用手冊的大約值（鑽石、石墨在常壓下其實會先昇華或轉變，數值只用來比較大小）。</p>`,
      try: '點選每一種物質：比較熔點長條與導電性。為什麼蔗糖溶在水裡不導電，鹽水卻會？',
      build: plotStep({
        x: { min: 0, max: 6, label: '', ticks: [] },
        y: { min: 0, max: 4000, label: '熔點（°C，大約值）' },
        choices: [{ key: 'k', label: '物質', value: 0, options: SUBSTANCES.map((s, i) => ({ value: i, text: s.name.split(' ')[0] })) }],
        draw(g, p) {
          SUBSTANCES.forEach((s, i) => { g.fill(() => Math.max(s.mp, 20), { from: i + 0.15, to: i + 0.85, color: i === p.k ? g.c.vPos : g.c.wave, alpha: i === p.k ? 0.9 : 0.5, n: 2 }); g.label(s.name.split(' ')[0], i + 0.12, Math.max(s.mp, 20) + 140); });
        },
        readout: (p) => { const s = SUBSTANCES[p.k]; return meter(`${s.name}（${s.type}）`, `熔點約 ${s.mp} °C`) + eq(`固態導電：${s.solid ? '會' : '不會'}；熔融或水溶液導電：${s.melt ? '會' : '不會'}`) + eq(s.why); },
      }),
    },
    {
      title: '用性質鑑別未知物質',
      html: `
        <p>化合物的特性不同（CCa-Vc-2），可以用簡單實驗分辨：</p>
        <ul>
          <li>固態導電 → 金屬（或石墨）。</li>
          <li>固態不導電、水溶液導電、熔點高 → 離子化合物。</li>
          <li>熔點低、水溶液不導電 → 分子化合物（非電解質）。</li>
        </ul>
        <p>同一種元素不同結構的單質叫<b>同素異形體</b>：鑽石（立體網狀、不導電）和石墨（層狀、能導電），還有 C₆₀、石墨烯。</p>`,
      try: '用滑桿設定未知物質的熔點和導電表現，看推論的類別。',
      build: plotStep({
        x: { min: 0, max: 1, label: '', ticks: [] },
        y: { min: 0, max: 1, label: '', ticks: [] },
        params: [{ key: 'mp', label: '熔點', min: -50, max: 3500, step: 10, value: 800, format: (v) => `${v} °C` }],
        choices: [
          { key: 's', label: '固態導電', value: 0, options: [{ value: 0, text: '不導電' }, { value: 1, text: '導電' }] },
          { key: 'l', label: '水溶液／熔融導電', value: 1, options: [{ value: 0, text: '不導電' }, { value: 1, text: '導電' }] },
        ],
        draw(g, p) {
          const guess = p.s ? (p.mp > 3000 ? '石墨（層狀共價固體）' : '金屬') : p.l ? (p.mp > 300 ? '離子化合物' : '可能是溶於水會解離的分子（如 HCl）') : p.mp > 1000 ? '共價網狀固體（如鑽石、石英）' : '分子化合物（非電解質，如蔗糖）';
          g.text(`推論：${guess}`, g.W / 2, g.H / 2, { size: 18, weight: 700, align: 'center', color: g.c.text });
        },
        readout: (p) => eq(`熔點 ${p.mp} °C；固態${p.s ? '導電' : '不導電'}；水溶液／熔融${p.l ? '導電' : '不導電'}`),
      }),
    },
  ],
  keyPoints: [
    '化學鍵的種類與排列方式決定物質的熔點、硬度、導電性。',
    '離子晶體：熔點高、固態不導電、熔融或水溶液導電。',
    '金屬晶體：固態導電、有延展性；分子晶體：熔點低、多不導電。',
    '共價網狀固體（鑽石、石英）熔點極高、極硬；石墨為層狀，可導電。',
    '同素異形體：同一元素、結構不同的單質（鑽石、石墨、C₆₀、石墨烯）。',
  ],
  exam: {
    tests: [
      '由熔點、導電性等性質判斷物質的類別。',
      '鑽石與石墨的結構與性質差異。',
      '電解質與非電解質（離子化合物溶於水會解離）。',
    ],
    traps: [
      '固態 NaCl 不導電（離子不能移動）；溶於水或熔融後才導電。',
      '石墨是非金屬卻能導電；鑽石同樣是碳卻不導電。',
      '分子晶體熔點低，是因為「分子之間」的作用力弱，不是分子內的共價鍵弱。',
    ],
    scope: 'CCb-Vc-2、CCa-Vc-2：結構決定性質、化合物特性的差異。熔點為大約值。',
  },
  quiz: [
    { type: 'choice', q: '固態氯化鈉不導電，熔融的氯化鈉卻能導電，主要原因是？', options: ['熔融後離子可以自由移動', '熔融後產生自由電子', '固態時沒有離子', '熔融後變成分子'], answer: 0, explain: '固態時離子被固定在晶格中。' },
    { type: 'choice', q: '鑽石與石墨的關係是？', options: ['同素異形體', '同位素', '同分異構物', '完全相同的物質'], answer: 0, explain: '都由碳原子組成，但結構不同。' },
    { type: 'choice', q: '某物質熔點 186 °C，水溶液不導電，它最可能是？', options: ['分子化合物', '離子化合物', '金屬', '共價網狀固體'], answer: 0, explain: '熔點低、水溶液不導電 → 分子化合物（例如蔗糖）。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '未知固體',
        stem: '<p>甲、乙、丙三種白色固體的性質如下：甲熔點 801 °C，固態不導電，水溶液導電；乙熔點約 186 °C，水溶液不導電；丙熔點超過 1600 °C，不溶於水，固態不導電。</p>',
        items: [
          { type: 'single', q: '甲最可能是？', options: ['離子化合物', '分子化合物', '金屬', '共價網狀固體', '鈍氣'], answer: 0, explain: '熔點高、水溶液導電 → 離子化合物（例如氯化鈉）。' },
          { type: 'single', q: '丙最可能是？', options: ['氯化鉀', '蔗糖', '二氧化矽（石英）', '銅', '冰'], answer: 2, explain: '熔點極高、不溶、不導電 → 共價網狀固體。' },
          {
            type: 'multi', q: '下列敘述哪些正確？',
            options: ['乙的分子之間作用力較弱', '甲在熔融狀態下也能導電', '丙中的原子以共價鍵連結成網狀', '乙的水溶液中有大量的離子', '三者在固態時都不導電'],
            answer: [0, 1, 2, 4], explain: '乙是非電解質，水溶液中沒有大量離子（D 錯）。',
          },
        ],
      },
      {
        type: 'multi', q: '關於石墨與鑽石，下列敘述哪些正確？',
        options: ['兩者都由碳原子組成', '石墨能導電，鑽石不能', '鑽石中的碳原子以共價鍵連成立體網狀', '石墨的層與層之間結合很強', '兩者互為同位素'],
        answer: [0, 1, 2], explain: '石墨層與層之間結合弱（所以能當潤滑劑、鉛筆芯）（D 錯）；兩者是同素異形體（E 錯）。',
      },
      {
        type: 'single', q: '冰的熔點只有 0 °C，但水分子中的 O–H 共價鍵其實很強。冰容易熔化的原因是？',
        options: ['水分子「之間」的作用力比共價鍵弱得多', '加熱會打斷 O–H 共價鍵', '冰是離子晶體', '冰中有自由移動的電子', '冰是共價網狀固體'],
        answer: 0, explain: '熔化只需克服分子之間的作用力，分子本身（O–H 鍵）沒有被破壞。',
      },
      {
        type: 'single', q: '下列何者在固態時就能導電？',
        options: ['冰', '氯化鈉', '蔗糖', '銅', '二氧化矽'],
        answer: 3, explain: '金屬鍵中的電子可自由移動。',
      },
    ],
  },
};
