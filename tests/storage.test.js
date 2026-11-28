// tests/storage.test.js：進度碼要能在裝置之間完整搬過去，壞掉的碼不能把進度弄壞。

import { test, assert } from './harness.js';
import { exportCode, importCode, replaceState } from '../ui/storage.js';

const sample = () => ({
  version: 1,
  lessons: { 'P3-1': { status: 'done', step: 2, quizScore: 3, at: 1 } },
  practice: { 'P3-4': { best: { score: 18.4, max: 24, stars: 1, at: 2 }, attempts: 2, last: null, wrong: ['3', '7b'] } },
  lastRoute: '#/learn/P3-1',
});

test('進度碼｜匯出再讀入，課程和練習紀錄完全一樣（中文也沒問題）', () => {
  const s = sample();
  s.lessons['P3-1'].note = '波長λ與頻率';
  const back = importCode(exportCode(s));
  assert(back, '讀不回來');
  assert(JSON.stringify(back.lessons) === JSON.stringify(s.lessons), '課程紀錄不同');
  assert(JSON.stringify(back.practice) === JSON.stringify(s.practice), '練習紀錄不同');
  assert(back.lastRoute === null, '不搬「上次看到哪一頁」');
});

test('進度碼｜壞掉、空白、別的東西都回傳 null', () => {
  for (const bad of ['', 'hello', 'GSAT1:', 'GSAT1:@@@', 'GSAT1:' + btoa('{"version":2,"lessons":{},"practice":{}}'), 'GSAT1:' + btoa('null')]) {
    assert(importCode(bad) === null, `應該拒絕：${bad}`);
  }
});

test('進度碼｜換進同一個 state 物件（其他畫面拿著同一個參考）', () => {
  const s = sample();
  const ref = s;
  replaceState(s, importCode(exportCode({ version: 1, lessons: {}, practice: { X: { best: null, attempts: 1, last: null, wrong: [] } } })));
  assert(ref === s && Object.keys(s.lessons).length === 0 && s.practice.X.attempts === 1, '沒有原地換掉');
});

import { mergeStates, sameProgress } from '../ui/storage.js';

test('合併進度｜兩台裝置各做一部分：課程取較多的進度，練習取最佳成績與最近的錯題', () => {
  const phone = { version: 1, lessons: { 'P3-1': { status: 'done', step: 2, quizScore: 3, at: '2026-11-20T10:00:00Z' }, 'P4-2': { status: 'learning', step: 1, at: '2026-11-21T10:00:00Z' } },
    practice: { 'P3-1': { best: { score: 10, max: 20, stars: 1, at: '2026-11-20T10:00:00Z' }, attempts: 1, last: { score: 10, max: 20, at: '2026-11-20T10:00:00Z' }, wrong: ['p1', 'p2'] } } };
  const pc = { version: 1, lessons: { 'P4-2': { status: 'tested', step: 0, quizScore: 3, at: '2026-11-19T10:00:00Z' }, 'P6-3': { status: 'skipped', at: '2026-11-22T10:00:00Z' } },
    practice: { 'P3-1': { best: { score: 18, max: 20, stars: 2, at: '2026-11-18T10:00:00Z' }, attempts: 3, last: { score: 12, max: 20, at: '2026-11-22T09:00:00Z' }, wrong: ['p4'] } } };
  const m = mergeStates(phone, pc);
  assert(m.lessons['P3-1'].status === 'done' && m.lessons['P4-2'].status === 'tested' && m.lessons['P6-3'].status === 'skipped', '課程狀態不該倒退');
  const p = m.practice['P3-1'];
  assert(p.best.score === 18 && p.attempts === 3, '最佳成績與次數取大的');
  assert(JSON.stringify(p.wrong) === '["p4"]' && p.last.score === 12, '錯題取最近做的那一份');
  assert(sameProgress(mergeStates(m, phone), m) && sameProgress(mergeStates(pc, m), m), '再合併一次不會變（冪等）');
});
