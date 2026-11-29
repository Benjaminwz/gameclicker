// content/earth/e6-1.js：E6-1 太陽位置與季節（課綱 EId-Vc-1）
import { meter, eq, plotStep } from '../kit.js';
import { noonAltitude, dayLength, declination, TILT } from '../../sim/earth.js';
import { toHorizon } from './e1-3.js';

const MONTH_DAY = [1, 32, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335];
const dateText = (n) => { let m = 0; while (m < 11 && MONTH_DAY[m + 1] <= n) m++; return `${m + 1} 月 ${n - MONTH_DAY[m] + 1} 日`; };

export default {
  id: 'E6-1',
  title: '太陽位置與季節',
  minutes: 10,
  codes: ['EId-Vc-1'],
  summary: '地軸傾斜 23.5°，太陽直射點一年在南北回歸線間移動：正午太陽高度、晝長、日出方位都跟著變',
  bridge: {
    known: '國中：地軸傾斜、四季成因、晝夜長短變化、夏至冬至',
    added: '正午太陽仰角 = 90° − |緯度 − 太陽直射緯度|；晝長隨季節與緯度的變化；日出日落方位的季節變化',
  },
  steps: [
    {
      title: '正午太陽高度與晝長',
      html: `
        <p>地軸傾斜約 <b>23.5°</b>，地球公轉時，太陽直射點在北回歸線（夏至）和南回歸線（冬至）之間移動，春分、秋分時直射赤道。</p>
        <div class="formula">正午太陽仰角 = 90° − |觀測地緯度 − 太陽直射的緯度|</div>
        <ul>
          <li>臺北（約北緯 25°）：夏至正午太陽約 88.5°，幾乎在頭頂；冬至只有約 41.5°。</li>
          <li>太陽越高，陽光越集中、白天越長 → 越熱。這才是四季的成因，<b>不是</b>地球離太陽遠近（地球在 1 月初反而最靠近太陽）。</li>
          <li>夏至時北半球晝最長，緯度越高晝越長，北極圈以北有永晝。</li>
        </ul>`,
      try: '用臺北的緯度把日期從冬至拉到夏至：正午太陽高度和晝長一起增加。再把緯度調到 66.5°（北極圈）看夏至的晝長。',
      build: plotStep({
        x: { min: 1, max: 365, label: '一年中的第幾天', ticks: [1, 80, 172, 266, 355], fmt: (v) => ({ 1: '1/1', 80: '春分', 172: '夏至', 266: '秋分', 355: '冬至' }[v]) },
        y: { min: 0, max: 100, label: '正午太陽仰角（°）／ 晝長 × 4' },
        params: [
          { key: 'lat', label: '緯度（北）', min: 0, max: 70, step: 0.5, value: 25, format: (v) => `${v}°N` },
          { key: 'n', label: '日期', min: 1, max: 365, step: 1, value: 172, format: (n) => dateText(n) },
        ],
        draw(g, p) {
          g.curve((n) => Math.max(0, noonAltitude(p.lat, declination(n))), { color: g.c.wave2, label: '正午太陽仰角', labelAt: 120 });
          g.curve((n) => dayLength(p.lat, declination(n)) * 4, { color: g.c.wave, label: '晝長（小時 × 4）', labelAt: 300 });
          g.vline(p.n);
          g.point(p.n, Math.max(0, noonAltitude(p.lat, declination(p.n))), { color: g.c.wave2 });
          g.point(p.n, dayLength(p.lat, declination(p.n)) * 4, { color: g.c.wave });
        },
        readout: (p) => { const d = declination(p.n); return meter(`${dateText(p.n)}：太陽直射 ${Math.abs(d).toFixed(1)}°${d >= 0 ? 'N' : 'S'}`, `正午 ${noonAltitude(p.lat, d).toFixed(1)}°`) + eq(`晝長約 ${dayLength(p.lat, d).toFixed(1)} 小時　｜　90° − |${p.lat} − (${d.toFixed(1)})|`); },
      }),
    },
    {
      title: '太陽一天的路徑：日出方位也會變',
      html: `
        <p>太陽每天東升西落，但升起的<b>方位</b>和路徑的高度隨季節改變（EId-Vc-1）：</p>
        <ul>
          <li><b>春分、秋分</b>：太陽從<b>正東</b>升起、<b>正西</b>落下，晝夜約等長。</li>
          <li><b>夏至</b>（北半球）：從<b>東北</b>升起、<b>西北</b>落下，路徑高、白天長。</li>
          <li><b>冬至</b>：從<b>東南</b>升起、<b>西南</b>落下，路徑低、白天短。</li>
        </ul>
        <p>在臺北，太陽正午大多在南方天空；只有在夏至前後，太陽才會幾乎到頭頂（臺北在北回歸線以北一點點，正午太陽永遠不會跑到北方天空）。</p>
        <p class="note">路徑是把太陽的赤緯和時角換算成臺北看到的方位與仰角算出來的（和 E1-3 的星軌用同一個公式）。</p>`,
      try: '比較夏至和冬至：日出點從東北移到東南，路徑的最高點也降低很多。',
      build: plotStep({
        x: { min: 0, max: 360, label: '方位角（北 0°、東 90°、南 180°、西 270°）', ticks: [0, 90, 180, 270, 360], fmt: (v) => ({ 0: '北', 90: '東', 180: '南', 270: '西', 360: '北' }[v]) },
        y: { min: 0, max: 90, label: '仰角（°）' },
        params: [{ key: 'n', label: '日期', min: 1, max: 365, step: 1, value: 172, format: (n) => dateText(n) }],
        draw(g, p) {
          const path = (dec, color, dash) => {
            const pts = [];
            for (let H = -180; H <= 180; H += 2) { const { alt, az } = toHorizon(dec, H, 25); if (alt >= 0) pts.push([(az + 360) % 360, alt]); }
            pts.sort((a, b) => a[0] - b[0]);
            if (pts.length) g.polyline(pts, { color, dash });
          };
          path(TILT, g.c.muted, [4, 4]); path(-TILT, g.c.muted, [4, 4]); path(0, g.c.muted, [2, 4]);
          path(declination(p.n), g.c.wave2);
          g.label('夏至', 175, 86); g.label('冬至', 175, 44);
        },
        readout: (p) => {
          const d = declination(p.n);
          let rise = null; for (let H = -180; H <= 0; H += 0.25) { if (toHorizon(d, H, 25).alt >= 0) { rise = toHorizon(d, H, 25).az; break; } }
          const r = ((rise ?? 90) + 360) % 360;
          return meter('日出方位', `${r.toFixed(0)}°（${r < 85 ? '東偏北' : r > 95 ? '東偏南' : '約正東'}）`) + eq(`太陽直射 ${d.toFixed(1)}°；正午仰角 ${noonAltitude(25, d).toFixed(1)}°`);
        },
      }),
    },
  ],
  keyPoints: [
    '四季成因：地軸傾斜約 23.5°，使太陽直射點在南北回歸線間移動；不是地球與太陽的距離。',
    '正午太陽仰角 = 90° − |緯度 − 太陽直射緯度|；臺北夏至約 88.5°、冬至約 41.5°。',
    '夏至北半球晝最長、緯度越高晝越長；冬至相反；春秋分晝夜約等長。',
    '日出方位：春秋分正東、夏至東北、冬至東南（北半球）。',
  ],
  exam: {
    tests: [
      '計算某地某節氣的正午太陽仰角。',
      '晝長隨緯度、季節的變化；永晝永夜的範圍。',
      '太陽路徑圖、日出方位與影子方向的判讀。',
    ],
    traps: [
      '地球在 1 月初最接近太陽，但北半球是冬天：四季不是距離造成的。',
      '北回歸線以北的地方（例如臺北），正午太陽永遠在南方天空（夏至時接近頭頂）。',
      '夏至太陽從「東北」升起，不是正東。',
    ],
    scope: 'EId-Vc-1：太陽每日位置隨季節改變。太陽路徑的球面換算只用來畫圖。',
  },
  quiz: [
    { type: 'number', q: '臺北（北緯 25°）冬至正午的太陽仰角約為幾度？（冬至太陽直射南緯 23.5°）', answer: noonAltitude(25, -23.5), unit: '°', explain: '90° − |25 − (−23.5)| = 90° − 48.5° = 41.5°。' },
    { type: 'choice', q: '北半球的夏至，太陽大約從哪一個方位升起？', options: ['東北', '正東', '東南', '正北'], answer: 0, explain: '夏至太陽直射北回歸線，從東偏北升起。' },
    { type: 'choice', q: '形成四季最主要的原因是？', options: ['地軸傾斜，使太陽直射點隨公轉移動', '地球和太陽的距離改變', '月球繞地球公轉', '太陽本身的亮度改變'], answer: 0, explain: '地軸傾斜造成太陽高度與晝長的季節變化。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '正午太陽',
        stem: '<p>甲地位於北緯 25°，乙地位於北緯 45°。（夏至太陽直射北緯 23.5°，春分直射赤道）</p>',
        items: [
          { type: 'number', q: '春分時，乙地正午的太陽仰角約為幾度？', answer: noonAltitude(45, 0), unit: '°', explain: '90° − |45 − 0| = 45°。' },
          {
            type: 'multi', q: '夏至這天，下列敘述哪些正確？',
            options: ['甲地正午太陽仰角約 88.5°', '甲地的晝長比乙地短', '乙地正午太陽仰角比甲地低', '兩地的太陽都從東北方升起', '兩地正午時物體的影子都很長'],
            answer: [0, 1, 2, 3], explain: '甲地太陽幾乎在頭頂，影子很短（E 錯）。夏至緯度越高晝越長，所以甲比乙短（B）。',
          },
        ],
      },
      {
        type: 'single', q: '地球在每年 1 月初最接近太陽（近日點），這時北半球卻是冬天。最合理的解釋是？',
        options: ['1 月時地球的自轉變慢', '近日點時太陽的亮度最弱', '四季主要由地軸傾斜造成的太陽高度與晝長變化決定', '1 月時月球擋住了陽光', '地球和太陽的距離完全不影響氣溫'],
        answer: 2, explain: '距離差異只有約 3%，影響遠小於太陽高度與晝長。',
      },
      {
        type: 'single', q: '春分或秋分時，在臺灣看太陽，下列何者正確？',
        options: ['太陽整天都在北方天空', '太陽從東北升起', '太陽從東南升起', '太陽從正東升起、正西落下', '那天沒有白天'],
        answer: 3, explain: '春秋分太陽直射赤道，各地都從正東升起、正西落下，晝夜約等長。',
      },
      {
        type: 'single', q: '冬至時，下列哪一個地區會出現永夜？',
        options: ['整個南半球', '北回歸線附近', '赤道附近', '南極圈以南', '北極圈以北'],
        answer: 4, explain: '冬至太陽直射南回歸線，北極圈以北整天看不到太陽；南極圈以南則是永晝。',
      },
    ],
  },
};
