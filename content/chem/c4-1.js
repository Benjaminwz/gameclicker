// content/chem/c4-1.js：C4-1 溶液、溶解度與濃度（課綱 CJb-Vc-1、CJb-Vc-2、CJb-Vc-3、CJe-Vc-1）
import { meter, eq, plotStep } from '../kit.js';
import { solubility, molarity, molarMass } from '../../sim/chem.js';

/** 把 S 克溶質溶在 100 g 水中，冷卻到 T °C 時析出多少克（不會是負的）。 */
export const crystallize = (salt, grams, T) => Math.max(0, grams - solubility(salt, T));

export default {
  id: 'C4-1',
  title: '溶液、溶解度與濃度',
  minutes: 11,
  codes: ['CJb-Vc-1', 'CJb-Vc-2', 'CJb-Vc-3', 'CJe-Vc-1'],
  summary: '溶解度隨溫度改變（硝酸鉀變很多、食鹽幾乎不變）；飽和溶液是溶解與結晶的平衡；濃度用體積莫耳濃度表示',
  bridge: {
    known: '國中：溶液、溶質、溶劑；飽和溶液；重量百分濃度',
    added: '溶解度曲線的定量判讀（冷卻析出多少）；飽和是動態平衡；體積莫耳濃度 M 的計算',
  },
  steps: [
    {
      title: '溶解度曲線：冷卻能析出多少？',
      html: `
        <p>溶解度：定溫下 100 g 水最多能溶解的溶質克數。它會受<b>水溫</b>影響（CJb-Vc-2）：</p>
        <ul>
          <li>硝酸鉀：溫度越高溶解度越大，而且變化很大。</li>
          <li>氯化鈉：幾乎不隨溫度改變。</li>
          <li>（氣體相反：溫度越高溶解度越小，汽水放久沒氣。）</li>
        </ul>
        <p>把熱的飽和溶液冷卻，溶不下的部分會<b>析出</b>成晶體：析出量 = 原本溶的 − 新溫度的溶解度。這就是<b>再結晶</b>純化的原理。</p>
        <p class="note">溶解度是常見表列值（g / 100 g 水），中間用直線內插。</p>`,
      try: '在 60 °C 溶入 100 g 硝酸鉀，再把溫度降到 20 °C：約析出 68 g。換成氯化鈉試試看，幾乎析不出來。',
      build: plotStep({
        x: { min: 0, max: 100, label: '溫度（°C）' },
        y: { min: 0, max: 250, label: '溶解度（g / 100 g 水）' },
        params: [
          { key: 'g', label: '溶入的溶質', min: 10, max: 200, step: 5, value: 100, format: (v) => `${v} g` },
          { key: 'T', label: '冷卻到', min: 0, max: 100, step: 1, value: 20, format: (v) => `${v} °C` },
        ],
        choices: [{ key: 's', label: '溶質', value: 'KNO3', options: [{ value: 'KNO3', text: '硝酸鉀' }, { value: 'NaCl', text: '氯化鈉' }] }],
        draw(g, p) {
          g.curve((T) => solubility('KNO3', T), { color: g.c.wave, label: 'KNO₃', labelAt: 85 });
          g.curve((T) => solubility('NaCl', T), { color: g.c.wave2, label: 'NaCl', labelAt: 90 });
          g.hline(p.g, { label: `溶了 ${p.g} g` });
          g.point(p.T, Math.min(p.g, solubility(p.s, p.T)), { label: crystallize(p.s, p.g, p.T) > 0 ? '飽和、有晶體析出' : '未飽和' });
        },
        readout: (p) => meter('析出的晶體', `${crystallize(p.s, p.g, p.T).toFixed(1)} g`) + eq(`${p.T} °C 時 ${p.s === 'KNO3' ? '硝酸鉀' : '氯化鈉'}的溶解度 ${solubility(p.s, p.T).toFixed(1)} g；${p.g} − ${solubility(p.s, p.T).toFixed(1)}${crystallize(p.s, p.g, p.T) > 0 ? '' : ' < 0 → 沒有析出'}`),
      }),
    },
    {
      title: '飽和溶液是動態平衡；體積莫耳濃度',
      html: `
        <p>定溫時，飽和溶液的溶解度是定值；看起來沒變化，其實溶質<b>溶解</b>和<b>結晶</b>持續進行，速率相等——<b>動態平衡</b>（CJe-Vc-1）。</p>
        <p>濃度的表示法（CJb-Vc-3）：</p>
        <div class="formula">體積莫耳濃度 M（mol/L）= 溶質的莫耳數 ÷ 溶液的體積（L）</div>
        <p>例：5.85 g 氯化鈉（0.1 mol）溶成 500 mL 溶液 → 0.2 M。注意分母是<b>溶液</b>體積，不是水的體積。</p>`,
      try: '把溶液體積從 1 L 減半：濃度加倍。溶質加倍也是一樣。',
      build: plotStep({
        x: { min: 0.1, max: 2, label: '溶液體積（L）' },
        y: { min: 0, max: 2, label: '濃度（M）' },
        params: [
          { key: 'g', label: '氯化鈉', min: 1, max: 60, step: 0.5, value: 5.85, format: (v) => `${v} g` },
          { key: 'V', label: '溶液體積', min: 0.1, max: 2, step: 0.05, value: 0.5, format: (v) => `${v} L` },
        ],
        draw(gr, p) { gr.curve((V) => molarity(p.g, 'NaCl', V), { label: 'M = n / V', labelAt: 1.5 }); gr.point(p.V, molarity(p.g, 'NaCl', p.V), { label: `${molarity(p.g, 'NaCl', p.V).toFixed(2)} M` }); },
        readout: (p) => meter('體積莫耳濃度', `${molarity(p.g, 'NaCl', p.V).toFixed(3)} M`) + eq(`${p.g} g ÷ ${molarMass('NaCl').toFixed(1)} g/mol = ${(p.g / molarMass('NaCl')).toFixed(3)} mol；÷ ${p.V} L`),
      }),
    },
  ],
  keyPoints: [
    '溶解度受溫度影響：多數固體溫度越高溶解度越大（硝酸鉀變化大、氯化鈉很小）；氣體則相反。',
    '冷卻飽和溶液時析出量 = 原溶質量 − 新溫度的溶解度（再結晶純化）。',
    '定溫下飽和溶液的溶解度為定值，溶解與結晶速率相等（動態平衡）。',
    '體積莫耳濃度 M = 溶質莫耳數 ÷ 溶液體積（L）。',
    '溶液的種類：依溶劑、溶質的狀態有氣態、液態、固態溶液（如空氣、合金）。',
  ],
  exam: {
    tests: [
      '溶解度曲線判讀：飽和與否、冷卻析出量、用再結晶分離混合物。',
      '體積莫耳濃度的計算與稀釋（莫耳數不變：M₁V₁ = M₂V₂）。',
      '飽和溶液的動態平衡概念。',
    ],
    traps: [
      '體積莫耳濃度的分母是「溶液」體積，不是溶劑體積。',
      '飽和溶液加更多溶質不會再溶解，但溶解與結晶仍在進行（動態）。',
      '氣體的溶解度隨溫度升高而降低（和多數固體相反）。',
    ],
    scope: 'CJb-Vc-1～3、CJe-Vc-1：溶液、溶解度與溫度、體積莫耳濃度、溶解平衡。溶解度為常見表列值。',
  },
  quiz: [
    { type: 'number', q: '60 °C 時硝酸鉀溶解度約 110 g/100 g 水、20 °C 時約 31.6 g。60 °C 的 210 g 飽和溶液（100 g 水）冷卻到 20 °C，約析出多少公克？', answer: crystallize('KNO3', 110, 20), tol: 0.01, unit: 'g', explain: '110 − 31.6 = 78.4 g。' },
    { type: 'number', q: '把 4.0 g 氫氧化鈉（NaOH，40 g/mol）溶成 250 mL 溶液，濃度是多少 M？', answer: 4.0 / 40 / 0.25, unit: 'M', explain: '0.1 mol ÷ 0.25 L = 0.4 M。' },
    { type: 'choice', q: '定溫下，一杯底部有未溶晶體的飽和食鹽水，下列敘述何者正確？', options: ['溶解與結晶仍持續進行，速率相等', '溶解與結晶都完全停止', '只有溶解在進行', '只有結晶在進行'], answer: 0, explain: '飽和溶液是動態平衡。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '溶解度曲線',
        stem: '<p>下表為硝酸鉀與氯化鈉的溶解度（g / 100 g 水）：</p>',
        figure(box) { box.innerHTML = `<table><thead><tr><th>溫度（°C）</th>${[0, 20, 40, 60, 80].map((t) => `<th>${t}</th>`).join('')}</tr></thead><tbody><tr><th>KNO₃</th>${[0, 20, 40, 60, 80].map((t) => `<td>${solubility('KNO3', t)}</td>`).join('')}</tr><tr><th>NaCl</th>${[0, 20, 40, 60, 80].map((t) => `<td>${solubility('NaCl', t)}</td>`).join('')}</tr></tbody></table>`; },
        items: [
          { type: 'number', q: '80 °C 時以 100 g 水配成的硝酸鉀飽和溶液，冷卻到 40 °C，會析出多少公克？', answer: solubility('KNO3', 80) - solubility('KNO3', 40), unit: 'g', explain: '169 − 63.9 = 105.1 g。' },
          {
            type: 'multi', q: '下列敘述哪些正確？',
            options: ['硝酸鉀的溶解度受溫度影響比氯化鈉大', '用冷卻的方法較容易從溶液中得到大量硝酸鉀晶體', '20 °C 時，100 g 水最多可溶解 36.0 g 氯化鈉', '0 °C 時硝酸鉀的溶解度比氯化鈉大', '要從海水得到食鹽，用冷卻的方法比蒸發水分有效'],
            answer: [0, 1, 2], explain: '0 °C 時 KNO₃ 13.3 g < NaCl 35.7 g（D 錯）；食鹽溶解度幾乎不隨溫度變，要靠蒸發（E 錯）。',
          },
        ],
      },
      {
        type: 'number', q: '將 0.5 M 的食鹽水 200 mL 加水稀釋成 1.0 L，稀釋後的濃度為多少 M？',
        answer: (0.5 * 0.2) / 1.0, unit: 'M', explain: '莫耳數不變：0.5 × 0.2 = 0.1 mol，÷ 1.0 L = 0.1 M。',
      },
      {
        type: 'single', q: '打開汽水瓶蓋並放在溫暖處，氣泡很快冒出，主要原因是？',
        options: ['溫度升高、壓力降低使二氧化碳的溶解度變小', '二氧化碳的溶解度隨溫度升高而變大', '汽水中的糖分解產生氣體', '水變成了氣體', '二氧化碳和水反應生成氧氣'],
        answer: 0, explain: '氣體溶解度隨溫度升高而降低，壓力降低也使溶解度降低。',
      },
      {
        type: 'single', q: '某生要配製 0.1 M 的葡萄糖（C₆H₁₂O₆，180 g/mol）溶液 500 mL，需要多少公克的葡萄糖？',
        options: ['0.9 g', '18 g', '90 g', '9 g', '1.8 g'],
        answer: 3, explain: '0.1 × 0.5 = 0.05 mol × 180 = 9 g，加水到總體積 500 mL。',
      },
    ],
  },
};
