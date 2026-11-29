// content/earth/e3-1.js：E3-1 地層與化石：相對地質年代（課綱 EHb-Vc-1）
import { panel, slider, readout, meter, eq, Anim } from '../kit.js';

// 一個地質事件序列：依序堆積 → 斷層 → 侵入 → 侵蝕 → 再堆積。畫面依「發生到第幾個事件」畫出剖面。
export const EVENTS = [
  { k: 'layer', name: 'A 層：砂岩（含三葉蟲化石）', color: '#d9b97a', fossil: '三葉蟲' },
  { k: 'layer', name: 'B 層：頁岩', color: '#9aa7a0' },
  { k: 'layer', name: 'C 層：石灰岩（含菊石化石）', color: '#cfd3c4', fossil: '菊石' },
  { k: 'fault', name: '斷層 F 錯開 A、B、C 層' },
  { k: 'dike', name: '岩脈 D 侵入，切穿 A～C 層與斷層' },
  { k: 'erosion', name: '地層抬升、表面被侵蝕（不整合面）' },
  { k: 'layer2', name: 'E 層：礫岩，覆蓋在不整合面上', color: '#b98b6a' },
];

class Strata extends Anim {
  constructor(parent) { super(parent, { height: 300, label: '地層剖面與地質事件', still: true }); this.n = EVENTS.length; }
  render(ctx, W, H) {
    const c = this.c, L = 30, R = W - 30, bot = H - 30, th = 50, n = this.n;
    const has = (k) => EVENTS.slice(0, n).some((e) => e.k === k);
    const fx = (y) => L + (R - L) * 0.55 + (bot - y) * 0.35; // 斷層線（往右上傾斜）
    const offset = has('fault') ? 30 : 0;                   // 斷層右側（上盤）往下錯動
    const erodeY = bot - 3 * th + 18;                       // 侵蝕面
    const layers = EVENTS.slice(0, Math.min(n, 3));
    layers.forEach((e, i) => {
      const y0 = bot - (i + 1) * th, y1 = bot - i * th;
      for (let x = L; x < R; x++) {
        const right = has('fault') && x > fx((y0 + y1) / 2);
        let a = y0 + (right ? offset : 0), b = y1 + (right ? offset : 0);
        if (has('erosion')) a = Math.max(a, erodeY);
        if (a >= b) continue;
        ctx.fillStyle = e.color; ctx.fillRect(x, a, 1.2, Math.min(b, bot) - a);
      }
      if (e.fossil) this.text(`（${e.fossil}化石）`, L + 44, (y0 + y1) / 2 + 4, { size: 11, color: '#333' });
      this.text(e.name.slice(0, 3), L + 6, (y0 + y1) / 2 + 4, { size: 12, weight: 700, color: '#222' });
    });
    if (has('fault')) { ctx.strokeStyle = c.bad; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(fx(bot), bot); ctx.lineTo(fx(has('erosion') ? erodeY : bot - 3 * th), has('erosion') ? erodeY : bot - 3 * th); ctx.stroke(); this.text('F', fx(bot - 20) + 6, bot - 20, { size: 13, weight: 700, color: c.bad }); }
    if (has('dike')) { ctx.fillStyle = '#c0504d'; const dx = L + (R - L) * 0.28; ctx.fillRect(dx, has('erosion') ? erodeY : bot - 3 * th - 6, 16, bot - (has('erosion') ? erodeY : bot - 3 * th - 6)); this.text('D', dx + 4, bot - 8, { size: 12, weight: 700, color: '#fff' }); }
    if (has('erosion')) { ctx.strokeStyle = c.text; ctx.lineWidth = 2; ctx.beginPath(); for (let x = L; x <= R; x += 6) ctx.lineTo(x, erodeY + Math.sin(x / 9) * 2); ctx.stroke(); }
    if (has('layer2')) { ctx.fillStyle = EVENTS[6].color; ctx.fillRect(L, erodeY - 40, R - L, 40 - 1); this.text('E', L + 6, erodeY - 16, { size: 12, weight: 700, color: '#222' }); }
    ctx.strokeStyle = c.border; ctx.strokeRect(L, bot - 4 * th - 10, R - L, 4 * th + 10);
    this.text(`第 ${n} 個事件：${EVENTS[n - 1].name}`, 12, 18, { size: 13, weight: 700, color: c.text });
  }
}

export default {
  id: 'E3-1',
  title: '地層與化石：相對地質年代',
  minutes: 10,
  codes: ['EHb-Vc-1'],
  summary: '下面的地層比較老、切過別人的比較年輕；化石可以幫忙對比不同地方的地層',
  bridge: {
    known: '國中：化石的形成、地層的堆積、地質年代（古生代、中生代、新生代）',
    added: '疊置定律、截切定律、不整合；用標準化石對比地層的相對年代',
  },
  steps: [
    {
      title: '讀懂地層剖面：先後順序的規則',
      html: `
        <ul>
          <li><b>疊置定律</b>：沒有被翻轉過的地層，<b>下面的比上面的老</b>。</li>
          <li><b>截切定律</b>：切穿其他岩層的斷層或岩脈，比被它切過的岩層<b>年輕</b>。</li>
          <li><b>不整合</b>：地層被抬升、侵蝕之後，再堆積新的地層——中間有一段時間的紀錄不見了。</li>
        </ul>
        <p>這些規則只能排出「誰先誰後」（<b>相對</b>年代），不能告訴你「幾年前」（絕對年代，下一課）。</p>`,
      try: '把事件一個一個加上去，自己先預測下一步剖面會怎麼變。最後問自己：岩脈 D 和斷層 F，誰比較年輕？（看誰切過誰）',
      build(stage) {
        const { visual, controls } = panel(stage);
        const st = new Strata(visual);
        const out = readout(controls);
        const show = () => { st.refresh(); out.set(eq(`由老到新：${EVENTS.slice(0, st.n).map((e) => e.name.split('：')[0].split('，')[0]).join(' → ')}`)); };
        slider(controls, { label: '事件', min: 1, max: EVENTS.length, step: 1, value: EVENTS.length, format: (v) => `第 ${v} 個`, onInput: (v) => { st.n = v; show(); } });
        show();
        return () => st.destroy();
      },
    },
    {
      title: '化石：對比不同地方的地層',
      html: `
        <p>化石可以作為地層<b>相對地質年代對比</b>的輔助工具（EHb-Vc-1）。最好用的是<b>標準化石</b>：</p>
        <ul>
          <li>生存時間<b>短</b>（只出現在很窄的年代範圍）；</li>
          <li>分布地區<b>廣</b>、數量<b>多</b>、容易辨認。</li>
        </ul>
        <p>例如三葉蟲代表古生代、菊石代表中生代：兩個相隔很遠的地方若都找到同一種標準化石，那兩層的年代大致相同。</p>
        <p><b>指相化石</b>則用來判斷當時的環境（例如珊瑚化石 → 溫暖的淺海）。</p>`,
      try: '回到剖面：A 層含三葉蟲（古生代）、C 層含菊石（中生代）。這和疊置定律推出的順序一致嗎？',
      build(stage) {
        const { visual, controls } = panel(stage);
        const st = new Strata(visual); st.n = 3; st.refresh();
        const out = readout(controls);
        out.set(meter('標準化石的條件', '時間短、分布廣、數量多、易辨認') + eq('三葉蟲 → 古生代；菊石 → 中生代；所以 A 層比 C 層老（和疊置定律一致）'));
        return () => st.destroy();
      },
    },
  ],
  keyPoints: [
    '疊置定律：未經翻轉的地層，下老上新。',
    '截切定律：切穿其他岩層的斷層、岩脈比被切穿的岩層年輕。',
    '不整合面代表地層曾被抬升侵蝕，有一段地質紀錄缺失。',
    '標準化石：生存時間短、分布廣，可用來對比不同地區地層的相對年代。',
    '指相化石用來推論古環境；相對年代只排先後，不給年數。',
  ],
  exam: {
    tests: [
      '地層剖面圖：排出堆積、斷層、侵入、侵蝕等事件的先後順序。',
      '標準化石的條件；用化石對比兩地的地層。',
      '相對年代與絕對年代的區別（常與 E3-2 放射性定年合考）。',
    ],
    traps: [
      '岩脈「切穿」的地層比岩脈老；岩脈比它們年輕。',
      '標準化石要「生存時間短」，不是「生存時間長」。',
      '地層若經劇烈褶皺翻轉，就不能直接用「下老上新」。',
    ],
    scope: 'EHb-Vc-1：化石作為相對地質年代對比的輔助工具。剖面圖是示意。',
  },
  quiz: [
    { type: 'choice', q: '一條岩脈切穿了甲、乙兩層沉積岩。岩脈與甲、乙的新舊關係為何？', options: ['岩脈比甲、乙都年輕', '岩脈比甲、乙都老', '岩脈和甲一樣老', '無法判斷'], answer: 0, explain: '截切定律：切穿別人的比較年輕。' },
    { type: 'choice', q: '下列哪一種生物的化石最適合當作標準化石？', options: ['生存時間短、分布範圍廣', '生存時間長、分布範圍廣', '生存時間短、只分布在一個小島', '生存時間長、數量稀少'], answer: 0, explain: '時間短才能精確指出年代；分布廣才能對比各地。' },
    { type: 'choice', q: '地層剖面中出現一個起伏的侵蝕面，上下地層的年代相差很大，這個面稱為？', options: ['不整合面', '斷層面', '層理面', '岩脈'], answer: 0, explain: '不整合：抬升侵蝕後再堆積，中間缺少一段紀錄。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '地層剖面',
        stem: '<p>某地剖面由下而上為甲、乙、丙三層沉積岩；一條斷層 F 錯開了甲、乙、丙；一條岩脈 D 切穿甲、乙、丙及斷層 F；最上方有一侵蝕面，其上覆蓋丁層，丁層未被 F、D 切穿。</p>',
        items: [
          { type: 'single', q: '下列事件由老到新的順序何者正確？', options: ['甲 → 乙 → 丙 → F → D → 侵蝕 → 丁', '甲 → 乙 → 丙 → D → F → 侵蝕 → 丁', '丁 → 丙 → 乙 → 甲 → F → D', 'D → F → 甲 → 乙 → 丙 → 丁', '甲 → F → 乙 → D → 丙 → 丁'], answer: 0, explain: '先堆積甲乙丙（疊置）；F 切過三層；D 又切過 F → D 比 F 年輕；侵蝕後才堆積丁。' },
          {
            type: 'multi', q: '下列敘述哪些正確？',
            options: ['丁層比岩脈 D 年輕', '侵蝕面代表有一段地質紀錄缺失', '斷層 F 比甲層老', '岩脈 D 比丙層年輕', '甲層是最年輕的地層'],
            answer: [0, 1, 3], explain: 'F 切過甲 → F 比甲年輕（C 錯）；甲在最下面，最老（E 錯）。',
          },
        ],
      },
      {
        type: 'multi', q: '關於化石，下列敘述哪些正確？',
        options: ['標準化石可用來對比不同地區地層的相對年代', '標準化石的生物生存時間最好越長越好', '珊瑚化石可指示當時為溫暖的淺海環境', '三葉蟲化石常用來代表古生代', '有化石的地層一定是火成岩'],
        answer: [0, 2, 3], explain: '標準化石要生存時間短（B 錯）；化石多保存在沉積岩中（E 錯）。',
      },
      {
        type: 'single', q: '甲、乙兩地相距數百公里，兩地各有一層岩層都含有同一種標準化石。最合理的推論是？',
        options: ['兩層岩層的岩性一定相同', '兩層岩層的厚度一定相同', '兩地曾經連在一起', '兩層岩層的形成年代大致相同', '兩地都曾經發生火山爆發'],
        answer: 3, explain: '標準化石只出現在很窄的年代範圍，所以可對比出年代相近。',
      },
      {
        type: 'single', q: '「下面的地層比上面的地層老」這個原則在哪一種情況下不能直接使用？',
        options: ['地層是水平的', '地層含有化石', '地層曾經被劇烈褶皺而翻轉', '地層是砂岩', '地層很厚'],
        answer: 2, explain: '翻轉後上下顛倒，要用其他證據（如沉積構造、化石）判斷。',
      },
    ],
  },
};
