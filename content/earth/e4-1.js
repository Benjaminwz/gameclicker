// content/earth/e4-1.js：E4-1 大氣的垂直結構與水氣（課綱 EFa-Vc-3、EIb-Vc-1、EIb-Vc-2、EIb-Vc-3）
import { meter, eq, plotStep } from '../kit.js';
import { satDensity, satVapor, relHumidity, dewPoint, pressureAt } from '../../sim/earth.js';

/** 標準大氣的溫度剖面（°C），分層的高度與溫度取常見的大約值。 */
export function atmTemp(z) {
  if (z <= 11) return 15 - 6.5 * z;                    // 對流層：每公里約降 6.5 °C，頂部約 −56.5 °C
  if (z <= 20) return -56.5;                            // 平流層下部：約恆溫
  if (z <= 50) return -56.5 + ((z - 20) * 54) / 30;     // 平流層：臭氧吸收紫外線而增溫，頂部約 −2.5 °C
  if (z <= 85) return -2.5 - ((z - 50) * 84) / 35;      // 中氣層：降溫到約 −86 °C
  return -86.5 + (z - 85) * 4;                          // 增溫層：吸收高能輻射而迅速增溫
}
export const LAYER_OF = (z) => (z <= 11 ? '對流層' : z <= 50 ? '平流層' : z <= 85 ? '中氣層' : '增溫層');

export default {
  id: 'E4-1',
  title: '大氣的垂直結構與水氣',
  minutes: 11,
  codes: ['EFa-Vc-3', 'EIb-Vc-1', 'EIb-Vc-2', 'EIb-Vc-3'],
  summary: '大氣依溫度變化分成四層；空氣能容納的水氣量隨溫度增加，達到飽和就凝結',
  bridge: {
    known: '國中：大氣分層、相對溼度、露點、雲與雨的形成',
    added: '各層溫度變化的原因（對流層地面加熱、平流層臭氧吸收紫外線）；氣壓隨高度遞減；飽和水氣量曲線、相對溼度與露點的判讀',
  },
  steps: [
    {
      title: '大氣分四層：看溫度怎麼變',
      html: `
        <ul>
          <li><b>對流層</b>（地面到約 10–12 km）：地面吸收陽光後加熱空氣，所以越高越冷（平均每公里約 6.5 °C）；有對流，天氣現象幾乎都在這一層。</li>
          <li><b>平流層</b>（到約 50 km）：<b>臭氧吸收紫外線</b>而增溫，越高越暖；大氣穩定、少對流，飛機常在底部飛行。</li>
          <li><b>中氣層</b>（到約 85 km）：越高越冷，是大氣最冷的地方。</li>
          <li><b>增溫層</b>：吸收高能輻射，溫度隨高度迅速增加；極光發生在這裡。</li>
        </ul>
        <p><b>氣壓</b>則一路隨高度減少（約每升高 5.5 km 減為一半），大部分空氣集中在最底下。</p>
        <p class="note">溫度剖面是常見的標準大氣大約值；真實大氣隨緯度、季節而變。</p>`,
      try: '把高度從 0 拉到 100 km：溫度「降、升、降、升」四段。對照右邊氣壓：到 16 km 左右只剩約十分之一。',
      build: plotStep({
        x: { min: -100, max: 40, label: '溫度（°C）' },
        y: { min: 0, max: 100, label: '高度（km）' },
        params: [{ key: 'z', label: '高度', min: 0, max: 100, step: 1, value: 8, format: (v) => `${v} km` }],
        draw(g, p) {
          for (const [z0, z1, name, col] of [[0, 11, '對流層', g.c.wave], [11, 50, '平流層', g.c.good], [50, 85, '中氣層', g.c.wave3], [85, 100, '增溫層', g.c.wave2]]) {
            g.ctx.fillStyle = col; g.ctx.globalAlpha = 0.07; g.ctx.fillRect(g.X(-100), g.Y(z1), g.X(40) - g.X(-100), g.Y(z0) - g.Y(z1)); g.ctx.globalAlpha = 1;
            g.label(name, 18, (z0 + z1) / 2);
          }
          // 曲線是「溫度為橫軸」：用很多點畫折線
          const pts = []; for (let z = 0; z <= 100; z += 0.5) pts.push([atmTemp(z), z]);
          g.polyline(pts, { color: g.c.vPos, width: 2.5 });
          g.point(atmTemp(p.z), p.z, { label: `${atmTemp(p.z).toFixed(0)} °C` });
        },
        readout: (p) => meter(`${p.z} km（${LAYER_OF(p.z)}）`, `${atmTemp(p.z).toFixed(1)} °C`) + eq(`氣壓約 ${pressureAt(p.z).toFixed(p.z > 30 ? 2 : 0)} hPa（地面 1013 hPa 的 ${(pressureAt(p.z) / 10.13).toFixed(1)}%）`),
      }),
    },
    {
      title: '飽和水氣量、相對溼度與露點',
      html: `
        <p>一定氣壓下，<b>氣溫越高，空氣所能容納的水氣越多</b>（飽和水氣量，曲線往上彎）（EIb-Vc-1）。</p>
        <div class="formula">相對溼度 = 實際水氣量 ÷ 該溫度的飽和水氣量 × 100%</div>
        <ul>
          <li>水氣量不變、只把空氣<b>降溫</b>：飽和水氣量變小 → 相對溼度變大。</li>
          <li>降溫到水氣剛好飽和的溫度叫<b>露點</b>；再冷下去，多餘的水氣就凝結成露、霧、雲（或凝固成霜）（EIb-Vc-2）。</li>
          <li>氣溫和露點越接近，相對溼度越高（EIb-Vc-3）。</li>
        </ul>
        <p class="note">飽和曲線用氣象學常用的經驗式（Tetens／Magnus 型）計算。</p>`,
      try: '固定水氣量，把氣溫從 30 °C 慢慢降：點往左水平移動，碰到曲線的位置就是露點，相對溼度變成 100%。',
      build: plotStep({
        x: { min: -10, max: 40, label: '氣溫（°C）' },
        y: { min: 0, max: 55, label: '水氣量（g/m³）' },
        params: [
          { key: 'T', label: '氣溫', min: -10, max: 40, step: 0.5, value: 30, format: (v) => `${v} °C` },
          { key: 'Td', label: '露點（決定水氣量）', min: -10, max: 30, step: 0.5, value: 18, format: (v) => `${v} °C` },
        ],
        draw(g, p) {
          g.fill(satDensity, { color: g.c.wave, alpha: 0.08, from: -10, to: 40 });
          g.curve(satDensity, { label: '飽和水氣量', labelAt: 33 });
          const w = satDensity(Math.min(p.Td, p.T));
          g.hline(w);
          g.point(p.T, w, { label: '目前的空氣' });
          g.point(Math.min(p.Td, p.T), w, { color: g.c.good, label: '露點', align: 'right' });
        },
        readout: (p) => {
          const Td = Math.min(p.Td, p.T);
          return meter('相對溼度', `${relHumidity(p.T, Td).toFixed(0)}%`) + eq(`水氣量 ${satDensity(Td).toFixed(1)} g/m³ ÷ ${p.T} °C 的飽和量 ${satDensity(p.T).toFixed(1)} g/m³`) +
            eq(`露點 ${Td} °C（相對溼度 ${relHumidity(p.T, Td).toFixed(0)}% 反推露點 = ${dewPoint(p.T, relHumidity(p.T, Td)).toFixed(1)} °C）　｜　飽和水氣壓 ${satVapor(p.T).toFixed(1)} hPa`);
        },
      }),
    },
  ],
  keyPoints: [
    '大氣依溫度隨高度的變化分為對流層、平流層、中氣層、增溫層。',
    '對流層越高越冷（地面加熱），有天氣現象；平流層因臭氧吸收紫外線而越高越暖。',
    '氣壓隨高度遞減，大部分空氣集中在低層。',
    '氣溫越高，飽和水氣量越大；相對溼度 = 實際水氣量 ÷ 飽和水氣量。',
    '空氣降溫到露點達到飽和，多餘水氣凝結（或凝固）；氣溫與露點越接近，相對溼度越高。',
  ],
  exam: {
    tests: [
      '大氣溫度剖面圖判讀：各層的高度範圍、溫度變化與原因。',
      '飽和水氣量曲線：求相對溼度、露點；判斷降溫或加水氣後的變化。',
      '生活情境：冷飲杯壁出水、清晨起霧、冷氣房除溼。',
    ],
    traps: [
      '平流層增溫是因為臭氧吸收紫外線，不是因為離太陽比較近。',
      '水氣量不變時，溫度下降，相對溼度「上升」（不是不變）。',
      '相對溼度 100% 不代表水氣量最多：冬天的 100% 可能比夏天的 60% 水氣還少。',
    ],
    scope: 'EFa-Vc-3、EIb-Vc-1～3。溫度剖面與飽和曲線的數值是常用的大約值或經驗式。',
  },
  quiz: [
    { type: 'choice', q: '平流層的氣溫隨高度增加而上升，主要原因是？', options: ['臭氧吸收太陽的紫外線', '離太陽比較近', '空氣密度比較大', '有較多的雲'], answer: 0, explain: '平流層中的臭氧吸收紫外線而加熱空氣。' },
    { type: 'number', q: '某空氣的水氣量為 10 g/m³，當時溫度的飽和水氣量為 25 g/m³，相對溼度是百分之多少？', answer: (10 / 25) * 100, unit: '%', explain: '10 ÷ 25 × 100% = 40%。' },
    { type: 'choice', q: '一團空氣的水氣量不變，溫度由 30 °C 降到 20 °C（仍未飽和），相對溼度如何變化？', options: ['變大', '變小', '不變', '先變小再變大'], answer: 0, explain: '溫度降低 → 飽和水氣量變小 → 相對溼度變大。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於大氣的垂直結構，下列敘述哪些正確？',
        options: ['對流層中，溫度大致隨高度增加而降低', '天氣現象主要發生在對流層', '平流層因臭氧吸收紫外線，溫度隨高度增加而升高', '中氣層是大氣中溫度最高的一層', '氣壓隨高度增加而增加'],
        answer: [0, 1, 2], explain: '中氣層頂部是大氣最冷的地方（D 錯）；氣壓隨高度遞減（E 錯）。',
      },
      {
        type: 'group', title: '飽和水氣量',
        stem: '<p>下表為不同氣溫的飽和水氣量（g/m³，取兩位有效數字的大約值）：</p>',
        figure(box) { box.innerHTML = `<table><thead><tr><th>氣溫（°C）</th>${[10, 15, 20, 25, 30].map((t) => `<th>${t}</th>`).join('')}</tr></thead><tbody><tr><th>飽和水氣量</th>${[10, 15, 20, 25, 30].map((t) => `<td>${satDensity(t).toFixed(1)}</td>`).join('')}</tr></tbody></table>`; },
        items: [
          { type: 'number', q: '某時氣溫 30 °C、水氣量 15.4 g/m³，相對溼度約為百分之多少？（四捨五入到整數）', answer: (15.4 / satDensity(30)) * 100, tol: 0.03, unit: '%', explain: `15.4 ÷ ${satDensity(30).toFixed(1)} × 100% ≈ 51%。` },
          { type: 'single', q: '承上，這團空氣的露點約為多少？', options: ['約 10 °C', '約 15 °C', '約 18 °C', '約 25 °C', '約 30 °C'], answer: 2, explain: `水氣量 15.4 g/m³ 介於 15 °C（${satDensity(15).toFixed(1)}）與 20 °C（${satDensity(20).toFixed(1)}）之間，約 18 °C 時飽和。` },
          { type: 'single', q: '若這團空氣冷卻到 10 °C，每立方公尺約會凝結出多少克的水？', options: ['約 6 g', '約 9 g', '約 15 g', '約 0 g', '約 30 g'], answer: 0, explain: `10 °C 時最多只能容納 ${satDensity(10).toFixed(1)} g/m³，凝結 15.4 − ${satDensity(10).toFixed(1)} ≈ ${(15.4 - satDensity(10)).toFixed(1)} g。` },
        ],
      },
      {
        type: 'single', q: '夏天從冰箱拿出冰飲料，杯子外壁很快出現水珠。主要原因是？',
        options: ['杯子吸收了空氣中的熱', '飲料從杯子裡滲出來', '冰塊融化的水蒸發', '空氣中的氧氣變成水', '杯子附近的空氣被冷卻到露點以下，水氣凝結'],
        answer: 4, explain: '杯壁很冷，緊貼的空氣降溫到露點以下，水氣凝結成水珠。',
      },
      {
        type: 'single', q: '下列哪一個情況的相對溼度最高？',
        options: ['氣溫 25 °C、露點 24 °C', '氣溫 30 °C、露點 20 °C', '氣溫 20 °C、露點 5 °C', '氣溫 35 °C、露點 20 °C', '氣溫 15 °C、露點 0 °C'],
        answer: 0, explain: '氣溫與露點越接近，相對溼度越高（差 1 °C 時接近飽和）。',
      },
    ],
  },
};
