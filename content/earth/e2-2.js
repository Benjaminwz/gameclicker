// content/earth/e2-2.js：E2-2 板塊構造學說（課綱 EIa-Vc-1、EIa-Vc-2、EIa-Vc-3）
import { panel, slider, choice, readout, meter, eq, Anim } from '../kit.js';

// 地磁反轉的時間表（百萬年前開始的極性；+1 正向、−1 反向）。取簡化、示意的序列。
export const REVERSALS = [[0, 1], [0.78, -1], [2.6, 1], [3.6, -1], [4.2, 1], [5.2, -1], [6.0, 1], [7.0, -1], [8.1, 1], [9.0, -1], [10.0, 1]];
export const polarityAt = (ageMa) => { let p = 1; for (const [t, s] of REVERSALS) if (ageMa >= t) p = s; return p; };

/** 海底擴張：洋脊兩側新生的地殼記錄當時的地磁方向，向兩側對稱推開。 */
class Spreading extends Anim {
  constructor(parent) { super(parent, { height: 260, label: '海底擴張與海底的磁條帶' }); this.rate = 3; this.t = 0; }
  render(ctx, W, H) {
    const c = this.c, cx = W / 2, top = 40, h = 90, Ma = (this.t * 0.6) % 10; // 動畫 1 秒 ≈ 60 萬年
    const pxPerKm = (W / 2 - 20) / (this.rate * 10 * 10); // 半寬 = 最老 10 Ma 的地殼離洋脊的距離（km）
    // 離洋脊 x km 的地殼年齡 = x ÷ 半擴張速率（cm/yr = 10 km/百萬年）
    // 動畫從 1000 萬年前「重播」到現在：動畫時間 Ma 時，地磁極性 = 真實歷史上 (10 − Ma) 百萬年前的極性。
    // 年齡 age 的地殼是在動畫時間 (Ma − age) 生成的，它記錄的是那時的極性。
    for (let px = 0; px < W / 2 - 20; px++) {
      const km = px / pxPerKm, age = km / (this.rate * 10);
      if (age > Ma) continue; // 這裡還沒有新地殼
      ctx.fillStyle = polarityAt(10 - (Ma - age)) > 0 ? c.wave : c.surface2;
      ctx.fillRect(cx + px, top, 1.2, h); ctx.fillRect(cx - px - 1, top, 1.2, h);
    }
    ctx.strokeStyle = c.text2; ctx.strokeRect(20, top, W - 40, h);
    ctx.fillStyle = c.vPos; ctx.fillRect(cx - 2, top - 10, 4, h + 20);
    this.text('洋脊（新地殼在這裡生成）', cx, top - 14, { size: 12, align: 'center', weight: 700, color: c.vPos });
    this.arrow(cx + 10, top + h + 22, cx + 70, top + h + 22, { color: c.text2 }); this.arrow(cx - 10, top + h + 22, cx - 70, top + h + 22, { color: c.text2 });
    this.text('藍 = 正向磁極（和現在相同）　灰 = 反向', 20, H - 30, { size: 12, color: c.text2 });
    this.text(`經過 ${Ma.toFixed(1)} 百萬年；離洋脊越遠，岩石越老`, 20, H - 10, { size: 12, weight: 700, color: c.text });
  }
}

const BOUND = {
  div: { name: '張裂型（分離）', ex: '中洋脊、東非大裂谷、冰島', q: '淺源地震', v: '玄武岩質岩漿上湧（裂隙噴發）', land: '洋脊、裂谷' },
  sub: { name: '聚合型：海洋板塊隱沒', ex: '日本、菲律賓、南美洲西岸、臺灣東北方的琉球海溝', q: '淺、中、深源都有，震源沿隱沒板塊分布（越往陸側越深）', v: '火山島弧或陸緣火山', land: '海溝、島弧、火山' },
  col: { name: '聚合型：大陸碰撞', ex: '喜馬拉雅山、臺灣（弧陸碰撞）', q: '以淺源地震為主', v: '少有火山', land: '高大的褶皺山脈' },
  tra: { name: '錯動型（轉形）', ex: '美國聖安地列斯斷層', q: '淺源地震', v: '幾乎沒有火山', land: '平移斷層' },
};

/** 三種板塊邊界的剖面示意。 */
class Boundary extends Anim {
  constructor(parent) { super(parent, { height: 260, label: '板塊邊界剖面', still: true }); this.k = 'sub'; }
  render(ctx, W, H) {
    const c = this.c, sea = 70, mid = W / 2;
    ctx.fillStyle = 'rgba(80, 150, 230, 0.25)'; ctx.fillRect(0, 30, W, sea - 30);
    ctx.fillStyle = 'rgba(230, 140, 60, 0.25)'; ctx.fillRect(0, 150, W, H - 150);
    this.text('軟流圈', 12, H - 12, { size: 11, color: c.text2 });
    ctx.fillStyle = c.text2;
    const quake = (x, y) => { ctx.fillStyle = c.bad; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill(); };
    if (this.k === 'div') {
      ctx.fillStyle = c.surface2; ctx.fillRect(20, sea, mid - 30, 50); ctx.fillRect(mid + 10, sea, mid - 30, 50);
      this.arrow(mid - 40, sea + 25, mid - 120, sea + 25, { color: c.text }); this.arrow(mid + 40, sea + 25, mid + 120, sea + 25, { color: c.text });
      ctx.fillStyle = c.vPos; ctx.beginPath(); ctx.moveTo(mid - 10, 150); ctx.lineTo(mid + 10, 150); ctx.lineTo(mid + 4, sea); ctx.lineTo(mid - 4, sea); ctx.fill();
      [[mid - 6, sea + 10], [mid + 5, sea + 18], [mid, sea + 30]].forEach(([x, y]) => quake(x, y));
    } else if (this.k === 'sub') {
      ctx.fillStyle = c.surface2; ctx.beginPath(); ctx.moveTo(20, sea); ctx.lineTo(mid, sea); ctx.lineTo(W - 40, H - 20); ctx.lineTo(W - 90, H - 20); ctx.lineTo(mid - 40, sea + 40); ctx.lineTo(20, sea + 40); ctx.fill();
      ctx.fillStyle = 'rgba(140, 110, 80, 0.55)'; ctx.beginPath(); ctx.moveTo(mid + 10, sea); ctx.lineTo(W - 10, 40); ctx.lineTo(W - 10, 150); ctx.lineTo(mid + 60, 150); ctx.fill();
      this.text('海溝', mid, sea + 14, { size: 11, align: 'center', color: c.text }); this.text('大陸板塊', W - 70, 60, { size: 11, align: 'center', color: c.text });
      this.arrow(80, sea + 20, 160, sea + 20, { color: c.text });
      ctx.fillStyle = c.vPos; ctx.beginPath(); ctx.moveTo(W - 130, 150); ctx.lineTo(W - 120, 26); ctx.lineTo(W - 110, 150); ctx.fill(); this.text('火山', W - 120, 22, { size: 11, align: 'center', color: c.vPos });
      for (let i = 0; i < 9; i++) { const f = i / 8; quake(mid + f * (W - 70 - mid) + 6, sea + 10 + f * (H - 50 - sea)); }
    } else if (this.k === 'col') {
      ctx.fillStyle = 'rgba(140, 110, 80, 0.55)';
      ctx.beginPath(); ctx.moveTo(20, sea); ctx.lineTo(mid - 30, sea); ctx.lineTo(mid, 34); ctx.lineTo(mid + 30, sea); ctx.lineTo(W - 20, sea); ctx.lineTo(W - 20, 150); ctx.lineTo(20, 150); ctx.fill();
      this.arrow(60, sea + 30, 140, sea + 30, { color: c.text }); this.arrow(W - 60, sea + 30, W - 140, sea + 30, { color: c.text });
      this.text('擠壓隆起的山脈', mid, 28, { size: 11, align: 'center', color: c.text });
      [[mid - 10, sea + 10], [mid + 12, sea + 24], [mid - 20, sea + 34], [mid + 4, sea + 50]].forEach(([x, y]) => quake(x, y));
    } else {
      ctx.fillStyle = c.surface2; ctx.fillRect(20, sea, W - 40, 60);
      ctx.strokeStyle = c.text; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(mid, sea); ctx.lineTo(mid, sea + 60); ctx.stroke(); ctx.setLineDash([]);
      this.text('⊙ 朝你', mid - 60, sea + 34, { size: 12, align: 'center', color: c.text }); this.text('⊗ 遠離你', mid + 60, sea + 34, { size: 12, align: 'center', color: c.text });
      [[mid, sea + 12], [mid + 2, sea + 28], [mid - 2, sea + 44]].forEach(([x, y]) => quake(x, y));
    }
    this.text(`${BOUND[this.k].name}　紅點＝地震的震源`, 12, 18, { size: 13, weight: 700, color: c.text });
  }
}

export default {
  id: 'E2-2',
  title: '板塊構造學說',
  minutes: 12,
  codes: ['EIa-Vc-1', 'EIa-Vc-2', 'EIa-Vc-3'],
  summary: '從大陸漂移、海底擴張到板塊構造：地球表面被分成許多板塊，在邊界上張裂、聚合或錯動',
  bridge: {
    known: '國中：板塊運動、地震與火山多分布在板塊邊界',
    added: '大陸漂移說的證據與缺陷、海底擴張的證據（磁條帶對稱、年齡）、三種板塊邊界的地形、地震與火山特徵',
  },
  steps: [
    {
      title: '從大陸漂移到海底擴張',
      html: `
        <p><b>大陸漂移說</b>（韋格納，1912 年）：大陸曾經連成一塊（盤古大陸），後來漂開。證據：大西洋兩岸海岸線吻合、兩岸有相同的化石與岩層、古冰河的痕跡。但他說不出大陸「怎麼動」，所以當時沒被接受。</p>
        <p>1960 年代的<b>海底擴張說</b>：中洋脊不斷有岩漿上湧形成新的海洋地殼，再往兩側推開。證據：</p>
        <ul>
          <li>海底岩石記錄了形成時的地磁方向；地磁場在歷史上多次<b>反轉</b>，形成<b>以洋脊為中心、左右對稱</b>的磁條帶。</li>
          <li>海洋地殼離洋脊越遠越<b>老</b>，沉積物也越厚；最老的海洋地殼不到約 2 億年（比大陸年輕得多）。</li>
        </ul>
        <p>兩者整合成<b>板塊構造學說</b>：岩石圈分成許多板塊，在軟流圈上移動。</p>
        <p class="note">磁條帶是依示意的地磁反轉時間表「生成」的：每一條的寬度 = 那段極性持續的時間 × 擴張速率。</p>`,
      try: '把擴張速率加倍：條帶變寬一倍，但左右永遠對稱。這正是證明海底「從洋脊往兩邊長」的關鍵。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const sp = new Spreading(visual);
        const out = readout(controls);
        const show = () => out.set(meter('單側擴張速率', `${sp.rate} cm/年 = ${sp.rate * 10} km/百萬年`) + eq(`1000 萬年後，最外側離洋脊約 ${sp.rate * 100} km`));
        slider(controls, { label: '擴張速率（單側）', min: 1, max: 8, step: 0.5, value: 3, format: (v) => `${v} cm/年`, onInput: (v) => { sp.rate = v; sp.refresh(); show(); } });
        show();
        sp.playButton(controls);
        return () => sp.destroy();
      },
    },
    {
      title: '三種板塊邊界',
      html: `
        <ul>
          <li><b>張裂型</b>：板塊分開（中洋脊、東非大裂谷）。淺源地震、玄武岩質火山。</li>
          <li><b>聚合型</b>：板塊相撞。海洋板塊密度大，會<b>隱沒</b>到另一板塊下方，形成海溝與火山島弧，震源沿著隱沒板塊由淺到深分布；兩個大陸相撞則擠出高大山脈（喜馬拉雅山）。</li>
          <li><b>錯動型（轉形）</b>：板塊互相平移擦過。淺源地震，幾乎沒有火山。</li>
        </ul>
        <p>地震和火山大多分布在板塊邊界上，例如環太平洋地震帶。</p>`,
      try: '切換四種剖面：注意紅點（震源）的位置——只有海洋板塊隱沒的邊界會出現「越往陸地越深」的傾斜震源帶。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const b = new Boundary(visual);
        const out = readout(controls);
        const show = () => { const x = BOUND[b.k]; out.set(meter(x.name, x.land) + eq(`地震：${x.q}`) + eq(`火山：${x.v}`) + eq(`例子：${x.ex}`)); b.refresh(); };
        choice(controls, { label: '邊界', value: 'sub', options: Object.entries(BOUND).map(([k, v]) => ({ value: k, text: v.name.replace('聚合型：', '') })), onChange: (v) => { b.k = v; show(); } });
        show();
        return () => b.destroy();
      },
    },
  ],
  keyPoints: [
    '大陸漂移說（韋格納）：證據有海岸線吻合、化石與岩層相同、古冰河痕跡；缺點是無法解釋動力。',
    '海底擴張說：洋脊生成新地殼並向兩側推開；證據是對稱的磁條帶、地殼年齡離洋脊越遠越老。',
    '板塊構造學說：岩石圈分成板塊，在軟流圈上移動；地震、火山集中在板塊邊界。',
    '張裂型：洋脊、裂谷；聚合型：海溝、島弧、山脈（隱沒帶震源由淺到深）；錯動型：平移斷層。',
  ],
  exam: {
    tests: [
      '學說的發展與證據：大陸漂移、海底擴張、板塊構造各自的證據與不足。',
      '由磁條帶圖或岩石年齡判斷洋脊位置、擴張速率。',
      '由地形、震源深度分布、火山判斷板塊邊界的類型（常配地圖或剖面圖）。',
    ],
    traps: [
      '磁條帶「對稱」於洋脊；離洋脊越遠岩石越老（不是越新）。',
      '海洋地殼比大陸地殼年輕得多（因為會隱沒回地函）。',
      '深源地震只出現在隱沒帶；張裂型和錯動型以淺源地震為主。',
      '隱沒的是密度較大的「海洋」板塊。',
    ],
    scope: 'EIa-Vc-1～3：三大學說、三類邊界與其地質作用。磁條帶的示意時間表不是真實的地磁年表。',
  },
  quiz: [
    { type: 'choice', q: '支持海底擴張說的重要證據是？', options: ['海底磁條帶以洋脊為中心左右對稱', '大西洋兩岸海岸線吻合', '高山上有海洋生物的化石', '地震多發生在夏天'], answer: 0, explain: '洋脊生成的新地殼記錄當時地磁方向，再對稱地推向兩側。' },
    { type: 'number', q: '某洋脊單側的擴張速率為 2 cm/年，1000 萬年前形成的海洋地殼，現在離洋脊約多少 km？', answer: (2e-5 * 1e7), unit: 'km', explain: '2 cm/年 × 10⁷ 年 = 2×10⁷ cm = 200 km。' },
    { type: 'choice', q: '震源由海溝往大陸方向越來越深，這種分布最可能出現在哪一種邊界？', options: ['海洋板塊隱沒的聚合型邊界', '張裂型邊界', '錯動型邊界', '板塊內部'], answer: 0, explain: '隱沒的板塊斜插入地函，震源沿著它由淺到深排列。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於大陸漂移說與海底擴張說，下列敘述哪些正確？',
        options: ['韋格納提出大陸漂移說時，無法合理解釋大陸移動的動力', '海底岩石的年齡離中洋脊越遠越年輕', '海底磁條帶以中洋脊為軸左右對稱', '大西洋兩岸的化石分布支持大陸曾經相連', '海洋地殼普遍比大陸地殼老'],
        answer: [0, 2, 3], explain: '離洋脊越遠越老（B 錯）；海洋地殼最老不到約 2 億年，比大陸年輕（E 錯）。',
      },
      {
        type: 'group', title: '板塊邊界',
        stem: '<p>甲：中洋脊；乙：南美洲西岸的海溝與安地斯山脈；丙：喜馬拉雅山；丁：美國西岸的聖安地列斯斷層。</p>',
        items: [
          { type: 'single', q: '哪一處屬於張裂型邊界？', options: ['丙', '乙', '甲', '丁', '乙和丙'], answer: 2, explain: '中洋脊是板塊分離、新地殼生成的地方。' },
          {
            type: 'multi', q: '下列敘述哪些正確？',
            options: ['乙處有海洋板塊隱沒，可能有深源地震', '丙是兩個大陸板塊碰撞形成的山脈', '丁處以錯動為主，幾乎沒有火山', '甲處以深源地震為主', '乙、丙都屬於聚合型邊界'],
            answer: [0, 1, 2, 4], explain: '中洋脊以淺源地震為主（D 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '海洋板塊與大陸板塊相撞時，通常是哪一個隱沒到下方？為什麼？',
        options: ['大陸板塊，因為密度較大', '大陸板塊，因為比較厚', '海洋板塊，因為比較年輕所以比較熱', '海洋板塊，因為密度較大', '兩者都不隱沒'],
        answer: 3, explain: '海洋地殼（玄武岩質）密度比大陸地殼（花崗岩質）大，所以隱沒到下方。',
      },
      {
        type: 'number', q: '某中洋脊兩側對稱擴張，在離洋脊 60 km 處的海洋地殼年齡為 300 萬年。單側擴張速率約為多少 cm/年？',
        answer: (60e5 / 3e6), unit: 'cm/年', explain: '60 km = 6×10⁶ cm，6×10⁶ ÷ 3×10⁶ 年 = 2 cm/年。',
      },
    ],
  },
};
