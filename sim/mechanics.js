// sim/mechanics.js：P2「力與運動、萬有引力」的計算。動畫與測試共用，不碰畫面。

export const g0 = 9.8;                 // 重力加速度（m/s²，學測常用 9.8 或 10）
export const G = 6.674e-11;            // 萬有引力常數（N·m²/kg²）
export const GM_EARTH = 3.986e14;      // 地球的 GM（m³/s²）
export const R_EARTH = 6.371e6;        // 地球平均半徑（m）

/**
 * 從高度 h 靜止落下，空氣阻力 ½ρC_dAv²（球形約 C_d ≈ 0.47）。回傳落地時間與速度。
 * 沒有空氣（rho = 0）時就是 t = √(2h/g)——和質量無關。
 */
export function fall(h, { m, area, cd = 0.47, rho = 1.2, g = g0, dt = 1e-4 }) {
  let t = 0, v = 0, y = 0;
  const k = (0.5 * rho * cd * area) / m;
  while (y < h) {
    const a = g - k * v * v;
    v += a * dt; y += v * dt; t += dt;
  }
  return { t, v };
}
/** 終端速度：重力 = 空氣阻力。 */
export const terminalV = (m, area, cd = 0.47, rho = 1.2, g = g0) => Math.sqrt((2 * m * g) / (rho * cd * area));

/** 等加速度從靜止：位移 s = ½at²。 */
export const sAt = (a, t) => 0.5 * a * t * t;
/** 第 n 個相等時間間隔（n = 1, 2, 3…）內走的距離比 = 2n − 1（伽利略的奇數比）。 */
export const oddRatio = (n) => 2 * n - 1;

/**
 * 水平面上用力 F 拉靜止的木塊：靜摩擦力最大 μs·N，超過就滑動，改成動摩擦 μk·N。
 * 回傳 { f（摩擦力大小）, a（加速度）, sliding }。
 */
export function pull(F, { m, muS, muK, g = g0 }) {
  const N = m * g;
  if (F <= muS * N) return { f: F, a: 0, sliding: false, N };
  const f = muK * N;
  return { f, a: (F - f) / m, sliding: true, N };
}

/** 斜面上的木塊（角度 θ 弧度）：正向力、下滑分力、會不會滑、滑動時的加速度。 */
export function incline(theta, { m, muS, muK, g = g0 }) {
  const N = m * g * Math.cos(theta), down = m * g * Math.sin(theta);
  const sliding = down > muS * N;
  return { N, down, sliding, f: sliding ? muK * N : down, a: sliding ? (down - muK * N) / m : 0 };
}

/** 虎克定律：彈力 F = kx。 */
export const springX = (F, k) => F / k;

/** 克卜勒第三定律（繞太陽，以「年」和「天文單位」為單位）：T² = a³。 */
export const keplerT = (aAU) => aAU ** 1.5;
/** 牛頓版：繞質量 M 的天體，T² = 4π² a³ / (GM)。 */
export const periodOf = (a, GM) => 2 * Math.PI * Math.sqrt(a ** 3 / GM);
/** 圓軌道速率 v = √(GM/r)；脫離速率 √(2GM/r)。 */
export const circularV = (GM, r) => Math.sqrt(GM / r);
export const escapeV = (GM, r) => Math.sqrt((2 * GM) / r);

/** 萬有引力的大小。 */
export const gravity = (m1, m2, r) => (G * m1 * m2) / (r * r);

/**
 * 軌道積分一步（速度 Verlet：比直接用 v += a·dt 穩定，繞很多圈也不會越飛越遠）。
 * s = { x, y, vx, vy }，中心天體在原點。
 */
export function orbitStep(s, dt, GM) {
  const acc = (x, y) => { const r3 = Math.hypot(x, y) ** 3; return [(-GM * x) / r3, (-GM * y) / r3]; };
  const [ax, ay] = acc(s.x, s.y);
  const vx = s.vx + 0.5 * ax * dt, vy = s.vy + 0.5 * ay * dt;
  const x = s.x + vx * dt, y = s.y + vy * dt;
  const [bx, by] = acc(x, y);
  return { x, y, vx: vx + 0.5 * bx * dt, vy: vy + 0.5 * by * dt };
}

/** 太陽系行星的軌道半長軸（AU）與週期（年）——課本與 NASA 行星資料表的常用值。 */
export const PLANETS = [
  { name: '水星', a: 0.387, T: 0.241 },
  { name: '金星', a: 0.723, T: 0.615 },
  { name: '地球', a: 1.0, T: 1.0 },
  { name: '火星', a: 1.524, T: 1.881 },
  { name: '木星', a: 5.203, T: 11.86 },
  { name: '土星', a: 9.537, T: 29.46 },
];

// ── 單擺 ──（X1 探究與實作用）
/** 算術—幾何平均（AGM）：反覆取 (a+b)/2 與 √(ab)，很快收斂。 */
const agm = (a, b) => { for (let i = 0; i < 30; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return a; };
/**
 * 單擺週期。小角度近似 T₀ = 2π√(L/g)；擺角 θ₀ 較大時，真正的週期是 T₀ ÷ AGM(1, cos(θ₀/2))（精確公式）。
 * 擺錘質量不影響週期（只要擺線質量、空氣阻力可忽略）。
 */
export function pendulumT(L, theta0Deg = 0, g = g0) {
  const T0 = 2 * Math.PI * Math.sqrt(L / g);
  return T0 / agm(1, Math.cos(((theta0Deg * Math.PI) / 180) / 2));
}
