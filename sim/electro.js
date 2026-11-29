// sim/electro.js：P4 電磁現象、P6 量子現象用到的計算（不碰畫面，可在 Node 測試）。

export const K = 8.99e9;            // 庫侖常數 k（N·m²/C²）
export const E_CHARGE = 1.602e-19;  // 基本電荷 e（C）
export const M_E = 9.109e-31;       // 電子質量（kg）
export const M_P = 1.673e-27;       // 質子質量（kg）
export const G = 6.674e-11;
export const MU0 = 1.2566e-6;       // 真空磁導率（T·m/A）
export const H = 6.626e-34;         // 普朗克常數（J·s）
export const C = 2.998e8;
export const EV = 1.602e-19;        // 1 eV（J）
export const BOHR = 5.29e-11;       // 氫原子的波耳半徑（m）

/** 庫侖定律：兩點電荷之間的力（N）。正值 = 互斥、負值 = 互吸。 */
export const coulomb = (q1, q2, r) => (K * q1 * q2) / (r * r);

/** 一群點電荷 [{x, y, q}] 在 (x, y) 產生的電場 [Ex, Ey]（N/C）。 */
export function field(charges, x, y) {
  let Ex = 0, Ey = 0;
  for (const c of charges) {
    const dx = x - c.x, dy = y - c.y, r2 = dx * dx + dy * dy + 1e-12, r = Math.sqrt(r2);
    const E = (K * c.q) / r2;
    Ex += (E * dx) / r; Ey += (E * dy) / r;
  }
  return [Ex, Ey];
}

/** 長直導線的磁場 B = μ₀I / (2πr)（T）。 */
export const wireB = (I, r) => (MU0 * I) / (2 * Math.PI * r);

/**
 * 磁鐵沿線圈軸線移動時，穿過線圈的磁通量（用磁偶極子在軸上的磁場近似）：
 *   B(x) = μ₀ m / (2π (x² + R²)^{3/2})，Φ ≈ B × 線圈面積。單位隨意（只拿來看形狀）。
 */
export const dipoleFlux = (x, R = 0.03, m = 1) => (m * R * R) / ((x * x + R * R) ** 1.5);

/** 法拉第定律：感應電動勢 ε = −N dΦ/dt（數值微分）。 */
export const emf = (fluxAt, t, N = 1, dt = 1e-4) => (-N * (fluxAt(t + dt) - fluxAt(t - dt))) / (2 * dt);

/** 電功率 P = IV；電能（度 = kWh）。 */
export const power = (V, I) => V * I;
export const kWh = (watts, hours) => (watts * hours) / 1000;

/** 光電效應：光子能量 hf（eV）與最大動能 hf − W（不夠就沒有電子）。 */
export const photonEVf = (f) => (H * f) / EV;
export const photoKmax = (f, W) => Math.max(0, photonEVf(f) - W);
/** 低限頻率 f₀ = W / h。 */
export const thresholdF = (W) => (W * EV) / H;

/** 氫原子能階 E_n = −13.6 / n²（eV）；兩能階之間躍遷的光子波長（m）。 */
export const hLevel = (n) => -13.6 / (n * n);
export const transitionLambda = (nHigh, nLow) => (H * C) / ((hLevel(nHigh) - hLevel(nLow)) * EV);

/** 物質波（德布羅意）：λ = h / (mv)。 */
export const deBroglie = (m, v) => H / (m * v);

/** 質能互換 E = mc²（J）。 */
export const massEnergy = (m) => m * C * C;
