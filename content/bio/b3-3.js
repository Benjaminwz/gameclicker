// content/bio/b3-3.js：B3-3 染色體學說與性聯遺傳（課綱 BGa-Vc-3、BGa-Vc-4、BMb-Vc-3）
import { meter, eq, plotStep } from '../kit.js';
import { xCross } from '../../sim/bio.js';

/** 子代中「兒子／女兒」各自的表現機率（給畫圖與讀數用）。 */
export function bySex(mother, father) {
  const kids = xCross(mother, father);
  const sons = kids.filter((k) => k.son), daus = kids.filter((k) => !k.son);
  const frac = (arr, f) => arr.filter(f).length / arr.length;
  return {
    sonAffected: frac(sons, (k) => k.affected), dauAffected: frac(daus, (k) => k.affected), dauCarrier: frac(daus, (k) => k.carrier),
    kids,
  };
}
const SHOW = (g) => g.replace(/XA/g, 'Xᴬ').replace(/Xa/g, 'Xᵃ');

export default {
  id: 'B3-3',
  title: '染色體學說與性聯遺傳',
  minutes: 11,
  codes: ['BGa-Vc-3', 'BGa-Vc-4', 'BMb-Vc-3'],
  summary: '基因在染色體上；X 染色體上的隱性基因，在男性只要一個就表現——所以色盲、血友病多見於男性',
  bridge: {
    known: 'B3-1 孟德爾法則；B2-2 減數分裂時同源染色體分離；國中：性染色體 XX、XY',
    added: '染色體學說的發展歷程（薩登、包法利、史蒂文斯、摩根）；性聯遺傳的子代比例；家族譜系的推理',
  },
  steps: [
    {
      title: '基因在染色體上：從孟德爾到摩根',
      html: `
        <ul>
          <li>1865 孟德爾提出遺傳因子；1900 年三位科學家各自重新發現他的論文。</li>
          <li>1902–1903 <b>薩登</b>、<b>包法利</b>：減數分裂時<b>同源染色體</b>的行為（成對、分離、獨立分配）和孟德爾的遺傳因子一模一樣 → 提出<b>遺傳的染色體學說</b>：遺傳因子位於染色體上（BGa-Vc-3）。</li>
          <li>1905 <b>史蒂文斯</b>（Nettie Stevens）觀察昆蟲的精子，發現決定性別的<b>性染色體</b>（XX 雌、XY 雄）（BMb-Vc-3）。</li>
          <li>1910 <b>摩根</b>在果蠅中發現白眼的雄蠅，雜交結果顯示白眼基因位在 <b>X 染色體</b>上——第一次把特定基因定位在特定染色體上。</li>
        </ul>
        <p>右圖是摩根的實驗：紅眼雌蠅（XᴬXᴬ）× 白眼雄蠅（XᵃY）。F1 全為紅眼；F1 互交，F2 的白眼<b>只出現在雄蠅</b>。</p>`,
      try: '切到 F2（XᴬXᵃ × XᴬY）：雌蠅全紅眼，雄蠅一半白眼。再試反交（白眼雌 × 紅眼雄）：F1 的雄蠅就全是白眼。',
      build: plotStep({
        x: { min: 0, max: 2, label: '', ticks: [] },
        y: { min: 0, max: 1, label: '白眼的比例' },
        choices: [{ key: 'c', label: '雜交', value: 'P', options: [{ value: 'P', text: '親代：紅雌 × 白雄' }, { value: 'F2', text: 'F1 互交' }, { value: 'R', text: '反交：白雌 × 紅雄' }] }],
        draw(g, p) {
          const [m, f] = { P: ['XAXA', 'XaY'], F2: ['XAXa', 'XAY'], R: ['XaXa', 'XAY'] }[p.c];
          const r = bySex(m, f);
          g.fill(() => r.dauAffected, { from: 0.2, to: 0.8, alpha: 0.75, color: '#d04a8a', n: 2 }); g.label(`雌蠅白眼 ${(r.dauAffected * 100).toFixed(0)}%`, 0.2, r.dauAffected + 0.06);
          g.fill(() => r.sonAffected, { from: 1.2, to: 1.8, alpha: 0.75, color: '#3d6fd0', n: 2 }); g.label(`雄蠅白眼 ${(r.sonAffected * 100).toFixed(0)}%`, 1.2, r.sonAffected + 0.06);
        },
        readout: (p) => { const [m, f] = { P: ['XAXA', 'XaY'], F2: ['XAXa', 'XAY'], R: ['XaXa', 'XAY'] }[p.c]; const r = bySex(m, f); return meter(`${SHOW(m)} × ${SHOW(f)}`, `子代：${r.kids.map((k) => SHOW(k.geno)).join('、')}`) + eq('Xᴬ：紅眼（顯性）；Xᵃ：白眼（隱性）；Y 上沒有這個基因'); },
      }),
    },
    {
      title: '人類的性聯遺傳：紅綠色盲與血友病',
      html: `
        <p><b>性聯遺傳</b>：基因位在性染色體（通常是 X）上，遺傳結果和性別有關（BGa-Vc-4）。紅綠色盲、血友病是 X 染色體上的<b>隱性</b>遺傳：</p>
        <ul>
          <li>男性（XY）只有一個 X：只要帶一個隱性等位基因就表現。</li>
          <li>女性（XX）要兩個都是隱性才表現；一個隱性的是<b>攜帶者</b>（表現正常）。</li>
          <li>兒子的 X 一定來自<b>母親</b>；女兒的兩個 X 一個來自父親、一個來自母親。</li>
        </ul>
        <div class="formula">父親色盲 → 女兒至少是攜帶者；母親色盲 → 兒子一定色盲</div>`,
      try: '選「母親攜帶者 × 父親正常」：兒子 50% 色盲、女兒 0%（但 50% 是攜帶者）。哪一種組合會生出色盲的女兒？',
      build: plotStep({
        x: { min: 0, max: 3, label: '', ticks: [] },
        y: { min: 0, max: 1, label: '機率' },
        choices: [
          { key: 'm', label: '母親', value: 'XAXa', options: [{ value: 'XAXA', text: '正常 XᴬXᴬ' }, { value: 'XAXa', text: '攜帶者 XᴬXᵃ' }, { value: 'XaXa', text: '色盲 XᵃXᵃ' }] },
          { key: 'f', label: '父親', value: 'XAY', options: [{ value: 'XAY', text: '正常 XᴬY' }, { value: 'XaY', text: '色盲 XᵃY' }] },
        ],
        draw(g, p) {
          const r = bySex(p.m, p.f);
          [['兒子色盲', r.sonAffected, '#3d6fd0'], ['女兒色盲', r.dauAffected, '#d04a8a'], ['女兒攜帶者', r.dauCarrier, '#e0a040']].forEach(([n, v, col], i) => { g.fill(() => v, { from: i + 0.2, to: i + 0.8, alpha: 0.75, color: col, n: 2 }); g.label(`${n} ${(v * 100).toFixed(0)}%`, i + 0.15, v + 0.06); });
        },
        readout: (p) => { const r = bySex(p.m, p.f); const all = r.kids.filter((k) => k.affected).length / 4; return meter('任一個孩子是色盲的機率', `${(all * 100).toFixed(0)}%`) + eq(`子代：${r.kids.map((k) => SHOW(k.geno)).join('、')}（各 1/4）`) + eq('「兒子色盲」是指在兒子之中的比例'); },
      }),
    },
  ],
  keyPoints: [
    '薩登、包法利：減數分裂時染色體的行為與孟德爾遺傳因子一致 → 遺傳的染色體學說。',
    '史蒂文斯發現性染色體（XX 雌、XY 雄）；摩根以果蠅白眼證明基因位於 X 染色體上。',
    'X 染色體上的隱性遺傳（紅綠色盲、血友病）：男性只要一個隱性等位基因就表現，所以男性較多。',
    '兒子的 X 來自母親；女兒的兩個 X 分別來自父母。',
    '父親色盲，女兒至少是攜帶者；母親色盲，兒子一定色盲。',
  ],
  exam: {
    tests: [
      '性聯遺傳的子代比例與家族譜系推理（學測常見題型）。',
      '染色體學說的發展與相關科學家。',
      '比較性聯遺傳與體染色體遺傳（正反交結果是否相同）。',
    ],
    traps: [
      '色盲男性的色盲基因來自母親，不是父親。',
      '「生兒子是色盲的機率」和「生出色盲兒子的機率」不同（前者只看兒子，後者看全部孩子）。',
      '攜帶者女性表現正常。',
      '性聯遺傳的正交與反交結果不同；體染色體遺傳則相同。',
    ],
    scope: 'BGa-Vc-3、BGa-Vc-4、BMb-Vc-3。只討論 X 染色體上的隱性遺傳。',
  },
  quiz: [
    { type: 'choice', q: '色盲男性（XᵃY）的色盲等位基因來自？', options: ['母親', '父親', '父母各一半', '突變，與父母無關'], answer: 0, explain: '兒子的 X 來自母親，Y 來自父親。' },
    { type: 'number', q: '攜帶者母親（XᴬXᵃ）與正常父親（XᴬY）生了一個兒子，這個兒子是色盲的機率是多少？（以小數作答）', answer: bySex('XAXa', 'XAY').sonAffected, unit: '', explain: '兒子的 X 一半機會是 Xᵃ → 0.5。' },
    { type: 'choice', q: '提出「遺傳因子位於染色體上」（遺傳的染色體學說）的是？', options: ['薩登與包法利', '孟德爾', '達爾文', '虎克'], answer: 0, explain: '1902–1903 年由薩登和包法利提出。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '家族中的血友病',
        stem: '<p>血友病為 X 染色體上的隱性遺傳。某家族中，外公患血友病，外婆正常且不帶血友病等位基因；他們的女兒（母親）與正常男性結婚。</p>',
        items: [
          { type: 'single', q: '母親的基因型為？', options: ['XᴬXᴬ', 'XᵃXᵃ', 'XᴬY', 'XᵃY', 'XᴬXᵃ'], answer: 4, explain: '外公 XᵃY 一定把 Xᵃ 傳給女兒；外婆給 Xᴬ。' },
          { type: 'number', q: '這對夫妻生下的「所有孩子」中，患血友病的機率是多少？（以小數作答）', answer: bySex('XAXa', 'XAY').kids.filter((k) => k.affected).length / 4, unit: '', explain: '只有 XᵃY 患病，占 1/4 = 0.25。' },
          { type: 'number', q: '他們的女兒是攜帶者的機率是多少？（以小數作答）', answer: bySex('XAXa', 'XAY').dauCarrier, unit: '', explain: '女兒 XᴬXᴬ 或 XᴬXᵃ 各半 → 0.5。' },
        ],
      },
      {
        type: 'multi', q: '關於 X 染色體上的隱性遺傳，下列敘述哪些正確？',
        options: ['男性患者比女性多', '父親患病，女兒至少是攜帶者', '母親患病，兒子一定患病', '父親患病，兒子一定患病', '攜帶者女性一定表現出症狀'],
        answer: [0, 1, 2], explain: '兒子的 X 來自母親，與父親無關（D 錯）；攜帶者表現正常（E 錯）。',
      },
      {
        type: 'single', q: '摩根的果蠅實驗中，紅眼雌蠅 × 白眼雄蠅得 F1 全為紅眼，F1 互交的 F2 中白眼果蠅的特徵是？',
        options: ['雌雄各半', '只有雌蠅', '全部是紅眼', '沒有白眼', '全部是雄蠅'], answer: 4,
        explain: 'F2：XᴬXᴬ、XᴬXᵃ（雌，紅眼）、XᴬY（紅眼）、XᵃY（白眼）→ 白眼只出現在雄蠅。',
      },
      {
        type: 'single', q: '下列何者最早觀察並提出性染色體決定性別？',
        options: ['孟德爾', '達爾文', '史蒂文斯', '華生與克里克', '虎克'], answer: 2,
        explain: '1905 年史蒂文斯觀察昆蟲的染色體。',
      },
    ],
  },
};
