// content/physics/p6-2.js：P6-2 原子能階與光譜（課綱 PKd-Vc-3、PKd-Vc-4）
import { panel, slider, choice, readout, liveText } from '../../kit.js';
import { levelsSVG, H_LEVELS } from '../../../ui/widgets/modern.js';
import { hLine, lambdaOfEV } from '../../../sim/phys.js';
import { wavelengthRGB } from '../../../sim/waves.js';

/** 題組「某原子」的四個能階（eV，取近似值）。 */
export const ATOM = [{ n: 1, E: -10.4 }, { n: 2, E: -5.5 }, { n: 3, E: -3.7 }, { n: 4, E: -1.6 }];
export const atomLine = (a, b) => 1240 / Math.abs(ATOM[a - 1].E - ATOM[b - 1].E); // 題目給 hc ≈ 1240 eV·nm

export default {
  id: 'P6-2',
  title: '原子能階與光譜',
  minutes: 11,
  codes: ['PKd-Vc-3', 'PKd-Vc-4'],
  summary: '電子只能待在特定能階；跳下來放出一顆光子，能量剛好是兩能階的差，所以每種原子都有自己的「條碼」',
  bridge: {
    known: 'P6-1：光子能量 E = hf = hc/λ；P3-2：光譜線（都卜勒那一課的條碼）',
    added: '能階的概念；躍遷時放出或吸收光子，ΔE = hc/λ；發射光譜與吸收光譜；用譜線辨認元素',
  },
  steps: [
    {
      title: '能階：電子只能站在特定的「樓層」',
      html: `
        <p>原子裡的電子不能有任意的能量，只能待在幾個特定的值，叫<b>能階</b>（像只能站在樓層上、不能站在樓梯中間）。</p>
        <ul><li>從高能階跳到低能階：<b>放出</b>一顆光子。</li><li>吸收一顆能量<b>剛好等於</b>能階差的光子：跳上高能階。</li></ul>
        <div class="formula">光子能量 = 兩能階的能量差：hc/λ = E<sub>高</sub> − E<sub>低</sub></div>
        <p>電子在能階上本來就穩定，<b>不需要</b>外界一直供應能量才能待著。氫原子只有一個電子，卻能放出好幾種波長，因為可以在很多組能階之間跳。</p>`,
      try: '把上能階設 3、下能階設 2：放出 656 nm 的紅光。改成跳到 n = 1：變成看不見的紫外線（能階差大很多）。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const fig = document.createElement('div');
        fig.className = 'figure';
        visual.append(fig);
        const out = readout(controls);
        const show = liveText(out);
        let hi = 3, lo = 2;
        const draw = () => {
          fig.innerHTML = levelsSVG({ levels: H_LEVELS, from: hi, to: lo });
          if (hi === lo) { show('上下能階一樣：沒有躍遷。'); return; }
          const nm = hLine(Math.max(hi, lo), Math.min(hi, lo)) * 1e9;
          const band = nm < 380 ? '紫外線' : nm <= 750 ? '可見光' : '紅外線';
          show(`${hi > lo ? '放出' : '吸收'}光子：ΔE = ${Math.abs(H_LEVELS[hi - 1].E - H_LEVELS[lo - 1].E).toFixed(2)} eV，λ = <b>${nm.toFixed(0)} nm</b>（${band}）`);
        };
        slider(controls, { label: '起點能階', min: 1, max: 6, step: 1, value: hi, format: (v) => `n = ${v}`, onInput: (v) => { hi = v; draw(); } });
        slider(controls, { label: '終點能階', min: 1, max: 6, step: 1, value: lo, format: (v) => `n = ${v}`, onInput: (v) => { lo = v; draw(); } });
        draw();
        return null;
      },
    },
    {
      title: '光譜：每種原子的條碼',
      html: `
        <p>因為能階是固定的，每種原子放出的光只有某些特定波長，分光後是一條條亮線：<b>發射光譜</b>（線光譜）。不同元素的條碼不一樣，可以用來辨認元素。</p>
        <p>反過來，連續光（彩虹）穿過低溫氣體，同樣那些波長會被吸收，變成彩虹上的暗線：<b>吸收光譜</b>。恆星光譜裡的暗線，就是恆星外層氣體吸收造成的。</p>
        <p>下面是氫的可見光譜線（巴耳末系：從 n = 3、4、5、6 跳到 n = 2），位置都由 −13.6/n² eV 算出。</p>`,
      try: '切換「發射」和「吸收」：亮線和暗線的位置完全一樣。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const box = document.createElement('div');
        visual.append(box);
        const lines = [3, 4, 5, 6].map((n) => hLine(n, 2) * 1e9);
        const X = (nm) => ((nm - 380) / (750 - 380)) * 100;
        const draw = (mode) => {
          const rainbow = Array.from({ length: 38 }, (_, i) => { const nm = 380 + i * 10; const c = wavelengthRGB(nm) || [0, 0, 0]; return `rgb(${c.join(',')}) ${X(nm)}%`; }).join(',');
          const marks = lines.map((nm) => {
            const c = wavelengthRGB(nm) || [255, 255, 255];
            return `<span class="spec-line" style="left:${X(nm)}%;background:${mode === 'emit' ? `rgb(${c.join(',')})` : '#000'}" title="${nm.toFixed(0)} nm"></span><span class="spec-label" style="left:${X(nm)}%">${nm.toFixed(0)}</span>`;
          }).join('');
          box.innerHTML = `<div class="spectrum ${mode}" style="${mode === 'abs' ? `background:linear-gradient(90deg,${rainbow})` : ''}">${marks}</div><p class="small">波長（nm）：380 ← → 750</p>`;
        };
        choice(controls, { label: '光譜', value: 'emit', options: [{ value: 'emit', text: '發射（亮線）' }, { value: 'abs', text: '吸收（暗線）' }], onChange: draw });
        draw('emit');
        return null;
      },
    },
  ],
  keyPoints: [
    '原子中的電子只能處在特定能階（能量量子化）。',
    '高 → 低：放出光子；低 → 高：吸收能量剛好等於能階差的光子。hc/λ = ΔE。',
    '能階差越大 → 光子能量越大 → 波長越短。',
    '穩定在能階上的電子不需要外界持續提供能量。',
    '每種元素的線光譜不同，可用來辨認元素；吸收光譜的暗線和發射光譜的亮線位置相同。',
  ],
  exam: {
    tests: [
      '由能階圖找出放出某波長光子的躍遷（先把波長換成能量）。',
      '能階概念的正誤判斷：躍遷放出／吸收光子、一個電子可放出多種波長、是否需要持續供應能量。',
      '發射光譜與吸收光譜、用光譜辨認元素（常和地科的恆星光譜一起考）。',
      '物理史：拉塞福有核模型在前，波耳能階模型在後；波耳不是首先觀測到氫光譜的人。',
    ],
    traps: [
      '以為電子要外界「持續」提供光子才能維持在能階上：<b>不需要</b>。',
      '以為原子能吸收任何波長的光：只能吸收能量剛好等於能階差的光子。',
      '算波長時忘了用能量「差」，直接拿某一個能階的值去算。',
      '能階差大 → 波長短（反比），方向別弄反。',
    ],
    past: [
      ['115-47', '汞原子能階圖：哪一個躍遷可以發出波長 365 nm 的紫外光'],
      ['114-24', '原子能階敘述的正誤：電子不需要外界持續提供光子來維持能階'],
      ['111-9', '波耳並非首先觀測到氫原子光譜；波耳模型在拉塞福的原子模型之後'],
    ],
    scope: '課綱 PKd-Vc-3（原子光譜）、PKd-Vc-4（能階的概念）。氫原子能階公式 −13.6/n² 是幫助算圖，學測會直接給能階圖。',
  },
  quiz: [
    { type: 'choice', q: '原子中的電子由高能階躍遷到低能階時會怎樣？', options: ['吸收光子', '放出光子', '不涉及能量', '變成質子'], answer: 1, explain: '多出來的能量以一顆光子帶走，光子能量 = 能階差。' },
    { type: 'number', q: '某原子兩能階的能量差為 2.0 eV，電子在這兩能階間躍遷放出的光子波長約為多少 nm？（hc ≈ 1240 eV·nm）', answer: 1240 / 2.0, unit: 'nm', explain: 'λ = 1240 ÷ 2.0 = 620 nm（橘紅光）。' },
    { type: 'choice', q: '線光譜最主要的用途是什麼？', options: ['辨認元素', '測量物體質量', '測量物體體積', '改變原子序'], answer: 0, explain: '每種元素的能階不同，譜線位置就像條碼。' },
  ],
  practice: {
    items: [
      {
        type: 'single', q: '氫原子的電子由 n = 3 躍遷到 n = 2，放出的光最可能是下列何者？（氫原子能階 Eₙ = −13.6/n² eV）',
        options: ['紫外線', '藍光', '紅光', '紅外線', 'X 光'],
        answer: 2,
        explain: 'ΔE = 13.6 × (1/4 − 1/9) ≈ 1.89 eV，λ ≈ 1240 ÷ 1.89 ≈ 656 nm，紅光。',
      },
      {
        type: 'number', q: '某原子兩能階的能量差為 2.1 eV，電子在兩能階之間躍遷時放出的光子波長約為多少 nm？（hc ≈ 1240 eV·nm）',
        answer: 1240 / 2.1, unit: 'nm',
        explain: 'λ = 1240 ÷ 2.1 ≈ 590 nm（黃光，鈉燈的顏色）。',
      },
      {
        type: 'multi', q: '下列有關原子能階的敘述，哪些正確？',
        options: ['原子中的電子只能處在某些特定的能量', '電子由高能階躍遷到低能階時放出光子', '原子吸收任何波長的光，都能使電子躍遷', '每一種元素的線光譜都不同，可用來辨認元素', '要讓電子維持在基態，外界必須持續提供光子'],
        answer: [0, 1, 3],
        explain: '只能吸收能量剛好等於能階差的光子（C 錯）；電子在能階上本身就穩定（E 錯）。',
      },
      {
        type: 'group', title: '某原子的能階',
        stem: `<p>某原子的四個能階（取近似值）如下：E₁ = ${ATOM[0].E} eV、E₂ = ${ATOM[1].E} eV、E₃ = ${ATOM[2].E} eV、E₄ = ${ATOM[3].E} eV。（hc ≈ 1240 eV·nm）</p>`,
        figure(box) { box.innerHTML = levelsSVG({ levels: ATOM.map((l) => ({ ...l, name: `E${'₁₂₃₄'[l.n - 1]}` })), from: 0, to: 0, h: 220 }); },
        items: [
          {
            type: 'single', q: '電子在下列哪一組能階間躍遷，放出的光子能量最大？',
            options: ['E₄ → E₃', 'E₃ → E₂', 'E₂ → E₁', 'E₄ → E₁', 'E₃ → E₁'],
            answer: 3,
            explain: '能量差最大的是 E₄ − E₁ = 8.8 eV。',
          },
          { type: 'number', q: '電子由 E₄ 躍遷到 E₂，放出的光子波長約為多少 nm？', answer: atomLine(4, 2), unit: 'nm', explain: 'ΔE = −1.6 − (−5.5) = 3.9 eV；λ = 1240 ÷ 3.9 ≈ 318 nm（紫外線）。' },
          {
            type: 'multi', q: '下列哪些正確？',
            options: ['E₃ → E₂ 放出的光子波長比 E₂ → E₁ 長', '只考慮這四個能階，最多可放出 6 種不同能量的光子', '位於 E₁ 的電子吸收 4.0 eV 的光子就會躍遷到 E₂', 'E₄ → E₃ 放出的光子是紅外線', 'E₂ → E₁ 放出的光子是可見光'],
            answer: [0, 1],
            explain: 'E₃→E₂ 是 1.8 eV（約 689 nm），E₂→E₁ 是 4.9 eV（約 253 nm，紫外），前者波長長（A 對、E 錯）；四個能階兩兩配對有 6 種（B）；要剛好 4.9 eV 才能躍遷（C 錯）；E₄→E₃ 是 2.1 eV（約 590 nm，可見光，D 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '太陽光譜中有許多暗線，其主要成因為何？',
        options: ['太陽外層氣體吸收了特定波長的光', '光在太空中被灰塵擋住', '太陽表面溫度不均勻', '地球大氣散射了所有顏色的光', '望遠鏡的鏡片有刮痕'],
        answer: 0,
        explain: '連續光通過溫度較低的氣體，被氣體原子吸收掉能量剛好等於能階差的波長，形成吸收光譜。',
      },
      {
        type: 'single', q: '氫原子的電子由較高能階躍遷到 n = 2 時放出可見光（巴耳末系）。下列哪一個躍遷放出的光波長最短？',
        options: ['n = 3 → 2', 'n = 4 → 2', 'n = 5 → 2', 'n = 6 → 2', '四者一樣'],
        answer: 3,
        explain: '起點越高，能階差越大，光子能量越大，波長越短（6→2 約 410 nm，紫光）。',
      },
    ],
  },
};
