// content/chem/c1-3.js：C1-3 三相圖與元素的分類（課綱 CAb-Vc-1、CAb-Vc-2）
import { panel, slider, choice, readout, meter, Graph } from '../kit.js';
import { PTable, KIND_NAME } from './ptable.js';
import { PHASE, ELEMENTS } from '../../sim/chem.js';

/**
 * 示意的三相圖邊界（壓力以 atm、對數座標）：
 *   氣液線：三相點 → 臨界點，用 ln P 對 1/T 的直線（克勞修斯—克拉珀龍的形狀）連起來；
 *   昇華線：低溫處同樣的形狀，但比氣液線陡；
 *   固液線：水的斜率為負（加壓會融化）、CO₂ 為正。
 */
export function boundaries(sub) {
  const ph = PHASE[sub], [Tt, Pt] = ph.triple, [Tc, Pc] = ph.critical;
  const K = (t) => t + 273.15;
  const slopeVap = Math.log(Pc / Pt) / (1 / K(Tt) - 1 / K(Tc));
  const vap = (T) => Pt * Math.exp(slopeVap * (1 / K(Tt) - 1 / K(T)));
  const sub2 = (T) => Pt * Math.exp(slopeVap * 1.6 * (1 / K(Tt) - 1 / K(T)));
  const melt = sub === 'water' ? (P) => Tt - 0.0075 * (P - Pt) : (P) => Tt + 0.02 * (P - Pt);
  return { vap, sub: sub2, melt, Tt, Pt, Tc, Pc };
}
export function phaseAt(sub, T, P) {
  const b = boundaries(sub);
  if (T >= b.Tc && P >= b.Pc) return '超臨界流體';
  if (T <= b.Tt && P < b.sub(T)) return '氣態';           // 三相點左側：昇華線以下是氣態
  if (T <= b.melt(P)) return '固態';                     // 固液線左側是固態
  if (T < b.Tc && P > b.vap(T)) return '液態';           // 氣液線以上是液態
  return '氣態';
}

export default {
  id: 'C1-3',
  title: '三相圖與元素的分類',
  minutes: 10,
  codes: ['CAb-Vc-1', 'CAb-Vc-2'],
  summary: '三相圖告訴你物質在某個溫度、壓力下是固、液還是氣；元素可分成金屬、類金屬、非金屬',
  bridge: {
    known: '國中：物質的三態、熔點與沸點；金屬與非金屬的性質',
    added: '三相圖的讀法：三相點、臨界點、正常沸點／熔點；水與 CO₂ 的差異（乾冰昇華）；金屬、類金屬、非金屬在週期表上的位置',
  },
  steps: [
    {
      title: '三相圖：溫度＋壓力決定狀態',
      html: `
        <p><b>三相圖</b>（CAb-Vc-1）以溫度為橫軸、壓力為縱軸，畫出固、液、氣三個區域：</p>
        <ul>
          <li>線上：兩相共存（例：1 atm、100 °C 的水沸騰）。</li>
          <li><b>三相點</b>：三相共存的唯一一點（水約 0.01 °C、0.006 atm）。</li>
          <li><b>臨界點</b>以上：液、氣分不出來（超臨界流體）。</li>
        </ul>
        <p>水的固液線往<b>左</b>傾（加壓冰會融化，冰的密度比水小）；CO₂ 的三相點壓力約 5.1 atm，比 1 atm 高，所以在 1 atm 下乾冰不會變成液體，而是直接<b>昇華</b>（約 −78.5 °C）。</p>
        <p class="note">邊界是用三相點、臨界點等關鍵點與典型形狀畫的示意圖，壓力是對數座標。</p>`,
      try: '選 CO₂，把壓力固定在 1 atm、溫度從 −100 °C 往上拉：從固態直接變氣態。改成 10 atm 再試：會經過液態。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const p = { sub: 'water', T: 25, P: 1 };
        const axes = () => (p.sub === 'water' ? { min: -40, max: 420, label: '溫度（°C）' } : { min: -110, max: 60, label: '溫度（°C）' });
        const g = new Graph(visual, {
          x: axes(), y: { min: 0.001, max: 1000, log: true, label: '壓力（atm）', fmt: (v) => String(v) }, height: 320,
          draw(gr) {
            const b = boundaries(p.sub), isW = p.sub === 'water';
            gr.curve((T) => (T >= b.Tt && T <= b.Tc ? b.vap(T) : NaN), { color: gr.c.wave, label: '氣液', labelAt: isW ? 250 : 10 });
            gr.curve((T) => (T <= b.Tt ? b.sub(T) : NaN), { color: gr.c.wave3, label: '昇華', labelAt: isW ? -25 : -90 });
            const pts = []; for (let lp = Math.log10(b.Pt); lp <= 3; lp += 0.02) pts.push([b.melt(10 ** lp), 10 ** lp]);
            gr.polyline(pts, { color: gr.c.wave2 });
            gr.point(b.Tt, b.Pt, { label: '三相點', r: 4 }); gr.point(b.Tc, b.Pc, { label: '臨界點', r: 4, align: 'right' });
            gr.hline(1, { label: '1 atm' });
            gr.point(p.T, p.P, { color: gr.c.vPos, label: phaseAt(p.sub, p.T, p.P) });
          },
        });
        const out = readout(controls);
        const show = () => { g.ax = axes(); g.refresh(); out.set(meter(`${p.sub === 'water' ? '水' : '二氧化碳'}：${p.T} °C、${p.P} atm`, phaseAt(p.sub, p.T, p.P))); };
        const tS = slider(controls, { label: '溫度', min: -110, max: 420, step: 1, value: 25, format: (v) => `${v} °C`, onInput: (v) => { p.T = v; show(); } });
        choice(controls, { label: '物質', value: 'water', options: [{ value: 'water', text: '水' }, { value: 'co2', text: 'CO₂（乾冰）' }], onChange: (v) => { p.sub = v; p.T = v === 'water' ? 25 : -100; tS.set(p.T); show(); } });
        slider(controls, { label: '壓力', min: 0.001, max: 1000, log: true, value: 1, format: (v) => `${v} atm`, onInput: (v) => { p.P = v; show(); } });
        show();
        return () => g.destroy();
      },
    },
    {
      title: '金屬、類金屬、非金屬',
      html: `
        <p>元素可依性質分成三類（CAb-Vc-2）：</p>
        <ul>
          <li><b>金屬</b>：有金屬光澤、導電導熱好、有延展性；位於週期表左側與中間，容易失去電子。</li>
          <li><b>非金屬</b>：多不導電（石墨例外）、固態時易碎；位於右上方，容易得到電子（鈍氣除外）。</li>
          <li><b>類金屬</b>：性質介於兩者之間，例如硼、矽；矽是半導體，是晶片的材料。</li>
        </ul>`,
      try: '把元素一個個拉過去：顏色分出三大類加上鈍氣。注意金屬和非金屬之間的階梯狀交界，類金屬就在那條交界上。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const pt = new PTable(visual, { Z: 14, mode: 'kind' });
        const out = readout(controls);
        const show = () => { const e = ELEMENTS[pt.Z - 1]; out.set(meter(`${e.name}（${e.sym}）`, KIND_NAME[e.kind])); pt.refresh(); };
        slider(controls, { label: '原子序', min: 1, max: 20, step: 1, value: 14, format: (v) => `${v}`, onInput: (v) => { pt.Z = v; show(); } });
        show();
        return () => pt.destroy();
      },
    },
  ],
  keyPoints: [
    '三相圖：線上兩相共存；三相點三相共存；臨界點以上為超臨界流體。',
    '水的固液線斜率為負（加壓使冰融化）；CO₂ 為正。',
    'CO₂ 三相點壓力約 5.1 atm，所以 1 atm 下乾冰直接昇華（約 −78.5 °C）。',
    '元素分為金屬（光澤、導電、延展）、非金屬、類金屬（如硼、矽，半導體）。',
  ],
  exam: {
    tests: [
      '三相圖判讀：給定溫度與壓力判斷狀態；加壓、降溫時的相變化路徑。',
      '水與 CO₂ 三相圖的差異（冰的密度、乾冰昇華）。',
      '由性質判斷金屬、非金屬、類金屬。',
    ],
    traps: [
      '在 1 atm 下乾冰不會熔化成液體，而是昇華。',
      '水的固液線往左傾，所以壓力增加時冰的熔點略降。',
      '石墨是非金屬但能導電；類金屬不是「半金屬半非金屬的混合物」。',
    ],
    scope: 'CAb-Vc-1、2：三相圖與元素的分類。三相圖的邊界為示意形狀，關鍵點數值是常用值。',
  },
  quiz: [
    { type: 'choice', q: '在 1 atm 下，乾冰（固態 CO₂）加熱時會？', options: ['直接昇華成氣體', '先熔化成液體再汽化', '一直保持固態', '變成超臨界流體'], answer: 0, explain: 'CO₂ 三相點壓力約 5.1 atm，1 atm 低於此值，不會有液態。' },
    { type: 'choice', q: '三相圖中，三相共存的點稱為？', options: ['三相點', '臨界點', '沸點', '熔點'], answer: 0, explain: '固、液、氣三相共存的唯一一點。' },
    { type: 'choice', q: '矽被歸類為下列哪一類？', options: ['類金屬', '金屬', '鈍氣', '鹵素'], answer: 0, explain: '矽性質介於金屬與非金屬之間，是半導體。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於水的三相圖，下列敘述哪些正確？',
        options: ['在 1 atm 下，水的沸點為 100 °C', '三相點時固、液、氣三相共存', '固液線斜率為負，表示加壓可使冰融化', '在任何壓力下水的沸點都是 100 °C', '超過臨界點後，液態與氣態無法區分'],
        answer: [0, 1, 2, 4], explain: '沸點隨壓力改變（高山上水的沸點較低）（D 錯）。',
      },
      {
        type: 'group', title: '乾冰',
        stem: '<p>二氧化碳的三相點約為 −56.6 °C、5.1 atm；臨界點約為 31 °C、72.8 atm；在 1 atm 下的昇華溫度約為 −78.5 °C。</p>',
        items: [
          { type: 'single', q: '在 1 atm、−90 °C 時，CO₂ 最可能是哪一相？', options: ['氣態', '液態', '固態', '超臨界流體', '三相共存'], answer: 2, explain: '低於 1 atm 的昇華溫度 −78.5 °C → 固態（乾冰）。' },
          { type: 'single', q: '要得到液態 CO₂，壓力至少要大於多少？', options: ['1 atm', '5.1 atm', '72.8 atm', '0.006 atm', '不可能得到液態'], answer: 1, explain: '壓力必須高於三相點壓力（約 5.1 atm）才有液態區。' },
        ],
      },
      {
        type: 'multi', q: '下列哪些是金屬的一般性質？',
        options: ['有金屬光澤', '良好的導電性與導熱性', '具有延展性', '固態時質地易碎', '容易得到電子形成陰離子'],
        answer: [0, 1, 2], explain: '易碎、易得電子是非金屬的性質。',
      },
      {
        type: 'single', q: '某元素的固體有光澤、導電性介於金屬與絕緣體之間，常用來製作半導體元件。它最可能是？',
        options: ['鋁', '硫', '矽', '鈉', '氬'],
        answer: 2, explain: '矽是類金屬，具半導體性質。',
      },
    ],
  },
};
