// content/labroom/data.js：實驗室的藥品、反應規則、檢驗、焰色與任務。
//
// 為什麼集中在一個檔：實驗室的畫面（ui/labroom.js）只負責「照規則演出」，所有化學事實都在這裡，
// 測試（tests/labroom.test.js）會檢查每一條方程式的原子守恆、每個任務都對得到反應。
//
// 量的約定：每按一次藥品 = 倒入「一份」= 10 mL、0.1 M（固體則是一小匙）。pH 用這個約定估算。

import { parseFormula } from '../../sim/chem.js';

/** 藥品。ion：焰色反應看的金屬離子；kind：acid 強酸、weak 弱酸、base 強鹼、wbase 弱鹼；pH：單獨存在時的近似 pH。 */
export const REAGENTS = {
  HCl: { name: '稀鹽酸', formula: 'HCl', shelf: 'acidbase', color: null, kind: 'acid' },
  NaOH: { name: '氫氧化鈉溶液', formula: 'NaOH', shelf: 'acidbase', color: null, kind: 'base', ion: 'Na' },
  vinegar: { name: '白醋', formula: 'CH₃COOH', shelf: 'acidbase', color: null, kind: 'weak', pH: 2.9 },
  NaHCO3: { name: '小蘇打水', formula: 'NaHCO₃', shelf: 'acidbase', color: null, kind: 'wbase', pH: 8.3, ion: 'Na' },
  water: { name: '水', formula: 'H₂O', shelf: 'acidbase', color: null },
  pp: { name: '酚酞', formula: '指示劑', shelf: 'indicator', indicator: 'pp' },
  btb: { name: '溴瑞香草酚藍', formula: '指示劑', shelf: 'indicator', indicator: 'btb' },
  Zn: { name: '鋅粒', formula: 'Zn', shelf: 'metal', solid: true, metal: [150, 155, 165] },
  Mg: { name: '鎂帶', formula: 'Mg', shelf: 'metal', solid: true, metal: [200, 200, 205] },
  Fe: { name: '鐵釘', formula: 'Fe', shelf: 'metal', solid: true, metal: [110, 110, 115] },
  Cu: { name: '銅線', formula: 'Cu', shelf: 'metal', solid: true, metal: [190, 110, 60], ion: 'Cu' },
  CuSO4: { name: '硫酸銅溶液', formula: 'CuSO₄', shelf: 'salt', color: [70, 140, 230], pH: 4, ion: 'Cu' },
  ZnSO4: { name: '硫酸鋅溶液', formula: 'ZnSO₄', shelf: 'salt', color: null, pH: 5.5 },
  AgNO3: { name: '硝酸銀溶液', formula: 'AgNO₃', shelf: 'salt', color: null },
  NaCl: { name: '食鹽水', formula: 'NaCl', shelf: 'salt', color: null, ion: 'Na' },
  BaCl2: { name: '氯化鋇溶液', formula: 'BaCl₂', shelf: 'salt', color: null, ion: 'Ba' },
  Na2SO4: { name: '硫酸鈉溶液', formula: 'Na₂SO₄', shelf: 'salt', color: null, ion: 'Na' },
  PbNO32: { name: '硝酸鉛溶液', formula: 'Pb(NO₃)₂', shelf: 'salt', color: null },
  KI: { name: '碘化鉀溶液', formula: 'KI', shelf: 'salt', color: null, ion: 'K' },
  FeCl3: { name: '氯化鐵溶液', formula: 'FeCl₃', shelf: 'salt', color: [215, 160, 40], pH: 2.5 },
  CaCl2: { name: '氯化鈣溶液', formula: 'CaCl₂', shelf: 'salt', color: null, ion: 'Ca' },
  CaCO3: { name: '大理石', formula: 'CaCO₃', shelf: 'gas', solid: true, metal: [235, 232, 225], ion: 'Ca' },
  H2O2: { name: '雙氧水', formula: 'H₂O₂', shelf: 'gas', color: null },
  MnO2: { name: '二氧化錳', formula: 'MnO₂', shelf: 'gas', solid: true, metal: [45, 40, 40] },
  NH4NO3: { name: '硝酸銨固體', formula: 'NH₄NO₃', shelf: 'gas', solid: true, metal: [245, 245, 245], pH: 5 },
  Na: { name: '鈉塊', formula: 'Na', shelf: 'metal', solid: true, metal: [215, 215, 205], kind: 'base', ion: 'Na' },
  CaO: { name: '生石灰', formula: 'CaO', shelf: 'acidbase', solid: true, metal: [240, 238, 230], kind: 'base', ion: 'Ca' },
  SO2: { name: '二氧化硫（瓶裝）', formula: 'SO₂', shelf: 'gas', color: null, pH: 2.5 },
  NH4Cl: { name: '氯化銨固體', formula: 'NH₄Cl', shelf: 'gas', solid: true, metal: [245, 245, 245], pH: 5 },
  KSCN: { name: '硫氰化鉀溶液', formula: 'KSCN', shelf: 'salt', color: null, ion: 'K' },
  Na2CO3: { name: '碳酸鈉溶液', formula: 'Na₂CO₃', shelf: 'salt', color: null, pH: 11, ion: 'Na' },
  soap: { name: '肥皂水', formula: '界面活性劑', shelf: 'salt', color: [245, 245, 240], pH: 9.5 },
  saliva: { name: '唾液（稀釋）', formula: '含澱粉酶', shelf: 'bio', color: null },
  starch: { name: '澱粉液', formula: '澱粉', shelf: 'bio', color: [240, 240, 235] },
  glucose: { name: '葡萄糖液', formula: 'C₆H₁₂O₆', shelf: 'bio', color: null },
  egg: { name: '蛋白液', formula: '蛋白質', shelf: 'bio', color: [245, 240, 215] },
  iodine: { name: '碘液', formula: '指示劑', shelf: 'bio', color: [190, 120, 40] },
  benedict: { name: '本氏液', formula: '檢驗試劑', shelf: 'bio', color: [80, 140, 230] },
  biuret: { name: '雙縮脲試劑', formula: '檢驗試劑', shelf: 'bio', color: [120, 170, 235] },
};

export const SHELVES = [
  ['acidbase', '酸、鹼與水'], ['indicator', '指示劑'], ['metal', '金屬'], ['salt', '鹽類溶液'], ['gas', '製造氣體'], ['bio', '生物檢驗'],
];

/**
 * 反應規則。needs：燒杯裡同時有這些藥品就會發生（heat：要加熱）。
 * eq：[[係數, 化學式], ...] 左邊 → 右邊（測試會檢查原子守恆；none 表示不反應，physical 表示物理變化）。
 * fx：動畫效果 —— gas（H2、O2、CO2）、precip（沉澱顏色）、deposit（金屬表面析出的顏色）、
 *     tint（溶液最後的顏色）、dT（溫度變化 ℃）、consume（被反應掉的藥品，顏色隨之消失）、fast（反應劇烈）。
 * card：圖鑑卡的內容。
 */
export const RULES = [
  { id: 'neutral', name: '酸鹼中和', needs: ['HCl', 'NaOH'], eq: [[[1, 'HCl'], [1, 'NaOH']], [[1, 'NaCl'], [1, 'H2O']]], fx: { dT: 6 },
    card: { what: '溫度上升，溶液變成食鹽水。', why: 'H⁺ + OH⁻ → H₂O，中和反應會<b>放熱</b>。加了指示劑就看得到 pH 的變化：兩份剛好一樣多時 pH = 7。', exam: '中和後加指示劑的顏色、強酸強鹼等量混合的 pH（112-19）。' } },
  { id: 'zn-acid', name: '鋅和鹽酸', needs: ['Zn', 'HCl'], eq: [[[1, 'Zn'], [2, 'HCl']], [[1, 'ZnCl2'], [1, 'H2']]], fx: { gas: 'H2', shrink: 'Zn' },
    card: { what: '鋅粒表面冒出氣泡，鋅粒慢慢變小。', why: '鋅的活性比氫大，把 H⁺ 還原成 H₂：鋅被<b>氧化</b>（失去電子），H⁺ 被<b>還原</b>。', exam: '金屬活性、氧化還原、產生氫氣的檢驗（點火有爆鳴聲）。' } },
  { id: 'mg-acid', name: '鎂和鹽酸', needs: ['Mg', 'HCl'], eq: [[[1, 'Mg'], [2, 'HCl']], [[1, 'MgCl2'], [1, 'H2']]], fx: { gas: 'H2', fast: true, dT: 15, shrink: 'Mg' },
    card: { what: '鎂帶劇烈冒泡、很快變小，燒杯變熱。', why: '鎂的活性比鋅大，反應更快、放熱更多。同樣是金屬＋酸 → 鹽＋氫氣。', exam: '比較金屬活性：同濃度酸中冒泡快慢。' } },
  { id: 'fe-acid', name: '鐵和鹽酸', needs: ['Fe', 'HCl'], eq: [[[1, 'Fe'], [2, 'HCl']], [[1, 'FeCl2'], [1, 'H2']]], fx: { gas: 'H2', slow: true, tint: [200, 225, 190] },
    card: { what: '鐵釘慢慢冒出小氣泡，溶液帶一點淡綠色。', why: '鐵的活性比氫大但比鋅小，所以比較慢。產物是亞鐵離子 Fe²⁺（淡綠色）。', exam: '金屬活性順序：Mg > Zn > Fe > H > Cu > Ag。' } },
  { id: 'cu-acid', name: '銅和鹽酸（不反應）', needs: ['Cu', 'HCl'], eq: 'none', fx: {},
    card: { what: '什麼事都沒發生。', why: '銅的活性比氫<b>小</b>，不能把 H⁺ 還原成 H₂，所以銅不溶於稀鹽酸。「沒有反應」也是一種結果。', exam: '活性比氫小的金屬（Cu、Ag、Au）不和稀鹽酸產生氫氣。' } },
  { id: 'zn-cu', name: '鋅放進硫酸銅', needs: ['Zn', 'CuSO4'], eq: [[[1, 'Zn'], [1, 'CuSO4']], [[1, 'ZnSO4'], [1, 'Cu']]], fx: { deposit: [180, 90, 50], consume: 'CuSO4' },
    card: { what: '鋅粒表面長出紅褐色的銅，藍色慢慢變淡。', why: '鋅比銅活潑：Zn 失去電子（被氧化）變 Zn²⁺，Cu²⁺ 得到電子（被還原）變成銅析出。藍色來自 Cu²⁺，被用掉就褪色。', exam: '氧化還原：誰失去電子、誰是氧化劑；溶液顏色變化（115-27 也考了「哪個元素被還原」）。' } },
  { id: 'fe-cu', name: '鐵釘放進硫酸銅', needs: ['Fe', 'CuSO4'], eq: [[[1, 'Fe'], [1, 'CuSO4']], [[1, 'FeSO4'], [1, 'Cu']]], fx: { deposit: [180, 90, 50], consume: 'CuSO4', tint: [200, 225, 190] },
    card: { what: '鐵釘表面鍍上一層銅色，溶液由藍轉成淡綠。', why: '鐵比銅活潑，把 Cu²⁺ 還原成銅；鐵變成 Fe²⁺（淡綠色）。古代「濕法煉銅」就是這個反應。', exam: '置換反應與活性順序。' } },
  { id: 'cu-ag', name: '銅線放進硝酸銀（銀樹）', needs: ['Cu', 'AgNO3'], eq: [[[1, 'Cu'], [2, 'AgNO3']], [[1, 'Cu(NO3)2'], [2, 'Ag']]], fx: { deposit: [225, 228, 235], tint: [120, 170, 235], tree: true },
    card: { what: '銅線上長出亮晶晶的銀色結晶（銀樹），溶液慢慢變藍。', why: '銅比銀活潑：Cu 失去電子變 Cu²⁺（藍色），Ag⁺ 得到電子變成銀。注意係數：1 個銅換 2 個銀。', exam: '銅也可以當還原劑；係數與電子數的關係。' } },
  { id: 'cu-zn', name: '銅線放進硫酸鋅（不反應）', needs: ['Cu', 'ZnSO4'], eq: 'none', fx: {},
    card: { what: '什麼事都沒發生。', why: '銅的活性比鋅小，不能把 Zn²⁺ 還原。置換反應只會「活潑的換掉不活潑的」。', exam: '用「有沒有反應」排出金屬活性順序。' } },
  { id: 'agcl', name: '硝酸銀＋食鹽水', needs: ['AgNO3', 'NaCl'], eq: [[[1, 'AgNO3'], [1, 'NaCl']], [[1, 'AgCl'], [1, 'NaNO3']]], fx: { precip: [245, 245, 245] },
    card: { what: '立刻出現白色沉澱。', why: 'Ag⁺ + Cl⁻ → AgCl（難溶於水）。Na⁺、NO₃⁻ 留在溶液裡沒有參與，叫旁觀離子。', exam: '沉澱反應、淨離子方程式；用硝酸銀檢驗 Cl⁻。' } },
  { id: 'agcl2', name: '硝酸銀＋鹽酸', needs: ['AgNO3', 'HCl'], eq: [[[1, 'AgNO3'], [1, 'HCl']], [[1, 'AgCl'], [1, 'HNO3']]], fx: { precip: [245, 245, 245] },
    card: { what: '也出現白色沉澱。', why: '鹽酸裡也有 Cl⁻，和食鹽水一樣生成 AgCl。沉澱看的是<b>離子</b>，不是看是哪一瓶。', exam: '淨離子方程式：Ag⁺ + Cl⁻ → AgCl。' } },
  { id: 'baso4', name: '氯化鋇＋硫酸鈉', needs: ['BaCl2', 'Na2SO4'], eq: [[[1, 'BaCl2'], [1, 'Na2SO4']], [[1, 'BaSO4'], [2, 'NaCl']]], fx: { precip: [250, 250, 250] },
    card: { what: '出現白色沉澱。', why: 'Ba²⁺ + SO₄²⁻ → BaSO₄，非常難溶。醫院做腸胃攝影喝的「鋇劑」就是硫酸鋇：因為難溶，不會被吸收。', exam: '用 Ba²⁺ 檢驗 SO₄²⁻；硬水軟化、沉澱分離的觀念。' } },
  { id: 'pbi2', name: '硝酸鉛＋碘化鉀（黃金雨）', needs: ['PbNO32', 'KI'], eq: [[[1, 'Pb(NO3)2'], [2, 'KI']], [[1, 'PbI2'], [2, 'KNO3']]], fx: { precip: [250, 210, 40], sparkle: true },
    card: { what: '出現鮮黃色沉澱，像金粉一樣飄落。', why: 'Pb²⁺ + 2I⁻ → PbI₂（黃色、難溶）。真實實驗中鉛化合物有毒，只在老師指導下做。', exam: '沉澱的顏色、係數（1 個 Pb²⁺ 配 2 個 I⁻）。' } },
  { id: 'cuoh2', name: '硫酸銅＋氫氧化鈉', needs: ['CuSO4', 'NaOH'], eq: [[[1, 'CuSO4'], [2, 'NaOH']], [[1, 'Cu(OH)2'], [1, 'Na2SO4']]], fx: { precip: [90, 150, 225], consume: 'CuSO4' },
    card: { what: '出現藍色、像棉絮的沉澱。', why: 'Cu²⁺ + 2OH⁻ → Cu(OH)₂，藍色難溶。', exam: '金屬離子和 OH⁻ 生成不同顏色的沉澱。' } },
  { id: 'feoh3', name: '氯化鐵＋氫氧化鈉', needs: ['FeCl3', 'NaOH'], eq: [[[1, 'FeCl3'], [3, 'NaOH']], [[1, 'Fe(OH)3'], [3, 'NaCl']]], fx: { precip: [170, 85, 35], consume: 'FeCl3' },
    card: { what: '出現紅褐色沉澱。', why: 'Fe³⁺ + 3OH⁻ → Fe(OH)₃，紅褐色。和 Fe²⁺ 的淡綠色不一樣：顏色可以分辨鐵的兩種離子。', exam: '沉澱顏色辨認離子。' } },
  { id: 'caco3-acid', name: '大理石＋鹽酸', needs: ['CaCO3', 'HCl'], eq: [[[1, 'CaCO3'], [2, 'HCl']], [[1, 'CaCl2'], [1, 'H2O'], [1, 'CO2']]], fx: { gas: 'CO2', shrink: 'CaCO3' },
    card: { what: '大理石冒出大量氣泡，慢慢溶掉。', why: '碳酸鹽遇酸放出 CO₂。酸雨侵蝕大理石雕像也是這個反應。', exam: '酸雨的影響；CO₂ 的檢驗（澄清石灰水變混濁）。' } },
  { id: 'soda-acid', name: '小蘇打＋鹽酸', needs: ['NaHCO3', 'HCl'], eq: [[[1, 'NaHCO3'], [1, 'HCl']], [[1, 'NaCl'], [1, 'H2O'], [1, 'CO2']]], fx: { gas: 'CO2', fast: true },
    card: { what: '劇烈冒泡。', why: 'HCO₃⁻ + H⁺ → H₂O + CO₂。胃藥裡的小蘇打就是這樣中和胃酸（所以吃了會打嗝）。', exam: '小蘇打水是弱鹼性（115-19 選項）；碳酸鹽、碳酸氫鹽與酸。' } },
  { id: 'soda-vinegar', name: '小蘇打＋白醋', needs: ['NaHCO3', 'vinegar'], eq: [[[1, 'NaHCO3'], [1, 'CH3COOH']], [[1, 'CH3COONa'], [1, 'H2O'], [1, 'CO2']]], fx: { gas: 'CO2', fast: true },
    card: { what: '冒出大量泡泡（火山實驗）。', why: '醋酸雖然是弱酸，還是能和碳酸氫根反應放出 CO₂。', exam: '弱酸也能和碳酸氫鹽反應。' } },
  { id: 'h2o2', name: '雙氧水＋二氧化錳', needs: ['H2O2', 'MnO2'], eq: [[[2, 'H2O2']], [[2, 'H2O'], [1, 'O2']]], fx: { gas: 'O2', fast: true },
    card: { what: '劇烈冒泡，二氧化錳本身沒有變少。', why: 'MnO₂ 是催化劑：加快分解，自己不被消耗，也不會增加氧氣的總量。產物只有水和氧氣，溶液接近中性。', exam: '112-27（產生具助燃性的氣體）、115-19（分解後的溶液不會使藍色石蕊試紙變紅）。' } },
  { id: 'cold-pack', name: '硝酸銨溶於水（冰敷袋）', needs: ['NH4NO3', 'water'], eq: 'physical', fx: { dT: -9 },
    card: { what: '燒杯摸起來變冰。', why: '硝酸銨溶解時<b>吸熱</b>，溫度下降。瞬間冷敷袋就是這個原理。溶解是物理變化，但一樣有能量變化。', exam: '吸熱與放熱：溶解、中和、燃燒的能量方向。' } },
  { id: 'starch-iodine', name: '澱粉＋碘液', needs: ['starch', 'iodine'], eq: 'none-test', fx: { tint: [30, 30, 90] },
    card: { what: '變成藍黑色。', why: '碘液遇到澱粉呈藍黑色，用來檢驗澱粉（例如光合作用後的葉片）。', exam: '光合作用實驗：葉片去色後滴碘液。' } },
  { id: 'benedict', name: '葡萄糖＋本氏液＋加熱', needs: ['glucose', 'benedict'], heat: true, eq: 'none-test', fx: { precip: [190, 70, 40], tint: [210, 120, 60] },
    card: { what: '加熱後由藍色變成磚紅色沉澱。', why: '葡萄糖是<b>還原醣</b>，加熱時把本氏液裡的 Cu²⁺ 還原成磚紅色的 Cu₂O。一定要加熱。', exam: '還原醣的檢驗、氧化還原的應用。' } },
  { id: 'starch-benedict', name: '澱粉＋本氏液＋加熱（不變）', needs: ['starch', 'benedict'], heat: true, unless: ['glucose'], eq: 'none-test', fx: {},
    card: { what: '加熱後還是藍色。', why: '澱粉不是還原醣，本氏液不變色。要先把澱粉水解成葡萄糖（例如唾液澱粉酶），才會有反應。', exam: '對照組的意義：用「不變色」排除其他可能。' } },
  { id: 'biuret', name: '蛋白質＋雙縮脲試劑', needs: ['egg', 'biuret'], eq: 'none-test', fx: { tint: [140, 70, 170] },
    card: { what: '變成紫色。', why: '雙縮脲試劑遇到含有多個肽鍵的蛋白質呈紫色，用來檢驗蛋白質。', exam: '食物成分檢驗：澱粉（碘液）、還原醣（本氏液）、蛋白質（雙縮脲）。' } },
  { id: 'na-water', name: '鈉丟進水裡', needs: ['Na', 'water'], eq: [[[2, 'Na'], [2, 'H2O']], [[2, 'NaOH'], [1, 'H2']]], fx: { gas: 'H2', fast: true, dT: 20, shrink: 'Na' },
    card: { what: '鈉塊在水面亂竄、冒氣泡、越變越小。加了酚酞的話，水變成紅色。', why: '鈉非常活潑，直接和水反應生成氫氧化鈉（強鹼）和氫氣，並放出大量熱。', exam: '115-19：金屬鈉丟入水中得到的溶液是鹼性，不會使藍色石蕊試紙變紅。' } },
  { id: 'cao-water', name: '生石灰加水', needs: ['CaO', 'water'], eq: [[[1, 'CaO'], [1, 'H2O']], [[1, 'Ca(OH)2']]], fx: { dT: 18 },
    card: { what: '燒杯變得很燙，溶液呈鹼性。', why: 'CaO + H₂O → Ca(OH)₂，強烈放熱（自熱便當、乾燥劑包裝上「勿食、遇水發熱」就是這個）。Ca(OH)₂ 的澄清水溶液就是石灰水。', exam: '115-19：氧化鈣溶於水是鹼性。' } },
  { id: 'so2-water', name: '二氧化硫溶於水（酸雨）', needs: ['SO2', 'water'], eq: [[[1, 'SO2'], [1, 'H2O']], [[1, 'H2SO3']]], fx: {},
    card: { what: '溶液變酸（加溴瑞香草酚藍會變黃）。', why: 'SO₂ 溶於水生成亞硫酸；在空氣中還會再被氧化成硫酸。燃煤、火山排放的 SO₂ 是酸雨的主要來源之一。', exam: '115-19：二氧化硫在空氣中與雨水作用的溶液會使藍色石蕊試紙變紅；酸雨的成因。' } },
  { id: 'nh3', name: '氯化銨＋氫氧化鈉＋加熱', needs: ['NH4Cl', 'NaOH'], heat: true, eq: [[[1, 'NH4Cl'], [1, 'NaOH']], [[1, 'NaCl'], [1, 'H2O'], [1, 'NH3']]], fx: { gas: 'NH3' },
    card: { what: '加熱後放出有刺鼻臭味的氣體。', why: '銨鹽遇強鹼加熱放出氨氣 NH₃。氨極易溶於水、比空氣輕，水溶液呈鹼性。', exam: '氣體的性質與收集法（向下排氣）；用濕潤的紅色石蕊試紙檢驗。' } },
  { id: 'fe-scn', name: '氯化鐵＋硫氰化鉀', needs: ['FeCl3', 'KSCN'], eq: [[[1, 'FeCl3'], [3, 'KSCN']], [[1, 'Fe(SCN)3'], [3, 'KCl']]], fx: { tint: [150, 10, 20] },
    card: { what: '溶液立刻變成血紅色。', why: 'Fe³⁺ 和 SCN⁻ 結合成血紅色的錯合物（課本常簡寫成 Fe(SCN)₃）。用來檢驗 Fe³⁺，非常靈敏。', exam: '用顏色檢驗離子；Fe²⁺ 和 Fe³⁺ 的區別。' } },
  { id: 'agi', name: '硝酸銀＋碘化鉀', needs: ['AgNO3', 'KI'], eq: [[[1, 'AgNO3'], [1, 'KI']], [[1, 'AgI'], [1, 'KNO3']]], fx: { precip: [245, 230, 150] },
    card: { what: '出現淡黃色沉澱。', why: 'Ag⁺ + I⁻ → AgI。AgCl 白色、AgBr 淡黃、AgI 黃色：同族的鹵素離子沉澱顏色不同。', exam: '沉澱顏色辨認鹵素離子；同族元素的規律。' } },
  { id: 'hardwater', name: '碳酸鈉軟化硬水', needs: ['Na2CO3', 'CaCl2'], eq: [[[1, 'Na2CO3'], [1, 'CaCl2']], [[1, 'CaCO3'], [2, 'NaCl']]], fx: { precip: [250, 250, 250] },
    card: { what: '出現白色沉澱，水中的 Ca²⁺ 被沉澱掉了。', why: '硬水含較多 Ca²⁺、Mg²⁺。加入碳酸鈉，Ca²⁺ + CO₃²⁻ → CaCO₃，鈣離子就被移除：這是硬水軟化。', exam: '課綱 CCa-Vc-1 硬水軟化；115-26 用沉澱移除鈣、鎂離子的設計。' } },
  { id: 'soap-hard', name: '肥皂遇到硬水', needs: ['soap', 'CaCl2'], unless: ['Na2CO3'], eq: 'none-test', fx: { precip: [235, 232, 215] },
    card: { what: '肥皂水變混濁、出現浮渣，搖一搖也很少泡沫。', why: '肥皂的陰離子和 Ca²⁺ 結合成難溶的鈣鹽（浮渣），肥皂就失去清潔力。所以先軟化硬水，或改用合成清潔劑。', exam: '界面活性劑的性質與應用（CJf-Vc-2、3）。' } },
  { id: 'cu-heat', name: '加熱銅線（空氣中）', needs: ['Cu'], heat: true, dry: true, eq: [[[2, 'Cu'], [1, 'O2']], [[2, 'CuO']]], fx: { deposit: [30, 25, 25] },
    card: { what: '紅色的銅線表面變黑。', why: '銅在空氣中加熱和氧化合，生成黑色的氧化銅。燒杯裡沒有液體時才看得到。', exam: '氧化：與氧化合（傳統定義）也是失去電子。' } },
  { id: 'amylase', name: '唾液分解澱粉', needs: ['starch', 'saliva'], eq: 'none-test', fx: { provides: 'glucose' },
    card: { what: '看起來沒有變化，但加碘液不再那麼藍、加本氏液加熱會出現磚紅色。', why: '唾液裡的<b>澱粉酶</b>把澱粉分解成麥芽糖等還原醣（這裡簡化成葡萄糖）。酵素是生物的催化劑。', exam: '111-18：酵素是生化反應的催化劑；設計對照組驗證酵素的作用。' } },
];

// ── 補上常見但前面沒寫到的反應：碳酸鹽遇酸、Fe³⁺ 的氧化還原與雙水解 ─────────────
// dex：圖鑑卡的 id。幾條規則可以共用同一張卡（例如碳酸鈉遇鹽酸、遇白醋都是「碳酸鹽遇酸」）。
RULES.push(
  { id: 'carb-acid', name: '碳酸鈉＋鹽酸', needs: ['Na2CO3', 'HCl'], eq: [[[1, 'Na2CO3'], [2, 'HCl']], [[2, 'NaCl'], [1, 'H2O'], [1, 'CO2']]], fx: { gas: 'CO2', fast: true, useAcid: 2e-3 },
    card: { what: '劇烈冒泡。', why: 'CO₃²⁻ + 2H⁺ → H₂O + CO₂。碳酸鹽和碳酸氫鹽遇酸都會放出 CO₂；一個碳酸根要用掉兩個 H⁺。弱酸（白醋）也可以，只是比較慢。', exam: '用「加酸冒泡、氣體使澄清石灰水混濁」檢驗碳酸根。' } },
  { id: 'carb-vinegar', dex: 'carb-acid', name: '碳酸鈉＋白醋', needs: ['Na2CO3', 'vinegar'], eq: [[[1, 'Na2CO3'], [2, 'CH3COOH']], [[2, 'CH3COONa'], [1, 'H2O'], [1, 'CO2']]], fx: { gas: 'CO2' } },
  { id: 'caco3-vinegar', dex: 'caco3-acid', name: '大理石＋白醋', needs: ['CaCO3', 'vinegar'], eq: [[[1, 'CaCO3'], [2, 'CH3COOH']], [[1, 'Ca(CH3COO)2'], [1, 'H2O'], [1, 'CO2']]], fx: { gas: 'CO2', slow: true, shrink: 'CaCO3' } },
  { id: 'fe-i', name: '氯化鐵＋碘化鉀', needs: ['FeCl3', 'KI'], eq: [[[2, 'FeCl3'], [2, 'KI']], [[2, 'FeCl2'], [2, 'KCl'], [1, 'I2']]], fx: { tint: [150, 80, 30], consume: 'FeCl3', provides: 'iodine' },
    card: { what: '溶液變成黃褐色；再加澱粉液會變成藍黑色。', why: 'Fe³⁺ 把 I⁻ 氧化成碘 I₂，自己被還原成 Fe²⁺。碘溶在水裡呈黃褐色，遇到澱粉變藍黑色，證明真的生成了碘。', exam: '氧化還原：Fe³⁺ 是氧化劑、I⁻ 是還原劑；用澱粉檢驗碘。' } },
  { id: 'fe-carb', name: '氯化鐵＋碳酸鈉', needs: ['FeCl3', 'Na2CO3'], eq: [[[2, 'FeCl3'], [3, 'Na2CO3'], [3, 'H2O']], [[2, 'Fe(OH)3'], [6, 'NaCl'], [3, 'CO2']]], fx: { precip: [170, 85, 35], gas: 'CO2', consume: 'FeCl3' },
    card: { what: '出現紅褐色沉澱，同時冒出氣泡。', why: 'Fe³⁺ 不會和 CO₃²⁻ 生成「碳酸鐵」：Fe³⁺ 讓水偏酸，碳酸根遇酸放出 CO₂，鐵則沉澱成紅褐色的 Fe(OH)₃（這叫雙水解，屬延伸內容）。', exam: '紅褐色沉澱判斷 Fe³⁺；不是任何陰陽離子都「直接配對」沉澱。' } },
  { id: 'fe-hco3', dex: 'fe-carb', name: '氯化鐵＋小蘇打', needs: ['FeCl3', 'NaHCO3'], eq: [[[1, 'FeCl3'], [3, 'NaHCO3']], [[1, 'Fe(OH)3'], [3, 'NaCl'], [3, 'CO2']]], fx: { precip: [170, 85, 35], gas: 'CO2', consume: 'FeCl3' } },
);
// 酸、鹼被反應用掉的量（mol；給 beakerPH 用）。每份 = 10 mL、0.1 M = 1 × 10⁻³ mol。
for (const [id, k, v] of [['zn-acid', 'useAcid', 1e-3], ['mg-acid', 'useAcid', 1e-3], ['fe-acid', 'useAcid', 1e-3], ['caco3-acid', 'useAcid', 1e-3], ['soda-acid', 'useAcid', 1e-3], ['cuoh2', 'useBase', 2e-3], ['feoh3', 'useBase', 3e-3]]) RULES.find((r) => r.id === id).fx[k] = v;

// ── 由「溶解度規則」自動產生沉澱反應 ──────────────────────────────────────────
// 為什麼：實驗室是自由混合的，任兩瓶都可能被倒在一起。一條條手寫一定會漏（例如硝酸銀加碳酸鈉），
// 漏掉就會變成「明明會沉澱卻沒反應」的錯誤。所以把每瓶溶液拆成陽離子、陰離子，查難溶表，自動產生規則、自動配平。
// 表裡沒有的組合視為可溶（看不到變化）；這是高中常用的溶解度規則，少數邊界情況（例如碳酸氫根）不處理。
const CHARGE_C = { Na: 1, K: 1, Ag: 1, H: 1, Ba: 2, Pb: 2, Cu: 2, Zn: 2, Ca: 2, Fe: 3 };
const CHARGE_A = { Cl: 1, OH: 1, HCO3: 1, NO3: 1, I: 1, SCN: 1, SO4: 2, CO3: 2 };
const POLY = new Set(['OH', 'HCO3', 'NO3', 'SCN', 'SO4', 'CO3']);
/** 溶液裡的陽離子、陰離子。 */
export const IONS = { HCl: ['H', 'Cl'], NaOH: ['Na', 'OH'], NaHCO3: ['Na', 'HCO3'], NaCl: ['Na', 'Cl'], CuSO4: ['Cu', 'SO4'], ZnSO4: ['Zn', 'SO4'], AgNO3: ['Ag', 'NO3'], BaCl2: ['Ba', 'Cl'], Na2SO4: ['Na', 'SO4'], PbNO32: ['Pb', 'NO3'], KI: ['K', 'I'], FeCl3: ['Fe', 'Cl'], CaCl2: ['Ca', 'Cl'], KSCN: ['K', 'SCN'], Na2CO3: ['Na', 'CO3'] };
const WHITE = [248, 248, 245];
/** 難溶（slight：微溶）的組合與沉澱顏色。 */
export const INSOLUBLE = {
  'Ag-Cl': { color: WHITE }, 'Ag-I': { color: [245, 230, 150] }, 'Ag-SCN': { color: WHITE }, 'Ag-CO3': { color: [240, 232, 196] },
  'Ag-OH': { color: [85, 60, 45], formula: 'Ag2O', name: '氧化銀', water: true, note: 'Ag⁺ 和 OH⁻ 先生成 AgOH，它不穩定，立刻變成棕黑色的 Ag₂O。' },
  'Ag-SO4': { color: WHITE, slight: true },
  'Ba-SO4': { color: WHITE }, 'Ba-CO3': { color: WHITE },
  'Pb-I': { color: [250, 210, 40] }, 'Pb-Cl': { color: WHITE, slight: true }, 'Pb-SO4': { color: WHITE }, 'Pb-OH': { color: WHITE }, 'Pb-CO3': { color: WHITE },
  'Cu-OH': { color: [90, 150, 225] }, 'Cu-CO3': { color: [80, 170, 150], note: '實際的沉澱是鹼式碳酸銅 Cu₂(OH)₂CO₃（孔雀石的成分），這裡簡化寫成 CuCO₃。' },
  'Zn-OH': { color: WHITE, note: '氫氧化鈉加太多時，Zn(OH)₂ 會再溶解（兩性，屬選修）。' }, 'Zn-CO3': { color: WHITE, note: '實際的沉澱是鹼式碳酸鋅，這裡簡化寫成 ZnCO₃。' },
  'Fe-OH': { color: [170, 85, 35] },
  'Ca-CO3': { color: WHITE }, 'Ca-OH': { color: WHITE, slight: true }, 'Ca-SO4': { color: WHITE, slight: true },
};
/** 顏色的中文名稱（挑最接近的）。挑戰模式描述現象時用，不能說出物質的名字。 */
const PALETTE = [['白色', WHITE], ['淡黃色', [242, 230, 185]], ['黃色', [250, 210, 40]], ['藍色', [90, 150, 225]], ['淡藍色', [120, 170, 235]], ['藍綠色', [80, 170, 150]], ['紅褐色', [172, 86, 40]], ['棕黑色', [85, 60, 45]], ['黑色', [30, 25, 25]], ['血紅色', [150, 10, 20]], ['紫色', [140, 70, 170]], ['藍黑色', [30, 30, 90]], ['淡綠色', [200, 225, 190]], ['磚紅色', [190, 70, 40]], ['橙紅色', [210, 120, 60]], ['黃褐色', [150, 80, 30]], ['銀白色', [225, 228, 235]], ['米白色', [235, 232, 215]]];
export function colorName(rgb) {
  let best = PALETTE[0], d0 = Infinity;
  for (const p of PALETTE) { const d = p[1].reduce((s, v, i) => s + (v - rgb[i]) ** 2, 0); if (d < d0) { d0 = d; best = p; } }
  return best[0];
}
const CAT_NAME = { Ag: '銀', Ba: '鋇', Pb: '鉛', Cu: '銅', Zn: '鋅', Ca: '鈣', Fe: '鐵' };
const AN_NAME = { Cl: '氯化', OH: '氫氧化', CO3: '碳酸', SO4: '硫酸', I: '碘化', SCN: '硫氰化' };
const SUP = { 1: '', 2: '²', 3: '³' };
const SUBS = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
const sub = (f) => f.replace(/(?<=[A-Za-z)])(\d+)/g, (d) => [...d].map((c) => SUBS[c]).join(''));
const ionText = (sym, z, sign) => `${sub(sym)}${SUP[z]}${sign}`;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** 由陰陽離子組出化學式：Ag + CO3 → Ag2CO3、Pb + OH → Pb(OH)2。 */
export function saltFormula(cat, an) {
  const g = gcd(CHARGE_C[cat], CHARGE_A[an]), nc = CHARGE_A[an] / g, na = CHARGE_C[cat] / g;
  return cat + (nc > 1 ? nc : '') + (POLY.has(an) && na > 1 ? `(${an})${na}` : an + (na > 1 ? na : ''));
}
/** 找最小的整數係數讓原子守恆（物種很少，直接試 1～6）。 */
function balance(lhs, rhs) {
  const all = [...lhs, ...rhs], atoms = all.map(parseFormula), keys = [...new Set(atoms.flatMap((a) => Object.keys(a)))];
  let best = null;
  const k = new Array(all.length).fill(1);
  const rec = (i) => {
    if (i === all.length) {
      if (keys.every((el) => lhs.reduce((s, _, j) => s + k[j] * (atoms[j][el] ?? 0), 0) === rhs.reduce((s, _, j) => s + k[lhs.length + j] * (atoms[lhs.length + j][el] ?? 0), 0))) {
        const sum = k.reduce((a, b) => a + b, 0); if (!best || sum < best.sum) best = { sum, k: k.slice() };
      }
      return;
    }
    for (let c = 1; c <= 6; c++) { k[i] = c; rec(i + 1); }
  };
  rec(0);
  return best && [lhs.map((f, j) => [best.k[j], f]), rhs.map((f, j) => [best.k[lhs.length + j], f])];
}
const DEX_OF_PRECIP = { AgCl: 'agcl', AgI: 'agi', BaSO4: 'baso4', PbI2: 'pbi2', 'Cu(OH)2': 'cuoh2', 'Fe(OH)3': 'feoh3', CaCO3: 'hardwater' };
const COLORED = { Cu: 'CuSO4', Fe: 'FeCl3' };
{
  const ids = Object.keys(IONS), explicit = new Set(RULES.map((r) => [...r.needs].sort().join('+')));
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const A = ids[i], B = ids[j];
    if (explicit.has([A, B].sort().join('+'))) continue; // 已經手寫（卡片寫得比較完整）
    for (const [X, Y] of [[A, B], [B, A]]) {
      const [cat] = IONS[X], [, an] = IONS[Y], info = INSOLUBLE[`${cat}-${an}`];
      if (!info) continue;
      const P = info.formula ?? saltFormula(cat, an), other = saltFormula(IONS[Y][0], IONS[X][1]);
      const eq = balance([saltFormula(...IONS[X]), saltFormula(...IONS[Y])], [P, other, ...(info.water ? ['H2O'] : [])]);
      const cname = info.name ?? AN_NAME[an] + CAT_NAME[cat];
      RULES.push({
        id: `ppt:${A}+${B}:${P}`, dex: DEX_OF_PRECIP[P] ?? `ppt-${P}`, gen: true, title: `${cname}沉澱`,
        name: `${REAGENTS[A].name}＋${REAGENTS[B].name}（${cname}沉澱）`, needs: [A, B], eq,
        fx: { precip: info.color, slight: !!info.slight, ...(COLORED[cat] ? { consume: COLORED[cat] } : {}), ...(an === 'OH' ? { useBase: CHARGE_C[cat] * 1e-3 } : {}) },
        card: { what: `出現${colorName(info.color)}沉澱${info.slight ? '（微溶，量不多）' : ''}。`,
          why: `${ionText(cat, CHARGE_C[cat], '⁺')} 和 ${ionText(an, CHARGE_A[an], '⁻')} 結合成難溶的 ${sub(P)}（${cname}）${info.slight ? '。它是「微溶」，濃度夠大時才會析出一些' : ''}。${info.note ?? ''}其他離子留在溶液裡，是旁觀離子。`,
          exam: '沉澱反應與溶解度規則：哪些陰陽離子會結合成難溶物，可以用來檢驗或分離離子。' },
      });
    }
  }
}
/** 規則 id → 規則；圖鑑卡 id。 */
export const RULE_BY_ID = new Map(RULES.map((r) => [r.id, r]));
export const dexOf = (rule) => rule.dex ?? rule.id;

/** 只描述「看到什麼」，不說出物質名稱（神秘溶液挑戰用）。 */
export function observe(rule) {
  const fx = rule.fx, out = [];
  if (fx.gas) out.push(fx.fast ? '劇烈冒出氣泡' : fx.slow ? '慢慢冒出小氣泡' : '冒出氣泡');
  if (fx.precip) out.push(`出現${colorName(fx.precip)}沉澱${fx.slight ? '（量不多）' : ''}`);
  if (fx.deposit) out.push(`金屬表面出現${colorName(fx.deposit)}的物質`);
  if (fx.consume && REAGENTS[fx.consume].color) out.push(`原本的${colorName(REAGENTS[fx.consume].color)}變淡`);
  if (fx.tint) out.push(`溶液變成${colorName(fx.tint)}`);
  if (fx.dT > 0) out.push('燒杯變熱');
  if (fx.dT < 0) out.push('燒杯變冷');
  return out.length ? out.join('，') : '看不出明顯的變化';
}
/** 燒杯裡液體的份數（固體、指示劑不算體積）。 */
export const volumeOf = (counts) => Object.entries(counts).reduce((s, [id, n]) => s + (REAGENTS[id] && !REAGENTS[id].solid && !REAGENTS[id].indicator ? n : 0), 0);
/**
 * 依目前燒杯的內容觸發規則（會改動 counts 與 reacted），回傳這次新發生的規則。
 * 純函式（不碰畫面），畫面、測試、神秘溶液的「可分辨性」檢查都用同一套。
 */
export function fireRules(counts, reacted, heat = false) {
  const has = (id) => (counts[id] ?? 0) > 0, fired = [];
  let again = true;
  while (again) {
    again = false;
    for (const rule of RULES) {
      if (reacted.has(rule.id)) continue;
      if (!rule.needs.every(has) || (rule.heat && !heat) || (rule.unless ?? []).some(has)) continue;
      if (rule.dry && volumeOf(counts) > 0) continue;
      reacted.add(rule.id); fired.push(rule);
      if (rule.fx.provides) { counts[rule.fx.provides] = (counts[rule.fx.provides] ?? 0) + 1; again = true; } // 例如唾液把澱粉分解成醣
    }
  }
  return fired;
}

/** 檢驗工具：對燒杯最近產生的氣體使用。 */
export const TESTS = [
  { id: 'test-o2', tool: 'splint', gas: 'O2', name: '帶火星的線香復燃', eq: 'none-test',
    card: { what: '線香的火星「轟」一下復燃。', why: '氧氣有<b>助燃性</b>。', exam: '112-27：產生的氣體具助燃性。' } },
  { id: 'test-h2', tool: 'match', gas: 'H2', name: '點火聽到爆鳴聲', eq: [[[2, 'H2'], [1, 'O2']], [[2, 'H2O']]],
    card: { what: '「啵」一聲小爆鳴。', why: '氫氣有<b>可燃性</b>，和空氣中的氧混合點火會爆鳴，生成水。', exam: '氫氣的檢驗；氫能源的燃燒產物只有水。' } },
  { id: 'test-nh3', tool: 'litmus', gas: 'NH3', name: '濕潤的紅色石蕊試紙變藍', eq: 'none-test',
    card: { what: '紅色石蕊試紙變成藍色。', why: '氨溶於試紙上的水呈鹼性。', exam: '氨氣的檢驗；鹼性氣體。' } },
  { id: 'mg-burn', tool: 'match-solid', gas: null, name: '點燃鎂帶', eq: [[[2, 'Mg'], [1, 'O2']], [[2, 'MgO']]],
    card: { what: '鎂帶發出刺眼的白光，燒成白色粉末。', why: '鎂和氧劇烈化合生成氧化鎂，放出大量光和熱（舊式照相閃光燈）。', exam: '燃燒與氧化；化學能轉換成光能、熱能。' } },
  { id: 'test-co2', tool: 'limewater', gas: 'CO2', name: '澄清石灰水變混濁', eq: [[[1, 'Ca(OH)2'], [1, 'CO2']], [[1, 'CaCO3'], [1, 'H2O']]],
    card: { what: '澄清石灰水變成白色混濁。', why: 'CO₂ 和 Ca(OH)₂ 生成難溶的 CaCO₃。', exam: 'CO₂ 的檢驗。' } },
];

/** 焰色反應（金屬離子 → 火焰顏色）。 */
export const FLAMES = {
  Na: { name: '鈉', color: [255, 200, 40], text: '黃色' },
  K: { name: '鉀', color: [180, 120, 230], text: '紫色（透過藍色鈷玻璃看）' },
  Cu: { name: '銅', color: [60, 200, 140], text: '綠色' },
  Ca: { name: '鈣', color: [235, 90, 50], text: '磚紅色' },
  Ba: { name: '鋇', color: [170, 220, 60], text: '黃綠色' },
};

/** 任務：done(found) 回傳是否完成。 */
export const MISSIONS = [
  { id: 'm-o2', name: '讓線香復燃', hint: '做出氧氣，再用「帶火星的線香」檢驗。', need: ['test-o2'] },
  { id: 'm-h2', name: '聽到爆鳴聲', hint: '活潑的金屬遇到酸會放出一種可燃的氣體。', need: ['test-h2'] },
  { id: 'm-co2', name: '讓石灰水變混濁', hint: '找一種碳酸鹽，加酸。', need: ['test-co2'] },
  { id: 'm-tree', name: '長出一棵銀樹', hint: '哪一種金屬比銀活潑，又剛好是一條線？', need: ['cu-ag'] },
  { id: 'm-gold', name: '下一場黃金雨', hint: '兩瓶無色的鹽類溶液，混合後出現黃色沉澱。', need: ['pbi2'] },
  { id: 'm-blue', name: '把藍色變不見', hint: '藍色來自 Cu²⁺，讓它變成銅析出來。', anyOf: ['zn-cu', 'fe-cu'] },
  { id: 'm-white', name: '兩種白色沉澱', hint: 'Ag⁺ 遇到 Cl⁻、Ba²⁺ 遇到 SO₄²⁻。', need: ['baso4'], anyOf: ['agcl', 'agcl2'] },
  { id: 'm-cold', name: '冰手的反應', hint: '有一種固體溶進水裡會吸熱。', need: ['cold-pack'] },
  { id: 'm-food', name: '食物偵探', hint: '澱粉、還原醣、蛋白質各有一種檢驗試劑。', need: ['starch-iodine', 'benedict', 'biuret'] },
  { id: 'm-activity', name: '金屬活性排排站', hint: '哪些金屬會和酸反應？誰能把誰換出來？「不反應」也要找到。', need: ['zn-acid', 'mg-acid', 'cu-acid', 'zn-cu', 'cu-zn'] },
  { id: 'm-neutral', name: '剛好中和', hint: '加酚酞，再讓酸和鹼一樣多份。', need: ['exact-neutral'] },
  { id: 'm-acidrain', name: '製造酸雨', hint: '一種瓶裝氣體溶進水裡，加溴瑞香草酚藍看看。', need: ['so2-water'] },
  { id: 'm-soft', name: '硬水大作戰', hint: '先看肥皂遇到含鈣的水會怎樣，再想辦法把鈣沉澱掉。', need: ['soap-hard', 'hardwater'] },
  { id: 'm-blood', name: '血紅色的祕密', hint: '一種黃褐色的溶液，遇到某種無色溶液會變血紅色。', need: ['fe-scn'] },
  { id: 'm-saliva', name: '唾液的魔法', hint: '讓澱粉先被分解，再用本氏液加熱檢驗。', need: ['amylase', 'benedict'] },
  { id: 'm-fire', name: '燃燒的鎂帶', hint: '空燒杯裡只放鎂帶，再點火。', need: ['mg-burn'] },
  { id: 'm-ammonia', name: '刺鼻的氣體', hint: '銨鹽遇到強鹼要加熱；用濕潤的紅色石蕊試紙檢驗。', need: ['nh3', 'test-nh3'] },
  { id: 'm-ppt', name: '沉澱收藏家', hint: '收集白、黃、藍、紅褐、棕黑五種顏色的沉澱。哪一種離子遇到氫氧化鈉會變棕黑色？', need: ['agcl', 'pbi2', 'cuoh2', 'feoh3', 'ppt-Ag2O'] },
  { id: 'm-redox-fe', name: '鐵離子的兩張臉', hint: '黃褐色的 Fe³⁺ 遇到碘化鉀、遇到碳酸鈉，各會怎樣？', need: ['fe-i', 'fe-carb'] },
  { id: 'm-mystery', name: '神秘溶液偵探', hint: '在「神秘溶液挑戰」裡破解任意兩組。', atLeast: { n: 2, of: ['mys-acidbase', 'mys-anion', 'mys-cation', 'mys-food', 'mys-flame'] } },
  { id: 'm-flame', name: '焰色彩虹', hint: '用「焰色反應」燒燒看含有不同金屬的藥品。', need: Object.keys(FLAMES).map((k) => `flame-${k}`) },
];
export const missionDone = (m, found) => (m.need ?? []).every((id) => found.has(id)) && (!m.anyOf || m.anyOf.some((id) => found.has(id)))
  && (!m.atLeast || m.atLeast.of.filter((id) => found.has(id)).length >= m.atLeast.n);
/** 任務進度（例如 3 / 5），畫面顯示用。 */
export function missionProgress(m, found) {
  const total = (m.need?.length ?? 0) + (m.anyOf ? 1 : 0) + (m.atLeast ? m.atLeast.n : 0);
  const got = (m.need ?? []).filter((id) => found.has(id)).length + (m.anyOf?.some((id) => found.has(id)) ? 1 : 0) + Math.min(m.atLeast?.n ?? 0, (m.atLeast?.of ?? []).filter((id) => found.has(id)).length);
  return { got, total };
}

/** 全部可以收集的圖鑑卡 id（反應、檢驗、焰色、剛好中和）。 */
export const ALL_CARDS = [...new Set(RULES.map(dexOf)), ...TESTS.map((t) => t.id), ...Object.keys(FLAMES).map((k) => `flame-${k}`), 'exact-neutral'];

/**
 * 估算燒杯的 pH。約定：每份 10 mL、0.1 M → 強酸、強鹼每份 1 × 10⁻³ mol。
 * 有強酸或強鹼時先算中和後剩下多少；沒有的話，取弱酸性（最小）或弱鹼性（最大）的藥品 pH。
 */
export function beakerPH(counts, reacted = new Set()) {
  const fxs = [...reacted].map((id) => RULE_BY_ID.get(id)?.fx).filter(Boolean);
  const consumed = new Set(fxs.map((fx) => fx.consume).filter(Boolean)); // 例如 Cu²⁺ 被置換或沉澱掉了，硫酸銅的弱酸性也跟著沒了
  let acid = 0, base = 0, vol = 0;
  const weak = [];
  for (const [id, n] of Object.entries(counts)) {
    const r = REAGENTS[id]; if (!r || n <= 0) continue;
    if (!r.solid && !r.indicator) vol += n * 0.01;
    if (r.kind === 'acid') acid += n * 1e-3;
    else if (r.kind === 'base') base += n * 1e-3;
    else if (r.pH && !consumed.has(id)) weak.push(r.pH);
  }
  vol = Math.max(vol, 0.01);
  // 反應用掉的酸、鹼（金屬、碳酸鹽消耗 H⁺；生成氫氧化物沉澱消耗 OH⁻）
  for (const fx of fxs) { if (fx.useAcid) acid = Math.max(0, acid - fx.useAcid); if (fx.useBase) base = Math.max(0, base - fx.useBase); }
  if (acid > base + 1e-12) return -Math.log10((acid - base) / vol);
  if (base > acid + 1e-12) return 14 + Math.log10((base - acid) / vol);
  if (acid > 0) return 7;
  if (!weak.length) return 7;
  const lo = Math.min(...weak), hi = Math.max(...weak);
  return lo < 7 ? lo : hi;
}

/**
 * 神秘溶液挑戰：四瓶沒有標籤的溶液，是 choices 裡的四種（順序隨機）。
 * 只能用藥品架上的藥品和檢驗工具去分辨。tests/labroom.test.js 會檢查每一組都「分得出來」。
 */
export const MYSTERY = [
  { id: 'mys-acidbase', name: '酸、鹼、鹽', hint: '指示劑、金屬、碳酸氫鹽都可以幫忙。', choices: ['HCl', 'NaOH', 'NaCl', 'NaHCO3'] },
  { id: 'mys-anion', name: '陰離子偵探', hint: '硝酸銀、氯化鋇、鹽酸：沉澱的顏色和有沒有冒泡。', choices: ['NaCl', 'Na2SO4', 'Na2CO3', 'KI'] },
  { id: 'mys-cation', name: '金屬離子', hint: '先看顏色，再用氫氧化鈉、焰色、氯化鋇。', choices: ['CuSO4', 'FeCl3', 'ZnSO4', 'CaCl2'] },
  { id: 'mys-food', name: '食物成分', hint: '碘液、本氏液（要加熱）、雙縮脲試劑。', choices: ['glucose', 'starch', 'egg', 'water'] },
  { id: 'mys-flame', name: '焰色與沉澱', hint: '每一瓶的金屬離子不同。', choices: ['NaCl', 'CaCl2', 'BaCl2', 'KSCN'] },
];
