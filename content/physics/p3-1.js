// content/physics/p3-1.js：P3-1 波的描述：v = fλ（課綱 PKa-Vc-1）
import { panel, slider, choice, toggle, readout, liveText, svgPlot, fix } from '../kit.js';
import { Rope } from '../../ui/widgets/rope.js';
import { wavelength, waveSpeed, V_SOUND } from '../../sim/waves.js';

// 題組圖的參數（測試會用同一組數字重算答案）
export const FIG = { lambda: 0.8, T: 0.2, A: 5, xP: 0.2 };

export default {
  id: 'P3-1',
  title: '波的描述：v = fλ',
  minutes: 12,
  codes: ['PKa-Vc-1'],
  summary: '波傳的是振動與能量，不是物質；波速由介質決定、頻率由波源決定，波長是結果',
  bridge: {
    known: '國中：橫波與縱波、振幅、波長、頻率、週期，波速 = 頻率 × 波長',
    added: '波速由「介質」決定、頻率由「波源」決定；換介質時頻率不變；用波形圖和位移–時間圖讀出這些量',
  },
  steps: [
    {
      title: '波往前跑，彈簧圈卻只在原地上下動',
      html: `
        <p>左邊的手（波源）上下抖動，長彈簧上就出現一個個波峰往右跑。仔細看<b>紅點</b>那一圈：它只在自己的位置上下振動，從來沒有往右走。</p>
        <p>往右傳的是「振動的狀態」和<b>能量</b>：每一圈都在重複它左邊那圈「稍早之前」的動作。</p>
        <div class="formula">波速 v = 頻率 f × 波長 λ　　週期 T = 1 / f</div>
        <p>為什麼？波源每振動一次（經過一個週期 T），波形剛好往前推進一個波長 λ，所以 v = λ / T = fλ。</p>
        <p class="note">這條彈簧的波速固定是 1.00 m/s（波速由彈簧本身決定）。你能改的只有手抖動的頻率和幅度。</p>`,
      try: '把頻率從 0.50 Hz 拉到 1.00 Hz：新的波從手那邊傳出去，<b>波長變一半</b>，但波前進的速度沒變，f × λ 永遠是 1.00 m/s。再看右下角紅點的位移圖：一個週期 T 剛好是 1/f。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const rope = new Rope(visual, { v: 1, f: 0.5, A: 0.22, L: 4 });
        const out = readout(controls);
        const show = liveText(out);
        rope.update = ((up) => (dt) => {
          up.call(rope, dt);
          const lam = rope.measured?.[0]?.value;
          show(`<div class="meter"><span class="meter-label">頻率 f（手）</span><span class="meter-value">${rope.f.toFixed(2)} Hz　T = ${(1 / rope.f).toFixed(2)} s</span></div>` +
            `<div class="meter"><span class="meter-label">從畫面量到的波長 λ</span><span class="meter-value">${lam ? lam.toFixed(2) + ' m' : '等波傳過來…'}</span></div>` +
            `<p class="eq">f × λ = ${rope.f.toFixed(2)} × ${lam ? lam.toFixed(2) : '?'} ≈ ${lam ? (rope.f * lam).toFixed(2) : '?'} m/s　（波速 v = ${rope.v.toFixed(2)} m/s）</p>`);
        })(rope.update);
        slider(controls, { label: '頻率 f', min: 0.25, max: 2, step: 0.05, value: 0.5, format: (v) => `${v.toFixed(2)} Hz`, onInput: (v) => { rope.f = v; } });
        slider(controls, { label: '振幅 A', min: 0.05, max: 0.3, step: 0.01, value: 0.22, format: (v) => `${(v * 100).toFixed(0)} cm`, onInput: (v) => { rope.A = v; } });
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        rope.playButton(r);
        const again = document.createElement('button'); again.type = 'button'; again.className = 'btn small'; again.textContent = '重新開始'; again.onclick = () => rope.restart(); r.append(again);
        return () => rope.destroy();
      },
    },
    {
      title: '橫波和縱波：差在「振動方向」',
      html: `
        <p><b>橫波</b>：質點振動方向和波前進方向<b>垂直</b>（上下抖彈簧）。<b>縱波</b>：質點振動方向和波前進方向<b>平行</b>（前後推拉彈簧）。</p>
        <p>縱波會形成擠在一起的<b>密部</b>和散開的<b>疏部</b>。聲波就是空氣的縱波：喇叭振膜前後推空氣，疏密一路傳到你耳朵。</p>
        <p>兩種波都滿足 v = fλ。縱波的波長＝相鄰兩個密部的距離。</p>
        <p class="note">陷阱：把縱波每一圈「往右的位移」畫成「往上」，會得到一條正弦曲線（打開下面的位移圖）。課本和考題常這樣畫縱波——<b>圖長得像橫波，不代表它是橫波</b>。</p>
        <p class="note">這裡讓兩種波的波速一樣，方便比較；真實的彈簧圈，橫波和縱波的波速並不相同。</p>`,
      try: '切到「縱波」，盯著紅色那一圈：它只在原地左右晃。再打開「位移–位置圖」，對照密部的位置：密部在曲線「由正到負」的地方。最後拉聲音頻率，看看 20 Hz 和 20000 Hz 的波長差多少。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const rope = new Rope(visual, { v: 1, f: 0.75, A: 0.12, L: 4, mode: 'longitudinal', graph: false, height: 300 });
        choice(controls, { label: '波的種類', value: 'longitudinal', options: [{ value: 'transverse', text: '橫波' }, { value: 'longitudinal', text: '縱波' }], onChange: (m) => { rope.set('mode', m); rope.A = m === 'transverse' ? 0.22 : 0.12; } });
        toggle(controls, { label: '縱波下面畫「位移–位置圖」', value: false, onChange: (v) => rope.set('graph', v) });
        const out = readout(controls);
        const showSound = (f) => {
          const lam = wavelength(V_SOUND, f);
          out.set(`<div class="meter"><span class="meter-label">空氣中的聲音：${f >= 1000 ? (f / 1000).toFixed(1) + ' kHz' : f.toFixed(0) + ' Hz'}</span><span class="meter-value">λ = ${lam >= 1 ? lam.toFixed(2) + ' m' : (lam * 100).toFixed(1) + ' cm'}</span></div>` +
            `<p class="eq">λ = v / f = ${V_SOUND} m/s ÷ ${f.toFixed(0)} Hz（20 °C 空氣中聲速約 ${V_SOUND} m/s）</p>`);
        };
        slider(controls, { label: '聲音頻率', min: 20, max: 20000, log: true, value: 343, format: (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)} kHz` : `${v.toFixed(0)} Hz`), onInput: showSound });
        showSound(343);
        rope.playButton(controls);
        return () => rope.destroy();
      },
    },
    {
      title: '換一條彈簧：頻率不變，波長跟著波速變',
      html: `
        <p>把兩條不同的彈簧接起來（右邊那條比較重，波速較慢）。波從左邊傳過接點進入右邊：</p>
        <ul>
          <li><b>頻率不變</b>：接點那一圈同時屬於兩條彈簧，左邊帶它每秒振動幾次，它就帶右邊每秒振動幾次。</li>
          <li><b>波速改變</b>：由新的介質決定。</li>
          <li>所以<b>波長改變</b>：λ = v / f，波速變慢 → 波長變短。</li>
        </ul>
        <p>生活例子：聲音從空氣（約 343 m/s）進入水中（約 1500 m/s），頻率不變，波長變長約 4 倍；光從空氣進入玻璃，頻率不變，波速和波長都變小（P3-3）。</p>
        <p class="note">延伸：真實的接點還會反射一部分的波（打開「顯示反射波」）。進入比較慢的介質時，反射波會倒過來。這不在必修條文裡，不用背。</p>`,
      try: '把「介質 2 的波速」拉到 0.50 m/s：右邊的波長變一半，但兩邊量到的頻率一樣。再拉到 2.00 m/s，波長變兩倍。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const rope = new Rope(visual, { v: 1, v2: 0.5, f: 0.6, A: 0.2, L: 4.4, probeX: 3.3, noTrace: true });
        const out = readout(controls);
        const show = liveText(out);
        rope.update = ((up) => (dt) => {
          up.call(rope, dt);
          const m = Object.fromEntries((rope.measured ?? []).map((x) => [x.name, x.value]));
          show(`<div class="meter"><span class="meter-label">頻率（兩邊都一樣，由波源決定）</span><span class="meter-value">${rope.f.toFixed(2)} Hz</span></div>` +
            `<p class="eq">介質 1：λ₁ = v₁/f = ${(rope.v / rope.f).toFixed(2)} m（畫面量到 ${m['λ₁'] ? m['λ₁'].toFixed(2) : '…'} m）</p>` +
            `<p class="eq">介質 2：λ₂ = v₂/f = ${(rope.v2 / rope.f).toFixed(2)} m（畫面量到 ${m['λ₂'] ? m['λ₂'].toFixed(2) : '…'} m）</p>` +
            `<p class="eq">λ₂ / λ₁ = v₂ / v₁ = ${(rope.v2 / rope.v).toFixed(2)}</p>`);
        })(rope.update);
        slider(controls, { label: '介質 2 的波速', min: 0.4, max: 2, step: 0.05, value: 0.5, format: (v) => `${v.toFixed(2)} m/s`, onInput: (v) => rope.set('v2', v) });
        slider(controls, { label: '頻率 f', min: 0.3, max: 1.2, step: 0.05, value: 0.6, format: (v) => `${v.toFixed(2)} Hz`, onInput: (v) => { rope.f = v; } });
        toggle(controls, { label: '顯示反射波（延伸）', value: false, onChange: (v) => rope.set('reflect', v) });
        rope.playButton(controls);
        return () => rope.destroy();
      },
    },
  ],
  keyPoints: [
    '波傳遞的是振動狀態與能量；介質的質點只在平衡位置附近振動，不會跟著波前進。',
    'v = fλ、T = 1/f。<b>波速由介質決定，頻率由波源決定</b>，波長是兩者的結果。',
    '同一介質中提高頻率：波速不變、波長變短。',
    '波進入另一種介質：頻率不變，波速和波長同比例改變（λ₂/λ₁ = v₂/v₁）。',
    '橫波：振動 ⊥ 傳播；縱波：振動 ∥ 傳播，有密部與疏部。聲波是縱波；地震的 P 波是縱波、S 波是橫波。',
  ],
  exam: {
    tests: [
      '從<b>波形圖</b>（位移–位置）讀振幅、波長；從<b>位移–時間圖</b>讀週期；再用 v = λ/T 算波速。',
      '改變波源頻率、或波換到另一種介質時，判斷 v、f、λ 哪些變、哪些不變。',
      '分辨橫波與縱波（看振動方向和傳播方向的關係），常和聲波、地震波（地科）一起考。',
      '探究題：要檢驗「波速和什麼有關」，該控制哪些變因。',
    ],
    traps: [
      '提高頻率以為波速變快：同一介質中波速不變，是<b>波長變短</b>。',
      '波進入新介質以為頻率會變：<b>頻率不變</b>。',
      '以為介質會跟著波往前跑：質點只在原地振動。',
      '縱波常被畫成正弦曲線（位移圖），不要因此說它是橫波。',
      '波形圖的橫軸是「位置」、位移–時間圖的橫軸是「時間」，讀錯軸就把波長和週期搞混。',
    ],
    past: [
      ['111-49', '飲酒後血流速度的波動：由疊加的圖形判斷高頻、低頻成分的頻率範圍'],
      ['111-50', '同一介質中入射波與反射波：波速相同、頻率因都卜勒效應改變'],
    ],
    scope: '課綱條文（PKa-Vc-1）是「波速、頻率、波長的數學關係」。反射波倒立等內容是延伸，只在動畫裡出現，不出題。',
  },
  quiz: [
    { type: 'number', q: '頻率 440 Hz 的聲音，在聲速 343 m/s 的空氣中，波長約多少公尺？', answer: 343 / 440, answerText: '0.78', unit: 'm', explain: 'λ = v / f = 343 ÷ 440 ≈ 0.78 m。' },
    { type: 'choice', q: '同一條繩子（張力不變），把手抖動的頻率變成兩倍，波長會變成原來的幾倍？', options: ['兩倍', '不變', '一半', '四分之一'], answer: 2, explain: '同一介質波速不變，λ = v/f，f 變兩倍 → λ 變一半。' },
    { type: 'choice', q: '聲波從空氣傳入水中（水中聲速較快），下列何者不變？', options: ['波速', '波長', '頻率', '三者都會改變'], answer: 2, explain: '頻率由波源決定，換介質時不變；波速變快，所以波長變長。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '繩上的週期波',
        stem: `<p>一條長繩的左端由手上下振動，產生向右傳播的週期波。圖（甲）是某一瞬間繩子的形狀（位移–位置圖）；圖（乙）是繩上 P 點（x = ${FIG.xP} m）的位移隨時間的變化。</p>`,
        figure(box) {
          const k = (2 * Math.PI) / FIG.lambda, w = (2 * Math.PI) / FIG.T;
          box.innerHTML =
            svgPlot({ title: '（甲）某瞬間的繩形', xmin: 0, xmax: 1.6, ymin: -7, ymax: 7, xticks: [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 1.6], yticks: [-5, 0, 5], xlabel: '位置 x（m）', ylabel: '位移（cm）', fmtX: (x) => x.toFixed(1), series: [{ fn: (x) => -FIG.A * Math.sin(k * x) }] }) +
            svgPlot({ title: '（乙）P 點的位移–時間圖', xmin: 0, xmax: 0.4, ymin: -7, ymax: 7, xticks: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4], yticks: [-5, 0, 5], xlabel: '時間 t（s）', ylabel: '位移（cm）', fmtX: (x) => x.toFixed(2), series: [{ fn: (t) => FIG.A * Math.sin(w * t - k * FIG.xP), color: 'var(--wave-2)' }] });
        },
        items: [
          { type: 'number', q: '這列波的波速為多少 m/s？', answer: FIG.lambda / FIG.T, unit: 'm/s', explain: '由（甲）讀出 λ = 0.8 m（相鄰兩波峰的距離），由（乙）讀出 T = 0.2 s，v = λ/T = 4 m/s。' },
          {
            type: 'multi', q: '關於這列繩波，下列敘述哪些正確？',
            options: ['繩上的質點每秒向右移動 4 m', '振幅為 5 cm', '頻率為 5 Hz', '這是一列縱波', '相鄰兩波峰相距 0.4 m'],
            answer: [1, 2],
            explain: '振幅 5 cm（B）；f = 1/T = 1/0.2 = 5 Hz（C）。質點只上下振動，不會往右跑（A 錯）；振動方向（上下）⊥ 傳播方向（向右），是橫波（D 錯）；波峰間距是一個波長 0.8 m（E 錯）。',
          },
          {
            type: 'single', q: '若手振動的頻率變為原來的 2 倍（繩子不變），則下列何者正確？',
            options: ['波速變為 8 m/s', '波長變為 0.4 m', '週期變為 0.4 s', '振幅一定變為 2 倍', '波長變為 1.6 m'],
            answer: 1,
            explain: '波速由繩子決定，不變（4 m/s）；f 變 10 Hz → λ = v/f = 0.4 m；週期變 0.1 s；振幅和頻率無關。',
          },
        ],
      },
      {
        type: 'single', q: '下列哪一種波屬於縱波？',
        options: ['繩子上下抖動產生的波', '空氣中傳播的聲波', '電磁波', '地震的 S 波', '吉他弦上的振動'],
        answer: 1,
        explain: '聲波在空氣中是疏密波（縱波）。繩波、弦振動、電磁波、S 波的振動方向都垂直於傳播方向，是橫波。地震的 P 波才是縱波（地科會考）。',
      },
      {
        type: 'multi', q: '同一支音叉發出的聲音，分別在空氣（聲速約 343 m/s）與水中（約 1500 m/s）傳播。下列敘述哪些正確？',
        options: ['在水中的頻率比較高', '在水中的波長比較長', '聲速主要由介質決定', '聲音從空氣傳入水中時頻率不變', '在水中的週期比較短'],
        answer: [1, 2, 3],
        explain: '頻率（和週期）由音叉決定，兩處相同（A、E 錯）；水中波速大，λ = v/f 較長（B）；波速由介質決定（C）；換介質頻率不變（D）。',
      },
      {
        type: 'number', q: '人耳可聽到的頻率範圍約為 20 Hz 到 20000 Hz。以聲速 340 m/s 計算，20000 Hz 聲波的波長約為多少公分？',
        answer: (340 / 20000) * 100, unit: 'cm', explain: 'λ = 340 ÷ 20000 = 0.017 m = 1.7 cm。（20 Hz 則是 17 m：可聽聲音的波長跨了一千倍。）',
      },
      {
        type: 'single', q: '小華用長彈簧做實驗，想檢驗「在同一條彈簧上，波速與手抖動的頻率無關」。下列哪一個實驗設計最恰當？',
        options: ['用同一條彈簧、拉成同樣長度，只改變抖動頻率，分別量波速', '換三條不同的彈簧，用同樣的頻率抖動', '同一條彈簧拉得越來越長，頻率不變', '同時改變頻率和彈簧拉長的程度', '只量一次波長，就能下結論'],
        answer: 0,
        explain: '要檢驗某個變因（頻率）的影響，就只改它、其他條件（彈簧、拉長程度）都固定，這叫控制變因。B、C 改的是介質；D 同時改兩個變因，無法判斷是誰造成的。',
      },
      {
        type: 'written', points: 3,
        q: '請說明：為什麼波從一種介質進入另一種介質時，頻率不會改變，但波長會改變？',
        ref: '兩介質交界處的質點同時屬於兩種介質：它被入射波帶動每秒振動幾次，就帶動另一邊的介質每秒振動幾次，所以頻率由波源決定、不變。波速由介質決定，換介質後波速改變，依 λ = v/f，波長跟著改變。',
        rubric: ['指出交界處的質點同時屬於兩介質（或：每個質點都被前一個帶動，振動次數相同）', '說明頻率由波源決定，因此不變', '說明波速改變，依 λ = v/f 波長隨之改變'],
      },
    ],
  },
};
