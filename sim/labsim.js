// sim/labsim.js：實驗台（物理、生物、地科）用到的計算。不碰畫面，可以在 Node 裡測。
// 每個函式註明依據；「示意」表示形狀合理、數字不是實測值。

/** 可重現的亂數（同一個 seed 每次一樣），給「量測誤差」用。 */
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
/** 常態分布亂數（Box–Muller）。 */
export const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

// ── 物理 ──────────────────────────────────────────────────────────
/** 頻閃落體：每隔 T 秒拍一次，第 k 張的位置（m），加上 σ 的讀數誤差。 */
export function strobePositions({ g = 9.8, T = 0.05, n = 8, sigma = 0.001, seed = 1 } = {}) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, k) => ({ t: k * T, x: 0.5 * g * (k * T) ** 2 + sigma * gauss(r) }));
}
/** 最小平方法：y = a·x（過原點）的斜率。 */
export const slopeThroughOrigin = (pts) => pts.reduce((s, p) => s + p.x * p.y, 0) / pts.reduce((s, p) => s + p.x * p.x, 0);
/** 一般直線 y = a·x + b。 */
export function linearFit(pts) {
  const n = pts.length, sx = pts.reduce((s, p) => s + p.x, 0), sy = pts.reduce((s, p) => s + p.y, 0);
  const sxx = pts.reduce((s, p) => s + p.x * p.x, 0), sxy = pts.reduce((s, p) => s + p.x * p.y, 0);
  const a = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  return { a, b: (sy - a * sx) / n };
}
/** 司乃耳定律：光由折射率 n1 進入 n2，入射角 i（度）→ 折射角（度）；全反射回傳 null。 */
export function refractDeg(i, n1 = 1, n2 = 1.33) {
  const s = (n1 / n2) * Math.sin((i * Math.PI) / 180);
  return Math.abs(s) > 1 ? null : (Math.asin(s) * 180) / Math.PI;
}
/**
 * 磁鐵（當成磁偶極）在半徑 a 的線圈軸上、離線圈中心 z 處，通過一匝線圈的磁通量（相對單位）：
 * Φ = a² / (a² + z²)^(3/2)。感應電動勢 ε = −N dΦ/dt = −N (dΦ/dz)(dz/dt)。pole = +1 表示 N 極朝線圈。
 */
export const dipoleFlux = (z, a = 1) => (a * a) / Math.pow(a * a + z * z, 1.5);
export const dFluxDz = (z, a = 1) => (-3 * a * a * z) / Math.pow(a * a + z * z, 2.5);
export const inductionEMF = (z, v, { N = 100, pole = 1, a = 1 } = {}) => -N * pole * dFluxDz(z, a) * v;

// ── 生物 ──────────────────────────────────────────────────────────
/** 顯微鏡：目鏡 × 物鏡 = 總放大倍率；視野直徑與物鏡倍率成反比（4× 物鏡時約 4.5 mm，常見的學生顯微鏡數值）。 */
export const totalMag = (eye, obj) => eye * obj;
export const fieldDiameterMM = (obj, at4x = 4.5) => (at4x * 4) / obj;
/**
 * 過氧化氫酶的相對活性（示意）：溫度升高先變快，超過最適溫度後酵素變性急遽下降；煮過的完全失去活性。
 * material：liver 肝臟（活性高）、potato 馬鈴薯（較低）、boiled 煮過的肝臟。
 */
export function catalaseActivity(T, material = 'liver') {
  if (material === 'boiled') return 0;
  const vmax = material === 'potato' ? 0.35 : 1;
  const rise = Math.pow(2, (T - 37) / 10);                 // 每升高 10 ℃ 速率約變 2 倍（Q10 ≈ 2）
  const denat = 1 / (1 + Math.exp((T - 48) / 3));          // 約 50 ℃ 以上大部分變性
  const at37 = 1 / (1 + Math.exp((37 - 48) / 3));
  return Math.max(0, (vmax * rise * denat) / at37 * 0.9);
}
/**
 * 葉盤浮起的速率（片／分鐘，示意）：光強度 ∝ 1/d²（點光源）並且會飽和；CO₂ 由小蘇打（NaHCO₃）提供，濃度越高越快、也會飽和。
 * co2：小蘇打濃度（%）；true = 0.5%、false = 0（清水）。兩個限制因子用相乘簡化。
 */
export function leafRate(dcm, co2 = 0.5) {
  const c = co2 === true ? 0.5 : co2 === false ? 0 : co2;
  if (c <= 0) return 0.02;
  const I = (20 / dcm) ** 2;                                 // 以 20 cm 為 1
  return ((1.2 * I) / (1 + I * 0.6)) * ((c / (c + 0.25)) / (0.5 / 0.75));
}

// ── 地科 ──────────────────────────────────────────────────────────
/** 震源距離 = P、S 波到時差 ÷ (1/Vs − 1/Vp)。Vp、Vs 取淺層地殼常用的 6、3.5 km/s。 */
export const quakeDistance = (dt, vp = 6, vs = 3.5) => dt / (1 / vs - 1 / vp);
export const sMinusP = (d, vp = 6, vs = 3.5) => d / vs - d / vp;
/** 飽和水氣壓（hPa），Magnus 近似式（水面，0～50 ℃ 誤差很小）。 */
export const esat = (T) => 6.112 * Math.exp((17.67 * T) / (T + 243.5));
/** 乾濕球求實際水氣壓與相對濕度（美國國家氣象局公式，P 單位 hPa）。 */
export function psychro(T, Tw, P = 1013) {
  const e = esat(Tw) - 0.00066 * P * (T - Tw) * (1 + 0.00115 * Tw);
  return { e, RH: Math.max(0, Math.min(100, (e / esat(T)) * 100)) };
}
/** 反過來：給乾球溫度和相對濕度，求濕球溫度（二分法）。 */
export function wetBulb(T, RH, P = 1013) {
  let lo = -20, hi = T;
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (psychro(T, mid, P).RH > RH) hi = mid; else lo = mid; }
  return (lo + hi) / 2;
}
/** 露點：水氣壓 e 等於飽和水氣壓時的溫度。 */
export function dewPoint(T, RH) {
  const e = (RH / 100) * esat(T), g = Math.log(e / 6.112);
  return (243.5 * g) / (17.67 - g);
}
/** 絕熱膨脹降溫：壓力由 P1 降到 P2，T2 = T1 (P2/P1)^((γ−1)/γ)，空氣 γ = 1.4（溫度用 K 算）。 */
export const adiabaticT = (TC, P1, P2) => (TC + 273.15) * Math.pow(P2 / P1, 0.4 / 1.4) - 273.15;
/** 放射性衰變：N 個原子每經過 dt，各自以 1 − 2^(−dt/T½) 的機率衰變（逐一擲骰子）。 */
export function decayStep(N, dt, half, r) {
  const p = 1 - Math.pow(2, -dt / half);
  let left = 0;
  for (let i = 0; i < N; i++) if (r() >= p) left++;
  return left;
}
/**
 * 由 (t, N) 數據擬合半衰期：ln N = ln N₀ − (ln2 / T½) t。
 * 用加權最小平方法（權重 = N）：N 是計數，ln N 的誤差約為 1/√N，剩下的原子越少、那一點越不可靠。
 */
export function fitHalfLife(rows) {
  const pts = rows.filter((r) => r.N > 0);
  const W = pts.reduce((s, r) => s + r.N, 0), mx = pts.reduce((s, r) => s + r.N * r.t, 0) / W, my = pts.reduce((s, r) => s + r.N * Math.log(r.N), 0) / W;
  const a = pts.reduce((s, r) => s + r.N * (r.t - mx) * (Math.log(r.N) - my), 0) / pts.reduce((s, r) => s + r.N * (r.t - mx) ** 2, 0);
  return -Math.LN2 / a;
}
