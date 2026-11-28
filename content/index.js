// content/index.js：學習地圖的資料。4 科 → 單元 → 課。
// 單元和考點完全對應 docs/SCOPE.md（課綱學習內容代碼來自大考中心考試說明附錄二）。
// 做好的單元有 lessons（import 進來的課程模組）；還沒做的只列考點，地圖上看得到、點不進去。

import p31 from './physics/p3-1.js';
import p32 from './physics/p3-2.js';
import p33 from './physics/p3-3.js';
import p34 from './physics/p3-4.js';
import p35 from './physics/p3-5.js';
import p36 from './physics/p3-6.js';
import p11 from './physics/p1-1.js';
import p21 from './physics/p2-1.js';
import p22 from './physics/p2-2.js';
import p41 from './physics/p4-1.js';
import p42 from './physics/p4-2.js';
import p51 from './physics/p5-1.js';
import p52 from './physics/p5-2.js';
import p53 from './physics/p5-3.js';
import p61 from './physics/p6-1.js';
import p62 from './physics/p6-2.js';
import p63 from './physics/p6-3.js';
import cl1 from './lab/cl-1.js';
import cl2 from './lab/cl-2.js';
import cl3 from './lab/cl-3.js';
import bl1 from './lab/bl-1.js';
import bl2 from './lab/bl-2.js';
import bl3 from './lab/bl-3.js';

const planned = (id, title, codes, points) => ({ id, title, codes, points, lessons: [], planned: true });

export const SUBJECTS = [
  {
    id: 'phy', name: '物理',
    units: [
      {
        id: 'P1', title: '尺度、單位與科學方法', codes: 'PEa-Vc-1–3、PMc-Vc-3–4',
        intro: '分數最好拿的一課：基本量、拆單位、估數量級、物理學史。每年幾乎都有一兩題。',
        lessons: [p11],
      },
      {
        id: 'P2', title: '力與運動、萬有引力', codes: 'PEb-Vc-1–5、PKb-Vc-1–2',
        intro: 'v–t 圖、合力方向、終端速度、衛星軌道。學測常用起重機、汽車、安全氣囊、太空站當情境。',
        lessons: [p21, p22],
      },
      {
        id: 'P3', title: '波動、光及聲音', codes: 'PKa-Vc-1–7（並連到 PKc-Vc-5–6）',
        intro: '從一條繩上的波開始，一路走到「光是電磁波」。每一步都是動畫，而且都是由公式或模擬當場算出來的：拉滑桿、看波怎麼變，再看學測怎麼考。',
        lessons: [p31, p32, p33, p34, p35, p36],
      },
      {
        id: 'P4', title: '電磁現象', codes: 'PKc-Vc-1–6、PMc-Vc-1–2',
        intro: '庫侖定律和電磁感應。電磁感應 111–115 年每年都考（讀卡機、磁鐵穿環、無線充電、潮汐發電），是物理的重中之重。',
        lessons: [p41, p42],
      },
      {
        id: 'P5', title: '能量與熱', codes: 'PBa-Vc-1–4、PBb-Vc-1–4、PNc-Vc-1–4',
        intro: '題組最愛的主角：水力、潮汐、比特幣、冰箱、核反應器。重點是記好能量帳、換對單位、選對數量級。',
        lessons: [p51, p52, p53],
      },
      {
        id: 'P6', title: '量子現象與基本交互作用', codes: 'PKd-Vc-1–7、PKe-Vc-1–3',
        intro: '光子、能階、電子雙狹縫、四種基本交互作用。基本交互作用 111–115 年每年都考，觀念清楚就是送分題。',
        lessons: [p61, p62, p63],
      },
    ],
  },
  {
    id: 'chem', name: '化學',
    units: [
      {
        id: 'CL', title: '化學手操實驗', codes: 'CJd-Vc-1–4、CJa-Vc-3、CJe-Vc-2、CEc-Vc-1、CJf-Vc-1',
        intro: '學測真的考過的實驗：自己滴指示劑、看氣泡冒出來、看牛奶凝成乳酪。每個實驗最後都有「觀念釐清」：先判斷常見說法的對錯，再看為什麼。',
        lessons: [cl1, cl2, cl3],
      },
      planned('C1', '物質組成與週期表', 'CAa-Vc-1–4、CAb-Vc-1–2', ['拉瓦節：物質最基本的組成是元素', '道耳頓原子說（定比、倍比、質量守恆）', '週期表的規律', '同位素', '三相圖', '金屬、類金屬、非金屬']),
      planned('C2', '化學鍵與物質結構', 'CAb-Vc-3、CCb-Vc-1–2、CCa-Vc-2', ['離子化合物與分子化合物', '原子以不同方式形成化學鍵', '鍵結決定結構與功能', '化合物特性的差異']),
      planned('C3', '化學反應、計量與能量', 'CJa-Vc-1–3、CBa-Vc-1–2', ['拉瓦節驗證質量守恆', '平衡化學反應式（原子重新排列，個數不變）', '莫耳與簡單的化學計量', '放熱反應與吸熱反應', '能量守恆']),
      planned('C4', '水溶液與酸鹼', 'CJb-Vc-1–3、CJd-Vc-1–4、CJe-Vc-1–2、CEc-Vc-1', ['溶液的種類與特性', '溶解度受水溫影響', '體積莫耳濃度', '水的自解離', '阿瑞尼斯酸鹼學說', 'pH = −log[H⁺]', '強酸強鹼與弱酸弱鹼', '飽和溶液的溶解平衡', '接觸面積與反應速率', '氣體基本性質']),
      planned('C5', '氧化還原', 'CJc-Vc-1–2', ['失去電子＝氧化、得到電子＝還原', '氧化劑與還原劑、常見的例子']),
      planned('C6', '分離純化與有機物', 'CCa-Vc-1、CJf-Vc-1–3', ['蒸餾、萃取、色層分析、硬水軟化、海水純化', '醣類、蛋白質、油脂、核酸', '界面活性劑：親油端與親水端、肥皂與清潔劑']),
      planned('C7', '化學與社會、環境', 'CMa、CMb、CMc、CMe-Vc-1–4、CNa-Vc-1–4、CNc-Vc-1', ['化學製程的影響', '水的處理、常見藥品、先進科技', '酸雨、全球暖化、臭氧層破洞', '工業廢水', '永續發展、水循環與碳循環', '臺灣的新興與替代能源']),
    ],
  },
  {
    id: 'bio', name: '生物',
    units: [
      {
        id: 'BL', title: '生物手操實驗', codes: 'BDa-Vc-4–7、BGa-Vc-5、CJc-Vc-1、CJf-Vc-1、CJf-Vc-3',
        intro: '顯微鏡下數根尖細胞、一步步萃取奇異果 DNA、用 DCPIP 看光反應。學測愛考的是「每一步為什麼這樣做」和「哪兩組可以比」。',
        lessons: [bl1, bl2, bl3],
      },
      planned('B1', '細胞與能量', 'BDa-Vc-1–4、BMb-Vc-1', ['細胞的形態、構造與功能', '原核細胞與真核細胞', 'ATP 是細胞能量的直接來源', '光合作用與呼吸作用的能量轉換', '細胞學說的發展']),
      planned('B2', '細胞週期與分裂', 'BDa-Vc-5–9', ['細胞週期：間期與分裂期', '有絲分裂的過程', '減數分裂形成配子', '受精卵經有絲分裂與分化形成不同細胞']),
      planned('B3', '遺傳', 'BGa-Vc-1–4、BGa-Vc-7、BMb-Vc-2–3', ['孟德爾遺傳法則與延伸', '遺傳的染色體學說', '性聯遺傳', '同一性狀有不同表徵', '性染色體的發現']),
      planned('B4', '分子遺傳與生物技術', 'BGa-Vc-5–6、BMc-Vc-1', ['遺傳物質為核酸', '中心法則', '基因轉殖技術的應用']),
      planned('B5', '演化與多樣性', 'BGb-Vc-1–5、BMb-Vc-4', ['表徵比例會變動', '達爾文的演化理論', '共同祖先與分類系統', '演化證據', '生物多樣性', '演化觀念的形成']),
    ],
  },
  {
    id: 'earth', name: '地球科學',
    units: [
      planned('E1', '宇宙與天體', 'EEd-Vc-1–4、EFb-Vc-1、EHa-Vc-1', ['宇宙由不同尺度的天體組成且正在膨脹（P3-2 的紅移先連結）', '視星等與絕對星等', '不同電磁波段的天文觀測（P3-6 先連結）', '恆星顏色與表面溫度', '周日運動與周年運動', '太陽星雲說與太陽系的組成']),
      planned('E2', '固體地球與板塊', 'EFa-Vc-1–2、EIa-Vc-1–4、EMd-Vc-4', ['由地震波了解地球分層', '各分層的組成與狀態', '大陸漂移、海底擴張、板塊構造', '聚合、張裂、錯動三種邊界', '臺灣位於聚合型板塊邊界', '斷層與地震災害']),
      planned('E3', '地球的歷史', 'EHa-Vc-2–3、EHb-Vc-1–2', ['地球適合生命的獨特環境', '海洋與生物在大氣演化中的角色', '化石與相對地質年代', '放射性同位素定年']),
      planned('E4', '大氣與天氣', 'EFa-Vc-3、EIb-Vc-1–7、EMd-Vc-1–3', ['氣溫與氣壓隨高度變化', '飽和水氣量與氣溫', '濕度', '空氣上升膨脹降溫', '氣壓梯度力、科氏力、摩擦力', '天氣圖', '聖嬰現象', '颱風的形成、結構與路徑']),
      planned('E5', '海洋', 'EFa-Vc-4–5、EIc-Vc-1–4', ['表水鹽度的影響因素', '海水溫度分布', '表面海流與盛行風', '波浪與海岸地形', '潮汐與日地月', '臺灣海峽的潮流']),
      planned('E6', '晝夜、季節與氣候變遷', 'EId-Vc-1、ENa-Vc-1–3、ENb-Vc-1–4', ['太陽位置隨季節改變', '永續發展', '氣候變化的多重時間尺度', '冰期與間冰期', '人類活動是近幾十年氣候變遷的主因', '氣候變遷的調適']),
    ],
  },
  {
    id: 'x', name: '探究與實作',
    units: [
      planned('X1', '探究與實作（跨科）', '考試說明 pp.52–55', ['發現問題：觀察、蒐集資訊、提出可驗證的假說', '規劃與研究：找出變因、控制變因、擬定計畫', '論證與建模：整理數據、畫圖表、相關與因果、模型的侷限', '表達與分享：評估別人的探究、提出改善']),
    ],
  },
];

/** id → 課程（含 subject、unit）。 */
export const LESSONS = new Map();
for (const s of SUBJECTS) for (const u of s.units) for (const l of u.lessons) LESSONS.set(l.id, { ...l, subject: s.id, unit: u.id });

/** 同單元的下一課（沒有的話回傳 null）。 */
export function nextLesson(id) {
  for (const s of SUBJECTS) for (const u of s.units) {
    const k = u.lessons.findIndex((l) => l.id === id);
    if (k >= 0) return u.lessons[k + 1] ?? null;
  }
  return null;
}

/** 所有有學測練習的課（算星星總數用）。 */
export const PRACTICE_LESSONS = [...LESSONS.values()].filter((l) => l.practice);
