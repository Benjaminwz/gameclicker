// sim/phys.js：P1、P2、P4、P5、P6 用到的物理計算（不碰畫面，可以在 Node 裡測）。
// 為什麼獨立成一個檔：動畫、題目的標準答案、測試重算都從這裡拿數字，三者保證用同一套公式。
// 波動、光的部分在 sim/waves.js（光速、普朗克常數也從那裡來，不重複定義）。

import { C, H, EV } from './waves.js';
export { C, H, EV };

// ── 常數（SI）──────────────────────────────────────────────────────
export const G = 6.674e-11;          // 萬有引力常數 N·m²/kg²
export const K_E = 8.988e9;          // 庫侖常數 k = 1/(4πε₀)，N·m²/C²
export const E_CHARGE = 1.602e-19;   // 基本電荷 C
export const M_P = 1.673e-27;        // 質子質量 kg
export const M_N = 1.675e-27;        // 中子質量 kg
export const M_E = 9.109e-31;        // 電子質量 kg
export const M_EARTH = 5.97e24;      // 地球質量 kg
export const R_EARTH = 6.37e6;       // 地球半徑 m
export const G_SURF = 9.8;           // 地表重力加速度 m/s²
export const KWH = 3.6e6;            // 1 度電 = 1 kWh = 3.6×10⁶ J
export const AU_LIGHT_S = 500;       // 太陽光到地球約 500 s（學測 115 年第 1 題用的數字）

// ── 運動學與牛頓定律 ────────────────────────────────────────────────
/**
 * 分段等加速度的 v–t 圖：points = [[t0, v0], [t1, v1], ...]（直線相連）。
 * 回傳在時間 t 的速度、加速度、位移（v–t 圖下的面積）。
 */
export function vtAt(points, t) {
  let x = 0;
  for (let i = 1; i < points.length; i++) {
    const [ta, va] = points[i - 1], [tb, vb] = points[i];
    const a = (vb - va) / (tb - ta);
    if (t <= tb) {
      const dt = Math.max(0, t - ta);
      return { v: va + a * dt, a, x: x + va * dt + 0.5 * a * dt * dt };
    }
    x += ((va + vb) / 2) * (tb - ta);
  }
  const [tl, vl] = points[points.length - 1];
  return { v: vl, a: 0, x: x + vl * (t - tl) };
}
/** v–t 圖某一段（第 i 段，從 points[i] 到 points[i+1]）的位移 = 梯形面積。 */
export const segDisp = (points, i) => ((points[i][1] + points[i + 1][1]) / 2) * (points[i + 1][0] - points[i][0]);
/** 某一段的加速度 = 斜率。 */
export const segAcc = (points, i) => (points[i + 1][1] - points[i][1]) / (points[i + 1][0] - points[i][0]);

/** 牛頓第二定律：等力把 m 由 v1 變到 v2 花了 dt 秒，力的量值。 */
export const forceFromDv = (m, v1, v2, dt) => (m * (v2 - v1)) / dt;
export const kmh = (v) => v / 3.6; // km/h → m/s

/** 終端速度：阻力 F = αv^β 和重力 mg 平衡 → v ∝ m^(1/β)。給兩組 (m, v) 反推 β。 */
export const dragExponent = (m1, v1, m2, v2) => Math.log(m2 / m1) / Math.log(v2 / v1);

// ── 萬有引力、克卜勒 ────────────────────────────────────────────────
export const gravity = (m1, m2, r) => (G * m1 * m2) / (r * r);
/** 表面重力加速度 g = GM/R²。 */
export const surfaceG = (M, R) => (G * M) / (R * R);
/** 兩星球表面重力的比：(M₁/M₂) ÷ (R₁/R₂)²。 */
export const gRatio = (massRatio, radiusRatio) => massRatio / (radiusRatio * radiusRatio);
/** 圓軌道：萬有引力當向心力 → v = √(GM/r)、T = 2π√(r³/GM)。 */
export const orbitSpeed = (M, r) => Math.sqrt((G * M) / r);
export const orbitPeriod = (M, r) => 2 * Math.PI * Math.sqrt((r * r * r) / (G * M));
export const orbitRadius = (M, T) => Math.cbrt((G * M * T * T) / (4 * Math.PI * Math.PI));
export const orbitAcc = (M, r) => (G * M) / (r * r);
/** 圓軌道的能量（m 是衛星質量）：K = GMm/2r、U = −GMm/r、E = K + U = −GMm/2r（所以 2K = −U）。 */
export function orbitEnergy(M, m, r) {
  const U = (-G * M * m) / r;
  return { K: -U / 2, U, E: U / 2 };
}
/** 克卜勒第三定律：同一中心天體，T² ∝ r³ → T₂ = T₁ (r₂/r₁)^1.5。 */
export const keplerT = (T1, r1, r2) => T1 * Math.pow(r2 / r1, 1.5);

// ── 電 ────────────────────────────────────────────────────────────
/** 庫侖定律（帶正負號：正 = 互斥）。 */
export const coulomb = (q1, q2, r) => (K_E * q1 * q2) / (r * r);
/** 點電荷的電場量值 E = kQ/r²（單位 N/C）。 */
export const fieldOf = (Q, r) => (K_E * Math.abs(Q)) / (r * r);

/**
 * 磁鐵（磁偶極）在線圈軸上距離 z 時，穿過半徑 a 線圈的磁通量（相對值）。
 * Φ(z) ∝ a² / (a² + z²)^(3/2)：靠越近越大，在正中央最大，兩側對稱。
 */
export const dipoleFlux = (z, a = 1) => (a * a) / Math.pow(a * a + z * z, 1.5);
/** 感應電動勢 ε = −dΦ/dt；磁鐵以速度 v 沿軸移動時，dΦ/dt = (dΦ/dz)·v。 */
export function inducedEmf(z, v, a = 1, h = 1e-4) {
  const dPhi = (dipoleFlux(z + h, a) - dipoleFlux(z - h, a)) / (2 * h);
  return -dPhi * v;
}

// ── 能量 ──────────────────────────────────────────────────────────
export const kinetic = (m, v) => 0.5 * m * v * v;
export const speedFromKE = (m, K) => Math.sqrt((2 * K) / m);
export const potential = (m, h, g = G_SURF) => m * g * h;
/** 水（或海水）：體積 V（m³）、密度 ρ、抬升 h 的重力位能。 */
export const waterPE = (V, h, g = 10, rho = 1000) => rho * V * g * h;
/** 攝氏 → 克氏（學測題目都用 273）。 */
export const kelvin = (c) => c + 273;
/** 冰箱性能係數 COP = 轉移的熱 ÷ 輸入的功 → 轉移的熱 = COP × 功。 */
export const heatMoved = (cop, work) => cop * work;
/** 質能互換 E = Δm c²。 */
export const massEnergy = (dm) => dm * C * C;

// ── 量子 ──────────────────────────────────────────────────────────
/** 光子能量 E = hf = hc/λ（焦耳）。 */
export const photonJ = (lambda) => (H * C) / lambda;
export const photonFromF = (f) => H * f;
/** 給能量（eV），求對應的光子波長（m）：λ = hc/E。 */
export const lambdaOfEV = (eV) => (H * C) / (eV * EV);
/** 氫原子能階 Eₙ = −13.6/n² eV。 */
export const hLevel = (n) => -13.6 / (n * n);
/** 氫原子從 n₂ 掉到 n₁ 放出的光子波長（m）。 */
export const hLine = (n2, n1) => lambdaOfEV(hLevel(n2) - hLevel(n1));
/** 光電效應：最大動能 = hf − W（eV）；小於 0 表示沒有電子跑出來。 */
export const photoKmax = (lambda, workEV) => photonJ(lambda) / EV - workEV;

// ── 數量級 ────────────────────────────────────────────────────────
/** 把數字寫成 10 的次方時最接近的整數次方（學測的「數量級」選項）。 */
export const orderOf = (x) => Math.round(Math.log10(Math.abs(x)));
