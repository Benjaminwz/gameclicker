// tests/phys.test.js：sim/phys.js 的物理要對（P1、P2、P4–P6 的動畫和答案都靠它）。

import { test, assert, near } from './harness.js';
import * as P from '../sim/phys.js';
import { fissionDm } from '../content/physics/extra/p5-3.js';

test('物理｜v–t 圖：斜率、面積；終端速度反推 β', () => {
  const pts = [[0, 0], [5, 10], [10, 10], [20, 0]];
  near(P.segAcc(pts, 0), 2); near(P.segAcc(pts, 2), -1);
  near(P.vtAt(pts, 20).x, 25 + 50 + 50);
  near(P.dragExponent(1, 1, 4, 2), 2);          // v ∝ √m → β = 2
});

test('物理｜萬有引力：地表 g≈9.8、火星約 0.38 倍、太空站約 92 分鐘、同步衛星約 4.2×10⁷ m', () => {
  near(P.surfaceG(P.M_EARTH, P.R_EARTH), 9.8, 0.01);
  near(P.gRatio(1 / 9.3, 1 / 1.86), 0.372, 0.01);
  near(P.orbitPeriod(P.M_EARTH, P.R_EARTH + 420e3) / 60, 92.6, 0.01);
  near(P.orbitRadius(P.M_EARTH, 86164), 4.22e7, 0.01);
  const { K, U, E } = P.orbitEnergy(P.M_EARTH, 1000, 7e6);
  near(2 * K, -U); near(E, -K);
});

test('物理｜電：庫侖定律平方反比；磁鐵靠近時感應電流反抗（N 極靠近 → 負）', () => {
  near(P.coulomb(1, 1, 2) / P.coulomb(1, 1, 1), 0.25);
  assert(P.coulomb(1, -1, 1) < 0, '異性應為負（吸引）');
  assert(P.inducedEmf(-1, 1) < 0 && P.inducedEmf(1, 1) > 0, '靠近與離開方向相反');
  near(P.inducedEmf(0, 1), 0, 1e-6);
  near(P.inducedEmf(-0.5, 2) / P.inducedEmf(-0.5, 1), 2);  // 速度加倍 → 電流加倍
});

test('物理｜量子與核：氫 3→2 約 656 nm；鈾-235 分裂質量損失約 0.186 u、約 170 MeV', () => {
  near(P.hLine(3, 2) * 1e9, 656, 0.005);
  near(P.lambdaOfEV(3.2) * 1e9, 387.5, 0.005);
  near(fissionDm() / 1.66054e-27, 0.186, 0.01);
  near(P.massEnergy(fissionDm()) / P.EV / 1e6, 173, 0.02);
  assert(P.photoKmax(650e-9, 2.3) < 0 && P.photoKmax(400e-9, 2.3) > 0, '紅光打不出鈉的電子、紫光可以');
});
