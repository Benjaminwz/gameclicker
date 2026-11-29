// content/index.js：學習地圖的資料。4 科 → 單元 → 課。
// 單元和考點完全對應 docs/SCOPE.md（課綱學習內容代碼來自大考中心考試說明附錄二）。
// 做好的單元有 lessons（import 進來的課程模組）；還沒做的只列考點，地圖上看得到、點不進去。

import p31 from './physics/p3-1.js';
import p32 from './physics/p3-2.js';
import p33 from './physics/p3-3.js';
import p34 from './physics/p3-4.js';
import p35 from './physics/p3-5.js';
import p36 from './physics/p3-6.js';
import p21 from './physics/p2-1.js';
import p22 from './physics/p2-2.js';
import p23 from './physics/p2-3.js';
import p24 from './physics/p2-4.js';
import p41 from './physics/p4-1.js';
import p42 from './physics/p4-2.js';
import p43 from './physics/p4-3.js';
import p51 from './physics/p5-1.js';
import p52 from './physics/p5-2.js';
import p53 from './physics/p5-3.js';
import p61 from './physics/p6-1.js';
import p62 from './physics/p6-2.js';
import p63 from './physics/p6-3.js';
import p11 from './physics/p1-1.js';
import p12 from './physics/p1-2.js';
import { augment } from './physics/extra/index.js';
import e11 from './earth/e1-1.js';
import e12 from './earth/e1-2.js';
import e13 from './earth/e1-3.js';
import e21 from './earth/e2-1.js';
import e22 from './earth/e2-2.js';
import e23 from './earth/e2-3.js';
import e31 from './earth/e3-1.js';
import e32 from './earth/e3-2.js';
import e41 from './earth/e4-1.js';
import e42 from './earth/e4-2.js';
import e43 from './earth/e4-3.js';
import e51 from './earth/e5-1.js';
import e52 from './earth/e5-2.js';
import e61 from './earth/e6-1.js';
import e62 from './earth/e6-2.js';
import c11 from './chem/c1-1.js';
import c12 from './chem/c1-2.js';
import c13 from './chem/c1-3.js';
import c21 from './chem/c2-1.js';
import c22 from './chem/c2-2.js';
import c31 from './chem/c3-1.js';
import c32 from './chem/c3-2.js';
import c33 from './chem/c3-3.js';
import c41 from './chem/c4-1.js';
import c42 from './chem/c4-2.js';
import c43 from './chem/c4-3.js';
import c51 from './chem/c5-1.js';
import c52 from './chem/c5-2.js';
import c61 from './chem/c6-1.js';
import c62 from './chem/c6-2.js';
import c71 from './chem/c7-1.js';
import c72 from './chem/c7-2.js';
import c73 from './chem/c7-3.js';
import b11 from './bio/b1-1.js';
import b12 from './bio/b1-2.js';
import b21 from './bio/b2-1.js';
import b22 from './bio/b2-2.js';
import b31 from './bio/b3-1.js';
import b32 from './bio/b3-2.js';
import b33 from './bio/b3-3.js';
import b41 from './bio/b4-1.js';
import b42 from './bio/b4-2.js';
import b51 from './bio/b5-1.js';
import b52 from './bio/b5-2.js';
import x11 from './inquiry/x1-1.js';
import x12 from './inquiry/x1-2.js';

import cl1 from './lab/cl-1.js';
import cl2 from './lab/cl-2.js';
import cl3 from './lab/cl-3.js';
import bl1 from './lab/bl-1.js';
import bl2 from './lab/bl-2.js';
import bl3 from './lab/bl-3.js';
// 物理：接上雲端版的獨有步驟與 111–115 歷屆考點（見 physics/extra/index.js）
augment([p11, p12, p21, p22, p23, p24, p41, p42, p43, p51, p52, p53, p61, p62, p63]);

const planned = (id, title, codes, points) => ({ id, title, codes, points, lessons: [], planned: true });

export const SUBJECTS = [
  {
    id: 'phy', name: '物理',
    units: [
      {
        id: 'P1', title: '尺度、單位與科學方法', codes: 'PEa-Vc-1–3、PMc-Vc-3–4',
        intro: '七個基本單位、間接測量與誤差；從原子核到宇宙的尺度，以及拉塞福如何發現原子幾乎是空的（α 粒子的軌跡由庫侖力積分算出）。',
        lessons: [p11, p12],
      },
      {
        id: 'P2', title: '力與運動、萬有引力', codes: 'PEb-Vc-1–5、PKb-Vc-1–2',
        intro: '從亞里斯多德的直覺、伽利略的斜面和理想實驗，到牛頓三大定律與萬有引力。每個動畫都是用運動方程式一步步積分算出來的：落體的空氣阻力、斜面的摩擦、行星的橢圓軌道。',
        lessons: [p21, p22, p23, p24],
      },
      {
        id: 'P3', title: '波動、光及聲音', codes: 'PKa-Vc-1–7（並連到 PKc-Vc-5–6）',
        intro: '從一條繩上的波開始，一路走到「光是電磁波」。每一步都是動畫，而且都是由公式或模擬當場算出來的：拉滑桿、看波怎麼變，再看學測怎麼考。',
        lessons: [p31, p32, p33, p34, p35, p36],
      },
      {
        id: 'P4', title: '電磁現象', codes: 'PKc-Vc-1–6、PMc-Vc-1–2',
        intro: '庫侖定律與電場、電流的磁效應與電磁感應、發電機，以及家裡的用電安全。電力線是一步步沿電場方向積分畫出來的，感應電動勢是把磁通量數值微分算出來的。（馬克士威與電磁波在 P3-6。）',
        lessons: [p41, p42, p43],
      },
      {
        id: 'P5', title: '能量與熱', codes: 'PBa-Vc-1–4、PBb-Vc-1–4、PNc-Vc-1–4',
        intro: '能量守恆與能量品質、溫度與熱、熱機為什麼不能 100%、E = mc² 與核能、輻射安全。',
        lessons: [p51, p52, p53],
      },
      {
        id: 'P6', title: '量子現象與基本交互作用', codes: 'PKd-Vc-1–7、PKe-Vc-1–3',
        intro: '光子與光電效應、原子光譜與能階、電子也會干涉（物質波），以及自然界的四種基本交互作用。',
        lessons: [p61, p62, p63],
      },
    ],
  },
  {
    id: 'chem', name: '化學',
    units: [
      {
        id: 'C1', title: '物質組成與週期表', codes: 'CAa-Vc-1–4、CAb-Vc-1–2',
        intro: '從拉瓦節、道耳頓到週期表：定比與倍比定律、原子結構與同位素、三相圖（乾冰為什麼昇華）、金屬與非金屬。',
        lessons: [c11, c12, c13],
      },
      {
        id: 'C2', title: '化學鍵與物質結構', codes: 'CAb-Vc-3、CCb-Vc-1–2、CCa-Vc-2',
        intro: '任選兩個元素，看它們形成哪一種鍵、化學式是什麼；結構如何決定熔點與導電性。',
        lessons: [c21, c22],
      },
      {
        id: 'C3', title: '化學反應、計量與能量', codes: 'CJa-Vc-1–3、CBa-Vc-1–2',
        intro: '平衡反應式時即時數原子、莫耳換算與限量試劑、放熱與吸熱的能量圖。',
        lessons: [c31, c32, c33],
      },
      {
        id: 'C4', title: '水溶液與酸鹼', codes: 'CJb-Vc-1–3、CJd-Vc-1–4、CJe-Vc-1–2、CEc-Vc-1',
        intro: '溶解度曲線與再結晶、體積莫耳濃度、pH 的對數尺與中和曲線、強酸弱酸、接觸面積與反應速率、氣體性質。',
        lessons: [c41, c42, c43],
      },
      {
        id: 'C5', title: '氧化還原', codes: 'CJc-Vc-1–2',
        intro: '鋅放進硫酸銅：看電子從誰跑到誰、藍色為什麼變淡；金屬活性矩陣與煉鐵的計量。',
        lessons: [c51, c52],
      },
      {
        id: 'C6', title: '分離純化與有機物', codes: 'CCa-Vc-1、CJf-Vc-1–3',
        intro: '蒸餾與分餾的溫度曲線（由理想溶液算出）、色層分析的 Rf、分次萃取；醣類、蛋白質、油脂的縮合，肥皂的微胞與硬水。',
        lessons: [c61, c62],
      },
      {
        id: 'C7', title: '化學與社會、環境', codes: 'CMa-Vc-1、CMb-Vc-1–2、CMc-Vc-1–3、CMe-Vc-1–4、CNa-Vc-1–4、CNc-Vc-1',
        intro: '雨水 pH 由 CO₂ 平衡算出、比較燃料的 CO₂、氯原子連鎖破壞臭氧；淨水流程、重金屬廢水、抗酸劑；碳收支與新興能源。',
        lessons: [c71, c72, c73],
      },
      {
        id: 'CL', title: '化學手操實驗', codes: 'CJd-Vc-1–4、CJa-Vc-3、CJe-Vc-2、CEc-Vc-1、CJf-Vc-1',
        intro: '學測真的考過的實驗：自己滴指示劑、看氣泡冒出來、看牛奶凝成乳酪。每個實驗最後都有「觀念釐清」：先判斷常見說法的對錯，再看為什麼。',
        lessons: [cl1, cl2, cl3],
      },
    ],
  },
  {
    id: 'bio', name: '生物',
    units: [
      {
        id: 'B1', title: '細胞與能量', codes: 'BDa-Vc-1–4、BMb-Vc-1',
        intro: '細胞為什麼這麼小（表面積與擴散）、原核與真核、細胞學說的時間軸；ATP 的能量去向、光合速率與光補償點。',
        lessons: [b11, b12],
      },
      {
        id: 'B2', title: '細胞週期與分裂', codes: 'BDa-Vc-5–9',
        intro: '細胞週期的 DNA 含量曲線；一期一期看有絲分裂與減數分裂（2n = 4）的染色體；2ⁿ 種配子組合。',
        lessons: [b21, b22],
      },
      {
        id: 'B3', title: '遺傳', codes: 'BGa-Vc-1–4、BGa-Vc-7、BMb-Vc-2–3',
        intro: '棋盤方格算出 3 : 1 與 9 : 3 : 3 : 1、用亂數看大樣本的意義；ABO 血型、多基因遺傳；摩根的果蠅與色盲遺傳。',
        lessons: [b31, b32, b33],
      },
      {
        id: 'B4', title: '分子遺傳與生物技術', codes: 'BGa-Vc-5–6、BMc-Vc-1',
        intro: '赫希與蔡斯的標記實驗；自己改一個鹼基，看 mRNA 與胺基酸怎麼變；限制酶切質體、細菌工廠。',
        lessons: [b41, b42],
      },
      {
        id: 'B5', title: '演化與多樣性', codes: 'BGb-Vc-1–5、BMb-Vc-4',
        intro: '樺尺蛾的天擇模擬與小族群的遺傳漂變；用 DNA 差異畫親緣樹、比較分類階層。',
        lessons: [b51, b52],
      },
      {
        id: 'BL', title: '生物手操實驗', codes: 'BDa-Vc-4–7、BGa-Vc-5、CJc-Vc-1、CJf-Vc-1、CJf-Vc-3',
        intro: '顯微鏡下數根尖細胞、一步步萃取奇異果 DNA、用 DCPIP 看光反應。學測愛考的是「每一步為什麼這樣做」和「哪兩組可以比」。',
        lessons: [bl1, bl2, bl3],
      },
    ],
  },
  {
    id: 'earth', name: '地球科學',
    units: [
      {
        id: 'E1', title: '宇宙與天體', codes: 'EEd-Vc-1–4、EFb-Vc-1、EHa-Vc-1',
        intro: '膨脹的宇宙與哈伯定律、星等與恆星的顏色（黑體輻射）、星空的周日與周年運動、太陽星雲說。星軌是把恆星的天球座標換算成臺北看到的位置畫出來的。',
        lessons: [e11, e12, e13],
      },
      {
        id: 'E2', title: '固體地球與板塊', codes: 'EFa-Vc-1–2、EIa-Vc-1–4、EMd-Vc-4',
        intro: '地震波怎麼揭露地球內部（射線一條條追出來、陰影區是算出來的）、從大陸漂移到板塊構造、臺灣兩條方向相反的隱沒帶與地震防災。',
        lessons: [e21, e22, e23],
      },
      {
        id: 'E3', title: '地球的歷史', codes: 'EHa-Vc-2–3、EHb-Vc-1–2',
        intro: '疊置與截切：一個事件一個事件疊出地層剖面；放射性原子一顆顆衰變的半衰期時鐘；地球大氣如何被海洋與生物改造。',
        lessons: [e31, e32],
      },
      {
        id: 'E4', title: '大氣與天氣', codes: 'EFa-Vc-3、EIb-Vc-1–7、EMd-Vc-1–3',
        intro: '大氣分層、飽和水氣量與露點、空氣上升成雲與焚風、三個力決定風向（空氣塊一步步積分）、颱風路徑與聖嬰。',
        lessons: [e41, e42, e43],
      },
      {
        id: 'E5', title: '海洋', codes: 'EFa-Vc-4–5、EIc-Vc-1–4',
        intro: '鹽度的盒子模型、海水溫度剖面、日月合成的潮汐、斯托梅爾風驅環流（為什麼黑潮在西邊又強又窄）、波浪在岬角的折射。',
        lessons: [e51, e52],
      },
      {
        id: 'E6', title: '晝夜、季節與氣候變遷', codes: 'EId-Vc-1、ENa-Vc-1–3、ENb-Vc-1–4',
        intro: '正午太陽高度與晝長、太陽在臺北天空的路徑；冰期與間冰期的海平面、近代暖化、減緩與調適。',
        lessons: [e61, e62],
      },
    ],
  },
  {
    id: 'x', name: '探究與實作',
    units: [
      {
        id: 'X1', title: '探究與實作（跨科）', codes: 'po-Vc-2、pe-Vc-1–2、pa-Vc-1–2、tr-Vc-1、tc-Vc-1、tm-Vc-1、an-Vc-1',
        intro: '用單擺練習一次只改一個變因、為什麼要重複測量；把數據線性化求 g、相關不等於因果、模型的適用範圍。',
        lessons: [x11, x12],
      },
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
