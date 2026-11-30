// tests/labsim.test.js：實驗台的計算要對。每一個數字都用另一種方法（或課本、官方表格的值）獨立核對。

import { test, assert, near } from './harness.js';
import * as L from '../sim/labsim.js';
import { STATIONS, SUBJECTS, STATION_MISSIONS } from '../content/labroom/stations.js';
import { LESSONS } from '../content/index.js';

test('實驗台｜頻閃落體：沒有誤差時 v–t 斜率 = g，相鄰位移差 = gT²', () => {
  const pts = L.strobePositions({ sigma: 0, n: 9 });
  const dx = pts.slice(1).map((p, i) => p.x - pts[i].x);
  for (let i = 1; i < dx.length; i++) near(dx[i] - dx[i - 1], 9.8 * 0.05 ** 2, 1e-12);
  near(dx[1] / dx[0], 3, 1e-9); // 1 : 3 : 5 : 7
  near(L.linearFit(dx.map((d, i) => ({ x: (i + 0.5) * 0.05, y: d / 0.05 }))).a, 9.8, 1e-9);
});

test('實驗台｜司乃耳定律：30° 由空氣射入水，折射角 22.08°；由水到空氣超過臨界角就全反射', () => {
  near(L.refractDeg(30, 1, 1.33), (Math.asin(0.5 / 1.33) * 180) / Math.PI, 1e-12);
  near(L.refractDeg(30, 1, 1.33), 22.08, 0.01);
  assert(L.refractDeg(50, 1.33, 1) === null, '50° 從水射向空氣應該全反射（臨界角約 48.8°）');
  near(L.slopeThroughOrigin([10, 30, 50, 70].map((i) => ({ x: Math.sin((L.refractDeg(i, 1, 1.49) * Math.PI) / 180), y: Math.sin((i * Math.PI) / 180) }))), 1.49, 1e-9);
});

test('實驗台｜電磁感應：靜止無電流、反向相反、匝數加倍電動勢加倍、在線圈中心磁通量最大', () => {
  near(L.inductionEMF(-1, 0), 0);
  near(L.inductionEMF(-1, 2), -L.inductionEMF(-1, -2));
  near(L.inductionEMF(-1, 2, { N: 200 }), 2 * L.inductionEMF(-1, 2, { N: 100 }));
  near(L.inductionEMF(-1, 2, { pole: -1 }), -L.inductionEMF(-1, 2));
  near(L.dFluxDz(0), 0);
  // 數值微分核對 dΦ/dz
  const h = 1e-6; near(L.dFluxDz(-0.7), (L.dipoleFlux(-0.7 + h) - L.dipoleFlux(-0.7 - h)) / (2 * h), 1e-6);
});

test('實驗台｜顯微鏡：總倍率 = 目鏡 × 物鏡；視野數 18 的目鏡，10× 物鏡視野 1.8 mm、40× 為 0.45 mm', () => {
  near(L.totalMag(10, 40), 400);
  near(L.fieldDiameterMM(4), 4.5); near(L.fieldDiameterMM(10), 1.8); near(L.fieldDiameterMM(40), 0.45);
});

test('實驗台｜過氧化氫酶（示意）：煮過的為 0；肝臟 37 ℃ 比 0 ℃、80 ℃ 都高；馬鈴薯比肝臟低', () => {
  near(L.catalaseActivity(37, 'boiled'), 0);
  assert(L.catalaseActivity(37) > L.catalaseActivity(0) && L.catalaseActivity(37) > 5 * L.catalaseActivity(80), '溫度曲線形狀不對');
  assert(L.catalaseActivity(37, 'potato') < L.catalaseActivity(37), '馬鈴薯應比肝臟低');
});

test('實驗台｜葉盤：燈越近越快、有飽和；沒有 CO₂ 幾乎不進行', () => {
  assert(L.leafRate(10) > L.leafRate(20) && L.leafRate(20) > L.leafRate(40), '燈距越近應越快');
  assert(L.leafRate(10) / L.leafRate(20) < 4, '應該有飽和（不會照 1/d² 一直變快）');
  assert(L.leafRate(10, false) < 0.05, '沒有 CO₂ 應幾乎為 0');
  assert(L.leafRate(20, 1) > L.leafRate(20, 0.5) && L.leafRate(20, 0.5) > L.leafRate(20, 0.2), '小蘇打越濃越快');
  near(L.leafRate(20, true), L.leafRate(20, 0.5));
});

test('實驗台｜地震：Vp 6、Vs 3.5 時，S − P = 10 s → 84 km；反算回 10 s', () => {
  near(L.quakeDistance(10), 84, 1e-9);
  near(L.sMinusP(84), 10, 1e-9);
});

test('實驗台｜乾濕球：乾球 25 ℃、濕球 20 ℃ → 相對濕度約 63%（與課本的濕度表一致）；溫差 0 → 100%', () => {
  near(L.psychro(25, 20).RH, 63, 1);
  near(L.psychro(20, 20).RH, 100, 0.01);
  near(L.wetBulb(25, L.psychro(25, 20).RH), 20, 0.01);
  near(L.esat(20), 23.37, 0.05); // 20 ℃ 飽和水氣壓約 23.4 hPa
  near(L.dewPoint(25, 100), 25, 1e-9);
});

test('實驗台｜絕熱膨脹：25 ℃ 由 2 atm 降到 1 atm，理想情況降到約 −28.6 ℃', () => {
  near(L.adiabaticT(25, 2, 1), 298.15 * Math.pow(0.5, 2 / 7) - 273.15, 1e-9);
  near(L.adiabaticT(25, 2, 1), -28.6, 0.1);
  near(L.adiabaticT(25, 1, 1), 25);
});

test('實驗台｜放射性衰變：沒有雜訊的資料擬合出原本的半衰期；隨機模擬一個半衰期後約剩一半', () => {
  const rows = [0, 2, 4, 6, 8, 10].map((t) => ({ t, N: 400 * Math.pow(2, -t / 5) }));
  near(L.fitHalfLife(rows), 5, 1e-9);
  const r = L.rng(7); let N = 4000; for (let k = 0; k < 10; k++) N = L.decayStep(N, 0.5, 5, r);
  near(N / 4000, 0.5, 0.05);
});

test('實驗台｜內容：每台都有步驟、圖鑑卡、相關課程（課程存在）；每科都有任務', () => {
  const ids = new Set();
  for (const s of STATIONS) {
    assert(!ids.has(s.id) && s.id.startsWith('exp-'), `${s.id} 重複或命名不對`); ids.add(s.id);
    assert(SUBJECTS.some(([k]) => k === s.subject), `${s.id} 科目不對`);
    assert(s.steps.length >= 3 && s.card.what && s.card.why && s.card.exam && s.level && s.short, `${s.id} 缺內容`);
    assert(LESSONS.has(s.lesson), `${s.id} 的相關課程 ${s.lesson} 不存在`);
  }
  for (const m of STATION_MISSIONS) assert(m.need.length >= 3, `${m.id} 的實驗太少`);
});
