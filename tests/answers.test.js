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
import * as M from '../sim/mechanics.js';
import * as E from '../sim/electro.js';
import * as EA from '../sim/earth.js';
import { toHorizon } from '../content/earth/e1-3.js';
import * as CH from '../sim/chem.js';
import { REACTIONS, balanced } from '../content/chem/c3-1.js';
import { bond } from '../content/chem/c2-1.js';
import { FIELD } from '../content/lab/bl-1.js';
import { STRAND } from '../content/lab/bl-2.js';
import { OBS } from '../content/lab/cl-1.js';
import { DESIGN, diff } from '../content/lab/cl-3.js';
import * as L from '../ui/widgets/lab.js';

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
  // ── P2 力與運動 ──
  'P2-1:quiz1': () => { const t = M.fall(19.6, { m: 1, area: 1, rho: 0, g: 9.8, dt: 1e-6 }).t; return Math.abs(t - 2) < 1e-3 ? 19.6 : NaN; }, // 真空落下 19.6 m 要 2 s
  'P2-1:p2.1': () => (2 * 0.10) / 0.5 ** 2,                       // 表上 0.5 s 走 10 cm → a = 2s/t²
  'P2-2:quiz0': () => 6 / 2,
  'P2-2:p2.0': () => 0.2 / 0.4,                                    // 表上 F = 0.2 N 時 a = 0.4
  'P2-2:p4': () => 1200 * ((20 - 0) / 5),
  'P2-3:quiz0': () => (2 / 50) * 100,
  'P2-3:p0.0': () => 1.0 / 0.020,
  'P2-3:p4': () => { const N = 5 * 10; return 25 > 0.4 * N ? (25 - 0.3 * N) / 5 : 0; },
  'P2-4:quiz0': () => M.periodOf(4, 4 * Math.PI ** 2),             // 以 AU、年為單位時 GM☉ = 4π²
  'P2-4:p1.1': () => M.periodOf((1 + 35) / 2, 4 * Math.PI ** 2),
  // ── P4 電磁 ──
  'P4-1:quiz1': () => (9e9 * 1e-6 * 1e-6) / 0.3 ** 2,
  'P4-1:p2.0': () => (9e9 * 1.6e-19 ** 2) / 5.3e-11 ** 2,
  'P4-1:p4': () => 0.04 / 2e-6,
  'P4-3:quiz0': () => 1100 / 110,
  'P4-3:quiz1': () => (1500 / 1000) * (20 / 60),
  'P4-3:p0.0': () => [1200, 1500, 65].reduce((s, w) => s + w / 110, 0),
  'P4-3:p3': () => (10 / 1000) * 6 * 30,
  // ── P5 能量與熱 ──
  'P5-1:quiz0': () => 1 * 9.8 * 0.2,
  'P5-1:quiz2': () => 100 * 0.5 * 0.8,
  'P5-1:p1.0': () => 500 * 10 * (30 - 10),
  'P5-1:p3': () => 100 * 0.40 * 0.95,
  'P5-2:quiz0': () => 27 + 273,
  'P5-2:quiz2': () => (100 * 1 * 80 + 300 * 1 * 20) / (100 + 300),
  'P5-2:p2.0': () => (3.0e4 / 1.0e5) * 100,
  'P5-3:quiz0': () => E.massEnergy(1e-3) * (3e8 / E.C) ** 2,
  // ── P6 量子 ──
  'P6-1:quiz1': () => (6.63e-34 * 6.0e14) / 1.6e-19,
  'P6-1:p1.1': () => 2.5 - 2.1,
  'P6-2:quiz0': () => E.hLevel(2) - E.hLevel(1),
  'P6-2:p0.0': () => 1240 / (3.40 - 1.51),
  // ── P1 尺度與單位 ──
  'P1-1:quiz2': () => 20 / 200,
  'P1-1:p2.1': () => 28.4 / 20,
  'P1-2:quiz0': () => 1e-10 / 1e-15,
  // ── E1 宇宙與天體 ──
  'E1-1:quiz0': () => 70 * 100,
  'E1-1:p0.0': () => 14000 / 70,
  'E1-2:quiz0': () => EA.brightnessRatio(6 - 1),
  'E1-2:p3': () => 2.512 ** 5 > 99 && 2.512 ** 5 < 101 ? 100 : NaN,
  'E1-3:quiz0': () => 60 / (360 / 24),
  'E1-3:quiz1': () => Math.round(toHorizon(90, 0, 25).alt * 1e6) / 1e6,   // 天北極在臺北的高度角
  'E1-3:p0.0': () => 45 / (360 / 24),
  // ── E2 固體地球 ──
  'E2-1:quiz1': () => EA.quakeDistance(12, 6, 3),
  'E2-1:p1.1': () => 15 / (1 / 3.5 - 1 / 6),
  'E2-2:quiz1': () => (2 / 100 / 1000) * 1e7,          // cm/年 → km/年，乘上一千萬年
  'E2-2:p3': () => (60 * 1e5) / 3e6,
  'E2-3:quiz0': () => 10 ** (1.5 * (7 - 5)),
  // ── E3–E6 ──
  'E3-2:quiz0': () => 5730 * 2,
  'E3-2:quiz1': () => 100 / 2 ** 3,
  'E3-2:p0.0': () => 12.5 * 3,
  'E4-1:quiz1': () => (10 / 25) * 100,
  'E4-1:p1.0': () => (15.4 / EA.satDensity(30)) * 100,
  'E4-2:quiz0': () => 125 * (28 - 20),
  'E4-2:p0.0': () => 125 * 8,
  'E4-2:p0.1': () => 30 - 10 * 1 - 6 * (3 - 1),
  'E4-2:p0.2': () => 30 - 10 * 1 - 6 * 2 + 10 * 3,
  'E5-1:quiz1': () => (35 * 50000) / (50000 - 1000),
  'E5-1:p2': () => (35 * 50000) / (50000 + 2500),
  'E5-2:p1.1': () => 12 + 25 / 60,
  'E6-1:quiz0': () => 90 - (25 + 23.5),
  'E6-1:p0.0': () => 90 - 45,
  'E6-2:quiz2': () => (140 / 280) * 100,
  // ── 化學 C1–C4 ──
  'C1-1:quiz0': () => 4 + 4 * 8,
  'C1-1:p0.1': () => 4.0 * 0.64 / 0.80,
  'C1-2:quiz0': () => CH.shells(16).at(-1),
  'C1-2:quiz2': () => 10 * 0.2 + 11 * 0.8,
  'C1-2:p1.1': () => 17 + 20,
  'C1-2:p3': () => 63 * 0.69 + 65 * 0.31,
  'C3-1:quiz0': () => { const r = REACTIONS.rust; return balanced(r, [4, 3, 2]) ? 9 : NaN; },
  'C3-1:quiz2': () => (balanced(REACTIONS.ammonia, [1, 3, 2]) ? 3 : NaN),
  'C3-1:p2.0': () => (balanced({ left: ['Al', 'O2'], right: ['Al2O3'] }, [4, 3, 2]) ? 9 : NaN),
  'C3-1:p2.1': () => (balanced({ left: ['C2H6', 'O2'], right: ['CO2', 'H2O'] }, [2, 7, 4, 6]) ? 7 : NaN),
  'C3-2:quiz0': () => 88 / (12 + 2 * 16),
  'C3-2:quiz1': () => 0.5 * 6.02e23,
  'C3-2:quiz2': () => 2 * Math.min(1, 6 / 3),
  'C3-2:p0.1': () => Math.min(16 / CH.molarMass('CH4'), 48 / CH.molarMass('O2') / 2) * CH.molarMass('CO2'),
  'C3-2:p0.2': () => 16 - Math.min(16 / 16, 48 / 32 / 2) * 16,
  'C3-2:p2': () => (9.0 / CH.molarMass('H2O')) * CH.parseFormula('H2O').H,
  'C3-3:quiz1': () => (8 / CH.molarMass('CH4')) * 890,
  'C3-3:p1.0': () => 286 / CH.molarMass('H2'),
  'C4-1:quiz0': () => 110 - 31.6,
  'C4-1:quiz1': () => 4.0 / CH.molarMass('NaOH') / 0.25,
  'C4-1:p0.0': () => 169 - 63.9,
  'C4-1:p1': () => (0.5 * 0.2) / 1.0,
  'C4-2:quiz0': () => -Math.log10(1e-4),
  'C4-2:quiz1': () => 1e-14 / 10 ** -11,
  'C4-2:p1.0': () => (0.10 * 20) / 0.10,
  'C4-2:p1.1': () => -Math.log10((0.1 * 20 - 0.1 * 10) / 30),
  'C4-2:p2': () => 3 + Math.log10(100),
  'C4-3:quiz1': () => (1 * 12) / 3,
  'C4-3:p3': () => 10 * 600 / 300,
  // C5–C7：只用題目給的數字重算（不呼叫課程裡的函式）
  'C5-1:quiz1': () => (6.54 / 65.4) * 63.5,
  'C5-1:p1.0': () => 0.20 * 0.100,
  'C5-1:p1.1': () => 0.20 * 0.100 * 63.5,
  'C5-2:quiz2': () => (160e3 / 160) * 2 * 56 / 1000,
  'C6-1:quiz0': () => 2.0 / 8.0,
  'C6-1:p0.0': () => 5.0 / 10.0,
  'C6-2:quiz0': () => 3 * 180 - 2 * 18,
  'C6-2:p3': () => 92 + 3 * 284 - 3 * 18,
  'C7-1:quiz2': () => 12 + 2 * 16,
  'C7-1:p1.0': () => (1.0e6 * 1000) / 393.5,
  'C7-1:p1.1': () => (44 / 890) / (44 / 393.5),
  'C7-2:quiz1': () => (1.0 / 58.3) * 2 * 1000,
  'C7-2:p0.0': () => (127e-3 * 20 * 1000) / 63.5,
  'C7-2:p0.1': () => ((127e-3 * 20 * 1000) / 63.5) * 2 * (23 + 16 + 1) / 1000,
  'C7-3:quiz0': () => (8.52 * 0.5) / 2.13,
  'C7-3:p1.0': () => 50 * 1 * 0.20 * 3.0,
  // 生物：用題目的數字直接算（或用列舉的方式，和課程裡的公式不同路徑）
  'B1-1:quiz0': () => (6 * 2 * 2) / (2 * 2 * 2),
  'B1-1:p1.0': () => (6 * 4 * 4) / (4 * 4 * 4),
  'B1-2:quiz1': () => 12 - 4,
  'B1-2:p0.0': () => 2,
  'B1-2:p0.1': () => 6 + 2,
  'B2-1:quiz1': () => 46 * 2,
  'B2-1:p0.0': () => ((10 + 4 + 2 + 4) / 200) * 20,
  'B2-2:quiz0': () => 8 / 2,
  'B2-2:quiz1': () => 2 * 2 * 2 * 2,
  'B2-2:p1.0': () => 8 * 2,
  'B2-2:p1.1': () => 2 ** (8 / 2),
  'B3-1:quiz0': () => countKids('Aa', 'Aa', (g) => g === 'aa'),
  'B3-1:quiz1': () => countKids('AaBb', 'AaBb', (g) => g === 'aabb'),
  'B3-1:p0.1': () => 1600 * countKids('RrYy', 'RrYy', (g) => g.startsWith('rr') && g.slice(2) !== 'yy'),
  'B3-1:p0.2': () => countKids('Rr', 'Rr', (g) => g === 'RR') / countKids('Rr', 'Rr', (g) => g !== 'rr'),
  'B3-2:quiz1': () => 0, // AB × O：孩子只能拿到 Iᴬ 或 Iᴮ 之一加上 i
  'B3-2:quiz2': () => 2 * 3 + 1,
  'B3-2:p0.1': () => 0.5 * 0.5,  // 父 Iᴬi 給 Iᴬ、母 Iᴮi 給 Iᴮ
  'B3-2:p2': () => 200 * 0.5,
  'B3-3:quiz1': () => 0.5,       // 兒子的 X 只來自母親 XᴬXᵃ
  'B3-3:p0.1': () => 0.5 * 0.5,  // 要是兒子（1/2）且拿到 Xᵃ（1/2）
  'B3-3:p0.2': () => 0.5,
  'B4-1:quiz0': () => (100 - 30 - 30) / 2,
  'B4-1:p0.1': () => ['AUG', 'UUU', 'GGC'].length,
  'B4-1:p2': () => (2000 - 300 - 300) / 2,
  'B4-2:quiz0': () => 3,
  'B4-2:quiz2': () => 2 ** ((2 * 60) / 20),
  'B4-2:p0.0': () => Math.max(4500 - 2000, 5000 - 4500 + 2000),
  'B4-2:p0.1': () => 3,
  'B5-1:quiz1': () => 0.6 * 0.6,
  'B5-1:p3': () => 0.2 * 0.2 + 2 * 0.2 * 0.8,
  'B5-2:quiz1': () => [...'ACGTTGCA'].filter((x, i) => x !== 'ACGATGGA'[i]).length,
  // 探究與實作
  'X1-1:quiz1': () => 28.4 / 20,
  'X1-1:p0.2': () => ((18 + 17 + 19) / (3 * 20)) * 100,
  'X1-2:quiz0': () => (4 * 9.87) / 4.0,
  'X1-2:p0.1': () => (0.200 * 9.8) / (8.0 / 100),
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
};

/** 用列舉的方式數子代（和 sim/bio.js 的棋盤方格分開寫，當作獨立驗算）。 */
function countKids(p1, p2, pred) {
  const gam = (g) => { let out = ['']; for (let i = 0; i < g.length; i += 2) out = out.flatMap((x) => [x + g[i], x + g[i + 1]]); return out; };
  const norm = (a, b) => [...a].map((x, i) => [x, b[i]].sort().join('')).join('');
  const all = gam(p1).flatMap((a) => gam(p2).map((b) => norm(a, b)));
  return all.filter(pred).length / all.length;
}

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
  'P5-2:quiz1': () => [Math.SQRT2, 2, 4, 1].indexOf(600 / 300),
  'P5-2:p1': () => [12.1, 2, Math.SQRT2, 4, 1].indexOf((327 + 273) / (27 + 273)),
  'P5-3:p0': () => ['3.0e-20', '9.0e-12', '3.0e-12', '9.0e-20', '9.0e+4'].indexOf((1.0e-28 * (3.0e8) ** 2).toExponential(1)),
  'P6-1:p1.0': () => { const Eph = 1240 / 500; const ok = { Zn: 4.3, Na: 2.3, Cs: 2.1 }; const hit = Object.entries(ok).filter(([, w]) => Eph > w).map(([k]) => k).join(); return hit === 'Na,Cs' ? 1 : -1; },
  'P6-2:quiz1': () => (E.transitionLambda(4, 2) < E.transitionLambda(3, 2) ? 0 : 1),
  'P6-3:quiz0': () => [2, 0.5, 4, 1].indexOf(E.deBroglie(1, 2) / E.deBroglie(1, 1)),
  'P6-3:p1': () => (E.deBroglie(E.M_E, 10) > E.deBroglie(0.145, 10) ? 0 : 1),
  'P1-2:p1': () => ['0.01 km', '0.1 km', '0.1 km?', '1 km', '100 km'].indexOf(`${(0.01 * 1e5) / 1000} km`),
  'P1-2:p2.0': () => [3, 5, 7, 9, 14].indexOf(Math.round(Math.log10(1e7 / 1e0))),
  'P1-2:p2.1': () => [1, 10, 100, 1000, 1e6].indexOf(Math.round(1e-6 / 1e-7)),
  'E1-1:p0.1': () => [350, 1400, 3500, 7000, 35000].indexOf(EA.hubbleV(50)),
  'E1-2:p1': () => [1000, 5000, 10000, 29000, 100].indexOf(Math.round(2.9e-3 / 290e-9)),
  'E1-2:quiz2': () => (2 < 5 ? 0 : 2),
  'E1-3:p3': () => [0, 23.5, 40, 50, 90].indexOf(Math.round(toHorizon(90, 0, 40).alt)),
  'E2-1:p2': () => { const d = 120, P = d >= EA.P_SHADOW[0] && d <= EA.P_SHADOW[1], S = d >= EA.S_SHADOW_FROM; return P && S ? 3 : P ? 2 : S ? 1 : 0; },
  'E2-3:p1': () => { const r = 10 ** 1.5, opts = [1.5, 10, 32, 100, 1000]; return opts.reduce((bi, v, i) => (Math.abs(v - r) < Math.abs(opts[bi] - r) ? i : bi), 0); },
  'E4-1:p1.1': () => { let T = -10; while (EA.satDensity(T) < 15.4) T += 0.01; const o = [10, 15, 18, 25, 30]; return o.reduce((bi, v, i) => (Math.abs(v - T) < Math.abs(o[bi] - T) ? i : bi), 0); },
  'E4-1:p1.2': () => { const w = 15.4 - EA.satDensity(10), o = [6, 9, 15, 0, 30]; return o.reduce((bi, v, i) => (Math.abs(v - w) < Math.abs(o[bi] - w) ? i : bi), 0); },
  'E4-1:p3': () => { const o = [[25, 24], [30, 20], [20, 5], [35, 20], [15, 0]].map(([T, Td]) => EA.relHumidity(T, Td)); return o.indexOf(Math.max(...o)); },
  'E6-1:quiz1': () => (EA.declination(172) > 0 ? 0 : 2),
  'C1-1:p0.0': () => ['1 : 4', '2 : 1', '4 : 1', '4 : 5', '5 : 4'].indexOf(`${Math.round(0.64 / (0.80 - 0.64))} : 1`),
  'C2-1:quiz1': () => ['Al₂S₃', 'AlS', 'Al₃S₂', 'AlS₃'].indexOf(bond(CH.BY_SYM.Al, CH.BY_SYM.S).formula),
  'C2-1:p1.1': () => ['Mg₂O', 'MgO', 'MgO₂', 'Mg₂O₃', 'Mg₃O₂'].indexOf(bond(CH.BY_SYM.Mg, CH.BY_SYM.O).formula),
  'C3-1:p0': () => (balanced({ left: ['C3H8', 'O2'], right: ['CO2', 'H2O'] }, [1, 5, 3, 4]) ? 1 : -1),
  'C3-2:p3': () => { const g = [['H2', 2], ['O2', 32], ['CO2', 44], ['H2O', 36], ['N2', 28]].map(([f, m]) => m / CH.molarMass(f)); return g.indexOf(Math.max(...g)); },
  'B3-1:p0.0': () => ['RRYY', 'rryy', 'RrYy', 'RRyy', 'rrYY'].indexOf(['R', 'r'].sort().join('') + ['Y', 'y'].sort().join('')),
  'B4-1:p0.0': () => { const m = [...'TACAAACCGATT'].map((b) => ({ A: 'U', T: 'A', C: 'G', G: 'C' })[b]).join('').match(/.../g).join(' '); return ['ATG TTT GGC TAA', 'TAC AAA CCG ATT', 'UAC AAA CCG AUU', 'GCA UUU AAC CGG', 'AUG UUU GGC UAA'].indexOf(m); },
  'B4-2:p0.2': () => { const c = [1000, 2000, 4500], f = [c[1] - c[0], c[2] - c[1], 5000 - c[2] + c[0]]; return ['500 bp', '2500 bp', '1500 bp', '2000 bp', '1000 bp'].indexOf(`${Math.min(...f)} bp`); },
  'B5-2:p0.0': () => { const d = { 黑猩猩: 0, 獼猴: 1, 狗: 11, 鮪魚: 21 }; const far = Object.keys(d).reduce((a, b) => (d[b] > d[a] ? b : a)); return ['黑猩猩', '獼猴', '狗', '無法判斷', '鮪魚'].indexOf(far); },
  'P4-1:quiz0': () => [3, 1 / 3, 1 / 9, 9].findIndex((r) => Math.abs(r - E.coulomb(1, 1, 3) / E.coulomb(1, 1, 1)) < 1e-12),
  'P4-1:p0': () => [1, 1.5, 3, 6, 12].indexOf(E.coulomb(2, 3, 2) / E.coulomb(1, 1, 1)),
  'P4-2:quiz2': () => [0.5, 1, 2, 4].indexOf(Math.round(E.wireB(2, 0.1) / E.wireB(1, 0.1))),
  'P4-3:p0.1': () => ((1200 + 1500 + 65) / 110 > 15 ? 1 : 0),
  'P4-3:p4': () => [0.01, 1, 10, 100, 1000].indexOf(Math.round((110 / 1e3) / (110 / 100e3))),
  'P2-2:p2.2': () => ['0.4', '0.8', '1.6', '3.2', '0.2'].indexOf(String(0.8 / (0.5 + 0.5))),
  'P2-3:p2': () => ['0 N', '10 N', '17.3 N', '20 N'].indexOf(`${M.incline(30 * DEG, { m: 2, muS: 1, muK: 1, g: 10 }).f.toFixed(0)} N`),
  'P2-4:p3': () => [2, 4, 8, 16, 64].indexOf(Math.round(M.periodOf(4, 1) / M.periodOf(1, 1))),
  'P2-4:quiz2': () => [2, 0.5, 0.25, 4].indexOf(M.gravity(1, 1, 2) / M.gravity(1, 1, 1)),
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
