// content/physics/p6-1.js：P6-1 光子與光電效應（課綱 PKd-Vc-1、PKd-Vc-2）
import { panel, slider, choice, readout, liveText, sci } from '../../kit.js';
import { PhotoLab } from '../../../ui/widgets/modern.js';
import { photonJ, lambdaOfEV, H, EV } from '../../../sim/phys.js';

export const GAP = 3.0; // 題組的半導體能隙（eV）

export default {
  id: 'P6-1',
  title: '光子與光電效應',
  minutes: 12,
  codes: ['PKd-Vc-1', 'PKd-Vc-2'],
  summary: '光是一顆顆光子，每顆能量 E = hf。打不打得出電子看頻率（每顆夠不夠力），不是看亮度',
  bridge: {
    known: 'P3：光是電磁波，有頻率和波長（c = fλ）',
    added: '光子能量 E = hf = hc/λ；光電效應：頻率夠高才打得出電子、強度只影響數量；eV 和焦耳換算；能隙與光觸媒、太陽能電池',
  },
  steps: [
    {
      title: '光電效應：看頻率，不是看亮度',
      html: `
        <p>光照在金屬上，有時會打出電子。用「波」想：光越強應該越能打出電子。但實驗結果是：</p>
        <ul><li>頻率太低（波長太長）時，<b>再強的光</b>也打不出電子。</li><li>頻率夠高時，很弱的光也能立刻打出電子；光變強，只是打出<b>更多</b>電子。</li></ul>
        <p>愛因斯坦（1905）解釋：光是一顆顆<b>光子</b>，每顆能量 E = hf。一顆光子只能把能量交給一個電子，能量要大於金屬的<b>功函數</b> W，電子才跑得出來。</p>
        <div class="formula">E = hf = hc/λ　　電子最大動能 = hf − W</div>`,
      try: '把波長拉到 650 nm（紅光），再把強度拉到最大：一顆電子都沒有。改成 400 nm（紫光）、強度調很小：立刻有電子出來。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const lab = new PhotoLab(visual, { nm: 450, bright: 0.5, W: 2.3 });
        slider(controls, { label: '波長', min: 200, max: 750, step: 5, value: 450, format: (v) => `${v} nm`, onInput: (v) => lab.set('nm', v) });
        slider(controls, { label: '光的強度', min: 0.1, max: 1, step: 0.05, value: 0.5, format: (v) => `${Math.round(v * 100)}%`, onInput: (v) => lab.set('bright', v) });
        choice(controls, { label: '金屬', value: 2.3, options: [{ value: 2.1, text: '銫 2.1 eV' }, { value: 2.3, text: '鈉 2.3 eV' }, { value: 4.3, text: '鋅 4.3 eV' }], onChange: (v) => lab.set('Wf', v) });
        lab.playButton(controls);
        return () => lab.destroy();
      },
    },
    {
      title: '算光子能量：eV、焦耳、波長互換',
      html: `
        <p>光子能量很小，常用<b>電子伏特（eV）</b>：1 eV = 1.6 × 10⁻¹⁹ J。好用的速算：</p>
        <div class="formula">E（eV）≈ 1240 ÷ λ（nm）</div>
        <p>可見光約 1.7–3.1 eV；紫外線更大；X 光是幾千到幾萬 eV。</p>
        <p><b>半導體的能隙</b>也一樣：電子要從價帶跳到導電帶，光子能量至少要等於能隙。能隙 3.2 eV 的二氧化鈦光觸媒，只有波長短於約 390 nm 的紫外光能啟動；摻雜使能隙變小，可見光也能用。太陽能電池、相機感光元件都是這個原理。</p>`,
      try: '把能量拉到 3.2 eV：最長可用波長約 388 nm（紫外）。拉到 2.5 eV：約 496 nm，藍綠光就可以了。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const show = liveText(out);
        const draw = (eV) => {
          const nm = lambdaOfEV(eV) * 1e9, J = eV * EV, f = J / H;
          const band = nm < 10 ? 'X 光' : nm < 380 ? '紫外線' : nm <= 750 ? '可見光' : '紅外線';
          show(`<div class="kv">E = <b>${eV} eV</b> = ${sci(J)} J</div><div class="kv">頻率 f = E/h = ${sci(f)} Hz</div><div class="kv">波長 λ = hc/E = <b>${nm.toFixed(0)} nm</b>（${band}）</div>`);
        };
        slider(controls, { label: '光子能量（能隙）', min: 0.5, max: 100, value: 3.2, log: true, format: (v) => `${v} eV`, onInput: draw });
        draw(3.2);
        return null;
      },
    },
  ],
  keyPoints: [
    '光子能量 E = hf = hc/λ：頻率越高（波長越短）每顆光子能量越大。',
    '光電效應：hf 大於功函數 W 才有電子射出；最大動能 = hf − W。',
    '提高光的<b>強度</b>：光子數變多 → 電子數變多，但每顆光子能量不變；打不出電子的光再強也打不出來。',
    '1 eV = 1.6 × 10⁻¹⁹ J；E(eV) ≈ 1240 / λ(nm)。',
    '能隙：光子能量 ≥ 能隙才能讓電子躍遷；應用：太陽能電池、光觸媒、感光元件。',
  ],
  exam: {
    tests: [
      '由波長算光子能量（J 或 eV），或由能量（能隙）算最長可用波長。',
      '光電效應／能隙躍遷：提高頻率、強度、面積、入射角，哪一個能讓電子躍遷。',
      '光子能量比例：能量和頻率成正比、和波長成反比。',
      '物理史：愛因斯坦用光子模型解釋光電效應。',
    ],
    traps: [
      '以為光夠強就能打出電子：要看<b>頻率</b>。',
      '把 E = hc/λ 寫成 E = h/λ 或 E = hcλ。',
      '忘記 nm = 10⁻⁹ m，或 eV 和 J 沒換算。',
      '改變入射角不會改變光子能量。',
      '光子能量和頻率成正比，所以 20 MeV 的光子頻率是 4 MeV 的 5 倍；波長則是 1/5。',
    ],
    past: [
      ['115-48', '波長 13.5 nm 的極紫外光子能量：E = hc/λ，約 1.5 × 10⁻¹⁷ J'],
      ['114-50', '二氧化鈦光觸媒：電子由價帶跳到導電帶，提高頻率可以、加大強度或改變入射角不行'],
      ['114-51', '（非選）由能隙 3.2 eV 求可啟動催化的最長波長；摻雜後改用 400 nm，能隙如何變'],
      ['113-22', '20 MeV 與 4 MeV 的 X 光光子：頻率比 5 倍'],
      ['111-9', '愛因斯坦以光子模型解釋光電效應'],
    ],
    scope: '課綱 PKd-Vc-1（光具有粒子性，E = hν）、PKd-Vc-2（光電效應在日常生活中的應用）。光電效應的定量公式（hf − W）是幫助理解，學測多考定性判斷與 E = hf 的計算。',
  },
  quiz: [
    { type: 'choice', q: '光照射金屬時，決定能否打出電子的是光的什麼？', options: ['強度', '頻率', '照射時間', '照射面積'], answer: 1, explain: '每顆光子的能量 hf 要大於功函數。強度只決定光子（電子）的數量。' },
    { type: 'number', q: '能量 2.0 eV 的光子，能量相當於多少焦耳？（1 eV = 1.6 × 10⁻¹⁹ J，可用科學記號作答）', answer: 2 * 1.6e-19, unit: 'J', explain: '2.0 × 1.6 × 10⁻¹⁹ = 3.2 × 10⁻¹⁹ J。' },
    { type: 'choice', q: '光子的能量和光的波長有什麼關係？', options: ['成正比', '成反比', '無關', '和波長平方成正比'], answer: 1, explain: 'E = hc/λ：波長越短，能量越大。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '下列有關光電效應的敘述，哪些正確？',
        options: ['光的頻率夠高才能從金屬打出電子', '只要光夠強，任何頻率的光都能打出電子', '頻率不變而提高光的強度，會打出更多電子', '打出電子的最大動能和光的頻率有關', '光電效應顯示光具有粒子性'],
        answer: [0, 2, 3, 4],
        explain: '頻率不夠時，再強也打不出來（B 錯）。',
      },
      {
        type: 'number', q: '波長 500 nm 的綠光，每個光子的能量約為多少 eV？（h = 6.63 × 10⁻³⁴ J·s、c = 3.0 × 10⁸ m/s、1 eV = 1.6 × 10⁻¹⁹ J）',
        answer: (6.63e-34 * 3.0e8) / 500e-9 / 1.6e-19, unit: 'eV',
        explain: 'E = hc/λ = 6.63×10⁻³⁴ × 3×10⁸ ÷ 5×10⁻⁷ ≈ 4.0 × 10⁻¹⁹ J ≈ 2.5 eV（速算：1240 ÷ 500 ≈ 2.5）。',
      },
      {
        type: 'group', title: '半導體光觸媒',
        stem: `<p>某半導體光觸媒的能隙為 ${GAP} eV：電子要吸收能量不小於能隙的光子，才能從價帶躍遷到導電帶，啟動催化反應。（h = 6.63 × 10⁻³⁴ J·s、c = 3.0 × 10⁸ m/s、1 eV = 1.6 × 10⁻¹⁹ J）</p>`,
        items: [
          { type: 'number', q: '能啟動催化反應的光，最長波長約為多少 nm？', answer: ((6.63e-34 * 3.0e8) / (GAP * 1.6e-19)) * 1e9, unit: 'nm', explain: 'λ = hc/E = 6.63×10⁻³⁴ × 3×10⁸ ÷ (3.0 × 1.6×10⁻¹⁹) ≈ 4.1 × 10⁻⁷ m ≈ 414 nm。' },
          {
            type: 'multi', q: '下列哪些正確？',
            options: ['用 650 nm 的紅光照射，只要光夠強就能啟動反應', '用 350 nm 的紫外光照射可以啟動反應', '電子位於價帶的能量比位於導電帶低', '若摻雜使能隙變小，可用波長較長的光啟動反應', '改變光的入射角可以改變光子的能量'],
            answer: [1, 2, 3],
            explain: '紅光光子約 1.9 eV < 3.0 eV，再強也不行（A 錯）；350 nm 約 3.5 eV（B）；能隙小 → 需要的光子能量小 → 波長可較長（D）；入射角不影響光子能量（E 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '頻率為 f 的光子能量為 E，則頻率為 3f 的光子能量為何？',
        options: ['E/3', 'E', '3E', '9E', '√3 E'],
        answer: 2,
        explain: 'E = hf，與頻率成正比。',
      },
      {
        type: 'single', q: '下列哪一項應用的原理和光電效應最相關？',
        options: ['太陽能電池', '電磁爐', '變壓器', '水力發電', '電熱水器'],
        answer: 0,
        explain: '太陽能電池吸收光子，使電子躍遷而產生電流。電磁爐、變壓器、發電機是電磁感應；電熱水器是電流熱效應。',
      },
      {
        type: 'number', q: '某光子的能量為 6.6 × 10⁻¹⁹ J，其頻率約為多少 Hz？（h = 6.6 × 10⁻³⁴ J·s，可用科學記號作答）',
        answer: 6.6e-19 / 6.6e-34, unit: 'Hz',
        explain: 'f = E/h = 6.6 × 10⁻¹⁹ ÷ 6.6 × 10⁻³⁴ = 1.0 × 10¹⁵ Hz（紫外線）。',
      },
    ],
  },
};
