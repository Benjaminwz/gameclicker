// content/physics/p5-3.js：P5-3 核能與放射性（課綱 PBa-Vc-3、PBa-Vc-4、PNc-Vc-1、PNc-Vc-2、PKe-Vc-2）
import { panel, slider, choice, readout, liveText, sci } from '../../kit.js';
import { massEnergy, EV } from '../../../sim/phys.js';

const U = 1.66054e-27; // 原子質量單位 u（kg）
/** 鈾-235 吸收一顆中子後分裂成鋇-141、氪-92 和 3 顆中子（原子質量，單位 u）。 */
export const FISSION = { U235: 235.0439, n: 1.00866, Ba141: 140.9144, Kr92: 91.9262 };
export const fissionDm = () => (FISSION.U235 + FISSION.n - (FISSION.Ba141 + FISSION.Kr92 + 3 * FISSION.n)) * U;
export const REACTOR = { dm: 3.0e-28, P: 300e6, eta: 0.3 };

/** 原子序 → 元素名稱（衰變鏈用）。 */
const ELEM = { 81: '鉈 Tl', 82: '鉛 Pb', 83: '鉍 Bi', 84: '釙 Po', 86: '氡 Rn', 88: '鐳 Ra', 90: '釷 Th', 91: '鏷 Pa', 92: '鈾 U' };

export default {
  id: 'P5-3',
  title: '核能與放射性',
  minutes: 13,
  codes: ['PBa-Vc-3', 'PBa-Vc-4', 'PNc-Vc-1', 'PNc-Vc-2', 'PKe-Vc-2'],
  summary: '核反應後總質量變少，少掉的質量變成能量 E = Δmc²；α、β 衰變改變原子序',
  bridge: {
    known: '國中：原子由質子、中子、電子組成；核能發電與輻射的基本認識',
    added: '質能互換 E = Δmc²；核分裂與核融合；由功率算每秒反應次數；α、β、γ 衰變如何改變原子序與質量數；核電廠的能量轉換與輻射防護',
  },
  steps: [
    {
      title: '質量少了一點點，能量多了很多',
      html: `
        <p>鈾-235 吸收一顆中子後分裂成鋇、氪和 3 顆中子。把反應前後的質量加起來比一比：<b>反應後比較輕</b>。</p>
        <div class="formula">釋放的能量 E = Δm c²　（c² = 9 × 10¹⁶ m²/s²，所以一點點質量就是很多能量）</div>
        <p>注意：核子（質子＋中子）總數沒有少，少掉的是「質量」。燃料也不是全部質量都變成能量，只有約千分之一。</p>
        <p>發電功率 P、效率 η、每次釋放 E，就能算出每秒要發生幾次核分裂：</p>
        <div class="formula">每秒反應次數 R = P ÷ (η × E)</div>`,
      try: '拉電功率滑桿：300 MW、效率 33%，每秒大約要 3 × 10¹⁹ 次核分裂。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const show = liveText(out);
        const dm = fissionDm(), E = massEnergy(dm);
        let P = 300, eta = 0.33;
        const draw = () => {
          show(`<table><tbody>
            <tr><td>反應前：鈾-235 ＋ 中子</td><td>${(FISSION.U235 + FISSION.n).toFixed(4)} u</td></tr>
            <tr><td>反應後：鋇-141 ＋ 氪-92 ＋ 3 中子</td><td>${(FISSION.Ba141 + FISSION.Kr92 + 3 * FISSION.n).toFixed(4)} u</td></tr>
            <tr><td><b>質量損失 Δm</b></td><td><b>${(dm / U).toFixed(4)} u = ${sci(dm)} kg</b></td></tr>
            <tr><td>每次釋放 E = Δmc²</td><td>${sci(E)} J（約 ${(E / EV / 1e6).toFixed(0)} MeV）</td></tr>
            <tr><td>每秒反應次數 R = P/(ηE)</td><td><b>${sci((P * 1e6) / (eta * E))} 次/秒</b></td></tr></tbody></table>`);
        };
        slider(controls, { label: '電功率', min: 10, max: 1000, value: P, log: true, format: (v) => `${v} MW`, onInput: (v) => { P = v; draw(); } });
        slider(controls, { label: '效率', min: 0.2, max: 0.5, step: 0.01, value: eta, format: (v) => `${Math.round(v * 100)}%`, onInput: (v) => { eta = v; draw(); } });
        draw();
        return null;
      },
    },
    {
      title: '放射衰變：α、β、γ 怎麼改變原子核',
      html: `
        <ul><li><b>α 衰變</b>：放出氦-4 原子核（2 質子 2 中子）→ 原子序 −2、質量數 −4。和<b>強力</b>有關。</li>
        <li><b>β 衰變</b>：核內一個中子變成質子，放出電子（和反微中子）→ 原子序 +1、質量數不變。這是<b>弱作用</b>造成的。</li>
        <li><b>γ 衰變</b>：放出高能電磁波（光子）→ 原子序、質量數都不變。</li></ul>
        <p>鈾-238 經 α、β、β 三步變成鈾-234：先變釷-234，再變鏷-234，最後回到鈾（原子序 92），只是少了 4 個核子。</p>`,
      try: '從鈾-238 開始，依序按 α、β、β：原子序 92 → 90 → 91 → 92，質量數 238 → 234 → 234 → 234。按「重來」可以再試別的順序。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        let Z = 92, A = 238, log = [];
        const draw = () => out.set(`<div class="kv">目前：<b>${ELEM[Z] ?? `原子序 ${Z}`}-${A}</b>（原子序 ${Z}、質量數 ${A}）</div>${log.length ? `<p>${log.join(' → ')}</p>` : '<p>還沒衰變。</p>'}`);
        const step = (k) => {
          if (k === 'a') { Z -= 2; A -= 4; log.push('α（Z−2、A−4，強力相關）'); }
          else if (k === 'b') { Z += 1; log.push('β（Z+1、A 不變，弱作用）'); }
          else if (k === 'g') { log.push('γ（都不變）'); }
          else { Z = 92; A = 238; log = []; }
          draw();
        };
        choice(controls, { label: '衰變', value: null, options: [{ value: 'a', text: 'α' }, { value: 'b', text: 'β' }, { value: 'g', text: 'γ' }, { value: 'r', text: '重來' }], onChange: step });
        draw();
        return null;
      },
    },
    {
      title: '核電廠：從原子核到插座',
      html: `
        <p>核電廠的能量一路轉換：</p>
        <div class="formula">核分裂（質能轉換）→ 熱能 → 水蒸氣推動渦輪（熱能→動能）→ 發電機（電磁感應）→ 電能</div>
        <p>臺灣的核電廠用的是<b>核分裂</b>；太陽的能量來自<b>核融合</b>（氫融合成氦）。</p>
        <p><b>輻射防護</b>三原則：時間（待越短越好）、距離（離越遠越好）、屏蔽。穿透力 α &lt; β &lt; γ：一張紙擋得住 α，幾毫米的鋁擋得住 β，γ 要厚鉛或混凝土。</p>`,
      try: '選 γ 射線，換不同的屏蔽：紙和鋁都擋不住，只有厚鉛能大幅減弱。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const STOP = { a: 0, b: 1, g: 2 }, SHIELD = ['紙', '鋁板（數毫米）', '厚鉛板'];
        let r = 'g', s = 0;
        const draw = () => {
          const ok = s >= STOP[r];
          out.set(`<div class="kv">${{ a: 'α 射線（氦原子核）', b: 'β 射線（高能電子）', g: 'γ 射線（高能電磁波）' }[r]} 碰到 <b>${SHIELD[s]}</b></div><p class="${ok ? 'good' : 'bad'}"><b>${ok ? '擋住了' : '穿過去了'}</b></p>`);
        };
        choice(controls, { label: '射線', value: r, options: [{ value: 'a', text: 'α' }, { value: 'b', text: 'β' }, { value: 'g', text: 'γ' }], onChange: (v) => { r = v; draw(); } });
        choice(controls, { label: '屏蔽', value: s, options: SHIELD.map((text, value) => ({ value, text })), onChange: (v) => { s = v; draw(); } });
        draw();
        return null;
      },
    },
  ],
  keyPoints: [
    '核反應後總質量變小，Δm 變成能量 E = Δmc²；核子數不變，燃料只有極小部分的質量變成能量。',
    '每秒反應次數 = 電功率 ÷（效率 × 每次釋放的能量）。',
    'α：Z −2、A −4；β：Z +1、A 不變（中子變質子，弱作用）；γ：都不變。',
    '核電廠：核分裂 → 熱 → 蒸汽推渦輪 → 發電機（電磁感應）。太陽靠核融合。',
    '輻射防護：時間、距離、屏蔽；穿透力 α < β < γ。',
  ],
  exam: {
    tests: [
      '由質量損失算能量（E = Δmc²），再配合功率、效率算每秒反應次數或燃料量。',
      '核電廠中有哪些能量轉換；核分裂與核融合的分辨。',
      '衰變前後原子序、質量數的變化；判斷是 α 還是 β 衰變；衰變和強力、弱作用的關係。',
      '放射線的性質、穿透力與防護；放射治療（射束的能量、深度）。',
    ],
    traps: [
      '以為核反應後「核子」變少：核子數守恆，少的是質量。',
      '以為燃料全部質量都變成能量：只有約千分之一。',
      '臺灣核電廠用的是核分裂，不是核融合。',
      'β 射線是電子（帶電粒子），γ 射線才是電磁波。',
      'β 衰變原子序是 +1（中子變質子），不是 −1。',
    ],
    past: [
      ['115-18', '月球小型核反應器：質量損失、E = Δmc²、每秒核反應次數 RN = Pe/(33% × EN)'],
      ['113-19', '核電廠的能量轉換與反應：質能轉換、熱能轉動能、核分裂（不是核融合）'],
      ['112-34', '核分裂發電後反應爐內原子總質量減少；鈾燃料並非全部質量都轉換成熱能'],
      ['112-51', '鈾-238 α 衰變成釷-234；鉈-206 β 衰變成鉛-206'],
      ['112-52', '（非選）鈾-238 衰變到鈾-234 的三個階段，哪些涉及強作用、哪些涉及弱作用'],
      ['113-22、23', '放射治療：電子、質子、X 光射束的吸收劑量隨深度的變化；光子頻率與能量成正比'],
    ],
    scope: '課綱 PBa-Vc-3（E = mc²）、PBa-Vc-4（核融合與核分裂）、PNc-Vc-1（原子核的分裂）、PNc-Vc-2（核能發電與輻射安全）、PKe-Vc-2（中子經弱作用衰變）。',
  },
  quiz: [
    { type: 'number', q: '某核反應的質量損失為 1.0 × 10⁻²⁸ kg，釋放的能量為多少焦耳？（c = 3 × 10⁸ m/s）', answer: 1e-28 * 3e8 * 3e8, unit: 'J', explain: 'E = Δmc² = 10⁻²⁸ × 9 × 10¹⁶ = 9 × 10⁻¹² J。' },
    { type: 'choice', q: '臺灣核能電廠利用的核反應是哪一種？', options: ['核融合', '核分裂', 'α 衰變', '化學燃燒'], answer: 1, explain: '鈾-235 吸收中子後分裂，釋放能量並放出更多中子（連鎖反應）。' },
    { type: 'choice', q: '原子核發生 α 衰變後，原子序如何改變？', options: ['增加 2', '減少 2', '減少 4', '不變'], answer: 1, explain: '放出 2 個質子＋2 個中子：原子序 −2、質量數 −4。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於核分裂發電，下列哪些正確？',
        options: ['反應後產物的總質量小於反應前', '減少的質量依 E = Δmc² 轉換成能量', '鈾燃料的全部質量都轉換成能量', '核能電廠利用核融合發電', '核能電廠最後是靠電磁感應產生電能'],
        answer: [0, 1, 4],
        explain: '只有極小部分質量轉換（C 錯）；核電廠用核分裂（D 錯）；蒸汽推渦輪帶動發電機（E）。',
      },
      {
        type: 'group', title: '小型核反應器',
        stem: `<p>某小型核反應器中，每次核分裂的質量損失 Δm = 3.0 × 10⁻²⁸ kg，核能轉換為電能的效率為 ${REACTOR.eta * 100}%，輸出電功率為 ${REACTOR.P / 1e6} MW。（c = 3.0 × 10⁸ m/s）</p>`,
        items: [
          { type: 'number', q: '每次核分裂釋放的能量為多少焦耳？', answer: REACTOR.dm * 3.0e8 * 3.0e8, unit: 'J', explain: 'E = 3.0 × 10⁻²⁸ × (3.0 × 10⁸)² = 2.7 × 10⁻¹¹ J。' },
          { type: 'number', q: '每秒需要發生多少次核分裂？（可用科學記號作答，例如 3.7e19）', answer: REACTOR.P / (REACTOR.eta * REACTOR.dm * 3.0e8 * 3.0e8), unit: '次', explain: 'R = P/(ηE) = 3 × 10⁸ ÷ (0.3 × 2.7 × 10⁻¹¹) ≈ 3.7 × 10¹⁹ 次/秒。' },
          {
            type: 'single', q: '下列敘述何者正確？',
            options: ['核分裂釋放的能量全部變成電能', '反應後反應器內的核子（質子＋中子）總數減少', '反應前後核子總數不變，減少的是總質量', '核分裂放出的中子不能再引發其他核分裂', '核反應不遵守能量守恆'],
            answer: 2,
            explain: '核子數守恆，質量減少轉成能量；效率只有 30%（A 錯）；放出的中子可引發連鎖反應（D 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '鈾-238（原子序 92）發生一次 α 衰變後，會變成下列何者？',
        options: ['鈾-234（原子序 92）', '釷-234（原子序 90）', '鏷-238（原子序 91）', '鈾-238（原子序 92）', '鐳-226（原子序 88）'],
        answer: 1,
        explain: 'α 衰變：原子序 92 − 2 = 90（釷），質量數 238 − 4 = 234。',
      },
      {
        type: 'multi', q: '關於 β 衰變，下列哪些正確？',
        options: ['原子核內一個中子轉變成質子，並放出電子', '衰變後原子序增加 1', '衰變後質量數減少 1', 'β 衰變和弱作用有關', 'β 射線是波長很短的電磁波'],
        answer: [0, 1, 3],
        explain: '質量數不變（C 錯）；β 射線是高能電子，γ 射線才是電磁波（E 錯）。',
      },
      {
        type: 'single', q: '一張紙就能擋住的放射線是哪一種？',
        options: ['γ 射線', 'β 射線', 'α 射線', 'X 光', '中子射線'],
        answer: 2,
        explain: 'α 粒子（氦核）帶 2 個正電荷、質量大，很快就把能量交給物質，穿透力最弱。',
      },
      {
        type: 'single', q: '太陽能夠長期發光發熱，主要的能量來源是什麼？',
        options: ['核融合', '核分裂', '化學燃燒', '重力收縮', '放射性衰變'],
        answer: 0,
        explain: '太陽核心的氫原子核融合成氦，質量損失轉換成能量。',
      },
    ],
  },
};
