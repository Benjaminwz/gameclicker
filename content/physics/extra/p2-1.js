// content/physics/p2-1.js：P2-1 運動與牛頓定律（課綱 PEb-Vc-1、PEb-Vc-2、PEb-Vc-4、PEb-Vc-5、PKb-Vc-2）
import { panel, slider, choice, toggle, readout, liveText, svgPlot } from '../../kit.js';
import { MotionLab, FallLab, Friction } from '../../../ui/widgets/mech.js';
import { vtAt, segAcc, segDisp } from '../../../sim/phys.js';

// 題組「電動機車」的 v–t 圖（測試用同一組數字重算答案）
export const SCOOTER = { m: 150, pts: [[0, 0], [6, 12], [16, 12], [20, 0]] };
// 課程動畫用的汽車與起重機
const CAR = [[0, 0], [4, 12], [12, 12], [18, 0]];
const CRANE = [[0, 0], [2, 1], [8, 1], [10, 0]];

export default {
  id: 'P2-1',
  title: '運動與牛頓定律',
  minutes: 15,
  codes: ['PEb-Vc-1', 'PEb-Vc-2', 'PEb-Vc-4', 'PEb-Vc-5', 'PKb-Vc-2'],
  summary: 'v–t 圖：斜率是加速度、面積是位移；合力的方向永遠和加速度相同，不一定和速度相同',
  bridge: {
    known: '國中：速度、加速度、牛頓三大運動定律、摩擦力',
    added: '從伽利略的思辯到牛頓定律；用 v–t 圖讀加速度、位移、合力；終端速度；靜摩擦力會「看情況」改變大小',
  },
  steps: [
    {
      title: '伽利略：輕的重的，一起落地',
      html: `
        <p>亞里斯多德認為：重的東西落得快，物體要一直受力才會一直動。伽利略用斜面實驗和思想實驗推翻了它：</p>
        <p><b>沒有空氣阻力時，所有物體下落的加速度都一樣</b>（約 9.8 m/s²），和質量無關；運動不需要力來「維持」，改變運動才需要力。</p>
        <p>日常看到羽毛落得慢，是因為<b>空氣阻力</b>。阻力隨速度變大，等到阻力和重力一樣大，合力為零，速度就不再增加：這就是<b>終端速度</b>。</p>
        <div class="formula">終端速度：mg = b·v<sup>β</sup>　→　v<sub>終</sub> ∝ m<sup>1/β</sup></div>`,
      try: '先關掉空氣阻力：兩條 v–t 線完全重疊。打開阻力（β = 2）：4 g 的球終端速度是 1 g 的 2 倍（√4）。改成 β = 1：變成 4 倍。學測就考過反過來：從終端速度的比例推 β。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const lab = new FallLab(visual, { m1: 1, m2: 4, beta: 2, air: true });
        toggle(controls, { label: '有空氣阻力', value: true, onChange: (v) => lab.set('air', v) });
        choice(controls, { label: '阻力 ∝ v^β', value: 2, options: [{ value: 1, text: 'β = 1' }, { value: 2, text: 'β = 2' }], onChange: (v) => lab.set('beta', v) });
        choice(controls, { label: '重球質量', value: 4, options: [{ value: 4, text: '4 g' }, { value: 9, text: '9 g' }], onChange: (v) => lab.set('m2', v) });
        lab.playButton(controls);
        return () => lab.destroy();
      },
    },
    {
      title: 'v–t 圖：斜率是加速度，面積是位移',
      html: `
        <p>學測最愛給一張 v–t 圖，問一串東西。全部都能從圖上讀：</p>
        <div class="formula">加速度 a = 斜率　　位移 = 圖線下的面積　　合力 F = ma</div>
        <p>等速度那一段斜率為 0 → <b>合力為零</b>（引擎的推力剛好抵銷阻力，不是「沒有力」）。減速段斜率是負的 → 合力和運動方向相反。</p>`,
      try: '看紅點走到每一段：加速段 a = 12/4 = 3 m/s²，減速段 a = −12/6 = −2 m/s²。著色的面積就是車走過的距離。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const lab = new MotionLab(visual, { points: CAR, mass: 1200 });
        const out = readout(controls);
        const show = liveText(out);
        const segs = CAR.slice(1).map((_, i) => `${['加速', '等速', '減速'][i]}：a = ${segAcc(CAR, i).toFixed(1)} m/s²，F合 = ${(1200 * segAcc(CAR, i)).toFixed(0)} N，位移 ${segDisp(CAR, i).toFixed(0)} m`);
        show(`<b>質量 1200 kg 的汽車</b><br>${segs.join('<br>')}`);
        lab.playButton(controls);
        return () => lab.destroy();
      },
    },
    {
      title: '合力跟著加速度走，不一定跟著速度走',
      html: `
        <p>起重機把重物往上吊：先加速、再等速、最後減速停下。三段的<b>速度都向上</b>，但合力呢？</p>
        <ul><li>加速上升：a 向上 → 合力向上（拉力 &gt; 重力）</li><li>等速上升：a = 0 → 合力為零（拉力 = 重力）</li><li>減速上升：a 向下 → <b>合力向下</b>（拉力 &lt; 重力），和速度方向相反</li></ul>
        <p>牛頓第二定律 F = ma 說的是：<b>合力和加速度永遠同方向</b>。同樣的道理，等速率轉彎（圓周運動）時合力一直和速度垂直，物體還是在「加速」。</p>`,
      try: '盯著最後一段（減速）：藍色 v 向上，綠色 a 和紅色 F合 都向下。再看中間等速段：a 和 F合 都消失了。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const lab = new MotionLab(visual, { points: CRANE, vertical: true, mass: 500, height: 360 });
        lab.playButton(controls);
        return () => lab.destroy();
      },
    },
    {
      title: '摩擦力、正向力：大小會「看情況」',
      html: `
        <p>推一個放在桌上的木塊：推力還小時，木塊不動，<b>靜摩擦力剛好等於推力</b>（不是固定值）。推力超過<b>最大靜摩擦力</b> μ<sub>s</sub>N 才會滑動，之後受的是<b>動摩擦力</b> μ<sub>k</sub>N，大小固定。</p>
        <p>正向力 N 是桌面「頂住」木塊的力。它從哪來？兩個表面的原子靠得很近時，電子雲互相排斥：<b>正向力和摩擦力的來源都是電磁力</b>，不是萬有引力。</p>`,
      try: '把推力從 0 慢慢拉到 9 N：木塊不動，摩擦力跟著推力一起變大。超過 9.8 N 的瞬間木塊滑出去，摩擦力掉到 5.9 N。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const lab = new Friction(visual, { m: 2, mus: 0.5, muk: 0.3 });
        slider(controls, { label: '推力', min: 0, max: 16, step: 0.2, value: 0, format: (v) => `${v.toFixed(1)} N`, onInput: (v) => lab.set('push', v) });
        const out = readout(controls);
        out.set('質量 2 kg、μ<sub>s</sub> = 0.5、μ<sub>k</sub> = 0.3：最大靜摩擦力 9.8 N、動摩擦力 5.9 N');
        return () => lab.destroy();
      },
    },
  ],
  keyPoints: [
    '伽利略：沒有空氣阻力時，落體加速度和質量無關；力是改變運動的原因，不是維持運動的原因（慣性）。',
    'v–t 圖：斜率 = 加速度、面積 = 位移；等速段合力為零。',
    '<b>合力和加速度永遠同方向</b>（F = ma），和速度不一定同方向：減速時相反、等速率圓周運動時垂直。',
    '終端速度：阻力 = 重力時合力為零。阻力 ∝ v^β → v<sub>終</sub> ∝ m<sup>1/β</sup>。',
    '靜摩擦力隨推力改變，最大值 μ<sub>s</sub>N；滑動後是固定的 μ<sub>k</sub>N。正向力、摩擦力本質上都是電磁力。',
  ],
  exam: {
    tests: [
      '給一張 v–t 圖，判斷各段的加速度、位移、合力、阻力作的功（常和能量一起考）。',
      '加速、等速、減速三段中，位移、速度、加速度、合力各指向哪裡（起重機、電梯）。',
      '由速度變化和時間用 F = ma 算平均力（安全氣囊、撞擊）。',
      '終端速度：由不同質量的終端速度比例推出阻力和速度的關係。',
      '力的來源：正向力、摩擦力、張力都是電磁力（常和基本交互作用一起考）。',
    ],
    traps: [
      '以為速度向上合力就向上：<b>減速上升時合力向下</b>。',
      '以為等速前進「不需要力」：引擎仍要出力抵銷阻力，只是<b>合力</b>為零。',
      '等速率轉彎以為合力為零：速度方向在變，有加速度，合力指向圓心（和速度垂直）。',
      '靜摩擦力不一定等於 μ<sub>s</sub>N：沒滑動時它等於推力，μ<sub>s</sub>N 只是上限。',
      '單位：km/h 要先除以 3.6 變成 m/s（108 km/h = 30 m/s）。',
    ],
    past: [
      ['115-10', '汽車 v–t 圖：加速度比、各段位移（面積）、減速時阻力作的功'],
      ['115-11', '起重機吊重物三段運動：位移、速度、加速度、合力的方向關係'],
      ['113-27', '安全氣囊題組：由 108 km/h 減到 54 km/h 的時間，算駕駛人受的水平定力'],
      ['113-26', '由安全氣囊的充氣壓力–時間圖，讀出達到保護壓力所需的時間'],
      ['112-33', '質量 1、4、9 g 的球終端速度比 1:2:3 → 推出阻力 F ∝ v^β 的 β'],
      ['111-2', '颱風等速率轉彎時合力與速度垂直；直線等速時合力為零；減速時合力與速度相反'],
      ['111-1', '由颱風預測路徑圖估算平均移動速率'],
      ['112-36', '磁鐵斜靠在直桿上靜止：力的平衡、摩擦力是否必要'],
    ],
    scope: '課綱 PEb-Vc-1、PEb-Vc-2（伽利略之前與伽利略對運動的思辯）、PEb-Vc-4（牛頓三大運動定律）、PEb-Vc-5（摩擦力、正向力、彈力）、PKb-Vc-2（重力場中的運動，定性）。',
  },
  quiz: [
    { type: 'choice', q: '在 v–t 圖中，圖線與時間軸所圍的面積代表什麼？', options: ['加速度', '位移', '合力', '動能'], answer: 1, explain: '速度 × 時間 = 位移，所以面積是位移；斜率才是加速度。' },
    { type: 'number', q: '質量 2 kg 的物體受到 6 N 的合力，加速度量值為多少 m/s²？', answer: 6 / 2, unit: 'm/s²', explain: 'a = F/m = 6 ÷ 2 = 3 m/s²。' },
    { type: 'choice', q: '電梯向上運動並逐漸減速準備停下，此時電梯所受合力的方向為何？', options: ['向上', '向下', '合力為零', '無法判斷'], answer: 1, explain: '減速上升：加速度向下，合力和加速度同方向，所以向下。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '電動機車的 v–t 圖',
        stem: `<p>一輛電動機車（連同騎士質量 ${SCOOTER.m} kg）在平直道路上由靜止出發，速度隨時間的變化如下圖。</p>`,
        figure(box) {
          box.innerHTML = svgPlot({ title: '速度–時間圖', xmin: 0, xmax: 20, ymin: 0, ymax: 14, xticks: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20], yticks: [0, 4, 8, 12], xlabel: '時間 t（s）', ylabel: '速度（m/s）', series: [{ fn: (t) => vtAt(SCOOTER.pts, t).v }] });
        },
        items: [
          {
            type: 'single', q: '下列敘述何者正確？',
            options: ['加速階段的加速度量值比減速階段大', '0～6 s 的位移為 72 m', '減速階段機車所受合力的方向與運動方向相同', '全程位移為 168 m', '6～16 s 機車所受的合力為零'],
            answer: 4,
            explain: '加速段 a = 12/6 = 2 m/s²、減速段 12/4 = 3 m/s²（A 錯）；0～6 s 位移 = ½ × 6 × 12 = 36 m（B 錯）；減速時合力與運動方向相反（C 錯）；全程 36 + 120 + 24 = 180 m（D 錯）；等速段合力為零（E）。',
          },
          {
            type: 'number', q: '減速階段（16～20 s）機車所受合力的量值為多少 N？',
            answer: SCOOTER.m * Math.abs(segAcc(SCOOTER.pts, 2)), unit: 'N',
            explain: 'a = (0 − 12)/(20 − 16) = −3 m/s²，|F| = ma = 150 × 3 = 450 N。',
          },
          {
            type: 'multi', q: '下列哪些正確？',
            options: ['加速階段的合力量值為 300 N', '等速階段機車不受任何力，因此馬達不必出力', '減速階段的位移為 24 m', '全程的平均速率為 9 m/s', '加速階段與減速階段的位移比為 2 : 3'],
            answer: [0, 2, 3],
            explain: '150 × 2 = 300 N（A）；等速時合力為零，但馬達仍要出力抵銷阻力（B 錯）；½ × 4 × 12 = 24 m（C）；180 m ÷ 20 s = 9 m/s（D）；36 : 24 = 3 : 2（E 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '一物體在水平面上作等速率圓周運動。下列敘述何者正確？',
        options: ['所受合力為零', '合力方向與速度方向相同', '合力方向始終與速度方向垂直', '加速度為零', '速度保持不變'],
        answer: 2,
        explain: '速率不變但方向一直在變，所以有加速度（指向圓心），合力也指向圓心，和速度垂直。速度是向量，方向變了就不是「不變」。',
      },
      {
        type: 'multi', q: '電梯由一樓從靜止開始上升，先加速、再等速、最後減速停在十樓。關於「減速上升」階段，下列哪些正確？',
        options: ['電梯的速度向上', '電梯的加速度向上', '電梯所受的合力向下', '乘客受到地板的正向力小於其重量', '電梯的位移向下'],
        answer: [0, 2, 3],
        explain: '仍在上升，所以速度、位移都向上（A 對、E 錯）；減速 → 加速度、合力向下（B 錯、C 對）；乘客的合力向下：重力 > 正向力（D）。',
      },
      {
        type: 'single', q: '兩顆大小相同、質量分別為 m 與 4m 的球從高處由靜止落下。若空氣阻力 F = bv²（b 與質量無關），則質量 4m 的球的終端速度為質量 m 的幾倍？',
        options: ['1/2', '1', '4', '2', '16'],
        answer: 3,
        explain: '終端速度時 mg = bv² → v = √(mg/b) ∝ √m，質量 4 倍 → 速度 2 倍。',
      },
      {
        type: 'number', q: '質量 60 kg 的乘客隨車以 72 km/h 前進。發生正面碰撞時，安全帶在 0.10 s 內使他的速度均勻降為零。安全帶對乘客的平均力量值約為多少 N？',
        answer: 60 * (72 / 3.6) / 0.1, unit: 'N',
        explain: '72 km/h = 20 m/s；a = 20 ÷ 0.10 = 200 m/s²；F = ma = 60 × 200 = 12000 N（約體重的 20 倍）。',
      },
      {
        type: 'single', q: '質量 2 kg 的木塊靜置在水平桌面上，木塊與桌面的靜摩擦係數為 0.5、動摩擦係數為 0.3（g = 9.8 m/s²）。以 6 N 的水平力推木塊，此時木塊所受摩擦力的量值為何？',
        options: ['0 N', '6 N', '5.9 N', '9.8 N', '19.6 N'],
        answer: 1,
        explain: '最大靜摩擦力 = 0.5 × 2 × 9.8 = 9.8 N > 6 N，木塊不動；不動時合力為零，靜摩擦力 = 推力 = 6 N。5.9 N 是滑動以後的動摩擦力。',
      },
      {
        type: 'single', q: '下列何者是伽利略對運動的主張？',
        options: ['若沒有空氣阻力，輕重不同的物體同時落下會同時著地', '較重的物體一定落得較快', '物體要持續運動，必須持續受力', '行星的軌道是橢圓', '天上的運動和地上的運動遵守不同的規律'],
        answer: 0,
        explain: 'B、C、E 是亞里斯多德的看法；行星軌道是橢圓是克卜勒第一定律。',
      },
    ],
  },
};
