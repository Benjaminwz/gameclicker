// content/earth/e1-2.js：E1-2 星等與恆星的顏色（課綱 EEd-Vc-2、EEd-Vc-4）
import { readout, meter, eq, plotStep } from '../kit.js';
import { planck, wienPeak, brightnessRatio, absMag } from '../../sim/earth.js';
import { wavelengthRGB } from '../../sim/waves.js';

/** 黑體的「顏色」：把可見光每個波長的強度乘上那個顏色加起來（只用來上色）。 */
export function starColor(T) {
  let r = 0, g = 0, b = 0;
  for (let nm = 400; nm <= 700; nm += 10) { const w = planck(nm * 1e-9, T), c = wavelengthRGB(nm); r += w * c[0]; g += w * c[1]; b += w * c[2]; }
  const m = Math.max(r, g, b);
  return [r, g, b].map((v) => Math.round((255 * v) / m));
}

export const STARS = [
  { name: '參宿四（紅）', T: 3500 }, { name: '太陽', T: 5800 }, { name: '天狼星', T: 9900 }, { name: '參宿七（藍白）', T: 12000 },
];

export default {
  id: 'E1-2',
  title: '星等與恆星的顏色',
  minutes: 11,
  codes: ['EEd-Vc-2', 'EEd-Vc-4'],
  summary: '星等越小越亮，每差 5 等亮度差 100 倍；恆星顏色反映表面溫度：藍白熱、紅冷',
  bridge: {
    known: '國中：恆星會發光、太陽是恆星；P3-6：可見光的波長與顏色',
    added: '視星等與絕對星等；星等差與亮度比（100^(Δm/5)）；黑體輻射與維因定律：顏色 → 表面溫度',
  },
  steps: [
    {
      title: '恆星的顏色就是溫度計',
      html: `
        <p>恆星發出的光很接近<b>黑體輻射</b>：溫度決定各種波長的強度分布。溫度越高：</p>
        <ul>
          <li>整體發光越強（每個波長都更亮）。</li>
          <li>最強的波長往<b>短波長</b>移（維因定律）：</li>
        </ul>
        <div class="formula">λmax = 2.9 × 10⁻³ m·K ÷ T</div>
        <p>所以<b>藍白色的恆星表面溫度高</b>（上萬 K），<b>紅色的恆星溫度低</b>（約 3000 K），太陽約 5800 K，最亮在約 500 nm 的綠藍色附近（看起來偏白黃）。</p>
        <p class="note">曲線是用普朗克黑體輻射公式算的；色塊是把可見光各波長依強度混合的大約顏色。</p>`,
      try: '把溫度從 3000 K 拉到 12000 K：峰值從紅外線一路移到紫外線那側，色塊從橘紅變藍白。',
      build: plotStep({
        x: { min: 100, max: 2000, label: '波長（nm）' },
        y: { min: 0, max: 1.05, label: '相對強度' },
        params: [{ key: 'T', label: '表面溫度', min: 2500, max: 15000, step: 100, value: 5800, format: (v) => `${v} K` }],
        draw(g, p) {
          const ref = planck(wienPeak(15000), 15000);
          g.fill(() => 1.05, { from: 380, to: 750, color: g.c.good, alpha: 0.07 });
          g.label('可見光', 470, 1.0);
          for (const s of [3500, 5800, 12000]) if (s !== p.T) g.curve((nm) => planck(nm * 1e-9, s) / ref, { color: g.c.muted, width: 1, dash: [4, 4] });
          g.curve((nm) => planck(nm * 1e-9, p.T) / ref, { color: g.c.vPos, width: 2.5 });
          const pk = wienPeak(p.T) * 1e9;
          g.vline(pk, { label: `峰值 ${pk.toFixed(0)} nm` });
          const [r, gg, b] = starColor(p.T);
          g.ctx.fillStyle = `rgb(${r},${gg},${b})`; g.ctx.beginPath(); g.ctx.arc(g.W - 60, 60, 26, 0, Math.PI * 2); g.ctx.fill();
        },
        readout: (p) => meter('最強的波長 λmax', `${(wienPeak(p.T) * 1e9).toFixed(0)} nm`) + eq(`λmax = 2.898×10⁻³ ÷ ${p.T} m　｜　${STARS.map((s) => `${s.name} 約 ${s.T} K`).join('、')}`),
      }),
    },
    {
      title: '星等：越小越亮，差 5 等就差 100 倍',
      html: `
        <p>古希臘人把最亮的星叫 1 等、肉眼勉強看得到的叫 6 等。現代定義：</p>
        <div class="formula">星等每差 5 等，亮度差 100 倍；每差 1 等，差 100^(1/5) ≈ 2.5 倍</div>
        <ul>
          <li><b>星等越小越亮</b>，可以是負的（天狼星約 −1.5、太陽約 −26.7）。</li>
          <li><b>視星等 m</b>：我們在地球上看到的亮度。近的暗星也可能看起來很亮。</li>
          <li><b>絕對星等 M</b>：假設把恆星放在 10 秒差距（約 32.6 光年）處的視星等，代表恆星真正的發光能力（光度）。</li>
        </ul>
        <div class="formula">m − M = 5 log₁₀(d / 10 pc)</div>
        <p class="note">太陽的絕對星等約 4.8：放到 32.6 光年外，只是一顆普通的暗星。</p>`,
      try: '比較 1 等星和 6 等星：亮度差 100 倍。再試試把一顆星（M = 0）移到 100 秒差距外，它的視星等變成幾等？',
      build: plotStep({
        x: { min: 1, max: 1000, log: true, label: '距離（秒差距 pc）', fmt: (v) => String(v) },
        y: { min: -6, max: 16, label: '視星等 m（越小越亮）' },
        params: [
          { key: 'dm', label: '兩星的星等差', min: 0, max: 10, step: 1, value: 5, format: (v) => `${v} 等` },
          { key: 'M', label: '恆星的絕對星等 M', min: -5, max: 10, step: 0.5, value: 4.8, format: (v) => `${v}` },
          { key: 'd', label: '距離', min: 1, max: 1000, log: true, value: 10, format: (v) => `${v} pc` },
        ],
        draw(g, p) {
          g.curve((d) => p.M + 5 * Math.log10(d / 10), { label: `M = ${p.M} 的星`, labelAt: 300 });
          g.hline(6, { label: '肉眼極限約 6 等' });
          g.vline(10, { label: '10 pc：m = M' });
          g.point(p.d, p.M + 5 * Math.log10(p.d / 10), { label: `m = ${(p.M + 5 * Math.log10(p.d / 10)).toFixed(1)}` });
        },
        readout: (p) => meter(`差 ${p.dm} 等的亮度比`, `${brightnessRatio(p.dm).toFixed(p.dm < 3 ? 2 : 0)} 倍`) + eq(`100^(${p.dm}/5)`) + eq(`在 ${p.d} pc 處的視星等 m = M + 5 log(d/10) = ${(p.M + 5 * Math.log10(p.d / 10)).toFixed(2)}；反推 M = ${absMag(p.M + 5 * Math.log10(p.d / 10), p.d).toFixed(1)}`),
      }),
    },
  ],
  keyPoints: [
    '恆星顏色反映表面溫度：藍白色最熱、紅色最冷；太陽約 5800 K。',
    '維因定律：λmax = 2.9×10⁻³ m·K ÷ T，溫度越高，最強波長越短。',
    '星等越小越亮；每差 5 等亮度差 100 倍，差 1 等約 2.5 倍。',
    '視星等：在地球看到的亮度；絕對星等：放在 10 pc 處的星等，代表真正的發光能力。',
    'm − M 越大，恆星越遠（距離模數）。',
  ],
  exam: {
    tests: [
      '由恆星顏色或光譜峰值判斷表面溫度高低；黑體輻射曲線判讀。',
      '星等與亮度比的換算；比較視星等與絕對星等，判斷距離遠近（以 10 pc 為界）。',
      '常與 P6-2 光譜、P3-2 紅移一起出題組。',
    ],
    traps: [
      '星等「越小」越亮，負的星等比正的亮。',
      '視星等亮不代表恆星本身發光強，可能只是近（太陽）。',
      '若 m < M，表示恆星比 10 pc 近；m > M 則比 10 pc 遠。',
      '紅色的恆星表面溫度「低」；顏色不是由距離決定的。',
    ],
    scope: 'EEd-Vc-2、4：視星等與絕對星等、恆星顏色與表面溫度。赫羅圖等屬選修地科。',
  },
  quiz: [
    { type: 'number', q: '1 等星的亮度是 6 等星的幾倍？', answer: brightnessRatio(5), unit: '倍', explain: '差 5 等，亮度差 100 倍。' },
    { type: 'choice', q: '甲星呈藍白色、乙星呈紅色，表面溫度何者較高？', options: ['甲', '乙', '一樣', '無法判斷'], answer: 0, explain: '溫度越高，輻射峰值越偏短波長（藍）。' },
    { type: 'choice', q: '某恆星的視星等 m = 2，絕對星等 M = 5，它距離我們？', options: ['小於 10 秒差距', '等於 10 秒差距', '大於 10 秒差距', '無法判斷'], answer: 0, explain: 'm < M 表示它看起來比放在 10 pc 時更亮 → 比 10 pc 近。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '四顆恆星',
        stem: '<p>下表是四顆恆星的資料：</p>',
        figure(box) { box.innerHTML = `<table><thead><tr><th>恆星</th><th>視星等 m</th><th>絕對星等 M</th><th>顏色</th></tr></thead><tbody><tr><td>甲</td><td>1</td><td>−4</td><td>藍白</td></tr><tr><td>乙</td><td>1</td><td>5</td><td>黃</td></tr><tr><td>丙</td><td>6</td><td>1</td><td>紅</td></tr><tr><td>丁</td><td>−1</td><td>−1</td><td>白</td></tr></tbody></table>`; },
        items: [
          { type: 'single', q: '在地球上看起來最亮的是哪一顆？', options: ['甲', '乙', '丙', '丁', '甲和乙一樣亮且最亮'], answer: 3, explain: '視星等最小（−1）的丁看起來最亮。' },
          { type: 'single', q: '本身發光能力（光度）最大的是哪一顆？', options: ['丙', '乙', '甲', '丁', '無法判斷'], answer: 2, explain: '絕對星等最小（−4）的甲光度最大。' },
          {
            type: 'multi', q: '下列推論哪些正確？',
            options: ['丁距離我們恰為 10 秒差距', '乙比 10 秒差距近', '丙的表面溫度最低', '甲看起來的亮度是丙的 100 倍', '甲比乙近'],
            answer: [0, 1, 2, 3], explain: '丁 m = M（A）；乙 m < M（B）；紅色最冷（C）；甲 1 等、丙 6 等差 5 等 = 100 倍（D）；甲、乙視星等相同，但甲光度大很多，所以甲其實比乙「遠」（E 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '某恆星輻射最強的波長約 290 nm，依維因定律（λmax T ≈ 2.9 × 10⁻³ m·K），表面溫度約為？',
        options: ['1000 K', '5000 K', '10000 K', '29000 K', '100 K'],
        answer: 2, explain: 'T = 2.9×10⁻³ ÷ 290×10⁻⁹ = 10000 K。',
      },
      {
        type: 'multi', q: '關於星等，下列敘述哪些正確？',
        options: ['星等的數值越小，表示越亮', '星等可以是負數', '星等差 1 等，亮度差約 2.5 倍', '視星等越小的恆星，發光能力一定越大', '絕對星等是把恆星放在 1 光年處的視星等'],
        answer: [0, 1, 2], explain: '視星等也受距離影響（D 錯）；絕對星等是放在 10 秒差距（約 32.6 光年）處（E 錯）。',
      },
      {
        type: 'number', q: '甲星的視星等為 2，乙星為 7。甲看起來的亮度是乙的幾倍？',
        answer: brightnessRatio(5), unit: '倍', explain: '差 5 等 → 100 倍。',
      },
    ],
  },
};
