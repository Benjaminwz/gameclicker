// ui/widgets/interference.js：P3-4 干涉。
//
// twoSource ：水波槽裡兩個點波源。每一格把兩個圓形波加起來：U = Σ e^{i(k rⱼ + φⱼ)} / √rⱼ
//             （2D 水波的振幅隨距離 ∝ 1/√r 變小，因為能量攤在越來越長的圓周上）。
//             點一下水面放探針，看兩段距離的差（程差）是幾個波長。
// DoubleSlit：楊氏雙狹縫。屏幕上的強度由 sim/waves.js 的 doubleSlitI 算；白光是把 400–700 nm 每 10 nm 的強度依顏色加起來。
//             photons 模式：光子一顆一顆打到屏幕上，落點照強度分布隨機抽樣（量子力學說：強度 = 機率）。

import { Anim } from './anim.js';
import { Field, cx } from './field.js';
import { doubleSlitI, singleSlitEnvelope, wavelengthRGB, nodalLines, interferenceKind, firstSideMax, fringeSpacing } from '../../sim/waves.js';

const PX_PER_CM = 12;

/** 雙波源水波槽。opts：lamCm、dCm、inPhase、mode（'wave' | 'amp'）、onProbe(info) */
export function twoSource(parent, opts = {}) {
  const p = { lamCm: 2.5, dCm: 7, inPhase: true, mode: 'wave', ...opts };
  let probe = null;
  const src = (f) => {
    const x = f.W * 0.14, y = f.H / 2, h = (p.dCm * PX_PER_CM) / 2;
    return [[x, y - h], [x, y + h]];
  };
  const compute = (x, y, f) => {
    const k = (2 * Math.PI) / (p.lamCm * PX_PER_CM);
    let u = [0, 0];
    src(f).forEach(([sx, sy], j) => {
      const r = Math.hypot(x - sx, y - sy);
      const ph = k * r + (j === 1 && !p.inPhase ? Math.PI : 0);
      u = cx.add(u, cx.exp(ph, 1 / Math.sqrt(r + 6)));
    });
    return u;
  };
  const info = (f) => {
    if (!probe) return null;
    const [[x1, y1], [x2, y2]] = src(f);
    const r1 = Math.hypot(probe[0] - x1, probe[1] - y1) / PX_PER_CM;
    const r2 = Math.hypot(probe[0] - x2, probe[1] - y2) / PX_PER_CM;
    const delta = Math.abs(r1 - r2);
    // 疊加後的振幅 ÷ 兩個波各自振幅的和：1 = 完全加強、0 = 完全抵消
    const u = compute(probe[0], probe[1], f);
    const a1 = 1 / Math.sqrt(r1 * PX_PER_CM + 6), a2 = 1 / Math.sqrt(r2 * PX_PER_CM + 6);
    const rel = Math.hypot(u[0], u[1]) / (a1 + a2);
    return { r1, r2, delta, rel, ratio: delta / p.lamCm, kind: interferenceKind(delta, p.lamCm, p.inPhase).kind, ...f.sample(probe[0], probe[1]) };
  };
  const overlay = (ctx, W, H, f) => {
    const c = f.c;
    const s = src(f);
    for (const [i, [x, y]] of s.entries()) {
      ctx.fillStyle = c.text; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
      f.text(`S${i + 1}`, x - 10, y + 4, { bg: true, size: 12, weight: 700, align: 'right', color: c.text });
    }
    if (probe) {
      ctx.strokeStyle = c.text; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
      for (const [x, y] of s) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(probe[0], probe[1]); ctx.stroke(); }
      ctx.setLineDash([]);
      ctx.fillStyle = c.wave3; ctx.strokeStyle = c.plotBg; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(probe[0], probe[1], 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const i = info(f);
      const tag = i.kind === 'max' ? '建設性（腹線上）' : i.kind === 'min' ? '破壞性（節線上）' : '介於中間';
      const tx = Math.min(W - 10, probe[0] + 12), align = probe[0] > W - 200 ? 'right' : 'left';
      const bx = align === 'right' ? probe[0] - 12 : tx;
      f.text(`程差 = ${i.delta.toFixed(2)} cm = ${i.ratio.toFixed(2)} λ`, bx, probe[1] - 12, { bg: true, size: 12, weight: 700, color: c.text, align });
      f.text(tag, bx, probe[1] + 22, { bg: true, size: 12, weight: 600, color: c.wave3, align });
    }
    f.text(`${p.mode === 'amp' ? '顏色越深 = 振動越大（時間平均）' : '紅 = 波峰、藍 = 波谷'}　｜　點水面放探針`, 10, H - 8, { bg: true, size: 12, color: c.text2 });
    p.onProbe?.(info(f));
  };
  const field = new Field(parent, { compute, overlay, height: opts.height ?? 340, cell: 3, period: 1.2, mode: p.mode, label: '雙波源水波槽' });
  const place = (e) => {
    const r = field.canvas.getBoundingClientRect();
    probe = [e.clientX - r.left, e.clientY - r.top];
    field.refresh();
  };
  field.canvas.addEventListener('pointerdown', place);
  field.canvas.style.cursor = 'crosshair';
  return {
    field,
    get p() { return p; },
    set(k, v) { p[k] = v; if (k === 'mode') { field.mode = v; field.refresh(); } else field.recompute(); },
    setProbe(x, y) { probe = [x, y]; field.refresh(); },
    nodal() { return nodalLines(p.dCm, p.lamCm, p.inPhase); },
    destroy() { field.destroy(); },
  };
}

/** 楊氏雙狹縫：左邊是裝置示意，右邊是屏幕上看到的樣子和強度圖。 */
export class DoubleSlit extends Anim {
  constructor(parent, opts = {}) {
    super(parent, { height: opts.height ?? 330, label: '雙狹縫干涉：屏幕上的亮暗紋', still: !opts.photons });
    Object.assign(this, { nm: 550, dmm: 0.25, Lm: 1.0, amm: 0.03, white: false, photons: false, quantum: true, rate: 60, Ymm: 10 }, opts);
    this.hits = [];
    this.hist = new Float32Array(120);
    this._acc = 0;
  }

  set(k, v) { this[k] = v; if (['nm', 'dmm', 'Lm', 'amm', 'quantum'].includes(k)) this.clearHits(); this.refresh(); }

  /** 單狹縫：中央亮帶的半寬（第一暗紋的位置，mm）；a ≤ λ 時沒有暗紋 → null。 */
  centralHalfWidth() {
    const s = (this.nm * 1e-9) / (this.amm * 1e-3);
    return s >= 1 ? null : this.Lm * Math.tan(Math.asin(s)) * 1e3;
  }
  clearHits() { this.hits = []; this.hist = new Float32Array(120); }

  /** 屏幕上 y（mm）處的相對強度（單一波長）。 */
  I(ymm, nm = this.nm) {
    const prm = { lambda: nm * 1e-9, d: this.dmm * 1e-3, L: this.Lm, a: this.amm * 1e-3 };
    if (this.single || (this.photons && !this.quantum)) {
      // 不干涉：兩條縫的「強度」直接相加 → 只剩單縫的包絡，沒有條紋
      const s = (ymm * 1e-3) / Math.hypot(ymm * 1e-3, this.Lm);
      return singleSlitEnvelope(s, prm.lambda, prm.a);
    }
    return doubleSlitI(ymm * 1e-3, prm);
  }

  /** 從強度數值找相鄰亮紋的距離（mm），和 Lλ/d 對照。 */
  measuredSpacing() {
    const y = firstSideMax((v) => this.I(v), { from: 0, to: this.Ymm * 3, steps: 30000 });
    return y;
  }
  theorySpacing() { return fringeSpacing(this.nm * 1e-9, this.Lm, this.dmm * 1e-3) * 1e3; }

  update(dt) {
    if (!this.photons) return;
    this._acc += dt * this.rate;
    while (this._acc >= 1) {
      this._acc -= 1;
      // 拒絕取樣：隨機挑一個 y，以 I(y) 的機率接受
      for (let tries = 0; tries < 50; tries++) {
        const y = (Math.random() * 2 - 1) * this.Ymm;
        if (Math.random() < this.I(y)) { this.hits.push([y, Math.random()]); this.hist[Math.min(119, Math.floor(((y + this.Ymm) / (2 * this.Ymm)) * 120))]++; break; }
      }
      if (this.hits.length > 6000) this.hits.shift();
    }
  }

  color(ymm) {
    if (!this.white) {
      const rgb = wavelengthRGB(this.nm) ?? [200, 200, 200];
      const v = this.I(ymm);
      return rgb.map((x) => Math.round(x * v));
    }
    let r = 0, g = 0, b = 0, R = 0, G = 0, B = 0;
    for (let nm = 400; nm <= 700; nm += 10) {
      const rgb = wavelengthRGB(nm), v = this.I(ymm, nm);
      r += rgb[0] * v; g += rgb[1] * v; b += rgb[2] * v;
      R += rgb[0]; G += rgb[1]; B += rgb[2];
    }
    // 依中央（每個波長都亮）正規化成白色
    return [Math.round((255 * r) / R), Math.round((255 * g) / G), Math.round((255 * b) / B)];
  }

  render(ctx, W, H) {
    const c = this.c;
    const top = 24, bot = H - 30, mid = (top + bot) / 2;
    const scrX = W * 0.56, scrW = 46;
    const Y = (ymm) => mid - (ymm / this.Ymm) * ((bot - top) / 2);
    // ── 裝置示意（不按比例）
    const sx = 30, bx = W * 0.22;
    ctx.fillStyle = this.white ? c.text2 : `rgb(${(wavelengthRGB(this.nm) ?? [150, 150, 150]).join(',')})`;
    ctx.beginPath(); ctx.arc(sx, mid, 8, 0, Math.PI * 2); ctx.fill();
    this.text('光源', sx, mid + 24, { size: 11, align: 'center' });
    ctx.fillStyle = c.text2;
    if (this.single) {
      const w = 3 + this.amm * 60;
      ctx.fillRect(bx - 3, top, 6, mid - w / 2 - top);
      ctx.fillRect(bx - 3, mid + w / 2, 6, bot - (mid + w / 2));
      this.text(`a = ${this.amm.toFixed(3)} mm`, bx, top - 8, { size: 11, align: 'center', color: c.text2 });
    } else {
      const gap = 16 + this.dmm * 40;
      ctx.fillRect(bx - 3, top, 6, mid - gap / 2 - 4 - top);
      ctx.fillRect(bx - 3, mid - gap / 2 + 4, 6, gap - 8);
      ctx.fillRect(bx - 3, mid + gap / 2 + 4, 6, bot - (mid + gap / 2 + 4));
      this.text(`d = ${this.dmm.toFixed(2)} mm`, bx, top - 8, { size: 11, align: 'center', color: c.text2 });
      ctx.strokeStyle = c.muted; ctx.setLineDash([3, 4]); ctx.lineWidth = 1;
      for (const yy of [mid - gap / 2, mid + gap / 2]) { ctx.beginPath(); ctx.moveTo(sx, mid); ctx.lineTo(bx, yy); ctx.lineTo(scrX, mid - (yy - mid) * 3); ctx.stroke(); }
      ctx.setLineDash([]);
    }
    this.span(bx, scrX, bot + 16, `L = ${this.Lm.toFixed(2)} m`, c.text2);
    // ── 屏幕
    for (let py = top; py <= bot; py++) {
      const ymm = ((mid - py) / ((bot - top) / 2)) * this.Ymm;
      const rgb = this.photons ? [0, 0, 0] : this.color(ymm);
      ctx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
      ctx.fillRect(scrX, py, scrW, 1.2);
    }
    ctx.strokeStyle = c.border; ctx.strokeRect(scrX, top, scrW, bot - top);
    if (this.photons) {
      ctx.fillStyle = this.white ? '#fff' : `rgb(${(wavelengthRGB(this.nm) ?? [255, 255, 255]).join(',')})`;
      for (const [y, u] of this.hits) ctx.fillRect(scrX + 3 + u * (scrW - 6), Y(y), 1.6, 1.6);
    }
    this.text('屏幕', scrX + scrW / 2, top - 8, { size: 11, align: 'center' });
    // ── 強度圖（或光子的統計）
    const gx = scrX + scrW + 16, gw = W - gx - 14;
    ctx.strokeStyle = c.plotGrid; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(gx, top); ctx.lineTo(gx, bot); ctx.stroke();
    for (const ymm of [-this.Ymm, -this.Ymm / 2, 0, this.Ymm / 2, this.Ymm]) {
      this.text(`${ymm > 0 ? '+' : ''}${ymm} mm`, gx + gw, Y(ymm) + 4, { size: 10, align: 'right', color: c.muted });
    }
    if (this.photons) {
      const m = Math.max(1, ...this.hist);
      ctx.fillStyle = c.wave;
      for (let i = 0; i < 120; i++) {
        const y0 = Y(-this.Ymm + ((i + 1) * 2 * this.Ymm) / 120), h = ((bot - top) / 120);
        ctx.fillRect(gx, y0, (this.hist[i] / m) * gw * 0.85, h - 0.5);
      }
      this.text(`已打到屏幕的光子：${this.hits.length}`, gx, H - 8, { size: 12, color: c.text2 });
    } else {
      ctx.strokeStyle = c.wave; ctx.lineWidth = 2; ctx.beginPath();
      for (let py = top; py <= bot; py += 1) {
        const ymm = ((mid - py) / ((bot - top) / 2)) * this.Ymm;
        const v = this.white ? this._whiteI(ymm) : this.I(ymm);
        const x = gx + v * gw * 0.85;
        if (py === top) ctx.moveTo(x, py); else ctx.lineTo(x, py);
      }
      ctx.stroke();
      this.text('強度', gx + 4, top - 8, { size: 11 });
      if (!this.white && !this.single) {
        const dy = this.theorySpacing();
        if (dy < this.Ymm) {
          const x = gx + gw * 0.88;
          ctx.strokeStyle = c.accentInk; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(x, Y(0)); ctx.lineTo(x, Y(dy)); ctx.stroke();
          this.text(`Δy`, x - 4, (Y(0) + Y(dy)) / 2 + 4, { size: 12, weight: 700, color: c.accentInk, align: 'right' });
        }
      }
    }
  }

  _whiteI(ymm) {
    let s = 0, n = 0;
    for (let nm = 400; nm <= 700; nm += 10) { s += this.I(ymm, nm); n++; }
    return s / n;
  }
}
