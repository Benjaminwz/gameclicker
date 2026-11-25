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
