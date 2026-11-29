// content/physics/p2-2.js：P2-2 萬有引力與克卜勒定律（課綱 PEb-Vc-3、PKb-Vc-1、PKb-Vc-2）
import { panel, slider, readout, liveText } from '../../kit.js';
import { Orbit } from '../../../ui/widgets/mech.js';
import { gRatio, orbitSpeed, orbitPeriod, orbitAcc, orbitRadius, M_EARTH, R_EARTH } from '../../../sim/phys.js';

export const SAT = { Ta: 100, Tb: 1440 }; // 題組：甲 100 分鐘、乙（同步衛星）約 1440 分鐘

export default {
  id: 'P2-2',
  title: '萬有引力與克卜勒定律',
  minutes: 12,
  codes: ['PEb-Vc-3', 'PKb-Vc-1', 'PKb-Vc-2'],
  summary: '同一套萬有引力，既讓蘋果落地，也讓行星走橢圓：越靠近中心天體跑越快',
  bridge: {
    known: '國中：重力、地球繞太陽公轉、季節',
    added: '克卜勒三大定律；F = GMm/r²；用質量比、半徑比推表面重力；衛星軌道越低越快、加速度越大',
  },
  steps: [
    {
      title: '克卜勒三大定律',
      html: `
        <p>克卜勒整理第谷幾十年的行星觀測資料，歸納出三條規律：</p>
        <ol><li><b>軌道定律</b>：行星繞太陽走橢圓，太陽在一個焦點上。</li>
        <li><b>等面積定律</b>：行星和太陽的連線，在相同時間內掃過相同面積 → <b>近日點跑得快、遠日點跑得慢</b>。</li>
        <li><b>週期定律</b>：繞同一個中心天體，週期平方 ∝ 半長軸立方（T² ∝ a³）。</li></ol>
        <p>畫面上的軌道不是畫好的橢圓動畫，而是每一瞬間用萬有引力算出來的，等面積是「算出來」的結果。</p>`,
      try: '把離心率拉到 0.7：靠近太陽的扇形又短又胖、遠處的又細又長，但每一塊面積都一樣，因為每一塊花的時間一樣。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const o = new Orbit(visual, { mode: 'ellipse', e: 0.55 });
        slider(controls, { label: '離心率 e', min: 0, max: 0.8, step: 0.05, value: 0.55, format: (v) => v.toFixed(2), onInput: (v) => o.set('e', v) });
        o.playButton(controls);
        return () => o.destroy();
      },
    },
    {
      title: '萬有引力：表面重力看質量和半徑',
      html: `
        <p>牛頓說：任兩個物體互相吸引，</p>
        <div class="formula">F = GMm / r²　→　表面重力加速度 g = GM / R²</div>
        <p>所以比兩顆星球的表面重力，不必知道 G，只要用<b>比例</b>：質量比 ÷ 半徑比的平方。</p>
        <p class="note">兩個物體互相吸引的力一樣大、方向相反（牛頓第三定律）：地球拉蘋果多大力，蘋果就拉地球多大力。</p>`,
      try: '把質量比設 0.11、半徑比 0.53（火星）：表面重力約 0.39 倍。60 kg 的人在火星上，重量只剩約 23 kgw。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const out = readout(visual, 'big');
        const show = liveText(out);
        let m = 0.11, r = 0.53;
        const draw = () => {
          const k = gRatio(m, r);
          show(`<div class="formula">g 比 = ${m} ÷ ${r}² = ${k.toFixed(2)} 倍</div><div class="kv">表面重力加速度約 <b>${(9.8 * k).toFixed(1)} m/s²</b>；60 kg 的人重量約 <b>${(60 * k).toFixed(0)} kgw</b></div>`);
        };
        slider(controls, { label: '質量（地球 = 1）', min: 0.01, max: 320, value: m, log: true, format: (v) => `${v}`, onInput: (v) => { m = v; draw(); } });
        slider(controls, { label: '半徑（地球 = 1）', min: 0.1, max: 12, value: r, log: true, format: (v) => `${v}`, onInput: (v) => { r = v; draw(); } });
        draw();
        return null;
      },
    },
    {
      title: '衛星：越低越快，加速度越大',
      html: `
        <p>衛星繞地球作圓周運動，向心力就是萬有引力：</p>
        <div class="formula">v = √(GM/r)　　a = GM/r²　　T = 2π√(r³/GM)</div>
        <p>軌道越低（r 小）：<b>速率越大、加速度越大、週期越短</b>。國際太空站約 90 分鐘一圈；同步衛星和地球自轉一樣，一天一圈，在很高的地方。</p>
        <p>能量：圓軌道上 2K = −U，總力學能 E = −K。r 越小，U 越負、E 越負。但這些都含衛星質量 m，<b>兩顆質量不同的衛星不能直接比能量</b>。</p>`,
      try: '拉高「低軌道高度」：速率、加速度變小，週期變長。對照同步衛星：高度約 3.6 萬公里，速率只有約 3 km/s。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const o = new Orbit(visual, { mode: 'circle', ratio: 3 });
        const out = readout(controls);
        const show = liveText(out);
        const geo = orbitRadius(M_EARTH, 86164);
        const row = (name, r) => `<tr><td>${name}</td><td>${((r - R_EARTH) / 1000).toFixed(0)} km</td><td>${(orbitSpeed(M_EARTH, r) / 1000).toFixed(2)} km/s</td><td>${orbitAcc(M_EARTH, r).toFixed(2)} m/s²</td><td>${(orbitPeriod(M_EARTH, r) / 60).toFixed(0)} 分</td></tr>`;
        const draw = (hkm) => {
          const r = R_EARTH + hkm * 1000;
          o.set('ratio', Math.min(5, geo / r));
          show(`<table><thead><tr><th></th><th>高度</th><th>速率</th><th>加速度</th><th>週期</th></tr></thead><tbody>${row('低軌道', r)}${row('同步衛星', geo)}</tbody></table>`);
        };
        slider(controls, { label: '低軌道高度', min: 300, max: 20000, value: 420, log: true, format: (v) => `${v} km`, onInput: draw });
        draw(420);
        o.playButton(controls);
        return () => o.destroy();
      },
    },
  ],
  keyPoints: [
    '克卜勒：橢圓軌道（太陽在焦點）、等面積（近日點快）、T² ∝ a³（同一中心天體）。',
    '萬有引力 F = GMm/r²：距離加倍，力變 1/4；兩物體受力大小相等、方向相反。',
    '表面重力 g = GM/R²：比兩星球時用「質量比 ÷ 半徑比²」。',
    '圓軌道：越低越快、加速度越大、週期越短；E = −K = U/2（都含衛星質量）。',
    '牛頓用萬有引力＋運動定律解釋了克卜勒定律：天上和地上遵守同一套規律。',
  ],
  exam: {
    tests: [
      '由兩星球的質量比、半徑比，算表面重力（或重量）的倍數。',
      '比較兩顆衛星（太空站 vs 同步衛星）的軌道半徑、速率、加速度、週期、能量。',
      '克卜勒定律的內容與應用：近日點、遠日點的速率；週期與軌道大小的關係。',
      '恆星被行星拉著繞共同質心轉 → 視線速度週期性改變 → 都卜勒頻率高低變化（和 P3-2 一起考）。',
    ],
    traps: [
      '半徑比忘了平方：g ∝ M/R²。',
      '以為高軌道跑比較快：<b>越低越快</b>。',
      '比較衛星的能量時忘了質量：題目說「任何質量」時，能量、位能無法確定大小，速率和加速度才可以（和質量無關）。',
      '克卜勒第三定律只對「同一個中心天體」成立：繞地球的衛星不能和繞太陽的行星比。',
      '太空人漂浮不是因為沒有重力：太空站高度只有幾百公里，重力仍約地面的 9 成，是一起在「自由落下」。',
    ],
    past: [
      ['111-3', '由地球與火星的半徑比 1.86、質量比 9.3，算同一物體在火星表面受的重力倍數'],
      ['114-19', '國際太空站（90 分鐘一圈）與同步衛星比較：半徑、力學能、位能、速率、加速度哪些一定較大'],
      ['115-13', '恆星與行星繞共同中心轉動：地面測得恆星光譜線頻率隨時間的變化'],
    ],
    scope: '課綱 PEb-Vc-3（克卜勒三大定律的背景與內容）、PKb-Vc-1（萬有引力＋運動定律解釋克卜勒定律）、PKb-Vc-2（重力場中的運動，定性）。',
  },
  quiz: [
    { type: 'choice', q: '行星沿橢圓軌道繞太陽運行，在哪一個位置速率最大？', options: ['近日點', '遠日點', '各處速率相同', '軌道短軸的端點'], answer: 0, explain: '等面積定律：靠近太陽時半徑短，要在相同時間掃過相同面積，就得跑比較快。' },
    { type: 'choice', q: '兩物體間的距離變為原來的 3 倍，萬有引力變為原來的幾倍？', options: ['1/3', '1/9', '3', '9'], answer: 1, explain: 'F ∝ 1/r²：(1/3)² = 1/9。' },
    { type: 'number', q: '某星球的質量為地球的 1/2、半徑也為地球的 1/2，其表面重力加速度為地球的幾倍？', answer: gRatio(0.5, 0.5), unit: '倍', explain: 'g 比 = 0.5 ÷ 0.5² = 0.5 ÷ 0.25 = 2 倍。' },
  ],
  practice: {
    items: [
      {
        type: 'number', q: '某系外行星的半徑為地球的 2 倍、質量為地球的 8 倍。同一物體在該行星表面所受的重力為在地球表面的幾倍？',
        answer: gRatio(8, 2), unit: '倍',
        explain: 'g ∝ M/R² → 8 ÷ 2² = 2 倍。',
      },
      {
        type: 'single', q: '依據克卜勒第二定律，行星沿橢圓軌道繞太陽運行時，下列敘述何者正確？',
        options: ['在近日點的速率較小', '在近日點與遠日點的速率相同', '在近日點的速率較大', '速率只和行星質量有關', '在遠日點受太陽的引力較大'],
        answer: 2,
        explain: '相同時間掃過相同面積，近日點離太陽近，必須跑得快。遠日點距離大，引力較小（E 錯）。',
      },
      {
        type: 'group', title: '低軌衛星與同步衛星',
        stem: `<p>甲、乙兩顆質量相同的人造衛星都繞地球作圓周運動。甲的週期約 ${SAT.Ta} 分鐘，乙是同步衛星，週期約 1 天（${SAT.Tb} 分鐘）。已知沿圓形軌道運行的物體，動能 K 與重力位能 U 的關係為 2K = −U。</p>`,
        items: [
          {
            type: 'multi', q: '比較甲與乙，下列哪些正確？',
            options: ['甲的軌道半徑較小', '甲的速率較小', '甲的加速度量值較大', '甲的力學能較大', '甲的重力位能較小'],
            answer: [0, 2, 4],
            explain: '週期短 → 軌道小（A）；越低越快（B 錯）；a = GM/r² 較大（C）；E = U/2 = −GMm/2r，r 小 → 更負 → 較小（D 錯）；U = −GMm/r 更負 → 較小（E）。注意題目說「質量相同」才能比能量。',
          },
          {
            type: 'number', q: '依克卜勒第三定律，乙的軌道半徑約為甲的幾倍？（取到小數點後一位）',
            answer: Math.pow(SAT.Tb / SAT.Ta, 2 / 3), unit: '倍',
            explain: 'r³ ∝ T² → r 比 = (1440/100)^(2/3) = 14.4^(2/3) ≈ 5.9 倍。',
          },
        ],
      },
      {
        type: 'single', q: '在國際太空站（離地約 400 km）中，太空人呈現「失重」而漂浮。下列何者是主要原因？',
        options: ['太空站離地球太遠，已不受地球引力', '太空人與太空站一起繞地球運動，兩者都只受重力而「一起落下」', '太空中沒有空氣', '太空站的引擎抵銷了地球引力', '地球自轉使太空站附近的重力消失'],
        answer: 1,
        explain: '400 km 高處的重力加速度仍約地面的 89%。太空人和太空站只受重力、加速度相同，所以彼此之間沒有支撐力，看起來像沒有重量。',
      },
      {
        type: 'multi', q: '關於萬有引力，下列哪些正確？',
        options: ['兩物體間的引力與距離的平方成反比', '地球吸引蘋果的力大於蘋果吸引地球的力', '月球繞地球運轉所需的向心力由萬有引力提供', '兩物體距離加倍，引力變為原來的 1/2', '萬有引力配合運動定律可以解釋克卜勒行星運動定律'],
        answer: [0, 2, 4],
        explain: '作用力與反作用力大小相等（B 錯）；距離加倍 → 1/4（D 錯）。',
      },
      {
        type: 'single', q: '行星甲繞太陽的軌道半長軸是行星乙的 4 倍，則甲的公轉週期是乙的幾倍？',
        options: ['2', '4', '8', '16', '64'],
        answer: 2,
        explain: 'T ∝ a^(3/2) → 4^(1.5) = 8 倍。',
      },
    ],
  },
};
