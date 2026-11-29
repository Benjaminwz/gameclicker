// content/physics/extra/index.js：把雲端版物理課的「獨有步驟」與「111–115 歷屆考點」接到本機版的物理課上。
//
// 為什麼這樣做：兩個工作階段各自寫了一套物理（本機版 15 課、雲端版 11 課），合併時以本機版為主，
// 避免同一個主題有兩課。雲端版裡本機版沒有、而且歷屆常考的步驟（數量級估算、v–t 圖、合力方向、
// 衛星比較、感應電流圖、讀卡機與無線充電、起重機能量帳、水力潮汐估算、冰箱 COP、α β γ 衰變、
// 能隙、氦原子內的力）在這裡接上去；本機版的課程檔保持原樣，以後兩邊要再同步比較容易。
// 雲端版的課程檔放在同一個資料夾，只當作步驟與清單的來源，沒有登記進地圖。

import c11 from './p1-1.js';
import c21 from './p2-1.js';
import c22 from './p2-2.js';
import c41 from './p4-1.js';
import c42 from './p4-2.js';
import c51 from './p5-1.js';
import c52 from './p5-2.js';
import c53 from './p5-3.js';
import c61 from './p6-1.js';
import c62 from './p6-2.js';
import c63 from './p6-3.js';

/** 從雲端版某課的歷屆清單挑出指定題號（不給 codes 就全部）。 */
const pick = (lesson, codes) => (lesson.exam.past ?? []).filter(([c]) => !codes || codes.includes(c));

/** 本機版課程 id → 要接上的步驟、歷屆清單。 */
export const PLAN = {
  'P1-1': { steps: [c11.steps[2]], past: pick(c11, ['111-58', '115-15', '114-47', '115-1', '114-22', '114-20、21']) },
  'P1-2': { steps: [], past: pick(c11, ['112-30', '112-28', '111-9']) },
  'P2-1': { steps: [c21.steps[1]], past: pick(c21, ['112-33']) },
  'P2-2': { steps: [c21.steps[2]], past: pick(c21, ['115-10', '115-11', '113-27', '113-26', '111-2', '111-1']) },
  'P2-3': { steps: [], past: pick(c21, ['112-36']) },
  'P2-4': { steps: [c22.steps[2]], past: pick(c22) },
  'P4-1': { steps: [], past: pick(c41) },
  'P4-2': { steps: [c42.steps[1]], past: pick(c42).filter(([c]) => !['114-27', '111-6'].includes(c)) },
  'P4-3': { steps: [c42.steps[2]], past: pick(c42, ['114-27', '111-6']) },
  'P5-1': { steps: [c51.steps[0], c51.steps[1]], past: pick(c51) },
  'P5-2': { steps: [c52.steps[2]], past: pick(c52) },
  'P5-3': { steps: [c53.steps[1]], past: pick(c53) },
  'P6-1': { steps: [c61.steps[1]], past: pick(c61) },
  'P6-2': { steps: [], past: pick(c62) },
  'P6-3': { steps: [c63.steps[2]], past: pick(c63) },
};

/** 把 PLAN 套到本機版的課程物件上（每課最多 4 步；已經套過就不再套）。 */
export function augment(lessons) {
  for (const l of lessons) {
    const plan = PLAN[l.id];
    if (!plan || l._augmented) continue;
    for (const s of plan.steps) if (l.steps.length < 4) l.steps.push(s);
    if (plan.past.length) l.exam = { ...l.exam, past: [...(l.exam.past ?? []), ...plan.past] };
    l._augmented = true;
  }
}
