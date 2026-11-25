// tests/scoring.test.js：計分規則要和大考中心的原文一致（docs/SCOPE.md §1.1）。

import { test, assert, near } from './harness.js';
import { scoreSingle, scoreMulti, scoreNumber, scoreRubric, starsFor, explainMulti } from '../ui/scoring.js';

test('計分｜單選：對得 2 分；錯、未作答 0 分（不倒扣）', () => {
  assert(scoreSingle(2, 2).score === 2);
  assert(scoreSingle(1, 2).score === 0);
  assert(scoreSingle(null, 2).score === 0 && scoreSingle(null, 2).blank);
});

test('計分｜多選 n = 5、每題 2 分：錯 0/1/2/3 個 → 2、1.2、0.4、0（大考中心公式 (n − 2k)/n）', () => {
  const ans = [0, 2]; // 正確答案 AC
  near(scoreMulti([0, 2], ans, 5).score, 2);
  near(scoreMulti([0], ans, 5).score, 1.2, 1e-12, '漏選一個');
  near(scoreMulti([0, 2, 4], ans, 5).score, 1.2, 1e-12, '多選一個');
  near(scoreMulti([0, 1, 2, 4], ans, 5).score, 0.4, 1e-12, '多選兩個');
  near(scoreMulti([1], ans, 5).score, 0, 1e-12, '錯 3 個（漏 A、漏 C、多 B）→ 0');
  near(scoreMulti([1, 3, 4], ans, 5).score, 0, 1e-12, '錯 5 個 → 低於 0 以 0 計');
});

test('計分｜多選：全部沒作答 0 分（即使只錯 2 個也一樣）', () => {
  const r = scoreMulti([], [0, 1], 5);
  assert(r.blank && r.score === 0, '所有選項均未作答 → 0 分');
  assert(r.k === 2, `k 應為 2（漏選 2 個），得到 ${r.k}`);
});

test('計分｜多選 n = 4、n = 6 也照公式', () => {
  near(scoreMulti([0], [0, 1], 4).score, 2 * (4 - 2) / 4);
  near(scoreMulti([0, 1, 2], [0, 1], 6).score, 2 * (6 - 2) / 6);
});

test('計分｜多選的說明文字', () => {
  assert(explainMulti(scoreMulti([0], [0, 2], 5), 5).includes('1.2'), '應寫出 1.2 分');
  assert(explainMulti(scoreMulti([], [0], 5), 5).includes('沒作答'));
});

test('計分｜數值題在容許誤差內給分；自評依勾選比例', () => {
  assert(scoreNumber(3.98, 4).correct && !scoreNumber(4.2, 4).correct);
  assert(scoreNumber(null, 4).score === 0);
  near(scoreRubric(2, 3, 3).score, 2);
});

test('計分｜星星：50% ★、80% ★★、滿分 ★★★', () => {
  assert(starsFor(0, 10) === 0 && starsFor(5, 10) === 1 && starsFor(8, 10) === 2 && starsFor(9.99, 10) === 2 && starsFor(10, 10) === 3);
  assert(starsFor(1.2 + 0.4 + 2 + 2 + 2 + 0.4, 10) === 2, '浮點累加 8.0 仍要算 ★★');
});
