// sim/earth.js：地球科學用到的計算（不碰畫面，可在 Node 測試）。
// 數值都是課本與常見資料的大約值；用途是讓圖形和讀數「方向、數量級」正確。

// ── E1 宇宙與天體 ─────────────────────────────────────────────
export const H0 = 70;                     // 哈伯常數（km/s/Mpc），目前量測值約 67–73
/** 哈伯定律：退行速度 v = H₀ d（d 以 Mpc 計，v 以 km/s 計）。 */
export const hubbleV = (dMpc, H = H0) => H * dMpc;
/** 星等差 Δm 對應的亮度比：每差 5 等，亮度差 100 倍 → 100^(Δm/5)。 */
export const brightnessRatio = (dm) => 100 ** (dm / 5);
/** 距離模數：m − M = 5 log₁₀(d / 10 pc)。 */
export const absMag = (m, dPc) => m - 5 * Math.log10(dPc / 10);
export const appMag = (M, dPc) => M + 5 * Math.log10(dPc / 10);
/** 維因定律：黑體輻射最強的波長 λmax = b / T。 */
export const WIEN = 2.898e-3;
export const wienPeak = (T) => WIEN / T;
/** 普朗克黑體輻射（相對強度，波長 m、溫度 K）。 */
export function planck(lambda, T) {
  const h = 6.626e-34, c = 2.998e8, k = 1.381e-23;
  return 1 / (lambda ** 5 * (Math.exp((h * c) / (lambda * k * T)) - 1));
}

// ── E2 固體地球 ───────────────────────────────────────────────
/** 簡化的地球分層（深度 km）與地震波速（km/s，大約值）。S 波無法通過液態外核。 */
export const LAYERS = [
  { name: '地殼', top: 0, bot: 35, vp: 6.5, vs: 3.7, state: '固體' },
  { name: '地函', top: 35, bot: 2900, vp: 11, vs: 6, state: '固體（可緩慢流動）' },
  { name: '外核', top: 2900, bot: 5150, vp: 9, vs: 0, state: '液體' },
  { name: '內核', top: 5150, bot: 6371, vp: 11, vs: 3.5, state: '固體' },
];
export const R_E = 6371;
/** 某深度的 P 波、S 波速度。 */
export function waveSpeedAt(depth, kind = 'P') {
  const L = LAYERS.find((l) => depth >= l.top && depth <= l.bot) ?? LAYERS[LAYERS.length - 1];
  return kind === 'P' ? L.vp : L.vs;
}
/** P 波陰影區（震央角距，度）：約 103°–142°；S 波在約 103° 以外收不到（直接波）。 */
export const P_SHADOW = [103, 142];
export const S_SHADOW_FROM = 103;
/** 用 P 波與 S 波到達的時間差估計震源距離：d = Δt / (1/vS − 1/vP)。 */
export const quakeDistance = (dt, vp = 6, vs = 3.5) => dt / (1 / vs - 1 / vp);

// ── E3 地球的歷史 ─────────────────────────────────────────────
/** 放射性衰變：剩下的比例 (1/2)^(t/T)。 */
export const remaining = (t, half) => 0.5 ** (t / half);
/** 由剩下的比例反推年代：t = T × log₂(1/剩下比例)。 */
export const ageFrom = (fraction, half) => half * Math.log2(1 / fraction);
export const HALF_LIFE = { C14: 5730, K40: 1.25e9, U238: 4.47e9 };

// ── E4 大氣與天氣 ─────────────────────────────────────────────
/** 飽和水氣壓（hPa），Tetens／Magnus 型經驗式（Bolton 1980），T 為 °C。 */
export const satVapor = (T) => 6.112 * Math.exp((17.67 * T) / (T + 243.5));
/** 飽和水氣量（g/m³）：ρ = e / (R_v T)。 */
export const satDensity = (T) => (satVapor(T) * 100) / (461.5 * (T + 273.15)) * 1000;
/** 相對濕度（%）＝ 實際水氣壓 ÷ 飽和水氣壓。 */
export const relHumidity = (T, Td) => (satVapor(Td) / satVapor(T)) * 100;
/** 由氣溫與相對濕度求露點（°C）。 */
export function dewPoint(T, RH) {
  const e = (RH / 100) * satVapor(T), l = Math.log(e / 6.112);
  return (243.5 * l) / (17.67 - l);
}
export const DRY_LAPSE = 9.8;   // 未飽和空氣上升，每公里降溫約 9.8 °C（課本常用 10）
export const MOIST_LAPSE = 6;   // 飽和空氣上升，每公里約降 6 °C（隨溫度變化，約 4–7）
/** 抬升凝結高度（m）：約 125 m ×（氣溫 − 露點）。 */
export const lclHeight = (T, Td) => 125 * (T - Td);
/** 對流層的標準大氣：每公里約降 6.5 °C。 */
export const stdTemp = (zKm, T0 = 15) => T0 - 6.5 * zKm;
/** 氣壓隨高度大約指數遞減（尺度高度約 8 km）：每升高約 5.5 km 減為一半。 */
export const pressureAt = (zKm, P0 = 1013) => P0 * Math.exp(-zKm / 8);

// ── E6 季節 ───────────────────────────────────────────────────
export const TILT = 23.5;
/** 正午太陽仰角 = 90° − |緯度 − 太陽直射緯度|。 */
export const noonAltitude = (lat, decl) => 90 - Math.abs(lat - decl);
/** 晝長（小時）：cos H = −tanφ tanδ。 */
export function dayLength(lat, decl) {
  const x = -Math.tan((lat * Math.PI) / 180) * Math.tan((decl * Math.PI) / 180);
  if (x <= -1) return 24;
  if (x >= 1) return 0;
  return (2 * Math.acos(x) * 180) / Math.PI / 15;
}
/** 一年中第 n 天（1 月 1 日 = 1）的太陽直射緯度（近似）。 */
export const declination = (n) => -TILT * Math.cos((2 * Math.PI * (n + 10)) / 365);
