// ui/format.js：數字的讀與寫。測驗的數字題要讀得懂學生各種寫法；畫面上的數字要用科學記號。

const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };

/**
 * 把學生輸入的數字字串變成數字；讀不懂回傳 null。
 * 接受：0.5、-3、−3（數學減號）、3e8、3×10^8、3x10^8、3*10^8、3×10⁸、３．５（全形）、1,000
 * 為什麼要這麼寬鬆：考試時你會寫 3×10⁸，不會寫 3e8；格式不該害你答錯。
 */
export function parseNum(input) {
  if (input === null || input === undefined) return null;
  let s = String(input).trim();
  if (!s) return null;
  // 全形數字與符號 → 半形
  s = s.replace(/[０-９．－＋]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  s = s.replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/,/g, '');
  // 上標數字 → ^數字
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, (m) => '^' + [...m].map((c) => SUP[c]).join(''));
  // a×10^b → aeb
  const m = s.match(/^([+-]?\d*\.?\d+)(?:[×xX*·]10\^?\(?([+-]?\d+)\)?)?$/);
  if (m) {
    const v = Number(m[2] !== undefined ? `${m[1]}e${m[2]}` : m[1]);
    return Number.isFinite(v) ? v : null;
  }
  // 只有 10^b
  const p = s.match(/^10\^\(?([+-]?\d+)\)?$/);
  if (p) return 10 ** Number(p[1]);
  const v = Number(s);
  return Number.isFinite(v) ? v : null;
}

/** 科學記號：sci(2.998e8) → "2.998 × 10⁸"。 */
export function sci(v, digits = 3) {
  if (!Number.isFinite(v)) return '—';
  if (v === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(v)));
  if (e >= -2 && e <= 3) return trimZeros(v.toPrecision(digits));
  const m = v / 10 ** e;
  return `${trimZeros(m.toPrecision(digits))} × 10${supNum(e)}`;
}

/** 數字轉上標：supNum(-7) → "⁻⁷"。 */
export function supNum(n) {
  const map = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  return String(n).split('').map((c) => map[c] ?? c).join('');
}

function trimZeros(s) {
  return s.includes('.') && !s.includes('e') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
}

/** 固定小數位數，負號用數學減號。 */
export const fix = (v, d = 2) => (Math.abs(v) < 0.5 * 10 ** -d ? (0).toFixed(d) : v.toFixed(d)).replace('-', '−');

/** 分數的顯示：1.2、0.4、2（去掉多餘的 0）。 */
export const pts = (v) => String(Math.round(v * 100) / 100);
