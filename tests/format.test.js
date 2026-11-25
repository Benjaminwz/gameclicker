// tests/format.test.js：數字題要讀得懂考試時的寫法。

import { test, assert, near } from './harness.js';
import { parseNum, sci } from '../ui/format.js';

test('讀數字｜3×10^8、3x10^8、3e8、3×10⁸、3*10^(8) 都是 3e8', () => {
  for (const s of ['3×10^8', '3x10^8', '3e8', '3×10⁸', '3*10^(8)', ' 3 × 10^8 ']) near(parseNum(s), 3e8, 1e-12, s);
});

test('讀數字｜負號、全形、千分位、10^-3', () => {
  near(parseNum('−3'), -3);
  near(parseNum('０．５'), 0.5);
  near(parseNum('1,000'), 1000);
  near(parseNum('2.5×10⁻³'), 2.5e-3);
  near(parseNum('10^-3'), 1e-3);
  assert(parseNum('abc') === null && parseNum('') === null && parseNum(null) === null);
});

test('科學記號｜sci', () => {
  assert(sci(2.998e8) === '3 × 10⁸', sci(2.998e8));
  assert(sci(2.998e8, 4) === '2.998 × 10⁸', sci(2.998e8, 4));
  assert(sci(0.5) === '0.5');
});
