// content/physics/p3-3.js：P3-3 反射、折射與光的兩大理論（課綱 PKa-Vc-3、PKa-Vc-4、PKa-Vc-6）
import { panel, slider, choice, toggle, readout, button } from '../kit.js';
import { Huygens, refraction, Race } from '../../ui/widgets/optics.js';

const DEG = Math.PI / 180;

const MEDIA = {
  'air-water': { n1: 1.0, n2: 1.33, text: '空氣 → 水' },
  'air-glass': { n1: 1.0, n2: 1.5, text: '空氣 → 玻璃' },
  'water-air': { n1: 1.33, n2: 1.0, text: '水 → 空氣' },
  'glass-air': { n1: 1.5, n2: 1.0, text: '玻璃 → 空氣' },
};

export default {
  id: 'P3-3',
  title: '反射、折射與光的兩大理論',
  minutes: 14,
  codes: ['PKa-Vc-3', 'PKa-Vc-4', 'PKa-Vc-6'],
  summary: '用惠更斯原理解釋反射與折射；微粒說和波動說都能解釋折射角，決勝負的是「水中光速」',
  bridge: {
    known: '國中：反射定律（入射角 = 反射角）、光從空氣斜射入水會偏向法線',
    added: '用惠更斯原理「解釋」為什麼會這樣；sinθ₁/sinθ₂ = v₁/v₂；牛頓微粒說與惠更斯波動說的爭論，以及實驗怎麼決定勝負',
  },
  steps: [
    {
      title: '惠更斯原理：波前上的每一點都是新波源',
      html: `
        <p>17 世紀末，惠更斯提出一個作圖法：</p>
        <div class="formula">波前上的每一點，都可以看成發出圓形「子波」的新波源；一小段時間後，所有子波的包絡線（公切線）就是新的波前。</div>
        <p>用這個方法，平面波會繼續是平面波、圓形波會繼續是圓形波——這看起來理所當然，但同一個方法還能解釋<b>反射、折射、繞射</b>（P3-5），這才是它厲害的地方。</p>
        <p>切到「缺口」：擋板只讓缺口那一段波前通過，缺口上的點各自發出子波，波就「繞」到擋板後面了。</p>`,
      try: '依序切換「平面波」「圓形波」「缺口」。在缺口模式把缺口拉窄（比波長還小），波後面幾乎變成半圓：缺口像一個新的點波源。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const h = new Huygens(visual, { mode: 'plane' });
        const gap = slider(controls, { label: '缺口寬', min: 10, max: 160, step: 2, value: 40, format: (v) => `${v} px（波長 48 px）`, onInput: (v) => h.set('gap', v) });
        gap.row.classList.add('hidden');
        choice(controls, { label: '波前', value: 'plane', options: [{ value: 'plane', text: '平面波' }, { value: 'circle', text: '圓形波' }, { value: 'gap', text: '缺口' }], onChange: (m) => { h.set('mode', m); gap.row.classList.toggle('hidden', m !== 'gap'); } });
        toggle(controls, { label: '畫出子波', value: true, onChange: (v) => h.set('showWavelets', v) });
        h.playButton(controls);
        return () => h.destroy();
      },
    },
    {
      title: '折射：波前的一端先「慢下來」',
      html: `
        <p>平面波斜斜地打到水面。波前的左端先碰到水，進入水中後走得比較慢；右端還在空氣中快快地走。於是<b>波前轉彎</b>了——這就是折射。</p>
        <p>用惠更斯原理算（或看畫面上紅藍條紋在界面上是不是接得起來）：沿著界面，兩邊的波必須「步調一致」，於是</p>
        <div class="formula">sinθ₁ / sinθ₂ = v₁ / v₂ = λ₁ / λ₂ = n₂ / n₁　　（n = c / v，叫折射率）</div>
        <ul>
          <li>從快的介質進入慢的介質（n 變大）：<b>偏向法線</b>，波長變短。</li>
          <li>頻率不變（P3-1：換介質頻率不變）。</li>
          <li>反射：同一個介質、同樣的波速，所以<b>反射角 = 入射角</b>。</li>
        </ul>
        <p class="note">角度都是和<b>法線</b>的夾角。畫面上淡淡的反射波強度是用波動的邊界條件算的（空氣射入水中，正向入射時只反射約 2%）。</p>`,
      try: '空氣 → 水，把入射角從 0° 拉到 80°：折射角永遠比入射角小。再看界面上方和下方的條紋間距：水中的波長比較短。最後切到「水 → 空氣」，入射角拉大到 50° 左右會發生什麼？（延伸：全反射）',
      build(stage) {
        const { visual, controls } = panel(stage);
        const r = refraction(visual, { theta1: 40, n1: 1.0, n2: 1.33 });
        const out = readout(controls);
        const show = () => {
          const p = r.p, th2 = r.theta2();
          const s1 = Math.sin(p.theta1 * DEG);
          out.set(th2 === null
            ? `<p class="warn-line">sinθ₂ = sinθ₁ × n₁/n₂ = ${(s1 * p.n1 / p.n2).toFixed(2)} &gt; 1：不可能，光全部反射回去（全反射，延伸內容）。</p>`
            : `<div class="meter"><span class="meter-label">入射角 θ₁ → 折射角 θ₂</span><span class="meter-value">${p.theta1.toFixed(0)}° → ${(th2 / DEG).toFixed(1)}°</span></div>` +
              `<p class="eq">sinθ₁ / sinθ₂ = ${s1.toFixed(3)} / ${Math.sin(th2).toFixed(3)} = ${p.theta1 === 0 ? '（正向入射，不偏折）' : (s1 / Math.sin(th2)).toFixed(3)}</p>` +
              `<p class="eq">v₁ / v₂ = λ₁ / λ₂ = n₂ / n₁ = ${(p.n2 / p.n1).toFixed(3)}　｜　反射約 ${(r.reflectance() * 100).toFixed(1)}%（標量波模型；真實的光斜射時還和偏振有關）</p>`);
        };
        slider(controls, { label: '入射角 θ₁', min: 0, max: 80, step: 1, value: 40, format: (v) => `${v}°`, onInput: (v) => { r.set('theta1', v); show(); } });
        choice(controls, { label: '介質', value: 'air-water', options: Object.entries(MEDIA).map(([value, m]) => ({ value, text: m.text })), onChange: (k) => { r.set('n1', MEDIA[k].n1); r.set('n2', MEDIA[k].n2); show(); } });
        toggle(controls, { label: '顯示反射波', value: true, onChange: (v) => r.set('showRefl', v) });
        r.field.playButton(controls);
        show();
        return () => r.destroy();
      },
    },
    {
      title: '光是粒子還是波？看水中的光速',
      html: `
        <p>17–18 世紀，關於光的本質有兩派：</p>
        <ul>
          <li><b>微粒說（牛頓）</b>：光是一顆顆小粒子。反射像球撞牆彈回；折射是因為水「吸引」光粒子，垂直於水面的速度變大，所以偏向法線——<b>光在水中比較快</b>。</li>
          <li><b>波動說（惠更斯）</b>：光是波。用上一步的子波作圖，偏向法線代表<b>光在水中比較慢</b>。</li>
        </ul>
        <p>兩種理論都能解釋「偏向法線」，所以光看折射角分不出誰對。它們的預測只在<b>水中光速</b>剛好相反。</p>
        <p>因為牛頓的聲望，微粒說在 18 世紀較占上風。19 世紀初楊氏的雙狹縫干涉（P3-4）讓波動說抬頭；<b>1850 年傅科</b>量到光在水中比在空氣中慢，與波動說的預測一致。</p>
        <p>故事還沒完：1905 年愛因斯坦用「光子」解釋光電效應，光又有了粒子性——今天我們說光具有<b>波粒二象性</b>（P6 量子現象）。</p>`,
      try: '先選「微粒說」看它的預測，再按「揭曉實驗結果」。換成「波動說」再看一次。改變入射角：兩種理論給的折射角都一樣，只有速度的預測不同。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const race = new Race(visual, { n: 1.33, theta1: 45 });
        choice(controls, { label: '理論', value: 'particle', options: [{ value: 'particle', text: '微粒說（牛頓）' }, { value: 'wave', text: '波動說（惠更斯）' }], onChange: (m) => race.set('model', m) });
        slider(controls, { label: '入射角', min: 10, max: 75, step: 1, value: 45, format: (v) => `${v}°`, onInput: (v) => race.set('theta1', v) });
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        const b = button(r, '揭曉實驗結果（傅科，1850）', () => { race.set('showExp', !race.showExp); b.textContent = race.showExp ? '隱藏實驗結果' : '揭曉實驗結果（傅科，1850）'; });
        race.playButton(r);
        return () => race.destroy();
      },
    },
  ],
  keyPoints: [
    '惠更斯原理：波前上每一點都可視為新的波源，子波的包絡線就是新的波前；可解釋反射、折射、繞射。',
    '反射定律：反射角 = 入射角（都從法線量）。',
    '折射：sinθ₁/sinθ₂ = v₁/v₂ = λ₁/λ₂ = n₂/n₁，頻率不變。進入波速較慢的介質 → 偏向法線、波長變短。',
    '微粒說預測光在水中較快，波動說預測較慢；兩者都能解釋折射角。',
    '1850 年傅科測得水中光速較慢 → 支持波動說。之後光電效應又顯示粒子性 → 波粒二象性。',
  ],
  exam: {
    tests: [
      '用惠更斯原理判斷波前形狀、前進方向，或解釋反射、折射。',
      '由偏折方向判斷哪一側波速較慢（偏向法線的那一側較慢）；水波由深水進入淺水也是同一件事。',
      '微粒說與波動說：各自怎麼解釋折射、關鍵的判別實驗是什麼（水中光速）。',
      '科學史與科學本質：理論的取捨靠「可被實驗檢驗的預測」，不是靠權威。',
    ],
    traps: [
      '偏向法線代表（波動說）速度<b>變慢</b>；只有微粒說才預測變快。',
      '折射時頻率不變，變的是波速和波長。',
      '兩個理論都能解釋折射的角度，<b>決勝負的是水中光速</b>，不是折射角。',
      '入射角、反射角、折射角都是和<b>法線</b>的夾角，不是和界面。',
    ],
    past: [
      ['111-51', '（非選）波由慢速介質進入快速介質：畫出法線與偏折方向（偏離法線）'],
      ['115-49', '（非選）光由慢波速介質射向快波速介質：畫出反射光線與折射光線'],
      ['113-21', '眼睛與相機成像：靠透鏡的折射形成倒立實像，不是干涉或繞射'],
    ],
    scope: '全反射、臨界角不在 P3 的必修條文中，動畫裡只當延伸，練習不出題。',
  },
  quiz: [
    { type: 'choice', q: '光從空氣斜射入水中，折射光偏向法線。依波動說，光在水中的速度比在空氣中？', options: ['快', '慢', '一樣'], answer: 1, explain: 'sinθ₁/sinθ₂ = v₁/v₂，θ₂ < θ₁ → v₂ < v₁。' },
    { type: 'number', q: '光以入射角 30° 從空氣（n = 1.00）射入玻璃（n = 1.50），折射角的正弦值 sinθ₂ 是多少？', answer: Math.sin(30 * DEG) / 1.5, answerText: '0.333（= 1/3）', explain: 'n₁ sinθ₁ = n₂ sinθ₂ → sinθ₂ = 1.00 × 0.5 ÷ 1.50 ≈ 0.333。' },
    { type: 'choice', q: '下列哪一個實驗結果，可以判斷牛頓微粒說和惠更斯波動說誰對？', options: ['反射角等於入射角', '光由空氣射入水中會偏向法線', '測量光在水中的速度', '光在均勻介質中沿直線前進'], answer: 2, explain: '其他三項兩個理論都能解釋；只有水中光速的預測相反（微粒說：較快；波動說：較慢）。' },
  ],
  practice: {
    items: [
      {
        type: 'single', q: '在水波槽中，水波由深水區斜向進入淺水區（淺水區波速較慢）。下列關於波的變化何者正確？',
        options: ['頻率變大，行進方向偏向法線', '波長變長，行進方向偏離法線', '波長變短，行進方向偏向法線', '波長不變，行進方向不變', '頻率變小，行進方向偏離法線'],
        answer: 2, explain: '頻率不變；波速變慢 → 波長變短；由慢的一側較偏向法線（sinθ ∝ v）。',
      },
      {
        type: 'multi', q: '一束單色光由空氣以入射角 θ（0° &lt; θ &lt; 90°）射入水中。下列敘述哪些正確？',
        options: ['光的頻率不變', '光在水中的波長比在空氣中短', '折射角小於入射角', '入射角變大時，折射角變小', '反射角小於入射角'],
        answer: [0, 1, 2], explain: '換介質頻率不變（A）；水中光速較慢 → 波長較短（B）、偏向法線（C）。入射角變大，折射角也變大（D 錯）；反射角 = 入射角（E 錯）。',
      },
      {
        type: 'single', q: '下列何者是惠更斯原理的主要內容？',
        options: ['光是由微小的粒子所組成', '波前上的每一點都可視為新的波源，各子波的包絡面即為新的波前', '波速等於頻率乘以波長', '入射角等於反射角', '光在真空中的速度是定值'],
        answer: 1, explain: '這是惠更斯的作圖原理；用它可以推出反射定律和折射定律。',
      },
      {
        type: 'group', title: '光的本質之爭',
        stem: `<p>十七世紀，牛頓主張光是由微小粒子組成：光由空氣進入水中時，粒子受到水的吸引，垂直於水面的速度分量增加、平行於水面的分量不變，因而偏向法線。惠更斯則主張光是一種波，並以子波的概念解釋折射。</p>
               <p>1850 年，傅科利用旋轉鏡裝置，測得光在水中的速率約為在空氣中的四分之三。</p>`,
        items: [
          { type: 'single', q: '依牛頓的微粒說，光由空氣進入水中後，速率如何變化？', options: ['變快', '變慢', '不變', '先變快再變慢', '無法預測'], answer: 0, explain: '垂直分量增加、平行分量不變 → 合速度變大。' },
          {
            type: 'number', q: '若光由空氣以 53° 入射水中，折射角為 37°（sin53° ≈ 0.8、sin37° ≈ 0.6）。依波動說，光在水中的速率是空氣中的幾倍？',
            answer: 0.6 / 0.8, unit: '倍', explain: 'sinθ₁/sinθ₂ = v₁/v₂ → v₂/v₁ = sin37°/sin53° = 0.6/0.8 = 0.75，和傅科的實驗結果一致。',
          },
          {
            type: 'multi', q: '關於這段科學史，下列敘述哪些正確？',
            options: ['兩種理論都能解釋「光由空氣射入水中偏向法線」', '傅科的實驗結果支持微粒說', '一個理論要被接受，需要能做出可被實驗檢驗的預測', '因為牛頓的地位崇高，微粒說的預測必定正確', '傅科的實驗證明了光完全不具有粒子性'],
            answer: [0, 2], explain: '兩者都能解釋偏折方向（A）；水中較慢 → 支持波動說（B 錯）；理論靠可檢驗的預測（C）；權威不等於正確（D 錯）；後來光電效應顯示光也有粒子性，傅科實驗只排除了「微粒說的這個預測」（E 錯）。',
          },
        ],
      },
      {
        type: 'number', q: '某單色光在空氣中的波長為 600 nm，進入折射率 1.5 的玻璃後，波長為多少 nm？',
        answer: 600 / 1.5, unit: 'nm', explain: '頻率不變，波速變為 c/1.5 → 波長 λ = v/f 也變為 1/1.5：600 ÷ 1.5 = 400 nm。',
      },
    ],
  },
};
