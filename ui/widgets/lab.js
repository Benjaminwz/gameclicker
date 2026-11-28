// ui/widgets/lab.js：「學測實驗室」的手操實驗。每一個畫面都由簡單的數學模型算出來：
//
// INDICATORS / indicatorColor ：指示劑在變色範圍內「內插」出中間色（綠色的溴瑞香草酚藍就是黃＋藍）。
// PeroxideLab ：雙氧水分解、排水集氣。氧氣總量 = 雙氧水莫耳數 ÷ 2（化學計量決定）；
//               催化劑的「接觸面積」只決定速率 k：V(t) = V總 (1 − e^(−kt))。
// CheeseLab   ：乳酸菌把乳糖變成乳酸，pH 隨時間下降（示意的邏輯斯曲線）；pH ≤ 5.3 酪蛋白開始凝聚。
// RootTip     ：洋蔥根尖的顯微視野：每個細胞依它所在的時期畫出染色體。
// DNAExtract  ：奇異果 DNA 粗萃取的七個步驟，每一步畫出試劑對細胞、膜、蛋白質、DNA 做了什麼。
// dcpip       ：DCPIP 光反應實驗：DCPIP 接受光反應放出的電子而褪色，速率 ∝ 葉綠體量 × 有光 × 有活性。

import { Anim } from './anim.js';

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t))));
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

// ── 酸鹼指示劑（變色範圍取 115 學測自然第 21 題表 3 的數值）───────────────────
export const INDICATORS = [
  { id: 'mo', name: '甲基橙', lo: 3.2, hi: 4.4, acid: [214, 45, 45], mid: [240, 130, 40], base: [240, 200, 40], an: '紅', bn: '黃' },
  { id: 'mr', name: '甲基紅', lo: 4.2, hi: 6.3, acid: [214, 45, 45], mid: [240, 130, 40], base: [240, 200, 40], an: '紅', bn: '黃' },
  { id: 'btb', name: '溴瑞香草酚藍', lo: 6.0, hi: 7.6, acid: [240, 200, 40], mid: [60, 165, 80], base: [40, 90, 210], an: '黃', bn: '藍' },
  { id: 'pr', name: '酚紅', lo: 6.8, hi: 8.4, acid: [240, 200, 40], mid: [240, 130, 40], base: [214, 45, 45], an: '黃', bn: '紅' },
  { id: 'pp', name: '酚酞', lo: 8.2, hi: 10.0, acid: null, base: [222, 60, 150], an: '無色', bn: '紅' },
];
/** 指示劑在 pH 時的顏色（null = 無色）與文字。 */
export function indicatorColor(ind, pH) {
  const t = (pH - ind.lo) / (ind.hi - ind.lo);
  const where = t <= 0 ? 'acid' : t >= 1 ? 'base' : 'mid';
  if (!ind.acid) return { color: t <= 0 ? null : ind.base, alpha: Math.max(0, Math.min(1, t)), where, text: t <= 0 ? '無色' : t >= 1 ? '紅色' : '淡紅色' };
  // 經過中間色內插：黃→藍在 RGB 直接混會變灰，真實的溴瑞香草酚藍中間是綠色
  const c = ind.mid ? (t < 0.5 ? mix(ind.acid, ind.mid, 2 * t) : mix(ind.mid, ind.base, 2 * t - 1)) : mix(ind.acid, ind.base, t);
  const text = where === 'acid' ? `${ind.an}色` : where === 'base' ? `${ind.bn}色` : ({ 紅黃: '橙色', 黃藍: '綠色', 黃紅: '橙色' }[ind.an + ind.bn] ?? '中間色');
  return { color: c, alpha: 1, where, text };
}
/** 看到某個顏色之後，能推出的 pH 範圍。 */
export function rangeFrom(ind, where) {
  return where === 'acid' ? [0, ind.lo] : where === 'base' ? [ind.hi, 14] : [ind.lo, ind.hi];
}

/** 一支試管的 SVG（liquid: [r,g,b] 或 null = 無色透明）。 */
export function tubeSVG({ liquid, alpha = 1, label = '', w = 46, h = 130, layer = null, fluff = false, bubbles = 0, precip = 0 }) {
  const lx = 8, lw = w - 16, top = 14, bot = h - 22, fill = top + (bot - top) * 0.3;
  const parts = [`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">`];
  const col = liquid ? rgb(liquid, 0.35 + 0.55 * alpha) : 'rgba(200,220,235,0.35)';
  parts.push(`<path d="M${lx} ${fill} L${lx} ${bot - lw / 2} A${lw / 2} ${lw / 2} 0 0 0 ${lx + lw} ${bot - lw / 2} L${lx + lw} ${fill} Z" style="fill:${col}"/>`);
  if (layer) parts.push(`<rect x="${lx}" y="${fill}" width="${lw}" height="${(bot - fill) * 0.3}" style="fill:${layer}"/>`);
  if (fluff) for (let i = 0; i < 7; i++) parts.push(`<path d="M${lx + 4 + i * 3} ${fill + (bot - fill) * 0.3 - 2} q 3 -6 6 0" style="fill:none;stroke:#fff;stroke-width:2"/>`);
  for (let i = 0; i < bubbles; i++) parts.push(`<circle cx="${lx + 6 + ((i * 7) % (lw - 10))}" cy="${bot - 10 - ((i * 13) % (bot - fill - 14))}" r="2.2" style="fill:none;stroke:var(--text-2)"/>`);
  if (precip) parts.push(`<ellipse cx="${lx + lw / 2}" cy="${bot - 6}" rx="${lw / 2 - 2}" ry="${4 * precip}" style="fill:#eee;stroke:#bbb"/>`);
  parts.push(`<path d="M${lx} 6 L${lx} ${bot - lw / 2} A${lw / 2} ${lw / 2} 0 0 0 ${lx + lw} ${bot - lw / 2} L${lx + lw} 6" style="fill:none;stroke:var(--text-2);stroke-width:1.5"/>`);
  if (label) parts.push(`<text x="${w / 2}" y="${h - 4}" text-anchor="middle" style="fill:var(--text);font:12px var(--font)">${label}</text>`);
  parts.push('</svg>');
  return parts.join('');
}

// ── 雙氧水分解 ─────────────────────────────────────────────────────────
export const MOLAR_V = 24.5; // 25 ℃、1 atm 時 1 莫耳氣體約 24.5 L（113 學測第 14 題也用這個值）
/** 3% 雙氧水約 0.88 M（每 100 mL 含 3 g H₂O₂，分子量 34）。 */
export const h2o2Molar = (percent) => (percent * 10) / 34;
/** 產生的氧氣總體積（mL）：2H₂O₂ → 2H₂O + O₂。 */
export const o2Total = (mL, percent) => ((h2o2Molar(percent) * mL) / 1000 / 2) * MOLAR_V * 1000;
export const CATALYST = { none: { name: '不加', k: 0.002 }, lump: { name: '塊狀 MnO₂', k: 0.025 }, powder: { name: '粉末 MnO₂', k: 0.1 } };

export class PeroxideLab extends Anim {
  constructor(parent, { mL = 20, percent = 3, cat = 'powder', height = 330 } = {}) {
    super(parent, { height, label: '雙氧水分解與排水集氣' });
    Object.assign(this, { mL, percent, cat });
    this.runs = []; this.reset();
  }
  set(k, v) { this[k] = v; this.reset(); }
  reset() { this.time = 0; this.bub = []; this.refresh?.(); }
  vmax() { return o2Total(this.mL, this.percent); }
  V(t, cat = this.cat, vmax = this.vmax()) { return vmax * (1 - Math.exp(-CATALYST[cat].k * t)); }
  keep() { this.runs.push({ cat: this.cat, vmax: this.vmax(), name: `${CATALYST[this.cat].name}、${this.mL} mL ${this.percent}%` }); if (this.runs.length > 3) this.runs.shift(); this.refresh(); }
  update(dt) {
    this.time = Math.min(120, this.time + dt * 6); // 畫面 1 秒 = 實驗 6 秒
    const rate = CATALYST[this.cat].k * (this.vmax() - this.V(this.time));
    if (Math.random() < rate * dt * 2) this.bub.push({ x: Math.random(), y: 0 });
    for (const b of this.bub) b.y += dt * 0.8;
    this.bub = this.bub.filter((b) => b.y < 1);
  }
  render(ctx, W, H) {
    const c = this.c, gw = Math.min(260, W * 0.42);
    // 錐形瓶
    const fx = 50, fy = 220;
    ctx.strokeStyle = c.text2; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(fx - 8, 120); ctx.lineTo(fx - 8, 150); ctx.lineTo(fx - 40, fy); ctx.lineTo(fx + 40, fy); ctx.lineTo(fx + 8, 150); ctx.lineTo(fx + 8, 120); ctx.stroke();
    ctx.fillStyle = 'rgba(160,200,230,0.45)';
    ctx.beginPath(); ctx.moveTo(fx - 30, 195); ctx.lineTo(fx - 40, fy); ctx.lineTo(fx + 40, fy); ctx.lineTo(fx + 30, 195); ctx.fill();
    if (this.cat !== 'none') { ctx.fillStyle = '#333'; for (let i = 0; i < (this.cat === 'powder' ? 40 : 4); i++) { const s = this.cat === 'powder' ? 1.5 : 5; ctx.fillRect(fx - 30 + ((i * 37) % 60), fy - 4 - ((i * 7) % 6), s, s); } }
    ctx.fillStyle = c.text2;
    for (const b of this.bub) { ctx.beginPath(); ctx.arc(fx - 20 + b.x * 40, fy - 6 - b.y * 60, 2, 0, 7); ctx.fill(); }
    // 導管與倒立量筒（排水集氣）
    ctx.beginPath(); ctx.moveTo(fx, 120); ctx.lineTo(fx, 100); ctx.lineTo(150, 100); ctx.lineTo(150, 205); ctx.stroke();
    ctx.fillStyle = 'rgba(160,200,230,0.35)'; ctx.fillRect(110, 190, 90, 40); ctx.strokeRect(110, 190, 90, 40);
    const vm = 250, cylTop = 60, cylBot = 215, gas = Math.min(1, this.V(this.time) / vm);
    ctx.fillStyle = 'rgba(160,200,230,0.45)'; ctx.fillRect(140, cylTop + (cylBot - cylTop) * gas, 30, (cylBot - cylTop) * (1 - gas));
    ctx.strokeRect(140, cylTop, 30, cylBot - cylTop);
    this.text(`O₂ ${this.V(this.time).toFixed(0)} mL`, 155, cylTop - 6, { size: 12, align: 'center', weight: 700, color: c.text });
    this.text(`t = ${this.time.toFixed(0)} s`, 12, 18, { size: 12 });
    // 右：V–t 圖（目前這一次 + 保留的前幾次）
    const gx0 = W - gw - 10, gx1 = W - 10, gy0 = H - 30, gy1 = 30;
    const TX = (t) => gx0 + (t / 120) * (gx1 - gx0), VY = (v) => gy0 - (v / vm) * (gy0 - gy1);
    ctx.strokeStyle = c.text2; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx0, gy1); ctx.lineTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.stroke();
    this.text('O₂ 體積（mL）', gx0, gy1 - 8, { size: 11 }); this.text('時間（s）', gx1, gy0 + 16, { size: 11, align: 'right' });
    for (const v of [100, 200]) this.text(String(v), gx0 - 4, VY(v) + 4, { size: 10, align: 'right' });
    const cols = [c.text2, c.good, c.wave2 || c.warn];
    this.runs.forEach((r, i) => {
      ctx.strokeStyle = cols[i]; ctx.setLineDash([5, 4]); ctx.beginPath();
      for (let t = 0; t <= 120; t += 2) { const y = VY(this.V(t, r.cat, r.vmax)); t ? ctx.lineTo(TX(t), y) : ctx.moveTo(TX(t), y); }
      ctx.stroke(); ctx.setLineDash([]);
    });
    ctx.strokeStyle = c.bad; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let t = 0; t <= this.time; t += 1) { const y = VY(this.V(t)); t ? ctx.lineTo(TX(t), y) : ctx.moveTo(TX(t), y); }
    ctx.stroke();
    ctx.strokeStyle = c.border; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(gx0, VY(this.vmax())); ctx.lineTo(gx1, VY(this.vmax())); ctx.stroke(); ctx.setLineDash([]);
  }
}

// ── 乳酪：發酵讓 pH 下降 ───────────────────────────────────────────────
/** 示意模型：菌種在各溫度的相對速率（菌種 A 的最適溫度約 32 ℃，數字是假設的）。 */
export const CULTURE = { 28: 0.6, 32: 1.0, 40: 0.35 };
export const CURD_PH = 5.3; // 112 學測：乳酪的凝聚過程始於 pH 5.3
export const milkPH = (hours, rate) => 4.6 + 2.0 / (1 + Math.exp(0.9 * rate * (hours - 9 / rate)));

export class CheeseLab extends Anim {
  constructor(parent, { temp = 32, height = 300 } = {}) {
    super(parent, { height, label: '乳酸發酵讓牛奶變酸、酪蛋白凝聚' });
    this.temp = temp; this.hours = 0;
    this.dots = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), vx: Math.random() - 0.5, vy: Math.random() - 0.5 }));
  }
  set(k, v) { this[k] = v; this.hours = 0; this.refresh(); }
  pH(h = this.hours) { return milkPH(h, CULTURE[this.temp]); }
  update(dt) {
    this.hours = (this.hours + dt * 1.2) % 26;
    const clump = this.pH() <= CURD_PH;
    for (const d of this.dots) {
      if (clump) { d.vx += (0.5 - d.x) * 0.02 + (d.x < 0.5 ? -0.004 : 0.004); d.vy += (0.7 - d.y) * 0.02; }
      d.x = Math.min(1, Math.max(0, d.x + d.vx * dt * 0.1)); d.y = Math.min(1, Math.max(0, d.y + d.vy * dt * 0.1));
      d.vx *= 0.96; d.vy *= 0.96; if (!clump) { d.vx += (Math.random() - 0.5) * 0.2; d.vy += (Math.random() - 0.5) * 0.2; }
    }
  }
  render(ctx, W, H) {
    const c = this.c, bx = 20, by = 56, bw = Math.min(200, W * 0.35), bh = H - 80, p = this.pH();
    ctx.fillStyle = 'rgba(250,248,235,0.95)'; ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = c.text2; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, bh);
    const clump = p <= CURD_PH;
    for (const d of this.dots) {
      ctx.fillStyle = clump ? '#d8d2b8' : '#efe9d2';
      ctx.beginPath(); ctx.arc(bx + 6 + d.x * (bw - 12), by + 6 + d.y * (bh - 12), clump ? 5 : 3, 0, 7); ctx.fill();
    }
    this.text(clump ? '酪蛋白凝聚成凝乳' : '酪蛋白分散在牛奶中', bx, by - 8, { size: 12, color: c.text2 });
    // pH–時間圖
    const gx0 = bx + bw + 50, gx1 = W - 12, gy0 = H - 30, gy1 = 30;
    const TX = (h) => gx0 + (h / 24) * (gx1 - gx0), PY = (v) => gy0 - ((v - 4.4) / (7 - 4.4)) * (gy0 - gy1);
    ctx.strokeStyle = c.text2; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx0, gy1); ctx.lineTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.stroke();
    for (const v of [4.6, 5.3, 6.0, 6.6]) this.text(v.toFixed(1), gx0 - 4, PY(v) + 4, { size: 10, align: 'right' });
    for (const h of [0, 6, 12, 18, 24]) this.text(String(h), TX(h), gy0 + 14, { size: 10, align: 'center' });
    this.text('pH', gx0 + 4, gy1 - 6, { size: 11 }); this.text('時間（小時）', gx1, gy0 - 6, { size: 11, align: 'right' });
    ctx.strokeStyle = c.warn; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(gx0, PY(CURD_PH)); ctx.lineTo(gx1, PY(CURD_PH)); ctx.stroke(); ctx.setLineDash([]);
    this.text('pH 5.3：開始凝聚', gx1, PY(CURD_PH) - 4, { size: 11, align: 'right', color: c.warn });
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let h = 0; h <= this.hours; h += 0.1) { const y = PY(this.pH(h)); h ? ctx.lineTo(TX(h), y) : ctx.moveTo(TX(h), y); }
    ctx.stroke();
    this.text(`${this.hours.toFixed(1)} 小時：pH ${p.toFixed(2)}　[H⁺] 是原來的 ${Math.pow(10, 6.6 - p).toFixed(1)} 倍`, 12, 18, { size: 12, weight: 700, color: c.text });
  }
}

// ── 洋蔥根尖 ───────────────────────────────────────────────────────────
export const PHASES = [
  { id: 'inter', name: '間期', share: 0.82 },
  { id: 'pro', name: '前期', share: 0.08 },
  { id: 'meta', name: '中期', share: 0.04 },
  { id: 'ana', name: '後期', share: 0.02 },
  { id: 'telo', name: '末期', share: 0.04 },
];
export class RootTip extends Anim {
  constructor(parent, { cols = 9, rows = 6, height = 300, seed = 7 } = {}) {
    super(parent, { height, label: '洋蔥根尖分生區的顯微視野', still: true });
    let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    // 各時期的細胞數照比例分配（至少 1 個），再打散位置：視野的比例才會接近真實的時間比例
    const n = cols * rows, want = PHASES.map((p) => Math.max(1, Math.round(p.share * n)));
    want[0] = n - want.slice(1).reduce((a, b) => a + b, 0);
    const ks = want.flatMap((m, k) => Array(m).fill(k));
    for (let i = ks.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ks[i], ks[j]] = [ks[j], ks[i]]; }
    this.cells = ks.map((k) => ({ k, rot: (rnd() - 0.5) * 0.3, j: rnd() }));
    Object.assign(this, { cols, rows, labels: false, pick: null });
  }
  set(k, v) { this[k] = v; this.refresh(); }
  counts() { return PHASES.map((_, k) => this.cells.filter((c) => c.k === k).length); }
  render(ctx, W, H) {
    const c = this.c, cw = Math.min(64, (W - 20) / this.cols), ch = (H - 20) / this.rows, x0 = (W - cw * this.cols) / 2;
    ctx.fillStyle = '#f3e9ee'; ctx.fillRect(0, 0, W, H);
    this.cells.forEach((cell, i) => {
      const x = x0 + (i % this.cols) * cw, y = 10 + Math.floor(i / this.cols) * ch, cx = x + cw / 2, cy = y + ch / 2;
      const on = this.pick === null || this.pick === cell.k;
      ctx.globalAlpha = on ? 1 : 0.25;
      ctx.strokeStyle = '#b38aa0'; ctx.lineWidth = 1.2; ctx.strokeRect(x + 1, y + 1, cw - 2, ch - 2);
      ctx.strokeStyle = '#7a2d55'; ctx.fillStyle = '#7a2d55'; ctx.lineWidth = 2;
      const r = Math.min(cw, ch) * 0.28;
      if (cell.k === 0) { ctx.globalAlpha *= 0.5; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.globalAlpha = on ? 1 : 0.25; ctx.beginPath(); ctx.arc(cx + r * 0.3, cy - r * 0.2, 2, 0, 7); ctx.fillStyle = '#4a0f30'; ctx.fill(); }
      else if (cell.k === 1) { for (let q = 0; q < 6; q++) { const a = q + cell.j * 6; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 0.2, cy + Math.sin(a) * r * 0.2); ctx.quadraticCurveTo(cx + Math.cos(a + 1) * r, cy + Math.sin(a + 1) * r, cx + Math.cos(a + 0.4) * r * 0.9, cy + Math.sin(a + 0.4) * r * 0.9); ctx.stroke(); } }
      else if (cell.k === 2) { for (let q = -3; q <= 3; q++) { ctx.beginPath(); ctx.moveTo(cx - 3, cy + q * r * 0.22); ctx.lineTo(cx + 3, cy + q * r * 0.22); ctx.stroke(); } }
      else if (cell.k === 3) { for (const sgn of [-1, 1]) for (let q = -2; q <= 2; q++) { const xx = cx + sgn * r * 0.75; ctx.beginPath(); ctx.moveTo(xx, cy + q * r * 0.25); ctx.lineTo(xx - sgn * 6, cy + q * r * 0.25 + 3); ctx.stroke(); } }
      else { for (const sgn of [-1, 1]) { ctx.globalAlpha = (on ? 1 : 0.25) * 0.6; ctx.beginPath(); ctx.arc(cx + sgn * cw * 0.25, cy, r * 0.55, 0, 7); ctx.fill(); } ctx.globalAlpha = on ? 1 : 0.25; ctx.strokeStyle = '#b38aa0'; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(cx, y + 4); ctx.lineTo(cx, y + ch - 4); ctx.stroke(); ctx.setLineDash([]); }
      if (this.labels) this.text(PHASES[cell.k].name, x + 4, y + 13, { size: 10, color: '#4a0f30', weight: 700 });
      ctx.globalAlpha = 1;
    });
  }
}

// ── DNA 粗萃取 ─────────────────────────────────────────────────────────
export const DNA_STEPS = [
  ['奇異果細胞', '每個細胞有細胞膜，DNA 在細胞核裡，纏繞在組蛋白（蛋白質）上。'],
  ['果汁機打碎', '把組織打散、細胞分開，讓之後加的試劑碰得到每個細胞。這一步還沒有把膜打破。'],
  ['加清潔劑', '清潔劑是<b>界面活性劑</b>：親油端鑽進由磷脂質組成的細胞膜、核膜，把膜溶解，DNA 被放出來。'],
  ['加食鹽水', 'Na⁺ 中和 DNA 磷酸根的負電荷，讓 DNA 分子比較容易聚集；也有助於把蛋白質和 DNA 分開。'],
  ['加新鮮鳳梨汁', '鳳梨含有<b>蛋白酶</b>（鳳梨酵素），把纏著 DNA 的蛋白質切碎。罐頭鳳梨汁加熱過，酵素已失去活性，沒有用。'],
  ['過濾', '濾掉果肉碎片，留下含 DNA 的濾液。'],
  ['沿杯壁加冰酒精', 'DNA 不溶於酒精，在濾液和酒精的交界處析出成<b>白色棉絮</b>。這團是很多 DNA 分子（混了一些 RNA、蛋白質），<b>不是染色體</b>。'],
];
export class DNAExtract extends Anim {
  constructor(parent, { height = 260 } = {}) {
    super(parent, { height, label: 'DNA 粗萃取的步驟' });
    this.step = 0;
    this.bits = Array.from({ length: 36 }, (_, i) => ({ i, x: Math.random(), y: Math.random(), a: Math.random() * 6 }));
  }
  set(k, v) { this[k] = v; this.refresh(); }
  render(ctx, W, H) {
    const c = this.c, s = this.step, cx = W / 2, top = 20, bw = Math.min(260, W - 40), bx = cx - bw / 2, bh = H - 50;
    ctx.strokeStyle = c.text2; ctx.lineWidth = 2; ctx.strokeRect(bx, top, bw, bh);
    const liq = s >= 6 ? 0.45 : 0;
    ctx.fillStyle = 'rgba(150,200,120,0.35)'; ctx.fillRect(bx + 1, top + bh * (0.2 + liq), bw - 2, bh * (0.8 - liq) - 1);
    if (s >= 6) { ctx.fillStyle = 'rgba(200,225,250,0.5)'; ctx.fillRect(bx + 1, top + bh * 0.2, bw - 2, bh * liq); this.text('酒精', bx + bw - 6, top + bh * 0.3, { size: 11, align: 'right' }); }
    const t = this.t;
    if (s === 0) {
      for (let q = 0; q < 6; q++) { const x = bx + 30 + (q % 3) * (bw - 60) / 2, y = top + bh * 0.45 + Math.floor(q / 3) * 60; ctx.strokeStyle = c.good; ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.stroke(); ctx.strokeStyle = c.wave3; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.stroke(); }
    } else if (s <= 2) {
      for (const b of this.bits) {
        const x = bx + 15 + b.x * (bw - 30), y = top + bh * 0.3 + b.y * bh * 0.6;
        if (s === 1 || b.i % 2) { ctx.strokeStyle = c.good; ctx.beginPath(); ctx.arc(x, y, s === 2 ? 3 : 10, 0, s === 2 ? 2 : 7); ctx.stroke(); }
        if (s === 2 && b.i % 3 === 0) { ctx.strokeStyle = c.wave3; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 8, y - 8 + 3 * Math.sin(t + b.a), x + 14, y + 8, x + 22, y); ctx.stroke(); }
      }
    } else {
      // DNA 長鏈（紫）＋蛋白質（灰點），步驟 4 以後蛋白質被切碎、步驟 5 過濾掉碎片
      const fiberY = s >= 6 ? top + bh * 0.2 + bh * liq - 4 : top + bh * 0.6;
      const fiber = (col, w) => {
        ctx.strokeStyle = col; ctx.lineWidth = w;
        for (let q = 0; q < (s >= 6 ? 9 : 5); q++) {
          const x0 = bx + 20 + q * (bw - 40) / 9;
          ctx.beginPath(); ctx.moveTo(x0, fiberY);
          for (let k = 1; k <= 6; k++) ctx.lineTo(x0 + k * 6, fiberY + (s >= 6 ? -k * 2 + 3 * Math.sin(k * 2 + q) : 10 * Math.sin(k + q + t)));
          ctx.stroke();
        }
      };
      if (s >= 6) { fiber(c.text2, 5); fiber('#ffffff', 3); } else fiber(c.wave3, 2); // 白色棉絮加深色描邊，淺色背景上才看得到
      if (s <= 4) for (const b of this.bits) { ctx.fillStyle = c.text2; const big = s < 4; ctx.beginPath(); ctx.arc(bx + 15 + b.x * (bw - 30), top + bh * 0.35 + b.y * bh * 0.5, big ? 4 : 1.5, 0, 7); ctx.fill(); }
      if (s === 3) this.text('Na⁺', bx + 10, top + bh * 0.3, { size: 12, weight: 700, color: c.warn });
    }
    this.text(`步驟 ${s + 1}／${DNA_STEPS.length}：${DNA_STEPS[s][0]}`, 12, H - 8, { size: 13, weight: 700, color: c.text });
  }
}

// ── DCPIP 光反應 ───────────────────────────────────────────────────────
/** 試管設計：葉綠體懸浮液的量（相對）、照光、葉綠體有沒有活性（煮沸過就沒有）。 */
export const DCPIP_TUBES = [
  { id: 1, name: '1', chl: 0, light: true, alive: true, note: '只有 DCPIP、照光' },
  { id: 2, name: '2', chl: 1, light: true, alive: true, note: '葉綠體、照光' },
  { id: 3, name: '3', chl: 1, light: false, alive: true, note: '葉綠體、黑暗' },
  { id: 4, name: '4', chl: 1, light: true, alive: false, note: '煮沸過的葉綠體、照光' },
  { id: 5, name: '5', chl: 0.5, light: true, alive: true, note: '一半量的葉綠體、照光' },
];
export const DCPIP_K = 0.12; // 每分鐘（葉綠體量 1、照光時）
/** t 分鐘後 DCPIP 還原（褪色）的比例。 */
export const dcpipReduced = (tube, min, k = DCPIP_K) => (tube.light && tube.alive ? 1 - Math.exp(-k * tube.chl * min) : 0);
/** 試管顏色：藍色 DCPIP（未還原的部分）＋葉綠體的綠。 */
export function dcpipColor(tube, min) {
  const blue = [40, 90, 210], green = [70, 160, 70], clear = [225, 235, 240];
  const left = 1 - dcpipReduced(tube, min);
  const base = tube.chl ? mix(clear, green, Math.min(1, 0.6 * tube.chl + 0.2)) : clear;
  return mix(base, blue, left * 0.75);
}
