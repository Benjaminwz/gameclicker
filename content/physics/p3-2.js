// content/physics/p3-2.js：P3-2 都卜勒效應（課綱 PKa-Vc-2：定性介紹；連到地科 EEd-Vc-1 宇宙膨脹）
import { panel, slider, readout, liveText, table, button } from '../kit.js';
import { Doppler, Spectrum, dopplerTheory, playTone } from '../../ui/widgets/doppler.js';
import { dopplerSound, redshift, H_LINES, V_SOUND, C } from '../../sim/waves.js';

// 題組「星系的光譜」用的兩個視線速度（遠離為正，m/s）
export const GALAXY = { A: 6.0e6, B: -3.0e5 };

export default {
  id: 'P3-2',
  title: '都卜勒效應',
  minutes: 10,
  codes: ['PKa-Vc-2', 'EEd-Vc-1'],
  summary: '波源和觀察者互相靠近，收到的頻率變高；遠離則變低。光也一樣：遠離 → 紅移',
  bridge: {
    known: '生活經驗：救護車開過身邊時，警笛聲「由高變低」',
    added: '用波前的疏密「定性」解釋都卜勒效應，以及測速、醫學、氣象、天文（紅移與宇宙膨脹）上的應用',
  },
  steps: [
    {
      title: '波源一動，波前就擠到前面去',
      html: `
        <p>波源每隔一個週期發出一個波前（圓）。每個圓的<b>圓心是「發出那一刻」波源所在的位置</b>，之後以波速往外長大。</p>
        <p>波源往右跑：新的圓心一個比一個靠右，所以</p>
        <ul>
          <li><b>前方</b>的波前擠在一起 → 波長變短 → 每秒掃過前方觀察者的波前變多 → <b>頻率變高</b>。</li>
          <li><b>後方</b>的波前拉開 → 波長變長 → <b>頻率變低</b>。</li>
        </ul>
        <p>注意：波源本身發出的頻率沒變，波在空氣中的<b>速度也沒變</b>（由介質決定）。改變的是觀察者「收到」的頻率。</p>
        <p class="note">畫面上的頻率是程式真的「數」出來的：每次有波前掃過觀察者就記一次時間。</p>`,
      try: '把波源速度拉到 0.50 倍波速：前方量到約 2 倍的頻率、後方約 0.67 倍。拉到 1.0 以上（比波還快）看看會發生什麼（延伸：音爆）。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const d = new Doppler(visual, { beta: 0.5 });
        const out = readout(controls);
        const show = liveText(out);
        d.update = ((up) => (dt) => {
          up.call(d, dt);
          const th = dopplerTheory(d.beta);
          const rf = d.ratio(0), rb = d.ratio(1);
          show(`<p class="eq">前方：量到 ${rf ? rf.toFixed(2) : '…'} f　｜　理論 v/(v − vs) = ${th.front ? th.front.toFixed(2) : '—（波源比波快）'} f</p>` +
            `<p class="eq">後方：量到 ${rb ? rb.toFixed(2) : '…'} f　｜　理論 v/(v + vs) = ${th.back.toFixed(2)} f</p>`);
        })(d.update);
        slider(controls, { label: '波源速度', min: 0, max: 1.3, step: 0.05, value: 0.5, format: (v) => `${v.toFixed(2)} × 波速`, onInput: (v) => d.setBeta(v) });
        d.playButton(controls);
        return () => d.destroy();
      },
    },
    {
      title: '聽聽看：救護車開過去',
      html: `
        <p>救護車警笛發出固定的音，但你聽到的音調和它的<b>速度</b>、以及它是<b>靠近還是遠離</b>有關。</p>
        <p>拉滑桿設定車速（這裡用真實的聲速 ${V_SOUND} m/s 計算），按按鈕聽靠近和遠離時的音。動畫裡的波源速度也是真實比例。</p>
        <p>觀察者動、波源不動，也有都卜勒效應：你騎車衝向一個靜止的喇叭，每秒碰到的波前變多，聽起來一樣變高。</p>
        <p class="note">課綱寫「定性介紹」：學測考的是「變高還是變低」「前方還是後方波長較短」，不考代公式計算。旁邊的數字只是讓你看出變化有多大。</p>`,
      try: '設 90 km/h，依序聽「靠近」和「遠離」：音調差了大約一個全音以上。再把速度拉到 300 km/h（高鐵）比較。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const kmh0 = 90;
        const beta = (kmh) => kmh / 3.6 / V_SOUND;
        const d = new Doppler(visual, { beta: beta(kmh0), height: 260 });
        const out = readout(controls);
        const F0 = 700;
        let kmh = kmh0;
        const show = () => {
          const vs = kmh / 3.6;
          const fa = dopplerSound(F0, { vs }), fr = dopplerSound(F0, { vs: -vs });
          out.set(`<div class="meter"><span class="meter-label">警笛本身</span><span class="meter-value">${F0} Hz</span></div>` +
            `<div class="meter"><span class="meter-label">靠近時你聽到</span><span class="meter-value">${fa.toFixed(0)} Hz（高 ${(((fa / F0) - 1) * 100).toFixed(1)}%）</span></div>` +
            `<div class="meter"><span class="meter-label">遠離時你聽到</span><span class="meter-value">${fr.toFixed(0)} Hz（低 ${((1 - fr / F0) * 100).toFixed(1)}%）</span></div>`);
        };
        slider(controls, { label: '車速', min: 0, max: 300, step: 5, value: kmh0, format: (v) => `${v} km/h`, onInput: (v) => { kmh = v; d.setBeta(beta(v)); show(); } });
        show();
        const r = document.createElement('div'); r.className = 'ctl-row'; controls.append(r);
        button(r, '🔊 靠近時', () => playTone(dopplerSound(F0, { vs: kmh / 3.6 })));
        button(r, '🔊 遠離時', () => playTone(dopplerSound(F0, { vs: -kmh / 3.6 })));
        button(r, '🔊 開過去（靠近→遠離）', () => { playTone(dopplerSound(F0, { vs: kmh / 3.6 }), 0.8); playTone(dopplerSound(F0, { vs: -kmh / 3.6 }), 0.8, 0.85); });
        button(r, '🔊 原本的音', () => playTone(F0));
        return () => d.destroy();
      },
    },
    {
      title: '光也有都卜勒：紅移與藍移',
      html: `
        <p>光也是波。發光的天體<b>遠離</b>我們，收到的光波長變長，整組譜線往紅色那端移，叫<b>紅移</b>；<b>靠近</b>則往藍色那端移，叫<b>藍移</b>。</p>
        <p>每種原子會吸收特定波長的光，在光譜上留下固定的黑線（像條碼）。比對星光和實驗室裡的「條碼」移了多少，就知道天體沿著視線方向是靠近還是遠離。</p>
        <p>1920 年代，哈伯等人發現：<b>越遠的星系，紅移越大</b>——星系普遍在遠離我們，而且越遠越快，這是「宇宙正在膨脹」的重要證據（地科 EEd-Vc-1）。</p>
        <p>其他應用：警察的雷達測速、都卜勒超音波量血流速度、氣象雷達看雨滴往哪裡移動。</p>
        <p class="note">嚴格說，遙遠星系的紅移主要來自空間本身的膨脹，不完全是「星系在空間中跑」的都卜勒效應；但「紅移 → 遠離、越遠紅移越大 → 宇宙膨脹」這個推論在學測裡就是這樣用。</p>`,
      try: '把速度拉到 +30000 km/s（遠離）：四條氫譜線一起往右（紅）移。再拉到負的（靠近），往左（藍）移。紅移不是「變成紅色」，是「往長波長移」。',
      build(stage) {
        const { visual, controls } = panel(stage);
        const sp = new Spectrum(visual, { vr: 0 });
        const out = readout(controls);
        const show = (kms) => {
          const v = kms * 1e3;
          const l0 = H_LINES[0], l1 = redshift(l0 * 1e-9, v) * 1e9;
          out.set(`<p class="eq">紅色那條氫譜線：實驗室 ${l0.toFixed(1)} nm → 觀測 ${l1.toFixed(1)} nm（${l1 > l0 ? '紅移' : l1 < l0 ? '藍移' : '不動'}）</p>` +
            `<p class="eq">視線速度 ${kms > 0 ? '+' : ''}${kms.toLocaleString()} km/s ＝ ${(v / C * 100).toFixed(1)}% 光速（${kms > 0 ? '遠離' : kms < 0 ? '靠近' : '不動'}）</p>`);
        };
        slider(controls, { label: '視線速度', min: -30000, max: 60000, step: 1000, value: 0, format: (v) => `${v > 0 ? '+' : ''}${v} km/s`, onInput: (v) => { sp.setV(v * 1e3); show(v); } });
        show(0);
        return () => sp.destroy();
      },
    },
  ],
  keyPoints: [
    '波源與觀察者互相<b>靠近</b> → 收到的頻率變高（音調變高）；互相<b>遠離</b> → 變低。',
    '波源移動時：前方波前密、波長短；後方波前疏、波長長。波源發出的頻率、介質中的波速都沒變。',
    '光的都卜勒：遠離 → 波長變長（紅移）；靠近 → 藍移。',
    '遠方星系普遍紅移，越遠紅移越大 → 宇宙膨脹的證據（地科）。',
    '應用：雷達測速、都卜勒超音波（血流）、氣象雷達、天文測視線速度。',
  ],
  exam: {
    tests: [
      '判斷靠近或遠離時，接收到的頻率（音調）較高或較低；比較波源前後的波長。',
      '看波前圖（一圈圈偏一邊的圓）判斷波源往哪個方向移動。',
      '應用情境：救護車、測速、超音波血流、天文紅移（常和地科「宇宙膨脹」一起出題組）。',
    ],
    traps: [
      '都卜勒效應改變的是<b>接收到的</b>頻率；波源本身發出的頻率沒變。',
      '波源移動不會改變介質中的<b>波速</b>。',
      '音調高低看頻率，不是看音量；靠近時變大聲是距離造成的，是另一件事。',
      '紅移是「波長往長的方向移」，不是物體變紅；藍移也不是變藍。',
      '波前最密的那一側，就是波源前進的方向。',
    ],
    past: [
      ['115-13', '恆星繞共同中心轉動：靠近時頻率高於 f₀、遠離時低於 f₀，畫出 f–t 圖'],
      ['114-23', '太空船加速、等速、減速遠離地球：測得頻率一直低於 f₀'],
      ['112-32', '超音波都卜勒血流計：兩側接收器測得的反射波頻率比較'],
      ['111-50', '血流接近感測器：反射波的頻率、波長、週期與入射波比較'],
      ['111-54', '（非選）動脈、微血管、靜脈的血流速度不同 → 頻率變化量的大小關係'],
    ],
    scope: '課綱寫「定性介紹都卜勒效應及其應用」：學測不考代公式計算。動畫裡的數字只用來讓你看見變化的方向與大小。',
  },
  quiz: [
    { type: 'choice', q: '救護車鳴笛朝你開過來時，你聽到的音調和救護車上的人聽到的相比如何？', options: ['比較高', '比較低', '一樣'], answer: 0, explain: '靠近時每秒收到的波前變多，頻率變高。車上的人和波源沒有相對運動，聽到原本的音。' },
    { type: 'choice', q: '波源在靜止的空氣中向右等速移動，波源右方的波長和波源靜止時相比？', options: ['變長', '變短', '不變'], answer: 1, explain: '波前擠在波源前進的方向，右方波長變短。' },
    { type: 'choice', q: '天文學家發現某星系光譜中的譜線整體往長波長方向移動，表示該星系？', options: ['正在靠近我們', '正在遠離我們', '溫度比較高', '無法判斷'], answer: 1, explain: '往長波長移是紅移，表示沿視線方向遠離。' },
  ],
  practice: {
    items: [
      {
        type: 'single', q: '小明站在月台上，一列火車鳴笛駛近、通過、再駛離。小明聽到的音調如何變化？',
        options: ['一直升高', '駛近時高於原音、駛離時低於原音', '駛近時低於原音、駛離時高於原音', '一直和原音相同', '只有音量變化，音調不變'],
        answer: 1, explain: '靠近時頻率高於原頻率，遠離時低於原頻率；所以通過的瞬間音調「由高變低」。',
      },
      {
        type: 'multi', q: '一個聲源在靜止的空氣中向東等速移動（速率小於聲速）。下列敘述哪些正確？',
        options: ['聲源東側的波長比西側短', '聲源西側的人聽到的頻率較高', '聲源東側與西側的聲速相同', '聲源發出的頻率變高了', '聲源西側的波長比較短'],
        answer: [0, 2], explain: '波前擠在前進方向（東），東側波長短（A）、頻率高；西側相反（B、E 錯）。聲速由空氣決定，兩側相同（C）。聲源發出的頻率沒變，變的是接收到的（D 錯）。',
      },
      {
        type: 'single', q: '下列哪一項「不是」都卜勒效應的應用？',
        options: ['警察以雷達測速槍測量車速', '以超音波檢查血管中的血流速度', '氣象雷達偵測雨滴的移動', '光纖利用光在纖維內不斷反射來傳遞訊號', '測量遙遠星系遠離的速度'],
        answer: 3, explain: '光纖靠的是光在纖維內的全反射，和都卜勒效應無關；其他都是利用反射波或光的頻率（波長）偏移來推算速度。',
      },
      {
        type: 'group', title: '星系的光譜',
        stem: `<p>氫原子會吸收特定波長的光。下表是實驗室中量到的氫譜線，以及天文學家觀測甲、乙兩個星系所得的同一組譜線（單位：nm）。</p>`,
        figure(box) {
          const rows = [['', '譜線一', '譜線二', '譜線三']];
          rows.push(['實驗室', ...H_LINES.slice(0, 3).map((l) => l.toFixed(1))]);
          rows.push(['星系甲', ...H_LINES.slice(0, 3).map((l) => (redshift(l * 1e-9, GALAXY.A) * 1e9).toFixed(1))]);
          rows.push(['星系乙', ...H_LINES.slice(0, 3).map((l) => (redshift(l * 1e-9, GALAXY.B) * 1e9).toFixed(1))]);
          box.innerHTML = table(rows);
        },
        items: [
          { type: 'single', q: '星系甲相對於地球的運動，最可能是下列何者？', options: ['沿視線方向靠近', '沿視線方向遠離', '相對靜止', '溫度比太陽高', '資料不足，無法判斷'], answer: 1, explain: '甲的每條譜線都比實驗室的長：紅移 → 遠離。' },
          {
            type: 'multi', q: '根據上表，下列敘述哪些正確？',
            options: ['星系乙的譜線往短波長偏移，屬於藍移', '星系甲收到的光，頻率比實驗室的高', '甲沿視線方向的速率比乙大', '譜線偏移是因為甲星系的溫度較低', '紅移表示星系的顏色看起來比較紅'],
            answer: [0, 2], explain: '乙的譜線變短 → 藍移、靠近（A）。甲波長變長 → 頻率變低（B 錯）。甲偏移約 2%、乙約 0.1%，甲的速率大（C）。偏移是運動造成的，不是溫度（D 錯）；紅移指波長變長，不是顏色變紅（E 錯）。',
          },
          {
            type: 'written', q: '哈伯等人發現「離我們越遠的星系，紅移越大」。這個觀測結果支持什麼樣的宇宙模型？請說明理由。',
            ref: '紅移表示星系沿視線方向遠離我們；而且越遠的星系遠離得越快，表示星系之間的距離普遍在變大，也就是宇宙正在膨脹。',
            rubric: ['由紅移推論星系正在遠離', '由「越遠紅移越大（遠離越快）」推論宇宙正在膨脹'],
          },
        ],
      },
      {
        type: 'single', q: '測速雷達發出的電磁波，被一輛「迎面開來」的汽車反射回來。雷達收到的反射波頻率和發射時相比如何？',
        options: ['較高', '較低', '相同', '要看汽車的顏色', '無法判斷'],
        answer: 0, explain: '汽車朝雷達靠近，收到的波頻率變高，反射回來時汽車又像一個靠近的波源，所以雷達收到的頻率較高；頻率差越大，車速越快。',
      },
    ],
  },
};
