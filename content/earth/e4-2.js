// content/earth/e4-2.js：E4-2 空氣上升、雲與焚風（課綱 EIb-Vc-4、EIb-Vc-2）
import { meter, eq, plotStep } from '../kit.js';
import { DRY_LAPSE, MOIST_LAPSE, lclHeight } from '../../sim/earth.js';

/** 空氣塊從地面上升到高度 z（km）時的溫度：雲底以下乾絕熱，以上濕絕熱。 */
export function parcelT(T0, Td0, z) {
  const zc = lclHeight(T0, Td0) / 1000;
  return z <= zc ? T0 - DRY_LAPSE * z : T0 - DRY_LAPSE * zc - MOIST_LAPSE * (z - zc);
}
/** 翻過高度 H（km）的山，在背風面下降回地面的溫度（下沉時沒有雲，以乾絕熱增溫）。 */
export const leewardT = (T0, Td0, H) => parcelT(T0, Td0, H) + DRY_LAPSE * H;

export default {
  id: 'E4-2',
  title: '空氣上升、雲與焚風',
  minutes: 10,
  codes: ['EIb-Vc-4', 'EIb-Vc-2'],
  summary: '空氣上升時膨脹降溫，降到露點就成雲；翻過高山的空氣在背風面又熱又乾——焚風',
  bridge: {
    known: 'E4-1：露點與飽和；國中：雲是水氣凝結的小水滴',
    added: '上升膨脹降溫（乾絕熱約 10 °C/km、濕絕熱約 6 °C/km）、雲底高度的估算、地形雨與焚風（臺東焚風）',
  },
  steps: [
    {
      title: '上升 → 膨脹 → 降溫 → 成雲',
      html: `
        <p>高處的氣壓較低，空氣塊上升時會<b>膨脹</b>，膨脹時對外作功、溫度<b>下降</b>（EIb-Vc-4）：</p>
        <ul>
          <li>還沒飽和時：每上升 1 km 降溫約 <b>10 °C</b>（乾絕熱）。</li>
          <li>降到露點、開始凝結成雲之後：凝結會放出潛熱，降溫變慢，每公里約 <b>6 °C</b>（濕絕熱，隨溫度而變）。</li>
        </ul>
        <p>開始凝結的高度就是<b>雲底</b>，大約是：</p>
        <div class="formula">雲底高度 ≈ 125 m ×（地面氣溫 − 地面露點）</div>
        <p>讓空氣上升的原因：地面受熱對流、空氣沿山坡被抬升、冷暖空氣交會（鋒面）、低氣壓的輻合。</p>`,
      try: '把地面的露點調到更接近氣溫（比較潮濕）：雲底變低。差 8 °C 時，雲底約 1 km。',
      build: plotStep({
        x: { min: -30, max: 40, label: '溫度（°C）' },
        y: { min: 0, max: 5, label: '高度（km）' },
        params: [
          { key: 'T0', label: '地面氣溫', min: 15, max: 38, step: 1, value: 30, format: (v) => `${v} °C` },
          { key: 'Td', label: '地面露點', min: 5, max: 30, step: 1, value: 22, format: (v) => `${v} °C` },
        ],
        draw(g, p) {
          const Td = Math.min(p.Td, p.T0), zc = lclHeight(p.T0, Td) / 1000;
          g.ctx.fillStyle = g.c.muted; g.ctx.globalAlpha = 0.15; g.ctx.fillRect(g.X(-30), g.Y(Math.min(5, zc + 2)), g.X(40) - g.X(-30), g.Y(zc) - g.Y(Math.min(5, zc + 2))); g.ctx.globalAlpha = 1;
          const pts = []; for (let z = 0; z <= 5; z += 0.05) pts.push([parcelT(p.T0, Td, z), z]);
          g.polyline(pts, { color: g.c.vPos, width: 2.5 });
          g.hline(zc, { label: `雲底 ≈ ${zc.toFixed(2)} km`, color: g.c.wave });
          g.label('雲', 30, Math.min(4.6, zc + 0.6));
        },
        readout: (p) => {
          const Td = Math.min(p.Td, p.T0), zc = lclHeight(p.T0, Td);
          return meter('雲底高度', `${zc.toFixed(0)} m`) + eq(`125 × (${p.T0} − ${Td}) = ${zc.toFixed(0)} m；雲底的溫度約 ${parcelT(p.T0, Td, zc / 1000).toFixed(1)} °C`);
        },
      }),
    },
    {
      title: '焚風：翻過高山的空氣又熱又乾',
      html: `
        <p>潮濕的空氣被迫爬上山坡（<b>迎風面</b>）：先乾絕熱降溫，到雲底後凝結成雲、下雨（地形雨），之後只以約 6 °C/km 降溫。</p>
        <p>翻過山頂後在<b>背風面</b>下沉：水氣已經在迎風面下成雨，沒有雲，空氣以約 10 °C/km <b>增溫</b>。</p>
        <p>結果：背風面的空氣比迎風面的同高度<b>更熱、更乾</b>，這就是<b>焚風</b>。臺灣例子：颱風在北方或西南氣流時，風翻過中央山脈，<b>臺東</b>常出現焚風，氣溫可超過 35 °C。</p>`,
      try: '把山的高度從 1 km 拉到 3 km：背風面落地的溫度越來越高。若地面露點很低（很乾），山不夠高就不會成雲——這時背風面溫度和迎風面一樣。',
      build: plotStep({
        x: { min: 0, max: 10, label: '水平位置（迎風面 → 山頂 → 背風面）', ticks: [] },
        y: { min: 0, max: 4, label: '高度（km）' },
        params: [
          { key: 'H', label: '山的高度', min: 0.5, max: 3.5, step: 0.1, value: 3, format: (v) => `${v.toFixed(1)} km` },
          { key: 'T0', label: '迎風面氣溫', min: 20, max: 32, step: 1, value: 26, format: (v) => `${v} °C` },
          { key: 'Td', label: '迎風面露點', min: 10, max: 30, step: 1, value: 22, format: (v) => `${v} °C` },
        ],
        draw(g, p) {
          const Td = Math.min(p.Td, p.T0), zc = lclHeight(p.T0, Td) / 1000, Hm = p.H;
          const hill = (x) => Math.max(0, Hm * (1 - Math.abs(x - 5) / 4));
          g.fill(hill, { color: g.c.good, alpha: 0.35 });
          if (zc < Hm) {
            const xa = 5 - 4 * (1 - zc / Hm);
            g.ctx.fillStyle = g.c.muted; g.ctx.globalAlpha = 0.25; g.ctx.beginPath(); g.ctx.ellipse(g.X((xa + 5) / 2), g.Y((zc + Hm) / 2 + 0.2), Math.abs(g.X(5) - g.X(xa)) / 2 + 20, Math.abs(g.Y(Hm + 0.3) - g.Y(zc)) / 2 + 6, 0, 0, Math.PI * 2); g.ctx.fill(); g.ctx.globalAlpha = 1;
            g.label('雲、地形雨', (xa + 5) / 2 - 0.6, (zc + Hm) / 2 + 0.3);
          }
          g.label(`${p.T0} °C`, 0.3, 0.3);
          g.label(`山頂 ${parcelT(p.T0, Td, Hm).toFixed(1)} °C`, 4.2, Hm + 0.25);
          g.label(`${leewardT(p.T0, Td, Hm).toFixed(1)} °C`, 8.7, 0.3);
          g.hline(Math.min(zc, 4), { label: `雲底 ${zc.toFixed(2)} km` });
        },
        readout: (p) => {
          const Td = Math.min(p.Td, p.T0), T1 = leewardT(p.T0, Td, p.H);
          return meter('背風面落地溫度', `${T1.toFixed(1)} °C（高 ${(T1 - p.T0).toFixed(1)} °C）`) +
            eq(`迎風：乾絕熱到雲底，再濕絕熱到山頂 ${parcelT(p.T0, Td, p.H).toFixed(1)} °C；背風：乾絕熱 +${(10 * p.H * 0.98).toFixed(1)} °C`);
        },
      }),
    },
  ],
  keyPoints: [
    '空氣上升時因膨脹而降溫；未飽和約每公里降 10 °C，飽和後約 6 °C（凝結放出潛熱）。',
    '空氣降溫到露點開始凝結成雲；雲底高度 ≈ 125 m ×（氣溫 − 露點）。',
    '使空氣上升的機制：對流、地形抬升、鋒面、低氣壓輻合。',
    '焚風：空氣越過山脈在迎風面降雨，背風面下沉增溫，變得又熱又乾（例：臺東焚風）。',
  ],
  exam: {
    tests: [
      '計算空氣塊上升後的溫度、雲底高度。',
      '焚風的成因與迎風面、背風面的溫度、溼度比較（常配山脈剖面圖）。',
      '地形雨、對流雨的成因。',
    ],
    traps: [
      '上升降溫是因為「膨脹」，不是因為「離地面遠所以冷」。',
      '凝結後降溫變慢（約 6 °C/km），不是變快。',
      '焚風在背風面，迎風面反而多雨。',
      '背風面變熱的關鍵是：迎風面有凝結（下雨）；如果沒有成雲，翻過山後溫度不會升高。',
    ],
    scope: 'EIb-Vc-4：空氣上升膨脹降溫。乾、濕絕熱遞減率與雲底公式是常用的大約值。',
  },
  quiz: [
    { type: 'number', q: '地面氣溫 28 °C、露點 20 °C，雲底高度約為多少公尺？（雲底 ≈ 125 m × (氣溫 − 露點)）', answer: lclHeight(28, 20), unit: 'm', explain: '125 × (28 − 20) = 1000 m。' },
    { type: 'choice', q: '空氣上升時溫度下降，主要原因是？', options: ['空氣膨脹', '離太陽變遠', '空氣被壓縮', '水氣蒸發吸熱'], answer: 0, explain: '高處氣壓低，上升的空氣膨脹而降溫。' },
    { type: 'choice', q: '焚風發生在山脈的哪一側？', options: ['背風面', '迎風面', '山頂', '兩側都會'], answer: 0, explain: '空氣在背風面下沉增溫，又因水氣已在迎風面降雨而乾燥。' },
  ],
  practice: {
    items: [
      {
        type: 'group', title: '翻越山脈',
        stem: '<p>一團空氣在海平面時氣溫 30 °C、露點 22 °C，被風吹著翻越 3000 公尺的山脈。假設未飽和時每上升 1 km 降溫 10 °C，飽和後每上升 1 km 降溫 6 °C，下沉時每下降 1 km 增溫 10 °C。雲底高度 ≈ 125 m × (氣溫 − 露點)。</p>',
        items: [
          { type: 'number', q: '雲底高度約為多少公尺？', answer: 125 * (30 - 22), unit: 'm', explain: '125 × (30 − 22) = 1000 m。' },
          { type: 'number', q: '空氣到達山頂（3000 m）時的溫度約為多少 °C？', answer: 30 - 10 * 1 - 6 * 2, unit: '°C', explain: '0→1 km 降 10 °C（20 °C）；1→3 km 降 12 °C → 8 °C。' },
          { type: 'number', q: '空氣下沉回到背風面海平面時，溫度約為多少 °C？', answer: 30 - 10 - 12 + 30, unit: '°C', explain: '從山頂 8 °C 下降 3 km，增溫 30 °C → 38 °C，比迎風面高 8 °C。' },
        ],
      },
      {
        type: 'multi', q: '關於焚風，下列敘述哪些正確？',
        options: ['發生在山脈的背風面', '背風面的空氣比迎風面同高度更乾', '迎風面常有地形雨', '臺東在特定風向時容易出現焚風', '焚風是因為背風面的太陽比較大'],
        answer: [0, 1, 2, 3], explain: '焚風是下沉增溫加上水氣在迎風面流失造成的，和日照無關（E 錯）。',
      },
      {
        type: 'single', q: '空氣塊上升達到飽和、開始凝結後，降溫的速率變慢，主要原因是？',
        options: ['雲反射陽光', '空氣停止膨脹', '水氣凝結時放出潛熱', '高空風速較大', '空氣吸收了地面的熱'],
        answer: 2, explain: '凝結放出的潛熱抵銷了一部分膨脹降溫。',
      },
      {
        type: 'single', q: '下列哪一種情況「最不」容易讓空氣上升而形成雲？',
        options: ['冷暖氣團交會的鋒面', '夏日午後地面強烈受熱', '潮溼空氣沿山坡被抬升', '高氣壓中心下沉的空氣', '低氣壓中心的輻合上升'],
        answer: 3, explain: '高氣壓中心空氣下沉、增溫，不易成雲，天氣通常晴朗。',
      },
    ],
  },
};
