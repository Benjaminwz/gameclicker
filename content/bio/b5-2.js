// content/bio/b5-2.js：B5-2 演化證據、分類與生物多樣性（課綱 BGb-Vc-3、BGb-Vc-4、BGb-Vc-5）
import { panel, choice, readout, meter, eq, Anim } from '../kit.js';

// 五個「假想物種」的同一段 DNA（自己設計的示範序列，不是真實資料）
export const SEQS = {
  甲: 'ACGTTGCAATGCCGTAAGCT',
  乙: 'ACGTTGCAATGCCGTATGCT',
  丙: 'ACGATGCAATCCCGTAAGCA',
  丁: 'TCGATGGAATCCAGTTAGCA',
  戊: 'TCGATGGAATCCAGTTAGGA',
};
export const diff = (a, b) => [...a].filter((x, i) => x !== b[i]).length;

/**
 * UPGMA：每次把「平均差異最小」的兩群合併，新群與其他群的距離取平均。
 * 差異越少 → 越晚才分開 → 親緣越近。回傳樹 { name, h, kids } 與合併順序。
 */
export function upgma(seqs) {
  let groups = Object.keys(seqs).map((k) => ({ name: k, members: [k], h: 0 }));
  const d = (A, B) => { let s = 0; for (const a of A.members) for (const b of B.members) s += diff(seqs[a], seqs[b]); return s / (A.members.length * B.members.length); };
  const steps = [];
  while (groups.length > 1) {
    let best = null;
    for (let i = 0; i < groups.length; i++) for (let j = i + 1; j < groups.length; j++) { const v = d(groups[i], groups[j]); if (!best || v < best.v) best = { i, j, v }; }
    const A = groups[best.i], B = groups[best.j];
    const g = { name: `(${A.name},${B.name})`, members: [...A.members, ...B.members], h: best.v / 2, kids: [A, B] };
    steps.push([A.members.join(''), B.members.join(''), best.v]);
    groups = groups.filter((_, k) => k !== best.i && k !== best.j).concat(g);
  }
  return { tree: groups[0], steps };
}

class Tree extends Anim {
  constructor(parent) { super(parent, { height: 240, label: '依 DNA 差異畫出的親緣關係樹', still: true }); this.pick = ['甲', '丙']; }
  render(ctx, W, H) {
    const c = this.c, { tree } = upgma(SEQS), leaves = tree.members, x0 = 60, x1 = W - 90, maxH = tree.h;
    const X = (h) => x1 - (h / maxH) * (x1 - x0), Y = (i) => 30 + (i * (H - 60)) / (leaves.length - 1);
    const pos = (n) => (n.kids ? (pos(n.kids[0]) + pos(n.kids[1])) / 2 : Y(leaves.indexOf(n.name)));
    const draw = (n) => {
      if (!n.kids) { this.text(n.name, x1 + 8, pos(n) + 5, { size: 14, weight: this.pick.includes(n.name) ? 700 : 400, color: this.pick.includes(n.name) ? c.vPos : c.text }); return; }
      const y0 = pos(n.kids[0]), y1 = pos(n.kids[1]);
      ctx.strokeStyle = c.text2; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(X(n.h), y0); ctx.lineTo(X(n.h), y1); ctx.stroke();
      for (const k of n.kids) { ctx.beginPath(); ctx.moveTo(X(n.h), pos(k)); ctx.lineTo(X(k.kids ? k.h : 0), pos(k)); ctx.stroke(); draw(k); }
    };
    draw(tree);
    this.text('← 越早分開', x0, H - 6, { size: 11 });
  }
}

// 真實的分類（從域到屬）
export const TAXA = {
  人: ['真核生物域', '動物界', '脊索動物門', '哺乳綱', '靈長目', '人科', '人屬'],
  黑猩猩: ['真核生物域', '動物界', '脊索動物門', '哺乳綱', '靈長目', '人科', '黑猩猩屬'],
  家犬: ['真核生物域', '動物界', '脊索動物門', '哺乳綱', '食肉目', '犬科', '犬屬'],
  家貓: ['真核生物域', '動物界', '脊索動物門', '哺乳綱', '食肉目', '貓科', '貓屬'],
  臺灣黑熊: ['真核生物域', '動物界', '脊索動物門', '哺乳綱', '食肉目', '熊科', '熊屬'],
  雞: ['真核生物域', '動物界', '脊索動物門', '鳥綱', '雞形目', '雉科', '原雞屬'],
};
export const RANKS = ['域', '界', '門', '綱', '目', '科', '屬'];
/** 兩種生物共同所屬的最低階層。 */
export function sharedRank(a, b) { let k = -1; while (k + 1 < RANKS.length && TAXA[a][k + 1] === TAXA[b][k + 1]) k++; return k; }

export default {
  id: 'B5-2',
  title: '演化證據、分類與生物多樣性',
  minutes: 11,
  codes: ['BGb-Vc-3', 'BGb-Vc-4', 'BGb-Vc-5'],
  summary: '化石、同源構造、胚胎、DNA 序列都指向共同祖先；分類系統隨證據改變；演化造就了今天的生物多樣性',
  bridge: {
    known: 'B5-1：天擇；E3-1：化石與地層；國中：分類階層、二名法',
    added: '各種演化證據（同源與同功構造、分子證據）；用 DNA 差異推論親緣關係；共同祖先的概念如何改變分類系統；生物多樣性的三個層次',
  },
  steps: [
    {
      title: '分子證據：DNA 越像，親緣越近',
      html: `
        <p>演化的證據（BGb-Vc-4）：</p>
        <ul>
          <li><b>化石</b>：依地層推知生物出現的先後與當時的環境。</li>
          <li><b>同源構造</b>：人的手臂、蝙蝠的翼、鯨的鰭，外形功能不同，骨骼結構相同 → 來自共同祖先。<b>同功構造</b>（昆蟲翅膀與鳥翼）功能相似、構造來源不同，<b>不能</b>用來推論親緣。</li>
          <li><b>胚胎發育</b>：脊椎動物早期胚胎很相似。</li>
          <li><b>分子證據</b>：比較 DNA 或蛋白質的序列，差異越少，共同祖先越近。</li>
        </ul>
        <p class="note">下面五個物種的序列是自己設計的示範資料；樹用 UPGMA 法算出（每次合併平均差異最小的兩群）。</p>`,
      try: '比較甲和乙、甲和丙、甲和丁：差異數越來越多。樹上甲、乙最晚分開，所以親緣最近。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const t = new Tree(visual);
        const out = readout(controls);
        const names = Object.keys(SEQS);
        const show = () => { const [a, b] = t.pick; const n = diff(SEQS[a], SEQS[b]); const mark = [...SEQS[a]].map((x, i) => (x === SEQS[b][i] ? x : `<b style="color:var(--bad)">${SEQS[b][i]}</b>`)).join(''); out.set(meter(`${a} 與 ${b} 的差異`, `${n} 個鹼基（共 20 個）`) + eq(`${a}：${SEQS[a]}`) + eq(`${b}：${mark}`) + eq(`合併順序：${upgma(SEQS).steps.map(([x, y, v]) => `${x}+${y}（${v.toFixed(1)}）`).join(' → ')}`)); t.refresh(); };
        choice(controls, { label: '物種一', value: '甲', options: names.map((n) => ({ value: n, text: n })), onChange: (v) => { t.pick[0] = v; show(); } });
        choice(controls, { label: '物種二', value: '丙', options: names.map((n) => ({ value: n, text: n })), onChange: (v) => { t.pick[1] = v; show(); } });
        show();
        return () => t.destroy();
      },
    },
    {
      title: '分類系統跟著證據改變',
      html: `
        <p><b>林奈</b>（18 世紀）建立階層分類與<b>二名法</b>（屬名 + 種小名，例如智人 <i>Homo sapiens</i>），當時依外形相似分類。達爾文之後，分類加入<b>共同祖先</b>的概念：越低的共同階層，代表越近的共同祖先（BGb-Vc-3）。</p>
        <div class="formula">域 → 界 → 門 → 綱 → 目 → 科 → 屬 → 種</div>
        <p>隨著顯微鏡與分子證據，分類系統由二界（動、植物）→ 五界（加入原核生物界、原生生物界、真菌界）→ <b>三域</b>（細菌域、古菌域、真核生物域，依 rRNA 序列）。</p>
        <p><b>生物多樣性</b>（BGb-Vc-5）有三個層次：<b>遺傳多樣性</b>（同種內基因的差異）、<b>物種多樣性</b>、<b>生態系多樣性</b>。臺灣地形與氣候多變，有許多特有種（例如臺灣藍鵲、櫻花鉤吻鮭）。</p>`,
      try: '比較家犬和家貓（同目不同科）、人和黑猩猩（同科）、人和雞（同門不同綱）：哪一對的共同祖先最近？臺灣黑熊和誰比較近？',
      build(stage) {
        const { visual, controls } = panel(stage);
        const v = new (class extends Anim {
          constructor(p) { super(p, { height: 250, label: '分類階層比較', still: true }); this.a = '家犬'; this.b = '家貓'; }
          render(ctx, W, H) {
            const c = this.c, k = sharedRank(this.a, this.b), rowH = (H - 30) / RANKS.length, cx = [W * 0.3, W * 0.72];
            this.text(this.a, cx[0], 16, { size: 13, align: 'center', weight: 700, color: c.text }); this.text(this.b, cx[1], 16, { size: 13, align: 'center', weight: 700, color: c.text });
            RANKS.forEach((r, i) => {
              const y = 24 + i * rowH, same = i <= k;
              this.text(r, 18, y + rowH / 2 + 4, { size: 12, color: c.text2 });
              if (same) { ctx.fillStyle = 'rgba(80, 180, 90, 0.3)'; ctx.fillRect(cx[0] - 70, y + 2, cx[1] - cx[0] + 140, rowH - 4); this.text(TAXA[this.a][i], (cx[0] + cx[1]) / 2, y + rowH / 2 + 4, { size: 12, align: 'center', color: c.text }); }
              else [this.a, this.b].forEach((n, j) => { ctx.fillStyle = 'rgba(200, 200, 200, 0.3)'; ctx.fillRect(cx[j] - 70, y + 2, 140, rowH - 4); this.text(TAXA[n][i], cx[j], y + rowH / 2 + 4, { size: 12, align: 'center', color: c.text }); });
            });
          }
        })(visual);
        const out = readout(controls);
        const names = Object.keys(TAXA);
        const show = () => { const k = sharedRank(v.a, v.b); out.set(meter('共同所屬的最低階層', v.a === v.b ? '同一種' : `${RANKS[k]}：${TAXA[v.a][k]}`) + eq('共同的階層越低，共同祖先越近')); v.refresh(); };
        choice(controls, { label: '生物一', value: '家犬', options: names.map((n) => ({ value: n, text: n })), onChange: (x) => { v.a = x; show(); } });
        choice(controls, { label: '生物二', value: '家貓', options: names.map((n) => ({ value: n, text: n })), onChange: (x) => { v.b = x; show(); } });
        show();
        return () => v.destroy();
      },
    },
  ],
  keyPoints: [
    '演化證據：化石、同源構造、胚胎發育、分子（DNA、蛋白質序列）。',
    '同源構造可推論共同祖先；同功構造不能。',
    'DNA 序列差異越少，親緣越近；可據此畫出親緣關係樹。',
    '分類階層：域、界、門、綱、目、科、屬、種；共同階層越低，親緣越近。分類系統由二界、五界演變到三域。',
    '生物多樣性三層次：遺傳、物種、生態系；是長期演化的結果。',
  ],
  exam: {
    tests: [
      '判斷同源與同功構造；各種演化證據的意義（考試說明的示例題）。',
      '由 DNA 或胺基酸差異表推論親緣關係。',
      '分類階層的推理（同屬必同科、不同門必不同綱）；三域系統。',
    ],
    traps: [
      '蝙蝠的翼與麻雀的翅膀是同源構造（前肢骨骼相同）；蝙蝠翼與昆蟲翅膀是同功構造。',
      '分在不同「門」的生物，一定不同「綱」，在綱以下不可能有共同的分類階層。',
      '二名法的學名是「屬名 + 種小名」，不是「科名 + 屬名」。',
      '生物多樣性包括同一物種內的遺傳差異。',
    ],
    scope: 'BGb-Vc-3～5。序列為示範資料；分類資料（人、黑猩猩、犬、貓、黑熊、雞）為現行分類。',
  },
  quiz: [
    { type: 'choice', q: '下列哪一組是同源構造？', options: ['人的手臂與鯨的鰭', '鳥的翅膀與蝴蝶的翅膀', '魚的鰭與鯨的鰭（外形）', '蝙蝠的翼與蜜蜂的翅膀'], answer: 0, explain: '人的手臂與鯨的鰭骨骼結構相同，來自共同祖先。' },
    { type: 'number', q: '甲序列 ACGTTGCA，乙序列 ACGATGGA，兩者有幾個鹼基不同？', answer: diff('ACGTTGCA', 'ACGATGGA'), unit: '個', explain: '第 4 個（T/A）與第 7 個（C/G）不同 → 2 個。' },
    { type: 'choice', q: '三域分類系統的三個域是？', options: ['細菌域、古菌域、真核生物域', '動物、植物、真菌', '原核、原生、真核', '病毒域、細菌域、真核生物域'], answer: 0, explain: '依 rRNA 序列分成三域。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '胺基酸序列的比較',
        stem: '<p>某研究比較四種動物同一種蛋白質的胺基酸序列，與人類的差異數如下：黑猩猩 0、獼猴 1、狗 11、鮪魚 21。（示範數據）</p>',
        items: [
          { type: 'single', q: '依此資料，與人類親緣最遠的是？', options: ['黑猩猩', '獼猴', '狗', '無法判斷', '鮪魚'], answer: 4, explain: '差異最多（21）。' },
          {
            type: 'multi', q: '下列推論哪些合理？',
            options: ['人與黑猩猩的共同祖先比人與狗的共同祖先近', '獼猴與人的親緣比狗與人近', '差異數可作為演化關係的分子證據', '差異為 0 表示黑猩猩和人是同一種生物', '只靠一種蛋白質就能確定所有動物的親緣關係'],
            answer: [0, 1, 2], explain: '一種蛋白質相同不代表同種（D 錯）；需要多種證據（E 錯）。',
          },
        ],
      },
      {
        type: 'multi', q: '下列有關演化證據的敘述，哪些正確？',
        options: ['依化石及其所在地層，可推測古生物的外形與生活環境', '同功構造可用來推測物種的親緣關係', '物種 DNA 序列的相似程度可推測親緣遠近', '脊椎動物早期胚胎的相似性是演化的證據之一', '化石的地理分布可用來推測過去板塊的位置'],
        answer: [0, 2, 3, 4], explain: '同功構造不能推測親緣（B 錯）。',
      },
      {
        type: 'single', q: '家犬與家貓同屬食肉目、不同科。下列何者正確？',
        options: ['兩者同屬', '兩者不同綱', '兩者不同門', '兩者同綱', '兩者同科'], answer: 3,
        explain: '同目必同綱、同門；不同科則一定不同屬。',
      },
      {
        type: 'single', q: '同一種稻米有許多不同的品種，這屬於生物多樣性的哪一個層次？',
        options: ['遺傳多樣性', '物種多樣性', '生態系多樣性', '個體多樣性', '地景多樣性'], answer: 0,
        explain: '同種之內基因的差異。',
      },
    ],
  },
};
