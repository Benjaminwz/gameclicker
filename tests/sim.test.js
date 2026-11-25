// tests/sim.test.js：sim/waves.js 的物理要對（動畫和答案都靠它）。

import { test, assert, near } from './harness.js';
import * as W from '../sim/waves.js';

const DEG = Math.PI / 180;

test('物理｜v = fλ；換介質頻率不變時 λ₂/λ₁ = v₂/v₁', () => {
  near(W.waveSpeed(5, 0.8), 4);
  near(W.wavelength(343, 343), 1);
  near(W.wavelength(1500, 440) / W.wavelength(343, 440), 1500 / 343);
});

test('物理｜繩的接點：1 + r = t（位移連續），進入慢的繩反射波倒立', () => {
  for (const [v1, v2] of [[1, 0.5], [1, 2], [2, 2]]) {
    const { r, t } = W.junction(v1, v2);
    near(1 + r, t, 1e-12);
  }
  assert(W.junction(1, 0.5).r < 0 && W.junction(1, 2).r > 0);
});

test('物理｜都卜勒：靠近變高、遠離變低；救護車 90 km/h 約高 8%', () => {
  assert(W.dopplerSound(700, { vs: 25 }) > 700 && W.dopplerSound(700, { vs: -25 }) < 700);
  near(W.dopplerSound(700, { vs: 25 }) / 700, 343 / 318, 1e-9);
  assert(W.dopplerSound(700, { vo: 10 }) > 700, '觀察者靠近也變高');
  assert(W.redshift(656.3e-9, 6e6) > 656.3e-9 && W.redshift(656.3e-9, -3e5) < 656.3e-9);
  near(W.redshift(500e-9, 3e5) / 500e-9, 1 + 1e-3, 1e-5, '低速時 ≈ 1 + v/c');
});

test('物理｜折射：sinθ₁/sinθ₂ = v₁/v₂；光路可逆；全反射回傳 null', () => {
  const th2 = W.refractAngle(30 * DEG, 1, 1 / 1.5);
  near(Math.sin(th2), 1 / 3, 1e-12);
  near(W.refractAngle(th2, 1 / 1.5, 1), 30 * DEG, 1e-12, '光路可逆');
  assert(W.refractAngle(60 * DEG, 1 / 1.33, 1) === null, '水 → 空氣 60° 應全反射');
  assert(W.refractAngle(45 * DEG, 1 / 1.33, 1) !== null, '水 → 空氣 45° 還不會');
});

test('物理｜微粒說預測水中較快、波動說預測較慢（兩者都用同一個折射角）', () => {
  const th1 = 53 * DEG, th2 = W.refractAngle(th1, 1, 1 / 1.33);
  assert(W.corpuscularSpeed(th1, th2, 1) > 1 && W.waveSpeedFromAngles(th1, th2, 1) < 1);
  near(W.corpuscularSpeed(th1, th2, 1) * W.waveSpeedFromAngles(th1, th2, 1), 1, 1e-12, '兩個預測互為倒數');
});

test('物理｜干涉：程差 mλ 振幅 2、(m+½)λ 振幅 0；反相時對調', () => {
  near(W.twoSourceAmp(2, 2), 2, 1e-12);
  near(W.twoSourceAmp(3, 2), 0, 1e-9);
  near(W.twoSourceAmp(0, 2, false), 0, 1e-9);
  assert(W.interferenceKind(3, 2).kind === 'min' && W.interferenceKind(4, 2).kind === 'max');
  assert(W.interferenceKind(0, 2, false).kind === 'min');
});

test('物理｜節線數：直接在兩波源連線上數振幅為 0 的點（每個點對應一條雙曲線的一支）', () => {
  // 在連線上 x ∈ (−d/2, d/2)，程差 = |2x|；數 twoSourceAmp 由正變負號的次數 = 節線數
  for (const [d, lam] of [[5, 2], [9, 2], [7, 2.5], [2, 3], [12, 1.5]]) {
    let count = 0, prev = null;
    const N = 200000;
    for (let i = 1; i < N; i++) {
      const x = -d / 2 + (d * i) / N;
      const v = Math.cos((Math.PI * (2 * x)) / lam); // 有號振幅（同相）
      if (prev !== null && Math.sign(v) !== Math.sign(prev) && v !== 0) count++;
      prev = v;
    }
    assert(count === W.nodalLines(d, lam), `d=${d}, λ=${lam}：數到 ${count} 條，函式給 ${W.nodalLines(d, lam)}`);
  }
});

test('物理｜雙狹縫：數值找到的第一亮紋 ≈ Lλ/d（小角度近似）', () => {
  const p = { lambda: 550e-9, d: 0.25e-3, L: 1.0, a: 0 };
  const y = W.firstSideMax((v) => W.doubleSlitI(v, p), { from: 0, to: 0.01, steps: 200000 });
  near(y, W.fringeSpacing(p.lambda, p.L, p.d), 1e-3);
});

test('物理｜單狹縫：惠更斯子波加總的遠場，在 a sinθ = λ 附近是暗紋', () => {
  // 用 slitField（動畫用的那個函式）在很遠的圓弧上量強度
  const lam = 1, a = 4, k = 2 * Math.PI / lam, R = 4000;
  const I = (th) => { const u = W.slitField(R * Math.cos(th), R * Math.sin(th), { a, k, N: 200 }); return u[0] ** 2 + u[1] ** 2; };
  const thMin = W.firstMinAngle(lam, a);
  assert(I(thMin) < 0.01 * I(0), `第一暗紋處的強度應接近 0（${I(thMin) / I(0)}）`);
  assert(I(thMin * 0.5) > 0.3 * I(0), '中央亮帶內應該還很亮');
  assert(W.firstMinAngle(2, 1) === null, 'λ > a 沒有暗紋');
});

test('物理｜電磁波：1/√(μ₀ε₀) = c；550 nm 的光子約 2.25 eV；波段順序', () => {
  near(W.cFrom(), W.C, 1e-9);
  near(W.photonEV(550e-9), 2.254, 2e-3);
  assert(W.bandOf(3).id === 'radio' && W.bandOf(0.12).id === 'micro' && W.bandOf(940e-9).id === 'ir');
  assert(W.bandOf(550e-9).id === 'visible' && W.bandOf(254e-9).id === 'uv' && W.bandOf(1e-10).id === 'xray' && W.bandOf(1e-13).id === 'gamma');
  for (let i = 1; i < W.BANDS.length; i++) assert(W.BANDS[i].min === W.BANDS[i - 1].max, '波段要首尾相接');
});
