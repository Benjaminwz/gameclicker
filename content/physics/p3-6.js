// content/physics/p3-6.js：P3-6 光是電磁波（課綱 PKa-Vc-7、PKc-Vc-3、PKc-Vc-5、PKc-Vc-6、PBa-Vc-1）
import { panel, slider, toggle, readout, sci } from '../kit.js';
import { EMWave, SpectrumBar } from '../../ui/widgets/em.js';
import { cFrom, MU0, EPS0, C, bandOf, freqOf, photonEV } from '../../sim/waves.js';

// 題組裡給學生用的「近似常數」（測試會用這兩個數重算答案）
export const GIVEN = { mu0: 1.26e-6, eps0: 8.85e-12 };

export default {
  id: 'P3-6',
  title: '光是電磁波',
  minutes: 12,
  codes: ['PKa-Vc-7', 'PKc-Vc-3', 'PKc-Vc-5', 'PKc-Vc-6', 'PBa-Vc-1'],
  summary: '變動的電場和磁場互相產生、一起前進；馬克士威算出它的速度剛好等於光速',
  bridge: {
    known: '國中：電流的磁效應、電磁感應；可見光、紅外線、紫外線',
    added: '馬克士威：變動的電場產生磁場、變動的磁場產生電場 → 電磁波，算出的速度 = 光速 → 光是電磁波；電磁波譜與應用；電磁波帶有能量',
  },
  steps: [
    {
      title: '電場和磁場互相「接力」',
      html: `
        <p>兩個國中就學過的現象，加上馬克士威補上的一塊：</p>
        <ul>
          <li><b>變動的磁場會產生電場</b>（法拉第的電磁感應，1831 年）。</li>
          <li><b>變動的電場會產生磁場</b>（馬克士威 1860 年代提出，讓電磁學的方程式完整）。</li>
        </ul>
        <p>於是天線裡的電荷來回振動 → 電場變動 → 產生變動的磁場 → 又產生變動的電場……兩者互相激發，<b>脫離天線往外傳</b>，這就是<b>電磁波</b>。</p>
        <ul>
          <li>電場 E、磁場 B、前進方向<b>兩兩互相垂直</b> → 電磁波是<b>橫波</b>。</li>
          <li>E 和 B 同步：同時到最大、同時為零。</li>
          <li>不需要介質，<b>可以在真空中傳播</b>（聲波不行）。</li>
        </ul>`,
      try: '只留下 E、再只留下 B，看它們的方向：一個上下、一個前後（畫成斜的），都和前進方向垂直。注意兩條曲線的波峰在同一個位置。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const w = new EMWave(visual, { cycles: 2.2 });
        toggle(controls, { label: '電場 E', value: true, onChange: (v) => w.set('showE', v) });
        toggle(controls, { label: '磁場 B', value: true, onChange: (v) => w.set('showB', v) });
        slider(controls, { label: '播放速度', min: 0.1, max: 1.5, step: 0.05, value: 0.6, format: (v) => `${v.toFixed(2)} 週期/秒（慢動作）`, onInput: (v) => { w.speed = v; } });
        w.playButton(controls);
        return () => w.destroy();
      },
    },
    {
      title: '算出來的速度 = 光速',
      html: `
        <p>馬克士威從他的方程式推出：電磁波在真空中的速度只由兩個「電和磁的常數」決定：</p>
        <div class="formula">v = 1 / √(μ₀ ε₀)</div>
        <p>ε₀ 是電的常數（電荷之間的電力多強），μ₀ 是磁的常數（電流產生的磁場多強），都是在實驗室裡用電容器、線圈、電流量得出來的，和光一點關係也沒有。</p>
        <p>代進去，得到約 3×10⁸ m/s——和當時量到的<b>光速</b>非常接近。馬克士威因此推論：<b>光就是一種電磁波</b>。</p>
        <p>1887–1888 年，<b>赫茲</b>在實驗室用火花放電產生並偵測到電磁波，證實了這個預測。</p>
        <p class="note">今天光速 c = 299 792 458 m/s 是定義值；μ₀、ε₀ 用的是現行的測定值。</p>`,
      try: '先看兩個滑桿都在「1 倍」時算出的速度。假如電的常數 ε₀ 變成 4 倍，電磁波會變快還是變慢？變幾倍？',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'card');
        let me = 1, mm = 1;
        const show = () => {
          const v = cFrom(MU0 * mm, EPS0 * me);
          const pct = v / C;
          out.set(`<div class="meter big"><span class="meter-label">算出的電磁波速度</span><span class="meter-value">${sci(v, 4)} m/s</span></div>` +
            `<p class="eq">v = 1 / √(${sci(MU0 * mm, 4)} × ${sci(EPS0 * me, 4)})</p>` +
            `<div class="meter"><span class="meter-label">量到的光速 c</span><span class="meter-value">${sci(C, 4)} m/s</span></div>` +
            `<p class="eq">兩者的比 = ${pct.toFixed(4)}${me === 1 && mm === 1 ? '　→　一樣！光是電磁波' : ''}</p>` +
            `<div class="legend"><span><i style="background:var(--wave)"></i>算出的</span><span><i style="background:var(--good)"></i>量到的光速</span></div>` +
            `<div style="position:relative;height:30px;margin-top:6px;background:var(--surface-2);border-radius:6px;overflow:hidden">` +
            `<div style="position:absolute;left:0;top:4px;height:10px;width:${Math.min(100, pct * 50)}%;background:var(--wave);border-radius:4px"></div>` +
            `<div style="position:absolute;left:0;top:16px;height:10px;width:50%;background:var(--good);border-radius:4px"></div></div>`);
        };
        slider(controls, { label: 'ε₀ 的倍數', min: 0.25, max: 4, log: true, value: 1, format: (v) => `${v.toFixed(2)} 倍`, onInput: (v) => { me = v; show(); } });
        slider(controls, { label: 'μ₀ 的倍數', min: 0.25, max: 4, log: true, value: 1, format: (v) => `${v.toFixed(2)} 倍`, onInput: (v) => { mm = v; show(); } });
        show();
        return () => out.el.remove();
      },
    },
    {
      title: '電磁波譜：同一種波，不同的波長',
      html: `
        <p>無線電波、微波、紅外線、可見光、紫外線、X 射線、γ 射線全都是電磁波，在真空中<b>速度都是 c</b>，只差在波長（頻率）。</p>
        <div class="formula">c = f λ　　光子能量 E = h f（P6 量子現象）</div>
        <ul>
          <li>波長越短 → 頻率越高 → 每個光子的能量越大。X 射線、γ 射線能量高到能把原子中的電子打出來（<b>游離輻射</b>）；微波、無線電波屬於非游離輻射。</li>
          <li>電磁波帶有<b>能量</b>：手機用電磁波傳遞訊息，就是電磁場以波的形式傳遞能量（PBa-Vc-1）；太陽的能量也是這樣送到地球。</li>
          <li>天文學家用不同波段觀測宇宙；地球大氣會擋掉大部分的 X 射線、γ 射線和紫外線，所以這些波段要用太空望遠鏡（地科 EEd-Vc-3）。</li>
        </ul>
        <p class="note">各波段的邊界是約定俗成的，不同書略有不同，相鄰波段也會重疊。</p>`,
      try: '把滑桿從右（無線電波）拖到左（γ 射線），看頻率和光子能量怎麼變。找出：手機、微波爐、遙控器、殺菌燈各用哪一段？',
      build(stage) {
        const { visual, controls } = panel(stage);
        const bar = new SpectrumBar(visual, { lambda: 5.5e-7 });
        const out = readout(controls);
        const show = (lam) => {
          const b = bandOf(lam);
          out.set(`<div class="spec-row"><b>波段</b><span>${b.name}</span><b>波長</b><span>${sci(lam)} m</span><b>頻率</b><span>${sci(freqOf(lam))} Hz</span><b>光子能量</b><span>${sci(photonEV(lam))} eV</span><b>大小像</b><span>${b.size}</span><b>應用／來源</b><span>${b.uses}</span></div>`);
        };
        slider(controls, { label: '波長', min: 1e-13, max: 1e4, log: true, value: 5.5e-7, format: (v) => `${sci(v, 2)} m`, onInput: (v) => { bar.set(v); show(v); } });
        show(5.5e-7);
        return () => bar.destroy();
      },
    },
  ],
  keyPoints: [
    '變動的磁場產生電場、變動的電場產生磁場；兩者互相激發向外傳播 → 電磁波。',
    '馬克士威算出電磁波速 v = 1/√(μ₀ε₀) ≈ 3×10⁸ m/s，等於光速 → 推論光是電磁波；赫茲（1887–1888）以實驗證實電磁波存在。',
    '電磁波是橫波：E ⊥ B ⊥ 前進方向；不需要介質，可在真空中傳播。',
    '真空中所有電磁波速率都是 c：c = fλ。波長由長到短：無線電波 → 微波 → 紅外線 → 可見光 → 紫外線 → X 射線 → γ 射線。',
    '電磁波帶有能量；頻率越高，光子能量越大（E = hf）。',
  ],
  exam: {
    tests: [
      '電磁波的產生：變動的電場與磁場互相激發（馬克士威）；科學史：法拉第、馬克士威、赫茲各做了什麼。',
      '電磁波譜的排列順序、各波段的應用與來源（手機、微波爐、遙控器、X 光、殺菌燈……）。',
      '用 c = fλ 在頻率與波長之間換算（真空中波速都是 c）。',
      '跨科：天文觀測的波段（地科）、光子能量與游離輻射（量子、輻射安全）。',
    ],
    traps: [
      '電磁波不需要介質；聲波需要介質（太空中聽不到聲音）。',
      '真空中所有電磁波的速度都一樣，不是頻率越高跑越快。',
      '電磁波是<b>橫波</b>，不是縱波。',
      '法拉第發現的是「變動的<b>磁場</b>產生電場（感應電流）」；「變動的電場產生磁場」是馬克士威補上的。',
      'X 射線和 γ 射線的波長有重疊，常依來源區分（原子外的電子 vs 原子核）。',
    ],
    past: [
      ['114-11', '宇宙天體發出的訊號中，哪些屬於電磁波（無線電波、紅外線、X 射線；微中子不是）'],
      ['115-3', '多波段天文觀測：大氣窗、紅外線望遠鏡放太空、觀測低溫星雲的波段'],
      ['112-29', '額溫槍：額頭以電磁波（紅外線）的方式傳出熱'],
      ['113-56', '（非選）溫室氣體吸收地表的熱輻射，也讓部分波段無法到達地面觀測'],
    ],
    scope: '光子能量 E = hf 屬於「量子現象」（PKd-Vc-1），這裡先預告；電磁波譜的細節在 P4 電磁單元會再複習。',
  },
  quiz: [
    { type: 'choice', q: '馬克士威推論「光是電磁波」的關鍵依據是什麼？', options: ['他看到光會被磁鐵吸引', '他算出的電磁波速度和光速相同', '電磁波和光一樣都是縱波', '光需要介質才能傳播'], answer: 1, explain: '由 μ₀、ε₀ 算出的電磁波速 ≈ 3×10⁸ m/s，與量到的光速相同。' },
    { type: 'number', q: 'FM 電台的頻率為 100 MHz，電磁波速度以 3×10⁸ m/s 計，波長為多少公尺？', answer: 3e8 / 100e6, unit: 'm', explain: 'λ = c/f = 3×10⁸ ÷ 1×10⁸ = 3 m。' },
    { type: 'choice', q: '下列電磁波，依「波長由長到短」排列，何者正確？', options: ['微波 > 紅外線 > 紫外線 > X 射線', 'X 射線 > 紫外線 > 紅外線 > 微波', '紅外線 > 微波 > X 射線 > 紫外線', '紫外線 > 紅外線 > 微波 > X 射線'], answer: 0, explain: '波長由長到短：無線電波、微波、紅外線、可見光、紫外線、X 射線、γ 射線。' },
  ],
  practice: {
    items: [
      {
        type: 'single', q: '下列關於電磁波的敘述，何者正確？',
        options: ['電磁波需要介質才能傳播', '電磁波是縱波', '在真空中，頻率越高的電磁波傳播速率越快', '電場與磁場的振動方向互相垂直，且都垂直於傳播方向', '電磁波不能傳遞能量'],
        answer: 3, explain: '電磁波是橫波，E ⊥ B ⊥ 傳播方向；可在真空傳播；真空中速率都是 c；會傳遞能量。',
      },
      {
        type: 'multi', q: '下列電磁波的應用，哪些配對正確？',
        options: ['微波爐：以微波加熱食物', '醫院的 X 光攝影：利用 X 射線穿透力強', '電視遙控器：多利用紫外線', '殺菌燈：利用紫外線', '手機通訊：利用 γ 射線'],
        answer: [0, 1, 3], explain: '遙控器多用紅外線（C 錯）；手機用微波波段（D 對、E 錯）。',
      },
      {
        type: 'number', q: '微波爐使用的微波頻率約為 2.45 GHz。以電磁波速 3.0×10⁸ m/s 計算，其波長約為多少公分？',
        answer: (3.0e8 / 2.45e9) * 100, tol: 0.03, unit: 'cm', explain: 'λ = c/f = 3.0×10⁸ ÷ 2.45×10⁹ ≈ 0.122 m ≈ 12 cm。',
      },
      {
        type: 'group', title: '電磁波的預言與證實',
        stem: `<p>1820 年奧斯特發現電流會使磁針偏轉；1831 年法拉第發現磁場變化可以產生感應電流。1860 年代，馬克士威整理電磁學，提出變動的電場也會產生磁場，並預測電磁場的擾動能在空間中以波的形式傳播，速率為 v = 1/√(μ₀ε₀)。1887–1888 年，赫茲在實驗室中產生並偵測到電磁波。</p>`,
        items: [
          {
            type: 'number', q: '已知 μ₀ ≈ 1.26×10⁻⁶ N/A²、ε₀ ≈ 8.85×10⁻¹² C²/(N·m²)，依 v = 1/√(μ₀ε₀) 計算，v 約為多少 m/s？（可寫成 3.0×10^8 的形式）',
            answer: 1 / Math.sqrt(GIVEN.mu0 * GIVEN.eps0), answerText: '約 3.0×10⁸', unit: 'm/s', explain: 'μ₀ε₀ ≈ 1.12×10⁻¹⁷，開根號 ≈ 3.34×10⁻⁹，倒數 ≈ 3.0×10⁸ m/s，與光速相同。',
          },
          {
            type: 'multi', q: '關於這段科學史，下列敘述哪些正確？',
            options: ['馬克士威是先由理論預測電磁波，之後才由實驗證實', '法拉第發現變動的電場會產生磁場', '赫茲的實驗證實了電磁波的存在', '奧斯特發現了電磁感應', '電磁波的速度和光速相同，表示電磁波是一種聲波'],
            answer: [0, 2], explain: '理論預測在先、赫茲證實在後（A、C）。法拉第發現的是變動的磁場產生感應電流（B 錯）；奧斯特發現的是電流的磁效應（D 錯）；速度相同推論的是「光是電磁波」（E 錯）。',
          },
          {
            type: 'written', points: 3, q: '太陽的光能穿過太空到達地球，太陽表面劇烈翻騰的「聲音」卻傳不過來。請說明原因。',
            ref: '光是電磁波，靠變動的電場與磁場互相激發而傳播，不需要介質，可以在真空中前進；聲波是靠介質中粒子的振動傳遞的力學波，需要介質。太陽與地球之間的太空幾乎是真空，所以光傳得過來、聲音傳不過來。',
            rubric: ['光（電磁波）不需要介質，可在真空中傳播', '聲波需要介質（粒子振動）才能傳播', '太空近乎真空'],
          },
        ],
      },
      {
        type: 'single', q: '天文學家用不同波段的電磁波觀測宇宙。下列哪一個波段的觀測，最需要把望遠鏡送到大氣層外？',
        options: ['可見光', '無線電波', 'X 射線', '以上都能在地面觀測得很好', '以上都必須在太空觀測'],
        answer: 2, explain: '地球大氣會吸收宇宙來的 X 射線，必須在大氣層外觀測；可見光和大部分無線電波可以穿過大氣，在地面就能觀測（地科 EEd-Vc-3）。',
      },
    ],
  },
};
