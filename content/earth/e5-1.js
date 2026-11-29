// content/earth/e5-1.js：E5-1 海水的鹽度與溫度（課綱 EFa-Vc-4、EFa-Vc-5）
import { meter, eq, plotStep } from '../kit.js';

/** 表層海水的鹽量不變、水量改變：S = S₀ × D / (D + 降水 + 河水 − 蒸發)。D 是混合層的水深（mm）。 */
export const salinityAfter = (S0, { E, P, R, D = 50000 }) => (S0 * D) / (D + P + R - E);

/** 不同緯度的海水溫度剖面（示意）：表層溫度、混合層、斜溫層、深層冷水。深度 m → 溫度 °C。 */
export function oceanTemp(depth, lat) {
  const Ts = 28 - 0.45 * Math.abs(lat) - 0.003 * lat * lat;   // 表層溫度：低緯暖、高緯冷
  const Tdeep = 2;
  const mixed = 50, thermoBottom = 1000;
  const surf = Math.max(Ts, Tdeep);
  if (depth <= mixed) return surf;
  if (depth >= thermoBottom) return Tdeep;
  const f = (depth - mixed) / (thermoBottom - mixed);
  return Tdeep + (surf - Tdeep) * Math.exp(-4 * f) * (1 - f);
}

export default {
  id: 'E5-1',
  title: '海水的鹽度與溫度',
  minutes: 9,
  codes: ['EFa-Vc-4', 'EFa-Vc-5'],
  summary: '表層鹽度由蒸發、降水和河水決定；海水溫度隨深度先急降（斜溫層）再趨近 2 °C 左右',
  bridge: {
    known: '國中：海水含鹽、平均鹽度約 35‰；水循環',
    added: '影響表層鹽度的因素（蒸發 vs 降水、河水、結冰融冰）；海水的垂直溫度結構（混合層、斜溫層、深層）與緯度的關係',
  },
  steps: [
    {
      title: '表層鹽度：蒸發加鹽，降水與河水稀釋',
      html: `
        <p>海水的平均鹽度約 <b>35‰</b>（每公斤海水約含 35 公克鹽類）。表層鹽度主要受下列因素影響（EFa-Vc-4）：</p>
        <ul>
          <li><b>蒸發</b>：帶走水、留下鹽 → 鹽度升高。</li>
          <li><b>降水</b>、<b>河水注入</b>：加入淡水 → 鹽度降低。</li>
          <li>（高緯度）海水結冰時把鹽排出 → 升高；冰融化 → 降低。</li>
        </ul>
        <p>所以副熱帶（約南北緯 20°–30°）高壓下沉、晴朗少雨、蒸發旺盛，表層鹽度最高；赤道附近雨多、河口附近有河水，鹽度較低。</p>
        <p class="note">這個「盒子模型」假設上層 50 m 的海水鹽量不變，只有水量改變。</p>`,
      try: '把蒸發調大、降水調小（副熱帶的情況）：鹽度升高。再加大河水注入（河口）：鹽度明顯下降。',
      build: plotStep({
        x: { min: -2000, max: 2000, label: '淨淡水加入（降水 + 河水 − 蒸發，mm）' },
        y: { min: 32, max: 38, label: '表層鹽度（‰）' },
        params: [
          { key: 'E', label: '蒸發', min: 0, max: 2000, step: 50, value: 1200, format: (v) => `${v} mm` },
          { key: 'P', label: '降水', min: 0, max: 2000, step: 50, value: 600, format: (v) => `${v} mm` },
          { key: 'R', label: '河水注入', min: 0, max: 1500, step: 50, value: 0, format: (v) => `${v} mm` },
        ],
        draw(g, p) {
          g.curve((net) => salinityAfter(35, { E: 0, P: net, R: 0 }), { label: 'S = 35 × D/(D + 淨淡水)', labelAt: -1200 });
          g.hline(35, { label: '起始 35‰' });
          const net = p.P + p.R - p.E;
          g.point(net, salinityAfter(35, p), { label: `${salinityAfter(35, p).toFixed(2)}‰` });
        },
        readout: (p) => meter('表層鹽度', `${salinityAfter(35, p).toFixed(2)}‰`) + eq(`淨淡水 = ${p.P} + ${p.R} − ${p.E} = ${p.P + p.R - p.E} mm（混合層水深 50 m = 50000 mm）`),
      }),
    },
    {
      title: '海水溫度的垂直結構',
      html: `
        <p>海水溫度隨深度和緯度變化（EFa-Vc-5）：</p>
        <ul>
          <li><b>混合層</b>：表層被風浪攪拌，溫度上下差不多。</li>
          <li><b>斜溫層</b>：溫度隨深度<b>急速下降</b>的一層。</li>
          <li><b>深層</b>：終年冰冷、約 2–4 °C，全球都差不多。</li>
        </ul>
        <p>低緯度表層暖、和深層溫差大，斜溫層明顯；高緯度表層本來就冷，幾乎沒有斜溫層。</p>
        <p class="note">剖面是示意模型（表層溫度隨緯度變化、斜溫層約在 50–1000 m），不是觀測資料。</p>`,
      try: '把緯度從 0° 拉到 60°：表層溫度下降，曲線變直，斜溫層不見了。',
      build: plotStep({
        x: { min: 0, max: 30, label: '水溫（°C）' },
        y: { min: -2000, max: 0, label: '深度（m）', fmt: (v) => String(-v) },
        params: [{ key: 'lat', label: '緯度', min: 0, max: 70, step: 5, value: 10, format: (v) => `${v}°` }],
        draw(g, p) {
          const pts = []; for (let d = 0; d <= 2000; d += 10) pts.push([oceanTemp(d, p.lat), -d]);
          g.polyline(pts, { color: g.c.vPos, width: 2.5 });
          const ref = []; for (let d = 0; d <= 2000; d += 10) ref.push([oceanTemp(d, 60), -d]);
          if (p.lat !== 60) g.polyline(ref, { color: g.c.muted, dash: [4, 4] });
          g.hline(-50, { label: '混合層底' }); g.hline(-1000, { label: '斜溫層底' });
        },
        readout: (p) => meter(`緯度 ${p.lat}° 的表層水溫`, `${oceanTemp(0, p.lat).toFixed(1)} °C`) + eq(`深層約 ${oceanTemp(1500, p.lat).toFixed(0)} °C；表層與深層溫差 ${(oceanTemp(0, p.lat) - oceanTemp(1500, p.lat)).toFixed(1)} °C（虛線：緯度 60°）`),
      }),
    },
  ],
  keyPoints: [
    '海水平均鹽度約 35‰。',
    '表層鹽度：蒸發、結冰使鹽度升高；降水、河水、融冰使鹽度降低。',
    '副熱帶海域蒸發旺盛、降水少，表層鹽度最高；赤道與河口較低。',
    '海水溫度垂直分層：混合層、斜溫層（溫度急降）、深層冷水（約 2–4 °C）。',
    '低緯度斜溫層明顯，高緯度表層冷、幾乎沒有斜溫層。',
  ],
  exam: {
    tests: [
      '由蒸發量、降水量、河流分布判斷表層鹽度的高低。',
      '海水溫度剖面圖判讀：混合層、斜溫層、緯度差異。',
      '鹽度與溫度一起影響海水密度（深層環流的背景）。',
    ],
    traps: [
      '赤道最熱但不是鹽度最高（雨多）；副熱帶才是。',
      '結冰時鹽度「升高」（冰排鹽），融冰時降低。',
      '深層海水不論緯度都很冷。',
    ],
    scope: 'EFa-Vc-4、5：表層鹽度的影響因素、海水溫度的分布。盒子模型與溫度剖面為示意。',
  },
  quiz: [
    { type: 'choice', q: '下列哪一個海域的表層鹽度最可能最高？', options: ['副熱帶高壓下、少雨多蒸發的海域', '赤道多雨的海域', '大河的河口', '冰山融化的高緯海域'], answer: 0, explain: '蒸發多、降水少 → 鹽度高。' },
    { type: 'number', q: '50 m 深（50000 mm）、鹽度 35‰ 的表層海水，若淨蒸發掉 1000 mm 的水（鹽量不變），鹽度約變成多少 ‰？', answer: salinityAfter(35, { E: 1000, P: 0, R: 0 }), tol: 0.005, unit: '‰', explain: 'S = 35 × 50000 ÷ 49000 ≈ 35.7‰。' },
    { type: 'choice', q: '海水中溫度隨深度急速下降的那一層稱為？', options: ['斜溫層', '混合層', '深層', '對流層'], answer: 0, explain: '混合層下方溫度急降的一層是斜溫層。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '下列哪些因素會使表層海水的鹽度降低？',
        options: ['大量降雨', '河水注入', '海冰融化', '強烈蒸發', '海水結冰'],
        answer: [0, 1, 2], explain: '蒸發與結冰會使鹽度升高。',
      },
      {
        type: 'group', title: '海水溫度剖面',
        stem: '<p>甲、乙兩地的海水溫度剖面：甲地表層 28 °C，50 m 以下溫度迅速下降，1000 m 以下約 3 °C；乙地表層 4 °C，往下幾乎不變，深層約 2 °C。</p>',
        items: [
          { type: 'single', q: '甲、乙兩地最可能分別位於？', options: ['兩地都在赤道', '甲：高緯度；乙：低緯度', '甲：低緯度；乙：高緯度', '兩地都在極區', '無法判斷'], answer: 2, explain: '甲表層暖、斜溫層明顯 → 低緯度；乙表層冷、無斜溫層 → 高緯度。' },
          {
            type: 'multi', q: '下列敘述哪些正確？',
            options: ['甲地 50～1000 m 為斜溫層', '乙地幾乎沒有斜溫層', '深層海水的溫度兩地差異很大', '甲地表層的混合層是因風浪攪拌形成', '甲地的深層水溫比表層高'],
            answer: [0, 1, 3], explain: '深層兩地都約 2–3 °C（C 錯）；深層比表層冷（E 錯）。',
          },
        ],
      },
      {
        type: 'number', q: '表層 50 m（50000 mm）的海水原本鹽度 35‰。一場颱風帶來 2500 mm 的降雨並充分混合（鹽量不變、不計蒸發），鹽度約變成多少 ‰？',
        answer: salinityAfter(35, { E: 0, P: 2500, R: 0 }), tol: 0.005, unit: '‰', explain: 'S = 35 × 50000 ÷ 52500 ≈ 33.3‰。',
      },
      {
        type: 'single', q: '赤道附近海面溫度最高，但表層鹽度並不是全球最高，主要原因是？',
        options: ['赤道附近海水比較深', '赤道附近完全沒有蒸發', '赤道附近海水結冰', '赤道附近沒有河流', '赤道附近降雨量多，稀釋了表層海水'],
        answer: 4, explain: '赤道附近對流旺盛、降雨多；副熱帶才是蒸發 > 降水、鹽度最高的地方。',
      },
    ],
  },
};
