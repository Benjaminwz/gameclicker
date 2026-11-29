// content/chem/c6-2.js：C6-2 生物分子與界面活性劑（課綱 CJf-Vc-1、CJf-Vc-2、CJf-Vc-3）
import { panel, slider, choice, toggle, readout, meter, eq, liveText, Anim } from '../kit.js';
import { molarMass } from '../../sim/chem.js';

// 縮合聚合：每連上一個單體，就脫去一個水分子。n 個單體 → 質量 = n × 單體 − (n − 1) × 水。
export const MONOMER = {
  glucose: { name: '葡萄糖', formula: 'C6H12O6', poly: '澱粉／纖維素（多醣）', link: '醣苷鍵', color: '#d9a400' },
  glycine: { name: '甘胺酸（最簡單的胺基酸）', formula: 'C2H5NO2', poly: '多肽 → 蛋白質', link: '肽鍵（醯胺鍵）', color: '#c0504d' },
};
export const polyMass = (formula, n) => n * molarMass(formula) - (n - 1) * molarMass('H2O');
/** 油脂（三酸甘油酯）：1 甘油 + 3 脂肪酸，脫去 3 個水。 */
export const fatMass = (acid = 'C18H36O2') => molarMass('C3H8O3') + 3 * molarMass(acid) - 3 * molarMass('H2O');

class Chain extends Anim {
  constructor(parent) { super(parent, { height: 200, label: '單體以縮合連成長鏈', still: true }); this.k = 'glucose'; this.n = 6; }
  render(ctx, W, H) {
    const c = this.c, y = H / 2 - 10;
    if (this.k === 'fat') {
      // 甘油（左）接三條脂肪酸長鏈
      ctx.fillStyle = '#7aa6d8'; ctx.fillRect(40, y - 50, 40, 100); this.text('甘油', 60, y + 66, { size: 12, align: 'center', color: c.text });
      for (let i = 0; i < 3; i++) {
        const yy = y - 36 + i * 36; ctx.strokeStyle = '#d9a400'; ctx.lineWidth = 3; ctx.beginPath();
        for (let k = 0; k <= 16; k++) ctx.lineTo(90 + k * ((W - 160) / 16), yy + (k % 2 ? -5 : 5));
        ctx.stroke(); this.text('H₂O ↑', 86, yy - 8, { size: 10, color: c.wave });
      }
      this.text('脂肪酸（長碳鏈，不溶於水）× 3', W / 2, y + 70, { size: 12, align: 'center', color: c.text });
      return;
    }
    const M = MONOMER[this.k], n = this.n, step = Math.min(56, (W - 60) / n), r = Math.min(20, step * 0.36), x0 = (W - step * (n - 1)) / 2;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step;
      if (i > 0) { ctx.strokeStyle = c.text2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - step + r, y); ctx.lineTo(x - r, y); ctx.stroke(); if (step > 30) this.text('−H₂O', x - step / 2, y - 14, { size: 9, align: 'center', color: c.wave }); }
      ctx.fillStyle = M.color; ctx.beginPath();
      if (this.k === 'glucose') { for (let a = 0; a < 6; a++) { const t = (a / 6) * Math.PI * 2 + Math.PI / 6; ctx.lineTo(x + r * Math.cos(t), y + r * Math.sin(t)); } } else ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.closePath(); ctx.fill();
    }
    this.text(`${n} 個${M.name.split('（')[0]}，連結處是${M.link}`, W / 2, y + 56, { size: 12, align: 'center', color: c.text });
  }
}

// 界面活性劑：親水的頭（圓點）在外、親油的尾巴插進油滴，形成「微胞」把油帶進水中。
class Micelle extends Anim {
  constructor(parent) { super(parent, { height: 260, label: '肥皂分子包住油滴' }); this.soap = true; this.hard = false; this.amount = 18; }
  render(ctx, W, H) {
    const c = this.c, cx = W / 2, cy = H / 2 - 10, R = 34, scum = this.soap && this.hard;
    ctx.fillStyle = 'rgba(120, 170, 230, 0.12)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#e8c547'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill(); this.text('油汙', cx, cy + 4, { size: 12, align: 'center', color: '#222' });
    const n = Math.round(this.amount), wrap = scum ? 0 : n;
    for (let i = 0; i < n; i++) {
      if (i < wrap) {
        const a = (i / n) * Math.PI * 2 + this.t * 0.25, hx = cx + (R + 26) * Math.cos(a), hy = cy + (R + 26) * Math.sin(a);
        ctx.strokeStyle = c.text2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(cx + (R - 8) * Math.cos(a), cy + (R - 8) * Math.sin(a)); ctx.stroke();
        ctx.fillStyle = c.vNeg; ctx.beginPath(); ctx.arc(hx, hy, 6, 0, Math.PI * 2); ctx.fill();
      } else {
        // 硬水：肥皂的頭和 Ca²⁺、Mg²⁺ 結合成不溶的沉澱，沉到底部
        const x = 30 + ((i * 47) % (W - 60)), y = H - 22 - (i % 3) * 7;
        ctx.fillStyle = '#9a9a9a'; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (scum) this.text('肥皂 + Ca²⁺／Mg²⁺ → 不溶的沉澱（浮渣），油汙洗不掉', W / 2, H - 46, { size: 12, align: 'center', weight: 700, color: c.bad, bg: true });
    this.text('● 親水端（−COO⁻ 或 −SO₃⁻，朝外）　— 親油端（長碳鏈，朝內）', 12, 18, { size: 11, color: c.text2 });
  }
}

export default {
  id: 'C6-2',
  title: '生物分子與界面活性劑',
  minutes: 11,
  codes: ['CJf-Vc-1', 'CJf-Vc-2', 'CJf-Vc-3'],
  summary: '醣類、蛋白質、油脂、核酸是組成生物的有機分子；肥皂有親油端和親水端，能把油汙帶進水中',
  bridge: {
    known: '國中：有機化合物、醣類、蛋白質、脂質；肥皂的製造（皂化）',
    added: '醣類的分類與檢驗；胺基酸以肽鍵連成蛋白質、蛋白質變性；油脂的結構；核酸的組成；界面活性劑的結構、微胞與硬水的影響',
  },
  steps: [
    {
      title: '小分子連成大分子：縮合',
      html: `
        <ul>
          <li><b>醣類</b>：單醣（葡萄糖、果糖）→ 雙醣（蔗糖、麥芽糖、乳糖）→ 多醣（澱粉、纖維素、肝醣，都由葡萄糖組成）。澱粉遇<b>碘液</b>變藍黑色；葡萄糖、果糖、麥芽糖可使<b>本氏液</b>加熱後產生紅色沉澱（蔗糖不行）。</li>
          <li><b>蛋白質</b>：胺基酸以<b>肽鍵</b>連成長鏈；加熱、強酸強鹼、重金屬離子、酒精會使蛋白質<b>變性</b>（結構改變、失去功能，例如煮熟的蛋白）。</li>
          <li><b>油脂</b>：一個<b>甘油</b>和三個<b>脂肪酸</b>形成的酯（三酸甘油酯），不溶於水。</li>
          <li><b>核酸</b>（DNA、RNA）：由核苷酸（磷酸＋五碳醣＋含氮鹼基）連成，攜帶遺傳訊息。</li>
        </ul>
        <p>把小分子連起來時，每連一個就脫去一個水（<b>縮合</b>）；反過來，消化時加水把大分子切開（<b>水解</b>）。</p>`,
      try: '把葡萄糖的個數從 2 調到 10：每多一個，分子量增加 180 − 18 = 162。換成油脂：一個甘油接三條脂肪酸，脫去 3 個水。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const ch = new Chain(visual);
        const out = readout(controls);
        let nCtl;
        const show = () => {
          if (ch.k === 'fat') out.set(meter('油脂（硬脂酸甘油酯）的分子量', `${fatMass()}`) + eq(`甘油 ${molarMass('C3H8O3')} + 3 × 硬脂酸 ${molarMass('C18H36O2')} − 3 × 水 18 = ${fatMass()}`) + eq('不是聚合物，但也是脫水形成的（酯化）'));
          else { const M = MONOMER[ch.k]; out.set(meter(`${ch.n} 個${M.name.split('（')[0]}縮合後的分子量`, `${polyMass(M.formula, ch.n)}`) + eq(`${ch.n} × ${molarMass(M.formula)} − ${ch.n - 1} × 18｜連成的是：${M.poly}`)); }
          nCtl.style.display = ch.k === 'fat' ? 'none' : '';
          ch.refresh();
        };
        choice(controls, { label: '分子', value: 'glucose', options: [{ value: 'glucose', text: '醣類' }, { value: 'glycine', text: '蛋白質' }, { value: 'fat', text: '油脂' }], onChange: (v) => { ch.k = v; show(); } });
        nCtl = slider(controls, { label: '單體個數', min: 2, max: 10, step: 1, value: 6, format: (v) => `${v} 個`, onInput: (v) => { ch.n = v; show(); } }).row;
        show();
        return () => ch.destroy();
      },
    },
    {
      title: '肥皂為什麼能去油：親油端與親水端',
      html: `
        <p><b>界面活性劑</b>（肥皂、清潔劑）的分子一端是<b>長碳鏈</b>（親油、不親水），另一端是<b>帶電的原子團</b>（親水）。</p>
        <ul>
          <li>洗東西時，親油的尾巴鑽進油汙，親水的頭朝向水，把油滴包成<b>微胞</b>，就能隨水沖走（乳化）。</li>
          <li><b>肥皂</b>：油脂和氫氧化鈉加熱（<b>皂化</b>）得到的脂肪酸鈉，還有副產物甘油。</li>
          <li>肥皂在<b>硬水</b>中會和 Ca²⁺、Mg²⁺ 結合成不溶的沉澱（浮渣），去汙力下降；<b>合成清潔劑</b>（如烷基苯磺酸鈉）的鈣鹽、鎂鹽可溶，硬水中仍有效。</li>
        </ul>
        <p class="note">動畫只示意分子的方向與微胞的樣子，不是真實的大小比例。</p>`,
      try: '勾選「硬水」：肥皂分子沉到底部，油汙沒人包。再把肥皂換成合成清潔劑：硬水也能洗。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const m = new Micelle(visual);
        const out = readout(controls), set = liveText(out);
        const show = () => { set(meter('結果', m.soap && m.hard ? '去汙力下降（產生浮渣）' : '油汙被微胞包住，可以沖走') + eq(m.soap ? '肥皂：硬脂酸鈉 C₁₇H₃₅COONa' : '合成清潔劑：烷基苯磺酸鈉（鈣鹽、鎂鹽可溶）')); m.refresh(); };
        choice(controls, { label: '界面活性劑', value: 'soap', options: [{ value: 'soap', text: '肥皂' }, { value: 'det', text: '合成清潔劑' }], onChange: (v) => { m.soap = v === 'soap'; show(); } });
        toggle(controls, { label: '硬水（含 Ca²⁺、Mg²⁺）', value: false, onChange: (v) => { m.hard = v; show(); } });
        show(); m.playButton(controls);
        return () => m.destroy();
      },
    },
  ],
  keyPoints: [
    '醣類：單醣、雙醣、多醣；澱粉遇碘變藍黑；葡萄糖、果糖、麥芽糖使本氏液產生紅色沉澱，蔗糖不行。',
    '蛋白質由胺基酸以肽鍵連成；加熱、強酸鹼、重金屬、酒精會使蛋白質變性。',
    '油脂是甘油與三個脂肪酸形成的酯；核酸由核苷酸（磷酸、五碳醣、含氮鹼基）組成。',
    '界面活性劑有親油端（長碳鏈）與親水端，可形成微胞、乳化油汙。',
    '肥皂（皂化：油脂＋NaOH → 脂肪酸鈉＋甘油）在硬水中會沉澱；合成清潔劑在硬水中仍有效。',
  ],
  exam: {
    tests: [
      '醣類、蛋白質、油脂、核酸的組成單位與檢驗方法。',
      '界面活性劑的結構與去汙原理；肥皂與合成清潔劑在硬水中的差別。',
      '縮合與水解的概念。',
    ],
    traps: [
      '澱粉、纖維素、肝醣的單體都是葡萄糖，只是連結方式不同。',
      '蔗糖不會使本氏液變色；麥芽糖會。',
      '蛋白質變性是結構改變，胺基酸的種類不變。',
      '肥皂的親水端朝向水、親油端朝向油。',
    ],
    scope: 'CJf-Vc-1～3：生物分子的性質與功能；界面活性劑的組成、性質與應用。分子量用整數原子量計算。',
  },
  quiz: [
    { type: 'number', q: '3 個葡萄糖分子（C₆H₁₂O₆，180）縮合成一條鏈，生成物的分子量是多少？（H₂O = 18）', answer: polyMass('C6H12O6', 3), unit: '', explain: '3 × 180 − 2 × 18 = 504。' },
    { type: 'choice', q: '肥皂分子中，哪一端會鑽進油汙？', options: ['長碳鏈的一端', '帶負電的羧酸根一端', '兩端都會', '都不會'], answer: 0, explain: '長碳鏈親油；−COO⁻ 親水，朝向水。' },
    { type: 'choice', q: '下列哪一種醣，加入本氏液加熱後「不會」產生紅色沉澱？', options: ['蔗糖', '葡萄糖', '果糖', '麥芽糖'], answer: 0, explain: '蔗糖不是還原醣。' },
  ],
  practice: {
    items: [
      {
        type: 'multi', q: '關於生物體中的有機分子，下列敘述哪些正確？',
        options: ['澱粉和纖維素水解的最終產物都是葡萄糖', '蛋白質由胺基酸以肽鍵連結而成', '油脂由甘油和脂肪酸形成', '核酸的組成單位是胺基酸', '蛋白質變性後胺基酸的種類會改變'],
        answer: [0, 1, 2], explain: '核酸的單位是核苷酸（D 錯）；變性只改變結構，不改變胺基酸（E 錯）。',
      },
      {
        type: 'group', title: '肥皂與清潔劑',
        stem: '<p>某生在相同溫度下，分別用肥皂和合成清潔劑清洗沾有油汙的布，水分別使用蒸餾水和含較多 Ca²⁺、Mg²⁺ 的地下水。</p>',
        items: [
          { type: 'single', q: '哪一組的去汙效果最差？', options: ['合成清潔劑＋蒸餾水', '合成清潔劑＋地下水', '肥皂＋地下水', '肥皂＋蒸餾水', '四組都一樣'], answer: 2, explain: '肥皂在硬水中和 Ca²⁺、Mg²⁺ 沉澱。' },
          {
            type: 'multi', q: '關於界面活性劑，下列敘述哪些正確？',
            options: ['分子具有親油端與親水端', '可在水中形成微胞包住油汙', '肥皂可由油脂與氫氧化鈉皂化製得', '親油端是帶電的原子團', '合成清潔劑的鈣鹽不溶於水'],
            answer: [0, 1, 2], explain: '親油端是長碳鏈（D 錯）；合成清潔劑的鈣鹽可溶（E 錯）。',
          },
        ],
      },
      {
        type: 'single', q: '將油脂與氫氧化鈉溶液共熱，除了肥皂之外，還會得到下列哪一種物質？',
        options: ['乙醇', '甘油', '葡萄糖', '胺基酸', '甲烷'], answer: 1, explain: '皂化：油脂 + 3NaOH → 3 脂肪酸鈉 + 甘油。',
      },
      {
        type: 'number', q: '由 1 分子甘油（92）與 3 分子硬脂酸（C₁₈H₃₆O₂，284）形成油脂，該油脂的分子量為多少？（H₂O = 18）',
        answer: fatMass(), unit: '', explain: '92 + 3 × 284 − 3 × 18 = 890。',
      },
      {
        type: 'single', q: '煮熟的蛋白無法再變回透明的液態，主要原因是？',
        options: ['蛋白質中的水全部蒸發', '蛋白質被分解成葡萄糖', '加熱使蛋白質變成油脂', '加熱使蛋白質變性，立體結構被破壞', '肽鍵全部被水解'], answer: 3,
        explain: '變性改變的是立體結構；肽鍵並沒有全部斷掉。',
      },
    ],
  },
};
