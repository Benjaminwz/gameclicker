// ui/widgets/modern.js：P5 熱、P6 量子的動畫。
//
// GasBox   ：盒子裡的氣體分子。平均動能 ∝ 克氏溫度 T，所以方均根速率 ∝ √T。
//            −273 ℃（0 K）時分子不動。速率分布用二維的馬克士威分布抽樣（每一顆速度不一樣）。
// PhotoLab ：光照在金屬板上。光子能量 hf 大於功函數 W 才會打出電子；
//            光變強只是光子變多（打出更多電子），不會讓「打不出來」變成「打得出來」。
// Levels   ：能階圖。選上下兩個能階，算出躍遷放出（或吸收）的光子波長與顏色。

import { Anim } from './anim.js';
import { kelvin, photonJ, EV, hLevel, lambdaOfEV } from '../../sim/phys.js';
import { wavelengthRGB } from '../../sim/waves.js';

/** 標準常態亂數（Box–Muller）。 */
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

export class GasBox extends Anim {
  constructor(parent, { celsius = 27, n = 70, height = 260 } = {}) {
    super(parent, { height, label: '盒子裡的氣體分子：溫度越高跑越快' });
    this.n = n;
    this.ps = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), ux: gauss(), uy: gauss() }));
    this.setC(celsius);
  }
  setC(cel) { this.celsius = cel; this.T = Math.max(0, kelvin(cel)); this.refresh(); }
  update(dt) {
    const s = 0.012 * Math.sqrt(this.T); // 每顆分子的速度 = 標準化亂數 × √T（平均動能 ∝ T）
    for (const p of this.ps) {
      p.x += p.ux * s * dt; p.y += p.uy * s * dt;
      if (p.x < 0 || p.x > 1) { p.ux *= -1; p.x = Math.min(1, Math.max(0, p.x)); }
      if (p.y < 0 || p.y > 1) { p.uy *= -1; p.y = Math.min(1, Math.max(0, p.y)); }
    }
  }
  render(ctx, W, H) {
    const c = this.c, pad = 16, bw = Math.min(W - 2 * pad, 420), bh = H - 2 * pad - 20;
    const x0 = (W - bw) / 2, y0 = pad + 18;
    ctx.strokeStyle = c.text2; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, bw, bh);
    for (const p of this.ps) {
      const sp = Math.hypot(p.ux, p.uy) / 2.5; // 0（慢）→ 1（快）上色
      ctx.fillStyle = sp > 0.6 ? c.vPos : sp > 0.3 ? c.warn : c.vNeg;
      ctx.beginPath(); ctx.arc(x0 + 5 + p.x * (bw - 10), y0 + 5 + p.y * (bh - 10), 4, 0, 7); ctx.fill();
    }
    this.text(`${this.celsius} ℃ = ${this.T} K`, x0, pad + 8, { size: 13, weight: 700, color: c.text });
    this.text('藍 = 慢、紅 = 快', x0 + bw, pad + 8, { size: 12, align: 'right' });
  }
}

export class PhotoLab extends Anim {
  /** nm：光的波長；bright：光的強度（每秒光子數的相對值）；W：金屬功函數（eV）。 */
  constructor(parent, { nm = 450, bright = 0.5, W = 2.3, height = 280 } = {}) {
    super(parent, { height, label: '光電效應：光照在金屬板上' });
    Object.assign(this, { nm, bright, Wf: W });
    this.photons = []; this.electrons = []; this._acc = 0;
  }
  set(k, v) { this[k] = v; this.refresh(); }
  photonEV() { return photonJ(this.nm * 1e-9) / EV; }
  kmax() { return this.photonEV() - this.Wf; }
  update(dt) {
    this._acc += dt * this.bright * 30;
    while (this._acc >= 1) { this._acc -= 1; this.photons.push({ s: 0, y: 0.15 + Math.random() * 0.7 }); }
    const k = this.kmax();
    for (const p of this.photons) p.s += dt * 1.6;
    for (const p of this.photons.filter((q) => q.s >= 1)) {
      if (k > 0) this.electrons.push({ x: 0, y: p.y, v: 0.25 + 0.5 * Math.sqrt(k) * Math.random() }); // 每顆電子拿到的動能 ≤ Kmax
    }
    this.photons = this.photons.filter((q) => q.s < 1);
    for (const e of this.electrons) e.x += e.v * dt;
    this.electrons = this.electrons.filter((e) => e.x < 1);
  }
  render(ctx, W, H) {
    const c = this.c, plateX = W * 0.55, top = 30, bot = H - 30;
    const rgb = wavelengthRGB(this.nm), col = rgb ? `rgb(${rgb.join(',')})` : c.text2; // 紫外線、紅外線看不見：畫灰色
    ctx.fillStyle = c.text2; ctx.fillRect(plateX, top, 14, bot - top);
    this.text(`金屬（功函數 ${this.Wf} eV）`, plateX + 7, top - 10, { size: 12, align: 'center', color: c.text });
    // 光子：從左上斜射到板上的小波包
    for (const p of this.photons) {
      const x = 20 + p.s * (plateX - 24), y = top + p.y * (bot - top);
      ctx.strokeStyle = col; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) { const xx = x - 18 + i * 1.5; const yy = y + 4 * Math.sin(i * 1.4); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
      ctx.stroke();
    }
    for (const e of this.electrons) {
      ctx.fillStyle = c.vNeg; ctx.beginPath(); ctx.arc(plateX + 22 + e.x * (W - plateX - 40), top + e.y * (bot - top), 4, 0, 7); ctx.fill();
    }
    const k = this.kmax();
    this.text(`光子能量 hf = ${this.photonEV().toFixed(2)} eV`, 12, 18, { size: 13, weight: 700, color: c.text });
    this.text(k > 0 ? `打出電子：最大動能 ${k.toFixed(2)} eV` : '光子能量不夠：一顆電子都打不出來', 12, H - 10, { size: 13, weight: 700, color: k > 0 ? c.good : c.bad });
  }
}

/**
 * 能階圖（SVG，靜態）。levels：[{ n, E }]（eV）；from → to 的箭頭；回傳 HTML。
 * 箭頭向下 = 放出光子；向上 = 吸收光子。
 */
export function levelsSVG({ levels, from, to, w = 420, h = 260 }) {
  const Emin = Math.min(...levels.map((l) => l.E)), Emax = 0;
  const Y = (E) => 20 + ((Emax - E) / (Emax - Emin)) * (h - 40);
  const parts = [`<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${w}px;font:12px var(--font)" role="img" aria-label="能階圖">`];
  let lastY = -99;
  for (const l of [...levels].sort((a, b) => a.E - b.E)) {
    parts.push(`<line x1="70" x2="${w - 110}" y1="${Y(l.E)}" y2="${Y(l.E)}" style="stroke: var(--text); stroke-width: 2"/>`);
    if (Math.abs(Y(l.E) - lastY) < 13) continue; // 能階擠在一起（氫的 n ≥ 4）時只畫線、不標字，避免文字疊在一起
    lastY = Y(l.E);
    parts.push(`<text x="62" y="${Y(l.E) + 4}" text-anchor="end" style="fill: var(--text-2)">${l.name ?? 'n = ' + l.n}</text>`);
    parts.push(`<text x="${w - 104}" y="${Y(l.E) + 4}" style="fill: var(--text-2)">${l.E.toFixed(2)} eV</text>`);
  }
  const a = levels.find((l) => l.n === from), b = levels.find((l) => l.n === to);
  if (a && b && a !== b) {
    const dE = Math.abs(a.E - b.E), nm = lambdaOfEV(dE) * 1e9;
    const rgb = wavelengthRGB(nm);
    const col = rgb ? `rgb(${rgb.join(',')})` : 'var(--text-2)';
    const x = 150;
    parts.push(`<line x1="${x}" x2="${x}" y1="${Y(a.E)}" y2="${Y(b.E) + (b.E < a.E ? -8 : 8)}" style="stroke: ${col}; stroke-width: 4"/>`);
    const tip = Y(b.E), d = b.E < a.E ? -1 : 1;
    parts.push(`<polygon points="${x - 7},${tip + d * 10} ${x + 7},${tip + d * 10} ${x},${tip}" style="fill: ${col}"/>`);
  }
  parts.push('</svg>');
  return parts.join('');
}

/** 氫原子前幾個能階（Eₙ = −13.6/n²）。 */
export const H_LEVELS = [1, 2, 3, 4, 5, 6].map((n) => ({ n, E: hLevel(n) }));
