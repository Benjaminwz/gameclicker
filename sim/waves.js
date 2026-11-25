// sim/waves.js：P3「波動、光及聲音」用到的所有物理計算。
// 為什麼獨立成一個檔：動畫（ui/widgets/*）和測試（tests/*）都從這裡拿數字，
// 畫面上看到的、小測驗的標準答案、測試重算的，保證是同一套公式。
// 這個檔案不碰畫面，可以直接在 Node 裡跑。

// ── 常數（SI 單位）──────────────────────────────────────────────
export const C = 299792458;              // 真空光速 m/s（1983 年起是「定義值」，不是量出來的）
export const MU0 = 1.25663706212e-6;     // 真空磁導率 μ₀（N/A²）；2019 年以前定義為 4π×10⁻⁷
export const EPS0 = 8.8541878128e-12;    // 真空電容率 ε₀（F/m）
export const H = 6.62607015e-34;         // 普朗克常數 h（J·s，定義值）
export const EV = 1.602176634e-19;       // 1 eV = 1.602×10⁻¹⁹ J
export const V_SOUND = 343;              // 20 °C 空氣中的聲速，約 343 m/s（國中學過：約 331 + 0.6T）

// ── 1. v = fλ ─────────────────────────────────────────────────
/** 波速 = 頻率 × 波長。 */
export const waveSpeed = (f, lambda) => f * lambda;
/** 波長 = 波速 ÷ 頻率。波速由「介質」決定，頻率由「波源」決定，波長是結果。 */
export const wavelength = (v, f) => v / f;
/** 空氣中的聲速（°C），國中的近似式。 */
export const soundSpeed = (T = 20) => 331 + 0.6 * T;

/**
 * 繩波從繩 1 傳到繩 2（張力相同、只有線密度不同）時，接點的反射與透射（位移的振幅比）。
 * 繩的「阻抗」Z = 張力 ÷ 波速，張力相同時 Z ∝ 1/v，代入 r = (Z₁−Z₂)/(Z₁+Z₂)、t = 2Z₁/(Z₁+Z₂)：
 *   r = (v₂ − v₁)/(v₁ + v₂)    t = 2v₂/(v₁ + v₂)
 * 例：進入比較重（慢）的繩，v₂ < v₁ → r < 0，反射波倒過來（像碰到固定端）。
 * 這是高中範圍以外的公式，只用來讓動畫真實；學測只要知道「頻率不變、波速和波長變」。
 */
export function junction(v1, v2) {
  return { r: (v2 - v1) / (v1 + v2), t: (2 * v2) / (v1 + v2) };
}

// ── 2. 都卜勒效應（課綱：定性）──────────────────────────────────
/**
 * 聲音（介質靜止）的都卜勒頻率。vs > 0：波源「朝向」觀察者；vo > 0：觀察者「朝向」波源。
 *   f' = f (v + vo) / (v − vs)
 * 學測只考定性（靠近 → 變高、遠離 → 變低），公式只拿來讓動畫的讀數正確。
 */
export function dopplerSound(f, { v = V_SOUND, vs = 0, vo = 0 } = {}) {
  return (f * (v + vo)) / (v - vs);
}

/**
 * 光的都卜勒（遠離為正）：λ' = λ √((1+β)/(1−β))，β = v/c。速度遠小於光速時 ≈ λ(1 + v/c)。
 * 遠離 → 波長變長（往紅色那端移）＝紅移；靠近 → 藍移。
 */
export function redshift(lambda, vr) {
  const b = vr / C;
  return lambda * Math.sqrt((1 + b) / (1 - b));
}

// ── 3. 反射與折射 ──────────────────────────────────────────────
/**
 * 波動說的折射：sinθ₁ / sinθ₂ = v₁ / v₂ = λ₁ / λ₂。角度用弧度、從法線量起。
 * 回傳 θ₂；若 sinθ₂ > 1（從慢的介質斜射到快的介質、入射角太大）回傳 null ＝ 全反射。
 */
export function refractAngle(theta1, v1, v2) {
  const s = (Math.sin(theta1) * v2) / v1;
  return s > 1 ? null : Math.asin(s);
}

/** 折射率 n = c / v（真空中的光速 ÷ 介質中的光速）。 */
export const indexOf = (v) => C / v;

/**
 * 牛頓微粒說的折射：光粒子進入水時被水「吸引」，垂直界面的速度分量變大、平行分量不變，
 * 所以 v₁ sinθ₁ = v₂ sinθ₂（平行分量相等） → v₂ = v₁ sinθ₁ / sinθ₂。
 * 偏向法線（θ₂ < θ₁）時，微粒說預測 v₂ > v₁（水中比較快）；波動說預測 v₂ < v₁。
 * 兩種理論都能解釋「偏向法線」，分出勝負要靠「量水中的光速」（傅科，1850 年：比較慢 → 支持波動說）。
 */
export function corpuscularSpeed(theta1, theta2, v1) {
  return (v1 * Math.sin(theta1)) / Math.sin(theta2);
}
export function waveSpeedFromAngles(theta1, theta2, v1) {
  return (v1 * Math.sin(theta2)) / Math.sin(theta1);
}

// ── 4. 干涉 ───────────────────────────────────────────────────
/** 兩點距離。 */
export const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);

/**
 * 兩個同相、同振幅的波源，在程差 Δ 處疊加後的振幅（相對於一個波源的振幅）：|2 cos(πΔ/λ)|。
 *   Δ = mλ → 2（完全建設性，腹線）；Δ = (m + ½)λ → 0（完全破壞性，節線）。
 * inPhase = false（兩波源反相）時條件剛好對調。
 */
export function twoSourceAmp(delta, lambda, inPhase = true) {
  const phase = Math.PI * delta / lambda + (inPhase ? 0 : Math.PI / 2);
  return Math.abs(2 * Math.cos(phase));
}

/** 程差是半波長的幾倍：回傳 { m, kind }，kind 是 'max'（建設）、'min'（破壞）或 'mid'。 */
export function interferenceKind(delta, lambda, inPhase = true, tol = 0.08) {
  const q = Math.abs(delta) / lambda + (inPhase ? 0 : 0.5);
  const frac = q - Math.floor(q);
  if (frac < tol || frac > 1 - tol) return { m: Math.round(q), kind: 'max' };
  if (Math.abs(frac - 0.5) < tol) return { m: Math.floor(q), kind: 'min' };
  return { m: q, kind: 'mid' };
}

/**
 * 雙狹縫屏幕上的相對強度（夫朗和斐近似）：
 *   I(y) = cos²(π d sinθ / λ) × [sin(β)/β]²，β = π a sinθ / λ，sinθ = y / √(y² + L²)
 * d：兩縫中心距離；a：每條縫的寬度（a = 0 表示縫極窄，只看雙縫干涉）；L：縫到屏幕距離。
 */
export function doubleSlitI(y, { lambda, d, L, a = 0 }) {
  const s = y / Math.hypot(y, L);
  const interf = Math.cos((Math.PI * d * s) / lambda) ** 2;
  return interf * singleSlitEnvelope(s, lambda, a);
}

/** 單狹縫的強度包絡 [sin β / β]²，β = π a sinθ / λ。 */
export function singleSlitEnvelope(sinTheta, lambda, a) {
  if (!a) return 1;
  const b = (Math.PI * a * sinTheta) / lambda;
  return Math.abs(b) < 1e-9 ? 1 : (Math.sin(b) / b) ** 2;
}

/**
 * 兩波源連線上（以及整個水面上）有幾條節線。
 * 節線是 |r₁ − r₂| = 定值 的雙曲線；同一個定值有兩支（靠近 S₁、靠近 S₂ 各一支），中垂線是定值 0 的那一條。
 * 程差最大只能到 d（在兩波源連線的延長線上），所以只有「程差 < d」的那些條件存在：
 *   同相：|Δ| = (m + ½)λ < d → 每個 m 兩條 → 共 2 × #{m ≥ 0 : (m + ½)λ < d}
 *   反相：|Δ| = mλ < d → m = 0 是中垂線一條，m ≥ 1 每個兩條
 */
export function nodalLines(d, lambda, inPhase = true) {
  let n = 0;
  if (inPhase) { for (let m = 0; (m + 0.5) * lambda < d; m++) n += 2; }
  else { n = 1; for (let m = 1; m * lambda < d; m++) n += 2; }
  return n;
}

/** 雙狹縫相鄰亮紋間距（小角度近似）Δy ≈ Lλ/d。必修只要求定性：λ 大、L 大、d 小 → 間距大。 */
export const fringeSpacing = (lambda, L, d) => (L * lambda) / d;

/** 從強度函式數值找出「中央亮紋以外第一個亮紋」的位置（測試用來驗證 Lλ/d 的近似）。 */
export function firstSideMax(I, { from = 0, to, steps = 20000 }) {
  let prev = I(from), rising = false, best = null;
  for (let i = 1; i <= steps; i++) {
    const y = from + ((to - from) * i) / steps;
    const v = I(y);
    if (v > prev) rising = true;
    else if (rising && v < prev) { best = from + ((to - from) * (i - 1)) / steps; break; }
    prev = v;
  }
  return best;
}

// ── 5. 繞射 ───────────────────────────────────────────────────
/**
 * 單狹縫第一暗紋的角度：a sinθ = λ。a ≤ λ 時沒有暗紋（波整個散開）→ 回傳 null。
 * 這個角度是「繞射有多明顯」的好指標：λ/a 越大，波散得越開。
 */
export function firstMinAngle(lambda, a) {
  const s = lambda / a;
  return s >= 1 ? null : Math.asin(s);
}

/**
 * 惠更斯原理的數值版：把缺口（寬 a、在 x = 0、中心 y = 0）上 N 個點當成新波源，
 * 每個點發出圓形子波，在 (x, y) 加起來。回傳複數振幅 [re, im]（2D 水波，振幅 ∝ 1/√r）。
 * 動畫畫的是 Re(U e^{−iωt})：先算一次 U，之後每一格只要轉相位，所以可以即時播放。
 */
export function slitField(x, y, { a, k, N = 24 }) {
  let re = 0, im = 0;
  for (let j = 0; j < N; j++) {
    const ys = N === 1 ? 0 : -a / 2 + (a * j) / (N - 1);
    const r = Math.hypot(x, y - ys) + 1e-6;
    const amp = 1 / Math.sqrt(r);
    re += amp * Math.cos(k * r);
    im += amp * Math.sin(k * r);
  }
  return [re / N, im / N];
}

// ── 6. 電磁波 ──────────────────────────────────────────────────
/** 馬克士威：電磁波在真空中的速度 c = 1/√(μ₀ε₀)。 */
export const cFrom = (mu = MU0, eps = EPS0) => 1 / Math.sqrt(mu * eps);
/** 光子能量 E = hf = hc/λ（單位 eV）。 */
export const photonEV = (lambda) => (H * C) / lambda / EV;
/** 頻率 f = c/λ。 */
export const freqOf = (lambda) => C / lambda;

/**
 * 電磁波譜的分區（依波長，單位 m）。邊界是「慣例」，不同書略有不同，而且相鄰波段會重疊
 * （例如 X 射線和 γ 射線其實是依「來源」區分：原子外的電子 vs 原子核）。
 */
export const BANDS = [
  { id: 'gamma', name: 'γ 射線', min: 0, max: 1e-11, color: '#7b4fd6', uses: '放射性原子核衰變發出；放射治療、食品照射滅菌', size: '原子核（約 10⁻¹⁵ m）到原子之間' },
  { id: 'xray', name: 'X 射線', min: 1e-11, max: 1e-8, color: '#4f6bd6', uses: '醫療 X 光、電腦斷層、晶體結構分析', size: '原子（約 10⁻¹⁰ m）' },
  { id: 'uv', name: '紫外線', min: 1e-8, max: 4e-7, color: '#8f5bd8', uses: '殺菌燈（約 254 nm）、曬傷、驗鈔、讓皮膚合成維生素 D', size: '分子、病毒' },
  { id: 'visible', name: '可見光', min: 4e-7, max: 7e-7, color: '#3aa35a', uses: '眼睛看得到：紫 → 藍 → 綠 → 黃 → 橙 → 紅（約 400–700 nm）', size: '細菌、細胞的零件' },
  { id: 'ir', name: '紅外線', min: 7e-7, max: 1e-3, color: '#c0462f', uses: '遙控器（約 940 nm）、熱影像（人體輻射約 10 µm）、光纖通訊', size: '針尖、細胞' },
  { id: 'micro', name: '微波', min: 1e-3, max: 1, color: '#b9792a', uses: '手機與 Wi-Fi（約 1–6 GHz）、微波爐（2.45 GHz）、雷達、衛星通訊', size: '硬幣到手掌' },
  { id: 'radio', name: '無線電波', min: 1, max: Infinity, color: '#6d7d2a', uses: 'FM 廣播（88–108 MHz，約 3 m）、AM 廣播（約 0.5–1.6 MHz，數百公尺）', size: '人、建築物、山' },
];

export function bandOf(lambda) {
  return BANDS.find((b) => lambda >= b.min && lambda < b.max) ?? BANDS[BANDS.length - 1];
}

/**
 * 可見光波長 → 大約的顏色（RGB 0–255）。常見的近似公式（Bruton 1996 的分段線性），只用來上色。
 * 380 nm 以下、750 nm 以上回傳 null（看不見）。
 */
export function wavelengthRGB(nm) {
  if (nm < 380 || nm > 750) return null;
  let r = 0, g = 0, b = 0;
  if (nm < 440) { r = -(nm - 440) / 60; b = 1; }
  else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm < 645) { r = 1; g = -(nm - 645) / 65; }
  else { r = 1; }
  // 兩端眼睛比較不敏感，亮度遞減
  const f = nm < 420 ? 0.3 + (0.7 * (nm - 380)) / 40 : nm > 700 ? 0.3 + (0.7 * (750 - nm)) / 50 : 1;
  const gam = (x) => Math.round(255 * Math.pow(x * f, 0.8));
  return [gam(r), gam(g), gam(b)];
}

/** 氫原子巴耳末系的可見譜線（nm，空氣中的值四捨五入）——都卜勒那一課的「條碼」。 */
export const H_LINES = [656.3, 486.1, 434.0, 410.2];
