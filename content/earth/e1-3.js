// content/earth/e1-3.js：E1-3 恆星的視運動與太陽系的起源（課綱 EFb-Vc-1、EHa-Vc-1）
import { panel, slider, readout, meter, eq, plotStep, Anim } from '../kit.js';

export const LAT = 25; // 臺北的緯度（°N）
const D = Math.PI / 180;

/** 赤道座標（赤緯 δ、時角 H，度）→ 地平座標（高度角、方位角：由北往東量）。 */
export function toHorizon(dec, H, lat = LAT) {
  const P = [Math.cos(lat * D), 0, Math.sin(lat * D)];        // 天北極方向（x 北、y 西、z 上）
  const m = [-Math.sin(lat * D), 0, Math.cos(lat * D)];       // 天赤道和子午線的交點（南方天空）
  const s = [0, 1, 2].map((i) => Math.sin(dec * D) * P[i] + Math.cos(dec * D) * (Math.cos(H * D) * m[i] + (i === 1 ? Math.sin(H * D) : 0)));
  return { alt: Math.asin(s[2]) / D, az: Math.atan2(-s[1], s[0]) / D };
}

// 北天的幾顆星（赤緯、赤經以「小時」表示；數值取約略值，只用來排出北斗七星的形狀）
const STARS = [
  { n: '北極星', dec: 89.3, ra: 2.5 },
  { n: '天樞', dec: 61.8, ra: 11.06 }, { n: '天璇', dec: 56.4, ra: 11.03 }, { n: '天璣', dec: 53.7, ra: 11.9 }, { n: '天權', dec: 57.0, ra: 12.26 },
  { n: '玉衡', dec: 56.0, ra: 12.9 }, { n: '開陽', dec: 54.9, ra: 13.4 }, { n: '搖光', dec: 49.3, ra: 13.79 },
  { n: '', dec: 70, ra: 15.3 }, { n: '', dec: 75, ra: 18.5 }, { n: '', dec: 66, ra: 20.5 }, { n: '', dec: 60, ra: 0.6 }, { n: '', dec: 63, ra: 3.5 }, { n: '', dec: 45, ra: 5.3 }, { n: '', dec: 40, ra: 9 },
];

/** 面向北方的星空：長時間曝光的星軌。 */
class NorthSky extends Anim {
  constructor(parent) { super(parent, { height: 320, label: '臺北看北方天空的星軌', still: true }); this.hours = 3; this.month = 0; this.clock = 21; }
  /** 某顆星在「第 month 個月後、晚上 clock 點、再過 h 小時」的時角（度）。恆星每天提早約 4 分鐘，等於一個月約 2 小時。 */
  hourAngle(ra, h) { const lst = (this.clock + h + 2 * this.month + 6) % 24; return (lst - ra) * 15; }
  render(ctx, W, H) {
    const c = this.c, horizonY = H - 30, sc = (H - 50) / 70;
    const P = (az, alt) => [W / 2 + az * sc * 1.2, horizonY - alt * sc];
    ctx.fillStyle = '#0e1726'; ctx.fillRect(0, 0, W, horizonY);
    ctx.fillStyle = c.surface2; ctx.fillRect(0, horizonY, W, H - horizonY);
    this.text('北', W / 2, H - 10, { size: 13, weight: 700, align: 'center', color: c.text });
    this.text('東 →', W - 14, H - 10, { size: 11, align: 'right', color: c.muted }); // 面向北方：右手邊是東
    this.text('← 西', 14, H - 10, { size: 11, color: c.muted });
    for (const s of STARS) {
      ctx.strokeStyle = 'rgba(160, 200, 255, 0.55)'; ctx.lineWidth = 1.5; ctx.beginPath();
      let first = true;
      for (let k = 0; k <= 60; k++) {
        const h = (this.hours * k) / 60, { alt, az } = toHorizon(s.dec, this.hourAngle(s.ra, h));
        if (alt < 0 || Math.abs(az) > 85) { first = true; continue; }
        const [x, y] = P(az, alt); if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y);
      }
      ctx.stroke();
      const { alt, az } = toHorizon(s.dec, this.hourAngle(s.ra, this.hours));
      if (alt > 0 && Math.abs(az) < 85) { const [x, y] = P(az, alt); ctx.fillStyle = s.n === '北極星' ? '#ffd76a' : '#e8f0ff'; ctx.beginPath(); ctx.arc(x, y, s.n ? 3 : 2, 0, Math.PI * 2); ctx.fill(); if (s.n === '北極星' || s.n === '天樞') this.text(s.n, x + 6, y - 6, { size: 11, color: '#e8f0ff' }); }
    }
    const pol = toHorizon(89.3, 0);
    this.text(`北極星高度 ≈ ${pol.alt.toFixed(0)}°（= 臺北的緯度）`, 12, 18, { size: 12, color: '#e8f0ff', weight: 700 });
  }
}

export default {
  id: 'E1-3',
  title: '星空的周日、周年運動與太陽系的起源',
  minutes: 11,
  codes: ['EFb-Vc-1', 'EHa-Vc-1'],
  summary: '地球自轉讓星星每天繞北極星轉一圈；地球公轉讓星空每晚提早約 4 分鐘；太陽系由一團旋轉的星雲形成',
  bridge: {
    known: '國中：地球自轉（晝夜）、公轉（四季星座不同）；太陽系的成員',
    added: '周日運動（每小時 15°）與周年運動（每天約 1°、提早約 4 分鐘）；北極星高度 = 當地緯度；太陽星雲說與類地、類木行星的分布',
  },
  steps: [
    {
      title: '周日運動：星星繞北極星轉',
      html: `
        <p>地球由西向東<b>自轉</b>，所以我們看到天上的星星由東向西轉——<b>周日運動</b>：</p>
        <ul>
          <li>在北半球面向北方：星星繞著北極星<b>逆時針</b>旋轉，每小時轉 <b>15°</b>（360° ÷ 24 h）。</li>
          <li>北極星幾乎不動，它的<b>仰角 = 當地緯度</b>（臺北約 25°）。</li>
          <li>離北極星夠近的星永遠不會落到地平線下（拱極星）。</li>
        </ul>
        <p class="note">星軌是把每顆星的赤緯、時角換算成臺北看到的高度角和方位角畫出來的（北斗七星的位置取約略值）。</p>`,
      try: '把曝光時間從 1 小時拉到 12 小時：星軌變成以北極星為中心的圓弧，弧的角度 = 15° × 小時數。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const sky = new NorthSky(visual);
        const out = readout(controls);
        const show = () => { out.set(meter('星軌轉過的角度', `${(sky.hours * 15).toFixed(0)}°`) + eq(`15°/小時 × ${sky.hours} 小時`)); sky.refresh(); };
        slider(controls, { label: '曝光時間', min: 0.5, max: 12, step: 0.5, value: 3, format: (v) => `${v} 小時`, onInput: (v) => { sky.hours = v; show(); } });
        show();
        return () => sky.destroy();
      },
    },
    {
      title: '周年運動：每晚同一時間，星空轉一點點',
      html: `
        <p>地球同時繞太陽<b>公轉</b>。一天裡地球公轉約 1°，所以要多轉約 4 分鐘才能對準同一顆恆星：</p>
        <ul>
          <li>同一顆星每天<b>提早約 4 分鐘</b>升起（一個月約提早 2 小時）。</li>
          <li>每晚同一時間看，星空每天往西偏約 1°，一個月約 30°，一年轉一圈——這是<b>周年運動</b>，也是四季星座不同的原因。</li>
        </ul>
        <p>時間設定為晚上 9 點，只看當下（曝光很短）。</p>`,
      try: '把「幾個月後」從 0 拉到 3：同樣是晚上 9 點，北斗七星繞北極星轉了約 90°。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const sky = new NorthSky(visual); sky.hours = 0.2;
        const out = readout(controls);
        const show = () => { out.set(meter('同一時間，星空轉過', `${sky.month * 30}°`) + eq(`每天約 1°（提早約 4 分鐘）× 30 天 × ${sky.month} 個月`)); sky.refresh(); };
        slider(controls, { label: '幾個月後', min: 0, max: 12, step: 1, value: 0, format: (v) => `${v} 個月`, onInput: (v) => { sky.month = v; show(); } });
        show();
        return () => sky.destroy();
      },
    },
    {
      title: '太陽星雲說：為什麼內側是岩石行星、外側是氣體巨行星',
      html: `
        <p>約 46 億年前，一團旋轉的氣體塵埃雲（<b>太陽星雲</b>）在重力作用下收縮：中心形成太陽，周圍變成扁平的盤，盤中的物質聚集成行星（EHa-Vc-1）。</p>
        <ul>
          <li>靠近太陽溫度高，只有岩石、金屬能凝結 → <b>類地行星</b>（水星、金星、地球、火星）：小、密度大。</li>
          <li>離太陽較遠、溫度低於冰的凝結溫度（<b>雪線</b>）之外，水冰也能凝結，固體材料多，行星長得大、再吸引大量氣體 → <b>類木行星</b>（木星、土星、天王星、海王星）。</li>
        </ul>
        <p>太陽系的成員：太陽、行星、衛星、小行星（主要在火星和木星之間）、彗星等。</p>
        <p class="note">曲線用的是「在太陽照射下的平衡溫度」T ≈ 278 K ÷ √(距離 AU)，只是示意；早期星雲的真實溫度分布更複雜。</p>`,
      try: '找出平衡溫度降到約 170 K（水冰凝結）的位置：大約在小行星帶附近，正好是類地行星與類木行星的分界。',
      build: plotStep({
        x: { min: 0.3, max: 40, log: true, label: '離太陽的距離（AU）', fmt: (v) => String(v) },
        y: { min: 0, max: 520, label: '平衡溫度（K）' },
        params: [{ key: 'r', label: '距離', min: 0.3, max: 40, log: true, value: 1, format: (v) => `${v} AU` }],
        draw(g, p) {
          const T = (r) => 278 / Math.sqrt(r);
          g.hline(170, { label: '水冰凝結約 170 K（雪線）' });
          g.curve(T, { color: g.c.vPos, label: 'T ≈ 278/√r', labelAt: 0.5 });
          const pl = [['水', 0.39], ['金', 0.72], ['地', 1], ['火', 1.52], ['木', 5.2], ['土', 9.5], ['天', 19.2], ['海', 30.1]];
          for (const [n, r] of pl) g.point(r, T(r), { r: 4, label: n, color: r < 2.7 ? g.c.wave2 : g.c.wave });
          g.vline((278 / 170) ** 2, { label: '雪線' });
          g.point(p.r, T(p.r), { color: g.c.vPos });
        },
        readout: (p) => meter(`${p.r} AU 處的平衡溫度`, `${(278 / Math.sqrt(p.r)).toFixed(0)} K`) + eq(`雪線位置：T = 170 K → r = (278/170)² ≈ ${((278 / 170) ** 2).toFixed(1)} AU`),
      }),
    },
  ],
  keyPoints: [
    '周日運動：地球自轉造成星星東升西落，北半球面北看繞北極星逆時針轉，每小時 15°。',
    '北極星的仰角 = 觀測者的緯度。',
    '周年運動：地球公轉造成同一顆星每天提早約 4 分鐘升起，同一時間星空每天轉約 1°。',
    '太陽星雲說：約 46 億年前旋轉星雲收縮形成太陽與行星盤。',
    '雪線內形成岩石的類地行星，雪線外形成巨大的類木行星。',
  ],
  exam: {
    tests: [
      '星軌照片判讀：曝光時間、旋轉方向、北極星位置與緯度。',
      '周日運動與周年運動的成因與速率（15°/h、約 1°/天）。',
      '太陽星雲說如何解釋類地與類木行星的差異；太陽系的成員。',
    ],
    traps: [
      '星軌繞北極星「逆時針」轉（面北看）；每小時 15° 是自轉造成，不是公轉。',
      '星星每天提早約 4 分鐘升起（不是延後）。',
      '北極星不是全天最亮的星；它幾乎不動是因為接近天北極。',
      '類木行星大是因為雪線外固體材料多、能吸引大量氣體，不是因為離太陽遠「重力比較大」。',
    ],
    scope: 'EFb-Vc-1：周日與周年運動；EHa-Vc-1：太陽星雲說與太陽系組成。天球座標的計算不在範圍內（動畫用來畫圖）。',
  },
  quiz: [
    { type: 'number', q: '在北半球拍北方星空的星軌，某顆星的星軌弧度為 60°，曝光時間約幾小時？', answer: 60 / 15, unit: '小時', explain: '每小時轉 15°，60 ÷ 15 = 4 小時。' },
    { type: 'number', q: '在北緯 25° 的地方，北極星的仰角約為幾度？', answer: 25, unit: '°', explain: '北極星仰角 = 觀測者所在的緯度。' },
    { type: 'choice', q: '某顆恆星今晚 9 點升起，大約一個月後，它會在幾點升起？', options: ['晚上 7 點左右', '晚上 9 點', '晚上 11 點左右', '早上 9 點'], answer: 0, explain: '每天提早約 4 分鐘，30 天約提早 2 小時。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '星軌照片',
        stem: '<p>小華在臺灣某地面向北方拍攝星軌，照片中星星繞著一個中心畫出同心圓弧，每段圓弧對應的圓心角約為 45°。</p>',
        items: [
          { type: 'number', q: '這張照片的曝光時間約為幾小時？', answer: 45 / 15, unit: '小時', explain: '45° ÷ 15°/h = 3 小時。' },
          {
            type: 'multi', q: '關於這張照片，下列敘述哪些正確？',
            options: ['圓弧的中心附近是北極星', '星星繞中心逆時針轉動', '星軌是因地球公轉形成的', '若在赤道拍攝，北極星會非常靠近地平線', '星軌越靠近中心，圓弧的角度越小'],
            answer: [0, 1, 3], explain: '星軌是自轉造成（C 錯）；同一張照片所有星軌轉過的角度相同，靠近中心只是圓弧較短（E 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '同一顆恆星每天升起的時間比前一天提早約 4 分鐘，主要原因是？',
        options: ['地軸傾斜', '地球自轉變快', '恆星本身在移動', '月球的引力', '地球繞太陽公轉'],
        answer: 4, explain: '地球每天公轉約 1°，要多轉約 4 分鐘才能再次對準同一顆恆星。',
      },
      {
        type: 'multi', q: '依太陽星雲說，下列敘述哪些合理？',
        options: ['太陽系由一團旋轉的星雲收縮形成', '靠近太陽處溫度高，主要形成岩石質的行星', '類木行星主要由岩石組成，密度很大', '雪線外冰能凝結，固體材料較多', '行星大致在同一個平面上繞太陽公轉，因為原始星雲旋轉後變成扁平的盤'],
        answer: [0, 1, 3, 4], explain: '類木行星主要由氫、氦等氣體與冰組成，密度小（C 錯）。',
      },
      {
        type: 'single', q: '在北緯 40° 觀測，北極星的仰角約為？',
        options: ['0°', '23.5°', '40°', '50°', '90°'],
        answer: 2, explain: '北極星仰角 = 觀測者緯度。',
      },
    ],
  },
};
