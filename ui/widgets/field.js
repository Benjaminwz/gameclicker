// ui/widgets/field.js：水波槽式的「波場」畫面（P3-3 折射、P3-4 干涉、P3-5 繞射共用）。
//
// 為什麼這樣算：單一頻率的波，每個位置的振動都是 A cos(ωt − φ)。
//   把每個位置寫成一個複數 U = A e^{iφ}（振幅＋相位），此刻的水面高度就是 Re(U e^{−iωt})。
//   參數改變時才重算一次 U（例如把兩個波源的波加起來），之後每一格動畫只要「轉相位」，
//   所以疊加是精確的，畫面又能流暢播放。
//   「振幅模式」畫 |U|：就是那個位置振動得多大（干涉的節線在這裡是暗的）。

import { Anim, rgbOf } from './anim.js';

export class Field extends Anim {
  /**
   * @param compute (x, y) → [re, im] 或 null（null = 障礙物）；x、y 是畫布座標（CSS 像素）
   * @param overlay (ctx, W, H) → 在波場上面加畫的東西（波源、法線、射線、標籤）
   * @param cell    每一格幾個像素（越小越細、越慢）
   * @param period  畫面上一個週期幾秒
   */
  constructor(parent, { compute, overlay, height = 320, cell = 3, period = 1.4, mode = 'wave', norm = null, label = '波場' } = {}) {
    super(parent, { height, label });
    this.compute = compute;
    this.overlay = overlay;
    this.cell = cell;
    this.omega = (2 * Math.PI) / period;
    this.mode = mode;
    this.fixedNorm = norm;
    this.off = document.createElement('canvas');
    this.recompute();
  }

  onResize() { if (this.compute) this.recompute(); }
  onTheme() { this._palette(); }

  _palette() {
    this.pal = { pos: rgbOf(this.c.vPos), neg: rgbOf(this.c.vNeg), zero: rgbOf(this.c.plotBg), amp: rgbOf(this.c.accent), wall: rgbOf(this.c.text2) };
  }

  /** 參數改了就呼叫：重算每一格的複數振幅。 */
  recompute() {
    this._palette();
    const cols = Math.ceil(this.W / this.cell), rows = Math.ceil(this.H / this.cell);
    this.cols = cols; this.rows = rows;
    this.re = new Float32Array(cols * rows);
    this.im = new Float32Array(cols * rows);
    this.wall = new Uint8Array(cols * rows);
    const mags = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i;
        const u = this.compute((i + 0.5) * this.cell, (j + 0.5) * this.cell, this);
        if (!u) { this.wall[k] = 1; continue; }
        this.re[k] = u[0]; this.im[k] = u[1];
        if ((i + j) % 7 === 0) mags.push(Math.hypot(u[0], u[1]));
      }
    }
    // 色階的「滿格」：用第 95 百分位的振幅（避免波源旁邊特別大的值把其他地方壓暗）
    mags.sort((a, b) => a - b);
    this.norm = this.fixedNorm ?? (mags[Math.floor(mags.length * 0.95)] || 1);
    this.off.width = cols; this.off.height = rows;
    this.img = this.off.getContext('2d').createImageData(cols, rows);
    this.refresh();
  }

  /** 某一點此刻的位移（相對於 norm），探針用。 */
  sample(x, y) {
    const i = Math.min(this.cols - 1, Math.max(0, Math.floor(x / this.cell)));
    const j = Math.min(this.rows - 1, Math.max(0, Math.floor(y / this.cell)));
    const k = j * this.cols + i;
    const ct = Math.cos(this.omega * this.t), st = Math.sin(this.omega * this.t);
    return { now: (this.re[k] * ct + this.im[k] * st) / this.norm, amp: Math.hypot(this.re[k], this.im[k]) / this.norm };
  }

  render(ctx, W, H) {
    if (!this.img) return;
    const d = this.img.data, p = this.pal;
    const ct = Math.cos(this.omega * this.t), st = Math.sin(this.omega * this.t);
    const n = this.cols * this.rows;
    const ampMode = this.mode === 'amp';
    for (let k = 0; k < n; k++) {
      const o = k * 4;
      if (this.wall[k]) { d[o] = p.wall[0]; d[o + 1] = p.wall[1]; d[o + 2] = p.wall[2]; d[o + 3] = 255; continue; }
      let v, col;
      if (ampMode) { v = Math.min(1, Math.hypot(this.re[k], this.im[k]) / (this.norm * 1.1)); col = p.amp; }
      else {
        v = (this.re[k] * ct + this.im[k] * st) / this.norm;
        col = v >= 0 ? p.pos : p.neg;
        v = Math.min(1, Math.abs(v));
      }
      d[o] = p.zero[0] + (col[0] - p.zero[0]) * v;
      d[o + 1] = p.zero[1] + (col[1] - p.zero[1]) * v;
      d[o + 2] = p.zero[2] + (col[2] - p.zero[2]) * v;
      d[o + 3] = 255;
    }
    this.off.getContext('2d').putImageData(this.img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.off, 0, 0, this.cols * this.cell, this.rows * this.cell);
    this.overlay?.(ctx, W, H, this);
  }
}

/** 複數小工具。 */
export const cx = {
  exp: (phase, amp = 1) => [amp * Math.cos(phase), amp * Math.sin(phase)],
  add: (a, b) => [a[0] + b[0], a[1] + b[1]],
  mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
  scale: (a, s) => [a[0] * s, a[1] * s],
  div: (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
};
