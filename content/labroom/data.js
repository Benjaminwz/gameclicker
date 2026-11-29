// content/labroom/data.js：實驗室的藥品、反應規則、檢驗、焰色與任務。
//
// 為什麼集中在一個檔：實驗室的畫面（ui/labroom.js）只負責「照規則演出」，所有化學事實都在這裡，
// 測試（tests/labroom.test.js）會檢查每一條方程式的原子守恆、每個任務都對得到反應。
//
// 量的約定：每按一次藥品 = 倒入「一份」= 10 mL、0.1 M（固體則是一小匙）。pH 用這個約定估算。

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
];

/** 檢驗工具：對燒杯最近產生的氣體使用。 */
export const TESTS = [
  { id: 'test-o2', tool: 'splint', gas: 'O2', name: '帶火星的線香復燃', eq: 'none-test',
    card: { what: '線香的火星「轟」一下復燃。', why: '氧氣有<b>助燃性</b>。', exam: '112-27：產生的氣體具助燃性。' } },
  { id: 'test-h2', tool: 'match', gas: 'H2', name: '點火聽到爆鳴聲', eq: [[[2, 'H2'], [1, 'O2']], [[2, 'H2O']]],
    card: { what: '「啵」一聲小爆鳴。', why: '氫氣有<b>可燃性</b>，和空氣中的氧混合點火會爆鳴，生成水。', exam: '氫氣的檢驗；氫能源的燃燒產物只有水。' } },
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
  { id: 'm-flame', name: '焰色彩虹', hint: '用「焰色反應」燒燒看含有不同金屬的藥品。', need: Object.keys(FLAMES).map((k) => `flame-${k}`) },
];
export const missionDone = (m, found) => (m.need ?? []).every((id) => found.has(id)) && (!m.anyOf || m.anyOf.some((id) => found.has(id)));

/** 全部可以收集的圖鑑卡 id（反應、檢驗、焰色、剛好中和）。 */
export const ALL_CARDS = [...RULES.map((r) => r.id), ...TESTS.map((t) => t.id), ...Object.keys(FLAMES).map((k) => `flame-${k}`), 'exact-neutral'];

/**
 * 估算燒杯的 pH。約定：每份 10 mL、0.1 M → 強酸、強鹼每份 1 × 10⁻³ mol。
 * 有強酸或強鹼時先算中和後剩下多少；沒有的話，取弱酸性（最小）或弱鹼性（最大）的藥品 pH。
 */
export function beakerPH(counts, reacted = new Set()) {
  let acid = 0, base = 0, vol = 0, weak = [];
  for (const [id, n] of Object.entries(counts)) {
    const r = REAGENTS[id]; if (!r || n <= 0) continue;
    if (!r.solid && !r.indicator) vol += n * 0.01;
    if (r.kind === 'acid') acid += n * 1e-3;
    else if (r.kind === 'base') base += n * 1e-3;
    else if (r.pH && !(id === 'CuSO4' && (reacted.has('zn-cu') || reacted.has('fe-cu') || reacted.has('cuoh2')))) weak.push(r.pH);
  }
  vol = Math.max(vol, 0.01);
  // 鹽酸被金屬、碳酸鹽、小蘇打消耗：每個反應用掉一份（簡化）
  for (const id of ['zn-acid', 'mg-acid', 'fe-acid', 'caco3-acid', 'soda-acid']) if (reacted.has(id)) acid = Math.max(0, acid - 1e-3);
  if (reacted.has('cuoh2')) base = Math.max(0, base - 2e-3);
  if (reacted.has('feoh3')) base = Math.max(0, base - 3e-3);
  if (acid > base + 1e-12) return -Math.log10((acid - base) / vol);
  if (base > acid + 1e-12) return 14 + Math.log10((base - acid) / vol);
  if (acid > 0) return 7;
  if (!weak.length) return 7;
  const lo = Math.min(...weak), hi = Math.max(...weak);
  return lo < 7 ? lo : hi;
}
