// sim/chem.js：化學單元用到的資料與計算（不碰畫面，可在 Node 測試）。
// 數值取課本與常用化學手冊的值（原子量取一位小數；溶解度為常見表列值）。

export const NA = 6.02e23; // 亞佛加厥數

/** 前 20 號元素＋常用元素：[符號, 中文, 原子序, 原子量, 族, 週期, 類別]。類別：metal、metalloid、nonmetal、noble */
export const ELEMENTS = [
  ['H', '氫', 1, 1.0, 1, 1, 'nonmetal'], ['He', '氦', 2, 4.0, 18, 1, 'noble'],
  ['Li', '鋰', 3, 6.9, 1, 2, 'metal'], ['Be', '鈹', 4, 9.0, 2, 2, 'metal'], ['B', '硼', 5, 10.8, 13, 2, 'metalloid'], ['C', '碳', 6, 12.0, 14, 2, 'nonmetal'],
  ['N', '氮', 7, 14.0, 15, 2, 'nonmetal'], ['O', '氧', 8, 16.0, 16, 2, 'nonmetal'], ['F', '氟', 9, 19.0, 17, 2, 'nonmetal'], ['Ne', '氖', 10, 20.2, 18, 2, 'noble'],
  ['Na', '鈉', 11, 23.0, 1, 3, 'metal'], ['Mg', '鎂', 12, 24.3, 2, 3, 'metal'], ['Al', '鋁', 13, 27.0, 13, 3, 'metal'], ['Si', '矽', 14, 28.1, 14, 3, 'metalloid'],
  ['P', '磷', 15, 31.0, 15, 3, 'nonmetal'], ['S', '硫', 16, 32.1, 16, 3, 'nonmetal'], ['Cl', '氯', 17, 35.5, 17, 3, 'nonmetal'], ['Ar', '氬', 18, 39.9, 18, 3, 'noble'],
  ['K', '鉀', 19, 39.1, 1, 4, 'metal'], ['Ca', '鈣', 20, 40.1, 2, 4, 'metal'],
].map(([sym, name, Z, mass, group, period, kind]) => ({ sym, name, Z, mass, group, period, kind }));
export const BY_SYM = Object.fromEntries(ELEMENTS.map((e) => [e.sym, e]));
const EXTRA_MASS = { Fe: 55.8, Cu: 63.5, Zn: 65.4, Ag: 107.9, I: 126.9 };
export const massOf = (sym) => BY_SYM[sym]?.mass ?? EXTRA_MASS[sym];

/** 價電子數（主族元素：族號的個位數；鈍氣 He 為 2、其他 8）。 */
export const valence = (e) => (e.group === 18 ? (e.Z === 2 ? 2 : 8) : e.group <= 2 ? e.group : e.group - 10);
/** 電子排列（K、L、M、N 殼層，只適用前 20 號）。 */
export function shells(Z) {
  const cap = [2, 8, 8, 2];
  const out = [];
  let left = Z;
  for (const c of cap) { if (left <= 0) break; const n = Math.min(c, left); out.push(n); left -= n; }
  return out;
}

/** 化學式的式量：parseFormula('H2SO4') → { H: 2, S: 1, O: 4 }（支援括號，如 Ca(OH)2）。 */
export function parseFormula(f) {
  const stack = [{}];
  const re = /([A-Z][a-z]?|\(|\))(\d*)/g;
  let m;
  while ((m = re.exec(f))) {
    const [, tok, num] = m, n = num ? Number(num) : 1;
    if (tok === '(') stack.push({});
    else if (tok === ')') { const g = stack.pop(); for (const [k, v] of Object.entries(g)) stack[stack.length - 1][k] = (stack[stack.length - 1][k] ?? 0) + v * n; }
    else stack[stack.length - 1][tok] = (stack[stack.length - 1][tok] ?? 0) + n;
  }
  return stack[0];
}
export const molarMass = (f) => Object.entries(parseFormula(f)).reduce((s, [k, n]) => s + massOf(k) * n, 0);

/** 平均原子量（同位素加權）：iso = [[質量, 豐度], ...]。 */
export const avgMass = (iso) => iso.reduce((s, [m, p]) => s + m * p, 0) / iso.reduce((s, [, p]) => s + p, 0);

/** 溶解度（g 溶質／100 g 水），常見表列值，中間線性內插。 */
export const SOLUBILITY = {
  KNO3: [[0, 13.3], [20, 31.6], [40, 63.9], [60, 110], [80, 169], [100, 246]],
  NaCl: [[0, 35.7], [20, 36.0], [40, 36.6], [60, 37.3], [80, 38.4], [100, 39.8]],
};
export function solubility(salt, T) {
  const t = SOLUBILITY[salt];
  for (let i = 1; i < t.length; i++) if (T <= t[i][0]) { const [a, sa] = t[i - 1], [b, sb] = t[i]; return sa + ((T - a) * (sb - sa)) / (b - a); }
  return t[t.length - 1][1];
}

/** 體積莫耳濃度 M = 溶質莫耳數 ÷ 溶液體積（L）。 */
export const molarity = (grams, formula, liters) => grams / molarMass(formula) / liters;

/** pH 與 [H⁺]：pH = −log[H⁺]；25 °C 時 [H⁺][OH⁻] = 1.0×10⁻¹⁴。 */
export const pH = (H) => -Math.log10(H);
export const KW = 1e-14;
/** 弱酸 HA 的 [H⁺]：解 x²/(C − x) = Ka。 */
export const weakAcidH = (C, Ka) => (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * C)) / 2;
export const KA_ACETIC = 1.8e-5;

/** 三相圖的關鍵點（溫度 °C、壓力 atm）。 */
export const PHASE = {
  water: { triple: [0.01, 0.006], critical: [374, 218], normalBoil: [100, 1], normalMelt: [0, 1] },
  co2: { triple: [-56.6, 5.11], critical: [31.0, 72.8], sublime: [-78.5, 1] },
};

/** 金屬活性序（越前面越容易失去電子）。 */
export const ACTIVITY = ['K', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Pb', 'H', 'Cu', 'Ag', 'Au'];
/** 金屬 A 放進 B 離子的溶液，會不會置換出 B？（A 比 B 活潑才會） */
export const displaces = (A, B) => ACTIVITY.indexOf(A) < ACTIVITY.indexOf(B);
