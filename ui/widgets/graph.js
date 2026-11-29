// ui/widgets/graph.js：通用的「互動函數圖」。很多課的動畫本質上是「拉參數、看曲線怎麼變」：
// 氣體定律、溶解度、pH、半衰期、哈伯定律、黑體輻射、飽和水氣量、光合作用速率……都用這一個。
//
// 用法（見 content/kit.js 的 plotStep）：
//   new Graph(parent, { x: {min, max, label, log}, y: {min, max, label, log},
//                       draw: (g) => { g.curve(fn, {color, label}); g.point(x, y, {label}); g.vline(x) ... } })
//   參數改變時呼叫 g.refresh()。每次重畫都會重新呼叫 draw（曲線是當場算的）。

import { Anim } from './anim.js';

/** 好讀的刻度：1、2、5 × 10ⁿ。 */
export function niceTicks(min, max, n = 6) {
  const span = max - min;
  const raw = span / n;
  const p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => span / s <= n) ?? 10 * p;
  const out = [];
  for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : +v.toPrecision(12));
  return out;
}

const fmtTick = (v) => {
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= 1e5 || a < 1e-3) { const e = Math.floor(Math.log10(a)); const m = v / 10 ** e; return `${+m.toFixed(1)}e${e}`; }
  return String(+v.toPrecision(4));
};

export class Graph extends Anim {
  /**
   * @param x, y  軸：{ min, max, label, log, ticks, fmt }
   * @param draw  (g) → 畫曲線、點、參考線
   * @param animate true：每一格都重畫（draw 裡可以用 g.t 做動畫）
   */
  constructor(parent, { x, y, draw, height = 300, animate = false, label = '函數圖', pad } = {}) {
    super(parent, { height, label, still: !animate });
    this.ax = x; this.ay = y; this.drawFn = draw;
    this.pad = { l: 56, r: 18, t: 22, b: 40, ...pad };
  }

  // 座標轉換（資料 → 畫布）
  X(v) {
    const { min, max, log } = this.ax, { l, r } = this.pad;
    const f = log ? (Math.log10(v) - Math.log10(min)) / (Math.log10(max) - Math.log10(min)) : (v - min) / (max - min);
    return l + f * (this.W - l - r);
  }
  Y(v) {
    const { min, max, log } = this.ay, { t, b } = this.pad;
    const f = log ? (Math.log10(v) - Math.log10(min)) / (Math.log10(max) - Math.log10(min)) : (v - min) / (max - min);
    return this.H - b - f * (this.H - t - b);
  }
  /** 畫布 x → 資料 x（滑鼠互動用）。 */
  invX(px) {
    const { min, max, log } = this.ax, { l, r } = this.pad;
    const f = (px - l) / (this.W - l - r);
    return log ? 10 ** (Math.log10(min) + f * (Math.log10(max) - Math.log10(min))) : min + f * (max - min);
  }

  render(ctx, W, H) {
    const c = this.c, { l, r, t, b } = this.pad;
    const ticksFor = (a) => a.ticks ?? (a.log
      ? Array.from({ length: Math.floor(Math.log10(a.max)) - Math.ceil(Math.log10(a.min)) + 1 }, (_, i) => 10 ** (Math.ceil(Math.log10(a.min)) + i))
      : niceTicks(a.min, a.max));
    ctx.lineWidth = 1;
    ctx.strokeStyle = c.plotGrid;
    ctx.font = this.font(11);
    for (const v of ticksFor(this.ax)) {
      const px = this.X(v);
      ctx.beginPath(); ctx.moveTo(px, t); ctx.lineTo(px, H - b); ctx.stroke();
      this.text((this.ax.fmt ?? fmtTick)(v), px, H - b + 15, { size: 11, align: 'center', color: c.muted });
    }
    for (const v of ticksFor(this.ay)) {
      const py = this.Y(v);
      ctx.beginPath(); ctx.moveTo(l, py); ctx.lineTo(W - r, py); ctx.stroke();
      this.text((this.ay.fmt ?? fmtTick)(v), l - 6, py + 4, { size: 11, align: 'right', color: c.muted });
    }
    ctx.strokeStyle = c.text2; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(l, t); ctx.lineTo(l, H - b); ctx.lineTo(W - r, H - b); ctx.stroke();
    if (this.ax.label) this.text(this.ax.label, W - r, H - 6, { size: 12, align: 'right', color: c.text2 });
    if (this.ay.label) this.text(this.ay.label, l + 4, t - 8, { size: 12, color: c.text2 });
    ctx.save();
    ctx.beginPath(); ctx.rect(l, t - 2, W - l - r, H - t - b + 4); ctx.clip();
    this.drawFn?.(this);
    ctx.restore();
    this.drawFn?.overlay?.(this);
  }

  // ── 給 draw 用的畫圖指令 ──
  /** 曲線 y = fn(x)。 */
  curve(fn, { color = this.c.wave, width = 2.2, dash = null, label = null, labelAt = null, from = this.ax.min, to = this.ax.max, n = 400 } = {}) {
    const ctx = this.ctx;
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash ?? []);
    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = this.ax.log ? 10 ** (Math.log10(from) + u * (Math.log10(to) - Math.log10(from))) : from + u * (to - from);
      const y = fn(x);
      if (!Number.isFinite(y) || (this.ay.log && y <= 0)) { started = false; continue; }
      const px = this.X(x), py = this.Y(y);
      if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
    }
    ctx.stroke(); ctx.setLineDash([]);
    if (label) {
      const xa = labelAt ?? (from + 0.85 * (to - from));
      this.text(label, this.X(xa), this.Y(fn(xa)) - 8, { size: 12, weight: 700, color, align: 'center', bg: true });
    }
  }

  /** 折線（資料點）。pts: [[x, y], ...] */
  polyline(pts, { color = this.c.wave, width = 2, dash = null, dots = false } = {}) {
    const ctx = this.ctx;
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash ?? []);
    ctx.beginPath();
    pts.forEach(([x, y], i) => { const px = this.X(x), py = this.Y(y); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); });
    ctx.stroke(); ctx.setLineDash([]);
    if (dots) for (const [x, y] of pts) this.point(x, y, { color, r: 3 });
  }

  /** 一個點（可以加標籤）。 */
  point(x, y, { color = this.c.wave2, r = 5, label = null, align = 'left' } = {}) {
    const ctx = this.ctx;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(this.X(x), this.Y(y), r, 0, Math.PI * 2); ctx.fill();
    if (label) this.text(label, this.X(x) + (align === 'left' ? 8 : -8), this.Y(y) - 8, { size: 12, weight: 700, color, align, bg: true });
  }

  vline(x, { color = this.c.muted, dash = [4, 4], label = null } = {}) {
    const ctx = this.ctx;
    ctx.strokeStyle = color; ctx.lineWidth = 1.2; ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(this.X(x), this.pad.t); ctx.lineTo(this.X(x), this.H - this.pad.b); ctx.stroke(); ctx.setLineDash([]);
    if (label) this.text(label, this.X(x) + 4, this.pad.t + 12, { size: 11, color, bg: true });
  }

  hline(y, { color = this.c.muted, dash = [4, 4], label = null } = {}) {
    const ctx = this.ctx;
    ctx.strokeStyle = color; ctx.lineWidth = 1.2; ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(this.pad.l, this.Y(y)); ctx.lineTo(this.W - this.pad.r, this.Y(y)); ctx.stroke(); ctx.setLineDash([]);
    if (label) this.text(label, this.W - this.pad.r - 4, this.Y(y) - 5, { size: 11, color, align: 'right', bg: true });
  }

  /** 把 fn 下方（到 base）塗色。 */
  fill(fn, { color = this.c.wave, alpha = 0.15, from = this.ax.min, to = this.ax.max, base = this.ay.log ? this.ay.min : 0, n = 200 } = {}) {
    const ctx = this.ctx;
    ctx.fillStyle = color; ctx.globalAlpha = alpha;
    ctx.beginPath(); ctx.moveTo(this.X(from), this.Y(base));
    for (let i = 0; i <= n; i++) { const x = from + ((to - from) * i) / n; ctx.lineTo(this.X(x), this.Y(fn(x))); }
    ctx.lineTo(this.X(to), this.Y(base)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  }

  /** 在資料座標寫字。 */
  label(str, x, y, opts = {}) { this.text(str, this.X(x), this.Y(y), { size: 12, bg: true, ...opts }); }
}
