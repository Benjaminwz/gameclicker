// content/physics/p6-1.js：P6-1 光子與光電效應（課綱 PKd-Vc-1、PKd-Vc-2）
import { panel, slider, choice, readout, meter, eq, plotStep, Anim, sci } from '../kit.js';
import { photonEVf, photoKmax, thresholdF, C } from '../../sim/electro.js';
import { wavelengthRGB } from '../../sim/waves.js';

// 常見金屬的功函數（eV，教科書常用的大約值；實際依表面狀況略有不同）
export const METALS = { Cs: { name: '銫', W: 2.1 }, Na: { name: '鈉', W: 2.3 }, Zn: { name: '鋅', W: 4.3 } };

class Photo extends Anim {
  constructor(parent) { super(parent, { height: 300, label: '光電效應' }); this.nm = 450; this.I = 0.5; this.metal = 'Na'; this.ph = []; this.el = []; this.acc = 0; this.seed = 5; }
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  get f() { return C / (this.nm * 1e-9); }
  get K() { return photoKmax(this.f, METALS[this.metal].W); }
  update(dt) {
    const plateX = this.W * 0.35;
    this.acc += dt * this.I * 18;
    while (this.acc > 1) { this.acc -= 1; this.ph.push({ x: 10, y: 40 + this.rnd() * (this.H - 90) }); }
    for (const p of this.ph) p.x += 260 * dt;
    const hit = this.ph.filter((p) => p.x >= plateX);
    this.ph = this.ph.filter((p) => p.x < plateX);
    if (this.K > 0) for (const p of hit) this.el.push({ x: plateX + 6, y: p.y, v: 40 + 90 * Math.sqrt(this.K) });
    for (const e of this.el) e.x += e.v * dt;
    this.el = this.el.filter((e) => e.x < this.W);
  }
  render(ctx, W, H) {
    const c = this.c, plateX = W * 0.35, rgb = wavelengthRGB(this.nm) ?? [150, 110, 220];
    ctx.fillStyle = c.text2; ctx.fillRect(plateX, 30, 10, H - 70);
    this.text(`${METALS[this.metal].name}板（功函數 ${METALS[this.metal].W} eV）`, plateX + 5, 22, { size: 12, align: 'center', weight: 700, color: c.text });
    ctx.fillStyle = `rgb(${rgb.join(',')})`;
    for (const p of this.ph) { ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = c.vNeg;
    for (const e of this.el) { ctx.beginPath(); ctx.arc(e.x, e.y, 3.5, 0, Math.PI * 2); ctx.fill(); }
    this.text(this.K > 0 ? `有光電子飛出：最大動能 ${this.K.toFixed(2)} eV` : '光子能量不夠：再亮也沒有電子飛出', W - 12, H - 12, { size: 13, align: 'right', weight: 700, color: this.K > 0 ? c.good : c.bad });
    this.text(`光子能量 hf = ${photonEVf(this.f).toFixed(2)} eV`, 12, H - 12, { size: 12, color: c.text2 });
  }
}

export default {
  id: 'P6-1',
  title: '光子與光電效應',
  minutes: 12,
  codes: ['PKd-Vc-1', 'PKd-Vc-2'],
  summary: '光是一份一份的光子，每份能量 E = hf；光電效應只看頻率夠不夠，不看光有多亮',
  bridge: {
    known: 'P3：光是電磁波（干涉、繞射）；電磁波譜中頻率越高、波長越短',
    added: '光子能量 E = hf；光電效應中「頻率決定能不能打出電子、亮度決定打出多少」；波動說解釋不了 → 光的粒子性；生活中的應用',
  },
  steps: [
    {
      title: '光電效應：太暗的藍光可以，再亮的紅光也不行',
      html: `
        <p>光照到金屬表面，有時會把電子打出來（<b>光電效應</b>）。實驗發現：</p>
        <ul>
          <li>頻率低於某個<b>低限頻率</b>的光，<b>再亮、照再久</b>都打不出電子。</li>
          <li>頻率夠高的光，<b>再暗</b>也立刻有電子飛出；光越亮，飛出的電子越<b>多</b>，但每個電子的最大動能不變。</li>
        </ul>
        <p>如果光只是連續的波，亮的紅光能量很多，應該也能把電子「搖」出來——但實驗不是這樣。1905 年<b>愛因斯坦</b>提出：光是一份一份的<b>光子</b>，每個光子的能量</p>
        <div class="formula">E = h f　　h = 6.63 × 10⁻³⁴ J·s（普朗克常數）</div>
        <p>一個電子一次只吸收一個光子。光子能量必須大於把電子拉出金屬所需的最小能量（<b>功函數 W</b>），多出來的變成電子的動能：K<sub>max</sub> = hf − W。</p>`,
      try: '用鈉板：把波長從 450 nm 拉到 600 nm（紅一點）。到某個波長以後，就算把亮度調到最大也沒有電子。再回到藍光，把亮度調到最低：仍有電子，只是少。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const ph = new Photo(visual);
        const out = readout(controls);
        const show = () => {
          const W = METALS[ph.metal].W, f0 = thresholdF(W);
          out.set(meter('光子能量 hf', `${photonEVf(ph.f).toFixed(2)} eV`) + eq(`${METALS[ph.metal].name}的低限頻率 f₀ = W/h ≈ ${sci(f0)} Hz（波長 ${((C / f0) * 1e9).toFixed(0)} nm）`) +
            eq(ph.K > 0 ? `K_max = hf − W = ${photonEVf(ph.f).toFixed(2)} − ${W} = ${ph.K.toFixed(2)} eV` : `hf < W：沒有光電子`));
        };
        slider(controls, { label: '光的波長', min: 200, max: 700, step: 5, value: 450, format: (v) => `${v} nm`, onInput: (v) => { ph.nm = v; show(); } });
        slider(controls, { label: '亮度（光子數）', min: 0.1, max: 1.5, step: 0.05, value: 0.5, format: (v) => `${Math.round(v * 100)}%`, onInput: (v) => { ph.I = v; } });
        choice(controls, { label: '金屬', value: 'Na', options: Object.entries(METALS).map(([k, m]) => ({ value: k, text: `${m.name} ${m.W} eV` })), onChange: (v) => { ph.metal = v; show(); } });
        show();
        ph.playButton(controls);
        return () => ph.destroy();
      },
    },
    {
      title: '最大動能對頻率：一條斜率為 h 的直線',
      html: `
        <p>把 K<sub>max</sub> 對頻率 f 作圖，得到一條直線：</p>
        <div class="formula">K_max = h f − W</div>
        <ul>
          <li>不同金屬的直線<b>互相平行</b>：斜率都是普朗克常數 h。</li>
          <li>和橫軸的交點是<b>低限頻率</b> f₀ = W/h；功函數越大，f₀ 越高。</li>
          <li>光的強度不會改變這條線（只改變電子的數目）。</li>
        </ul>
        <p><b>生活中的應用</b>（PKd-Vc-2）：光電管、數位相機與手機的感光元件、太陽能電池、自動感應門的光感測器等，都利用光把電子「打出來」或「打到能導電的狀態」（半導體元件屬於「內光電效應」，原理相通）。</p>
        <p class="note">愛因斯坦因為解釋光電效應獲得 1921 年諾貝爾物理獎。</p>`,
      try: '移動頻率滑桿：點在線上移動。注意三條線斜率完全一樣，只是左右平移。',
      build: plotStep({
        x: { min: 0, max: 1.6e15, label: '頻率 f（Hz）' },
        y: { min: 0, max: 3, label: '最大動能（eV）' },
        params: [{ key: 'f', label: '頻率', min: 2e14, max: 1.6e15, step: 1e13, value: 8e14, format: (v) => `${sci(v)} Hz` }],
        draw(g, p) {
          const cols = { Cs: g.c.wave3, Na: g.c.wave, Zn: g.c.wave2 };
          for (const [k, m] of Object.entries(METALS)) {
            const f0 = thresholdF(m.W);
            g.curve((f) => (f >= f0 ? photoKmax(f, m.W) : NaN), { color: cols[k], label: m.name, labelAt: Math.min(1.5e15, f0 + 4e14) });
            g.point(f0, 0, { color: cols[k], r: 3 });
          }
          g.vline(p.f, { label: `${(C / p.f * 1e9).toFixed(0)} nm` });
        },
        readout: (p) => Object.values(METALS).map((m) => eq(`${m.name}：K_max = ${photoKmax(p.f, m.W).toFixed(2)} eV${photoKmax(p.f, m.W) === 0 ? '（沒有光電子）' : ''}`)).join(''),
      }),
    },
  ],
  keyPoints: [
    '光子能量 E = hf，與頻率成正比（波長越短，光子能量越大）。',
    '光電效應：頻率低於低限頻率時不論多亮都沒有光電子；頻率夠高時立即有光電子。',
    '光的強度決定光電子的「數目」，頻率決定光電子的「最大動能」：K_max = hf − W。',
    '光電效應無法用古典波動說解釋 → 光具有粒子性（愛因斯坦，1905）。',
    '應用：光電管、影像感測器、太陽能電池、光感測器。',
  ],
  exam: {
    tests: [
      '判斷某色光能否讓某金屬產生光電子（比較 hf 與 W，或波長與低限波長）。',
      '改變強度或頻率時，光電子數目與最大動能的變化。',
      'K_max–f 圖：斜率、截距的意義；不同金屬的比較。',
      '光的波粒二象性（與 P3 的干涉、繞射合在一起考）。',
    ],
    traps: [
      '光越亮，光電子越多，但最大動能不變。',
      '頻率不夠時，照再久也不會累積能量打出電子。',
      '波長越「長」，光子能量越「小」（E = hc/λ）。',
      '不同金屬的 K_max–f 直線斜率相同（都是 h），只差截距。',
    ],
    scope: 'PKd-Vc-1、2：E = hf 與光電效應的應用。截止電壓等實驗細節屬選修。',
  },
  quiz: [
    { type: 'choice', q: '用某單色光照射金屬沒有光電子產生。下列哪一種做法「可能」產生光電子？', options: ['增加光的強度', '照射更長的時間', '改用頻率更高的光', '改用波長更長的光'], answer: 2, explain: '要讓單一光子的能量 hf 超過功函數，只能提高頻率（縮短波長）。' },
    { type: 'number', q: '頻率 6.0×10¹⁴ Hz 的光，一個光子的能量約為多少 eV？（h = 6.63×10⁻³⁴ J·s，1 eV = 1.6×10⁻¹⁹ J）', answer: (6.63e-34 * 6e14) / 1.6e-19, tol: 0.02, unit: 'eV', explain: 'E = hf = 6.63×10⁻³⁴ × 6.0×10¹⁴ ≈ 3.98×10⁻¹⁹ J ≈ 2.5 eV。' },
    { type: 'choice', q: '光電效應實驗中，把入射光的強度加倍（頻率不變，且已有光電子），會發生什麼事？', options: ['光電子的最大動能加倍', '光電子的數目變多', '低限頻率變低', '不再有光電子'], answer: 1, explain: '強度加倍 → 光子數加倍 → 光電子數目變多；最大動能由頻率決定，不變。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於光電效應，下列敘述哪些正確？',
        options: ['光電子的最大動能與入射光的頻率有關', '入射光越強，光電子的最大動能越大', '低於低限頻率的光，照射夠久也能產生光電子', '光電效應顯示光具有粒子性', '入射光越強（頻率夠高時），單位時間的光電子數越多'],
        answer: [0, 3, 4], explain: '最大動能只與頻率有關（B 錯）；頻率不夠，照再久也沒有（C 錯）。',
      },
      {
        type: 'group', title: '三種金屬',
        stem: `<p>鋅、鈉、銫的功函數分別約為 4.3 eV、2.3 eV、2.1 eV。以波長 500 nm 的綠光（光子能量約 2.5 eV）照射三種金屬。</p>`,
        items: [
          { type: 'single', q: '哪些金屬會產生光電子？', options: ['只有鋅', '只有鈉和銫', '三種都會', '三種都不會', '只有銫'], answer: 1, explain: '2.5 eV 大於鈉（2.3）與銫（2.1），小於鋅（4.3）。' },
          { type: 'number', q: '銫產生的光電子最大動能約為多少 eV？', answer: 2.5 - 2.1, unit: 'eV', explain: 'K_max = hf − W = 2.5 − 2.1 = 0.4 eV。' },
          {
            type: 'multi', q: '若以光電子最大動能為縱軸、入射光頻率為橫軸，為三種金屬作圖，下列敘述哪些正確？',
            options: ['三條直線的斜率相同', '鋅的直線與橫軸的交點頻率最高', '三條直線都通過原點', '斜率等於普朗克常數', '銫的低限頻率最高'],
            answer: [0, 1, 3], explain: '斜率都是 h（A、D）；截距 f₀ = W/h，鋅最大（B）、銫最小（E 錯）；不通過原點（C 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '下列何者主要利用光電效應（含半導體的內光電效應）？',
        options: ['指南針', '電磁爐', '變壓器', '電熱水壺', '數位相機的感光元件'],
        answer: 4, explain: '感光元件把光子轉成電子訊號。電磁爐、變壓器靠電磁感應，電熱水壺靠電流熱效應。',
      },
      {
        type: 'single', q: '紫外線比可見光更容易曬傷皮膚、破壞分子，從光子的觀點最合理的解釋是？',
        options: ['紫外線的光子數比可見光多', '紫外線的速度比可見光快', '紫外線的光子能量比可見光大', '紫外線的波長比可見光長', '紫外線不是電磁波'],
        answer: 2, explain: '紫外線頻率高，單一光子能量 hf 大，足以破壞化學鍵；速度和可見光一樣是 c。',
      },
    ],
  },
};
