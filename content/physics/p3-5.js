// content/physics/p3-5.js：P3-5 繞射（課綱 PKa-Vc-5、PKa-Vc-6）
import { panel, slider, choice, readout, svgPlot } from '../kit.js';
import { slit, Doorway, DOOR_WAVES } from '../../ui/widgets/diffraction.js';
import { DoubleSlit } from '../../ui/widgets/interference.js';
import { singleSlitEnvelope, wavelength, V_SOUND } from '../../sim/waves.js';

const DEG = Math.PI / 180;
// 題組圖：同一個 600 nm 雷射、屏幕 2 m，兩條寬度不同的單狹縫
export const FIG = { lambda: 600e-9, L: 2.0, aA: 0.10e-3, aB: 0.05e-3 };

export default {
  id: 'P3-5',
  title: '繞射',
  minutes: 12,
  codes: ['PKa-Vc-5', 'PKa-Vc-6'],
  summary: '波遇到缺口或障礙物會繞過去；明不明顯，看「波長和缺口大小的比」',
  bridge: {
    known: '生活經驗：躲在門後看不到人，卻聽得到他說話',
    added: '繞射的定義；明顯程度由 λ 與缺口（障礙物）尺寸決定；用惠更斯原理解釋；單狹縫的亮帶寬度',
  },
  steps: [
    {
      title: '波通過缺口：繞到擋板後面',
      html: `
        <p>平面水波打到一塊開了缺口的擋板。用惠更斯原理看：缺口上的每一點都是新的波源，它們發出的子波不只往前，也往兩旁擴散——波就繞進了擋板後面的「陰影區」。這就是<b>繞射</b>。</p>
        <p>畫面右半邊是程式把缺口上幾十個子波源的波一個個加起來算出來的。</p>
        <ul>
          <li>缺口比波長<b>小</b>（或差不多）：缺口像一個點波源，波散成半圓 → 繞射<b>很明顯</b>。</li>
          <li>缺口比波長<b>大很多</b>：大部分波直直穿過，只在邊緣稍微散開 → 繞射不明顯。</li>
        </ul>
        <div class="formula">繞射明不明顯，看 λ / a（波長 ÷ 缺口寬）：越大越明顯</div>
        <p class="note">虛線是「第一暗紋」的方向（a sinθ = λ），用來標出主要波束散開多寬。缺口左邊省略了擋板反射回去的波，畫面才看得清楚。</p>`,
      try: '波長固定 2.5 cm，把缺口從 10 cm 縮到 1 cm：波束從一條直直的光柱變成半圓。再固定缺口，把波長拉長，看到同樣的變化——重要的是比例。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const s = slit(visual, { lamCm: 2.5, aCm: 6 });
        const out = readout(controls);
        const show = () => {
          const th = s.angle();
          out.set(`<div class="meter"><span class="meter-label">λ / a</span><span class="meter-value">${(s.p.lamCm / s.p.aCm).toFixed(2)}</span></div>` +
            `<p class="eq">${th === null ? 'λ ≥ a：沒有暗紋，波散成半圓（繞射非常明顯）' : `主要波束的半角 θ：sinθ = λ/a → θ ≈ ${(th / DEG).toFixed(0)}°`}</p>`);
        };
        slider(controls, { label: '缺口寬 a', min: 1, max: 12, step: 0.5, value: 6, format: (v) => `${v.toFixed(1)} cm`, onInput: (v) => { s.set('aCm', v); show(); } });
        slider(controls, { label: '波長 λ', min: 1.5, max: 4, step: 0.1, value: 2.5, format: (v) => `${v.toFixed(1)} cm`, onInput: (v) => { s.set('lamCm', v); show(); } });
        s.field.playButton(controls);
        show();
        return () => s.destroy();
      },
    },
    {
      title: '聽得到、看不到：因為波長差了一百萬倍',
      html: `
        <p>同一扇 0.9 m 寬的門，換不同的波從外面進來：</p>
        <ul>
          <li><b>聲音</b>：說話的聲音約 100–4000 Hz，波長約 3.4 m 到 9 cm，和門差不多大 → 繞射明顯，門邊的人聽得到。</li>
          <li><b>可見光</b>：波長約 5×10⁻⁷ m，比門小一百多萬倍 → 幾乎直線前進，門邊的人看不到你。</li>
          <li><b>無線電波</b>：AM 廣播波長數百公尺，能繞過建築物和山丘；FM 約 3 m，繞射較不明顯，山後面比較容易收不到。</li>
        </ul>
        <p>所以光其實也會繞射，只是要碰到和波長差不多小的縫（零點幾毫米以下）才看得出來——下一步就來看。</p>
        <p class="note">「散開的角度」用第一暗紋 a sinθ = λ 當指標；真實的波強度是慢慢變弱的，不是一條線外就完全沒有。</p>`,
      try: '先選聲音，把頻率從 5000 Hz 拉到 200 Hz：低音散得更開（從轉角另一邊傳來的音樂，低音比較不容易被擋掉）。再切到可見光看看角度有多小。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const d = new Doorway(visual, { kind: 'voice', f: 500 });
        const out = readout(controls);
        const show = () => {
          const lam = d.lambda;
          out.set(`<div class="meter"><span class="meter-label">${DOOR_WAVES[d.kind].name}${d.kind === 'voice' ? `（${d.f.toFixed(0)} Hz）` : ''} 的波長</span><span class="meter-value">${lam >= 1 ? lam.toFixed(1) + ' m' : lam >= 1e-3 ? (lam * 100).toFixed(1) + ' cm' : (lam * 1e9).toFixed(0) + ' nm'}</span></div>` +
            `<p class="eq">λ / 門寬 = ${(lam / d.a) >= 0.01 ? (lam / d.a).toFixed(2) : (lam / d.a).toExponential(1)}</p>`);
        };
        const fs = slider(controls, { label: '聲音頻率', min: 100, max: 5000, log: true, value: 500, format: (v) => `${v.toFixed(0)} Hz`, onInput: (v) => { d.set('f', v); show(); } });
        choice(controls, { label: '哪一種波', value: 'voice', options: Object.entries(DOOR_WAVES).map(([value, w]) => ({ value, text: w.name })), onChange: (k) => { d.set('kind', k); fs.row.classList.toggle('hidden', k !== 'voice'); show(); } });
        show();
        return () => d.destroy();
      },
    },
    {
      title: '光的單狹縫繞射：縫越窄，亮帶越寬',
      html: `
        <p>雷射光通過一條很窄的狹縫（零點零幾毫米），屏幕上不是一條細細的亮線，而是一條<b>寬寬的中央亮帶</b>，兩旁還有較暗的亮紋。</p>
        <ul>
          <li>狹縫<b>越窄</b> → 中央亮帶<b>越寬</b>（繞射越明顯）。這和直覺「縫越窄、光越集中」剛好相反！</li>
          <li>波長越長（紅光）→ 亮帶越寬。</li>
          <li>屏幕越遠 → 亮帶越寬（角度不變，距離放大）。</li>
        </ul>
        <p>繞射和干涉（P3-4）都只有波才會發生，兩者都是光的波動說的證據。</p>
        <p class="note">屏幕上的強度用單狹縫的公式（把縫上的子波加起來的結果）計算；中央亮帶的寬度（兩個第一暗紋之間）只當讀數。</p>`,
      try: '把縫寬從 0.10 mm 縮到 0.03 mm，看中央亮帶變寬。再把波長從 450 nm 拉到 650 nm。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const ds = new DoubleSlit(visual, { single: true, nm: 600, amm: 0.08, Lm: 2.0, Ymm: 40 });
        const out = readout(controls);
        const show = () => {
          const hw = ds.centralHalfWidth();
          out.set(`<div class="meter"><span class="meter-label">中央亮帶全寬（兩個第一暗紋之間）</span><span class="meter-value">${hw === null ? '—' : (2 * hw).toFixed(1) + ' mm'}</span></div>` +
            `<p class="eq">第一暗紋：a sinθ = λ → sinθ = ${ds.nm} nm ÷ ${ds.amm.toFixed(3)} mm = ${((ds.nm * 1e-9) / (ds.amm * 1e-3)).toFixed(4)}</p>`);
        };
        slider(controls, { label: '縫寬 a', min: 0.02, max: 0.2, step: 0.005, value: 0.08, format: (v) => `${v.toFixed(3)} mm`, onInput: (v) => { ds.set('amm', v); show(); } });
        slider(controls, { label: '波長 λ', min: 400, max: 700, step: 5, value: 600, format: (v) => `${v} nm`, onInput: (v) => { ds.set('nm', v); show(); } });
        slider(controls, { label: '屏幕距離 L', min: 0.5, max: 3, step: 0.05, value: 2.0, format: (v) => `${v.toFixed(2)} m`, onInput: (v) => { ds.set('Lm', v); show(); } });
        show();
        return () => ds.destroy();
      },
    },
  ],
  keyPoints: [
    '繞射：波遇到障礙物或通過缺口時，偏離直線傳播、進入「陰影區」。',
    '繞射的明顯程度看 λ 與缺口（障礙物）尺寸的比：λ 和缺口差不多大或更大時最明顯。',
    '惠更斯原理：缺口上的每一點都是新的波源，所以波會往兩側散開。',
    '聲波波長（公分到公尺）和門窗相近 → 繞射明顯；可見光波長約 10⁻⁷ m → 日常幾乎看不出繞射。',
    '單狹縫：縫越窄、波長越長、屏幕越遠 → 中央亮帶越寬。繞射後波長、頻率、波速都不變。',
  ],
  exam: {
    tests: [
      '判斷哪一種情況繞射最明顯（比較波長與缺口寬度）；水波槽改變頻率或缺口的效果。',
      '生活中的繞射：隔牆聽到聲音、低音比高音更容易繞過障礙、AM 收音比 FM 更能繞過山丘。',
      '單狹縫：縫寬、波長、屏距改變時，中央亮帶寬度的變化（定性）。',
      '繞射與干涉都是波的特性（與 P3-3 光的理論之爭一起考）。',
    ],
    traps: [
      '縫越<b>窄</b>繞射越明顯，中央亮帶越寬（不是越窄越集中）。',
      '繞射明不明顯看的是「比例」λ/a，不是波的強弱或振幅。',
      '光也會繞射，只是可見光波長很短，要很窄的縫才看得到。',
      '繞射後波的波長、頻率、波速都不變，改變的是傳播方向的分布。',
      '彩虹是折射（色散）造成的、肥皂泡的彩色是干涉造成的，都不是繞射。',
    ],
    past: [
      ['113-21', '近視、遠視用凹、凸透鏡矯正是利用折射，不是繞射'],
      ['113-55', '新一代望遠鏡口徑越來越大：收集更多訊號，看得到更暗的天體'],
    ],
    scope: '必修條文只寫到「有繞射現象」與「惠更斯原理可以解釋繞射」。a sinθ = λ 只當動畫的讀數；練習以定性判斷和讀圖為主。',
  },
  quiz: [
    { type: 'choice', q: '水波通過缺口，下列哪一種情況的繞射最明顯？', options: ['缺口 10 cm、波長 1 cm', '缺口 2 cm、波長 2 cm', '缺口 20 cm、波長 2 cm'], answer: 1, explain: 'λ/a 最大（= 1）的那一組繞射最明顯。' },
    { type: 'choice', q: '單狹縫實驗中，把狹縫變窄（其他條件不變），屏幕上中央亮帶的寬度如何變化？', options: ['變寬', '變窄', '不變'], answer: 0, explain: '縫越窄，繞射越明顯，中央亮帶越寬。' },
    { type: 'number', q: '聲速 340 m/s，頻率 425 Hz 的聲音，波長為多少公尺？', answer: 340 / 425, unit: 'm', explain: 'λ = v/f = 340 ÷ 425 = 0.8 m，和門的寬度差不多 → 繞射明顯。' },
  ],
  practice: {
    items: [
      {
        type: 'single', q: '下列現象何者主要是由波的繞射造成的？',
        options: ['在房間外聽得到房內的人說話，卻看不到人', '插在水中的筷子看起來彎折', '雨後天空出現彩虹', '在平面鏡中看到自己的像', '肥皂泡表面出現彩色花紋'],
        answer: 0, explain: '聲波繞過門口和牆角是繞射。筷子彎折是折射；彩虹是折射造成的色散；鏡子成像是反射；肥皂泡的彩色是薄膜干涉。',
      },
      {
        type: 'multi', q: '在水波槽中用同一塊有缺口的擋板做繞射實驗（水深不變），下列哪些操作可以使繞射現象更明顯？',
        options: ['加大缺口的寬度', '降低波源的振動頻率', '減小缺口的寬度', '增加波源的振幅', '提高波源的振動頻率'],
        answer: [1, 2], explain: '水深不變 → 波速不變；頻率降低 → 波長變長（B）。縮小缺口（C）。兩者都使 λ/a 變大。振幅不影響繞射程度（D 錯）。',
      },
      {
        type: 'single', q: 'AM 廣播的電磁波波長約數百公尺，FM 廣播的波長約 3 m。在山區、山丘背面，常發現 AM 比 FM 容易收聽，最主要的原因是？',
        options: ['AM 波長較長，繞射較明顯', 'FM 頻率較高，能量較大', 'FM 波長較短，比較能穿透山壁', 'AM 的波速比較快', '兩者沒有差別，因為電磁波的波速相同'],
        answer: 0, explain: '山丘的尺寸和 AM 的波長相近，AM 較容易繞射到山後；FM 波長短，比較接近直線傳播。兩者在空氣中波速相同（D、E 錯）。',
      },
      {
        type: 'group', title: '單狹縫繞射',
        stem: `<p>以波長 600 nm 的雷射，分別通過寬度不同的甲、乙兩條單狹縫，屏幕距狹縫 ${FIG.L} m。下圖是屏幕上兩者的相對強度分布。</p>`,
        figure(box) {
          const I = (a) => (ymm) => { const y = ymm * 1e-3; return singleSlitEnvelope(y / Math.hypot(y, FIG.L), FIG.lambda, a); };
          box.innerHTML = svgPlot({
            w: 460, h: 220, xmin: -40, xmax: 40, ymin: 0, ymax: 1.15, xticks: [-36, -24, -12, 0, 12, 24, 36], yticks: [0, 0.5, 1],
            xlabel: '屏幕上的位置 y（mm）', ylabel: '相對強度', fmtY: (v) => v.toFixed(1), n: 800,
            series: [
              { fn: I(FIG.aA), color: 'var(--wave)', label: '甲', labelAt: 6 },
              { fn: I(FIG.aB), color: 'var(--wave-2)', label: '乙', labelAt: 20 },
            ],
          });
        },
        items: [
          { type: 'single', q: '甲、乙哪一條狹縫比較窄？', options: ['甲', '乙', '一樣寬', '無法由圖判斷', '要看雷射的亮度'], answer: 1, explain: '乙的中央亮帶比較寬，表示繞射較明顯 → 縫比較窄。' },
          { type: 'number', q: '由圖讀出：甲的中央亮帶（兩個第一暗紋之間）全寬約為多少 mm？', answer: 24, tol: 0.05, unit: 'mm', explain: '甲的第一暗紋約在 ±12 mm，全寬約 24 mm。（對照：L tanθ ≈ Lλ/a = 2 × 600×10⁻⁹ ÷ 0.10×10⁻³ = 0.012 m。）' },
          {
            type: 'multi', q: '若只改變一個條件，下列敘述哪些正確？',
            options: ['改用藍色雷射，甲的中央亮帶會變窄', '把甲的縫寬加大，繞射會更明顯', '把屏幕移遠，甲的中央亮帶會變寬', '把雷射調暗，中央亮帶會變窄', '光通過狹縫後頻率變低，所以亮帶變寬'],
            answer: [0, 2], explain: '藍光波長較短 → 亮帶較窄（A）；縫變寬 → 繞射較不明顯（B 錯）；屏幕越遠，同一角度對應的寬度越大（C）；亮度不影響寬度（D 錯）；繞射不改變頻率（E 錯）。',
          },
        ],
      },
      {
        type: 'written', points: 3,
        q: '請說明：為什麼日常生活中聲音的繞射很明顯，光的繞射卻很難察覺？',
        ref: '繞射是否明顯，取決於波長與障礙物（或缺口）大小的比。聲波的波長約數公分到數公尺，和門、窗、牆角的大小相近，所以很容易繞過去；可見光的波長約 4×10⁻⁷ 到 7×10⁻⁷ m，遠小於日常物體，因此幾乎沿直線前進，要非常窄的縫才看得出繞射。',
        rubric: ['指出繞射明顯程度與「波長和障礙物（缺口）尺寸的比」有關', '說明聲波波長與門窗等日常物體尺寸相近', '說明可見光波長（約 10⁻⁷ m）遠小於日常物體'],
      },
    ],
  },
};

// 給測試用：說話聲音的波長範圍（100 Hz 與 4000 Hz）
export const VOICE = { lo: wavelength(V_SOUND, 4000), hi: wavelength(V_SOUND, 100) };
