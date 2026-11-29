// tests/content.test.js：課程與練習卷的格式檢查。
// 為什麼要測格式：題目寫錯答案編號、多選題答案超出選項、步驟忘了畫面，都是考前最不想遇到的事。

import { readFileSync } from 'node:fs';
import { test, assert } from './harness.js';
import { SUBJECTS, LESSONS } from '../content/index.js';
import { flatten } from '../ui/practice.js';

const SCOPE = readFileSync(new URL('../docs/SCOPE.md', import.meta.url), 'utf8');
// 學習內容代碼（PKa-Vc-1）或探究與實作的學習表現代碼（pa-Vc-1、tr-Vc-1…）
const CODE = /^([PCBE][A-Z][a-z]|t[ircm]|p[oeac]|a[ihn])-Vc-\d$/;

test('內容｜四科＋探究都在地圖上；每個單元有考點或課', () => {
  const ids = SUBJECTS.map((s) => s.id).join(',');
  assert(ids === 'phy,chem,bio,earth,x', ids);
  for (const s of SUBJECTS) for (const u of s.units) {
    assert(u.id && u.title && u.codes, `${u.id} 缺資料`);
    assert(SCOPE.includes(u.id) && SCOPE.includes(u.title.split('、')[0].split('（')[0]), `${u.id} ${u.title} 沒有寫在 docs/SCOPE.md`);
    if (u.planned) assert(u.points.length >= 2, `${u.id} 要列考點`);
    else assert(u.lessons.length >= 2 && u.lessons.length <= 6, `${u.id} 應有 2–6 課`);
  }
});

test('內容｜每一課的結構：銜接、課綱代碼、2–4 步、重點、考點、3 題測驗', () => {
  const seen = new Set();
  for (const l of LESSONS.values()) {
    assert(!seen.has(l.id), `課程 id 重複：${l.id}`); seen.add(l.id);
    assert(l.title && l.summary && l.minutes > 0, `${l.id} 缺標題/摘要/時間`);
    assert(l.bridge?.known && l.bridge?.added, `${l.id} 缺銜接（學過 → 新增）`);
    assert(l.codes.length >= 1, `${l.id} 缺課綱代碼`);
    for (const c of l.codes) {
      assert(CODE.test(c), `${l.id} 的代碼格式不對：${c}`);
      assert(SCOPE.includes(c.slice(0, 6)), `${l.id} 的代碼 ${c} 不在 SCOPE.md 的範圍裡`);
    }
    assert(l.steps.length >= 2 && l.steps.length <= 4, `${l.id} 要 2–4 步`);
    for (const s of l.steps) assert(s.title && s.html && s.try && typeof s.build === 'function', `${l.id}「${s.title}」缺說明、試試看或畫面`);
    assert(l.keyPoints.length >= 3, `${l.id} 重點太少`);
    assert(l.exam?.tests?.length >= 2 && l.exam?.traps?.length >= 2, `${l.id} 考點（會怎麼考、陷阱）不足`);
    assert(l.quiz.length === 3, `${l.id} 小測驗要剛好 3 題`);
    for (const q of l.quiz) {
      assert(q.q && q.explain, `${l.id} 測驗缺題幹或解釋`);
      if (q.type === 'choice') assert(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${l.id} 選擇題答案超出範圍`);
      else assert(q.type === 'number' && Number.isFinite(q.answer), `${l.id} 數字題答案不是數字`);
    }
  }
  assert(LESSONS.size >= 4, '至少要有 4 課');
});

/** 檢查一題練習題。 */
function checkItem(lid, it) {
  const where = `${lid} 第 ${it.no} 題`;
  assert(it.q, `${where} 缺題幹`);
  if (it.type === 'single' || it.type === 'multi') {
    assert(it.options.length >= 4 && it.options.length <= 6, `${where} 選項數 ${it.options.length}`);
    assert(new Set(it.options).size === it.options.length, `${where} 有重複的選項`);
    assert(it.explain, `${where} 缺解析`);
  }
  if (it.type === 'single') assert(Number.isInteger(it.answer) && it.answer >= 0 && it.answer < it.options.length, `${where} 單選答案超出範圍`);
  else if (it.type === 'multi') {
    assert(Array.isArray(it.answer) && it.answer.length >= 1 && it.answer.length < it.options.length, `${where} 多選答案數不合理`);
    assert(new Set(it.answer).size === it.answer.length && it.answer.every((j) => Number.isInteger(j) && j >= 0 && j < it.options.length), `${where} 多選答案有誤`);
    assert(it.answer.every((j, i) => i === 0 || j > it.answer[i - 1]), `${where} 多選答案請由小到大寫`);
  } else if (it.type === 'number') assert(Number.isFinite(it.answer) && it.explain, `${where} 數值題答案或解析有誤`);
  else if (it.type === 'written') assert(it.ref && it.rubric?.length >= 1, `${where} 文字題缺參考答案或評分要點`);
  else throw new Error(`${where} 題型不明：${it.type}`);
}

test('內容｜學測練習：每課都有單選、多選、題組，格式正確', () => {
  for (const l of LESSONS.values()) {
    assert(l.practice?.items?.length >= 4, `${l.id} 練習太少`);
    const flat = flatten(l.practice);
    const types = new Set();
    let n = 0;
    for (const e of flat) {
      if (e.group) {
        types.add('group');
        assert(e.group.stem && e.items.length >= 2, `${l.id} 題組至少 2 小題`);
        for (const it of e.items) { checkItem(l.id, it); types.add(it.type); n++; assert(it.no === n, `${l.id} 題號不連續`); }
      } else { checkItem(l.id, e); types.add(e.type); n++; assert(e.no === n, `${l.id} 題號不連續`); }
    }
    for (const t of ['single', 'multi', 'group']) assert(types.has(t), `${l.id} 缺 ${t} 題型`);
    assert(n >= 5, `${l.id} 練習至少 5 題（現在 ${n}）`);
  }
});

test('內容｜多選題的正確選項數不全一樣（避免「每題都選 2 個」的猜題空間）', () => {
  const counts = new Set();
  for (const l of LESSONS.values()) for (const e of flatten(l.practice)) for (const it of e.group ? e.items : [e]) if (it.type === 'multi') counts.add(it.answer.length);
  assert(counts.size >= 2, `多選題的應選數只有 ${[...counts]}`);
});

test('內容｜單選題的正確答案不要都在同一個位置', () => {
  const pos = [];
  for (const l of LESSONS.values()) for (const e of flatten(l.practice)) for (const it of e.group ? e.items : [e]) if (it.type === 'single') pos.push(it.answer);
  const share = Math.max(...[0, 1, 2, 3, 4].map((k) => pos.filter((p) => p === k).length)) / pos.length;
  assert(share <= 0.5, `單選答案有 ${Math.round(share * 100)}% 在同一個位置`);
});
