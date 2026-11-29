// content/inquiry/x1-2.js：X1-2 數據、論證與模型（學習表現 pa-Vc-1、pa-Vc-2、tr-Vc-1、tc-Vc-1、tm-Vc-1、an-Vc-1）
import { meter, eq, plotStep } from '../kit.js';
import { pendulumT, g0 } from '../../sim/mechanics.js';
import { rng } from '../../sim/bio.js';
import { normal } from './x1-1.js';

// ── 線性化：T 對 L 是曲線，T² 對 L 是直線（斜率 4π²/g）──
export const LENGTHS = [0.2, 0.4, 0.6, 0.8, 1.0, 1.2];
export function pendulumData(seed = 21) {
  const rand = rng(seed);
  return LENGTHS.map((L) => ({ L, T: pendulumT(L, 5) + 0.004 * normal(rand) }));
}
/** 通過原點的最小平方法直線 y = kx：k = Σxy ÷ Σx²。 */
export const slopeThroughOrigin = (pts) => pts.reduce((a, [x, y]) => a + x * y, 0) / pts.reduce((a, [x]) => a + x * x, 0);

// ── 相關不等於因果：氣溫同時影響冰品銷量與溺水人數（示範用的模擬數據）──
export function summerData(seed = 33, n = 300) {
  const rand = rng(seed);
  return Array.from({ length: n }, () => {
    const T = 15 + 20 * rand();
    return { T, ice: 40 + 6 * T + 12 * normal(rand), drown: Math.max(0, 0.2 * (T - 15) + 0.8 * normal(rand)) };
  });
}
/** 皮爾森相關係數 r：−1 ～ 1，越接近 ±1 越像一條直線。 */
export function corr(xs, ys) {
  const n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { const dx = xs[i] - mx, dy = ys[i] - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy; }
  return sxy / Math.sqrt(sxx * syy);
}

export default {
  id: 'X1-2',
  title: '數據、論證與模型',
  minutes: 11,
  codes: ['pa-Vc-1', 'pa-Vc-2', 'tr-Vc-1', 'tc-Vc-1', 'tm-Vc-1', 'an-Vc-1'],
  summary: '把數據畫成直線找出規律、分辨相關與因果、知道模型在哪裡會失準',
  bridge: {
    known: 'X1-1：變因與誤差；P2-1：伽利略用實驗與數學推論',
    added: '選擇適當的座標把曲線變直線、由斜率求物理量；相關係數與第三變因；模型的假設與適用範圍；科學知識會隨證據修正',
  },
  steps: [
    {
      title: '把曲線變直線：由斜率算出 g',
      html: `
        <p>單擺的週期 T 和擺長 L 畫成圖是一條彎曲的線，很難看出關係。理論告訴我們 T = 2π√(L/g)，兩邊平方：</p>
        <div class="formula">T² = (4π²/g) × L　→　以 T² 對 L 作圖應是通過原點的直線，斜率 = 4π²/g</div>
        <p>選對座標讓數據變成直線（<b>線性化</b>），就能用斜率求出物理量，也能看出數據是否符合理論（pa-Vc-1、tr-Vc-1）。</p>
        <p class="note">數據由單擺公式加上小小的隨機誤差模擬；直線用通過原點的最小平方法求斜率。</p>`,
      try: '先看 T 對 L：一條彎線。切換成 T² 對 L：點幾乎排成直線，由斜率算出的 g 接近 9.8 m/s²。',
      build: plotStep({
        x: { min: 0, max: 1.3, label: '擺長 L（m）' },
        y: (p) => (p.sq ? { min: 0, max: 5.5, label: 'T²（s²）' } : { min: 0, max: 2.5, label: '週期 T（s）' }),
        toggles: [{ key: 'sq', label: '縱軸改成 T²', value: false }],
        draw(g, p) {
          const d = pendulumData(), pts = d.map((r) => [r.L, p.sq ? r.T ** 2 : r.T]);
          pts.forEach(([x, y]) => g.point(x, y, { r: 4.5 }));
          if (p.sq) { const k = slopeThroughOrigin(pts); g.curve((L) => k * L, { color: g.c.vPos, label: `斜率 ${k.toFixed(3)} s²/m`, labelAt: 1.1 }); }
        },
        readout: (p) => { const d = pendulumData(), k = slopeThroughOrigin(d.map((r) => [r.L, r.T ** 2])); return p.sq ? meter('由斜率算出的 g', `${((4 * Math.PI ** 2) / k).toFixed(2)} m/s²`) + eq(`g = 4π² ÷ 斜率 = 39.48 ÷ ${k.toFixed(3)}（理論值 ${g0}）`) : meter('T 對 L', '彎曲：看不出比例關係') + eq('L 變 4 倍，T 只變 2 倍 → 試試平方'); },
      }),
    },
    {
      title: '相關不等於因果',
      html: `
        <p>夏天冰品賣得多的日子，溺水的人也比較多——兩者<b>相關</b>。但吃冰會造成溺水嗎？其實兩者都受<b>氣溫</b>（第三變因）影響：天熱，吃冰的人多、去游泳的人也多。</p>
        <ul>
          <li><b>相關係數 r</b>：−1 到 1，越接近 ±1，兩個量越接近直線關係；0 表示沒有直線關係。</li>
          <li>要主張因果，最好用<b>控制變因</b>的實驗；只有觀察數據時，要想想是否有第三變因（tc-Vc-1、pa-Vc-2）。</li>
        </ul>
        <p class="note">300 天的數據是模擬的：冰品銷量與溺水人數都只由氣溫加上隨機變化產生，兩者之間沒有直接關係。</p>`,
      try: '看全部 300 天：r 約 0.75。勾選「只看氣溫 28～30 °C 的日子」：氣溫幾乎固定後，r 降到接近 0。',
      build: plotStep({
        x: { min: 100, max: 280, label: '冰品銷量（支）' },
        y: { min: 0, max: 7, label: '溺水事件（件）' },
        toggles: [{ key: 'fix', label: '只看氣溫 28～30 °C 的日子', value: false }],
        draw(g, p) {
          const d = summerData();
          d.forEach((r) => { const inBand = r.T >= 28 && r.T <= 30; if (!p.fix || inBand) g.point(r.ice, r.drown, { r: 3, color: p.fix ? g.c.vPos : `hsl(${220 - (r.T - 15) * 10}, 70%, 50%)` }); });
        },
        readout: (p) => { const d = summerData().filter((r) => !p.fix || (r.T >= 28 && r.T <= 30)); return meter('相關係數 r', corr(d.map((r) => r.ice), d.map((r) => r.drown)).toFixed(2)) + eq(`${d.length} 天的數據${p.fix ? '（氣溫幾乎固定）' : '（顏色：藍 → 紅表示氣溫低 → 高）'}`) + eq(`氣溫與冰品的 r = ${corr(d.map((r) => r.T), d.map((r) => r.ice)).toFixed(2)}`); },
      }),
    },
    {
      title: '模型都有適用範圍',
      html: `
        <p>T = 2π√(L/g) 是一個<b>模型</b>，它假設：擺角很小、擺線沒有質量、沒有空氣阻力。擺角變大時，真正的週期比公式算的長（tm-Vc-1）。</p>
        <p>好的探究會說清楚模型的<b>假設與限制</b>，並用新的證據檢驗它。科學知識是可以被修正的：牛頓力學在原子尺度不適用（P6），地心說被日心說取代——這就是科學的本質（an-Vc-1）。</p>
        <p class="note">曲線用單擺的精確週期公式（算術—幾何平均法）計算，和小角度公式比較。</p>`,
      try: '擺角 10° 時誤差只有約 0.2%；拉到 60°，週期比公式長約 7%。你做實驗時應該用多大的擺角？',
      build: plotStep({
        x: { min: 0, max: 90, label: '擺角（°）' },
        y: { min: 0.99, max: 1.2, label: '真正的週期 ÷ 小角度公式' },
        params: [{ key: 'a', label: '擺角', min: 1, max: 90, step: 1, value: 10, format: (v) => `${v}°` }],
        draw(g, p) { const r = (a) => pendulumT(1, a) / pendulumT(1, 0); g.curve(r); g.hline(1.01, { label: '誤差 1%' }); g.point(p.a, r(p.a), { label: `${((r(p.a) - 1) * 100).toFixed(2)}%` }); },
        readout: (p) => { const e = pendulumT(1, p.a) / pendulumT(1, 0) - 1; return meter('小角度公式的誤差', `${(e * 100).toFixed(2)}%`) + eq(e < 0.01 ? '在 1% 以內：公式夠用' : '超過 1%：小角度模型開始不準'); },
      }),
    },
  ],
  keyPoints: [
    '選適當的座標把數據變成直線（線性化），可由斜率、截距求出物理量並檢驗理論。',
    '相關不等於因果：兩個量相關，可能都受第三變因影響。',
    '要主張因果，最好用控制變因的實驗。',
    '模型有假設與適用範圍（單擺公式只適用小擺角）。',
    '科學知識會隨新證據修正；評估探究時要檢查方法、數據與推論是否合理。',
  ],
  exam: {
    tests: [
      '從圖表讀出趨勢、斜率的意義；選擇適當的作圖方式。',
      '判斷結論是否由數據支持（相關與因果、樣本、控制變因）。',
      '評估模型的假設與限制、提出改進。',
    ],
    traps: [
      '相關係數高不代表有因果關係。',
      '外插（超出數據範圍推論）要小心，模型可能不再適用。',
      'T² 對 L 才是直線；T 對 L 不是。',
      '數據點不必全部落在線上，有隨機誤差是正常的。',
    ],
    scope: '探究與實作（論證與建模）；學習表現 pa-Vc-1、pa-Vc-2、tr-Vc-1、tc-Vc-1、tm-Vc-1、an-Vc-1。所有數據為模擬。',
  },
  quiz: [
    { type: 'number', q: '以 T² 對 L 作圖，得到通過原點的直線，斜率為 4.00 s²/m。由此求出的重力加速度約為多少 m/s²？（π² ≈ 9.87）', answer: (4 * 9.87) / 4.0, unit: 'm/s²', explain: 'g = 4π² ÷ 斜率 = 39.48 ÷ 4.00 ≈ 9.87。' },
    { type: 'choice', q: '某城市的數據顯示「冰品銷量」與「溺水人數」高度相關。最合理的解釋是？', options: ['兩者都受氣溫影響', '吃冰會造成溺水', '溺水會讓人想吃冰', '相關係數高就一定有因果關係'], answer: 0, explain: '第三變因：氣溫。' },
    { type: 'choice', q: '單擺公式 T = 2π√(L/g) 在什麼情況下最不準確？', options: ['擺角很大時', '擺長為 1 m 時', '擺錘很重時', '在月球上時'], answer: 0, explain: '公式假設小擺角；質量不影響，月球上換成月球的 g 即可。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '彈簧的伸長量',
        stem: '<p>某生在彈簧下掛不同質量的砝碼，測量伸長量：50 g → 2.0 cm、100 g → 4.1 cm、150 g → 5.9 cm、200 g → 8.0 cm、250 g → 10.1 cm。（g = 9.8 m/s²）</p>',
        items: [
          { type: 'single', q: '以伸長量對砝碼重量作圖，最可能得到？', options: ['拋物線', '水平線', '與重量成反比的曲線', '無規則散布', '通過原點的直線'], answer: 4, explain: '伸長量約與重量成正比（虎克定律）。' },
          { type: 'number', q: '由 200 g 那一組估計彈簧的力常數約為多少 N/m？', answer: (0.2 * 9.8) / 0.08, unit: 'N/m', explain: 'k = F ÷ x = 1.96 N ÷ 0.080 m = 24.5 N/m。' },
          {
            type: 'multi', q: '關於這組數據，下列推論哪些合理？',
            options: ['在測量範圍內，伸長量與重量大致成正比', '數據點沒有全部完全落在直線上，可能是測量誤差', '掛 5 kg 的砝碼，伸長量一定是 2 m', '可以用作圖找斜率，比只用一組數據更可靠', '這組數據證明所有彈簧都符合虎克定律'],
            answer: [0, 1, 3], explain: '超出範圍可能超過彈性限度，不能外插（C 錯）；一個彈簧不能代表所有（E 錯）。',
          },
        ],
      },
      {
        type: 'multi', q: '某報導：「研究發現，每天喝咖啡的人比較長壽，所以喝咖啡能延長壽命。」下列哪些是合理的質疑？',
        options: ['喝咖啡的人可能經濟狀況或生活習慣不同（第三變因）', '相關不一定代表因果', '需要控制其他變因的研究才能支持因果', '樣本數與研究對象是否有代表性', '研究結果與我的經驗不同，所以一定是錯的'],
        answer: [0, 1, 2, 3], explain: '個人經驗不能直接否定研究（E 錯）。',
      },
      {
        type: 'single', q: '下列關於科學模型的敘述，何者正確？',
        options: ['模型一旦建立就永遠不會改變', '模型越複雜越好', '模型和真實世界完全相同', '模型只能用數學式表示', '模型有其假設與適用範圍，會隨新證據修正'], answer: 4,
        explain: '模型可以是比擬、圖像或數學式，都有限制。',
      },
      {
        type: 'single', q: '某生測得 T² 對 L 的圖為直線，但沒有通過原點：延長直線，L = 0 時 T² 仍有一個小小的正值。最可能的原因是？',
        options: ['他量的擺長少算了擺錘的半徑', '重力加速度改變了', '擺錘質量太大', '計時太準確', '擺角太小'], answer: 0,
        explain: '擺長應量到擺錘的重心。每次都少算一段 r，則 T² = k(L + r)，L = 0 時 T² = kr > 0——這是系統誤差。',
      },
    ],
  },
};
