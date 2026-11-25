// tests/harness.js：超小型測試工具（不用安裝任何套件；改寫自 amp-quest）。用法見 tests/run.js。

const tests = [];

export function test(name, fn) {
  tests.push({ name, fn });
}

export function assert(cond, msg = '條件不成立') {
  if (!cond) throw new Error(msg);
}

/** 檢查 actual 和 expected 的相對誤差（expected 接近 0 時改用絕對誤差）。 */
export function near(actual, expected, tol = 1e-6, msg = '') {
  const scale = Math.max(Math.abs(expected), 1e-12);
  const ok = Math.abs(actual - expected) <= tol * scale || Math.abs(actual - expected) <= 1e-12;
  if (!ok) throw new Error(`${msg} 預期 ${expected}，得到 ${actual}`);
}

export async function runAll() {
  let pass = 0, fail = 0;
  for (const t of tests) {
    try {
      await t.fn();
      console.log(`  ✓ ${t.name}`);
      pass++;
    } catch (e) {
      console.log(`  ✗ ${t.name}\n      ${e.message}`);
      fail++;
    }
  }
  console.log(`\n通過 ${pass}、失敗 ${fail}`);
  return fail;
}
