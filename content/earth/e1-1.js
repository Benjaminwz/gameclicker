// content/earth/e1-1.js：E1-1 宇宙的組成與膨脹（課綱 EEd-Vc-1、EEd-Vc-3）
import { panel, slider, choice, readout, button, meter, eq, plotStep, Anim } from '../kit.js';
import { hubbleV, H0 } from '../../sim/earth.js';

/** 膨脹的「葡萄乾麵包」：網格上的星系，整體按同一比例放大。從任一星系看，其他星系都在遠離，越遠越快。 */
class Expand extends Anim {
  constructor(parent) {
    super(parent, { height: 300, label: '膨脹的宇宙：從任一星系看都一樣' });
    let s = 9; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    this.g = Array.from({ length: 26 }, () => ({ x: rnd() * 2 - 1, y: rnd() * 2 - 1 }));
    this.me = 0; this.t = 0;
  }
  get a() { return 1 + 0.25 * (this.t % 4); } // 尺度因子：4 秒內放大到 2 倍，然後重來
  render(ctx, W, H) {
    const c = this.c, cx = W / 2, cy = H / 2, sc = Math.min(W, H) * 0.22, a = this.a, o = this.g[this.me];
    // 以「我」為中心畫
    for (const [i, p] of this.g.entries()) {
      const x = cx + (p.x - o.x) * a * sc, y = cy + (p.y - o.y) * a * sc;
      if (i !== this.me) {
        const vx = (p.x - o.x) * 0.25 * sc * 0.5, vy = (p.y - o.y) * 0.25 * sc * 0.5;
        this.arrow(x, y, x + vx, y + vy, { color: c.vPos, width: 1.2, head: 5 });
      }
      ctx.fillStyle = i === this.me ? c.good : c.wave; ctx.beginPath(); ctx.arc(x, y, i === this.me ? 7 : 4, 0, Math.PI * 2); ctx.fill();
    }
    this.text('綠色＝我們所在的星系　紅色箭頭＝看到其他星系的退行速度（越遠越長）', 12, H - 8, { size: 12, color: c.text2 });
    this.text(`宇宙大小 × ${a.toFixed(2)}`, 12, 18, { size: 12, weight: 700, color: c.text });
  }
}

// 「觀測資料」：用哈伯定律加固定的誤差產生（模擬，不是真實的星系）
export const GALAXIES = [[20, 1.15], [45, 0.92], [80, 1.06], [120, 0.97], [170, 1.04], [230, 0.95], [300, 1.02], [380, 0.98]].map(([d, f]) => [d, hubbleV(d) * f]);

export default {
  id: 'E1-1',
  title: '宇宙的組成與膨脹',
  minutes: 10,
  codes: ['EEd-Vc-1', 'EEd-Vc-3'],
  summary: '宇宙由不同尺度的天體組成；遠方星系的紅移和距離成正比——宇宙正在膨脹',
  bridge: {
    known: 'P3-2：光的都卜勒效應、紅移；P1-2：光年與宇宙的尺度',
    added: '天體的階層（行星 → 恆星 → 星系 → 星系團）；哈伯定律 v = H₀d；膨脹沒有中心；在不同電磁波段觀測宇宙',
  },
  steps: [
    {
      title: '宇宙的階層，以及「到處都在遠離」',
      html: `
        <p>宇宙由不同尺度的天體組成：行星繞恆星、數千億顆恆星組成<b>星系</b>（我們在銀河系）、星系又聚成星系群與<b>星系團</b>。</p>
        <p>1920 年代，哈伯等人發現：幾乎所有遠方星系的光都<b>紅移</b>（P3-2）——都在遠離我們，而且<b>越遠的退行得越快</b>。</p>
        <p>這不表示我們在宇宙中心。想像一塊正在發的葡萄乾麵包：麵團均勻膨脹，<b>從任何一顆葡萄乾看</b>，其他葡萄乾都在遠離，而且距離越遠、遠離得越快。宇宙膨脹是空間本身在擴大，<b>沒有中心</b>。</p>`,
      try: '按「換一個星系當我們」：不論站在哪一個星系，看到的都是「其他星系都在遠離、越遠越快」。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const ex = new Expand(visual);
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '換一個星系當「我們」', () => { ex.me = (ex.me + 7) % ex.g.length; ex.refresh(); });
        ex.playButton(r);
        return () => ex.destroy();
      },
    },
    {
      title: '哈伯定律：速度和距離成正比',
      html: `
        <p>把星系的退行速度（由紅移算出）對距離作圖，點大致排成一條<b>通過原點的直線</b>：</p>
        <div class="formula">v = H₀ × d　　H₀ ≈ 70 km/s/Mpc（1 Mpc ≈ 326 萬光年）</div>
        <p>斜率 H₀ 叫<b>哈伯常數</b>。把膨脹倒回去，所有星系曾經擠在一起 → 宇宙有一個開始（大霹靂），年齡約 1/H₀ 量級（約 138 億年）。</p>
        <p><b>不同波段的觀測</b>（EEd-Vc-3）：天文學家用無線電波、紅外線、可見光、X 射線等觀測宇宙；地球大氣會擋住大部分的 X 射線、γ 射線和許多紅外線，這些波段要用太空望遠鏡。</p>
        <p class="note">圖上的點是用哈伯定律加上誤差模擬的「觀測數據」，不是真實的星系目錄；H₀ 目前的量測值約 67–73。</p>`,
      try: '拉 H₀ 讓直線最貼近這些點。再看：距離 200 Mpc 的星系，退行速度約多少？',
      build: plotStep({
        x: { min: 0, max: 400, label: '距離（Mpc）' },
        y: { min: 0, max: 30000, label: '退行速度（km/s）' },
        params: [{ key: 'H', label: '哈伯常數 H₀', min: 40, max: 100, step: 1, value: 55, format: (v) => `${v} km/s/Mpc` }],
        draw(g, p) {
          for (const [d, v] of GALAXIES) g.point(d, v, { r: 4, color: g.c.wave });
          g.curve((d) => hubbleV(d, p.H), { color: g.c.vPos, label: `v = ${p.H} d`, labelAt: 330 });
        },
        readout: (p) => {
          const err = GALAXIES.reduce((s, [d, v]) => s + (v - hubbleV(d, p.H)) ** 2, 0) / GALAXIES.length;
          return meter('200 Mpc 的星系', `${hubbleV(200, p.H).toLocaleString()} km/s`) + eq(`和資料點的平均偏差：${Math.sqrt(err).toFixed(0)} km/s（越小越貼近；資料是用 H₀ = ${H0} 產生的）`);
        },
      }),
    },
  ],
  keyPoints: [
    '宇宙由行星、恆星、星系、星系團等不同尺度的天體組成。',
    '遠方星系普遍紅移，退行速度與距離成正比：哈伯定律 v = H₀d。',
    '宇宙膨脹是空間本身擴大，從任一星系看都一樣，沒有中心。',
    '把膨脹倒推，宇宙有一個開始（大霹靂），年齡約 138 億年。',
    '天文觀測可在不同電磁波段進行；大氣會吸收 X 射線、γ 射線等，需在太空觀測。',
  ],
  exam: {
    tests: [
      '由星系距離–速度圖判斷宇宙膨脹、求哈伯常數或某星系的速度。',
      '紅移的意義（與 P3-2 都卜勒效應一起考）。',
      '不同波段的天文觀測與望遠鏡的位置（地面或太空）。',
    ],
    traps: [
      '「所有星系都在遠離我們」不代表銀河系是宇宙中心。',
      '紅移量越大 → 退行速度越大 → 距離越遠。',
      '附近的星系（如仙女座星系）受重力影響可能在靠近（藍移）；哈伯定律描述的是大尺度的趨勢。',
    ],
    scope: 'EEd-Vc-1、3：宇宙的組成與膨脹、多波段觀測。宇宙年齡的推算只要知道「倒推膨脹」的概念。',
  },
  quiz: [
    { type: 'number', q: '若 H₀ = 70 km/s/Mpc，距離 100 Mpc 的星系退行速度約為多少 km/s？', answer: hubbleV(100), unit: 'km/s', explain: 'v = H₀d = 70 × 100 = 7000 km/s。' },
    { type: 'choice', q: '觀測發現幾乎所有遠方星系都在遠離我們，最合理的解釋是？', options: ['銀河系在宇宙中心', '宇宙正在膨脹', '星系都被銀河系排斥', '光在太空中變慢'], answer: 1, explain: '空間均勻膨脹，從任何星系看都會看到其他星系遠離，越遠越快。' },
    { type: 'choice', q: '下列哪一種波段的天文觀測最需要太空望遠鏡？', options: ['可見光', '無線電波', 'X 射線', '以上都可以在地面'], answer: 2, explain: '地球大氣會吸收 X 射線，必須在大氣層外觀測。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '星系的距離與速度',
        stem: '<p>天文學家測得甲、乙、丙三個星系的資料（H₀ 以 70 km/s/Mpc 計）：甲距離 50 Mpc；乙的退行速度 14000 km/s；丙的光譜紅移量比甲大。</p>',
        items: [
          { type: 'number', q: '乙星系距離我們約幾 Mpc？', answer: 14000 / 70, unit: 'Mpc', explain: 'd = v/H₀ = 14000 ÷ 70 = 200 Mpc。' },
          { type: 'single', q: '甲的退行速度約多少？', options: ['350 km/s', '1400 km/s', '3500 km/s', '7000 km/s', '35000 km/s'], answer: 2, explain: 'v = 70 × 50 = 3500 km/s。' },
          { type: 'single', q: '關於丙星系，下列推論何者最合理？', options: ['丙和甲一樣遠', '丙比甲近', '丙正在靠近我們', '丙的溫度比甲高', '丙比甲遠'], answer: 4, explain: '紅移較大 → 退行速度較大 → 依哈伯定律距離較遠。' },
        ],
      },
      {
        type: 'multi', q: '關於宇宙膨脹，下列敘述哪些正確？',
        options: ['從任何一個星系觀察，都會看到其他星系在遠離', '銀河系是膨脹的中心', '距離越遠的星系，退行速度越大', '宇宙膨脹的證據之一是遠方星系的光譜紅移', '所有天體（包括附近的星系）都一定在遠離我們'],
        answer: [0, 2, 3], explain: '膨脹沒有中心（B 錯）；附近的星系受重力影響可能靠近，例如仙女座星系有藍移（E 錯）。',
      },
      {
        type: 'single', q: '天體由小到大的尺度排列，何者正確？',
        options: ['行星 < 星系 < 恆星 < 星系團', '恆星 < 行星 < 星系 < 星系團', '星系 < 恆星 < 星系團 < 行星', '行星 < 恆星系統 < 星系 < 星系團', '星系團 < 星系 < 恆星 < 行星'],
        answer: 3, explain: '行星繞恆星，大量恆星組成星系，星系再聚成星系團。',
      },
      {
        type: 'multi', q: '為什麼有些天文望遠鏡要發射到太空中？',
        options: ['避開大氣對 X 射線、紫外線等波段的吸收', '避開大氣擾動造成的影像模糊', '太空中離星星比較近，所以看得比較清楚', '某些紅外線波段會被大氣中的水氣吸收', '太空中的光速比較快'],
        answer: [0, 1, 3], explain: '太空中距離恆星並沒有近多少（C 錯）；光速在真空都一樣（E 錯）。',
      },
    ],
  },
};
