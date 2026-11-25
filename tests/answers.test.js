// tests/answers.test.js：每一題「數字答案」都用 sim/waves.js 獨立重算一次。
// 為什麼：考前複習最糟的事，就是標準答案寫錯。課程檔裡的答案和這裡的重算只要對不上，測試就失敗。
// 另外：只要有任何一題數字題「沒有」寫重算，測試也會失敗——新增題目時不會漏掉。
// 一些靠計算決定的選擇題（例如「節線還是腹線」「哪一條是紅光」）也在這裡重算。

import { test, assert, near } from './harness.js';
import { LESSONS } from '../content/index.js';
import { flatten } from '../ui/practice.js';
import * as W from '../sim/waves.js';
import { FIG as F1 } from '../content/physics/p3-1.js';
import { GALAXY } from '../content/physics/p3-2.js';
import { FIG as F4 } from '../content/physics/p3-4.js';
import { FIG as F5 } from '../content/physics/p3-5.js';
import { GIVEN } from '../content/physics/p3-6.js';

const DEG = Math.PI / 180;

/** 數值找函式的相鄰兩個波峰距離（從圖「讀」出波長或週期）。 */
function peakSpacing(fn, from, to, steps = 100000) {
  const pk = [];
  let a = fn(from), b = fn(from + (to - from) / steps);
  for (let i = 2; i <= steps; i++) {
    const c = fn(from + ((to - from) * i) / steps);
    if (b > a && b >= c) pk.push(from + ((to - from) * (i - 1)) / steps);
    a = b; b = c;
  }
  assert(pk.length >= 2, '圖上找不到兩個波峰');
  return pk[1] - pk[0];
}

/** 數值找 y > 0 的第一個暗點（強度 < 1e-6）。 */
function firstZero(fn, to, steps = 400000) {
  for (let i = 1; i <= steps; i++) { const y = (to * i) / steps; if (fn(y) < 1e-6) return y; }
  return null;
}

// key：`${課程 id}:quiz${第幾題}` 或 `${課程 id}:${練習題 key}`
const NUMBER = {
  'P3-1:quiz0': () => W.wavelength(343, 440),
  'P3-1:p0.0': () => {
    // 直接從題組的兩張圖「讀」：甲圖的波峰間距 = λ，乙圖的波峰間距 = T
    const k = 2 * Math.PI / F1.lambda, w = 2 * Math.PI / F1.T;
    const lam = peakSpacing((x) => -F1.A * Math.sin(k * x), 0, 1.6);
    const T = peakSpacing((t) => F1.A * Math.sin(w * t - k * F1.xP), 0, 0.4);
    return W.waveSpeed(1 / T, lam);
  },
  'P3-1:p3': () => W.wavelength(340, 20000) * 100,
  'P3-3:quiz1': () => Math.sin(W.refractAngle(30 * DEG, 1, 1 / 1.5)),
  'P3-3:p3.1': () => W.waveSpeedFromAngles(Math.asin(0.8), Math.asin(0.6), 1),
  'P3-3:p4': () => 600 * (W.wavelength(W.C / 1.5, 5e14) / W.wavelength(W.C, 5e14)),
  'P3-4:quiz2': () => W.nodalLines(5, 2),
  'P3-4:p1': () => W.nodalLines(9, 2),
  'P3-5:quiz2': () => W.wavelength(340, 425),
  'P3-5:p3.1': () => {
    // 從甲的強度曲線找第一暗紋，全寬 = 2 倍（mm）
    const I = (ymm) => { const y = ymm * 1e-3; return W.singleSlitEnvelope(y / Math.hypot(y, F5.L), F5.lambda, F5.aA); };
    return 2 * firstZero(I, 40);
  },
  'P3-6:quiz1': () => W.wavelength(3e8, 100e6),
  'P3-6:p2': () => W.wavelength(3.0e8, 2.45e9) * 100,
  'P3-6:p3.0': () => W.cFrom(GIVEN.mu0, GIVEN.eps0),
};

/** 由計算決定答案的選擇題：回傳應該的答案（選項編號或編號陣列）。 */
const CHOICE = {
  'P3-1:quiz1': () => { const r = W.wavelength(1, 2) / W.wavelength(1, 1); return [2, 1, 0.5, 0.25].indexOf(r) === 2 ? 2 : -1; },
  'P3-1:p0.2': () => { const v = F1.lambda / F1.T; return W.wavelength(v, 2 / F1.T) === 0.4 ? 1 : -1; },
  'P3-2:p3.0': () => (W.redshift(656.3e-9, GALAXY.A) > 656.3e-9 ? 1 : 0),
  'P3-2:p3.1': () => {
    const ans = [];
    if (W.redshift(656.3e-9, GALAXY.B) < 656.3e-9) ans.push(0);                  // 乙藍移
    if (W.C / W.redshift(656.3e-9, GALAXY.A) > W.C / 656.3e-9) ans.push(1);      // 甲頻率較高？
    if (Math.abs(GALAXY.A) > Math.abs(GALAXY.B)) ans.push(2);                     // 甲速率較大
    return ans;
  },
  'P3-3:quiz0': () => (W.waveSpeedFromAngles(40 * DEG, W.refractAngle(40 * DEG, 1, 1 / 1.33), 1) < 1 ? 1 : 0),
  'P3-3:p3.0': () => (W.corpuscularSpeed(53 * DEG, W.refractAngle(53 * DEG, 1, 1 / 1.33), 1) > 1 ? 0 : 1),
  'P3-4:quiz0': () => (W.interferenceKind(13 - 10, 2).kind === 'min' ? 1 : 0),
  'P3-4:p0': () => [1, 1.5, 2, 0, 0.75].findIndex((m) => W.interferenceKind(m, 1).kind === 'min'),
  'P3-4:p3.0': () => (W.fringeSpacing(F4.red, F4.L, F4.d) > W.fringeSpacing(F4.blue, F4.L, F4.d) ? 0 : 1),
  'P3-5:quiz0': () => { const r = [1 / 10, 2 / 2, 2 / 20]; return r.indexOf(Math.max(...r)); },
  'P3-5:p3.0': () => (F5.aB < F5.aA ? 1 : 0),
  'P3-6:quiz2': () => {
    const order = ['micro', 'ir', 'uv', 'xray'].map((id) => W.BANDS.findIndex((b) => b.id === id));
    return order.every((v, i) => i === 0 || v < order[i - 1]) ? 0 : -1; // BANDS 由短到長排，所以長到短的索引要遞減
  },
};

function eachQuestion(fn) {
  for (const l of LESSONS.values()) {
    l.quiz.forEach((q, k) => fn(l, `quiz${k}`, q.type === 'choice' ? { ...q, type: 'quizchoice' } : q));
    for (const e of flatten(l.practice)) for (const it of e.group ? e.items : [e]) fn(l, it.key, it);
  }
}

test('答案｜每一題數字題都有獨立重算，而且重算結果和標準答案一致', () => {
  let n = 0;
  eachQuestion((l, key, q) => {
    if (q.type !== 'number') return;
    const id = `${l.id}:${key}`;
    assert(NUMBER[id], `${id} 是數字題，但 tests/answers.test.js 沒有它的重算`);
    const v = NUMBER[id]();
    // 標準答案要非常接近重算值（從圖讀數的題目，允許到題目本身的容許誤差的一半）
    near(q.answer, v, q.tol ? q.tol / 2 : 1e-6, `${id}：`);
    // 而且重算值一定要被判為「答對」
    near(v, q.answer, q.tol ?? 0.02, `${id}（容許誤差）：`);
    n++;
  });
  assert(n === Object.keys(NUMBER).length, `重算表有 ${Object.keys(NUMBER).length} 筆，但只對到 ${n} 題（是不是有題目改了位置？）`);
});

test('答案｜由計算決定的選擇題，重算的答案和標準答案一致', () => {
  const found = new Set();
  eachQuestion((l, key, q) => {
    const id = `${l.id}:${key}`;
    if (!CHOICE[id]) return;
    found.add(id);
    const want = CHOICE[id]();
    const have = q.answer;
    assert(JSON.stringify(want) === JSON.stringify(have), `${id}：重算 ${JSON.stringify(want)}，標準答案 ${JSON.stringify(have)}`);
  });
  for (const id of Object.keys(CHOICE)) assert(found.has(id), `${id} 找不到這一題（題目位置變了？）`);
});

test('答案｜題組圖的數字和題目敘述一致（P3-4 紅藍間距、P3-5 第一暗紋）', () => {
  near(W.fringeSpacing(F4.red, F4.L, F4.d) * 1e3, 3.25, 1e-9);
  near(W.fringeSpacing(F4.blue, F4.L, F4.d) * 1e3, 2.25, 1e-9);
  near(F5.L * Math.tan(W.firstMinAngle(F5.lambda, F5.aA)) * 1e3, 12, 1e-3);
  near(F5.L * Math.tan(W.firstMinAngle(F5.lambda, F5.aB)) * 1e3, 24, 1e-3);
});
