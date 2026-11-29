// sim/bio.js：生物課用到的計算。全部是「真的算」：棋盤方格、性聯遺傳、密碼子表、天擇與遺傳漂變。
// 課程裡的圖和題目的答案都從這裡算出來，tests/answers.test.js 再用另一種寫法獨立驗算。

// ── 孟德爾遺傳：棋盤方格 ──
// 基因型寫成字串，每兩個字母一對等位基因：'AaBb'。大寫為顯性。
/** 一個親代能產生的配子（每對等位基因各取一個；不同對獨立分配）。 */
export function gametes(geno) {
  let out = [''];
  for (let i = 0; i < geno.length; i += 2) {
    const pair = [geno[i], geno[i + 1]];
    out = out.flatMap((g) => pair.map((a) => g + a));
  }
  return out; // 例如 'AaBb' → ['AB', 'Ab', 'aB', 'ab']（可能重複，重複代表機率加倍）
}
/** 兩個配子結合成子代的基因型（每對大寫在前）。 */
export function combine(g1, g2) {
  let s = '';
  for (let i = 0; i < g1.length; i++) { const p = [g1[i], g2[i]].sort((x, y) => (x < y ? -1 : 1)); s += p.join(''); } // 'A' < 'a'
  return s;
}
/** 棋盤方格：回傳 { rows, cols, cells[r][c], geno: {基因型: 機率}, pheno: {表現型: 機率} }。 */
export function punnett(p1, p2) {
  const rows = gametes(p1), cols = gametes(p2), n = rows.length * cols.length;
  const cells = rows.map((r) => cols.map((c) => combine(r, c)));
  const geno = {}, pheno = {};
  for (const row of cells) for (const g of row) { geno[g] = (geno[g] ?? 0) + 1 / n; const ph = phenotype(g); pheno[ph] = (pheno[ph] ?? 0) + 1 / n; }
  return { rows, cols, cells, geno, pheno };
}
/** 完全顯性下的表現型：每對有大寫就寫大寫，否則小寫兩個。例如 'AaBB' → 'AB'、'aabb' → 'ab'。 */
export function phenotype(geno) {
  let s = '';
  for (let i = 0; i < geno.length; i += 2) s += geno[i] === geno[i].toUpperCase() || geno[i + 1] === geno[i + 1].toUpperCase() ? geno[i].toUpperCase() : geno[i].toLowerCase();
  return s;
}

// ── 性聯遺傳（X 染色體上的隱性等位基因，例如紅綠色盲）──
// 母親：'XAXA'、'XAXa'、'XaXa'；父親：'XAY'、'XaY'。
export function xCross(mother, father) {
  const m = [mother.slice(0, 2), mother.slice(2)], f = [father.slice(0, 2), 'Y'];
  const kids = [];
  for (const a of m) for (const b of f) {
    const son = b === 'Y', geno = son ? `${a}Y` : [a, b].sort().join('');
    const affected = son ? a === 'Xa' : a === 'Xa' && b === 'Xa';
    const carrier = !son && !affected && (a === 'Xa' || b === 'Xa');
    kids.push({ geno, son, affected, carrier, p: 0.25 });
  }
  return kids;
}

// ── 中心法則：DNA → mRNA → 胺基酸 ──（標準遺傳密碼表）
const BASES = 'UCAG';
const AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG'; // 依 UCAG×UCAG×UCAG 的順序
export const AA_NAME = {
  F: ['Phe', '苯丙胺酸'], L: ['Leu', '白胺酸'], S: ['Ser', '絲胺酸'], Y: ['Tyr', '酪胺酸'], C: ['Cys', '半胱胺酸'], W: ['Trp', '色胺酸'],
  P: ['Pro', '脯胺酸'], H: ['His', '組胺酸'], Q: ['Gln', '麩醯胺酸'], R: ['Arg', '精胺酸'], I: ['Ile', '異白胺酸'], M: ['Met', '甲硫胺酸'],
  T: ['Thr', '蘇胺酸'], N: ['Asn', '天門冬醯胺'], K: ['Lys', '離胺酸'], V: ['Val', '纈胺酸'], A: ['Ala', '丙胺酸'], D: ['Asp', '天門冬胺酸'],
  E: ['Glu', '麩胺酸'], G: ['Gly', '甘胺酸'], '*': ['終止', '終止密碼'],
};
/** 一個 mRNA 密碼子（3 個鹼基）→ 胺基酸的一字母代號（'*' 是終止）。 */
export function codon(c) {
  const i = BASES.indexOf(c[0]) * 16 + BASES.indexOf(c[1]) * 4 + BASES.indexOf(c[2]);
  return AA[i];
}
const PAIR_RNA = { A: 'U', T: 'A', C: 'G', G: 'C' };
/** 轉錄：DNA 模板股（3'→5' 方向讀）→ 互補的 mRNA（5'→3'）。 */
export const transcribe = (template) => [...template].map((b) => PAIR_RNA[b]).join('');
/** 轉譯：從第一個 AUG 開始，三個一組，遇到終止密碼停止。回傳 { start, codons: [...], aa: [...] }。 */
export function translate(mrna) {
  const start = mrna.indexOf('AUG');
  if (start < 0) return { start, codons: [], aa: [] };
  const codons = [], aa = [];
  for (let i = start; i + 3 <= mrna.length; i += 3) {
    const c = mrna.slice(i, i + 3), a = codon(c);
    codons.push(c); aa.push(a);
    if (a === '*') break;
  }
  return { start, codons, aa };
}

// ── 限制酶：找切位、算片段長度 ──
// site：辨識序列（例如 EcoRI 'GAATTC'），cut：在辨識序列中第幾個鹼基之後切（EcoRI 是 G^AATTC → 1）。
export function cutSites(seq, site, cut) {
  const out = [];
  for (let i = seq.indexOf(site); i >= 0; i = seq.indexOf(site, i + 1)) out.push(i + cut);
  return out;
}
/** 線狀 DNA 被切成的片段長度（鹼基對）；circular = true 時是環狀質體。 */
export function fragments(len, cuts, circular = false) {
  if (!cuts.length) return [len];
  const c = [...cuts].sort((a, b) => a - b);
  if (circular) return c.map((x, i) => (i + 1 < c.length ? c[i + 1] - x : len - x + c[0]));
  return [c[0], ...c.slice(1).map((x, i) => x - c[i]), len - c[c.length - 1]];
}

// ── 族群遺傳：天擇＋遺傳漂變 ──
/**
 * 一代的天擇（隨機交配、族群很大）：p 是 A 的頻率；適存度 wAA、wAa、waa。
 * 下一代 p' = (p²·wAA + pq·wAa) / 平均適存度。
 */
export function selectStep(p, wAA, wAa, waa) {
  const q = 1 - p, wbar = p * p * wAA + 2 * p * q * wAa + q * q * waa;
  return (p * p * wAA + p * q * wAa) / wbar;
}
/** 可重現的亂數（同一個 seed 每次都得到同一串數字，測試和畫面才會一致）。 */
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/** 二項抽樣：n 次、每次機率 p（n 不大，直接數）。 */
export function binomial(n, p, rand) { let k = 0; for (let i = 0; i < n; i++) if (rand() < p) k++; return k; }
/**
 * 萊特–費雪模型：每一代先天擇，再從 2N 個等位基因中隨機抽樣（有限族群的漂變）。
 * 回傳每一代 A 的頻率。N = Infinity 時沒有漂變（只看天擇）。
 */
export function simulate({ p0 = 0.1, gens = 100, wAA = 1, wAa = 1, waa = 1, N = Infinity, seed = 1 }) {
  const rand = rng(seed), out = [p0];
  let p = p0;
  for (let g = 0; g < gens; g++) {
    p = selectStep(p, wAA, wAa, waa);
    if (Number.isFinite(N)) p = binomial(2 * N, p, rand) / (2 * N);
    out.push(p);
  }
  return out;
}

/** 二項分布的機率：C(n,k)·p^k·(1−p)^(n−k)（多基因遺傳：2n 個等位基因裡有 k 個「加深」的）。 */
export function binomPMF(n, k, p = 0.5) {
  let c = 1;
  for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1);
  return c * p ** k * (1 - p) ** (n - k);
}

// ── 細胞週期：一個細胞的 DNA 含量（以 G1 期為 1 單位）──
// 典型的培養人類細胞約 24 小時一個週期：G1 11 h、S 8 h、G2 4 h、M 1 h（教科書常用的代表值，不同細胞差很多）。
export const CYCLE = [['G1', 11], ['S', 8], ['G2', 4], ['M', 1]];
export const CYCLE_HOURS = CYCLE.reduce((a, [, h]) => a + h, 0);
export function dnaAt(t) {
  const T = ((t % CYCLE_HOURS) + CYCLE_HOURS) % CYCLE_HOURS;
  if (T < 11) return 1;
  if (T < 19) return 1 + (T - 11) / 8; // S 期：DNA 複製，從 1 增加到 2
  return 2;                             // G2、M 期（分裂完成的瞬間回到 1）
}
export function phaseAt(t) {
  let T = ((t % CYCLE_HOURS) + CYCLE_HOURS) % CYCLE_HOURS;
  for (const [name, h] of CYCLE) { if (T < h) return name; T -= h; }
  return 'G1';
}

/** 細胞的表面積 ÷ 體積（立方體，邊長 a）：= 6/a。細胞越大，每單位體積分到的表面越少。 */
export const saOverV = (a) => 6 / a;
