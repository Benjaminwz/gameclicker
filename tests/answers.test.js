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
import * as P from '../sim/phys.js';
import { SCOOTER } from '../content/physics/p2-1.js';
import { SAT } from '../content/physics/p2-2.js';
import { HYD } from '../content/physics/p4-1.js';
import { DAM, TIDE } from '../content/physics/p5-1.js';
import { FRIDGE, ICE } from '../content/physics/p5-2.js';
import { REACTOR } from '../content/physics/p5-3.js';
import { GAP } from '../content/physics/p6-1.js';
import { ATOM } from '../content/physics/p6-2.js';
import { HE } from '../content/physics/p6-3.js';
import { FIELD } from '../content/lab/bl-1.js';
import { STRAND } from '../content/lab/bl-2.js';
import { OBS } from '../content/lab/cl-1.js';
import { DESIGN, diff } from '../content/lab/cl-3.js';
import * as L from '../ui/widgets/lab.js';

// 物理 P1、P2、P4–P6：題目給的常數是四捨五入過的（k = 9.0×10⁹、e = 1.6×10⁻¹⁹、hc ≈ 1240 eV·nm），
// 標準答案要照「題目給的數字」算；這裡用另一條路（sim/phys.js 的函式或從頭列式）重算一次。
const k9 = 9.0e9, e16 = 1.6e-19, h663 = 6.63e-34, c3 = 3.0e8;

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
  // P1-1
  'P1-1:quiz2': () => P.AU_LIGHT_S * 0.5,
  'P1-1:p3': () => P.AU_LIGHT_S * 4.2,
  'P1-1:p4.2': () => 1e-15 / 1e-10 * 100 * 100,
  // P2-1：v–t 圖用 sim 的分段函式重算斜率
  'P2-1:quiz1': () => 6 / 2,
  'P2-1:p0.1': () => Math.abs(P.forceFromDv(SCOOTER.m, P.vtAt(SCOOTER.pts, 16).v, P.vtAt(SCOOTER.pts, 20).v, 4)),
  'P2-1:p4': () => Math.abs(P.forceFromDv(60, P.kmh(72), 0, 0.1)),
  // P2-2
  'P2-2:quiz2': () => P.surfaceG(0.5 * P.M_EARTH, 0.5 * P.R_EARTH) / P.surfaceG(P.M_EARTH, P.R_EARTH),
  'P2-2:p0': () => P.surfaceG(8 * P.M_EARTH, 2 * P.R_EARTH) / P.surfaceG(P.M_EARTH, P.R_EARTH),
  'P2-2:p2.1': () => P.orbitRadius(P.M_EARTH, SAT.Tb * 60) / P.orbitRadius(P.M_EARTH, SAT.Ta * 60),
  // P4-1
  'P4-1:quiz2': () => 0.01 / 2e-6,
  'P4-1:p1.0': () => P.coulomb(P.E_CHARGE, P.E_CHARGE, HYD.r),   // 用精確常數，差異在 tol 以內
  'P4-1:p5': () => k9 * Math.pow(1e-6, 2) / Math.pow(3e-2, 2),
  // P5-1
  'P5-1:quiz0': () => P.potential(2, 5, 10),
  'P5-1:p0': () => P.speedFromKE(900, 1.8e5),
  'P5-1:p1.0': () => P.potential(1, DAM.h, 10),
  'P5-1:p1.1': () => DAM.eta * DAM.Q * 1000 * 10 * DAM.h / 1e6,
  'P5-1:p4': () => TIDE.eta * TIDE.V * 1000 * 10 * TIDE.h / P.KWH,
  // P5-2
  'P5-2:quiz0': () => P.kelvin(27),
  'P5-2:p2.0': () => FRIDGE.cop * 3.6e6,
  'P5-2:p2.1': () => (FRIDGE.cop + 1) * 3.6e6,
  'P5-2:p4': () => ICE.P * ICE.t / ICE.L,
  // P5-3：題目給 c = 3 × 10⁸
  'P5-3:quiz0': () => 1e-28 * c3 ** 2,
  'P5-3:p1.0': () => REACTOR.dm * c3 ** 2,
  'P5-3:p1.1': () => REACTOR.P / REACTOR.eta / (REACTOR.dm * c3 ** 2),
  // P6-1
  'P6-1:quiz1': () => 2 * e16,
  'P6-1:p1': () => h663 * c3 / 500e-9 / e16,
  'P6-1:p2.0': () => h663 * c3 / (GAP * e16) * 1e9,
  'P6-1:p5': () => 6.6e-19 / 6.6e-34,
  // P6-2：題目給 hc ≈ 1240 eV·nm
  'P6-2:quiz1': () => 1240 / 2.0,
  'P6-2:p1': () => 1240 / 2.1,
  'P6-2:p3.1': () => 1240 / (ATOM[3].E - ATOM[1].E),
  // 化學、生物手操實驗
  'CL-1:quiz1': () => -Math.log10(1e-4),
  'CL-1:p1': () => -Math.log10(0.001),
  'CL-1:p4': () => 10 ** 2,
  'CL-2:quiz1': () => 0.020 * (1 / 2),
  'CL-2:p0': () => 0.020 * 1.0 * 0.5 * 24500,
  'CL-2:p1.1': () => 0.88 * 0.020 * 0.5 * 24500,
  'CL-3:quiz0': () => 10 ** (6 - 5),
  'CL-3:p0': () => 10 ** 2,
  'BL-1:quiz2': () => 20 * 10 / 200,
  'BL-1:p0.0': () => FIELD.cycleH * 60 * FIELD.counts[2] / FIELD.n,
  'BL-2:p3.1': () => { const pair = { A: 'T', T: 'A', C: 'G', G: 'C' }; let g = 0; for (const b of STRAND) { if (b === 'G') g++; if (pair[b] === 'G') g++; } return g; },
  'BL-3:quiz2': () => (Math.log(2) / (L.DCPIP_K * 2)) / (Math.log(2) / L.DCPIP_K),
  'BL-3:p0.2': () => { const k2 = L.DCPIP_K * 1, k5 = L.DCPIP_K * 0.5; return 10 * k2 / k5; },
  // P6-3
  'P6-3:p2.0': () => P.coulomb(P.E_CHARGE, P.E_CHARGE, HE.rNuc),  // 用精確常數，差異在 tol 以內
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
  // 物理 P1–P6：由計算決定的選擇題
  'P2-1:p0.0': () => {
    const segs = [0, 1, 2].map((i) => P.segAcc(SCOOTER.pts, i));
    const total = [0, 1, 2].reduce((x, i) => x + P.segDisp(SCOOTER.pts, i), 0);
    const ok = [Math.abs(segs[0]) > Math.abs(segs[2]), P.segDisp(SCOOTER.pts, 0) === 72, false, total === 168, segs[1] === 0];
    return ok.indexOf(true);
  },
  'P2-1:p3': () => ['1/2', '1', '4', '2', '16'].indexOf(String(Math.sqrt(4))),
  'P2-2:p5': () => ['2', '4', '8', '16', '64'].indexOf(String(Math.pow(4, 1.5))),
  'P4-1:p0': () => { const r = (2 * 2) / (2 * 2); return ['0.25', '0.5', '1', '2', '4'].indexOf(String(r)); },
  'P5-2:p0': () => ['12.1', '2', '0.5', '1.1'].indexOf(String(P.kelvin(327) / P.kelvin(27))),
  'P6-2:p0': () => { const nm = P.hLine(3, 2) * 1e9; return nm > 620 && nm < 750 ? 2 : -1; },
  'P6-2:p3.0': () => {
    const pairs = [[4, 3], [3, 2], [2, 1], [4, 1], [3, 1]].map(([a, b]) => ATOM[a - 1].E - ATOM[b - 1].E);
    return pairs.indexOf(Math.max(...pairs));
  },
  'P6-2:p5': () => { const nm = [3, 4, 5, 6].map((n) => P.hLine(n, 2)); return nm.indexOf(Math.min(...nm)); },
  'P6-3:p2.2': () => {
    const jia = P.coulomb(P.E_CHARGE, P.E_CHARGE, HE.rNuc), yi = P.gravity(P.M_N, P.M_N, HE.rNuc), bing = P.coulomb(P.E_CHARGE, P.E_CHARGE, HE.rAtom);
    return jia > bing && bing > yi ? 2 : -1;
  },
  // 手操實驗：由模型決定的選擇題
  'CL-1:p0.0': () => { const ranges = Object.entries(OBS).map(([k, [ind, w]]) => [k, L.rangeFrom(L.INDICATORS.find((i) => i.id === ind), w)]); const top = ranges.reduce((a, b) => (b[1][1] < a[1][1] ? b : a)); return ['甲', '乙', '丙', '丁', '戊'].indexOf(top[0]); },
  'CL-1:p2': () => { const res = ['pp', 'mo', 'btb', 'mr', 'pr'].map((id) => L.indicatorColor(L.INDICATORS.find((i) => i.id === id), 7.0)); return res.findIndex((r) => r.text === '綠色'); },
  'CL-3:p2.0': () => ['1、2、4', '1、3、7', '2、4、7', '1、5、6', '3、7'].findIndex((s) => { const g = s.split('、').map(Number).map((n) => DESIGN[n - 1]); return g.every((r) => g.every((q) => diff(r, q).every((k) => k === 'temp'))); }),
  'CL-3:p2.2': () => [[1, 7], [1, 5], [2, 7], [4, 6], [1, 6]].map(([a, b]) => diff(DESIGN[a - 1], DESIGN[b - 1]).length > 1).flatMap((bad, i) => (bad ? [i] : [])),
  'BL-3:p0.1': () => {
    const at = (id) => L.dcpipReduced(L.DCPIP_TUBES[id - 1], 30);
    const ok = [at(1) < 0.05, at(2) > 0.9, at(3) < 0.05, at(4) > 0.9, at(5) < at(2)];
    return ok.flatMap((v, i) => (v ? [i] : []));
  },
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
