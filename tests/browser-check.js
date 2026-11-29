// tests/browser-check.js：在瀏覽器裡自動走過每一課的每一步、每一份練習卷（開發用，不會放進 App）。
// 用法（瀏覽器主控台）：
//   const m = await import('/tests/browser-check.js');
//   await m.checkLessons(['P2-1', 'P2-2'])   → 每一步：有沒有出錯、畫布有沒有畫東西、讀數
//   await m.checkPractice(['P2-1'])          → 用標準答案作答，確認自動批改都拿滿分
// 畫面在背景時瀏覽器會降速，所以用 anim.advance(秒) 直接推進物理時間。

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const errs = [];
if (!window.__checkHooked) {
  window.__checkHooked = true;
  addEventListener('error', (e) => errs.push(e.message));
  addEventListener('unhandledrejection', (e) => errs.push(String(e.reason)));
}

/** 畫布上「不是背景色」的像素比例（太小代表可能沒畫出東西）。 */
function ink(cv) {
  const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
  let n = 0;
  for (let i = 0; i < d.length; i += 16) if (Math.abs(d[i] - d[0]) + Math.abs(d[i + 1] - d[1]) + Math.abs(d[i + 2] - d[2]) > 30) n++;
  return +(n / (d.length / 16)).toFixed(3);
}

export async function checkLessons(ids, { seconds = 3 } = {}) {
  const out = {};
  for (const id of ids) {
    location.hash = `#/learn/${id}`;
    await sleep(500);
    const start = [...document.querySelectorAll('button')].find((b) => b.textContent === '開始學');
    if (start) { start.click(); await sleep(300); }
    for (let k = 0; k < 6; k++) { const prev = document.querySelector('.lesson-nav .btn'); if (!prev || prev.disabled) break; prev.click(); await sleep(200); }
    const steps = [];
    for (let i = 0; i < 6; i++) {
      const anims = [...(globalThis.__gsatAnims || [])];
      for (const a of anims) a.advance(seconds);
      await sleep(60);
      const canv = [...document.querySelectorAll('.stage canvas, .stage svg')];
      const inks = canv.map((cv) => (cv.tagName === 'CANVAS' ? ink(cv) : 1));
      const warn = document.querySelector('.stage .warn-line')?.textContent ?? null;
      steps.push({ i, title: document.querySelector('.step h2')?.textContent, ok: !(warn && warn.includes('出錯')) && inks.every((v) => v > 0.005), inks, warn });
      const next = document.querySelector('.lesson-nav .btn.primary');
      if (!next || next.textContent.includes('測驗')) break;
      next.click(); await sleep(300);
    }
    out[id] = steps;
  }
  const bad = Object.entries(out).flatMap(([id, st]) => st.filter((s) => !s.ok).map((s) => `${id} 步驟 ${s.i + 1}：${s.title}（ink ${s.inks}，${s.warn ?? ''}）`));
  return { bad, errors: [...errs], steps: Object.fromEntries(Object.entries(out).map(([id, st]) => [id, st.length])) };
}

export async function checkPractice(ids) {
  const { LESSONS } = await import('/content/index.js');
  const { flatten } = await import('/ui/practice.js');
  const out = {};
  for (const id of ids) {
    location.hash = `#/practice/${id}`;
    await sleep(500);
    const flat = flatten(LESSONS.get(id).practice).flatMap((e) => (e.group ? e.items : [e]));
    const boxes = [...document.querySelectorAll('.item')];
    flat.forEach((it, i) => {
      const b = boxes[i];
      if (it.type === 'single') b.querySelectorAll('.options input')[it.answer].click();
      else if (it.type === 'multi') it.answer.forEach((j) => b.querySelectorAll('.options input')[j].click());
      else if (it.type === 'number') b.querySelector('input').value = String(it.answer);
      else if (it.type === 'written') b.querySelector('textarea').value = 'x';
    });
    document.querySelector('.total .btn.primary').click();
    await sleep(150);
    const bad = flat.map((it, i) => ({ t: it.type, s: boxes[i].querySelector('.item-score').textContent, no: i + 1 }))
      .filter((r) => r.t !== 'written' && !/^(\d+(\.\d+)?) \/ \1 分$/.test(r.s));
    out[id] = { items: flat.length, figures: document.querySelectorAll('.figure svg, .figure table').length, bad };
  }
  try { localStorage.removeItem('gsat-science:v1'); } catch { /* 測完清掉，不留假成績 */ }
  return { out, errors: [...errs] };
}
