// content/physics/p4-3.js：P4-3 用電安全與電費（課綱 PMc-Vc-1、PMc-Vc-2）
import { panel, toggle, slider, readout, meter, eq, plotStep } from '../kit.js';
import { power, kWh } from '../../sim/electro.js';

// 常見電器的大約功率（W）：不同型號差很多，只取常見的數量級
export const APPLIANCES = [
  { name: '吹風機', W: 1200 },
  { name: '電熱水壺', W: 1500 },
  { name: '微波爐', W: 1100 },
  { name: '電鍋', W: 800 },
  { name: '筆電充電', W: 65 },
  { name: 'LED 燈', W: 10 },
];
export const V_HOME = 110;   // 臺灣一般插座電壓（V）
export const BREAKER = 20;   // 假設這條迴路的無熔絲開關額定電流（A）

export default {
  id: 'P4-3',
  title: '用電安全與電費',
  minutes: 10,
  codes: ['PMc-Vc-1', 'PMc-Vc-2'],
  summary: '同一條迴路插太多高功率電器會過載；人體觸電的危險取決於流過身體的電流',
  bridge: {
    known: '國中：電功率 P = IV、電能 W = Pt、「度」（kWh）；並聯電路總電流是各支路電流相加',
    added: '家用電路是並聯的，總電流超過額定就跳電；短路、過載、漏電與觸電的道理；用電安全的做法',
  },
  steps: [
    {
      title: '同一條延長線，可以插幾個電器？',
      html: `
        <p>家裡的插座是<b>並聯</b>的：每個電器都接在同一個電壓（臺灣一般插座 110 V）上，<b>總電流 = 各電器電流的和</b>。</p>
        <div class="formula">I = P / V　　總電流 = ΣP / 110 V</div>
        <p>電線和插座都有能安全承受的電流上限。電流太大，電線發熱（P = I²R），可能熔化絕緣外皮甚至起火——這叫<b>過載</b>。所以迴路上裝了<b>無熔絲開關（斷路器）</b>或保險絲，電流超過額定值就自動切斷（跳電）。</p>
        <p class="note">這裡假設這條迴路的額定電流是 20 A；電器的功率是常見的大約值，實際請看電器上的標示。</p>`,
      try: '先打開電熱水壺和吹風機，看總電流。再加開微波爐：超過 20 A 就跳電了。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const on = new Set(['電熱水壺']);
        const out = readout(visual, 'card');
        const show = () => {
          const P = APPLIANCES.filter((a) => on.has(a.name)).reduce((s, a) => s + a.W, 0);
          const I = P / V_HOME;
          const trip = I > BREAKER;
          out.set(meter('總功率', `${P} W`) + meter('總電流 I = P / V', `${I.toFixed(1)} A`) +
            `<div style="height:16px;border-radius:8px;background:var(--surface-2);overflow:hidden;margin:6px 0"><div style="height:100%;width:${Math.min(100, (I / BREAKER) * 100)}%;background:${trip ? 'var(--bad)' : I > 0.8 * BREAKER ? 'var(--warn)' : 'var(--good)'}"></div></div>` +
            (trip ? `<p class="warn-line">⚡ 超過 ${BREAKER} A：無熔絲開關跳脫（斷電）。如果沒有它，電線會過熱。</p>` : eq(`還可以再用 ${(BREAKER - I).toFixed(1)} A（約 ${Math.max(0, (BREAKER - I) * V_HOME).toFixed(0)} W）`)));
        };
        for (const a of APPLIANCES) toggle(controls, { label: `${a.name}（約 ${a.W} W）`, value: on.has(a.name), onChange: (v) => { if (v) on.add(a.name); else on.delete(a.name); show(); } });
        show();
        return () => out.el.remove();
      },
    },
    {
      title: '觸電：危險的是流過身體的電流',
      html: `
        <p>人體也是導體。觸電時，流過身體的電流 I = V / R（R 是人體和接觸處的電阻）。</p>
        <ul>
          <li>皮膚乾燥時電阻大（可達數萬到十萬歐姆以上），手濕時可能降到一千多歐姆——<b>同樣 110 V，濕手的電流大幾十倍</b>。</li>
          <li>大約 1 mA 就有感覺；十幾 mA 可能肌肉收縮、無法放手；數十到 100 mA 流過心臟就可能致命。（數值因人、因路徑差很多，只是數量級。）</li>
        </ul>
        <p>防護：<b>接地線</b>讓漏出的電流走金屬外殼 → 地面，而不是走人體；<b>漏電斷路器</b>偵測到漏電立刻斷電；浴室、廚房等潮濕的地方特別要小心。</p>`,
      try: '把人體電阻從 100 kΩ（乾燥）拉到 1 kΩ（潮濕）：電流從約 1 mA 衝到 100 mA 以上，落進危險區。',
      build: plotStep({
        x: { min: 0.5, max: 200, log: true, label: '人體電阻（kΩ）', fmt: (v) => String(v) },
        y: { min: 0.1, max: 500, log: true, label: '電流（mA）', fmt: (v) => String(v) },
        params: [{ key: 'R', label: '人體電阻', min: 0.5, max: 200, log: true, value: 100, format: (v) => `${v} kΩ` }],
        draw(g, p) {
          g.fill(() => 500, { from: 0.5, to: 200, color: g.c.bad, alpha: 0.08, base: 50 });
          g.hline(1, { label: '約 1 mA：有感覺' });
          g.hline(15, { label: '約十幾 mA：可能無法放手' });
          g.hline(50, { color: g.c.bad, label: '數十 mA 以上：可能致命' });
          g.curve((R) => V_HOME / R, { label: 'I = 110 V ÷ R', labelAt: 3 });
          g.point(p.R, V_HOME / p.R, { color: g.c.vPos, label: `${(V_HOME / p.R).toFixed(1)} mA` });
        },
        readout: (p) => meter('流過身體的電流', `${(V_HOME / p.R).toFixed(1)} mA`) + eq(`I = V / R = 110 V ÷ ${p.R} kΩ`),
      }),
    },
    {
      title: '電費：一度電是多少？',
      html: `
        <p>電費按用掉的<b>電能</b>計算，單位是「<b>度</b>」：</p>
        <div class="formula">1 度 = 1 kWh = 1000 W × 1 小時 = 3.6 × 10⁶ J</div>
        <p>耗電多少看「功率 × 時間」：1500 W 的電熱水壺煮 10 分鐘，用了 1.5 kW × (1/6) h = 0.25 度；10 W 的 LED 燈要點 25 小時才用掉 0.25 度。</p>
        <p>省電的方向：選功率低、效率高的電器（例如 LED 取代白熾燈），減少待機和不必要的使用時間。</p>`,
      try: '把吹風機的使用時間從 10 分鐘拉到 60 分鐘，看用掉幾度電；再改成 LED 燈比較。',
      build: plotStep({
        x: { min: 0, max: 120, label: '使用時間（分鐘）' },
        y: { min: 0, max: 3, label: '用電（度 = kWh）' },
        params: [
          { key: 'W', label: '電器功率', min: 10, max: 1500, step: 10, value: 1200, format: (v) => `${v} W` },
          { key: 'min', label: '使用時間', min: 0, max: 120, step: 5, value: 10, format: (v) => `${v} 分鐘` },
        ],
        draw(g, p) {
          g.curve((m) => kWh(p.W, m / 60), { label: `${p.W} W`, labelAt: 100 });
          g.curve((m) => kWh(10, m / 60), { color: g.c.good, dash: [5, 4], label: 'LED 10 W', labelAt: 100 });
          g.point(p.min, kWh(p.W, p.min / 60), { label: `${kWh(p.W, p.min / 60).toFixed(2)} 度` });
        },
        readout: (p) => meter('用掉的電能', `${kWh(p.W, p.min / 60).toFixed(3)} 度`) + eq(`${p.W} W × ${p.min} 分鐘 = ${(p.W / 1000).toFixed(2)} kW × ${(p.min / 60).toFixed(2)} h`) + eq(`電流 I = P / V = ${(power(1, p.W) / V_HOME).toFixed(2)} A`),
      }),
    },
  ],
  keyPoints: [
    '家用電路是並聯，各電器電壓相同（臺灣插座 110 V），總電流是各電器電流的和。',
    '過載：總電流超過電線、插座的額定值 → 發熱、可能起火；無熔絲開關或保險絲會切斷電路。',
    '短路：電流不經過用電器直接回去，電阻極小、電流極大，非常危險。',
    '觸電危險取決於流過人體的電流 I = V/R；潮濕時人體電阻小、電流大。接地線與漏電斷路器是重要保護。',
    '電能 = 功率 × 時間；1 度 = 1 kWh = 3.6×10⁶ J。',
  ],
  exam: {
    tests: [
      '計算電器的電流（I = P/V）、判斷同一迴路是否過載。',
      '計算用電度數與電費；比較不同電器的耗電。',
      '用電安全：短路、過載、接地、漏電斷路器、潮濕環境的危險。',
    ],
    traps: [
      '電器標示的是「額定功率」，接在 110 V 才是那個功率。',
      '度是「能量」單位（kWh），不是功率單位。',
      '保險絲／斷路器保護的是「電線」不過熱，不是直接保護人；防觸電要靠接地與漏電斷路器。',
      '並聯電器越多，總電阻越「小」、總電流越「大」。',
    ],
    scope: 'PMc-Vc-1、2：用電安全與電的應用。電器功率、人體電阻與電流危險程度都只是常見的大約值。',
  },
  quiz: [
    { type: 'number', q: '一台 1100 W 的微波爐接在 110 V 的插座上，電流約多少 A？', answer: 1100 / 110, unit: 'A', explain: 'I = P/V = 1100 ÷ 110 = 10 A。' },
    { type: 'number', q: '1500 W 的電熱水壺使用 20 分鐘，用掉多少度電？', answer: kWh(1500, 20 / 60), unit: '度', explain: '1.5 kW × (1/3) h = 0.5 kWh = 0.5 度。' },
    { type: 'choice', q: '為什麼浴室裡使用電器特別危險？', options: ['浴室的電壓比較高', '潮濕使人體電阻變小，觸電時電流較大', '水會讓電器功率變大', '浴室的電是直流電'], answer: 1, explain: 'I = V/R，電壓一樣，電阻變小 → 電流變大。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '一條延長線',
        stem: `<p>某延長線標示「最大負載 15 A、110 V」。小美想同時使用：吹風機 1200 W、電熱水壺 1500 W、筆電 65 W。（電器都接在 110 V。）</p>`,
        items: [
          { type: 'number', q: '三樣電器同時使用時，總電流約為多少 A？（四捨五入到小數第一位）', answer: (1200 + 1500 + 65) / 110, tol: 0.02, unit: 'A', explain: 'I = (1200 + 1500 + 65) ÷ 110 ≈ 25.1 A。' },
          { type: 'single', q: '這樣使用是否安全？', options: ['安全，因為電壓只有 110 V', '不安全，總電流超過延長線的最大負載', '安全，因為電器是並聯的', '不安全，因為筆電功率太大', '安全，延長線越長電流越小'], answer: 1, explain: '25 A > 15 A，延長線過載，會過熱甚至起火。' },
        ],
      },
      {
        type: 'multi', q: '關於家庭用電安全，下列敘述哪些正確？',
        options: ['電器的金屬外殼接地，可以在漏電時讓電流流入大地', '保險絲燒斷後，可以用較粗的銅線代替', '無熔絲開關在電流過大時會自動切斷電路', '用濕手拔插頭比較安全', '同一個插座插太多高功率電器可能造成過載'],
        answer: [0, 2, 4], explain: '用銅線代替保險絲就失去保護（B 錯）；濕手電阻小，更危險（D 錯）。',
      },
      {
        type: 'single', q: '下列哪一個是「能量」的單位？',
        options: ['瓦特（W）', '度（kWh）', '安培（A）', '伏特（V）', '歐姆（Ω）'],
        answer: 1, explain: '度 = 千瓦小時，是功率 × 時間，屬於能量。瓦特是功率單位。',
      },
      {
        type: 'number', q: '一盞 10 W 的 LED 燈每天點 6 小時，30 天共用掉多少度電？',
        answer: kWh(10, 6 * 30), unit: '度', explain: '10 W × 180 h = 1800 Wh = 1.8 度。',
      },
      {
        type: 'single', q: '人不小心同時碰到 110 V 的火線與接地，手乾燥時（電阻約 100 kΩ）與手潮濕時（約 1 kΩ）相比，流過身體的電流約是幾倍？',
        options: ['潮濕時是乾燥時的 1/100', '兩者相同', '潮濕時是乾燥時的 10 倍', '潮濕時是乾燥時的 100 倍', '潮濕時是乾燥時的 1000 倍'],
        answer: 3, explain: 'I = V/R，電阻變為 1/100 → 電流變為 100 倍（約 1.1 mA → 110 mA）。',
      },
    ],
  },
};
